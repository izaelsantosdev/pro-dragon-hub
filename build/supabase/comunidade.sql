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

-- 14. Apoio ao canal no YouTube: inscrição, like e comentário (marcados pelo próprio fã)
create table if not exists public.acoes_yt (
  usuario uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  tipo text not null check (tipo in ('inscricao', 'like', 'comentario')),
  alvo text not null check (char_length(alvo) between 3 and 40),
  criado_em timestamptz not null default now(),
  primary key (usuario, tipo, alvo)
);
alter table public.acoes_yt enable row level security;
drop policy if exists "ver minhas acoes" on public.acoes_yt;
create policy "ver minhas acoes" on public.acoes_yt for select using (usuario = auth.uid());
drop policy if exists "marcar minha acao" on public.acoes_yt;
create policy "marcar minha acao" on public.acoes_yt for insert to authenticated with check (usuario = auth.uid());

create or replace function public.pontos_acao_yt() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.tipo = 'inscricao' then perform public.dar_pontos(new.usuario, 'inscricao', 50, 2);
  elsif new.tipo = 'like' then perform public.dar_pontos(new.usuario, 'like_yt', 5, 10);
  else perform public.dar_pontos(new.usuario, 'comentario_yt', 5, 5); end if;
  return new;
end $$;
drop trigger if exists ao_apoiar_canal on public.acoes_yt;
create trigger ao_apoiar_canal after insert on public.acoes_yt for each row execute function public.pontos_acao_yt();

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

-- peças exclusivas do avatar: apoiador, nível, Top 1/2/3 ou admin; ninguém marca a si mesmo como admin ou apoiador
create or replace function public.conferir_avatar() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  falta int; minimos int[] := array[0, 500, 2000, 6000, 12000, 25000]; pos int;
begin
  if new.avatar_cfg is null or coalesce(new.admin, false) then return new; end if;
  if coalesce((new.avatar_cfg->>'v')::int, 1) <> 3 then return new; end if;
  select 1 + count(*) into pos from public.profiles p where p.pontos > coalesce(new.pontos, 0);
  select count(*) into falta
    from jsonb_each_text(new.avatar_cfg) x
    join public.avatar_itens i on i.id = x.key || ':' || x.value
   where i.req = 'adm'
      or (i.req = 'a' and not coalesce(new.apoiador, false))
      or (i.req like 't%' and (coalesce(new.pontos, 0) <= 0 or pos > substr(i.req, 2)::int))
      or (i.req ~ '^[0-9]$' and coalesce(new.pontos, 0) < minimos[i.req::int + 1]);
  if falta > 0 then raise exception 'Peça do avatar ainda bloqueada para este perfil'; end if;
  return new;
end $$;
drop trigger if exists ao_salvar_avatar on public.profiles;
create trigger ao_salvar_avatar before insert or update of avatar_cfg on public.profiles for each row execute function public.conferir_avatar();

-- 16. v21: avatar montado com as peças em imagem. Cada peça bloqueada diz o que precisa: 'a' = apoiador, número = nível mínimo
create table if not exists public.avatar_itens (id text primary key, req text not null);
alter table public.avatar_itens enable row level security;
drop policy if exists "avatar_itens leitura" on public.avatar_itens;
create policy "avatar_itens leitura" on public.avatar_itens for select using (true);
delete from public.avatar_itens;
insert into public.avatar_itens (id, req) values
('pele:x_verde', 'a'),
('pele:x_lilas', 'a'),
('pele:x_azul', '3'),
('pele:x_ouro', 't1'),
('cabelo:principe', '1'),
('cabelo:longo_rebelde', '2'),
('cabelo:chamas', 'a'),
('cabelo:besta', '3'),
('cabelo:juba', '4'),
('corCabelo:x_ki_dourado', '2'),
('corCabelo:x_ki_azul', '4'),
('corCabelo:x_ki_prata', '5'),
('corCabelo:x_ki_rosa', 't3'),
('corCabelo:x_arcoiris', 'a'),
('corOlhos:x_ki', '3'),
('corOlhos:x_dourado', '2'),
('corOlhos:x_vermelho', 't2'),
('corOlhos:x_prata', '5'),
('rosto:x_selo', '4'),
('barba:mestre', '3'),
('barba:barba_lorde', '2'),
('oculos:visor', '1'),
('cabeca:x_coroa_admin', 'adm'),
('cabeca:x_aureola', '3'),
('cabeca:x_tiara', 'a'),
('cabeca:x_coroa', 't1'),
('roupa:manto', '1'),
('roupa:armadura', '2'),
('roupa:x_traje_guerreira', '3'),
('roupa:x_vestido_estelar', 'a'),
('roupa:jaqueta_futuro', '1'),
('roupa:patrulha', '2'),
('roupa:armadura_classica', '3'),
('roupa:x_lendario', '5'),
('roupa:x_armadura_real', 'a'),
('roupa:x_capa_mestre', 'a'),
('roupa:x_tunica_celestial', 'a'),
('roupa:x_manto_divino', 't2'),
('roupa:x_traje_destruicao', 't1'),
('roupa:x_armadura_admin', 'adm'),
('corRoupa:x_ouro', 'a'),
('corRoupa:x_prata', '4'),
('corRoupa2:x_ouro', 'a'),
('corRoupa2:x_prata', '4'),
('calca:armadura', '2'),
('corCalca:x_ouro', 'a'),
('corCalca:x_prata', '4'),
('calcado:botas_armadura', '2'),
('calcado:x_botas_douradas', 'a'),
('calcado:x_botas_admin', 'adm'),
('brinco:x_esfera', 'a'),
('brinco:x_fusao', 'a'),
('colar:x_colar_divino', 't3'),
('pulso:x_braceletes', '4'),
('corAcessorio:x_ouro', 'a'),
('corAcessorio:x_prata', '4'),
('costas:rabo', '1'),
('costas:x_asas', 'a'),
('costas:x_capa_real', 't1'),
('aura:dourada', '2'),
('aura:azul', '1'),
('aura:vermelha', '1'),
('aura:roxa', '3'),
('aura:verde', '1'),
('aura:x_raios', '4'),
('aura:x_prata', '5'),
('aura:x_rosa', 't2'),
('aura:x_arcoiris', 'a'),
('aura:x_admin', 'adm'),
('fundo:templo', '1'),
('fundo:planeta', '2'),
('fundo:espaco', '3'),
('fundo:x_torneio', 't3'),
('fundo:x_divino', 'a'),
('pet:esfera', '1'),
('pet:nuvem', 'a'),
('pet:dragao', 'a'),
('pet:robo', 'a'),
('pet:gato', 'a'),
('pet:x_dragao_dourado', 't1'),
('moldura:x_apoiador', 'a'),
('moldura:x_top3', 't3'),
('moldura:x_top2', 't2'),
('moldura:x_top1', 't1'),
('moldura:x_ouro', '5'),
('moldura:x_admin', 'adm');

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
