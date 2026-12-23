-- PRO Dragon Hub v49: amigos, quiz contra o relógio, desafios e opiniões dos fãs. Rode antes a atualizacao-v48.sql.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- 27. v49: amigos, ofensiva em dupla, quiz contra o relógio, desafio no quiz e opiniões dos fãs ----------------------
create table if not exists public.amizades (
  a uuid not null references public.profiles(id) on delete cascade,   -- quem pediu
  b uuid not null references public.profiles(id) on delete cascade,
  pedido_em timestamptz not null default now(),
  aceito_em timestamptz,
  recusado_em timestamptz,
  dupla int not null default 0,       -- dias seguidos em que os dois fizeram a lição
  dupla_max int not null default 0,
  dupla_em date,
  primary key (a, b), check (a <> b)
);
create unique index if not exists amizades_par on public.amizades (least(a, b), greatest(a, b));
create index if not exists amizades_b on public.amizades (b);
alter table public.amizades enable row level security;
revoke all on public.amizades from anon, authenticated;
drop trigger if exists aa_barrar on public.amizades;
create trigger aa_barrar before insert on public.amizades for each row execute function public.barrar_bloqueado();

create or replace function public.sao_amigos(x uuid, y uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.amizades where aceito_em is not null and ((a = x and b = y) or (a = y and b = x))) $$;

create or replace function public.amizade_pedir(u uuid) returns text
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); r public.amizades;
begin
  if eu is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if u is null or u = eu or public.banido(u) or not exists (select 1 from public.profiles where id = u) then raise exception 'Lutador inválido'; end if;
  select * into r from public.amizades where (a = eu and b = u) or (a = u and b = eu) for update;
  if found then
    if r.aceito_em is not null then return 'amigos'; end if;
    if r.a = u then   -- a outra pessoa já tinha pedido: vira amizade na hora
      if public.bloqueado(eu) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
      update public.amizades set aceito_em = now(), recusado_em = null where a = r.a and b = r.b; return 'amigos';
    end if;
    if r.recusado_em is null or r.recusado_em > now() - interval '30 days' then return 'pedido'; end if;   -- quem recusou não é incomodado de novo por 30 dias
    update public.amizades set pedido_em = now(), recusado_em = null where a = r.a and b = r.b; return 'pedido';
  end if;
  if (select count(*) from public.amizades where a = eu and pedido_em > now() - interval '1 day') >= 20 then raise exception 'Já foram 20 pedidos hoje. Amanhã tem mais'; end if;
  if (select count(*) from public.amizades where aceito_em is not null and (a = eu or b = eu)) >= 200 then raise exception 'Já são 200 amigos, o limite'; end if;
  insert into public.amizades (a, b) values (eu, u); return 'pedido';
end $$;
create or replace function public.amizade_responder(u uuid, aceita boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.bloqueado(auth.uid()) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
  if aceita then update public.amizades set aceito_em = now(), recusado_em = null where a = u and b = auth.uid() and aceito_em is null;
  else update public.amizades set recusado_em = now() where a = u and b = auth.uid() and aceito_em is null; end if;
end $$;
create or replace function public.amizade_desfazer(u uuid) returns void language sql security definer set search_path = public as $$
  delete from public.amizades where (a = auth.uid() and b = u) or (a = u and b = auth.uid() and aceito_em is not null) $$;
create or replace function public.amizade_com(u uuid) returns text language sql stable security definer set search_path = public as $$
  select coalesce((select case when aceito_em is not null then 'amigos' when a = auth.uid() then 'pedido' when recusado_em is null then 'recebido' else 'nada' end
    from public.amizades where (a = auth.uid() and b = u) or (a = u and b = auth.uid())), 'nada') $$;

-- ofensiva em dupla: quando o segundo dos dois faz a lição do dia, a dupla ganha mais um dia. A cada 7, 20 pontos para cada um
create or replace function public.dupla_licao() returns trigger
language plpgsql security definer set search_path = public as $$
declare r record; n int;
begin
  for r in select z.a, z.b, z.dupla, z.dupla_em from public.amizades z where z.aceito_em is not null and (z.a = new.usuario or z.b = new.usuario) and (z.dupla_em is null or z.dupla_em < new.dia)
             and exists (select 1 from public.arena x where x.jogo = 'licao' and x.dia = new.dia and x.usuario = case when z.a = new.usuario then z.b else z.a end) loop
    n := case when r.dupla_em = new.dia - 1 then r.dupla + 1 else 1 end;
    update public.amizades set dupla = n, dupla_max = greatest(dupla_max, n), dupla_em = new.dia where a = r.a and b = r.b;
    if n % 7 = 0 then perform public.dar_pontos(r.a, 'dupla', 20, 3); perform public.dar_pontos(r.b, 'dupla', 20, 3); end if;
  end loop;
  return new;
end $$;
drop trigger if exists ao_fazer_licao_dupla on public.arena;
create trigger ao_fazer_licao_dupla after insert on public.arena for each row when (new.jogo = 'licao') execute function public.dupla_licao();

create or replace function public.pontos_ate(u uuid, ini timestamptz, fim timestamptz) returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(valor), 0)::int from public.pontos_log where usuario = u and criado_em >= ini and criado_em < fim $$;

create or replace function public.meus_amigos() returns json
language plpgsql stable security definer set search_path = public as $$
declare eu uuid := auth.uid(); h date := public.hoje_br(); seg timestamptz := public.inicio_dia(date_trunc('week', public.hoje_br())::date); am json; rk json; rc json; en json;
begin
  if eu is null then return null; end if;
  select json_agg(json_build_object('quem', public.lutador(t.o), 'dupla', case when t.dupla_em >= h - 1 then t.dupla else 0 end, 'recorde', t.dupla_max,
      'hoje', exists (select 1 from public.arena x where x.usuario = t.o and x.jogo = 'licao' and x.dia = h)) order by case when t.dupla_em >= h - 1 then t.dupla else 0 end desc, t.aceito_em) into am
    from (select case when a = eu then b else a end o, dupla, dupla_max, dupla_em, aceito_em from public.amizades where aceito_em is not null and (a = eu or b = eu)) t;
  -- ranking entre amigos: pontos da semana e a posição que cada um tinha ontem à meia-noite
  select json_agg(json_build_object('quem', public.lutador(q.o), 'pontos', q.p, 'pos', q.pos, 'antes', case when extract(isodow from h) = 1 then null else q.antes end) order by q.pos) into rk from (
    select w.*, row_number() over (order by p desc, o) pos, row_number() over (order by p0 desc, o) antes from (
      select o, public.pontos_ate(o, seg, now() + interval '1 minute') p, public.pontos_ate(o, seg, public.inicio_dia(h)) p0 from (
        select eu o union select case when a = eu then b else a end from public.amizades where aceito_em is not null and (a = eu or b = eu)) z where not public.banido(o)) w) q;
  select json_agg(json_build_object('quem', public.lutador(a), 'quando', pedido_em) order by pedido_em desc) into rc from public.amizades where b = eu and aceito_em is null and recusado_em is null and not public.banido(a);
  select json_agg(json_build_object('quem', public.lutador(b), 'quando', pedido_em) order by pedido_em desc) into en from public.amizades where a = eu and aceito_em is null;
  return json_build_object('amigos', coalesce(am, '[]'::json), 'ranking', coalesce(rk, '[]'::json), 'recebidos', coalesce(rc, '[]'::json), 'enviados', coalesce(en, '[]'::json),
    'eu_hoje', exists (select 1 from public.arena where usuario = eu and jogo = 'licao' and dia = h));
end $$;

-- 27b. quiz contra o relógio e desafio entre amigos: as perguntas são sorteadas aqui e cada resposta é conferida aqui. O gabarito nunca vai para o site
create table if not exists public.partidas_quiz (
  id bigint generated always as identity primary key,
  usuario uuid not null references public.profiles(id) on delete cascade,
  modo text not null check (modo in ('relogio', 'desafio')),
  lang text not null check (lang in ('pt', 'en')),
  refs jsonb not null,            -- [[pagina, idx], ...]
  respondidas int not null default 0,
  acertos int not null default 0,
  dia date not null default public.hoje_br(),
  inicio timestamptz not null default now(),
  fim timestamptz,
  pontos int not null default 0
);
create index if not exists partidas_usuario on public.partidas_quiz (usuario, dia);
create index if not exists partidas_dia on public.partidas_quiz (modo, dia);
alter table public.partidas_quiz enable row level security;
revoke all on public.partidas_quiz from anon, authenticated;
drop trigger if exists aa_barrar on public.partidas_quiz;
create trigger aa_barrar before insert on public.partidas_quiz for each row execute function public.barrar_bloqueado();
create table if not exists public.desafios_quiz (
  id bigint generated always as identity primary key,
  autor uuid not null references public.profiles(id) on delete cascade,
  rival uuid not null references public.profiles(id) on delete cascade,
  partida_a bigint references public.partidas_quiz(id) on delete cascade,
  partida_r bigint references public.partidas_quiz(id) on delete cascade,
  criado_em timestamptz not null default now(),
  enviado_em timestamptz, fim_em timestamptz,
  vitoria int check (vitoria in (-1, 0, 1)),   -- do lado de quem desafiou
  recusado boolean not null default false,
  pontos int not null default 0, check (autor <> rival)
);
create index if not exists desafios_quiz_rival on public.desafios_quiz (rival, criado_em desc);
create index if not exists desafios_quiz_autor on public.desafios_quiz (autor, criado_em desc);
alter table public.desafios_quiz enable row level security;
revoke all on public.desafios_quiz from anon, authenticated;

create or replace function public.sortear_perguntas(idioma text, n int) returns jsonb language sql volatile security definer set search_path = public as $$
  select jsonb_agg(jsonb_build_array(pagina, idx)) from (select pagina, idx from public.quiz_gabarito where pagina like idioma || '/%' order by random() limit n) t $$;

create or replace function public.quiz_comecar(modo_ text, idioma text, rival_ uuid default null, desafio_ bigint default null) returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); d public.desafios_quiz; r jsonb; p bigint; did bigint := null;
begin
  if u is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if idioma not in ('pt', 'en') then raise exception 'Idioma inválido'; end if;
  if (select count(*) from public.partidas_quiz where usuario = u and dia = public.hoje_br()) >= 40 then raise exception 'Já foram muitas partidas hoje. Amanhã tem mais'; end if;
  if modo_ = 'relogio' then r := public.sortear_perguntas(idioma, 40);
  elsif modo_ = 'desafio' and desafio_ is not null then
    select * into d from public.desafios_quiz where id = desafio_ and rival = u and enviado_em is not null and fim_em is null and not recusado and criado_em > now() - interval '7 days' for update;
    if not found then raise exception 'Já não dá para aceitar esse desafio'; end if;
    if d.partida_r is not null then   -- saiu no meio: continua a mesma partida, de onde parou
      return (select json_build_object('id', q.id, 'perguntas', q.refs, 'n', q.respondidas, 'acertos', q.acertos, 'desafio', d.id, 'rival', public.lutador(d.autor)) from public.partidas_quiz q where q.id = d.partida_r);
    end if;
    -- as mesmas perguntas de quem desafiou, no idioma de quem responde
    select jsonb_agg(jsonb_build_array(coalesce((select g.pagina from public.quiz_gabarito g where g.pagina like idioma || '/%' and regexp_replace(g.pagina, '^.*/', '') = regexp_replace(x->>0, '^.*/', '') and g.idx = (x->>1)::int limit 1), x->>0), (x->>1)::int) order by o) into r
      from public.partidas_quiz q, jsonb_array_elements(q.refs) with ordinality t(x, o) where q.id = d.partida_a;
    did := d.id;
  elsif modo_ = 'desafio' then
    if not public.sao_amigos(u, rival_) then raise exception 'Ainda não são amigos'; end if;
    if exists (select 1 from public.desafios_quiz where fim_em is null and not recusado and enviado_em is not null and criado_em > now() - interval '7 days' and ((autor = u and rival = rival_) or (autor = rival_ and rival = u))) then raise exception 'Já tem um desafio aberto entre vocês'; end if;
    r := public.sortear_perguntas(idioma, 10);
    delete from public.desafios_quiz where autor = u and rival = rival_ and enviado_em is null;
    insert into public.desafios_quiz (autor, rival) values (u, rival_) returning id into did;
  else raise exception 'Modo inválido'; end if;
  if r is null or jsonb_array_length(r) < 10 then raise exception 'Faltam perguntas no banco'; end if;
  insert into public.partidas_quiz (usuario, modo, lang, refs) values (u, modo_, idioma, r) returning id into p;
  if did is not null then
    if d.id is not null then update public.desafios_quiz set partida_r = p where id = did; else update public.desafios_quiz set partida_a = p where id = did; end if;
  end if;
  return json_build_object('id', p, 'perguntas', r, 'segundos', case when modo_ = 'relogio' then 60 end, 'desafio', did, 'rival', case when d.id is not null then public.lutador(d.autor) when rival_ is not null then public.lutador(rival_) end);
end $$;

-- uma resposta por pergunta, na ordem. Devolve a certa só depois de respondida
create or replace function public.quiz_responder(id_ bigint, n int, opcao int) returns json
language plpgsql security definer set search_path = public as $$
declare q public.partidas_quiz; c int; ok boolean;
begin
  select * into q from public.partidas_quiz where id = id_ and usuario = auth.uid() for update;
  if not found or q.fim is not null or n <> q.respondidas or n >= jsonb_array_length(q.refs) then raise exception 'Partida encerrada'; end if;
  if q.modo = 'relogio' and now() > q.inicio + interval '64 seconds' then return json_build_object('fim', true); end if;
  if q.modo = 'desafio' and now() > q.inicio + interval '20 minutes' then return json_build_object('fim', true); end if;
  select correta into c from public.quiz_gabarito where pagina = q.refs->n->>0 and idx = (q.refs->n->>1)::int;
  ok := coalesce(c = opcao, false);
  update public.partidas_quiz set respondidas = respondidas + 1, acertos = acertos + ok::int where id = id_;
  return json_build_object('ok', ok, 'certa', c);
end $$;

create or replace function public.quiz_terminar(id_ bigint) returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); q public.partidas_quiz; d public.desafios_quiz; o public.partidas_quiz; pts int := 0; v int; rec int; ganhou uuid; repetido boolean;
begin
  select * into q from public.partidas_quiz where id = id_ and usuario = u for update;
  if not found or q.fim is not null then raise exception 'Partida encerrada'; end if;
  update public.partidas_quiz set fim = now() where id = id_ returning * into q;
  if q.modo = 'relogio' then
    select coalesce(max(acertos), 0) into rec from public.partidas_quiz where usuario = u and modo = 'relogio' and fim is not null and id <> id_;
    -- a primeira partida do dia vale 1 ponto por acerto, até 20
    if q.acertos > 0 and not exists (select 1 from public.partidas_quiz where usuario = u and modo = 'relogio' and dia = q.dia and pontos > 0) then pts := public.pagar_duelo(u, 'quiz_relogio', least(20, q.acertos), 1); end if;
    update public.partidas_quiz set pontos = pts where id = id_;
    return json_build_object('acertos', q.acertos, 'respondidas', q.respondidas, 'pontos', pts, 'recorde', greatest(rec, q.acertos), 'novo', q.acertos > rec and rec > 0);
  end if;
  select * into d from public.desafios_quiz where partida_a = id_ or partida_r = id_ for update;
  if d.partida_a = id_ then update public.desafios_quiz set enviado_em = now() where id = d.id; return json_build_object('acertos', q.acertos, 'respondidas', q.respondidas, 'pontos', 0, 'esperando', true); end if;
  select * into o from public.partidas_quiz where id = d.partida_a;
  -- mais acertos vence; empatou, vence quem foi mais rápido
  v := case when q.acertos <> o.acertos then sign(q.acertos - o.acertos)::int else sign(extract(epoch from (o.fim - o.inicio)) - extract(epoch from (q.fim - q.inicio)))::int end;
  ganhou := case v when 1 then u when -1 then d.autor end;
  repetido := exists (select 1 from public.desafios_quiz x where x.pontos > 0 and x.fim_em >= public.inicio_dia(public.hoje_br()) and ((x.autor = d.autor and x.rival = u) or (x.autor = u and x.rival = d.autor)));
  if ganhou is not null and not repetido and greatest(q.acertos, o.acertos) >= 5 then pts := public.pagar_duelo(ganhou, 'quiz_desafio', 10, 3); end if;
  update public.desafios_quiz set fim_em = now(), vitoria = -v, pontos = pts where id = d.id;
  return json_build_object('acertos', q.acertos, 'respondidas', q.respondidas, 'vitoria', v, 'deles', o.acertos, 'tempo', round(extract(epoch from (q.fim - q.inicio))), 'tempo_deles', round(extract(epoch from (o.fim - o.inicio))), 'pontos', case when ganhou = u then pts else 0 end);
end $$;
create or replace function public.quiz_recusar(id_ bigint) returns void language sql security definer set search_path = public as $$
  update public.desafios_quiz set recusado = true where id = id_ and rival = auth.uid() and fim_em is null and partida_r is null $$;

create or replace function public.painel_quiz() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'recorde', (select max(acertos) from public.partidas_quiz where usuario = auth.uid() and modo = 'relogio' and fim is not null),
    'vale', not exists (select 1 from public.partidas_quiz where usuario = auth.uid() and modo = 'relogio' and dia = public.hoje_br() and pontos > 0),
    'semana', coalesce((select json_agg(json_build_object('quem', public.lutador(t.usuario), 'acertos', t.m) order by t.m desc, t.e) from (
        select usuario, max(acertos) m, min(fim) e from public.partidas_quiz where modo = 'relogio' and fim is not null and acertos > 0 and dia >= date_trunc('week', public.hoje_br())::date and not public.banido(usuario) group by usuario order by 2 desc, 3 limit 5) t), '[]'::json),
    'recebidos', coalesce((select json_agg(json_build_object('id', d.id, 'quem', public.lutador(d.autor)) order by d.id desc) from public.desafios_quiz d where d.rival = auth.uid() and d.enviado_em is not null and d.fim_em is null and not d.recusado and d.criado_em > now() - interval '7 days' and not public.banido(d.autor)), '[]'::json),
    'ultimos', coalesce((select json_agg(x.j) from (select json_build_object('quem', public.lutador(case when d.autor = auth.uid() then d.rival else d.autor end), 'vitoria', case when d.autor = auth.uid() then d.vitoria else -d.vitoria end,
        'meu', case when d.autor = auth.uid() then pa.acertos else pr.acertos end, 'dele', case when d.autor = auth.uid() then pr.acertos else pa.acertos end) j
        from public.desafios_quiz d join public.partidas_quiz pa on pa.id = d.partida_a join public.partidas_quiz pr on pr.id = d.partida_r where d.fim_em is not null and auth.uid() in (d.autor, d.rival) order by d.fim_em desc limit 4) x), '[]'::json)) $$;

-- 27c. opiniões e marcações dos fãs: uma tabela só para sagas vistas, notas, personagens seguidos, votações, coleção e cartas
create table if not exists public.opinioes (
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  tipo text not null check (tipo in ('saga_vista', 'saga_nota', 'seguir', 'transf', 'termo', 'hype', 'mxa', 'ep_nota', 'ep_momento', 'tenho', 'quero', 'carta', 'jogo')),
  alvo text not null check (alvo ~ '^[a-z0-9][a-z0-9:_./-]{0,99}$'),
  valor int not null check (valor between 0 and 20),
  em timestamptz not null default now(),
  primary key (usuario, tipo, alvo)
);
create index if not exists opinioes_alvo on public.opinioes (tipo, alvo, valor);
alter table public.opinioes enable row level security;
revoke all on public.opinioes from anon, authenticated;
grant select on public.opinioes to authenticated;
drop policy if exists "ver minhas opinioes" on public.opinioes;
create policy "ver minhas opinioes" on public.opinioes for select to authenticated using (usuario = auth.uid());
drop trigger if exists aa_barrar on public.opinioes;
create trigger aa_barrar before insert or update on public.opinioes for each row execute function public.barrar_bloqueado();

create or replace function public.opinar(tipo_ text, alvo_ text, valor_ int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if valor_ is null then delete from public.opinioes where usuario = auth.uid() and tipo = tipo_ and alvo = alvo_; return; end if;
  if tipo_ in ('saga_nota', 'ep_nota') and valor_ not between 1 and 5 then raise exception 'Nota inválida'; end if;
  if tipo_ in ('termo', 'mxa') and valor_ not between 1 and 2 then raise exception 'Voto inválido'; end if;
  if tipo_ in ('hype', 'saga_vista', 'seguir', 'tenho', 'quero', 'carta', 'jogo') and valor_ <> 1 then raise exception 'Valor inválido'; end if;
  if (select count(*) from public.opinioes where usuario = auth.uid()) >= 3000 then raise exception 'Já são marcações demais'; end if;
  insert into public.opinioes (usuario, tipo, alvo, valor) values (auth.uid(), tipo_, alvo_, valor_) on conflict (usuario, tipo, alvo) do update set valor = excluded.valor, em = now();
end $$;
-- só totais: ninguém vê o voto de ninguém
create or replace function public.placar_opinioes(tipo_ text, alvos text[]) returns table (alvo text, valor int, n bigint)
language sql stable security definer set search_path = public as $$
  select o.alvo, o.valor, count(*) from public.opinioes o where o.tipo = tipo_ and o.alvo = any(alvos[1:200]) group by 1, 2 $$;
create or replace function public.top_opinioes(tipo_ text, prefixo text, dias int default 3650, lim int default 10) returns table (alvo text, n bigint, media numeric)
language sql stable security definer set search_path = public as $$
  select o.alvo, count(*), round(avg(o.valor), 2) from public.opinioes o where o.tipo = tipo_ and starts_with(o.alvo, prefixo) and o.em > now() - make_interval(days => dias) and tipo_ in ('hype', 'saga_nota', 'ep_nota', 'seguir', 'quero') group by 1 order by 2 desc, 3 desc limit least(lim, 50) $$;
-- o que aparece no perfil dos outros
create or replace function public.resumo_fa(u uuid) returns json language sql stable security definer set search_path = public as $$
  select json_build_object('sagas', count(*) filter (where tipo = 'saga_vista'), 'cartas', count(*) filter (where tipo = 'carta'), 'colecao', count(*) filter (where tipo = 'tenho'), 'segue', count(*) filter (where tipo = 'seguir'),
    'amigos', (select count(*) from public.amizades where aceito_em is not null and (a = u or b = u))) from public.opinioes where usuario = u $$;

-- avisos: acrescenta amizade e desafio do quiz
create or replace function public.avisos() returns table (tipo text, post bigint, pagina text, raiz bigint, apelido text, texto text, n bigint, quando timestamptz, novo boolean)
language sql stable security definer set search_path = public as $$
  with eu as (select id, avisos_vistos from public.profiles where id = auth.uid())
  select * from (
    select 'resposta'::text, r.id, r.pagina, coalesce(r.resposta_a, r.id), p.apelido, left(r.texto, 120), 1::bigint, r.criado_em, r.criado_em > eu.avisos_vistos
      from eu join public.posts m on m.autor = eu.id join public.posts r on r.resposta_a = m.id and r.autor <> eu.id and not r.oculto join public.profiles p on p.id = r.autor
     where r.criado_em > now() - interval '30 days'
    union all
    select 'mencao', r.id, r.pagina, coalesce(r.resposta_a, r.id), p.apelido, left(r.texto, 120), 1::bigint, r.criado_em, r.criado_em > eu.avisos_vistos
      from eu join public.mencoes c on c.usuario = eu.id join public.posts r on r.id = c.post and not r.oculto join public.profiles p on p.id = r.autor
     where r.criado_em > now() - interval '30 days' and not exists (select 1 from public.posts m where m.id = r.resposta_a and m.autor = eu.id)
    union all
    select 'voto', m.id, m.pagina, coalesce(m.resposta_a, m.id), null, left(coalesce(m.titulo, m.texto), 120), count(*), max(v.criado_em), max(v.criado_em) > max(eu.avisos_vistos)
      from eu join public.posts m on m.autor = eu.id join public.votos v on v.post = m.id and v.valor = 1 and v.usuario <> eu.id
     where v.criado_em > now() - interval '30 days' group by m.id
    union all
    select 'duelo', d.id, 'duelo', d.id, p.apelido, '', 1::bigint, d.enviado_em, d.enviado_em > eu.avisos_vistos
      from eu join public.duelos d on d.rival = eu.id and d.modo = 'desafio' and d.golpes is not null and d.contra is null and not d.recusado join public.profiles p on p.id = d.autor
     where d.criado_em > now() - interval '7 days' and not public.banido(d.autor)
    union all
    select 'duelo_fim', d.id, 'duelo', d.id, p.apelido, d.vitoria::text, 1::bigint, d.fim_em, d.fim_em > eu.avisos_vistos
      from eu join public.duelos d on d.autor = eu.id and d.modo = 'desafio' and d.fim_em is not null join public.profiles p on p.id = d.rival
     where d.fim_em > now() - interval '7 days'
    union all
    select 'amizade', 0, 'amigos', 0, p.apelido, '', 1::bigint, z.pedido_em, z.pedido_em > eu.avisos_vistos
      from eu join public.amizades z on z.b = eu.id and z.aceito_em is null and z.recusado_em is null join public.profiles p on p.id = z.a where not public.banido(z.a)
    union all
    select 'amizade_ok', 0, 'amigos', 0, p.apelido, '', 1::bigint, z.aceito_em, z.aceito_em > eu.avisos_vistos
      from eu join public.amizades z on z.a = eu.id and z.aceito_em > now() - interval '14 days' join public.profiles p on p.id = z.b
    union all
    select 'quiz', d.id, 'quiz', d.id, p.apelido, '', 1::bigint, d.enviado_em, d.enviado_em > eu.avisos_vistos
      from eu join public.desafios_quiz d on d.rival = eu.id and d.enviado_em is not null and d.fim_em is null and not d.recusado join public.profiles p on p.id = d.autor
     where d.criado_em > now() - interval '7 days' and not public.banido(d.autor)
    union all
    select 'quiz_fim', d.id, 'quiz', d.id, p.apelido, d.vitoria::text, 1::bigint, d.fim_em, d.fim_em > eu.avisos_vistos
      from eu join public.desafios_quiz d on d.autor = eu.id and d.fim_em > now() - interval '7 days' join public.profiles p on p.id = d.rival
  ) t order by 8 desc limit 40;
$$;

do $$ declare f text; begin
  foreach f in array array['sao_amigos(uuid, uuid)', 'pontos_ate(uuid, timestamptz, timestamptz)', 'sortear_perguntas(text, int)', 'dupla_licao()'] loop execute format('revoke execute on function public.%s from public, anon, authenticated', f); end loop;
  foreach f in array array['amizade_pedir(uuid)', 'amizade_responder(uuid, boolean)', 'amizade_desfazer(uuid)', 'amizade_com(uuid)', 'meus_amigos()', 'quiz_comecar(text, text, uuid, bigint)', 'quiz_responder(bigint, int, int)', 'quiz_terminar(bigint)', 'quiz_recusar(bigint)', 'opinar(text, text, int)'] loop
    execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
  foreach f in array array['painel_quiz()', 'placar_opinioes(text, text[])', 'top_opinioes(text, text, int, int)', 'resumo_fa(uuid)'] loop execute format('grant execute on function public.%s to anon, authenticated', f); end loop;
end $$;
