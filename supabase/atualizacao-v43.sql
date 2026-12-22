-- PRO Dragon Hub v43: lição do dia, cápsula e convite de amigo. Precisa da v39 já rodada.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- 23. v43: lição do dia (é ela que conta a ofensiva e libera a cápsula) e convite de amigo, com trava por aparelho
alter table public.arena drop constraint if exists arena_jogo_check;
alter table public.arena add constraint arena_jogo_check check (jogo in ('capsula', 'batalha', 'guerreiro', 'esfera', 'pedido', 'torneio', 'inicio', 'licao'));

-- código curto de cada pessoa, para o link de convite
alter table public.profiles add column if not exists codigo text generated always as (substr(md5(id::text), 1, 8)) stored;
create index if not exists perfil_codigo on public.profiles (codigo);

-- em quais aparelhos cada conta entrou (um número aleatório que fica no navegador; ninguém lê pelo site)
create table if not exists public.aparelhos (
  aparelho text not null check (char_length(aparelho) between 16 and 64),
  usuario uuid not null references public.profiles(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (aparelho, usuario)
);
alter table public.aparelhos enable row level security;
revoke all on public.aparelhos from anon, authenticated;

create table if not exists public.convites (
  convidado uuid primary key references public.profiles(id) on delete cascade,
  quem uuid not null references public.profiles(id) on delete cascade,
  criado_em timestamptz not null default now(),
  pago_em timestamptz,
  check (convidado <> quem)
);
create index if not exists convites_quem on public.convites (quem);
alter table public.convites enable row level security;
revoke all on public.convites from anon, authenticated;

create or replace function public.dias_licao(u uuid) returns int
language sql stable security definer set search_path = public as $$ select count(*)::int from public.arena where usuario = u and jogo = 'licao' $$;
revoke execute on function public.dias_licao(uuid) from public, anon, authenticated;

-- o convite só paga quando o amigo fez a lição em 3 dias diferentes; no máximo 10 por mês para quem convida
create or replace function public.pagar_convite(u uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c record;
begin
  select * into c from public.convites where convidado = u and pago_em is null for update;
  if not found or public.dias_licao(u) < 3 then return; end if;
  update public.convites set pago_em = now() where convidado = u;
  perform public.dar_pontos(u, 'convidado', 30, 1);
  if (select count(*) from public.convites where quem = c.quem and pago_em >= public.inicio_dia(date_trunc('month', public.hoje_br())::date)) <= 10 then
    perform public.dar_pontos(c.quem, 'convite', 50, 10);
  end if;
end $$;
revoke execute on function public.pagar_convite(uuid) from public, anon, authenticated;

-- lição do dia: passar em uma fase da trilha (7 de 10), nova ou de revisão. Só ela conta a ofensiva
create or replace function public.ofensiva_trilha() returns trigger language plpgsql security definer set search_path = public as $$ begin return new; end $$;
drop trigger if exists ao_jogar_trilha on public.quiz_materia;
drop function if exists public.ofensiva_trilha();
create or replace function public.fazer_licao(u uuid) returns void
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into public.arena (usuario, jogo, dia) values (u, 'licao', public.hoje_br()) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then perform public.marcar_ofensiva(u); perform public.pagar_convite(u); end if;
end $$;
revoke execute on function public.fazer_licao(uuid) from public, anon, authenticated;

create or replace function public.corrigir_quiz_materia(pag text, respostas int[]) returns int
language plpgsql security definer set search_path = public as $$
declare n int := 0; g record; total int;
begin
  select count(*) into total from public.quiz_gabarito where pagina = pag;
  if total = 0 then return null; end if;
  for g in select idx, correta from public.quiz_gabarito where pagina = pag loop
    if respostas[g.idx + 1] = g.correta then n := n + 1; end if;
  end loop;
  if auth.uid() is not null then
    -- primeira tentativa dá os pontos; as seguintes só guardam o melhor resultado (para passar de fase)
    insert into public.quiz_materia (usuario, pagina, acertos) values (auth.uid(), pag, n)
      on conflict (usuario, pagina) do update set acertos = greatest(public.quiz_materia.acertos, excluded.acertos);
    if n >= ceil(total * .7) then perform public.fazer_licao(auth.uid()); end if;
  end if;
  return n;
end $$;

-- cápsula: só abre depois da lição do dia
create or replace function public.abrir_capsula() returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); h date := public.hoje_br(); seq int; r float := random(); pts int; peca text; n int;
begin
  if u is null then raise exception 'Entre para abrir a cápsula'; end if;
  if not exists (select 1 from public.arena where usuario = u and jogo = 'licao' and dia = h) then raise exception 'Faça a lição de hoje para abrir a cápsula'; end if;
  insert into public.arena (usuario, jogo, dia) values (u, 'capsula', h) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'A cápsula de hoje já foi aberta'; end if;
  select ofensiva into seq from public.profiles where id = u;
  if seq > 0 and seq % 7 = 0 then pts := 100; peca := public.dar_peca(u); if peca is null then pts := 150; end if;
  else pts := case when r < .45 then 10 when r < .75 then 15 when r < .92 then 25 when r < .985 then 40 else 80 end; end if;
  update public.arena set pontos = pts, item = peca where usuario = u and jogo = 'capsula' and dia = h;
  perform public.dar_pontos(u, 'capsula', pts, 1);
  return json_build_object('pontos', pts, 'item', peca, 'ofensiva', seq);
end $$;

-- batalha, guerreiro e esfera continuam dando pontos, mas não contam mais para a ofensiva
create or replace function public.votar_batalha(lado int) returns void
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null or lado not in (0, 1) then raise exception 'Voto inválido'; end if;
  insert into public.arena (usuario, jogo, dia, opcao, pontos) values (auth.uid(), 'batalha', public.hoje_br(), lado, 5) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then perform public.dar_pontos(auth.uid(), 'batalha', 5, 1); end if;
end $$;
create or replace function public.jogar_guerreiro(tentativa int) returns int
language plpgsql security definer set search_path = public as $$
declare n int; pts int := case tentativa when 1 then 20 when 2 then 16 when 3 then 12 when 4 then 8 when 5 then 5 else 0 end;
begin
  if auth.uid() is null or tentativa not between 0 and 5 then raise exception 'Partida inválida'; end if;
  insert into public.arena (usuario, jogo, dia, opcao, pontos) values (auth.uid(), 'guerreiro', public.hoje_br(), tentativa, pts) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 and pts > 0 then perform public.dar_pontos(auth.uid(), 'guerreiro', pts, 1); end if;
  return case when n = 1 then pts else 0 end;
end $$;
create or replace function public.pegar_esfera(n int) returns int
language plpgsql security definer set search_path = public as $$
declare seg date := date_trunc('week', public.hoje_br())::date; ok int;
begin
  if auth.uid() is null or n not between 1 and 7 or seg + (n - 1) > public.hoje_br() then raise exception 'Esfera fora do dia'; end if;
  insert into public.arena (usuario, jogo, dia, opcao, pontos) values (auth.uid(), 'esfera', seg + (n - 1), n, 5) on conflict do nothing;
  get diagnostics ok = row_count;
  if ok = 1 then perform public.dar_pontos(auth.uid(), 'esfera', 5, 7); end if;
  return (select count(*)::int from public.arena where usuario = auth.uid() and jogo = 'esfera' and dia >= seg);
end $$;

create or replace function public.meu_dia() returns json
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); h date := public.hoje_br(); seg date := date_trunc('week', public.hoje_br())::date; p record;
begin
  if u is null then return null; end if;
  select * into p from public.profiles where id = u;
  return json_build_object('hoje', h,
    'licao', exists (select 1 from public.arena where usuario = u and jogo = 'licao' and dia = h),
    'capsula', (select json_build_object('pontos', a.pontos, 'item', a.item) from public.arena a where usuario = u and jogo = 'capsula' and dia = h),
    'ofensiva', case when p.ativo_em >= h - 1 then p.ofensiva else 0 end, 'recorde', p.ofensiva_max, 'ativo', coalesce(p.ativo_em = h, false),
    'inicio', public.primeiros_passos(u), 'inicio_feito', exists (select 1 from public.arena where usuario = u and jogo = 'inicio'),
    'batalha', (select opcao from public.arena where usuario = u and jogo = 'batalha' and dia = h),
    'batalha_ontem', (select opcao from public.arena where usuario = u and jogo = 'batalha' and dia = h - 1),
    'guerreiro', (select json_build_object('tentativa', a.opcao, 'pontos', a.pontos) from public.arena a where usuario = u and jogo = 'guerreiro' and dia = h),
    'esferas', coalesce((select json_agg(opcao order by opcao) from public.arena where usuario = u and jogo = 'esfera' and dia >= seg), '[]'::json),
    'pedido', (select json_build_object('pontos', a.pontos, 'item', a.item) from public.arena a where usuario = u and jogo = 'pedido' and dia = seg),
    'equipe', p.equipe, 'troca', p.equipe is null or p.equipe_em < date_trunc('month', h)::date, 'itens', p.itens,
    'fases', coalesce((select json_agg(distinct regexp_replace(q.pagina, '^.*/', '')) from public.quiz_materia q where q.usuario = u and q.acertos >= 7), '[]'::json));
end $$;

-- guarda o aparelho da conta que entrou
create or replace function public.registrar_aparelho(aparelho_ text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or char_length(coalesce(aparelho_, '')) not between 16 and 64 then return; end if;
  if (select count(*) from public.aparelhos where usuario = auth.uid()) >= 30 then return; end if;
  insert into public.aparelhos (aparelho, usuario) values (aparelho_, auth.uid()) on conflict do nothing;
end $$;
create or replace function public.quem_convidou(codigo_ text) returns text
language sql stable security definer set search_path = public as $$ select apelido from public.profiles where codigo = lower(codigo_) limit 1 $$;
-- responde: ok, antigo (a conta não é nova), aparelho (outra conta já entrou neste aparelho) ou invalido
create or replace function public.aceitar_convite(codigo_ text, aparelho_ text) returns text
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); dono uuid;
begin
  if u is null or char_length(coalesce(aparelho_, '')) not between 16 and 64 then return 'invalido'; end if;
  perform public.registrar_aparelho(aparelho_);
  if exists (select 1 from public.convites where convidado = u) then return 'ok'; end if;
  select id into dono from public.profiles where codigo = lower(codigo_) limit 1;
  if dono is null or dono = u then return 'invalido'; end if;
  if (select criado_em from public.profiles where id = u) < now() - interval '3 days' then return 'antigo'; end if;
  if exists (select 1 from public.aparelhos where aparelho = aparelho_ and usuario <> u) then return 'aparelho'; end if;
  insert into public.convites (convidado, quem) values (u, dono) on conflict do nothing;
  perform public.pagar_convite(u);
  return 'ok';
end $$;
create or replace function public.meus_convites() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('codigo', (select codigo from public.profiles where id = auth.uid()),
    'mes', (select count(*) from public.convites where quem = auth.uid() and pago_em >= public.inicio_dia(date_trunc('month', public.hoje_br())::date)), 'limite', 10,
    'amigos', coalesce((select json_agg(json_build_object('id', p.id, 'apelido', p.apelido, 'avatar_cfg', p.avatar_cfg, 'apoiador', p.apoiador, 'admin', p.admin, 'itens', p.itens, 'pontos', p.pontos, 'dias', least(3, public.dias_licao(p.id)), 'pago', c.pago_em is not null) order by c.criado_em desc)
       from (select * from public.convites where quem = auth.uid() order by criado_em desc limit 20) c join public.profiles p on p.id = c.convidado), '[]'::json));
$$;

do $$ declare f text; begin
  execute 'grant execute on function public.quem_convidou(text) to anon, authenticated';
  foreach f in array array['abrir_capsula()', 'votar_batalha(int)', 'jogar_guerreiro(int)', 'pegar_esfera(int)', 'meu_dia()', 'registrar_aparelho(text)', 'aceitar_convite(text, text)', 'meus_convites()'] loop
    execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
end $$;
