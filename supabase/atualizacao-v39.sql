-- PRO Dragon Hub v39: Arena, ofensiva, equipes, ranking do mês, torneio e avisos. Já inclui a v38 (sem pontos do YouTube).
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- v38: curtir, comentar, se inscrever ou assistir no YouTube não dá ponto (regra de engajamento do YouTube)
drop function if exists public.pontos_acao_yt() cascade;
do $$ begin
  if to_regclass('public.acoes_yt') is not null then
    drop policy if exists "marcar minha acao" on public.acoes_yt;
  end if;
end $$;

alter table public.profiles add column if not exists itens text[] not null default '{}';
create table if not exists public.avatar_itens (id text primary key, req text not null);
alter table public.avatar_itens enable row level security;
drop policy if exists "avatar_itens leitura" on public.avatar_itens;
create policy "avatar_itens leitura" on public.avatar_itens for select using (true);
delete from public.avatar_itens;
insert into public.avatar_itens (id, req) values
('roupa:t6', 't1'),
('roupa:t20', 't1'),
('calca:c6', 't1'),
('acessorio:a28', 't1'),
('acessorio:a10', 't1'),
('acessorio:a27', 't1'),
('acessorio:a20', 't1'),
('fundo:f4', 't1'),
('fundo:f8', 't1'),
('mascote:m4', 't1'),
('mascote:m2', 't1'),
('rosto:r4', 't1'),
('M:cabelo:h21', 't1'),
('M:cabelo:h26', 't1'),
('M:barba:b10', 't1'),
('F:cabelo:h9', 't1'),
('F:cabelo:h12', 't1'),
('roupa:t8', 't2'),
('roupa:t0', 't2'),
('calca:c13', 't2'),
('calca:c8', 't2'),
('acessorio:a1', 't2'),
('acessorio:a22', 't2'),
('fundo:f11', 't2'),
('fundo:f7', 't2'),
('mascote:m3', 't2'),
('rosto:r1', 't2'),
('M:cabelo:h18', 't2'),
('M:barba:b2', 't2'),
('F:cabelo:h27', 't2'),
('roupa:t19', 't3'),
('calca:c12', 't3'),
('calca:c4', 't3'),
('acessorio:a9', 't3'),
('acessorio:a25', 't3'),
('fundo:f1', 't3'),
('mascote:m0', 't3'),
('rosto:r0', 't3'),
('M:cabelo:h19', 't3'),
('M:cabelo:h10', 't3'),
('M:barba:b13', 't3'),
('F:cabelo:h21', 't3'),
('roupa:t13', 'a'),
('roupa:t9', 'a'),
('calca:c10', 'a'),
('acessorio:a3', 'a'),
('acessorio:a18', 'a'),
('fundo:f9', 'a'),
('mascote:m5', 'a'),
('mascote:m1', 'a'),
('rosto:r2', 'a'),
('M:cabelo:h22', 'a'),
('M:barba:b3', 'a'),
('F:cabelo:h8', 'a'),
('roupa:t18', 'adm'),
('roupa:t3', 'adm'),
('calca:c7', 'adm'),
('acessorio:a21', 'adm'),
('acessorio:a0', 'adm'),
('acessorio:a17', 'adm'),
('fundo:f10', 'adm'),
('mascote:m6', 'adm'),
('rosto:r16', 'adm'),
('M:cabelo:h25', 'adm'),
('M:cabelo:h23', 'adm'),
('M:barba:b7', 'adm'),
('F:cabelo:h5', 'adm'),
('F:cabelo:h10', 'adm'),
('fundo:f5', 'c'),
('acessorio:a13', 'c'),
('acessorio:a12', 'c'),
('acessorio:a14', 'c'),
('acessorio:a16', 'c'),
('acessorio:a2', 'c'),
('roupa:t15', 'c'),
('calca:c1', 'c'),
('roupa:t7', 'e');

-- peças exclusivas do avatar: assinante, Top 1/2/3 do ranking geral ou admin; ninguém marca a si mesmo como admin ou assinante
create or replace function public.conferir_avatar() returns trigger
language plpgsql security definer set search_path = public as $$
declare falta int; lugar int;
begin
  if new.avatar_cfg is null or coalesce(new.admin, false) then return new; end if;
  if coalesce(new.avatar_cfg->>'v', '') <> '6' then return new; end if;
  select t.pos into lugar from public.top_geral() t where t.id = new.id;
  select count(*) into falta
    from jsonb_each_text(new.avatar_cfg) x
    join public.avatar_itens i on i.id in (x.key || ':' || x.value, coalesce(new.avatar_cfg->>'sexo', 'M') || ':' || x.key || ':' || x.value)
   where i.req = 'adm'
      or (i.req = 'a' and not coalesce(new.apoiador, false))
      or (i.req in ('c', 'e') and not (i.id = any(coalesce(new.itens, '{}'))))
      or (i.req in ('t1', 't2', 't3') and coalesce(lugar, 99) > substr(i.req, 2)::int);
  if falta > 0 then raise exception 'Peça do avatar ainda bloqueada para este perfil'; end if;
  return new;
end $$;
drop trigger if exists ao_salvar_avatar on public.profiles;
create trigger ao_salvar_avatar before insert or update of avatar_cfg on public.profiles for each row execute function public.conferir_avatar();

-- 22. v39: Arena. Tudo é conferido aqui no banco: uma vez por dia, no fuso de Brasília. A tela só mostra o que o banco devolve.
alter table public.profiles add column if not exists itens text[] not null default '{}';
alter table public.profiles add column if not exists equipe text;
alter table public.profiles add column if not exists equipe_em date;
alter table public.profiles add column if not exists ofensiva int not null default 0;
alter table public.profiles add column if not exists ofensiva_max int not null default 0;
alter table public.profiles add column if not exists ativo_em date;
alter table public.profiles add column if not exists avisos_vistos timestamptz not null default now();
alter table public.profiles drop constraint if exists equipe_valida;
alter table public.profiles add constraint equipe_valida check (equipe is null or equipe in ('saiyajins', 'namek', 'deuses', 'androides'));

create or replace function public.hoje_br() returns date language sql stable as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;
create or replace function public.inicio_dia(d date) returns timestamptz language sql stable as $$ select d::timestamp at time zone 'America/Sao_Paulo' $$;

alter table public.votos add column if not exists criado_em timestamptz not null default now();

create table if not exists public.arena (
  usuario uuid not null references public.profiles(id) on delete cascade,
  jogo text not null check (jogo in ('capsula', 'batalha', 'guerreiro', 'esfera', 'pedido', 'torneio', 'inicio')),
  dia date not null,
  opcao int,
  pontos int not null default 0,
  item text,
  criado_em timestamptz not null default now(),
  primary key (usuario, jogo, dia)
);
create index if not exists arena_dia on public.arena (jogo, dia);
alter table public.arena enable row level security;
drop policy if exists "ver minha arena" on public.arena;
create policy "ver minha arena" on public.arena for select using (usuario = auth.uid());
revoke insert, update, delete on public.arena from anon, authenticated;

-- sorteia uma peça de cápsula que a pessoa ainda não tem (null quando já tem todas)
create or replace function public.dar_peca(u uuid) returns text
language plpgsql security definer set search_path = public as $$
declare peca text;
begin
  select i.id into peca from public.avatar_itens i
   where i.req = 'c' and not exists (select 1 from public.profiles p where p.id = u and i.id = any(p.itens)) order by random() limit 1;
  if peca is not null then update public.profiles set itens = array_append(itens, peca) where id = u; end if;
  return peca;
end $$;
revoke execute on function public.dar_peca(uuid) from public, anon, authenticated;

-- ofensiva: dias seguidos em que a pessoa fez alguma coisa no site (cápsula, batalha, guerreiro, esfera ou fase da trilha)
create or replace function public.marcar_ofensiva(u uuid) returns int
language plpgsql security definer set search_path = public as $$
declare h date := public.hoje_br(); seq int;
begin
  update public.profiles set ofensiva = case when ativo_em = h then ofensiva when ativo_em = h - 1 then ofensiva + 1 else 1 end, ativo_em = h where id = u returning ofensiva into seq;
  update public.profiles set ofensiva_max = seq where id = u and ofensiva_max < seq;
  return coalesce(seq, 0);
end $$;
revoke execute on function public.marcar_ofensiva(uuid) from public, anon, authenticated;
create or replace function public.ofensiva_trilha() returns trigger language plpgsql security definer set search_path = public as $$
begin perform public.marcar_ofensiva(new.usuario); return new; end $$;
drop trigger if exists ao_jogar_trilha on public.quiz_materia;
create trigger ao_jogar_trilha after insert or update on public.quiz_materia for each row when (new.acertos >= 7) execute function public.ofensiva_trilha();

-- cápsula do dia: pontos sorteados; a cada 7 dias seguidos, 100 pontos e uma peça de avatar
create or replace function public.abrir_capsula() returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); h date := public.hoje_br(); seq int; r float := random(); pts int; peca text; n int;
begin
  if u is null then raise exception 'Entre para abrir a cápsula'; end if;
  insert into public.arena (usuario, jogo, dia) values (u, 'capsula', h) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'A cápsula de hoje já foi aberta'; end if;
  seq := public.marcar_ofensiva(u);
  if seq % 7 = 0 then pts := 100; peca := public.dar_peca(u); if peca is null then pts := 150; end if;
  else pts := case when r < .45 then 10 when r < .75 then 15 when r < .92 then 25 when r < .985 then 40 else 80 end; end if;
  update public.arena set pontos = pts, item = peca where usuario = u and jogo = 'capsula' and dia = h;
  perform public.dar_pontos(u, 'capsula', pts, 1);
  return json_build_object('pontos', pts, 'item', peca, 'ofensiva', seq);
end $$;

-- batalha do dia: um voto por pessoa, 5 pontos
create or replace function public.votar_batalha(lado int) returns void
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null or lado not in (0, 1) then raise exception 'Voto inválido'; end if;
  insert into public.arena (usuario, jogo, dia, opcao, pontos) values (auth.uid(), 'batalha', public.hoje_br(), lado, 5) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then perform public.dar_pontos(auth.uid(), 'batalha', 5, 1); perform public.marcar_ofensiva(auth.uid()); end if;
end $$;
create or replace function public.placar_batalha() returns table (dia date, lado int, votos bigint)
language sql stable security definer set search_path = public as $$
  select a.dia, a.opcao, count(*) from public.arena a where a.jogo = 'batalha' and a.dia >= public.hoje_br() - 1 group by 1, 2;
$$;

-- quem é esse guerreiro: uma partida por dia; quanto antes acerta, mais pontos (0 = não acertou)
create or replace function public.jogar_guerreiro(tentativa int) returns int
language plpgsql security definer set search_path = public as $$
declare n int; pts int := case tentativa when 1 then 20 when 2 then 16 when 3 then 12 when 4 then 8 when 5 then 5 else 0 end;
begin
  if auth.uid() is null or tentativa not between 0 and 5 then raise exception 'Partida inválida'; end if;
  insert into public.arena (usuario, jogo, dia, opcao, pontos) values (auth.uid(), 'guerreiro', public.hoje_br(), tentativa, pts) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then perform public.marcar_ofensiva(auth.uid()); end if;
  if n = 1 and pts > 0 then perform public.dar_pontos(auth.uid(), 'guerreiro', pts, 1); end if;
  return case when n = 1 then pts else 0 end;
end $$;

-- esferas da semana: uma por dia, de segunda (1) a domingo (7). Dá para pegar as que ficaram para trás na mesma semana
create or replace function public.pegar_esfera(n int) returns int
language plpgsql security definer set search_path = public as $$
declare seg date := date_trunc('week', public.hoje_br())::date; ok int;
begin
  if auth.uid() is null or n not between 1 and 7 or seg + (n - 1) > public.hoje_br() then raise exception 'Esfera fora do dia'; end if;
  insert into public.arena (usuario, jogo, dia, opcao, pontos) values (auth.uid(), 'esfera', seg + (n - 1), n, 5) on conflict do nothing;
  get diagnostics ok = row_count;
  if ok = 1 then perform public.dar_pontos(auth.uid(), 'esfera', 5, 7); perform public.marcar_ofensiva(auth.uid()); end if;
  return (select count(*)::int from public.arena where usuario = auth.uid() and jogo = 'esfera' and dia >= seg);
end $$;
create or replace function public.pedido_dragao(quero text) returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); seg date := date_trunc('week', public.hoje_br())::date; peca text; pts int := 0; n int;
begin
  if u is null or (select count(*) from public.arena where usuario = u and jogo = 'esfera' and dia >= seg) < 7 then raise exception 'Faltam esferas'; end if;
  insert into public.arena (usuario, jogo, dia) values (u, 'pedido', seg) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'O pedido desta semana já foi feito'; end if;
  if quero = 'peca' then peca := public.dar_peca(u); end if;
  if peca is null then pts := 150; perform public.dar_pontos(u, 'pedido', pts, 1); end if;
  update public.arena set pontos = pts, item = peca where usuario = u and jogo = 'pedido' and dia = seg;
  return json_build_object('pontos', pts, 'item', peca);
end $$;

-- equipes: a pessoa escolhe uma e só troca no mês seguinte
create or replace function public.entrar_equipe(nome text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or nome not in ('saiyajins', 'namek', 'deuses', 'androides') then raise exception 'Equipe inválida'; end if;
  update public.profiles set equipe = nome, equipe_em = public.hoje_br()
   where id = auth.uid() and (equipe is null or equipe_em < date_trunc('month', public.hoje_br())::date);
  if not found then raise exception 'Você já escolheu a equipe deste mês'; end if;
end $$;
-- só contam os pontos feitos no mês e depois de entrar na equipe
create or replace function public.placar_equipes() returns table (equipe text, membros bigint, pontos bigint)
language sql stable security definer set search_path = public as $$
  select e.nome, (select count(*) from public.profiles p where p.equipe = e.nome),
         coalesce((select sum(l.valor) from public.pontos_log l join public.profiles p on p.id = l.usuario
                    where p.equipe = e.nome and l.criado_em >= public.inicio_dia(greatest(date_trunc('month', public.hoje_br())::date, p.equipe_em))), 0)::bigint
    from (values ('saiyajins'), ('namek'), ('deuses'), ('androides')) as e(nome) order by 3 desc, 2 desc;
$$;

-- campeões dos meses que já fecharam
create or replace function public.campeoes() returns table (mes date, id uuid, apelido text, avatar_cfg jsonb, apoiador boolean, admin boolean, itens text[], pontos bigint)
language sql stable security definer set search_path = public as $$
  select distinct on (t.m) t.m, p.id, p.apelido, p.avatar_cfg, p.apoiador, p.admin, p.itens, t.s
    from (select date_trunc('month', l.criado_em at time zone 'America/Sao_Paulo')::date as m, l.usuario, sum(l.valor)::bigint as s
            from public.pontos_log l where l.criado_em < public.inicio_dia(date_trunc('month', public.hoje_br())::date) group by 1, 2) t
    join public.profiles p on p.id = t.usuario order by t.m desc, t.s desc limit 6;
$$;

-- Torneio do Poder: os 7 últimos dias de cada mês. Cumpriu as 5 provas, ganha 200 pontos e a roupa de herói
create or replace function public.torneio_datas(out inicio date, out fim date) language sql stable as $$
  select (date_trunc('month', public.hoje_br()) + interval '1 month')::date - 7, (date_trunc('month', public.hoje_br()) + interval '1 month')::date - 1 $$;
create or replace function public.torneio() returns json
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); t record; i timestamptz;
begin
  select * into t from public.torneio_datas(); i := public.inicio_dia(t.inicio);
  return json_build_object('inicio', t.inicio, 'fim', t.fim, 'aberto', public.hoje_br() between t.inicio and t.fim,
    'capsulas', (select count(*) from public.arena where usuario = u and jogo = 'capsula' and dia between t.inicio and t.fim),
    'batalhas', (select count(*) from public.arena where usuario = u and jogo = 'batalha' and dia between t.inicio and t.fim),
    'guerreiros', (select count(*) from public.arena where usuario = u and jogo = 'guerreiro' and pontos > 0 and dia between t.inicio and t.fim),
    'comentarios', (select count(*) from public.posts where autor = u and not oculto and criado_em >= i),
    'quizzes', (select count(*) from public.quiz_materia where usuario = u and criado_em >= i) + (select count(*) from public.quiz where usuario = u and criado_em >= i),
    'feito', exists (select 1 from public.arena where usuario = u and jogo = 'torneio' and dia = t.inicio));
end $$;
create or replace function public.vencer_torneio() returns void
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); j json := public.torneio(); n int;
begin
  if u is null or not (j->>'aberto')::boolean or (j->>'capsulas')::int < 4 or (j->>'batalhas')::int < 4 or (j->>'guerreiros')::int < 3
     or (j->>'comentarios')::int < 3 or (j->>'quizzes')::int < 2 then raise exception 'Ainda faltam provas'; end if;
  insert into public.arena (usuario, jogo, dia, pontos, item) values (u, 'torneio', (j->>'inicio')::date, 200, 'roupa:t7') on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Prêmio já resgatado'; end if;
  update public.profiles set itens = array_append(itens, 'roupa:t7') where id = u and not ('roupa:t7' = any(itens));
  perform public.dar_pontos(u, 'torneio', 200, 1);
end $$;

-- primeiros passos de quem acabou de criar a conta: completou os 5, ganha 100 pontos (uma vez)
create or replace function public.primeiros_passos(u uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('avatar', (select avatar_cfg is not null from public.profiles where id = u),
    'capsula', exists (select 1 from public.arena where usuario = u and jogo = 'capsula'),
    'trilha', exists (select 1 from public.quiz_materia where usuario = u and acertos >= 7),
    'equipe', (select equipe is not null from public.profiles where id = u),
    'comentario', exists (select 1 from public.posts where autor = u and not oculto));
$$;
revoke execute on function public.primeiros_passos(uuid) from public, anon, authenticated;
create or replace function public.premio_inicio() returns void
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); n int;
begin
  if u is null or exists (select 1 from json_each_text(public.primeiros_passos(u)) x where x.value <> 'true') then raise exception 'Ainda faltam passos'; end if;
  if exists (select 1 from public.arena where usuario = u and jogo = 'inicio') then raise exception 'Prêmio já resgatado'; end if;
  insert into public.arena (usuario, jogo, dia, pontos) values (u, 'inicio', public.hoje_br(), 100) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then perform public.dar_pontos(u, 'inicio', 100, 1); end if;
end $$;

-- resumo do dia para a tela
create or replace function public.meu_dia() returns json
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); h date := public.hoje_br(); seg date := date_trunc('week', public.hoje_br())::date; p record;
begin
  if u is null then return null; end if;
  select * into p from public.profiles where id = u;
  return json_build_object('hoje', h,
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

-- avisos: respostas e votos que a pessoa recebeu de outras
create or replace function public.avisos() returns table (tipo text, post bigint, pagina text, raiz bigint, apelido text, texto text, n bigint, quando timestamptz, novo boolean)
language sql stable security definer set search_path = public as $$
  with eu as (select id, avisos_vistos from public.profiles where id = auth.uid())
  select * from (
    select 'resposta'::text, r.id, r.pagina, coalesce(r.resposta_a, r.id), p.apelido, left(r.texto, 120), 1::bigint, r.criado_em, r.criado_em > eu.avisos_vistos
      from eu join public.posts m on m.autor = eu.id join public.posts r on r.resposta_a = m.id and r.autor <> eu.id and not r.oculto join public.profiles p on p.id = r.autor
     where r.criado_em > now() - interval '30 days'
    union all
    select 'voto', m.id, m.pagina, coalesce(m.resposta_a, m.id), null, left(coalesce(m.titulo, m.texto), 120), count(*), max(v.criado_em), max(v.criado_em) > max(eu.avisos_vistos)
      from eu join public.posts m on m.autor = eu.id join public.votos v on v.post = m.id and v.valor = 1 and v.usuario <> eu.id
     where v.criado_em > now() - interval '30 days' group by m.id
  ) t order by 8 desc limit 20;
$$;
create or replace function public.ver_avisos() returns void
language sql security definer set search_path = public as $$ update public.profiles set avisos_vistos = now() where id = auth.uid() $$;

-- ranking: agora também por mês (temporada)
drop function if exists public.ranking(text, text);
create or replace function public.ranking(periodo text default 'geral', idioma text default null)
returns table (id uuid, apelido text, avatar text, avatar_cfg jsonb, pontos bigint, total bigint, apoiador boolean, admin boolean, equipe text, itens text[])
language sql stable security definer set search_path = public as $$
  select p.id, p.apelido, p.avatar, p.avatar_cfg,
         case when periodo in ('semana', 'mes') then coalesce((select sum(l.valor) from public.pontos_log l where l.usuario = p.id
                and l.criado_em >= date_trunc(case periodo when 'mes' then 'month' else 'week' end, now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'), 0)
              else p.pontos end::bigint as pontos, p.pontos::bigint as total, p.apoiador, p.admin, p.equipe, p.itens
    from public.profiles p where idioma is null or p.lang = idioma order by 5 desc, p.criado_em limit 50;
$$;

-- destaques da comunidade com emblema, moldura e equipe atuais
drop function if exists public.destaques(text);
create or replace function public.destaques(idioma text)
returns table (tipo text, usuario uuid, apelido text, avatar text, avatar_cfg jsonb, pontos bigint, post bigint, titulo text, texto text, pagina text, votos bigint, apoiador boolean, admin boolean, equipe text, itens text[], total bigint)
language sql stable security definer set search_path = public as $$
  (select 'fa'::text, p.id, p.apelido, p.avatar, p.avatar_cfg, sum(l.valor)::bigint, null::bigint, null::text, null::text, null::text, null::bigint, p.apoiador, p.admin, p.equipe, p.itens, p.pontos::bigint
     from public.pontos_log l join public.profiles p on p.id = l.usuario
    where p.lang = idioma and l.criado_em >= date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'
    group by p.id order by 6 desc limit 3)
  union all
  (select 'teoria', p.id, p.apelido, p.avatar, p.avatar_cfg, null, t.id, t.titulo, t.texto, t.pagina, count(v.*) filter (where v.valor = 1), p.apoiador, p.admin, p.equipe, p.itens, p.pontos::bigint
     from public.posts t join public.profiles p on p.id = t.autor left join public.votos v on v.post = t.id
    where t.tipo = 'teoria' and t.lang = idioma and not t.oculto and t.criado_em >= now() - interval '30 days'
    group by t.id, p.id order by 11 desc, t.criado_em desc limit 1);
$$;

do $$ declare f text; begin
  foreach f in array array['placar_batalha()', 'placar_equipes()', 'campeoes()', 'torneio()', 'destaques(text)', 'ranking(text, text)', 'hoje_br()'] loop execute format('grant execute on function public.%s to anon, authenticated', f); end loop;
  foreach f in array array['abrir_capsula()', 'votar_batalha(int)', 'jogar_guerreiro(int)', 'pegar_esfera(int)', 'pedido_dragao(text)', 'entrar_equipe(text)', 'vencer_torneio()', 'premio_inicio()', 'meu_dia()', 'avisos()', 'ver_avisos()'] loop
    execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
end $$;
