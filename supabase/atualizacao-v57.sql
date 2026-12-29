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
notify pgrst, 'reload schema';
select (select count(*) from public.avatar_itens where req = 'p') as pecas_do_passe, (select count(*) from public.passe_degraus()) as degraus, public.conquista_meta('comentarios', 12) as exemplo, (select count(*) from public.profiles where passe = 0) as contas;
