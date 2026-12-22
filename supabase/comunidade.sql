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
