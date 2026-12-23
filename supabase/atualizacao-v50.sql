-- PRO Dragon Hub v50: proteção da Comunidade, pontos por mérito e apelidos da equipe. Rode antes a atualizacao-v49.sql.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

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
