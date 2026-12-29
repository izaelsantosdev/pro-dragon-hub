-- PRO Dragon Hub: banco de dados da comunidade
-- Cole tudo no Supabase em SQL Editor > New query e clique em Run. Pode rodar de novo sem problema.

-- 1. Perfis dos fãs (um por conta)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  apelido text unique check (char_length(apelido) between 3 and 24),
  avatar text not null default 'goku',
  avatar_desc text check (char_length(avatar_desc) <= 140),
  bio text check (char_length(bio) <= 280),
  favorito text check (char_length(favorito) <= 40),
  lang text not null default 'pt' check (lang in ('pt', 'en')),
  pontos int not null default 0,
  criado_em timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "perfis sao publicos" on public.profiles;
create policy "perfis sao publicos" on public.profiles for select using (true);
drop policy if exists "cada um edita o seu" on public.profiles;
create policy "cada um edita o seu" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
-- ninguém mexe nos próprios pontos: só nestas colunas
revoke update on public.profiles from anon, authenticated;
-- v20: selo de admin e avatar montado
alter table public.profiles add column if not exists admin boolean not null default false;
alter table public.profiles add column if not exists avatar_cfg jsonb;
alter table public.profiles drop constraint if exists avatar_cfg_tamanho;
alter table public.profiles add constraint avatar_cfg_tamanho check (avatar_cfg is null or (jsonb_typeof(avatar_cfg) = 'object' and pg_column_size(avatar_cfg) < 1500));
grant update (apelido, avatar, avatar_cfg, bio, favorito, lang) on public.profiles to authenticated;

-- perfil criado sozinho quando alguém cria a conta
create or replace function public.novo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
declare ap text := nullif(trim(coalesce(new.raw_user_meta_data->>'apelido', '')), '');
begin
  if ap is null or char_length(ap) not between 3 and 24 or exists (select 1 from public.profiles where apelido = ap) then
    ap := 'fa_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  insert into public.profiles (id, apelido) values (new.id, ap) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario after insert on auth.users for each row execute function public.novo_usuario();
-- quem já tinha conta antes também ganha perfil
insert into public.profiles (id, apelido)
  select id, 'fa_' || substr(replace(id::text, '-', ''), 1, 8) from auth.users on conflict (id) do nothing;

-- 2. Comentários e teorias
create table if not exists public.posts (
  id bigint generated always as identity primary key,
  autor uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  pagina text not null check (char_length(pagina) between 1 and 200),
  lang text not null check (lang in ('pt', 'en')),
  tipo text not null default 'comentario' check (tipo in ('comentario', 'teoria')),
  titulo text check (char_length(titulo) <= 120),
  texto text not null check (char_length(texto) between 2 and 2000),
  spoiler boolean not null default false,
  resposta_a bigint references public.posts(id) on delete cascade,
  oculto boolean not null default false,
  criado_em timestamptz not null default now()
);
create index if not exists posts_pagina on public.posts (pagina, criado_em desc);
alter table public.posts enable row level security;
drop policy if exists "ver posts visiveis" on public.posts;
create policy "ver posts visiveis" on public.posts for select using (not oculto or autor = auth.uid());
drop policy if exists "publicar como eu" on public.posts;
create policy "publicar como eu" on public.posts for insert to authenticated with check (autor = auth.uid() and not oculto);
drop policy if exists "apagar o meu" on public.posts;
create policy "apagar o meu" on public.posts for delete to authenticated using (autor = auth.uid());

-- 3. Curtidas e votos (1 = curtir ou "faz sentido", -1 = "viajou")
create table if not exists public.votos (
  post bigint not null references public.posts(id) on delete cascade,
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  valor smallint not null check (valor in (-1, 1)),
  primary key (post, usuario)
);
alter table public.votos enable row level security;
drop policy if exists "ver votos" on public.votos;
create policy "ver votos" on public.votos for select using (true);
drop policy if exists "votar como eu" on public.votos;
create policy "votar como eu" on public.votos for insert to authenticated with check (usuario = auth.uid());
drop policy if exists "mudar meu voto" on public.votos;
create policy "mudar meu voto" on public.votos for update to authenticated using (usuario = auth.uid()) with check (usuario = auth.uid());
drop policy if exists "tirar meu voto" on public.votos;
create policy "tirar meu voto" on public.votos for delete to authenticated using (usuario = auth.uid());

-- 4. Denúncias: com 3 denúncias o post some até alguém revisar
create table if not exists public.denuncias (
  post bigint not null references public.posts(id) on delete cascade,
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  motivo text check (char_length(motivo) <= 200),
  criado_em timestamptz not null default now(),
  primary key (post, usuario)
);
alter table public.denuncias enable row level security;
drop policy if exists "denunciar como eu" on public.denuncias;
create policy "denunciar como eu" on public.denuncias for insert to authenticated with check (usuario = auth.uid());

-- 5. Resultados do teste de Dragon Ball
create table if not exists public.quiz (
  id bigint generated always as identity primary key,
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  acertos int not null check (acertos between 0 and 10),
  total int not null default 10 check (total = 10),
  lang text not null check (lang in ('pt', 'en')),
  criado_em timestamptz not null default now()
);
alter table public.quiz enable row level security;
drop policy if exists "ver notas" on public.quiz;
create policy "ver notas" on public.quiz for select using (true);
drop policy if exists "salvar minha nota" on public.quiz;
create policy "salvar minha nota" on public.quiz for insert to authenticated with check (usuario = auth.uid());

-- 6. Pontos: tudo calculado aqui no banco, com limite por dia
create table if not exists public.pontos_log (
  id bigint generated always as identity primary key,
  usuario uuid not null references public.profiles(id) on delete cascade,
  motivo text not null,
  valor int not null,
  criado_em timestamptz not null default now()
);
create index if not exists pontos_usuario on public.pontos_log (usuario, criado_em desc);
alter table public.pontos_log enable row level security;
drop policy if exists "ver meus pontos" on public.pontos_log;
create policy "ver meus pontos" on public.pontos_log for select using (usuario = auth.uid());

create or replace function public.dar_pontos(u uuid, motivo_ text, valor_ int, limite_dia int) returns void
language plpgsql security definer set search_path = public as $$
declare hoje int;
begin
  select count(*) into hoje from public.pontos_log
   where usuario = u and motivo = motivo_ and criado_em >= date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo';
  if hoje >= limite_dia then return; end if;
  insert into public.pontos_log (usuario, motivo, valor) values (u, motivo_, valor_);
  update public.profiles set pontos = pontos + valor_ where id = u;
end $$;
revoke execute on function public.dar_pontos(uuid, text, int, int) from public, anon, authenticated;

create or replace function public.pontos_post() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.tipo = 'teoria' then perform public.dar_pontos(new.autor, 'teoria', 30, 2);
  else perform public.dar_pontos(new.autor, 'comentario', 10, 10); end if;
  return new;
end $$;
drop trigger if exists ao_publicar on public.posts;
create trigger ao_publicar after insert on public.posts for each row execute function public.pontos_post();

create or replace function public.pontos_voto() returns trigger
language plpgsql security definer set search_path = public as $$
declare dono uuid;
begin
  select autor into dono from public.posts where id = new.post;
  if new.valor = 1 and dono is not null and dono <> new.usuario then
    perform public.dar_pontos(dono, 'curtida', 2, 200);
  end if;
  return new;
end $$;
drop trigger if exists ao_votar on public.votos;
create trigger ao_votar after insert on public.votos for each row execute function public.pontos_voto();

create or replace function public.pontos_quiz() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.dar_pontos(new.usuario, 'quiz', 10 + 5 * new.acertos, 3);
  return new;
end $$;
drop trigger if exists ao_fazer_quiz on public.quiz;
create trigger ao_fazer_quiz after insert on public.quiz for each row execute function public.pontos_quiz();

create or replace function public.contar_denuncias() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.denuncias where post = new.post) >= 3 then
    update public.posts set oculto = true where id = new.post;
  end if;
  return new;
end $$;
drop trigger if exists ao_denunciar on public.denuncias;
create trigger ao_denunciar after insert on public.denuncias for each row execute function public.contar_denuncias();

-- 7. Números do perfil (o ranking fica no item 11)

create or replace function public.resumo_perfil(u uuid)
returns table (comentarios bigint, teorias bigint, curtidas bigint, melhor_quiz int)
language sql stable security definer set search_path = public as $$
  select (select count(*) from public.posts where autor = u and tipo = 'comentario' and not oculto),
         (select count(*) from public.posts where autor = u and tipo = 'teoria' and not oculto),
         (select count(*) from public.votos v join public.posts p on p.id = v.post where p.autor = u and v.valor = 1),
         (select max(acertos) from public.quiz where usuario = u);
$$;
grant execute on function public.resumo_perfil(uuid) to anon, authenticated;

-- 8. Selo de apoiador (só o Rafael ou o Izael marcam, pelo Table Editor do Supabase)
alter table public.profiles add column if not exists apoiador boolean not null default false;

alter table public.votos add column if not exists criado_em timestamptz not null default now();

-- 9. Visita do dia: 5 pontos por dia para quem entra logado
create or replace function public.marcar_visita() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  perform public.dar_pontos(auth.uid(), 'visita', 5, 1);
end $$;
grant execute on function public.marcar_visita() to authenticated;

-- 10. Missão da semana: 3 comentários, 1 teoria, 2 testes e 5 votos. Vale 150 pontos uma vez por semana.
create or replace function public.missao_semana()
returns table (comentarios bigint, teorias bigint, testes bigint, votos bigint, concluida boolean)
language sql stable security definer set search_path = public as $$
  with ini as (select date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo' as d)
  select (select count(*) from public.posts, ini where autor = auth.uid() and tipo = 'comentario' and criado_em >= ini.d),
         (select count(*) from public.posts, ini where autor = auth.uid() and tipo = 'teoria' and criado_em >= ini.d),
         (select count(*) from public.quiz, ini where usuario = auth.uid() and criado_em >= ini.d),
         (select count(*) from public.votos v, ini where v.usuario = auth.uid() and v.criado_em >= ini.d),
         exists (select 1 from public.pontos_log, ini where usuario = auth.uid() and motivo = 'missao' and criado_em >= ini.d);
$$;
grant execute on function public.missao_semana() to authenticated;

create or replace function public.completar_missao() returns boolean
language plpgsql security definer set search_path = public as $$
declare m record;
begin
  if auth.uid() is null then return false; end if;
  select * into m from public.missao_semana();
  if m.concluida or m.comentarios < 3 or m.teorias < 1 or m.testes < 2 or m.votos < 5 then return false; end if;
  insert into public.pontos_log (usuario, motivo, valor) values (auth.uid(), 'missao', 150);
  update public.profiles set pontos = pontos + 150 where id = auth.uid();
  return true;
end $$;
grant execute on function public.completar_missao() to authenticated;

-- 11. Destaques da comunidade na página inicial: fã da semana e teoria mais votada do mês
drop function if exists public.destaques(text);
create or replace function public.destaques(idioma text)
returns table (tipo text, usuario uuid, apelido text, avatar text, avatar_cfg jsonb, pontos bigint, post bigint, titulo text, texto text, pagina text, votos bigint)
language sql stable security definer set search_path = public as $$
  (select 'fa'::text, p.id, p.apelido, p.avatar, p.avatar_cfg, sum(l.valor)::bigint, null::bigint, null::text, null::text, null::text, null::bigint
     from public.pontos_log l join public.profiles p on p.id = l.usuario
    where p.lang = idioma and l.criado_em >= date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'
    group by p.id order by 6 desc limit 3)
  union all
  (select 'teoria', p.id, p.apelido, p.avatar, p.avatar_cfg, null, t.id, t.titulo, t.texto, t.pagina, count(v.*) filter (where v.valor = 1)
     from public.posts t join public.profiles p on p.id = t.autor left join public.votos v on v.post = t.id
    where t.tipo = 'teoria' and t.lang = idioma and not t.oculto and t.criado_em >= now() - interval '30 days'
    group by t.id, p.id order by 11 desc, t.criado_em desc limit 1);
$$;
grant execute on function public.destaques(text) to anon, authenticated;

-- ranking com o selo de apoiador
drop function if exists public.ranking(text, text);
create or replace function public.ranking(periodo text default 'geral', idioma text default null)
returns table (id uuid, apelido text, avatar text, avatar_cfg jsonb, pontos bigint, total bigint, apoiador boolean, admin boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.apelido, p.avatar, p.avatar_cfg,
         case when periodo = 'semana' then coalesce((select sum(l.valor) from public.pontos_log l where l.usuario = p.id and l.criado_em >= date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'), 0)
              else p.pontos end::bigint as pontos, p.pontos::bigint as total, p.apoiador, p.admin
    from public.profiles p
   where idioma is null or p.lang = idioma
   order by 5 desc, p.criado_em
   limit 50;
$$;
grant execute on function public.ranking(text, text) to anon, authenticated;

-- 12. Quiz relâmpago das matérias: uma vez por matéria, até 6 por dia
create table if not exists public.quiz_materia (
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  pagina text not null check (char_length(pagina) between 1 and 200),
  acertos int not null check (acertos between 0 and 10),
  criado_em timestamptz not null default now(),
  primary key (usuario, pagina)
);
-- trilha do guerreiro: agora cada lição tem 10 perguntas
alter table public.quiz_materia drop constraint if exists quiz_materia_acertos_check;
alter table public.quiz_materia add constraint quiz_materia_acertos_check check (acertos between 0 and 10);
alter table public.quiz_materia enable row level security;
drop policy if exists "ver meus quizzes de materia" on public.quiz_materia;
create policy "ver meus quizzes de materia" on public.quiz_materia for select using (usuario = auth.uid());
drop policy if exists "salvar meu quiz de materia" on public.quiz_materia;

create or replace function public.pontos_quiz_materia() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.dar_pontos(new.usuario, 'quiz_materia', 4 * new.acertos + case when new.acertos = 10 then 20 when new.acertos >= 7 then 10 else 0 end, 6);
  return new;
end $$;
drop trigger if exists ao_fazer_quiz_materia on public.quiz_materia;
create trigger ao_fazer_quiz_materia after insert on public.quiz_materia for each row execute function public.pontos_quiz_materia();

-- 13. Gabarito da Trilha do Guerreiro: fica só no banco, ninguém lê pelo site
create table if not exists public.quiz_gabarito (
  pagina text not null,
  idx int not null,
  correta int not null,
  primary key (pagina, idx)
);
alter table public.quiz_gabarito enable row level security;

-- corrige as respostas no banco; para quem está logado, salva a primeira tentativa e dá os pontos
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
  end if;
  return n;
end $$;
grant execute on function public.corrigir_quiz_materia(text, int[]) to anon, authenticated;

-- v38: curtir, comentar, se inscrever ou assistir no YouTube não dá ponto (regra de engajamento do YouTube)
drop function if exists public.pontos_acao_yt() cascade;
do $$ begin
  if to_regclass('public.acoes_yt') is not null then
    drop policy if exists "marcar minha acao" on public.acoes_yt;
  end if;
end $$;

-- visita do dia + bônus mensal de 200 pontos para os membros do canal (selo apoiador)
create or replace function public.marcar_visita() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  perform public.dar_pontos(auth.uid(), 'visita', 5, 1);
  if (select apoiador from public.profiles where id = auth.uid())
     and not exists (select 1 from public.pontos_log where usuario = auth.uid() and motivo = 'apoiador'
                      and criado_em >= date_trunc('month', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo') then
    insert into public.pontos_log (usuario, motivo, valor) values (auth.uid(), 'apoiador', 200);
    update public.profiles set pontos = pontos + 200 where id = auth.uid();
  end if;
end $$;
grant execute on function public.marcar_visita() to authenticated;

-- 15. v20: selos, mapa de níveis e avatar montado
-- top 10 do ranking geral (medalhas e selo Top 10 ao lado do nome)
create or replace function public.top_geral()
returns table (id uuid, pos int)
language sql stable security definer set search_path = public as $$
  select p.id, (row_number() over (order by p.pontos desc, p.criado_em))::int
    from public.profiles p where p.pontos > 0 order by p.pontos desc, p.criado_em limit 10;
$$;
grant execute on function public.top_geral() to anon, authenticated;

-- quantos usuários chegaram em cada nível (mapa da jornada)
create or replace function public.niveis()
returns table (nivel int, total bigint)
language sql stable security definer set search_path = public as $$
  select n.nivel, count(p.id)
    from (values (0, 0), (1, 500), (2, 2000), (3, 6000), (4, 12000), (5, 25000)) as n(nivel, minimo)
    left join public.profiles p on p.pontos >= n.minimo
   group by n.nivel order by n.nivel;
$$;
grant execute on function public.niveis() to anon, authenticated;

alter table public.profiles add column if not exists itens text[] not null default '{}';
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
-- 16. v34: lista das peças exclusivas. 'a' = assinante, 't1' a 't3' = posição no ranking geral, 'adm' = admin. M: e F: valem só para aquele corpo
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

-- (a conferência das peças fica na função conferir_avatar mais acima)

-- 18. Comunidade estilo fórum: tópicos por sala, votos para cima e para baixo, respostas
alter table public.posts drop constraint if exists posts_tipo_check;
alter table public.posts add constraint posts_tipo_check check (tipo in ('comentario', 'teoria', 'topico'));

create or replace function public.pontos_post() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.tipo = 'teoria' then perform public.dar_pontos(new.autor, 'teoria', 30, 2);
  elsif new.tipo = 'topico' then perform public.dar_pontos(new.autor, 'topico', 20, 3);
  else perform public.dar_pontos(new.autor, 'comentario', 10, 10); end if;
  return new;
end $$;

-- feed das salas: em alta, novos ou mais votados
create or replace function public.feed_comunidade(idioma text, sala text default null, ordem text default 'alta', lim int default 60)
returns table(id bigint, pagina text, titulo text, texto text, spoiler boolean, criado_em timestamptz, autor uuid, apelido text, avatar_cfg jsonb, pontos int, apoiador boolean, admin boolean, score int, respostas int)
language sql stable security definer set search_path = public as $$
  select * from (
    select p.id, p.pagina, p.titulo, left(p.texto, 600), p.spoiler, p.criado_em, p.autor, pr.apelido, pr.avatar_cfg, pr.pontos, pr.apoiador, pr.admin,
      coalesce((select sum(v.valor) from public.votos v where v.post = p.id), 0)::int as score,
      (select count(*) from public.posts r where r.resposta_a = p.id and not r.oculto)::int as respostas
    from public.posts p join public.profiles pr on pr.id = p.autor
    where p.tipo = 'topico' and not p.oculto and p.lang = idioma and (sala is null or p.pagina = 'comunidade/' || sala)
  ) t
  order by case when ordem = 'novos' then extract(epoch from t.criado_em)
                when ordem = 'top' then t.score * 1e12 + extract(epoch from t.criado_em)
                else (t.score + t.respostas * 0.5 + 1) / power(extract(epoch from (now() - t.criado_em)) / 3600 + 2, 1.5) end desc
  limit least(lim, 100);
$$;
grant execute on function public.feed_comunidade(text, text, text, int) to anon, authenticated;

-- quantos comentários tem cada vídeo dos canais na comunidade
create or replace function public.contar_conversas(paginas text[])
returns table(pagina text, n int)
language sql stable security definer set search_path = public as $$
  select p.pagina, count(*)::int from public.posts p where p.pagina = any(paginas) and not p.oculto group by p.pagina;
$$;
grant execute on function public.contar_conversas(text[]) to anon, authenticated;

-- 19. Bolão de palpites do episódio: o admin cria a pergunta, a galera palpita até fechar, quem acerta ganha 50 pontos
create table if not exists public.bolao (
  id bigint generated always as identity primary key,
  pergunta_pt text not null check (char_length(pergunta_pt) between 5 and 200),
  pergunta_en text not null check (char_length(pergunta_en) between 5 and 200),
  opcoes_pt text[] not null check (array_length(opcoes_pt, 1) between 2 and 4),
  opcoes_en text[] not null check (array_length(opcoes_en, 1) between 2 and 4),
  fecha_em timestamptz not null,
  resposta int check (resposta between 0 and 3),
  criado_em timestamptz not null default now()
);
alter table public.bolao enable row level security;
drop policy if exists "ver bolao" on public.bolao;
create policy "ver bolao" on public.bolao for select using (true);
drop policy if exists "admin cria bolao" on public.bolao;
create policy "admin cria bolao" on public.bolao for insert to authenticated with check (exists (select 1 from public.profiles where id = auth.uid() and admin));
drop policy if exists "admin edita bolao" on public.bolao;
create policy "admin edita bolao" on public.bolao for update to authenticated using (exists (select 1 from public.profiles where id = auth.uid() and admin));
drop policy if exists "admin apaga bolao" on public.bolao;
create policy "admin apaga bolao" on public.bolao for delete to authenticated using (exists (select 1 from public.profiles where id = auth.uid() and admin));

create table if not exists public.palpites (
  rodada bigint not null references public.bolao(id) on delete cascade,
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  opcao int not null check (opcao between 0 and 3),
  criado_em timestamptz not null default now(),
  primary key (rodada, usuario)
);
alter table public.palpites enable row level security;
drop policy if exists "ver meus palpites" on public.palpites;
create policy "ver meus palpites" on public.palpites for select using (usuario = auth.uid());
drop policy if exists "palpitar ate fechar" on public.palpites;
create policy "palpitar ate fechar" on public.palpites for insert to authenticated
  with check (usuario = auth.uid() and exists (select 1 from public.bolao b where b.id = rodada and b.resposta is null and now() < b.fecha_em and opcao < array_length(b.opcoes_pt, 1)));

-- contagem dos palpites de cada opção (sem mostrar quem votou em quê)
create or replace function public.bolao_contagem(rodadas bigint[])
returns table(rodada bigint, opcao int, n int)
language sql stable security definer set search_path = public as $$
  select p.rodada, p.opcao, count(*)::int from public.palpites p where p.rodada = any(rodadas) group by p.rodada, p.opcao;
$$;
grant execute on function public.bolao_contagem(bigint[]) to anon, authenticated;

-- quando o admin lança o resultado, quem acertou ganha 50 pontos (uma vez por rodada)
create or replace function public.pontos_bolao() returns trigger
language plpgsql security definer set search_path = public as $$
declare u record;
begin
  if new.resposta is not null and old.resposta is null then
    for u in select usuario from public.palpites where rodada = new.id and opcao = new.resposta loop
      perform public.dar_pontos(u.usuario, 'bolao', 50, 20);
    end loop;
  end if;
  return new;
end $$;
drop trigger if exists ao_fechar_bolao on public.bolao;
create trigger ao_fechar_bolao after update of resposta on public.bolao for each row execute function public.pontos_bolao();

-- primeiras rodadas: episódio 11 de Dragon Ball Super: Beerus (20 de dezembro, 13h de Brasília)
insert into public.bolao (pergunta_pt, pergunta_en, opcoes_pt, opcoes_en, fecha_em)
select 'Episódio 11: como termina a luta entre Goku Blue e Golden Freeza?', 'Episode 11: how does the Goku Blue vs Golden Frieza fight end?',
  array['Goku vence', 'Freeza leva vantagem até o fim do episódio', 'Vegeta entra na luta', 'A luta continua no episódio 12'],
  array['Goku wins', 'Frieza stays ahead until the end of the episode', 'Vegeta joins the fight', 'The fight carries on into episode 12'],
  timestamptz '2026-12-20 16:00:00+00'
where not exists (select 1 from public.bolao where pergunta_pt like 'Episódio 11:%');
insert into public.bolao (pergunta_pt, pergunta_en, opcoes_pt, opcoes_en, fecha_em)
select 'Episódio 11: Vegeta vai aparecer em Super Saiyajin Blue?', 'Episode 11: will Vegeta show up in Super Saiyan Blue?',
  array['Sim', 'Não'], array['Yes', 'No'], timestamptz '2026-12-20 16:00:00+00'
where not exists (select 1 from public.bolao where pergunta_pt like 'Episódio 11: Vegeta%');

-- 20. Números da comunidade (topo da página Comunidade)
create or replace function public.resumo_comunidade(idioma text default null)
returns table(membros int, semana int, bolao int)
language sql stable security definer set search_path = public as $$
  select (select count(*) from public.profiles where idioma is null or lang = idioma)::int,
         (select count(*) from public.posts where not oculto and (idioma is null or lang = idioma) and criado_em >= now() - interval '7 days')::int,
         (select count(*) from public.bolao where resposta is null and fecha_em > now())::int;
$$;
grant execute on function public.resumo_comunidade(text) to anon, authenticated;

-- 21. v34: painel do administrador
-- botão "Marcar como assinante" no perfil da pessoa: só funciona para quem é admin
create or replace function public.admin_membro(u uuid, valor boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and admin) then raise exception 'Só administradores'; end if;
  update public.profiles set apoiador = coalesce(valor, false) where id = u;
  return coalesce(valor, false);
end $$;
revoke execute on function public.admin_membro(uuid, boolean) from public, anon;
grant execute on function public.admin_membro(uuid, boolean) to authenticated;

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

-- 24. v46: painel do administrador (contas, moderação, agenda, registro), suspensão e banimento travados no banco, guerreiro e teoria da semana
create or replace function public.eh_admin() returns boolean
language sql stable security definer set search_path = public as $$ select exists (select 1 from public.profiles where id = auth.uid() and admin) $$;
revoke execute on function public.eh_admin() from public, anon;
grant execute on function public.eh_admin() to authenticated;

-- quem está suspenso (até uma data) ou banido (ate vazio). Ninguém lê esta tabela pelo site
create table if not exists public.punicoes (
  usuario uuid primary key references public.profiles(id) on delete cascade,
  ate timestamptz,
  motivo text check (char_length(motivo) <= 200),
  por uuid references public.profiles(id) on delete set null,
  criado_em timestamptz not null default now()
);
create table if not exists public.aparelhos_bloqueados (
  aparelho text primary key,
  usuario uuid references public.profiles(id) on delete cascade,
  criado_em timestamptz not null default now()
);
create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  admin uuid references public.profiles(id) on delete set null,
  acao text not null,
  alvo uuid references public.profiles(id) on delete set null,
  detalhe text,
  criado_em timestamptz not null default now()
);
alter table public.punicoes enable row level security;
alter table public.aparelhos_bloqueados enable row level security;
alter table public.admin_log enable row level security;
revoke all on public.punicoes, public.aparelhos_bloqueados, public.admin_log from anon, authenticated;
alter table public.posts add column if not exists oculto_por text;
alter table public.posts add column if not exists imagem text;
alter table public.posts add column if not exists revisado boolean not null default false;

create or replace function public.bloqueado(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where id = u and admin) and (
    exists (select 1 from public.punicoes where usuario = u and (ate is null or ate > now()))
    or exists (select 1 from public.aparelhos a join public.aparelhos_bloqueados b on b.aparelho = a.aparelho where a.usuario = u));
$$;
create or replace function public.banido(u uuid) returns boolean
language sql stable security definer set search_path = public as $$ select exists (select 1 from public.punicoes where usuario = u and ate is null) $$;
revoke execute on function public.bloqueado(uuid) from public, anon, authenticated;
revoke execute on function public.banido(uuid) from public, anon, authenticated;

-- a trava: conta bloqueada não publica, não vota, não joga e não muda o perfil, mesmo chamando o banco por fora do site
create or replace function public.barrar_bloqueado() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and public.bloqueado(auth.uid()) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['posts', 'votos', 'denuncias', 'quiz', 'quiz_materia', 'palpites', 'arena', 'convites'] loop
    execute format('drop trigger if exists aa_barrar on public.%I', t);
    execute format('create trigger aa_barrar before insert or update on public.%I for each row execute function public.barrar_bloqueado()', t);
  end loop;
  drop trigger if exists aa_barrar on public.profiles;
  create trigger aa_barrar before update on public.profiles for each row execute function public.barrar_bloqueado();
end $$;

create or replace function public.minha_situacao() returns json
language sql stable security definer set search_path = public as $$
  select case when not public.bloqueado(auth.uid()) then null else
    coalesce((select json_build_object('ate', ate, 'motivo', motivo) from public.punicoes where usuario = auth.uid() and (ate is null or ate > now())), json_build_object('ate', null, 'motivo', null)) end;
$$;

create or replace function public.so_admin() returns void
language plpgsql stable security definer set search_path = public as $$ begin if not public.eh_admin() then raise exception 'Só administradores' using errcode = '42501'; end if; end $$;
revoke execute on function public.so_admin() from public, anon, authenticated;

-- dono do site: só ele dá e tira a permissão de administrador. Na primeira vez, é quem já era admin
alter table public.profiles add column if not exists dono boolean not null default false;
update public.profiles set dono = true where admin and not exists (select 1 from public.profiles where dono);
create or replace function public.admin_cargo(u uuid, valor boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and admin and dono) then raise exception 'Só o dono do site' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where id = u and dono) then raise exception 'O dono continua administrador'; end if;
  update public.profiles set admin = coalesce(valor, false) where id = u; if not found then raise exception 'Conta não encontrada'; end if;
  if valor then delete from public.punicoes where usuario = u; end if;
  insert into public.admin_log (admin, acao, alvo) values (auth.uid(), case when valor then 'deu admin' else 'tirou admin' end, u);
  return coalesce(valor, false);
end $$;

-- pedido de selo de assinante: a pessoa manda o canal dela e um print; o administrador confere na lista de membros do YouTube. O print some assim que o pedido é respondido
create table if not exists public.pedidos_membro (
  usuario uuid primary key references public.profiles(id) on delete cascade,
  canal text not null check (canal ~ '^@[A-Za-z0-9._-]{3,30}$'),
  prova text check (char_length(prova) < 420000 and prova ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/=]+$'),
  situacao text not null default 'pendente' check (situacao in ('pendente', 'aprovado', 'negado')),
  resposta text check (char_length(resposta) <= 200),
  criado_em timestamptz not null default now(),
  decidido_em timestamptz
);
create unique index if not exists canal_de_um_so on public.pedidos_membro (lower(canal)) where situacao = 'aprovado';
alter table public.pedidos_membro enable row level security;
revoke all on public.pedidos_membro from anon, authenticated;
create or replace function public.pedir_membro(canal_ text, prova_ text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := '@' || ltrim(trim(coalesce(canal_, '')), '@'); a record;
begin
  if auth.uid() is null or public.bloqueado(auth.uid()) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
  if prova_ is null then raise exception 'Falta o print'; end if;
  select situacao, decidido_em into a from public.pedidos_membro where usuario = auth.uid();
  if a.situacao = 'aprovado' and exists (select 1 from public.profiles where id = auth.uid() and apoiador) then raise exception 'Você já tem o selo'; end if;
  if a.situacao = 'negado' and a.decidido_em > now() - interval '12 hours' then raise exception 'Espere 12 horas para mandar de novo'; end if;
  if exists (select 1 from public.pedidos_membro p join public.profiles x on x.id = p.usuario and x.apoiador where lower(p.canal) = lower(c) and p.situacao = 'aprovado' and p.usuario <> auth.uid()) then raise exception 'Este canal já está em outra conta'; end if;
  insert into public.pedidos_membro (usuario, canal, prova) values (auth.uid(), c, prova_)
    on conflict (usuario) do update set canal = excluded.canal, prova = excluded.prova, situacao = 'pendente', resposta = null, criado_em = now(), decidido_em = null;
end $$;
create or replace function public.meu_pedido_membro() returns json
language sql stable security definer set search_path = public as $$ select json_build_object('canal', canal, 'situacao', situacao, 'resposta', resposta, 'criado_em', criado_em, 'decidido_em', decidido_em) from public.pedidos_membro where usuario = auth.uid() $$;
create or replace function public.admin_pedidos() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.so_admin();
  return coalesce((select json_agg(json_build_object('id', p.id, 'apelido', p.apelido, 'avatar_cfg', p.avatar_cfg, 'admin', p.admin, 'apoiador', p.apoiador, 'itens', p.itens, 'pontos', p.pontos, 'lang', p.lang, 'canal', m.canal, 'prova', m.prova, 'criado_em', m.criado_em) order by m.criado_em)
    from (select * from public.pedidos_membro where situacao = 'pendente' order by criado_em limit 20) m join public.profiles p on p.id = m.usuario), '[]'::json);
end $$;
create or replace function public.admin_decidir_membro(u uuid, aceitar boolean, resposta_ text default null) returns void
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  perform public.so_admin();
  select canal into c from public.pedidos_membro where usuario = u and situacao = 'pendente'; if c is null then raise exception 'Este pedido já foi respondido'; end if;
  if aceitar then update public.pedidos_membro set situacao = 'negado', decidido_em = now() where lower(canal) = lower(c) and situacao = 'aprovado' and usuario <> u
    and not exists (select 1 from public.profiles x where x.id = usuario and x.apoiador); end if;
  update public.pedidos_membro set situacao = case when aceitar then 'aprovado' else 'negado' end, prova = null, resposta = nullif(left(trim(coalesce(resposta_, '')), 200), ''), decidido_em = now() where usuario = u;
  if aceitar then update public.profiles set apoiador = true where id = u; end if;
  insert into public.admin_log (admin, acao, alvo, detalhe) values (auth.uid(), case when aceitar then 'aprovou assinante' else 'recusou assinante' end, u, c);
end $$;

-- números do painel
drop function if exists public.admin_resumo();
create or replace function public.admin_resumo(dias int default 14) returns json
language plpgsql stable security definer set search_path = public as $$
declare h date := public.hoje_br(); n int := least(greatest(coalesce(dias, 14), 7), 90);
begin
  perform public.so_admin();
  return json_build_object('hoje', h,
    'contas', (select count(*) from public.profiles), 'pt', (select count(*) from public.profiles where lang = 'pt'), 'en', (select count(*) from public.profiles where lang = 'en'),
    'novas7', (select count(*) from public.profiles where criado_em >= public.inicio_dia(h - 6)), 'assinantes', (select count(*) from public.profiles where apoiador),
    'ativas_hoje', (select count(distinct usuario) from public.pontos_log where criado_em >= public.inicio_dia(h)), 'ativas7', (select count(distinct usuario) from public.pontos_log where criado_em >= public.inicio_dia(h - 6)),
    'posts7', (select count(*) from public.posts where criado_em >= public.inicio_dia(h - 6)), 'licoes_hoje', (select count(*) from public.arena where jogo = 'licao' and dia = h),
    'bloqueadas', (select count(*) from public.punicoes where ate is null or ate > now()),
    'denunciados', (select count(distinct post) from public.denuncias), 'ocultos', (select count(*) from public.posts p where p.oculto and p.oculto_por is null),
    'pedidos', (select count(*) from public.pedidos_membro where situacao = 'pendente'),
    'parcerias', (select count(*) from public.parcerias where situacao = 'nova'),
    'teoria_pendente', (select coalesce(json_agg(x.l), '[]'::json) from unnest(array['pt', 'en']) x(l) where not exists (select 1 from public.teoria_semana t where t.semana = date_trunc('week', h)::date - 7 and t.lang = x.l) and exists (select 1 from public.teorias_da_semana(date_trunc('week', h)::date - 7, x.l, 1) z where z.votos > 0)),
    'atividades', (select coalesce(json_agg(json_build_object('m', a.motivo, 'n', a.q) order by a.q desc), '[]'::json) from (select motivo, count(*) as q from public.pontos_log where criado_em >= public.inicio_dia(h - n + 1) group by motivo) a),
    'niveis', (select json_agg((select count(*) from public.profiles p where not p.admin and p.pontos >= v.a and p.pontos < v.b) order by v.a) from (values (0, 500), (500, 2000), (2000, 6000), (6000, 12000), (12000, 25000), (25000, 2000000000)) v(a, b)),
    'bolao_sem_resultado', (select count(*) from public.bolao where resposta is null and fecha_em <= now()), 'bolao_aberto', (select count(*) from public.bolao where resposta is null and fecha_em > now()),
    'serie', (select json_agg(json_build_object('dia', d::date, 'novas', (select count(*) from public.profiles where criado_em >= public.inicio_dia(d::date) and criado_em < public.inicio_dia(d::date + 1)),
        'ativas', (select count(distinct usuario) from public.pontos_log where criado_em >= public.inicio_dia(d::date) and criado_em < public.inicio_dia(d::date + 1))) order by d) from generate_series((h - n + 1)::timestamp, h::timestamp, interval '1 day') d));
end $$;

-- lista de contas: procura por apelido e filtra. 30 por página
create or replace function public.admin_contas(busca text default null, filtro text default 'todas', pag int default 0) returns json
language plpgsql stable security definer set search_path = public as $$
declare b text := nullif(trim(coalesce(busca, '')), '');
begin
  perform public.so_admin();
  return (with c as (
    select p.id, p.apelido, p.avatar_cfg, p.pontos, p.lang, p.criado_em, p.admin, p.dono, p.apoiador, p.itens, p.equipe,
      (select max(l.criado_em) from public.pontos_log l where l.usuario = p.id) as ultima
    from public.profiles p
    where (b is null or position(lower(b) in lower(p.apelido)) > 0)
      and case filtro when 'novas' then p.criado_em >= public.inicio_dia(public.hoje_br() - 6) when 'assinantes' then p.apoiador when 'admins' then p.admin
                      when 'bloqueadas' then exists (select 1 from public.punicoes x where x.usuario = p.id and (x.ate is null or x.ate > now()))
                      when 'denunciadas' then exists (select 1 from public.denuncias d join public.posts o on o.id = d.post where o.autor = p.id) else true end)
    select json_build_object('total', (select count(*) from c), 'lista', coalesce((select json_agg(json_build_object('id', t.id, 'apelido', t.apelido, 'avatar_cfg', t.avatar_cfg, 'pontos', t.pontos, 'lang', t.lang, 'criado_em', t.criado_em,
        'admin', t.admin, 'dono', t.dono, 'apoiador', t.apoiador, 'itens', t.itens, 'equipe', t.equipe, 'ultima', t.ultima, 'apoiador_ate', (select z.apoiador_ate from public.profiles z where z.id = t.id), 'canal', (select m.canal from public.pedidos_membro m where m.usuario = t.id and m.situacao = 'aprovado'), 'membro_em', (select m.decidido_em from public.pedidos_membro m where m.usuario = t.id and m.situacao = 'aprovado'),
        'posts', (select count(*) from public.posts o where o.autor = t.id), 'denuncias', (select count(*) from public.denuncias d join public.posts o on o.id = d.post where o.autor = t.id),
        'mesmo_aparelho', (select count(distinct y.usuario) from public.aparelhos x join public.aparelhos y on y.aparelho = x.aparelho and y.usuario <> x.usuario where x.usuario = t.id),
        'punicao', (select json_build_object('ate', x.ate, 'motivo', x.motivo, 'em', x.criado_em) from public.punicoes x where x.usuario = t.id and (x.ate is null or x.ate > now()))) order by t.criado_em desc, t.id)
      from (select * from c order by criado_em desc, id limit 30 offset greatest(coalesce(pag, 0), 0) * 30) t), '[]'::json)));
end $$;

-- suspender por dias (1 a 365) ou banir (dias vazio). Administrador não pode ser punido
create or replace function public.admin_punir(u uuid, dias int, motivo_ text default null, esconder boolean default false, aparelho_ boolean default false) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.so_admin();
  if not exists (select 1 from public.profiles where id = u) then raise exception 'Conta não encontrada'; end if;
  if exists (select 1 from public.profiles where id = u and admin) then raise exception 'Administrador não pode ser bloqueado'; end if;
  if dias is not null and dias not between 1 and 365 then raise exception 'Prazo inválido'; end if;
  insert into public.punicoes (usuario, ate, motivo, por) values (u, case when dias is null then null else now() + make_interval(days => dias) end, nullif(left(trim(coalesce(motivo_, '')), 200), ''), auth.uid())
    on conflict (usuario) do update set ate = excluded.ate, motivo = excluded.motivo, por = excluded.por, criado_em = now();
  if esconder then update public.posts set oculto = true, oculto_por = 'punicao' where autor = u and not oculto; end if;
  if aparelho_ then insert into public.aparelhos_bloqueados (aparelho, usuario) select a.aparelho, u from public.aparelhos a where a.usuario = u
    and not exists (select 1 from public.aparelhos z join public.profiles p on p.id = z.usuario where z.aparelho = a.aparelho and p.admin) on conflict do nothing; end if;
  insert into public.admin_log (admin, acao, alvo, detalhe) values (auth.uid(), case when dias is null then 'baniu' else 'suspendeu' end, u, concat_ws(' | ', case when dias is not null then dias || ' dias' end, nullif(trim(motivo_), ''), case when esconder then 'publicações escondidas' end, case when aparelho_ then 'aparelho bloqueado' end));
end $$;
create or replace function public.admin_liberar(u uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.so_admin();
  delete from public.punicoes where usuario = u; delete from public.aparelhos_bloqueados where usuario = u;
  update public.posts set oculto = false, oculto_por = null where autor = u and oculto_por = 'punicao';
  insert into public.admin_log (admin, acao, alvo) values (auth.uid(), 'liberou', u);
end $$;

create or replace function public.admin_membro(u uuid, valor boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform public.so_admin();
  update public.profiles set apoiador = coalesce(valor, false) where id = u;
  insert into public.admin_log (admin, acao, alvo) values (auth.uid(), case when valor then 'marcou assinante' else 'tirou assinante' end, u);
  return coalesce(valor, false);
end $$;

-- publicações denunciadas ou escondidas pelas 3 denúncias
create or replace function public.admin_moderacao() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.so_admin();
  return coalesce((select json_agg(x order by x.n desc, x.criado_em desc) from (
    select o.id, o.pagina, o.tipo, o.titulo, left(o.texto, 600) as texto, o.oculto, o.oculto_por, o.criado_em, o.resposta_a, to_jsonb(o)->>'imagem' as imagem, p.id as autor, p.apelido, p.avatar_cfg, p.admin, p.apoiador, p.itens, p.pontos,
      (select count(*) from public.denuncias d where d.post = o.id) as n, (select json_agg(distinct d.motivo) filter (where d.motivo is not null) from public.denuncias d where d.post = o.id) as motivos,
      (select count(*) from public.posts r where r.resposta_a = o.id) as respostas
    from public.posts o join public.profiles p on p.id = o.autor where (o.oculto and o.oculto_por is distinct from 'punicao') or exists (select 1 from public.denuncias d where d.post = o.id) limit 100) x), '[]'::json);
end $$;
create or replace function public.admin_post(p bigint, acao_ text) returns void
language plpgsql security definer set search_path = public as $$
declare o record;
begin
  perform public.so_admin();
  select autor, left(coalesce(titulo, texto), 80) as t into o from public.posts where id = p;
  if not found then return; end if;
  if acao_ = 'manter' then delete from public.denuncias where post = p; update public.posts set oculto = false, oculto_por = null, revisado = true where id = p;
  elsif acao_ = 'ocultar' then delete from public.denuncias where post = p; update public.posts set oculto = true, oculto_por = 'admin' where id = p;
  elsif acao_ = 'apagar' then delete from public.posts where id = p;
  else raise exception 'Ação inválida'; end if;
  insert into public.admin_log (admin, acao, alvo, detalhe) values (auth.uid(), case acao_ when 'manter' then 'manteve publicação' when 'ocultar' then 'escondeu publicação' else 'apagou publicação' end, o.autor, o.t);
end $$;

create or replace function public.admin_registro() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.so_admin();
  return coalesce((select json_agg(json_build_object('acao', l.acao, 'detalhe', l.detalhe, 'criado_em', l.criado_em, 'admin', a.apelido, 'alvo', b.apelido, 'alvo_id', l.alvo) order by l.criado_em desc) from (select * from public.admin_log order by criado_em desc limit 80) l left join public.profiles a on a.id = l.admin left join public.profiles b on b.id = l.alvo), '[]'::json);
end $$;

-- agenda da equipe: só administradores leem e escrevem
create table if not exists public.agenda (
  id bigint generated always as identity primary key,
  titulo text not null check (char_length(titulo) between 2 and 140),
  tipo text not null default 'video' check (tipo in ('video', 'short', 'live', 'materia', 'bolao', 'outro')),
  canal text not null default 'pt' check (canal in ('pt', 'en', 'ambos')),
  dia date,
  situacao text not null default 'ideia' check (situacao in ('ideia', 'fazendo', 'pronto', 'publicado')),
  nota text check (char_length(nota) <= 600),
  criado_por uuid default auth.uid() references public.profiles(id) on delete set null,
  criado_em timestamptz not null default now()
);
alter table public.agenda enable row level security;
drop policy if exists "agenda da equipe" on public.agenda;
create policy "agenda da equipe" on public.agenda for all to authenticated using (public.eh_admin()) with check (public.eh_admin());
revoke all on public.agenda from anon;
grant select, insert, update, delete on public.agenda to authenticated;

-- guerreiro da semana e teoria da semana. A semana vai de segunda a domingo; vale o resultado da que terminou. Administrador não concorre
create table if not exists public.teoria_semana (
  semana date not null,
  lang text not null check (lang in ('pt', 'en')),
  post bigint not null references public.posts(id) on delete cascade,
  video text check (video ~ '^https://(www\.youtube\.com/watch\?v=|youtu\.be/|www\.youtube\.com/shorts/)[A-Za-z0-9_-]{11}$'),
  criado_em timestamptz not null default now(),
  primary key (semana, lang)
);
alter table public.teoria_semana enable row level security;
revoke all on public.teoria_semana from anon, authenticated;

create or replace function public.teorias_da_semana(ini date, idioma text, lim int) returns table (post bigint, autor uuid, titulo text, texto text, pagina text, tipo text, votos bigint, criado_em timestamptz)
language sql stable security definer set search_path = public as $$
  select t.id, t.autor, t.titulo, left(t.texto, 260), t.pagina, t.tipo, coalesce(sum(v.valor) filter (where v.criado_em < public.inicio_dia(ini + 7) and v.usuario <> t.autor), 0)::bigint, t.criado_em
    from public.posts t join public.profiles p on p.id = t.autor left join public.votos v on v.post = t.id
   where (t.tipo = 'teoria' or (t.tipo = 'topico' and t.pagina = 'comunidade/teorias')) and t.lang = idioma and not t.oculto and not t.spoiler and not p.admin and not public.bloqueado(p.id)
     and t.criado_em >= public.inicio_dia(ini) and t.criado_em < public.inicio_dia(ini + 7)
   group by t.id order by 7 desc, t.criado_em limit lim;
$$;
revoke execute on function public.teorias_da_semana(date, text, int) from public, anon, authenticated;

create or replace function public.semana_comunidade(idioma text) returns json
language plpgsql stable security definer set search_path = public as $$
declare s date := date_trunc('week', public.hoje_br())::date; g record; w record; parcial boolean := false; tv text; conf boolean := false;
begin
  for i in 0..1 loop
    select p.id, p.apelido, p.avatar_cfg, p.apoiador, p.admin, p.itens, p.equipe, p.pontos, sum(l.valor)::int as ganhos,
      (select count(*) from public.arena a where a.usuario = p.id and a.jogo = 'licao' and a.dia >= s - 7 + i * 7 and a.dia < s + i * 7)::int as licoes,
      (select count(*) from public.posts o where o.autor = p.id and not o.oculto and o.criado_em >= public.inicio_dia(s - 7 + i * 7) and o.criado_em < public.inicio_dia(s + i * 7))::int as publicacoes into g
      from public.pontos_log l join public.profiles p on p.id = l.usuario
     where p.lang = idioma and not p.admin and not public.bloqueado(p.id) and l.motivo not in ('membro', 'convidado', 'teoria_semana') and l.criado_em >= public.inicio_dia(s - 7 + i * 7) and l.criado_em < public.inicio_dia(s + i * 7)
     group by p.id having sum(l.valor) >= 20 order by 9 desc, p.criado_em limit 1;
    if found then parcial := i = 1; exit; end if;
  end loop;
  select true, x.video into conf, tv from public.teoria_semana x join public.posts o on o.id = x.post and not o.oculto where x.semana = s - 7 and x.lang = idioma;
  if conf then select o.id as post, o.autor, o.titulo, left(o.texto, 260) as texto, o.pagina, o.tipo, coalesce((select sum(v.valor) from public.votos v where v.post = o.id and v.usuario <> o.autor and v.criado_em < public.inicio_dia(s)), 0) as votos into w
      from public.teoria_semana x join public.posts o on o.id = x.post where x.semana = s - 7 and x.lang = idioma;
  else select * into w from public.teorias_da_semana(s - 7, idioma, 1) where votos > 0; end if;
  return json_build_object('semana', s, 'guerreiro', case when g.id is null then null else json_build_object('id', g.id, 'apelido', g.apelido, 'avatar_cfg', g.avatar_cfg, 'apoiador', g.apoiador, 'admin', g.admin, 'itens', g.itens, 'equipe', g.equipe, 'pontos', g.pontos, 'ganhos', g.ganhos, 'licoes', g.licoes, 'publicacoes', g.publicacoes, 'parcial', parcial) end,
    'vencedora', case when w.post is null then null else (select json_build_object('post', w.post, 'titulo', w.titulo, 'texto', w.texto, 'pagina', w.pagina, 'tipo', w.tipo, 'votos', w.votos, 'video', tv, 'confirmada', coalesce(conf, false), 'id', p.id, 'apelido', p.apelido, 'avatar_cfg', p.avatar_cfg, 'apoiador', p.apoiador, 'admin', p.admin, 'itens', p.itens, 'equipe', p.equipe, 'pontos', p.pontos) from public.profiles p where p.id = w.autor) end,
    'candidatas', coalesce((select json_agg(json_build_object('post', c.post, 'titulo', c.titulo, 'texto', c.texto, 'pagina', c.pagina, 'tipo', c.tipo, 'votos', c.votos, 'meu', (select valor from public.votos v where v.post = c.post and v.usuario = auth.uid()), 'id', p.id, 'apelido', p.apelido, 'avatar_cfg', p.avatar_cfg, 'apoiador', p.apoiador, 'admin', p.admin, 'itens', p.itens, 'pontos', p.pontos) order by c.votos desc, c.criado_em)
      from public.teorias_da_semana(s, idioma, 3) c join public.profiles p on p.id = c.autor), '[]'::json));
end $$;

-- confirma a vencedora (100 pontos, uma vez) e guarda o vídeo em que ela foi comentada
create or replace function public.admin_teoria(idioma text, post_ bigint, video_ text default null) returns void
language plpgsql security definer set search_path = public as $$
declare s date := date_trunc('week', public.hoje_br())::date - 7; n int; a uuid;
begin
  perform public.so_admin();
  select autor into a from public.posts where id = post_ and lang = idioma; if a is null then raise exception 'Teoria não encontrada'; end if;
  insert into public.teoria_semana (semana, lang, post, video) values (s, idioma, post_, nullif(trim(coalesce(video_, '')), '')) on conflict (semana, lang) do nothing;
  get diagnostics n = row_count;
  if n = 1 then perform public.dar_pontos(a, 'teoria_semana', 100, 1); insert into public.admin_log (admin, acao, alvo) values (auth.uid(), 'confirmou a teoria da semana', a);
  else update public.teoria_semana set video = nullif(trim(coalesce(video_, '')), '') where semana = s and lang = idioma; end if;
end $$;

-- conta banida sai do ranking e do pódio
create or replace function public.top_geral() returns table (id uuid, pos int)
language sql stable security definer set search_path = public as $$
  select p.id, (row_number() over (order by p.pontos desc, p.criado_em))::int from public.profiles p where p.pontos > 0 and not public.banido(p.id) order by p.pontos desc, p.criado_em limit 10;
$$;
create or replace function public.ranking(periodo text default 'geral', idioma text default null)
returns table (id uuid, apelido text, avatar text, avatar_cfg jsonb, pontos bigint, total bigint, apoiador boolean, admin boolean, equipe text, itens text[])
language sql stable security definer set search_path = public as $$
  select p.id, p.apelido, p.avatar, p.avatar_cfg,
         case when periodo in ('semana', 'mes') then coalesce((select sum(l.valor) from public.pontos_log l where l.usuario = p.id
                and l.criado_em >= date_trunc(case periodo when 'mes' then 'month' else 'week' end, now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'), 0)
              else p.pontos end::bigint as pontos, p.pontos::bigint as total, p.apoiador, p.admin, p.equipe, p.itens
    from public.profiles p where (idioma is null or p.lang = idioma) and not public.banido(p.id) order by 5 desc, p.criado_em limit 50;
$$;

do $$ declare f text; begin
  foreach f in array array['semana_comunidade(text)', 'top_geral()', 'ranking(text, text)'] loop execute format('grant execute on function public.%s to anon, authenticated', f); end loop;
  foreach f in array array['minha_situacao()', 'admin_resumo(int)', 'admin_cargo(uuid, boolean)', 'pedir_membro(text, text)', 'meu_pedido_membro()', 'admin_pedidos()', 'admin_decidir_membro(uuid, boolean, text)', 'admin_contas(text, text, int)', 'admin_punir(uuid, int, text, boolean, boolean)', 'admin_liberar(uuid)', 'admin_membro(uuid, boolean)', 'admin_moderacao()', 'admin_post(bigint, text)', 'admin_registro()', 'admin_teoria(text, bigint, text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
end $$;

-- 24b. selo de assinante pelo código do mês: o canal posta o código na aba só de membros. Vale 40 dias e cai sozinho
alter table public.profiles add column if not exists apoiador_ate timestamptz;
create table if not exists public.codigos_membro (
  codigo text primary key check (codigo ~ '^[A-Z0-9]{5,20}$'),
  canal text not null check (canal in ('pt', 'en')),
  usos int not null default 0,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
create table if not exists public.tentativas_codigo (usuario uuid not null references public.profiles(id) on delete cascade, em timestamptz not null default now());
create table if not exists public.codigos_usados (usuario uuid not null references public.profiles(id) on delete cascade, codigo text not null references public.codigos_membro(codigo) on delete cascade, em timestamptz not null default now(), primary key (usuario, codigo));
alter table public.codigos_membro enable row level security; alter table public.tentativas_codigo enable row level security; alter table public.codigos_usados enable row level security;
revoke all on public.codigos_membro, public.tentativas_codigo, public.codigos_usados from anon, authenticated;
create or replace function public.usar_codigo(codigo_ text) returns json
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(codigo_, ''), '[^A-Za-z0-9]', '', 'g')); u uuid := auth.uid(); k record;
begin
  if u is null or public.bloqueado(u) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
  perform 1 from public.profiles where id = u for update;
  if (select count(*) from public.tentativas_codigo where usuario = u and em > now() - interval '1 day') >= 6 then return json_build_object('ok', false, 'erro', 'muitas'); end if;
  insert into public.tentativas_codigo (usuario) values (u);
  select * into k from public.codigos_membro where codigo = c and ativo and criado_em > now() - interval '40 days';
  if k.codigo is null then return json_build_object('ok', false, 'erro', 'errado'); end if;
  insert into public.codigos_usados (usuario, codigo) values (u, c) on conflict do nothing;
  if not found then return json_build_object('ok', false, 'erro', 'usado'); end if;
  update public.codigos_membro set usos = usos + 1 where codigo = c;
  update public.profiles set apoiador = true, apoiador_ate = case when apoiador and apoiador_ate is null then null else greatest(coalesce(apoiador_ate, now()), k.criado_em + interval '40 days') end where id = u;
  return json_build_object('ok', true, 'ate', (select apoiador_ate from public.profiles where id = u));
end $$;
create or replace function public.admin_codigo(canal_ text, codigo_ text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(codigo_, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  perform public.so_admin();
  update public.codigos_membro set ativo = false where canal = canal_ and ativo;
  if c = '' then insert into public.admin_log (admin, acao, detalhe) values (auth.uid(), 'desligou o código de assinante', canal_); return; end if;
  if char_length(c) not between 5 and 20 then raise exception 'Código inválido: use de 5 a 20 letras e números'; end if;
  if exists (select 1 from public.codigos_membro where codigo = c) then raise exception 'Este código já foi usado. Invente outro (inválido)'; end if;
  insert into public.codigos_membro (codigo, canal) values (c, canal_);
  insert into public.admin_log (admin, acao, detalhe) values (auth.uid(), 'trocou o código de assinante', canal_);
end $$;
create or replace function public.admin_codigos() returns json
language plpgsql stable security definer set search_path = public as $$
begin perform public.so_admin(); return coalesce((select json_agg(json_build_object('codigo', codigo, 'canal', canal, 'usos', usos, 'criado_em', criado_em, 'vence', criado_em + interval '40 days') order by canal desc) from public.codigos_membro where ativo), '[]'::json); end $$;
-- a primeira visita logada de cada dia também recolhe os selos vencidos
create or replace function public.marcar_visita() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  if not public.bloqueado(auth.uid()) then
    update public.profiles set apoiador = false, apoiador_ate = null where apoiador and apoiador_ate < now();
    delete from public.tentativas_codigo where em < now() - interval '2 days';
    perform public.dar_pontos(auth.uid(), 'visita', 5, 1);
  end if;
end $$;
-- selo dado na mão não vence; tirado na mão limpa o prazo
create or replace function public.admin_membro(u uuid, valor boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform public.so_admin();
  update public.profiles set apoiador = coalesce(valor, false), apoiador_ate = null where id = u;
  insert into public.admin_log (admin, acao, alvo) values (auth.uid(), case when valor then 'marcou assinante' else 'tirou assinante' end, u);
  return coalesce(valor, false);
end $$;

-- 24c. retorno para o YouTube: só contagem por dia, sem guardar quem clicou
create table if not exists public.cliques (
  dia date not null, lang text not null, tipo text not null, origem text not null, n int not null default 0,
  primary key (dia, lang, tipo, origem)
);
alter table public.cliques enable row level security;
revoke all on public.cliques from anon, authenticated;
create or replace function public.contar_clique(tipo_ text, origem_ text, idioma text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if tipo_ not in ('play', 'video', 'inscrever', 'membro', 'canal') or idioma not in ('pt', 'en') or origem_ not in ('capa', 'materia', 'videos', 'comunidade', 'perfil', 'beerus', 'quiz', 'secoes', 'outras') then return; end if;
  insert into public.cliques values (public.hoje_br(), idioma, tipo_, origem_, 1) on conflict (dia, lang, tipo, origem) do update set n = cliques.n + 1;
end $$;
create or replace function public.admin_cliques(dias int default 14) returns json
language plpgsql stable security definer set search_path = public as $$
declare h date := public.hoje_br(); k int := least(greatest(coalesce(dias, 14), 7), 90);
begin
  perform public.so_admin();
  return json_build_object(
    'serie', (select json_agg(json_build_object('dia', d::date, 'plays', coalesce((select sum(n) from public.cliques where dia = d::date and tipo = 'play'), 0), 'cliques', coalesce((select sum(n) from public.cliques where dia = d::date and tipo <> 'play'), 0)) order by d) from generate_series((h - k + 1)::timestamp, h::timestamp, interval '1 day') d),
    'tipos', (select coalesce(json_agg(json_build_object('m', tipo, 'n', q) order by q desc), '[]'::json) from (select tipo, sum(n) as q from public.cliques where dia > h - k group by tipo) a),
    'origens', (select coalesce(json_agg(json_build_object('m', origem, 'n', q) order by q desc), '[]'::json) from (select origem, sum(n) as q from public.cliques where dia > h - k group by origem) a),
    'canais', (select coalesce(json_agg(json_build_object('m', lang, 'n', q) order by q desc), '[]'::json) from (select lang, sum(n) as q from public.cliques where dia > h - k group by lang) a),
    'antes', (select coalesce(sum(n), 0) from public.cliques where dia > h - 2 * k and dia <= h - k), 'agora', (select coalesce(sum(n), 0) from public.cliques where dia > h - k));
end $$;

-- 24d. boneco de cada seção, trocado pelo painel
create table if not exists public.secoes (
  secao text primary key check (secao in ('noticias', 'anime', 'manga', 'jogos', 'teorias', 'guias', 'sagas', 'enciclopedia', 'ranking', 'videos', 'calendario', 'arena', 'comunidade', 'personagens')),
  cfg jsonb not null check (pg_column_size(cfg) < 3000),
  img text not null check (char_length(img) < 300000 and img ~ '^data:image/(webp|png);base64,[A-Za-z0-9+/=]+$'),
  em timestamptz not null default now()
);
alter table public.secoes enable row level security;
drop policy if exists "ver bonecos" on public.secoes; create policy "ver bonecos" on public.secoes for select using (true);
drop policy if exists "admin troca bonecos" on public.secoes; create policy "admin troca bonecos" on public.secoes for all to authenticated using (public.eh_admin()) with check (public.eh_admin());
grant select on public.secoes to anon, authenticated; grant insert, update, delete on public.secoes to authenticated;

-- 24e. marcas que querem fechar parceria
create table if not exists public.parcerias (
  id bigint generated always as identity primary key,
  nome text not null check (char_length(nome) between 2 and 80),
  marca text not null check (char_length(marca) between 2 and 80),
  contato text not null check (char_length(contato) between 5 and 120),
  formatos text[] not null default '{}' check (cardinality(formatos) <= 8 and char_length(array_to_string(formatos, ',')) <= 300),
  mensagem text not null check (char_length(mensagem) between 10 and 1500),
  lang text not null check (lang in ('pt', 'en')),
  situacao text not null default 'nova' check (situacao in ('nova', 'conversando', 'fechada', 'recusada')),
  criado_em timestamptz not null default now()
);
alter table public.parcerias enable row level security;
revoke all on public.parcerias from anon, authenticated;
drop policy if exists "admin cuida das parcerias" on public.parcerias; create policy "admin cuida das parcerias" on public.parcerias for all to authenticated using (public.eh_admin()) with check (public.eh_admin());
grant select, update, delete on public.parcerias to authenticated;
create or replace function public.pedir_parceria(nome_ text, marca_ text, contato_ text, formatos_ text[], mensagem_ text, idioma text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.parcerias where criado_em > now() - interval '1 day') >= 40 or (select count(*) from public.parcerias where lower(contato) = lower(trim(contato_)) and criado_em > now() - interval '1 day') >= 2 then return false; end if;
  insert into public.parcerias (nome, marca, contato, formatos, mensagem, lang) values (trim(nome_), trim(marca_), trim(contato_), coalesce(formatos_, '{}'), trim(mensagem_), idioma);
  return true;
end $$;

-- 24f. comunidade: enquete no post, menção com arroba, reações e pergunta do dia
create table if not exists public.enquetes (
  post bigint primary key references public.posts(id) on delete cascade,
  opcoes text[] not null check (cardinality(opcoes) between 2 and 4 and char_length(array_to_string(opcoes, '')) between 2 and 240)
);
create table if not exists public.enquete_votos (
  post bigint not null references public.enquetes(post) on delete cascade,
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  opcao int not null check (opcao between 0 and 3),
  criado_em timestamptz not null default now(),
  primary key (post, usuario)
);
alter table public.enquetes enable row level security; alter table public.enquete_votos enable row level security;
drop policy if exists "ver enquetes" on public.enquetes; create policy "ver enquetes" on public.enquetes for select using (exists (select 1 from public.posts p where p.id = post));
drop policy if exists "enquete no meu post novo" on public.enquetes; create policy "enquete no meu post novo" on public.enquetes for insert to authenticated with check (exists (select 1 from public.posts p where p.id = post and p.autor = auth.uid() and p.tipo = 'topico' and p.criado_em > now() - interval '10 minutes'));
drop policy if exists "meu voto na enquete" on public.enquete_votos; create policy "meu voto na enquete" on public.enquete_votos for select using (usuario = auth.uid());
drop policy if exists "votar na enquete" on public.enquete_votos; create policy "votar na enquete" on public.enquete_votos for insert to authenticated with check (usuario = auth.uid() and exists (select 1 from public.enquetes e where e.post = enquete_votos.post and opcao < cardinality(e.opcoes)));
revoke all on public.enquetes, public.enquete_votos from anon, authenticated; grant select on public.enquetes to anon, authenticated; grant insert on public.enquetes to authenticated; grant select, insert on public.enquete_votos to authenticated;

create table if not exists public.reacoes (
  post bigint not null references public.posts(id) on delete cascade,
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  tipo text not null check (tipo in ('kame', 'folego', 'risada')),
  criado_em timestamptz not null default now(),
  primary key (post, usuario)
);
alter table public.reacoes enable row level security;
drop policy if exists "ver minha reacao" on public.reacoes; create policy "ver minha reacao" on public.reacoes for select using (usuario = auth.uid());
drop policy if exists "reagir" on public.reacoes; create policy "reagir" on public.reacoes for insert to authenticated with check (usuario = auth.uid());
drop policy if exists "trocar reacao" on public.reacoes; create policy "trocar reacao" on public.reacoes for update to authenticated using (usuario = auth.uid()) with check (usuario = auth.uid());
drop policy if exists "tirar reacao" on public.reacoes; create policy "tirar reacao" on public.reacoes for delete to authenticated using (usuario = auth.uid());
revoke all on public.reacoes from anon, authenticated; grant select, insert, update, delete on public.reacoes to authenticated;

-- enquetes e reações de vários posts numa chamada só
create or replace function public.extras_posts(ids bigint[]) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_object_agg(p.id, json_build_object(
    'r', (select json_object_agg(x.tipo, x.n) from (select tipo, count(*) as n from public.reacoes where post = p.id group by tipo) x), 'mr', (select tipo from public.reacoes where post = p.id and usuario = auth.uid()),
    'i', p.imagem, 'e', (select e.opcoes from public.enquetes e where e.post = p.id), 'me', (select opcao from public.enquete_votos where post = p.id and usuario = auth.uid()),
    'v', (select json_object_agg(x.opcao, x.n) from (select opcao, count(*) as n from public.enquete_votos where post = p.id group by opcao) x))), '{}'::json)
  from public.posts p where p.id = any(ids[1:300]) and not p.oculto;
$$;

create table if not exists public.mencoes (
  post bigint not null references public.posts(id) on delete cascade,
  usuario uuid not null references public.profiles(id) on delete cascade,
  primary key (post, usuario)
);
alter table public.mencoes enable row level security; revoke all on public.mencoes from anon, authenticated;
-- arroba seguido do apelido, com sublinhado no lugar do espaço. No máximo 5 por post
create or replace function public.achar_mencoes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.mencoes (post, usuario)
    select new.id, p.id from (select distinct lower(m[1]) as a from regexp_matches(new.texto, '@([[:alnum:]_.\-]{3,24})', 'g') m limit 5) x
    join public.profiles p on lower(replace(p.apelido, ' ', '_')) in (x.a, rtrim(x.a, '.-')) and p.id <> new.autor limit 5 on conflict do nothing;
  return new;
end $$;
drop trigger if exists ao_mencionar on public.posts;
create trigger ao_mencionar after insert on public.posts for each row execute function public.achar_mencoes();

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
  ) t order by 8 desc limit 20;
$$;

-- pergunta do dia: a primeira resposta de hoje vale 15 pontos; o resto conta como comentário comum
create or replace function public.pontos_post() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.tipo = 'teoria' then perform public.dar_pontos(new.autor, 'teoria', 30, 2);
  elsif new.tipo = 'topico' then perform public.dar_pontos(new.autor, 'topico', 20, 3);
  elsif new.pagina = 'comunidade/pergunta/' || public.hoje_br()::text and not exists (select 1 from public.pontos_log where usuario = new.autor and motivo = 'pergunta' and criado_em >= public.inicio_dia(public.hoje_br())) then perform public.dar_pontos(new.autor, 'pergunta', 15, 1);
  else perform public.dar_pontos(new.autor, 'comentario', 10, 10); end if;
  return new;
end $$;

do $$ declare t text; begin
  foreach t in array array['enquetes', 'enquete_votos', 'reacoes'] loop
    execute format('drop trigger if exists aa_barrar on public.%I', t);
    execute format('create trigger aa_barrar before insert or update on public.%I for each row execute function public.barrar_bloqueado()', t);
  end loop;
end $$;
do $$ declare f text; begin
  foreach f in array array['contar_clique(text, text, text)', 'pedir_parceria(text, text, text, text[], text, text)', 'extras_posts(bigint[])'] loop execute format('revoke execute on function public.%s from public', f); execute format('grant execute on function public.%s to anon, authenticated', f); end loop;
  foreach f in array array['usar_codigo(text)', 'admin_codigo(text, text)', 'admin_codigos()', 'admin_cliques(int)', 'marcar_visita()', 'avisos()'] loop
    execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
end $$;

-- 24g. imagem no post: até 600 KB, só para quem já tem 50 pontos. Post com imagem some na primeira denúncia até alguém revisar
create or replace function public.conferir_imagem() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.revisado := false; new.oculto_por := null;
  if new.imagem is null then return new; end if;
  if new.tipo <> 'topico' or new.imagem !~ ('^' || new.autor::text || '/[0-9a-f-]{36}\.(webp|jpg)$') then raise exception 'Imagem inválida'; end if;
  if not exists (select 1 from public.profiles where id = new.autor and (pontos >= 50 or admin)) then raise exception 'Faltam pontos para postar imagem'; end if;
  return new;
end $$;
drop trigger if exists ab_imagem on public.posts;
create trigger ab_imagem before insert on public.posts for each row execute function public.conferir_imagem();
create or replace function public.contar_denuncias() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.posts set oculto = true where id = new.post and not oculto and not revisado
    and (select count(*) from public.denuncias where post = new.post) >= case when imagem is not null and exists (select 1 from public.profiles where id = new.usuario and pontos >= 20) then 1 else 3 end;
  return new;
end $$;
create or replace function public.pode_imagem() returns boolean
language plpgsql stable security definer set search_path = public as $$
declare n int;
begin
  if public.bloqueado(auth.uid()) or not exists (select 1 from public.profiles where id = auth.uid() and (pontos >= 50 or admin)) then return false; end if;
  execute 'select count(*) from storage.objects where bucket_id = ''posts'' and name like $1 and created_at > now() - interval ''1 day''' into n using auth.uid()::text || '/%';
  return n < 8;
end $$;
revoke execute on function public.pode_imagem() from public, anon; grant execute on function public.pode_imagem() to authenticated;
do $$ begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('posts', 'posts', true, 614400, array['image/webp', 'image/jpeg'])
      on conflict (id) do update set public = true, file_size_limit = 614400, allowed_mime_types = array['image/webp', 'image/jpeg'];
    drop policy if exists "pdh manda imagem" on storage.objects;
    create policy "pdh manda imagem" on storage.objects for insert to authenticated with check (bucket_id = 'posts' and name ~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}\.(webp|jpg)$') and public.pode_imagem());
    drop policy if exists "pdh ve a sua imagem" on storage.objects;
    create policy "pdh ve a sua imagem" on storage.objects for select to authenticated using (bucket_id = 'posts' and (name like auth.uid()::text || '/%' or public.eh_admin()));
    drop policy if exists "pdh apaga imagem" on storage.objects;
    create policy "pdh apaga imagem" on storage.objects for delete to authenticated using (bucket_id = 'posts' and (name like auth.uid()::text || '/%' or public.eh_admin()));
  end if;
end $$;

-- 25. v47: vitrine do perfil, visitas, apagar a própria conta e mensagens do contato
alter table public.profiles add column if not exists vitrine text[] not null default '{}';
alter table public.profiles add column if not exists visitas int not null default 0;
alter table public.profiles drop constraint if exists vitrine_tamanho;
alter table public.profiles add constraint vitrine_tamanho check (cardinality(vitrine) <= 6 and char_length(array_to_string(vitrine, ',')) <= 200);
grant update (vitrine) on public.profiles to authenticated;

-- visita conta uma vez por dia para cada pessoa com conta. Ninguém vê quem visitou, e a lista do dia é apagada depois
create table if not exists public.visitas_perfil (
  dono uuid not null references public.profiles(id) on delete cascade,
  visitante uuid not null references public.profiles(id) on delete cascade,
  dia date not null,
  primary key (dono, visitante, dia)
);
alter table public.visitas_perfil enable row level security;
revoke all on public.visitas_perfil from anon, authenticated;
create or replace function public.visitar_perfil(u uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or auth.uid() = u or public.bloqueado(auth.uid()) or not exists (select 1 from public.profiles where id = u) then return; end if;
  delete from public.visitas_perfil where dia < public.hoje_br() - 1;
  insert into public.visitas_perfil values (u, auth.uid(), public.hoje_br()) on conflict do nothing;
  if found then update public.profiles set visitas = visitas + 1 where id = u; end if;
end $$;

-- o bloqueio do aparelho continua mesmo que a conta punida seja apagada
alter table public.aparelhos_bloqueados drop constraint if exists aparelhos_bloqueados_usuario_fkey;
alter table public.aparelhos_bloqueados add constraint aparelhos_bloqueados_usuario_fkey foreign key (usuario) references public.profiles(id) on delete set null;
create or replace function public.apagar_minha_conta() returns void
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where id = u and dono) then raise exception 'O dono do site não apaga a conta por aqui'; end if;
  delete from auth.users where id = u;
end $$;

create table if not exists public.contatos (
  id bigint generated always as identity primary key,
  assunto text not null check (assunto in ('sugestao', 'erro', 'conta', 'remocao', 'outro')),
  contato text not null check (char_length(contato) between 5 and 120),
  pagina text check (char_length(pagina) <= 300),
  mensagem text not null check (char_length(mensagem) between 10 and 2000),
  usuario uuid references public.profiles(id) on delete set null,
  lang text not null check (lang in ('pt', 'en')),
  situacao text not null default 'nova' check (situacao in ('nova', 'resolvida')),
  criado_em timestamptz not null default now()
);
alter table public.contatos enable row level security;
revoke all on public.contatos from anon, authenticated;
drop policy if exists "admin cuida das mensagens" on public.contatos;
create policy "admin cuida das mensagens" on public.contatos for all to authenticated using (public.eh_admin()) with check (public.eh_admin());
grant select, update, delete on public.contatos to authenticated;
create or replace function public.enviar_contato(assunto_ text, contato_ text, pagina_ text, mensagem_ text, idioma text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.contatos where criado_em > now() - interval '1 day') >= 80 or (select count(*) from public.contatos where (lower(contato) = lower(trim(contato_)) or usuario = auth.uid()) and criado_em > now() - interval '1 day') >= 4 then return false; end if;
  insert into public.contatos (assunto, contato, pagina, mensagem, usuario, lang) values (assunto_, trim(contato_), nullif(trim(coalesce(pagina_, '')), ''), trim(mensagem_), auth.uid(), idioma);
  return true;
end $$;
do $$ declare f text; begin
  execute 'revoke execute on function public.enviar_contato(text, text, text, text, text) from public'; execute 'grant execute on function public.enviar_contato(text, text, text, text, text) to anon, authenticated';
  foreach f in array array['visitar_perfil(uuid)', 'apagar_minha_conta()'] loop execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
end $$;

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

-- 28. v50: proteção da Comunidade, pontos só por mérito e apelidos da equipe

-- 28a. palavras que não entram, conferidas também no banco (a mesma lista do site)
create or replace function public.texto_ruim(t text) returns boolean
language sql immutable as $$ select coalesce(t, '') ~* '\m(porra|caralho|buceta|puta|puto|viad[oa]|fdp|arrombad[oa]|desgra[cç]ad[oa]|vagabund[oa]|cuz[aã]o|fuck|shit|bitch|cunt|nigg|fag(s|got\w*)?\M|retardad|retards?\M)' $$;

-- 28b. a data de post, voto, denúncia e nota é sempre a do banco
create or replace function public.data_do_banco() returns trigger
language plpgsql set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then new.criado_em := now(); else new.criado_em := old.criado_em; end if;
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['posts', 'votos', 'denuncias', 'quiz'] loop
    execute format('drop trigger if exists ac_data on public.%I', t);
    execute format('create trigger ac_data before insert or update on public.%I for each row execute function public.data_do_banco()', t);
  end loop;
end $$;
-- conserta o que já tiver entrado com data errada
update public.posts set criado_em = now() where criado_em > now();
update public.votos set criado_em = now() where criado_em > now();

-- 28c. ritmo de publicação: 5 por minuto, 100 por dia, sem repetir o mesmo texto em 10 minutos
create index if not exists posts_autor on public.posts (autor, criado_em desc);
create index if not exists posts_respostas on public.posts (resposta_a) where resposta_a is not null;
create index if not exists quiz_usuario on public.quiz (usuario, criado_em desc);
create or replace function public.conferir_post() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if public.texto_ruim(new.titulo) or public.texto_ruim(new.texto) then raise exception 'texto_proibido'; end if;
  if public.eh_admin() then return new; end if;
  perform pg_advisory_xact_lock(hashtext('post' || new.autor::text));
  if (select count(*) from public.posts where autor = new.autor and criado_em > now() - interval '1 minute') >= 5
    or (select count(*) from public.posts where autor = new.autor and criado_em > now() - interval '1 day') >= 100 then raise exception 'muito_rapido'; end if;
  if exists (select 1 from public.posts where autor = new.autor and criado_em > now() - interval '10 minutes' and texto = new.texto and pagina = new.pagina and resposta_a is not distinct from new.resposta_a) then raise exception 'post_repetido'; end if;
  return new;
end $$;
drop trigger if exists ad_conferir on public.posts;
create trigger ad_conferir before insert on public.posts for each row execute function public.conferir_post();
create or replace function public.conferir_enquete() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and public.texto_ruim(to_jsonb(new)::text) then raise exception 'texto_proibido'; end if;
  return new;
end $$;
drop trigger if exists ad_conferir on public.enquetes;
create trigger ad_conferir before insert or update on public.enquetes for each row execute function public.conferir_enquete();

-- 28d. curtida paga uma vez só por pessoa e por post, mesmo tirando e curtindo de novo
create table if not exists public.curtidas_pagas (
  post bigint not null references public.posts(id) on delete cascade,
  usuario uuid not null references public.profiles(id) on delete cascade,
  primary key (post, usuario)
);
alter table public.curtidas_pagas enable row level security;
revoke all on public.curtidas_pagas from anon, authenticated;
insert into public.curtidas_pagas (post, usuario) select post, usuario from public.votos where valor = 1 on conflict do nothing;
create or replace function public.pontos_voto() returns trigger
language plpgsql security definer set search_path = public as $$
declare dono uuid;
begin
  if new.valor <> 1 then return new; end if;
  select autor into dono from public.posts where id = new.post;
  if dono is null or dono = new.usuario then return new; end if;
  insert into public.curtidas_pagas (post, usuario) values (new.post, new.usuario) on conflict do nothing;
  if found then perform public.dar_pontos(dono, 'curtida', 2, 200); end if;
  return new;
end $$;
drop trigger if exists ao_votar on public.votos;
create trigger ao_votar after insert or update of valor on public.votos for each row execute function public.pontos_voto();

-- 28e. quem apaga o próprio post devolve os pontos que ele deu
alter table public.pontos_log add column if not exists post bigint;
create index if not exists pontos_post_ref on public.pontos_log (post) where post is not null;
create or replace function public.pontos_post() returns trigger
language plpgsql security definer set search_path = public as $$
declare antes bigint;
begin
  select coalesce(max(id), 0) into antes from public.pontos_log where usuario = new.autor;
  if new.tipo = 'teoria' then perform public.dar_pontos(new.autor, 'teoria', 30, 2);
  elsif new.tipo = 'topico' then perform public.dar_pontos(new.autor, 'topico', 20, 3);
  elsif new.pagina = 'comunidade/pergunta/' || public.hoje_br()::text and not exists (select 1 from public.pontos_log where usuario = new.autor and motivo = 'pergunta' and criado_em >= public.inicio_dia(public.hoje_br())) then perform public.dar_pontos(new.autor, 'pergunta', 15, 1);
  else perform public.dar_pontos(new.autor, 'comentario', 10, 10); end if;
  update public.pontos_log set post = new.id where usuario = new.autor and id > antes and motivo in ('teoria', 'topico', 'pergunta', 'comentario');
  return new;
end $$;
create or replace function public.devolver_pontos() returns trigger
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  -- só quando a própria pessoa apaga: resposta dos outros que cai junto não perde ponto
  if old.autor is distinct from auth.uid() then return old; end if;
  with x as (delete from public.pontos_log where post = old.id and usuario = old.autor returning valor) select coalesce(sum(valor), 0) into v from x;
  if v > 0 then update public.profiles set pontos = greatest(0, pontos - v) where id = old.autor; end if;
  return old;
end $$;
drop trigger if exists ao_apagar on public.posts;
create trigger ao_apagar after delete on public.posts for each row execute function public.devolver_pontos();

-- 28f. o teste de Dragon Ball roda no navegador, então vale 10 pontos fixos, uma vez por dia. Quem quer pontuar por acerto joga a Trilha ou o Relógio, corrigidos aqui no banco
create or replace function public.pontos_quiz() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.dar_pontos(new.usuario, 'quiz', 10, 1);
  return new;
end $$;
create or replace function public.conferir_quiz() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and (select count(*) from public.quiz where usuario = new.usuario and criado_em > now() - interval '1 day') >= 30 then raise exception 'muito_rapido'; end if;
  return new;
end $$;
drop trigger if exists ad_conferir on public.quiz;
create trigger ad_conferir before insert on public.quiz for each row execute function public.conferir_quiz();

-- 28g. avatar: só entra no formato atual, sempre conferido
create or replace function public.conferir_avatar() returns trigger
language plpgsql security definer set search_path = public as $$
declare falta int; lugar int;
begin
  if new.avatar_cfg is null or coalesce(new.admin, false) then return new; end if;
  if tg_op = 'UPDATE' then if new.avatar_cfg is not distinct from old.avatar_cfg then return new; end if; end if;
  if coalesce(new.avatar_cfg->>'v', '') <> '6' then raise exception 'Avatar em formato antigo'; end if;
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

-- 28h. apelidos: nomes da equipe reservados e nada de cópia com espaço, maiúscula ou número no lugar da letra
create or replace function public.nome_limpo(t text) returns text
language sql immutable as $$
  select regexp_replace(translate(lower(coalesce(t, '')), 'áàâãäéèêëíìîïóòôõöúùûüçñ013457', 'aaaaaeeeeiiiiooooouuuucnoieast'), '[^a-z0-9]', '', 'g') $$;
create or replace function public.apelido_reservado(t text) returns boolean
language sql immutable as $$
  select public.nome_limpo(t) ~ '(rafapro|rafaelpro|proenglish|prodragonhub|onlyizael|izaelsantos)' or public.nome_limpo(t) in ('rafa', 'rafael', 'izael', 'pro', 'admin', 'administrador', 'administrator', 'moderador', 'moderator', 'mod', 'suporte', 'support', 'equipe', 'staff', 'oficial', 'official') $$;
create or replace function public.conferir_apelido() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.apelido is null then return new; end if;
  if tg_op = 'UPDATE' then if new.apelido is not distinct from old.apelido then return new; end if; end if;
  new.apelido := regexp_replace(btrim(new.apelido), '\s+', ' ', 'g');
  if auth.uid() is null or coalesce(new.admin, false) then return new; end if;
  if public.apelido_reservado(new.apelido) then raise exception 'apelido_reservado'; end if;
  if public.texto_ruim(new.apelido) then raise exception 'texto_proibido'; end if;
  if new.apelido !~ '^[[:alnum:]][[:alnum:] ._-]*$' then raise exception 'apelido_simbolo'; end if;
  if exists (select 1 from public.profiles p where p.id <> new.id and public.nome_limpo(p.apelido) = public.nome_limpo(new.apelido)) then raise exception 'Apelido em uso' using errcode = '23505'; end if;
  return new;
end $$;
create index if not exists profiles_nome_limpo on public.profiles (public.nome_limpo(apelido));
drop trigger if exists ab_apelido on public.profiles;
create trigger ab_apelido before insert or update of apelido on public.profiles for each row execute function public.conferir_apelido();
create or replace function public.conferir_bio() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and (public.texto_ruim(new.bio) or public.texto_ruim(new.favorito)) then raise exception 'texto_proibido'; end if;
  return new;
end $$;
drop trigger if exists ac_bio on public.profiles;
create trigger ac_bio before update of bio, favorito on public.profiles for each row execute function public.conferir_bio();
-- conta nova com apelido reservado, repetido ou proibido entra com um apelido provisório, sem travar o cadastro
create or replace function public.novo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
declare ap text := nullif(regexp_replace(btrim(coalesce(new.raw_user_meta_data->>'apelido', '')), '\s+', ' ', 'g'), '');
begin
  if ap is null or char_length(ap) not between 3 and 24 or ap !~ '^[[:alnum:]][[:alnum:] ._-]*$' or public.apelido_reservado(ap) or public.texto_ruim(ap)
     or exists (select 1 from public.profiles where public.nome_limpo(apelido) = public.nome_limpo(ap)) then
    ap := 'fa_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  insert into public.profiles (id, apelido) values (new.id, ap) on conflict (id) do nothing;
  return new;
end $$;

-- 28i. feed: conta protegida contra data estranha
create or replace function public.feed_comunidade(idioma text, sala text default null, ordem text default 'alta', lim int default 60)
returns table(id bigint, pagina text, titulo text, texto text, spoiler boolean, criado_em timestamptz, autor uuid, apelido text, avatar_cfg jsonb, pontos int, apoiador boolean, admin boolean, score int, respostas int)
language sql stable security definer set search_path = public as $$
  select * from (
    select p.id, p.pagina, p.titulo, left(p.texto, 600), p.spoiler, p.criado_em, p.autor, pr.apelido, pr.avatar_cfg, pr.pontos, pr.apoiador, pr.admin,
      coalesce((select sum(v.valor) from public.votos v where v.post = p.id), 0)::int as score,
      (select count(*) from public.posts r where r.resposta_a = p.id and not r.oculto)::int as respostas
    from public.posts p join public.profiles pr on pr.id = p.autor
    where p.tipo = 'topico' and not p.oculto and p.lang = idioma and (sala is null or p.pagina = 'comunidade/' || sala)
  ) t
  order by case when ordem = 'novos' then extract(epoch from t.criado_em)
                when ordem = 'top' then t.score * 1e12 + extract(epoch from t.criado_em)
                else (t.score + t.respostas * 0.5 + 1) / power(greatest(0, extract(epoch from (now() - t.criado_em))) / 3600 + 2, 1.5) end desc
  limit least(lim, 100);
$$;
grant execute on function public.feed_comunidade(text, text, text, int) to anon, authenticated;

do $$ declare f text; begin
  foreach f in array array['conferir_post()', 'conferir_enquete()', 'conferir_quiz()', 'conferir_apelido()', 'conferir_bio()', 'devolver_pontos()', 'data_do_banco()'] loop execute format('revoke execute on function public.%s from public, anon, authenticated', f); end loop;
end $$;

-- 29. v51: prêmio do Discord. O fundo "Explosão de cores" sai da cápsula e passa a ser liberado com o código que fica no servidor
update public.avatar_itens set req = 'd' where id = 'fundo:f5';
alter table public.codigos_membro drop constraint if exists codigos_membro_canal_check;
alter table public.codigos_membro add constraint codigos_membro_canal_check check (canal in ('pt', 'en', 'dc'));

create or replace function public.conferir_avatar() returns trigger
language plpgsql security definer set search_path = public as $$
declare falta int; lugar int;
begin
  if new.avatar_cfg is null or coalesce(new.admin, false) then return new; end if;
  if tg_op = 'UPDATE' then if new.avatar_cfg is not distinct from old.avatar_cfg then return new; end if; end if;
  if coalesce(new.avatar_cfg->>'v', '') <> '6' then raise exception 'Avatar em formato antigo'; end if;
  select t.pos into lugar from public.top_geral() t where t.id = new.id;
  select count(*) into falta
    from jsonb_each_text(new.avatar_cfg) x
    join public.avatar_itens i on i.id in (x.key || ':' || x.value, coalesce(new.avatar_cfg->>'sexo', 'M') || ':' || x.key || ':' || x.value)
   where i.req = 'adm'
      or (i.req = 'a' and not coalesce(new.apoiador, false))
      or (i.req in ('c', 'e', 'd') and not (i.id = any(coalesce(new.itens, '{}'))))
      or (i.req in ('t1', 't2', 't3') and coalesce(lugar, 99) > substr(i.req, 2)::int);
  if falta > 0 then raise exception 'Peça do avatar ainda bloqueada para este perfil'; end if;
  return new;
end $$;

-- o mesmo campo aceita o código de assinante (dá o selo) e o do Discord (dá a peça). O do Discord não vence: vale até a equipe trocar
create or replace function public.usar_codigo(codigo_ text) returns json
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(codigo_, ''), '[^A-Za-z0-9]', '', 'g')); u uuid := auth.uid(); k record;
begin
  if u is null or public.bloqueado(u) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
  perform 1 from public.profiles where id = u for update;
  if (select count(*) from public.tentativas_codigo where usuario = u and em > now() - interval '1 day') >= 6 then return json_build_object('ok', false, 'erro', 'muitas'); end if;
  insert into public.tentativas_codigo (usuario) values (u);
  select * into k from public.codigos_membro where codigo = c and ativo and (canal = 'dc' or criado_em > now() - interval '40 days');
  if k.codigo is null then return json_build_object('ok', false, 'erro', 'errado'); end if;
  if k.canal = 'dc' then
    if exists (select 1 from public.profiles where id = u and 'fundo:f5' = any(itens)) then return json_build_object('ok', false, 'erro', 'tem', 'canal', 'dc'); end if;
    insert into public.codigos_usados (usuario, codigo) values (u, c) on conflict do nothing;
    update public.codigos_membro set usos = usos + 1 where codigo = c;
    update public.profiles set itens = array_append(itens, 'fundo:f5') where id = u;
    return json_build_object('ok', true, 'canal', 'dc', 'peca', 'fundo:f5');
  end if;
  insert into public.codigos_usados (usuario, codigo) values (u, c) on conflict do nothing;
  if not found then return json_build_object('ok', false, 'erro', 'usado'); end if;
  update public.codigos_membro set usos = usos + 1 where codigo = c;
  update public.profiles set apoiador = true, apoiador_ate = case when apoiador and apoiador_ate is null then null else greatest(coalesce(apoiador_ate, now()), k.criado_em + interval '40 days') end where id = u;
  return json_build_object('ok', true, 'canal', k.canal, 'ate', (select apoiador_ate from public.profiles where id = u));
end $$;
create or replace function public.admin_codigo(canal_ text, codigo_ text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(codigo_, ''), '[^A-Za-z0-9]', '', 'g')); n text := case when canal_ = 'dc' then 'código do Discord' else 'código de assinante' end;
begin
  perform public.so_admin();
  update public.codigos_membro set ativo = false where canal = canal_ and ativo;
  if c = '' then insert into public.admin_log (admin, acao, detalhe) values (auth.uid(), 'desligou o ' || n, canal_); return; end if;
  if char_length(c) not between 5 and 20 then raise exception 'Código inválido: use de 5 a 20 letras e números'; end if;
  if exists (select 1 from public.codigos_membro where codigo = c) then raise exception 'Este código já foi usado. Invente outro (inválido)'; end if;
  insert into public.codigos_membro (codigo, canal) values (c, canal_);
  insert into public.admin_log (admin, acao, detalhe) values (auth.uid(), 'trocou o ' || n, canal_);
end $$;
-- o site só oferece o prêmio quando existe um código valendo
create or replace function public.premio_discord() returns boolean
language sql stable security definer set search_path = public as $$ select exists (select 1 from public.codigos_membro where canal = 'dc' and ativo) $$;
revoke execute on function public.premio_discord() from public;
grant execute on function public.premio_discord() to anon, authenticated;

-- 30. v52: contador de visitas. Só números por dia e por página, sem guardar quem visitou
create table if not exists public.visitas (
  dia date not null, pagina text not null check (char_length(pagina) <= 120), vistas int not null default 0, pessoas int not null default 0, primary key (dia, pagina));
create table if not exists public.visitas_origem (
  dia date not null, lang text not null check (lang in ('pt', 'en')), origem text not null, pessoas int not null default 0, primary key (dia, lang, origem));
alter table public.visitas enable row level security; alter table public.visitas_origem enable row level security;
revoke all on public.visitas, public.visitas_origem from anon, authenticated;
-- nova_ = primeira página que este navegador abre no dia (quem diz é o próprio navegador, sem mandar identificação)
create or replace function public.contar_visita(pagina_ text, nova_ boolean default false, origem_ text default 'direto') returns void
language plpgsql security definer set search_path = public as $$
declare p text := lower(coalesce(pagina_, '')); d date := (now() at time zone 'America/Sao_Paulo')::date; n int := case when nova_ then 1 else 0 end;
begin
  if char_length(p) > 120 or p !~ '^(pt|en)/[a-z0-9/_-]+$' then return; end if;
  -- teto de páginas diferentes por dia, para ninguém encher o banco com endereço inventado
  if not exists (select 1 from public.visitas where dia = d and pagina = p) and (select count(*) from public.visitas where dia = d) >= 700 then return; end if;
  insert into public.visitas (dia, pagina, vistas, pessoas) values (d, p, 1, n)
    on conflict (dia, pagina) do update set vistas = visitas.vistas + 1, pessoas = visitas.pessoas + excluded.pessoas;
  if nova_ then
    insert into public.visitas_origem (dia, lang, origem, pessoas)
      values (d, left(p, 2), case when origem_ in ('google', 'youtube', 'discord', 'instagram', 'x', 'reddit', 'whatsapp', 'facebook', 'tiktok', 'direto') then origem_ else 'outros' end, 1)
      on conflict (dia, lang, origem) do update set pessoas = visitas_origem.pessoas + 1;
  end if;
  if random() < .002 then delete from public.visitas where dia < d - 400; delete from public.visitas_origem where dia < d - 400; end if;
end $$;
revoke execute on function public.contar_visita(text, boolean, text) from public;
grant execute on function public.contar_visita(text, boolean, text) to anon, authenticated;
create or replace function public.admin_visitas(dias int default 14) returns json
language plpgsql stable security definer set search_path = public as $$
declare h date := (now() at time zone 'America/Sao_Paulo')::date; n int := least(greatest(coalesce(dias, 14), 1), 90);
begin
  perform public.so_admin();
  return json_build_object(
    'serie', (select json_agg(json_build_object('dia', d::date, 'vistas', coalesce(v.v, 0), 'pessoas', coalesce(v.p, 0)) order by d)
      from generate_series((h - n + 1)::timestamp, h::timestamp, interval '1 day') d
      left join (select dia, sum(vistas)::int v, sum(pessoas)::int p from public.visitas where dia > h - n group by dia) v on v.dia = d::date),
    'pt', (select coalesce(sum(pessoas), 0) from public.visitas_origem where dia > h - n and lang = 'pt'),
    'en', (select coalesce(sum(pessoas), 0) from public.visitas_origem where dia > h - n and lang = 'en'),
    'antes', (select coalesce(sum(pessoas), 0) from public.visitas where dia > h - 2 * n and dia <= h - n),
    'paginas', (select coalesce(json_agg(json_build_object('p', x.pagina, 'n', x.n) order by x.n desc, x.pagina), '[]'::json)
      from (select pagina, sum(vistas)::int n from public.visitas where dia > h - n group by pagina order by 2 desc, 1 limit 12) x),
    'origens', (select coalesce(json_agg(json_build_object('o', x.origem, 'n', x.n) order by x.n desc), '[]'::json)
      from (select origem, sum(pessoas)::int n from public.visitas_origem where dia > h - n group by origem) x));
end $$;
revoke execute on function public.admin_visitas(int) from public, anon;
grant execute on function public.admin_visitas(int) to authenticated;

-- PRO Dragon Hub v53: redes sociais no perfil (só o nome de usuário, em redes conhecidas)
create or replace function public.redes_ok(r jsonb) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(r) <> 'object' then false else
    not exists (select 1 from jsonb_each(r) e where e.key not in ('instagram', 'x', 'tiktok', 'youtube', 'twitch') or jsonb_typeof(e.value) <> 'string' or (e.value #>> '{}') !~ '^[A-Za-z0-9._-]{1,40}$') end
$$;
alter table public.profiles add column if not exists redes jsonb not null default '{}'::jsonb;
alter table public.profiles drop constraint if exists redes_validas;
alter table public.profiles add constraint redes_validas check (public.redes_ok(redes));
grant update (redes) on public.profiles to authenticated;

-- PRO Dragon Hub v54: nome padrão DragonPRO0027 (número da conta) e espera de 24 horas entre trocas de apelido
alter table public.profiles add column if not exists numero int;
alter table public.profiles add column if not exists apelido_em timestamptz;
with o as (select p.id, row_number() over (order by u.created_at, p.id) n from public.profiles p join auth.users u on u.id = p.id) update public.profiles p set numero = o.n from o where o.id = p.id and p.numero is null;
create unique index if not exists profiles_numero on public.profiles (numero);
create sequence if not exists public.conta_numero;
revoke all on sequence public.conta_numero from public, anon, authenticated;
select setval('public.conta_numero', greatest((select coalesce(max(numero), 0) from public.profiles), 1), exists (select 1 from public.profiles where numero is not null));
create or replace function public.nome_padrao(n int) returns text language sql immutable set search_path = '' as $$ select 'DragonPRO' || case when n < 10000 then lpad(n::text, 4, '0') else n::text end $$;
create or replace function public.conferir_apelido() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.apelido is null then return new; end if;
  if tg_op = 'UPDATE' then if new.apelido is not distinct from old.apelido then return new; end if; end if;
  new.apelido := regexp_replace(btrim(new.apelido), '\s+', ' ', 'g');
  if auth.uid() is null or coalesce(new.admin, false) then return new; end if;
  if tg_op = 'UPDATE' then if old.apelido_em is not null and old.apelido_em > now() - interval '24 hours' then raise exception 'apelido_espera %', ceil(extract(epoch from old.apelido_em + interval '24 hours' - now()) / 60)::int; end if; end if;
  if public.apelido_reservado(new.apelido) then raise exception 'apelido_reservado'; end if;
  if public.texto_ruim(new.apelido) then raise exception 'texto_proibido'; end if;
  if new.apelido !~ '^[[:alnum:]][[:alnum:] ._-]*$' then raise exception 'apelido_simbolo'; end if;
  if new.apelido ~* '^dragon[ ._-]*pro[ ._-]*[0-9]+$' and new.apelido is distinct from public.nome_padrao(new.numero) then raise exception 'apelido_reservado'; end if;
  if exists (select 1 from public.profiles p where p.id <> new.id and public.nome_limpo(p.apelido) = public.nome_limpo(new.apelido)) then raise exception 'Apelido em uso' using errcode = '23505'; end if;
  if tg_op = 'UPDATE' then new.apelido_em := now(); end if;
  return new;
end $$;
create or replace function public.novo_usuario() returns trigger language plpgsql security definer set search_path = public as $$
declare ap text := nullif(regexp_replace(btrim(coalesce(new.raw_user_meta_data->>'apelido', '')), '\s+', ' ', 'g'), ''); n int := nextval('public.conta_numero');
begin
  if ap is null or char_length(ap) not between 3 and 24 or ap !~ '^[[:alnum:]][[:alnum:] ._-]*$' or public.apelido_reservado(ap) or public.texto_ruim(ap) or ap ~* '^dragon[ ._-]*pro[ ._-]*[0-9]+$' or exists (select 1 from public.profiles where public.nome_limpo(apelido) = public.nome_limpo(ap)) then ap := public.nome_padrao(n); end if;
  insert into public.profiles (id, apelido, numero) values (new.id, ap, n) on conflict (id) do nothing;
  return new;
end $$;
update public.profiles set apelido = public.nome_padrao(numero) where apelido ~ '^fa_[0-9a-f]{8}$' and numero is not null;
notify pgrst, 'reload schema';
select (select count(*) from public.profiles) as contas, (select max(numero) from public.profiles) as ultimo_numero, public.nome_padrao(27) as exemplo, (select count(*) from public.profiles where apelido ~ '^fa_') as antigos;

-- PRO Dragon Hub: pontos da luta ao vivo. Pode rodar mais de uma vez.
-- Os dois lutadores contam o resultado; o banco só fecha a luta quando as duas respostas batem.
create table if not exists public.lutas_vivo (
  id bigserial primary key, sala text not null, a uuid not null references public.profiles(id) on delete cascade, b uuid not null references public.profiles(id) on delete cascade,
  va smallint, vb smallint, vencedor uuid references public.profiles(id) on delete set null, pontos int not null default 0, criado_em timestamptz not null default now(), fim_em timestamptz,
  check (a < b), unique (sala, a, b));
create index if not exists lutas_vivo_fim on public.lutas_vivo (fim_em desc);
create index if not exists lutas_vivo_venc on public.lutas_vivo (vencedor, fim_em desc);
alter table public.lutas_vivo enable row level security;
revoke all on public.lutas_vivo from anon, authenticated;

create or replace function public.luta_vivo(sala_ text, rival_ uuid, v_ int) returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); x uuid; y uuid; l public.lutas_vivo; g uuid; pts int := 0; hoje timestamptz := public.inicio_dia(public.hoje_br()); dobro int;
begin
  if u is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if rival_ is null or rival_ = u or v_ is null or v_ not in (-1, 0, 1) or sala_ !~ '^[a-z0-9]{6,24}(-[0-9]{1,3})?$' then raise exception 'Luta inválida'; end if;
  if public.bloqueado(u) or public.bloqueado(rival_) or not exists (select 1 from public.profiles where id = rival_) then return json_build_object('fechou', true, 'pontos', 0); end if;
  x := least(u, rival_); y := greatest(u, rival_);
  if (select count(*) from public.lutas_vivo where (a = u or b = u) and criado_em > now() - interval '1 day') >= 200 then return json_build_object('fechou', true, 'pontos', 0); end if;
  insert into public.lutas_vivo (sala, a, b) values (sala_, x, y) on conflict (sala, a, b) do nothing;
  select * into l from public.lutas_vivo where sala = sala_ and a = x and b = y for update;
  if l.fim_em is null then
    if u = l.a and l.va is null then l.va := v_; elsif u = l.b and l.vb is null then l.vb := v_; end if;
    if l.va is not null and l.vb is not null then
      g := case when l.va = 1 and l.vb = -1 then l.a when l.vb = 1 and l.va = -1 then l.b end;
      -- a mesma dupla vale ponto no máximo duas vezes por dia, e cada pessoa cinco
      if g is not null and (select count(*) from public.lutas_vivo where a = x and b = y and pontos > 0 and fim_em >= hoje) < 2 then
        dobro := case when extract(hour from now() at time zone 'America/Sao_Paulo') = 20 then 2 else 1 end;
        pts := public.pagar_duelo(g, 'duelo_vivo', 15 * dobro, 5);
      end if;
      l.vencedor := g; l.pontos := pts; l.fim_em := now();
    end if;
    update public.lutas_vivo set va = l.va, vb = l.vb, vencedor = l.vencedor, pontos = l.pontos, fim_em = l.fim_em where id = l.id;
  end if;
  return json_build_object('fechou', l.fim_em is not null, 'pontos', case when l.vencedor = u then l.pontos else 0 end);
end $$;

create or replace function public.painel_vivo() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('ok', true, 'semana', (select json_agg(json_build_object('quem', public.lutador(t.v), 'vitorias', t.n) order by t.n desc) from (
    select vencedor v, count(*) n from public.lutas_vivo where pontos > 0 and fim_em >= public.inicio_dia(date_trunc('week', public.hoje_br())::date) and vencedor is not null and not public.banido(vencedor) group by vencedor order by 2 desc limit 5) t)) $$;

revoke execute on function public.luta_vivo(text, uuid, int) from public, anon;
grant execute on function public.luta_vivo(text, uuid, int) to authenticated;
grant execute on function public.painel_vivo() to anon, authenticated;
notify pgrst, 'reload schema';
select public.painel_vivo() as painel_ao_vivo;

-- PRO Dragon Hub v57: conquistas em níveis e Passe do Guerreiro. Pode rodar mais de uma vez.
alter table public.profiles add column if not exists passe int not null default 0;
create table if not exists public.conquistas (usuario uuid not null references public.profiles(id) on delete cascade, serie text not null, nivel int not null check (nivel between 1 and 999), em timestamptz not null default now(), primary key (usuario, serie, nivel));
alter table public.conquistas enable row level security;
revoke all on public.conquistas from anon, authenticated;
create or replace function public.conquista_meta(serie_ text, nivel_ int) returns int language plpgsql immutable set search_path = '' as $$
declare m int[]; passo int; k int;
begin
  case serie_
    when 'comentarios' then m := array[1,5,10,25,50,100,200,350,600,1000]; passo := 500;
    when 'teorias' then m := array[1,3,5,10,20,35,50,75,100,150]; passo := 50;
    when 'curtidas' then m := array[1,10,25,50,100,250,500,1000,2000,4000]; passo := 2000;
    when 'topicos' then m := array[1,3,5,10,20,35,50,75,100,150]; passo := 50;
    when 'licoes' then m := array[1,3,7,15,30,60,100,180,270,365]; passo := 90;
    when 'perfeitas' then m := array[1,3,5,8,12,16,20,30,40,60]; passo := 20;
    when 'sequencia' then m := array[2,3,7,14,21,30,50,75,100,150]; passo := 50;
    when 'duelos' then m := array[1,3,5,10,20,35,50,75,100,150]; passo := 50;
    when 'relogio' then m := array[3,5,8,10,12,15,18,21,25,30]; passo := null;
    when 'esferas' then m := array[1,3,7,14,21,35,49,70,105,140]; passo := 35;
    when 'palpites' then m := array[1,2,3,5,8,12,18,25,35,50]; passo := 15;
    when 'amigos' then m := array[1,3,5,8,12,16,20,30,40,50]; passo := null;
    when 'convites' then m := array[1,2,3,5,8,12,16,20,30,50]; passo := 20;
    when 'poder' then m := array[500,2000,6000,12000,25000,40000,60000,90000,130000,200000]; passo := 100000;
    else return null;
  end case;
  k := cardinality(m);
  if nivel_ < 1 then return 0; end if;
  if nivel_ <= k then return m[nivel_]; end if;
  if passo is null then return null; end if;
  return m[k] + passo * (nivel_ - k);
end $$;
create or replace function public.conquista_nivel(serie_ text, n bigint) returns int language plpgsql immutable set search_path = public as $$
declare i int := 0; m int;
begin loop m := public.conquista_meta(serie_, i + 1); exit when m is null or m > n or i >= 200; i := i + 1; end loop; return i; end $$;
create or replace function public.conquista_pontos(nivel_ int) returns int language sql immutable set search_path = '' as $$ select (array[10,15,20,25,30,40,50,75,100,150])[least(greatest(nivel_, 1), 10)] $$;
create or replace function public.passe_degraus() returns table (degrau int, estrelas int, pontos int, peca text) language sql immutable set search_path = '' as $$
  values (1,2,50,null::text),(2,4,0,'acessorio:a26'),(3,6,75,null),(4,8,75,null),(5,10,100,null),(6,13,0,'acessorio:a6'),(7,16,100,null),(8,19,100,null),(9,22,0,'roupa:t16'),(10,25,150,null),
    (11,29,125,null),(12,33,0,'acessorio:a11'),(13,37,150,null),(14,41,150,null),(15,45,200,null),(16,50,0,'fundo:f3'),(17,55,175,null),(18,60,0,'acessorio:a7'),(19,65,200,null),(20,70,300,null),
    (21,76,225,null),(22,82,0,'roupa:t12'),(23,88,250,null),(24,94,250,null),(25,100,400,null),(26,106,0,'acessorio:a4'),(27,112,300,null),(28,118,350,null),(29,124,400,null),(30,130,1000,null) $$;
create or replace function public.contar_conquistas(u uuid) returns table (serie text, n bigint) language sql stable security definer set search_path = public as $$
  select 'comentarios', coalesce(sum(least(c, 20)), 0)::bigint from (select count(*) c from public.posts where autor = u and tipo = 'comentario' and not oculto group by (criado_em at time zone 'America/Sao_Paulo')::date) x
  union all select 'teorias', count(*) from public.posts where autor = u and tipo = 'teoria' and not oculto
  union all select 'curtidas', count(*) from public.votos v join public.posts p on p.id = v.post where p.autor = u and v.valor = 1 and v.usuario <> u and not p.oculto
  union all select 'topicos', count(*) from public.posts where autor = u and tipo = 'topico' and not oculto
  union all select 'licoes', count(*) from public.arena where usuario = u and jogo = 'licao'
  union all select 'perfeitas', count(*) from public.quiz_materia where usuario = u and acertos = 10
  union all select 'sequencia', coalesce(max(ofensiva_max), 0)::bigint from public.profiles where id = u
  union all select 'duelos', coalesce(sum(least(c, 5)), 0)::bigint from (select dia, sum(q) c from (select dia, count(*) q from public.duelos where fim_em is not null and ((autor = u and vitoria = 1) or (rival = u and vitoria = -1 and modo = 'desafio')) group by dia
      union all select (fim_em at time zone 'America/Sao_Paulo')::date, count(*) from public.lutas_vivo where vencedor = u and fim_em is not null group by 1) k group by dia) x
  union all select 'relogio', coalesce(max(acertos), 0)::bigint from public.partidas_quiz where usuario = u and modo = 'relogio' and fim is not null
  union all select 'esferas', count(*) from public.arena where usuario = u and jogo = 'esfera'
  union all select 'palpites', count(*) from public.palpites p join public.bolao b on b.id = p.rodada where p.usuario = u and b.resposta = p.opcao
  union all select 'amigos', count(*) from public.amizades where aceito_em is not null and (a = u or b = u)
  union all select 'convites', count(*) from public.convites where quem = u and pago_em is not null
  union all select 'poder', coalesce(max(pontos), 0)::bigint from public.profiles where id = u $$;
create or replace function public.passe_de(u uuid) returns json language plpgsql stable security definer set search_path = public as $$
declare eu boolean := coalesce(auth.uid() = u, false); s json; e int; d int;
begin
  select coalesce(count(*), 0) into e from public.conquistas where usuario = u;
  select passe into d from public.profiles where id = u; if d is null then return null; end if;
  select json_agg(json_build_object('k', x.serie, 'v', case when eu then x.n end, 'n', x.nv, 'pagos', case when eu then x.pg end, 'antes', case when eu then public.conquista_meta(x.serie, x.nv) end, 'meta', case when eu then public.conquista_meta(x.serie, x.nv + 1) end, 'ganha', case when eu then public.conquista_pontos(x.nv + 1) end)) into s
    from (select c.serie, c.n, greatest(public.conquista_nivel(c.serie, c.n), coalesce((select max(q.nivel) from public.conquistas q where q.usuario = u and q.serie = c.serie), 0)) nv, (select count(*) from public.conquistas q where q.usuario = u and q.serie = c.serie) pg from public.contar_conquistas(u) c) x;
  return json_build_object('series', s, 'estrelas', e, 'degrau', d);
end $$;
create or replace function public.resgatar_passe() returns json language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); r record; g record; i int; k int; soma int := 0; novas json[] := '{}'; degs json[] := '{}'; e int; dg int; pc text;
begin
  if u is null or public.bloqueado(u) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
  select passe into dg from public.profiles where id = u for update;
  for r in select c.serie, public.conquista_nivel(c.serie, c.n) nv from public.contar_conquistas(u) c loop
    for i in 1..r.nv loop
      insert into public.conquistas (usuario, serie, nivel) values (u, r.serie, i) on conflict do nothing;
      get diagnostics k = row_count;
      if k = 1 then soma := soma + public.conquista_pontos(i); novas := novas || json_build_object('k', r.serie, 'n', i, 'p', public.conquista_pontos(i)); end if;
    end loop;
  end loop;
  if soma > 0 then perform public.dar_pontos(u, 'conquista', soma, 200); end if;
  select count(*) into e from public.conquistas where usuario = u;
  for g in select * from public.passe_degraus() q where q.degrau > dg and q.estrelas <= e order by q.degrau loop
    pc := null;
    if g.peca is not null and not exists (select 1 from public.profiles where id = u and g.peca = any(itens)) then update public.profiles set itens = array_append(itens, g.peca) where id = u; pc := g.peca; end if;
    k := case when g.peca is not null and pc is null then 100 else g.pontos end;
    if k > 0 then perform public.dar_pontos(u, 'passe', k, 200); soma := soma + k; end if;
    update public.profiles set passe = g.degrau where id = u;
    degs := degs || json_build_object('d', g.degrau, 'p', k, 'peca', pc);
  end loop;
  return json_build_object('pontos', soma, 'novas', array_to_json(novas), 'degraus', array_to_json(degs), 'estrelas', e);
end $$;
revoke execute on function public.contar_conquistas(uuid) from public, anon, authenticated;
revoke execute on function public.resgatar_passe() from public, anon;
grant execute on function public.resgatar_passe() to authenticated;
revoke execute on function public.passe_de(uuid) from public;
grant execute on function public.passe_de(uuid) to anon, authenticated;
-- quem já usa uma destas peças continua com ela; daqui para a frente elas só saem no passe
update public.profiles p set itens = p.itens || (select array_agg(d.peca) from public.passe_degraus() d where d.peca is not null and not (d.peca = any(p.itens)) and p.avatar_cfg ->> split_part(d.peca, ':', 1) = split_part(d.peca, ':', 2)) where p.avatar_cfg is not null and exists (select 1 from public.passe_degraus() d where d.peca is not null and not (d.peca = any(p.itens)) and p.avatar_cfg ->> split_part(d.peca, ':', 1) = split_part(d.peca, ':', 2)) and not exists (select 1 from public.avatar_itens where req = 'p');
insert into public.avatar_itens (id, req) select peca, 'p' from public.passe_degraus() where peca is not null on conflict (id) do update set req = 'p';
create or replace function public.conferir_avatar() returns trigger language plpgsql security definer set search_path = public as $$
declare falta int; lugar int;
begin
  if new.avatar_cfg is null or coalesce(new.admin, false) then return new; end if;
  if tg_op = 'UPDATE' then if new.avatar_cfg is not distinct from old.avatar_cfg then return new; end if; end if;
  if coalesce(new.avatar_cfg->>'v', '') <> '6' then raise exception 'Avatar em formato antigo'; end if;
  select t.pos into lugar from public.top_geral() t where t.id = new.id;
  select count(*) into falta
    from jsonb_each_text(new.avatar_cfg) x
    join public.avatar_itens i on i.id in (x.key || ':' || x.value, coalesce(new.avatar_cfg->>'sexo', 'M') || ':' || x.key || ':' || x.value)
   where i.req = 'adm'
      or (i.req = 'a' and not coalesce(new.apoiador, false))
      or (i.req in ('c', 'e', 'd', 'p') and not (i.id = any(coalesce(new.itens, '{}'))))
      or (i.req in ('t1', 't2', 't3') and coalesce(lugar, 99) > substr(i.req, 2)::int);
  if falta > 0 then raise exception 'Peça do avatar ainda bloqueada para este perfil'; end if;
  return new;
end $$;
-- 34. v58: quando algo quebra no navegador de alguém, o painel mostra o que foi e em qual página. Sem guardar quem era
create table if not exists public.erros (
  dia date not null, chave text not null check (char_length(chave) = 32), pagina text not null check (char_length(pagina) <= 120),
  msg text not null check (char_length(msg) <= 200), onde text not null default '' check (char_length(onde) <= 80), nav text not null default 'outro',
  vezes int not null default 1, ultima timestamptz not null default now(), primary key (dia, chave));
alter table public.erros enable row level security;
revoke all on public.erros from anon, authenticated;

create or replace function public.contar_erro(pagina_ text, msg_ text, onde_ text default '', nav_ text default 'outro') returns void
language plpgsql security definer set search_path = public as $$
declare p text := lower(coalesce(pagina_, '')); d date := (now() at time zone 'America/Sao_Paulo')::date; m text; o text; k text;
begin
  if char_length(p) > 120 or p !~ '^(pt|en)/[a-z0-9/_-]+$' then return; end if;
  m := btrim(left(regexp_replace(coalesce(msg_, ''), '[[:cntrl:]]+', ' ', 'g'), 200));
  if char_length(m) < 3 then return; end if;
  -- e-mail, código comprido e parâmetro de link nunca entram no registro
  m := left(regexp_replace(regexp_replace(regexp_replace(m, '[^ ]+@[^ ]+', '[e-mail]', 'g'), '[?#][^ ]*', '', 'g'), '[A-Za-z0-9_.-]{40,}', '[...]', 'g'), 200);
  o := left(regexp_replace(coalesce(onde_, ''), '[^A-Za-z0-9_.:/-]', '', 'g'), 80);
  k := md5(m || '|' || o);
  update public.erros set vezes = least(vezes + 1, 100000), ultima = now() where dia = d and chave = k;
  if found then return; end if;
  -- teto de erros diferentes por dia, para ninguém encher o banco
  if (select count(*) from public.erros where dia = d) >= 200 then return; end if;
  insert into public.erros (dia, chave, pagina, msg, onde, nav)
    values (d, k, p, m, o, case when nav_ in ('chrome', 'safari', 'firefox', 'edge', 'opera', 'samsung') then nav_ else 'outro' end)
    on conflict (dia, chave) do update set vezes = least(erros.vezes + 1, 100000), ultima = now();
  if random() < .05 then delete from public.erros where dia < d - 60; end if;
end $$;
revoke execute on function public.contar_erro(text, text, text, text) from public;
grant execute on function public.contar_erro(text, text, text, text) to anon, authenticated;

create or replace function public.admin_erros(dias int default 14) returns json
language plpgsql stable security definer set search_path = public as $$
declare h date := (now() at time zone 'America/Sao_Paulo')::date; n int := least(greatest(coalesce(dias, 14), 1), 60);
begin
  perform public.so_admin();
  return (select coalesce(json_agg(json_build_object('k', x.chave, 'p', x.pagina, 'm', x.msg, 'o', x.onde, 'nav', x.nav, 'n', x.n, 'u', x.u) order by x.u desc), '[]'::json)
    from (select chave, (array_agg(pagina order by ultima desc))[1] pagina, max(msg) msg, max(onde) onde, (array_agg(nav order by ultima desc))[1] nav, sum(vezes)::int n, max(ultima) u
      from public.erros where dia > h - n group by chave order by max(ultima) desc limit 60) x);
end $$;
revoke execute on function public.admin_erros(int) from public, anon;
grant execute on function public.admin_erros(int) to authenticated;

create or replace function public.admin_erro_resolvido(chave_ text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.so_admin();
  delete from public.erros where chave = chave_;
end $$;
revoke execute on function public.admin_erro_resolvido(text) from public, anon;
grant execute on function public.admin_erro_resolvido(text) to authenticated;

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
select (select count(*) from public.avatar_itens where req = 'p') as pecas_do_passe, (select count(*) from public.passe_degraus()) as degraus, public.conquista_meta('comentarios', 12) as exemplo, (select count(*) from public.profiles where passe = 0) as contas;
