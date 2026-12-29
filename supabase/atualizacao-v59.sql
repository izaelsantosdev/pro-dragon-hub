-- PRO Dragon Hub v59: segurança (plano da auditoria) e lutas em time com torcida e chat. Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- 35. v59: segundo fator para quem administra
create table if not exists public.ajustes (chave text primary key, valor text not null, em timestamptz not null default now());
alter table public.ajustes enable row level security;
revoke all on public.ajustes from anon, authenticated;
insert into public.ajustes (chave, valor) values ('mfa_prazo', (now() + interval '7 days')::text), ('sal', md5(random()::text || clock_timestamp()::text) || md5(random()::text)) on conflict (chave) do nothing;

create or replace function public.tem_fator(u uuid) returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  return exists (select 1 from auth.mfa_factors f where f.user_id = u and f.status::text = 'verified');
exception when undefined_table then return false; end $$;
-- quem já cadastrou o segundo fator precisa dele na sessão. Quem ainda não cadastrou tem 7 dias, contados de quando este arquivo rodou
create or replace function public.mfa_ok() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt()->>'aal', '') = 'aal2' or (not public.tem_fator(auth.uid()) and now() < coalesce((select valor::timestamptz from public.ajustes where chave = 'mfa_prazo'), now())) $$;
create or replace function public.eh_admin() returns boolean
language sql stable security definer set search_path = public as $$ select exists (select 1 from public.profiles where id = auth.uid() and admin) and public.mfa_ok() $$;
create or replace function public.so_admin() returns void
language plpgsql stable security definer set search_path = public as $$ begin
  if not exists (select 1 from public.profiles where id = auth.uid() and admin) then raise exception 'Só administradores' using errcode = '42501'; end if;
  if not public.mfa_ok() then raise exception 'Falta o segundo fator' using errcode = '42501', hint = 'mfa'; end if; end $$;
create or replace function public.minha_seguranca() returns json language sql stable security definer set search_path = public as $$
  select json_build_object('admin', p.admin, 'fator', public.tem_fator(p.id), 'ok', public.mfa_ok(), 'prazo', (select valor::timestamptz from public.ajustes where chave = 'mfa_prazo')) from public.profiles p where p.id = auth.uid() $$;
create or replace function public.admin_cargo(u uuid, valor boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform public.so_admin();
  if not exists (select 1 from public.profiles where id = auth.uid() and admin and dono) then raise exception 'Só o dono do site' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where id = u and dono) then raise exception 'O dono continua administrador'; end if;
  update public.profiles set admin = coalesce(valor, false) where id = u; if not found then raise exception 'Conta não encontrada'; end if;
  if valor then delete from public.punicoes where usuario = u; end if;
  insert into public.admin_log (admin, acao, alvo) values (auth.uid(), case when valor then 'deu admin' else 'tirou admin' end, u);
  return coalesce(valor, false);
end $$;
drop policy if exists "admin cria bolao" on public.bolao; create policy "admin cria bolao" on public.bolao for insert to authenticated with check (public.eh_admin());
drop policy if exists "admin edita bolao" on public.bolao; create policy "admin edita bolao" on public.bolao for update to authenticated using (public.eh_admin()) with check (public.eh_admin());
drop policy if exists "admin apaga bolao" on public.bolao; create policy "admin apaga bolao" on public.bolao for delete to authenticated using (public.eh_admin());

-- 36. ritmo: quantas vezes cada pessoa (ou cada endereço de internet, embaralhado) pode repetir uma ação
create table if not exists public.ritmo (quem text not null, acao text not null, janela timestamptz not null, n int not null default 1, primary key (quem, acao, janela));
alter table public.ritmo enable row level security;
revoke all on public.ritmo from anon, authenticated;
create or replace function public.passa_ritmo(quem_ text, acao_ text, minuto int, dia int) returns boolean
language plpgsql security definer set search_path = public as $$
declare a int; b int;
begin
  if quem_ is null then return true; end if;
  insert into public.ritmo as r (quem, acao, janela) values (quem_, acao_, date_trunc('minute', now())) on conflict (quem, acao, janela) do update set n = r.n + 1 returning n into a;
  insert into public.ritmo as r (quem, acao, janela) values (quem_, acao_ || '/dia', date_trunc('day', now())) on conflict (quem, acao, janela) do update set n = r.n + 1 returning n into b;
  if random() < .01 then delete from public.ritmo where janela < now() - interval '2 days'; end if;
  return a <= minuto and b <= dia;
end $$;
-- o endereço nunca é guardado: vira um código que muda de dia para dia e some em 2 dias
create or replace function public.origem_pedido() returns text language plpgsql stable security definer set search_path = public as $$
declare h json; ip text;
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then return null; end;
  ip := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', btrim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1))); if coalesce(ip, '') = '' then return null; end if;
  return 'i:' || md5(ip || current_date::text || coalesce((select valor from public.ajustes where chave = 'sal'), ''));
end $$;
create or replace function public.freia() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.passa_ritmo(auth.uid()::text, tg_table_name, tg_argv[0]::int, tg_argv[1]::int) then raise exception 'muito_rapido'; end if;
  return new;
end $$;
do $$ declare t text[]; begin
  foreach t slice 1 in array array[['votos', '60', '800'], ['denuncias', '5', '30'], ['reacoes', '60', '800'], ['enquete_votos', '30', '200'], ['opinioes', '120', '1500'], ['palpites', '20', '100']] loop
    execute format('drop trigger if exists ab_freia on public.%I', t[1]);
    execute format('create trigger ab_freia before insert on public.%I for each row execute function public.freia(%L, %L)', t[1], t[2], t[3]);
  end loop;
end $$;

-- denúncia só pesa quando vem de conta com alguma história: conta criada para derrubar publicação não conta
create or replace function public.conta_firme(u uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = u and (admin or (pontos >= 20 and criado_em < now() - interval '1 day'))) $$;
create or replace function public.contar_denuncias() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.posts set oculto = true where id = new.post and not oculto and not revisado
    and (select count(*) from public.denuncias d where d.post = new.post and public.conta_firme(d.usuario)) >= case when imagem is not null and public.conta_firme(new.usuario) then 1 else 3 end;
  return new;
end $$;

-- contato, parceria e contador: o limite agora é de cada origem, e ninguém mais trava o formulário dos outros
create or replace function public.enviar_contato(assunto_ text, contato_ text, pagina_ text, mensagem_ text, idioma text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.passa_ritmo(coalesce(auth.uid()::text, public.origem_pedido()), 'contato', 2, 4) or not public.passa_ritmo(public.origem_pedido(), 'contato-origem', 3, 8) then return false; end if;
  if (select count(*) from public.contatos where criado_em > now() - interval '1 day') >= 1000 or (select count(*) from public.contatos where (lower(contato) = lower(trim(contato_)) or usuario = auth.uid()) and criado_em > now() - interval '1 day') >= 4 then return false; end if;
  insert into public.contatos (assunto, contato, pagina, mensagem, usuario, lang) values (assunto_, trim(contato_), nullif(trim(coalesce(pagina_, '')), ''), trim(mensagem_), auth.uid(), idioma);
  return true;
end $$;
create or replace function public.pedir_parceria(nome_ text, marca_ text, contato_ text, formatos_ text[], mensagem_ text, idioma text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.passa_ritmo(coalesce(public.origem_pedido(), auth.uid()::text), 'parceria', 2, 3) then return false; end if;
  if (select count(*) from public.parcerias where criado_em > now() - interval '1 day') >= 1000 or (select count(*) from public.parcerias where lower(contato) = lower(trim(contato_)) and criado_em > now() - interval '1 day') >= 2 then return false; end if;
  insert into public.parcerias (nome, marca, contato, formatos, mensagem, lang) values (trim(nome_), trim(marca_), trim(contato_), coalesce(formatos_, '{}'), trim(mensagem_), idioma);
  return true;
end $$;
do $$ begin   -- o contador de visitas guarda a versão antiga por dentro e ganha um freio por origem
  if to_regprocedure('public.contar_visita_(text, boolean, text)') is null then alter function public.contar_visita(text, boolean, text) rename to contar_visita_; end if;
  if to_regprocedure('public.contar_clique_(text, text, text)') is null then alter function public.contar_clique(text, text, text) rename to contar_clique_; end if;
  if to_regprocedure('public.contar_erro_(text, text, text, text)') is null and to_regprocedure('public.contar_erro(text, text, text, text)') is not null then alter function public.contar_erro(text, text, text, text) rename to contar_erro_; end if;
end $$;
create or replace function public.contar_visita(pagina_ text, nova_ boolean default false, origem_ text default 'direto') returns void language plpgsql security definer set search_path = public as $$
declare o text := public.origem_pedido(); begin if public.passa_ritmo(o, 'visita', 40, 600) then perform public.contar_visita_(pagina_, nova_ and public.passa_ritmo(o, 'pessoa', 4, 12), origem_); end if; end $$;
create or replace function public.contar_clique(tipo_ text, origem_ text, idioma text) returns void language plpgsql security definer set search_path = public as $$
begin if public.passa_ritmo(public.origem_pedido(), 'clique', 40, 400) then perform public.contar_clique_(tipo_, origem_, idioma); end if; end $$;
do $$ begin if to_regprocedure('public.contar_erro_(text, text, text, text)') is not null then
  execute $f$ create or replace function public.contar_erro(pagina_ text, msg_ text, onde_ text default '', nav_ text default 'outro') returns void language plpgsql security definer set search_path = public as $b$
  begin if public.passa_ritmo(public.origem_pedido(), 'erro', 6, 40) then perform public.contar_erro_(pagina_, msg_, onde_, nav_); end if; end $b$ $f$;
  revoke execute on function public.contar_erro_(text, text, text, text) from public, anon, authenticated; revoke execute on function public.contar_erro(text, text, text, text) from public; grant execute on function public.contar_erro(text, text, text, text) to anon, authenticated; end if; end $$;
revoke execute on function public.contar_visita_(text, boolean, text), public.contar_clique_(text, text, text) from public, anon, authenticated;

-- 37. perfil: visitante só lê o que o site mostra. A própria pessoa lê tudo o que é dela
create or replace function public.meu_perfil() returns json language sql stable security definer set search_path = public as $$ select to_json(p) from public.profiles p where p.id = auth.uid() $$;
-- votos: o total é público, quem votou não é
create or replace function public.placar_votos(ids bigint[]) returns table (post bigint, soma bigint, meu smallint) language sql stable security definer set search_path = public as $$
  select v.post, sum(v.valor)::bigint, max(v.valor) filter (where v.usuario = auth.uid()) from public.votos v join public.posts p on p.id = v.post and not p.oculto where v.post = any(ids[1:300]) group by v.post $$;
drop policy if exists "ver votos" on public.votos; create policy "ver votos" on public.votos for select to authenticated using (usuario = auth.uid());
drop policy if exists "ver notas" on public.quiz; create policy "ver notas" on public.quiz for select to authenticated using (usuario = auth.uid());

-- 38. apagar a conta pede que a pessoa tenha entrado há pouco tempo
create or replace function public.entrou_agora() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select max(to_timestamp((x->>'timestamp')::double precision)) from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr') = 'array' then auth.jwt()->'amr' else '[]'::jsonb end) x where jsonb_typeof(x) = 'object'), (select last_sign_in_at from auth.users where id = auth.uid())) > now() - interval '15 minutes' $$;
create or replace function public.apagar_minha_conta() returns void
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where id = u and dono) then raise exception 'O dono do site não apaga a conta por aqui'; end if;
  if not coalesce(public.entrou_agora(), false) then raise exception 'entre_de_novo' using errcode = '42501'; end if;
  delete from auth.users where id = u;
end $$;

-- 39. salas das lutas em time: quem entra, em qual lado e em qual vaga. O banco é quem monta os times
create table if not exists public.salas (
  id text primary key check (id ~ '^t[23][a-z0-9]{10}$'), fmt int not null check (fmt in (2, 3)), aberta boolean not null default false, criado_em timestamptz not null default now(), comecou_em timestamptz, fim_em timestamptz, vencedor int check (vencedor in (-1, 0, 1)));
create table if not exists public.salas_gente (
  sala text not null references public.salas(id) on delete cascade, usuario uuid not null references public.profiles(id) on delete cascade, lado int not null check (lado in (0, 1)), vaga int not null check (vaga between 0 and 2),
  entrou_em timestamptz not null default now(), visto_em timestamptz not null default now(), voto int check (voto in (-1, 0, 1)), pontos int not null default 0, primary key (sala, usuario), unique (sala, lado, vaga));
create index if not exists salas_gente_usuario on public.salas_gente (usuario, entrou_em desc);
alter table public.salas enable row level security; alter table public.salas_gente enable row level security;
revoke all on public.salas, public.salas_gente from anon, authenticated;
create or replace function public.na_sala(s text) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.salas_gente where sala = s and usuario = auth.uid()) $$;
create or replace function public.sala_ver(s text) returns json language sql stable security definer set search_path = public as $$
  select case when public.na_sala(s) then (select json_build_object('id', x.id, 'fmt', x.fmt, 'aberta', x.aberta, 'comecou', x.comecou_em is not null, 'espera', extract(epoch from now() - x.criado_em)::int, 'vencedor', x.vencedor,
    'gente', (select json_agg(json_build_object('id', g.usuario, 'lado', g.lado, 'vaga', g.vaga, 'eu', g.usuario = auth.uid(), 'quem', public.lutador(g.usuario)) order by g.lado, g.vaga) from public.salas_gente g where g.sala = x.id)) from public.salas x where x.id = s) end $$;
create or replace function public.sala_entrar(fmt_ int, sala_ text default null, nova boolean default false) returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); s public.salas; a int; b int; l int; v int; novo text;
begin
  if u is null or public.bloqueado(u) then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if fmt_ not in (2, 3) then raise exception 'Formato inválido'; end if;
  if not public.passa_ritmo(u::text, 'sala', 12, 300) then raise exception 'muito_rapido'; end if;
  perform pg_advisory_xact_lock(hashtext('salas'));
  -- larga qualquer espera antiga; quem ficou 25 segundos sem dar sinal perde a vaga
  delete from public.salas_gente g using public.salas x where x.id = g.sala and x.comecou_em is null and (g.usuario = u and x.id is distinct from sala_ or g.visto_em < now() - interval '25 seconds');
  if sala_ is not null then select * into s from public.salas where id = sala_ and comecou_em is null and criado_em > now() - interval '30 minutes'; if not found then raise exception 'sala_fechada'; end if;
  elsif not nova then
    select x.* into s from public.salas x where x.fmt = fmt_ and not x.aberta and x.comecou_em is null and x.criado_em > now() - interval '10 minutes'
      and (select count(*) from public.salas_gente g where g.sala = x.id) between 1 and x.fmt * 2 - 1 order by x.criado_em limit 1;
  end if;
  if s.id is null then
    loop novo := 't' || fmt_ || substr(md5(random()::text || clock_timestamp()::text), 1, 10); exit when not exists (select 1 from public.salas where id = novo); end loop;
    insert into public.salas (id, fmt, aberta) values (novo, fmt_, nova) returning * into s;   -- aberta: sala de amigos, só entra quem tem o link
  end if;
  if not exists (select 1 from public.salas_gente where sala = s.id and usuario = u) then
    select count(*) filter (where lado = 0), count(*) filter (where lado = 1) into a, b from public.salas_gente where sala = s.id;
    if a + b >= s.fmt * 2 then raise exception 'sala_cheia'; end if;
    l := case when a <= b then 0 else 1 end; select min(k) into v from generate_series(0, s.fmt - 1) k where not exists (select 1 from public.salas_gente where sala = s.id and lado = l and vaga = k);
    insert into public.salas_gente (sala, usuario, lado, vaga) values (s.id, u, l, v);
  end if;
  update public.salas_gente set visto_em = now() where sala = s.id and usuario = u;
  if random() < .05 then delete from public.salas where criado_em < now() - interval '30 days'; end if;
  return public.sala_ver(s.id);
end $$;
-- enquanto espera, cada pessoa dá sinal; a sala começa cheia ou quando já tem gente dos dois lados e passou o tempo de espera
create or replace function public.sala_sinal(s text) returns json language plpgsql security definer set search_path = public as $$
declare x public.salas; n int; m int; a int; b int;
begin
  if not public.na_sala(s) then return null; end if;
  select * into x from public.salas where id = s for update;
  update public.salas_gente set visto_em = now() where sala = s and usuario = auth.uid();
  if x.comecou_em is null then
    delete from public.salas_gente where sala = s and visto_em < now() - interval '25 seconds';
    select count(*), count(*) filter (where lado = 0), count(*) filter (where lado = 1) into n, a, b from public.salas_gente where sala = s;
    if abs(a - b) > 1 then   -- alguém saiu: passa a última pessoa do lado cheio para o outro
      update public.salas_gente set lado = 1 - lado, vaga = (select min(k) from generate_series(0, x.fmt - 1) k where not exists (select 1 from public.salas_gente z where z.sala = s and z.lado = case when a > b then 1 else 0 end and z.vaga = k))
       where sala = s and usuario = (select usuario from public.salas_gente where sala = s and lado = case when a > b then 0 else 1 end order by entrou_em desc limit 1);
    end if;
    select extract(epoch from now() - max(entrou_em))::int into m from public.salas_gente where sala = s;
    if n = x.fmt * 2 or (n >= 2 and not x.aberta and m >= 15) then update public.salas set comecou_em = now() where id = s; end if;
  end if;
  return public.sala_ver(s);
end $$;
create or replace function public.sala_comecar(s text) returns json language plpgsql security definer set search_path = public as $$
begin   -- sala de amigos: quem abriu manda começar
  if not public.na_sala(s) or (select count(distinct lado) from public.salas_gente where sala = s) < 2 then raise exception 'Falta gente do outro lado'; end if;
  update public.salas set comecou_em = now() where id = s and comecou_em is null and aberta and auth.uid() = (select usuario from public.salas_gente where sala = s order by entrou_em limit 1); return public.sala_ver(s);
end $$;
create or replace function public.sala_sair(s text) returns void language sql security definer set search_path = public as $$
  delete from public.salas_gente g using public.salas x where g.sala = s and x.id = s and x.comecou_em is null and g.usuario = auth.uid() $$;
-- o resultado só vale quando as pessoas dos dois lados contam a mesma história
create or replace function public.sala_resultado(s text, lado_ int) returns json language plpgsql security definer set search_path = public as $$
declare x public.salas; u uuid := auth.uid(); g record; meu int := 0; d int;
begin
  if not public.na_sala(s) or lado_ not in (-1, 0, 1) then raise exception 'Luta inválida'; end if;
  select * into x from public.salas where id = s for update;
  if x.comecou_em is null or now() - x.comecou_em < interval '15 seconds' or now() - x.comecou_em > interval '20 minutes' then raise exception 'Luta inválida'; end if;
  update public.salas_gente set voto = lado_ where sala = s and usuario = u and voto is null;
  if x.fim_em is null and (select count(distinct lado) from public.salas_gente where sala = s and voto = lado_) = 2 and not exists (select 1 from public.salas_gente where sala = s and voto is not null and voto <> lado_) then
    update public.salas set fim_em = now(), vencedor = lado_ where id = s;
    if lado_ >= 0 then
      d := case when extract(hour from now() at time zone 'America/Sao_Paulo') = 20 then 2 else 1 end;
      -- o mesmo confronto não vale ponto mais que duas vezes no dia
      if (select count(*) from public.salas y where y.fim_em >= public.inicio_dia(public.hoje_br()) and y.vencedor >= 0 and y.id <> s and (select array_agg(usuario order by usuario) from public.salas_gente where sala = y.id) = (select array_agg(usuario order by usuario) from public.salas_gente where sala = s)) < 2 then
        for g in select usuario from public.salas_gente where sala = s and lado = lado_ and not public.bloqueado(usuario) loop update public.salas_gente set pontos = public.pagar_duelo(g.usuario, 'duelo_vivo', 15 * d, 5) where sala = s and usuario = g.usuario; end loop;
      end if;
    end if;
  end if;
  select pontos into meu from public.salas_gente where sala = s and usuario = u;
  return json_build_object('fechou', (select fim_em is not null from public.salas where id = s), 'pontos', meu);
end $$;

-- 40. chat da luta: passa pelo banco, que confere conta, ritmo e palavras, guarda por 30 dias e aceita denúncia
create or replace function public.texto_ofensivo(t text) returns boolean language sql immutable set search_path = public as $$
  with x as (select regexp_replace(translate(lower(coalesce(t, '')), 'áàâãäéèêëíìîïóòôõöúùûüçñ@4310$5!7', 'aaaaaeeeeiiiiooooouuuucnaaeiossit'), '(.)\1{2,}', '\1', 'g') y), z as (select y, regexp_replace(y, '[^a-z ]', '', 'g') w, regexp_replace(y, '[^a-z]', '', 'g') j from x)
  select public.texto_ruim(t) or public.texto_ruim(y) or public.texto_ruim(w)
    or w ~ '\m(macac[oa]s?|crioul[oa]s?|pret[oa]s? (imund|fedid|safad)\w*|nego (imund|fedid|safad)\w*|bixa|bicha|boiola|baitola|traveco|sapatao|mongol(oide)?|retardad[oa]s?|aleijad[oa]s?|judeu (imund|sujo|safad)\w*|terrorista de merda|favelad[oa] (imund|fedid|de merda)\w*|baiano burro|nordestin[oa] (burr|imund)\w*|nazista|heil hitler|white power|kkk white|gas the|estupr\w*|se mata|vai se matar|te mato|vou te matar|kill yourself|kys|rape\w*|faggot|nigger|nigga|tranny|chink|spic|vadia|piranha|puta|puto|merda|cacete|corno|otari[oa]|desgraca|lixo humano|filh[oa] da puta|foda se|fodase|foder|vsf|vtnc|tnc|pqp|whore|slut|dick|asshole)\M'
    or j ~ '(filhodaputa|vaisefuder|vaitomarnocu|vaisematar|killyourself|heilhitler|nigger|faggot)' from z $$;
create table if not exists public.chat_lutas (
  id bigint generated always as identity primary key, sala text not null references public.salas(id) on delete cascade, usuario uuid not null references public.profiles(id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 120), em timestamptz not null default now(), oculta boolean not null default false, revisada boolean not null default false);
create index if not exists chat_lutas_sala on public.chat_lutas (sala, id);
create table if not exists public.chat_denuncias (
  msg bigint not null references public.chat_lutas(id) on delete cascade, usuario uuid not null references public.profiles(id) on delete cascade,
  motivo text not null check (motivo in ('ofensa', 'preconceito', 'ameaca', 'assedio', 'spam', 'outro')), em timestamptz not null default now(), primary key (msg, usuario));
alter table public.chat_lutas enable row level security; alter table public.chat_denuncias enable row level security;
revoke all on public.chat_lutas, public.chat_denuncias from anon, authenticated;
create or replace function public.sala_falar(s text, texto_ text) returns json language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); x text := btrim(regexp_replace(regexp_replace(coalesce(texto_, ''), '[[:cntrl:]​-‏‪-‮⁦-⁩]', '', 'g'), '\s+', ' ', 'g')); n bigint;
begin
  if u is null or not public.na_sala(s) then raise exception 'Fora da sala' using errcode = '42501'; end if;
  if public.bloqueado(u) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
  if char_length(x) not between 1 and 120 then return json_build_object('erro', 'tamanho'); end if;
  if x ~* '(https?:|www\.|\.(com|net|org|br|gg|io|me|xyz|link)\M|discord\.|t\.me|wa\.me|@[a-z0-9._-]+\.|\d[\d ().-]{7,}\d)' then return json_build_object('erro', 'link'); end if;
  if public.texto_ofensivo(x) then perform public.passa_ritmo(u::text, 'chat-barrado', 99, 99); return json_build_object('erro', 'ofensa'); end if;
  if not public.passa_ritmo(u::text, 'chat', 12, 400) or exists (select 1 from public.chat_lutas where usuario = u and em > now() - interval '1.2 seconds') then return json_build_object('erro', 'rapido'); end if;
  if exists (select 1 from public.chat_lutas where sala = s and usuario = u and texto = x and em > now() - interval '20 seconds') then return json_build_object('erro', 'repetida'); end if;
  insert into public.chat_lutas (sala, usuario, texto) values (s, u, x) returning id into n;
  if random() < .02 then delete from public.chat_lutas c where c.em < now() - interval '30 days' and not exists (select 1 from public.chat_denuncias d where d.msg = c.id and d.em > now() - interval '90 days'); end if;
  return json_build_object('id', n, 'texto', x);
end $$;
create or replace function public.sala_ler(s text, depois bigint default 0) returns json language sql stable security definer set search_path = public as $$
  select case when public.na_sala(s) then coalesce((select json_agg(json_build_object('id', c.id, 'u', c.usuario, 'n', p.apelido, 't', c.texto) order by c.id) from (select * from public.chat_lutas where sala = s and id > coalesce(depois, 0) and not oculta order by id desc limit 40) c join public.profiles p on p.id = c.usuario
    where not exists (select 1 from public.chat_denuncias d where d.msg = c.id and d.usuario = auth.uid())), '[]'::json) end $$;
-- uma denúncia de conta firme por preconceito, ameaça ou assédio já esconde a mensagem até alguém olhar; as outras precisam de duas
create or replace function public.chat_denunciar(msg_ bigint, motivo_ text) returns boolean language plpgsql security definer set search_path = public as $$
declare c public.chat_lutas; u uuid := auth.uid();
begin
  select * into c from public.chat_lutas where id = msg_;
  if u is null or c.id is null or not public.na_sala(c.sala) or c.usuario = u then raise exception 'Denúncia inválida'; end if;
  if not public.passa_ritmo(u::text, 'chat-denuncia', 6, 30) then raise exception 'muito_rapido'; end if;
  insert into public.chat_denuncias (msg, usuario, motivo) values (msg_, u, motivo_) on conflict do nothing;
  update public.chat_lutas set oculta = true where id = msg_ and not revisada and ((motivo_ in ('preconceito', 'ameaca', 'assedio') and public.conta_firme(u)) or (select count(*) from public.chat_denuncias where msg = msg_) >= 2);
  return true;
end $$;
create or replace function public.admin_chat() returns json language plpgsql stable security definer set search_path = public as $$
begin
  perform public.so_admin();
  return coalesce((select json_agg(json_build_object('id', c.id, 'texto', c.texto, 'em', c.em, 'oculta', c.oculta, 'autor', public.lutador(c.usuario), 'motivos', d.m, 'n', d.n, 'vezes', (select count(distinct z.id) from public.chat_lutas z join public.chat_denuncias y on y.msg = z.id where z.usuario = c.usuario),
      'antes', (select json_agg(json_build_object('n', p.apelido, 't', a.texto) order by a.id) from (select * from public.chat_lutas a where a.sala = c.sala and a.id < c.id order by a.id desc limit 4) a join public.profiles p on p.id = a.usuario)) order by d.n desc, c.em desc)
    from (select msg, count(*) n, array_agg(distinct motivo) m from public.chat_denuncias group by msg) d join public.chat_lutas c on c.id = d.msg and not c.revisada limit 60), '[]'::json);
end $$;
create or replace function public.admin_chat_decidir(msg_ bigint, manter boolean) returns void language plpgsql security definer set search_path = public as $$
declare c public.chat_lutas;
begin
  perform public.so_admin(); update public.chat_lutas set revisada = true, oculta = not manter where id = msg_ returning * into c; if c.id is null then return; end if;
  insert into public.admin_log (admin, acao, alvo, detalhe) values (auth.uid(), case when manter then 'manteve mensagem do chat' else 'escondeu mensagem do chat' end, c.usuario, left(c.texto, 80));
end $$;

-- 41. canal ao vivo da sala: só entra e só fala quem está nela
do $$ begin
  if to_regclass('realtime.messages') is not null then
    execute 'drop policy if exists "pdh sala ouve" on realtime.messages'; execute 'create policy "pdh sala ouve" on realtime.messages for select to authenticated using (realtime.topic() like ''sala-%'' and public.na_sala(substr(realtime.topic(), 6)))';
    execute 'drop policy if exists "pdh sala fala" on realtime.messages'; execute 'create policy "pdh sala fala" on realtime.messages for insert to authenticated with check (realtime.topic() like ''sala-%'' and public.na_sala(substr(realtime.topic(), 6)))';
  end if;
exception when insufficient_privilege or undefined_function then raise notice 'Canal ao vivo sem regra: %', sqlerrm; end $$;
-- na lista da arena ninguém aparece com o nome de outra conta: cada aparelho prova de quem é
create table if not exists public.arena_provas (aba text primary key check (aba ~ '^[a-z0-9]{6,24}$'), usuario uuid not null references public.profiles(id) on delete cascade, em timestamptz not null default now());
alter table public.arena_provas enable row level security; revoke all on public.arena_provas from anon, authenticated;
create or replace function public.arena_prova(aba_ text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.bloqueado(auth.uid()) or not public.passa_ritmo(auth.uid()::text, 'prova', 10, 300) then return false; end if;
  insert into public.arena_provas (aba, usuario) values (aba_, auth.uid()) on conflict (aba) do update set em = now() where arena_provas.usuario = excluded.usuario;
  if random() < .02 then delete from public.arena_provas where em < now() - interval '1 day'; end if;
  return exists (select 1 from public.arena_provas where aba = aba_ and usuario = auth.uid());
end $$;
create or replace function public.arena_confere(abas text[]) returns table (aba text, id uuid, apelido text) language sql stable security definer set search_path = public as $$
  select a.aba, a.usuario, p.apelido from public.arena_provas a join public.profiles p on p.id = a.usuario where a.aba = any(abas[1:60]) and a.em > now() - interval '1 day' $$;

-- 42. permissões: cada tabela fica só com o que o site usa, e tabela nova nasce fechada
do $$ declare t record; begin
  for t in select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') loop execute format('revoke all on public.%I from anon, authenticated', t.relname); end loop;
end $$;
grant select (id, apelido, avatar, avatar_desc, bio, favorito, lang, pontos, criado_em, admin, avatar_cfg, apoiador, itens, equipe, ofensiva, ofensiva_max, vitrine, visitas, redes, numero, passe) on public.profiles to anon, authenticated;
grant update (apelido, avatar, avatar_cfg, bio, favorito, lang, vitrine, redes) on public.profiles to authenticated;
grant select on public.posts, public.avatar_itens, public.bolao, public.enquetes, public.secoes to anon, authenticated;
grant insert (autor, pagina, lang, tipo, titulo, texto, spoiler, resposta_a, imagem) on public.posts to authenticated; grant delete on public.posts to authenticated;
grant select, insert, update, delete on public.votos, public.reacoes to authenticated;
grant insert on public.denuncias to authenticated; grant select, insert on public.quiz, public.palpites, public.enquete_votos to authenticated; grant insert on public.enquetes to authenticated;
grant select on public.pontos_log, public.quiz_materia, public.arena, public.opinioes to authenticated;
grant insert, update, delete on public.bolao, public.secoes to authenticated; grant select, insert, update, delete on public.agenda to authenticated; grant select, update, delete on public.contatos, public.parcerias to authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
do $$ declare f record; begin   -- funções de gatilho não são para ser chamadas pelo site
  for f in select p.oid::regprocedure as n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prorettype = 'trigger'::regtype loop execute format('revoke execute on function %s from public, anon, authenticated', f.n); end loop;
  for f in select unnest(array['tem_fator(uuid)', 'passa_ritmo(text, text, int, int)', 'origem_pedido()', 'conta_firme(uuid)', 'texto_ofensivo(text)', 'so_admin()']) as n loop execute format('revoke execute on function public.%s from public, anon, authenticated', f.n); end loop;
  for f in select unnest(array['placar_votos(bigint[])', 'contar_visita(text, boolean, text)', 'contar_clique(text, text, text)', 'enviar_contato(text, text, text, text, text)', 'pedir_parceria(text, text, text, text[], text, text)', 'arena_confere(text[])']) as n loop execute format('revoke execute on function public.%s from public', f.n); execute format('grant execute on function public.%s to anon, authenticated', f.n); end loop;
  for f in select unnest(array['mfa_ok()', 'eh_admin()', 'entrou_agora()', 'minha_seguranca()', 'admin_cargo(uuid, boolean)', 'meu_perfil()', 'apagar_minha_conta()', 'na_sala(text)', 'sala_ver(text)', 'sala_entrar(int, text, boolean)', 'sala_sinal(text)', 'sala_comecar(text)', 'sala_sair(text)', 'sala_resultado(text, int)', 'sala_falar(text, text)', 'sala_ler(text, bigint)', 'chat_denunciar(bigint, text)', 'admin_chat()', 'admin_chat_decidir(bigint, boolean)', 'arena_prova(text)']) as n loop execute format('revoke execute on function public.%s from public, anon', f.n); execute format('grant execute on function public.%s to authenticated', f.n); end loop;
end $$;
notify pgrst, 'reload schema';
select 'Pronto: segurança e lutas em time ligadas' as resultado;
