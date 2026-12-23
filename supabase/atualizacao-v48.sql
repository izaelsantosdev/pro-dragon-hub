-- PRO Dragon Hub v48: duelo de energia. Rode antes a atualizacao-v47.sql.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- 26. v48: duelo de energia (bot, outra pessoa e equipe) ------------------------------------------------
-- cada luta são 5 golpes de 0 a 100. O adversário é sorteado aqui; a pessoa só manda os próprios golpes, e quem decide o resultado e os pontos é o banco.
create table if not exists public.duelos (
  id bigint generated always as identity primary key,
  autor uuid not null references public.profiles(id) on delete cascade,
  rival uuid references public.profiles(id) on delete cascade,
  modo text not null check (modo in ('bot', 'gente', 'desafio', 'equipe')),
  nivel int check (nivel between 1 and 7),
  equipe text, contra_equipe text,
  golpes int[], contra int[],
  dia date not null default public.hoje_br(),
  criado_em timestamptz not null default now(),
  resposta_em timestamptz,
  fim_em timestamptz,
  vitoria int check (vitoria in (-1, 0, 1)),   -- do lado de quem começou: 1 venceu, 0 empate, -1 perdeu
  recusado boolean not null default false,
  pontos int not null default 0
);
alter table public.duelos add column if not exists enviado_em timestamptz;   -- quando a luta gravada chegou para quem foi desafiado
create index if not exists duelos_autor on public.duelos (autor, dia);
create index if not exists duelos_rival on public.duelos (rival, criado_em desc) where rival is not null;
create index if not exists duelos_dia on public.duelos (modo, dia);
alter table public.duelos enable row level security;
revoke all on public.duelos from anon, authenticated;
create table if not exists public.duelo_dias (dia date primary key, pago_em timestamptz not null default now());
alter table public.duelo_dias enable row level security;
revoke all on public.duelo_dias from anon, authenticated;
drop trigger if exists aa_barrar on public.duelos;
create trigger aa_barrar before insert or update on public.duelos for each row execute function public.barrar_bloqueado();

create or replace function public.forca(g int[]) returns int language sql immutable as $$ select coalesce(sum(x), 0)::int from unnest(g) x $$;
-- os golpes do bot: quanto maior o nível, mais forte e mais regular
create or replace function public.golpes_bot(n int) returns int[] language sql volatile set search_path = public as $$
  select array_agg(greatest(8, least(100, round((array[38, 48, 58, 67, 75, 82, 88])[n] + (random() + random() - 1) * (array[30, 28, 25, 22, 18, 15, 11])[n])))::int) from generate_series(1, 5) $$;
create or replace function public.lutador(u uuid) returns json language sql stable security definer set search_path = public as $$
  select json_build_object('id', p.id, 'apelido', p.apelido, 'avatar', p.avatar, 'avatar_cfg', p.avatar_cfg, 'pontos', p.pontos, 'apoiador', p.apoiador, 'admin', p.admin, 'itens', p.itens, 'equipe', p.equipe) from public.profiles p where p.id = u $$;
-- as quatro equipes se revezam: cada dia um adversário diferente, e em três dias todo mundo enfrentou todo mundo
create or replace function public.rival_equipe(nome text, d date) returns text language sql immutable as $$
  select (array['saiyajins', 'namek', 'deuses', 'androides'])[((array_position(array['saiyajins', 'namek', 'deuses', 'androides'], nome) - 1) # ((d - date '2026-01-01') % 3 + 1)) + 1] $$;
-- a força da equipe no dia: as 5 melhores lutas somadas
create or replace function public.forca_equipe(nome text, d date) returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(f), 0)::int from (select public.forca(golpes) f from public.duelos where modo = 'equipe' and equipe = nome and dia = d and golpes is not null order by 1 desc limit 5) t $$;
create or replace function public.pagar_duelo(u uuid, motivo_ text, valor_ int, limite int) returns int
language plpgsql security definer set search_path = public as $$
declare a bigint; b bigint;
begin
  select pontos into a from public.profiles where id = u; perform public.dar_pontos(u, motivo_, valor_, limite);
  select pontos into b from public.profiles where id = u; return coalesce(b - a, 0)::int;
end $$;
-- fecha os dias que passaram: quem lutou pela equipe vencedora ganha 10 pontos. Roda sozinha quando alguém abre o duelo
create or replace function public.fechar_duelos_equipe() returns void
language plpgsql security definer set search_path = public as $$
declare d date; r record;
begin
  for d in select distinct x.dia from public.duelos x where x.modo = 'equipe' and x.golpes is not null and x.dia < public.hoje_br() and x.dia >= public.hoje_br() - 7
            and not exists (select 1 from public.duelo_dias y where y.dia = x.dia) order by 1 loop
    insert into public.duelo_dias (dia) values (d) on conflict do nothing;
    if not found then continue; end if;
    for r in select x.id, x.autor, sign(public.forca_equipe(x.equipe, d) - public.forca_equipe(x.contra_equipe, d))::int s from public.duelos x where x.modo = 'equipe' and x.dia = d and x.golpes is not null loop
      update public.duelos set vitoria = r.s, pontos = case when r.s = 1 then 10 else 0 end where id = r.id;
      if r.s = 1 then perform public.dar_pontos(r.autor, 'duelo_equipe', 10, 99); end if;
    end loop;
  end loop;
end $$;

create or replace function public.comecar_duelo(modo_ text, nivel_ int default null, rival_ uuid default null) returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); h date := public.hoje_br(); c int[]; r uuid; eq text; ce text; novo bigint;
begin
  if u is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  delete from public.duelos where autor = u and golpes is null and criado_em < now() - interval '1 hour';
  if (select count(*) from public.duelos where autor = u and dia = h) >= 80 then raise exception 'Já foram muitas lutas hoje. Amanhã tem mais'; end if;
  if modo_ = 'bot' then
    if nivel_ is null or nivel_ not between 1 and 7 then raise exception 'Nível inválido'; end if;
    if nivel_ > 1 and not exists (select 1 from public.duelos where autor = u and modo = 'bot' and nivel = nivel_ - 1 and vitoria = 1) then raise exception 'Ainda falta vencer o nível anterior'; end if;
    c := public.golpes_bot(nivel_);
  elsif modo_ = 'gente' then
    -- uma luta gravada nos últimos 30 dias, de preferência de alguém com pontos parecidos
    select t.autor, t.golpes into r, c from (
      select distinct on (d.autor) d.autor, d.golpes, p.pontos from public.duelos d join public.profiles p on p.id = d.autor
       where d.modo in ('gente', 'desafio', 'equipe') and d.golpes is not null and d.autor <> u and d.dia >= h - 30 and not public.banido(d.autor)
         and not exists (select 1 from public.duelos j where j.autor = u and j.modo = 'gente' and j.rival = d.autor and j.dia = h and j.golpes is not null)
       order by d.autor, d.id desc) t
      order by abs(t.pontos - (select pontos from public.profiles where id = u)) * (.5 + random()) limit 1;
  elsif modo_ = 'desafio' then
    if rival_ is null or rival_ = u or public.banido(rival_) or not exists (select 1 from public.profiles where id = rival_) then raise exception 'Lutador inválido'; end if;
    if exists (select 1 from public.duelos where modo = 'desafio' and golpes is not null and contra is null and not recusado and criado_em > now() - interval '7 days'
                and ((autor = u and rival = rival_) or (autor = rival_ and rival = u))) then raise exception 'Já tem um desafio aberto entre vocês'; end if;
    if exists (select 1 from public.duelos where modo = 'desafio' and autor = u and rival = rival_ and recusado and criado_em > now() - interval '7 days') then raise exception 'Ainda não dá para desafiar essa pessoa de novo'; end if;
    if (select count(*) from public.duelos where autor = u and modo = 'desafio' and dia = h and golpes is not null) >= 10 then raise exception 'Já foram 10 desafios hoje. Amanhã tem mais'; end if;
    r := rival_;
  elsif modo_ = 'equipe' then
    select equipe into eq from public.profiles where id = u;
    if eq is null then raise exception 'Faça parte de uma equipe primeiro'; end if;
    if exists (select 1 from public.duelos where autor = u and modo = 'equipe' and dia = h and golpes is not null) then raise exception 'Você já lutou pela equipe hoje'; end if;
    ce := public.rival_equipe(eq, h);
    select d.autor, d.golpes into r, c from public.duelos d where d.modo = 'equipe' and d.equipe = ce and d.dia = h and d.golpes is not null order by random() limit 1;
    if c is null then c := public.golpes_bot(4); end if;
  else raise exception 'Modo inválido'; end if;
  insert into public.duelos (autor, rival, modo, nivel, equipe, contra_equipe, contra) values (u, r, modo_, case when modo_ = 'bot' then nivel_ end, eq, ce, case when modo_ <> 'desafio' then c end) returning id into novo;
  return json_build_object('id', novo, 'contra', c, 'rival', case when r is not null then public.lutador(r) end, 'contra_equipe', ce);
end $$;

-- aceitar um desafio: devolve a luta gravada de quem chamou
create or replace function public.responder_duelo(id_ bigint) returns json
language plpgsql security definer set search_path = public as $$
declare d public.duelos;
begin
  update public.duelos set resposta_em = now() where id = id_ and rival = auth.uid() and modo = 'desafio' and golpes is not null and contra is null and not recusado and criado_em > now() - interval '7 days' returning * into d;
  if not found then raise exception 'Já não dá para aceitar esse desafio'; end if;
  return json_build_object('id', d.id, 'contra', d.golpes, 'rival', public.lutador(d.autor));
end $$;
create or replace function public.recusar_duelo(id_ bigint) returns void
language sql security definer set search_path = public as $$
  update public.duelos set recusado = true where id = id_ and rival = auth.uid() and modo = 'desafio' and contra is null $$;

create or replace function public.terminar_duelo(id_ bigint, golpes_ int[]) returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); d public.duelos; v int; pts int := 0; ganhou uuid; repetido boolean;
begin
  if u is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if golpes_ is null or cardinality(golpes_) <> 5 or array_position(golpes_, null) is not null or exists (select 1 from unnest(golpes_) x where x not between 0 and 100) then raise exception 'Golpes inválidos'; end if;
  select * into d from public.duelos where id = id_ for update;
  if not found then raise exception 'Luta não encontrada'; end if;
  if d.autor = u and d.golpes is null then
    if now() - d.criado_em < interval '6 seconds' or now() - d.criado_em > interval '1 hour' then raise exception 'Luta inválida'; end if;
    if d.modo = 'equipe' and (d.dia <> public.hoje_br() or exists (select 1 from public.duelos where autor = u and modo = 'equipe' and dia = d.dia and golpes is not null)) then raise exception 'Você já lutou pela equipe hoje'; end if;
    v := case when d.contra is null then null else sign(public.forca(golpes_) - public.forca(d.contra))::int end;
    if d.modo = 'bot' and v = 1 and not exists (select 1 from public.duelos where autor = u and modo = 'bot' and nivel = d.nivel and vitoria = 1) then pts := public.pagar_duelo(u, 'duelo_bot', d.nivel * 5, 7);
    elsif d.modo = 'gente' and v = 1 then pts := public.pagar_duelo(u, 'duelo', 10, 3); end if;
    -- na luta de equipe quem vence é a soma do dia, então a vitória só é gravada quando o dia fecha
    update public.duelos set golpes = golpes_, vitoria = case when d.modo = 'equipe' then null else v end, pontos = pts, enviado_em = now(), fim_em = case when d.modo = 'desafio' then null else now() end where id = id_;
    return json_build_object('vitoria', v, 'pontos', pts, 'esperando', d.modo = 'desafio', 'gravada', d.modo = 'gente' and d.contra is null);
  elsif d.rival = u and d.modo = 'desafio' and d.golpes is not null and d.contra is null and not d.recusado and d.resposta_em is not null then
    if now() - d.resposta_em < interval '6 seconds' then raise exception 'Luta inválida'; end if;
    v := sign(public.forca(golpes_) - public.forca(d.golpes))::int;
    ganhou := case v when 1 then u when -1 then d.autor end;
    -- a mesma dupla só vale ponto uma vez por dia
    repetido := exists (select 1 from public.duelos x where x.modo = 'desafio' and x.pontos > 0 and x.fim_em >= public.inicio_dia(public.hoje_br()) and ((x.autor = d.autor and x.rival = u) or (x.autor = u and x.rival = d.autor)));
    if ganhou is not null and not repetido then pts := public.pagar_duelo(ganhou, 'duelo', 10, 3); end if;
    update public.duelos set contra = golpes_, vitoria = -v, pontos = pts, fim_em = now() where id = id_;
    return json_build_object('vitoria', v, 'pontos', case when ganhou = u then pts else 0 end, 'esperando', false, 'gravada', false);
  end if;
  raise exception 'Essa luta já terminou';
end $$;

-- vitórias da semana: contam as que valeram ponto, no máximo 3 por dia
create or replace function public.duelo_semana() returns table (id uuid, n bigint, f numeric) language sql stable security definer set search_path = public as $$
  select t.q, count(*), avg(t.s) from (
    select case when d.vitoria = 1 then d.autor else d.rival end q, public.forca(case when d.vitoria = 1 then d.golpes else d.contra end) s
      from public.duelos d where d.modo in ('gente', 'desafio') and d.pontos > 0 and d.fim_em >= public.inicio_dia(date_trunc('week', public.hoje_br())::date)) t
   where not public.banido(t.q) group by t.q $$;

-- tudo o que a tela do duelo mostra, em uma chamada só. Quem não tem conta vê o ranking da semana
create or replace function public.painel_duelo() returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); h date := public.hoje_br(); eq text; rv text; sem json; eu json; tm json; ul json; rc json; en json;
begin
  if u is null or not public.bloqueado(u) then perform public.fechar_duelos_equipe(); end if;
  select json_agg(json_build_object('quem', public.lutador(t.id), 'vitorias', t.n) order by t.n desc, t.f desc) into sem from (select * from public.duelo_semana() order by n desc, f desc limit 5) t;
  if u is not null then
    select json_build_object('vitorias', s.n, 'pos', (select count(*) + 1 from public.duelo_semana() x where (x.n, x.f) > (s.n, s.f))) into eu from public.duelo_semana() s where s.id = u;
    select json_agg(json_build_object('id', d.id, 'quem', public.lutador(d.autor), 'quando', d.criado_em) order by d.id desc) into rc from public.duelos d
     where d.rival = u and d.modo = 'desafio' and d.golpes is not null and d.contra is null and not d.recusado and d.criado_em > now() - interval '7 days' and not public.banido(d.autor);
    select json_agg(json_build_object('id', d.id, 'quem', public.lutador(d.rival), 'quando', d.criado_em, 'recusado', d.recusado) order by d.id desc) into en from public.duelos d
     where d.autor = u and d.modo = 'desafio' and d.golpes is not null and d.contra is null and d.criado_em > now() - interval '7 days';
    select json_agg(t.j) into ul from (select json_build_object('id', d.id, 'quem', public.lutador(case when d.autor = u then d.rival else d.autor end), 'vitoria', case when d.autor = u then d.vitoria else -d.vitoria end,
        'meu', public.forca(case when d.autor = u then d.golpes else d.contra end), 'dele', public.forca(case when d.autor = u then d.contra else d.golpes end), 'quando', d.fim_em) j
      from public.duelos d where d.vitoria is not null and d.modo in ('gente', 'desafio') and (d.autor = u or (d.rival = u and d.modo = 'desafio')) order by d.fim_em desc limit 5) t;
    select equipe into eq from public.profiles where id = u;
    if eq is not null then
      rv := public.rival_equipe(eq, h);
      select json_build_object('minha', eq, 'rival', rv, 'forca', public.forca_equipe(eq, h), 'contra', public.forca_equipe(rv, h),
        'jogou', (select public.forca(golpes) from public.duelos where autor = u and modo = 'equipe' and dia = h and golpes is not null limit 1),
        'nossos', (select json_agg(json_build_object('quem', public.lutador(t.autor), 'forca', t.f) order by t.f desc) from (select autor, public.forca(golpes) f from public.duelos where modo = 'equipe' and equipe = eq and dia = h and golpes is not null order by 2 desc limit 5) t),
        'deles', (select json_agg(json_build_object('quem', public.lutador(t.autor), 'forca', t.f) order by t.f desc) from (select autor, public.forca(golpes) f from public.duelos where modo = 'equipe' and equipe = rv and dia = h and golpes is not null order by 2 desc limit 5) t),
        'ontem', (select json_build_object('rival', d.contra_equipe, 'vitoria', d.vitoria) from public.duelos d where d.modo = 'equipe' and d.equipe = eq and d.dia = h - 1 and d.vitoria is not null limit 1)) into tm;
    end if;
  end if;
  return json_build_object('nivel', coalesce((select max(nivel) from public.duelos where autor = u and modo = 'bot' and vitoria = 1), 0),
    'valem', greatest(0, 3 - (select count(*) from public.pontos_log where usuario = u and motivo = 'duelo' and criado_em >= public.inicio_dia(h))),
    'semana', coalesce(sem, '[]'::json), 'eu', eu, 'recebidos', coalesce(rc, '[]'::json), 'enviados', coalesce(en, '[]'::json), 'ultimos', coalesce(ul, '[]'::json), 'equipe', tm);
end $$;

-- avisos: quem te desafiou e como terminou o desafio que você mandou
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
  ) t order by 8 desc limit 20;
$$;

do $$ declare f text; begin
  foreach f in array array['golpes_bot(int)', 'lutador(uuid)', 'pagar_duelo(uuid, text, int, int)', 'fechar_duelos_equipe()', 'duelo_semana()', 'forca_equipe(text, date)'] loop execute format('revoke execute on function public.%s from public, anon, authenticated', f); end loop;
  foreach f in array array['comecar_duelo(text, int, uuid)', 'responder_duelo(bigint)', 'recusar_duelo(bigint)', 'terminar_duelo(bigint, int[])'] loop
    execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
  grant execute on function public.painel_duelo() to anon, authenticated;
end $$;
