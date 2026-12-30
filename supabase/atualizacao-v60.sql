-- PRO Dragon Hub v60: bloquear e denunciar uma pessoa no site inteiro. Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- 43. v60: bloquear e denunciar uma pessoa no site inteiro
create table if not exists public.bloqueios (usuario uuid not null references public.profiles(id) on delete cascade, alvo uuid not null references public.profiles(id) on delete cascade, em timestamptz not null default now(), primary key (usuario, alvo), check (usuario <> alvo));
create index if not exists bloqueios_alvo on public.bloqueios (alvo);
create table if not exists public.denuncias_perfil (alvo uuid not null references public.profiles(id) on delete cascade, usuario uuid not null references public.profiles(id) on delete cascade, motivo text not null check (motivo in ('nome', 'avatar', 'assedio', 'preconceito', 'golpe', 'outro')), detalhe text check (char_length(detalhe) <= 300), em timestamptz not null default now(), vista boolean not null default false, primary key (alvo, usuario));
alter table public.bloqueios enable row level security; alter table public.denuncias_perfil enable row level security;
revoke all on public.bloqueios, public.denuncias_perfil from anon, authenticated;
-- eu bloqueei essa pessoa? / existe bloqueio entre os dois, de qualquer lado?
create or replace function public.bloqueei(u uuid) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.bloqueios where usuario = auth.uid() and alvo = u) $$;
create or replace function public.sem_contato(x uuid, y uuid) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.bloqueios where (usuario = x and alvo = y) or (usuario = y and alvo = x)) $$;
create or replace function public.bloquear(u uuid, valor boolean default true) returns boolean language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if not coalesce(valor, false) then delete from public.bloqueios where usuario = eu and alvo = u; return false; end if;
  if u is null or u = eu or not exists (select 1 from public.profiles where id = u) then raise exception 'Conta inválida'; end if;
  if not public.passa_ritmo(eu::text, 'bloquear', 20, 200) then raise exception 'muito_rapido'; end if;
  if (select count(*) from public.bloqueios where usuario = eu) >= 1000 then raise exception 'Já são 1000 bloqueios, o limite'; end if;
  insert into public.bloqueios (usuario, alvo) values (eu, u) on conflict do nothing;
  delete from public.amizades where (a = eu and b = u) or (a = u and b = eu);
  update public.duelos set recusado = true where modo = 'desafio' and fim_em is null and ((autor = eu and rival = u) or (autor = u and rival = eu));
  update public.desafios_quiz set recusado = true where fim_em is null and ((autor = eu and rival = u) or (autor = u and rival = eu));
  return true;
end $$;
-- a lista de quem eu bloqueei, e com quem a fila ao vivo não me junta (sem dizer de que lado veio o bloqueio)
create or replace function public.meus_bloqueios() returns json language sql stable security definer set search_path = public as $$
  select json_build_object('gente', coalesce((select json_agg(json_build_object('em', b.em, 'quem', public.lutador(b.alvo)) order by b.em desc) from (select * from public.bloqueios where usuario = auth.uid() order by em desc limit 1000) b), '[]'::json),
    'fila', coalesce((select json_agg(distinct case when usuario = auth.uid() then alvo else usuario end) from public.bloqueios where usuario = auth.uid() or alvo = auth.uid()), '[]'::json)) $$;
create or replace function public.denunciar_perfil(u uuid, motivo_ text, detalhe_ text default null) returns boolean language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid();
begin
  if eu is null or public.bloqueado(eu) then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if u is null or u = eu or not exists (select 1 from public.profiles where id = u) then raise exception 'Conta inválida'; end if;
  if not public.passa_ritmo(eu::text, 'denuncia-perfil', 5, 20) then raise exception 'muito_rapido'; end if;
  insert into public.denuncias_perfil (alvo, usuario, motivo, detalhe) values (u, eu, motivo_, nullif(left(btrim(regexp_replace(coalesce(detalhe_, ''), '[[:cntrl:]]', ' ', 'g')), 300), ''))
    on conflict (alvo, usuario) do update set motivo = excluded.motivo, detalhe = excluded.detalhe, em = now(), vista = false;
  return true;
end $$;
create or replace function public.admin_perfis() returns json language plpgsql stable security definer set search_path = public as $$
begin
  perform public.so_admin();
  return coalesce((select json_agg(json_build_object('quem', public.lutador(d.alvo), 'bio', p.bio, 'n', d.n, 'em', d.em, 'motivos', d.m, 'detalhes', d.t, 'bloqueios', (select count(*) from public.bloqueios b where b.alvo = d.alvo)) order by d.n desc, d.em desc)
    from (select alvo, count(*) n, max(em) em, array_agg(distinct motivo) m, (array_agg(detalhe order by em desc) filter (where detalhe is not null))[1:5] t from public.denuncias_perfil where not vista group by alvo limit 100) d join public.profiles p on p.id = d.alvo), '[]'::json);
end $$;
create or replace function public.admin_perfil_visto(u uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.so_admin(); update public.denuncias_perfil set vista = true where alvo = u;
  insert into public.admin_log (admin, acao, alvo) values (auth.uid(), 'conferiu perfil denunciado', u);
end $$;

-- quem está bloqueado não responde, não pede amizade, não desafia e não menciona, mesmo chamando o banco por fora do site
create or replace function public.barrar_contato() returns trigger language plpgsql security definer set search_path = public as $$
declare d uuid;
begin
  if tg_table_name = 'posts' then if new.resposta_a is null then return new; end if; select autor into d from public.posts where id = new.resposta_a; if d <> new.autor and public.sem_contato(d, new.autor) then raise exception 'sem_contato' using errcode = '42501'; end if;
  elsif tg_table_name = 'amizades' then if public.sem_contato(new.a, new.b) then raise exception 'sem_contato' using errcode = '42501'; end if;
  elsif new.rival is not null and public.sem_contato(new.autor, new.rival) then raise exception 'sem_contato' using errcode = '42501'; end if;
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['posts', 'amizades', 'duelos', 'desafios_quiz'] loop
    execute format('drop trigger if exists ac_contato on public.%I', t); execute format('create trigger ac_contato before insert on public.%I for each row execute function public.barrar_contato()', t);
  end loop;
end $$;
drop policy if exists "ver posts visiveis" on public.posts;
create policy "ver posts visiveis" on public.posts for select using ((not oculto or autor = auth.uid()) and not public.bloqueei(autor));

create or replace function public.avisos() returns table (tipo text, post bigint, pagina text, raiz bigint, apelido text, texto text, n bigint, quando timestamptz, novo boolean)
language sql stable security definer set search_path = public as $$
  with eu as (select id, avisos_vistos from public.profiles where id = auth.uid())
  select * from (
    select 'resposta'::text, r.id, r.pagina, coalesce(r.resposta_a, r.id), p.apelido, left(r.texto, 120), 1::bigint, r.criado_em, r.criado_em > eu.avisos_vistos
      from eu join public.posts m on m.autor = eu.id join public.posts r on r.resposta_a = m.id and r.autor <> eu.id and not r.oculto and not public.bloqueei(r.autor) join public.profiles p on p.id = r.autor
     where r.criado_em > now() - interval '30 days'
    union all
    select 'mencao', r.id, r.pagina, coalesce(r.resposta_a, r.id), p.apelido, left(r.texto, 120), 1::bigint, r.criado_em, r.criado_em > eu.avisos_vistos
      from eu join public.mencoes c on c.usuario = eu.id join public.posts r on r.id = c.post and not r.oculto and not public.bloqueei(r.autor) join public.profiles p on p.id = r.autor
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
create or replace function public.feed_comunidade(idioma text, sala text default null, ordem text default 'alta', lim int default 60)
returns table(id bigint, pagina text, titulo text, texto text, spoiler boolean, criado_em timestamptz, autor uuid, apelido text, avatar_cfg jsonb, pontos int, apoiador boolean, admin boolean, score int, respostas int)
language sql stable security definer set search_path = public as $$
  select * from (
    select p.id, p.pagina, p.titulo, left(p.texto, 600), p.spoiler, p.criado_em, p.autor, pr.apelido, pr.avatar_cfg, pr.pontos, pr.apoiador, pr.admin,
      coalesce((select sum(v.valor) from public.votos v where v.post = p.id), 0)::int as score,
      (select count(*) from public.posts r where r.resposta_a = p.id and not r.oculto)::int as respostas
    from public.posts p join public.profiles pr on pr.id = p.autor
    where p.tipo = 'topico' and not p.oculto and not public.bloqueei(p.autor) and p.lang = idioma and (sala is null or p.pagina = 'comunidade/' || sala)
  ) t
  order by case when ordem = 'novos' then extract(epoch from t.criado_em)
                when ordem = 'top' then t.score * 1e12 + extract(epoch from t.criado_em)
                else (t.score + t.respostas * 0.5 + 1) / power(greatest(0, extract(epoch from (now() - t.criado_em))) / 3600 + 2, 1.5) end desc
  limit least(lim, 100);
$$;
create or replace function public.achar_mencoes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.mencoes (post, usuario)
    select new.id, p.id from (select distinct lower(m[1]) as a from regexp_matches(new.texto, '@([[:alnum:]_.\-]{3,24})', 'g') m limit 5) x
    join public.profiles p on lower(replace(p.apelido, ' ', '_')) in (x.a, rtrim(x.a, '.-')) and p.id <> new.autor and not public.sem_contato(p.id, new.autor) limit 5 on conflict do nothing;
  return new;
end $$;
create or replace function public.sala_ler(s text, depois bigint default 0) returns json language sql stable security definer set search_path = public as $$
  select case when public.na_sala(s) then coalesce((select json_agg(json_build_object('id', c.id, 'u', c.usuario, 'n', p.apelido, 't', c.texto) order by c.id) from (select * from public.chat_lutas where sala = s and id > coalesce(depois, 0) and not oculta order by id desc limit 40) c join public.profiles p on p.id = c.usuario
    where not exists (select 1 from public.chat_denuncias d where d.msg = c.id and d.usuario = auth.uid()) and not public.bloqueei(c.usuario)), '[]'::json) end $$;
create or replace function public.sala_entrar(fmt_ int, sala_ text default null, nova boolean default false, mapa_ int default 0) returns json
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
      and (select count(*) from public.salas_gente g where g.sala = x.id) between 1 and x.fmt * 2 - 1
      and not exists (select 1 from public.salas_gente g where g.sala = x.id and public.sem_contato(g.usuario, u)) order by x.criado_em limit 1;
  end if;
  if s.id is null then
    loop novo := 't' || fmt_ || substr(md5(random()::text || clock_timestamp()::text), 1, 10); exit when not exists (select 1 from public.salas where id = novo); end loop;
    insert into public.salas (id, fmt, aberta) values (novo, fmt_, nova) returning * into s;   -- aberta: sala de amigos, só entra quem tem o link
  end if;
  if not exists (select 1 from public.salas_gente where sala = s.id and usuario = u) then
    select count(*) filter (where lado = 0), count(*) filter (where lado = 1) into a, b from public.salas_gente where sala = s.id;
    if a + b >= s.fmt * 2 then raise exception 'sala_cheia'; end if;
    l := case when a <= b then 0 else 1 end; select min(k) into v from generate_series(0, s.fmt - 1) k where not exists (select 1 from public.salas_gente where sala = s.id and lado = l and vaga = k);
    insert into public.salas_gente (sala, usuario, lado, vaga, mapa) values (s.id, u, l, v, case when mapa_ between 1 and 8 then mapa_ else 0 end);
  end if;
  update public.salas_gente set visto_em = now() where sala = s.id and usuario = u;
  if random() < .05 then delete from public.salas where criado_em < now() - interval '30 days'; end if;
  return public.sala_ver(s.id);
end $$;

revoke all on public.bloqueios, public.denuncias_perfil from anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['barrar_contato()', 'achar_mencoes()', 'sem_contato(uuid, uuid)'] loop execute format('revoke execute on function public.%s from public, anon, authenticated', f); end loop;
  foreach f in array array['bloqueei(uuid)', 'feed_comunidade(text, text, text, int)'] loop execute format('revoke execute on function public.%s from public', f); execute format('grant execute on function public.%s to anon, authenticated', f); end loop;
  foreach f in array array['bloquear(uuid, boolean)', 'meus_bloqueios()', 'denunciar_perfil(uuid, text, text)', 'admin_perfis()', 'admin_perfil_visto(uuid)', 'avisos()', 'sala_ler(text, bigint)', 'sala_entrar(int, text, boolean, int)'] loop execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
end $$;
notify pgrst, 'reload schema';
select 'Pronto: bloquear e denunciar pessoas ligado no site inteiro' as resultado;
