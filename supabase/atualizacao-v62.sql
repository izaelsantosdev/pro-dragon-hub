-- PRO Dragon Hub v62: cópia de segurança do banco toda semana. Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- 45. v62: cópia de segurança semanal, guardada num lugar que a internet não alcança. Fica com as 4 últimas
create schema if not exists copia;
revoke all on schema copia from public, anon, authenticated;
create table if not exists copia.guardado (dia date not null, tabela text not null, linhas int not null, dados jsonb, primary key (dia, tabela));
alter table copia.guardado enable row level security;
revoke all on copia.guardado from public, anon, authenticated;

create or replace function copia.fazer() returns int language plpgsql security definer set search_path = '' as $$
declare t text; hoje date := (now() at time zone 'America/Sao_Paulo')::date; d jsonb; n int; feitas int := 0;
begin
  for t in select c.relname from pg_catalog.pg_class c join pg_catalog.pg_namespace s on s.oid = c.relnamespace
    where s.nspname = 'public' and c.relkind = 'r' and c.relname not in ('ritmo', 'salas', 'salas_gente', 'chat_lutas') order by 1 loop
    if pg_catalog.pg_total_relation_size(('public.' || quote_ident(t))::regclass) > 60 * 1024 * 1024 then d := null; n := -1;   -- grande demais para guardar aqui: o painel avisa
    else execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb), count(*)::int from public.%I x', t) into d, n; end if;
    insert into copia.guardado (dia, tabela, linhas, dados) values (hoje, t, n, d) on conflict (dia, tabela) do update set linhas = excluded.linhas, dados = excluded.dados;
    feitas := feitas + 1;
  end loop;
  -- das contas vão só o número, o e-mail e a data. Senha nunca entra na cópia
  select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'email', u.email, 'created_at', u.created_at)), '[]'::jsonb), count(*)::int into d, n from auth.users u;
  insert into copia.guardado (dia, tabela, linhas, dados) values (hoje, 'contas', n, d) on conflict (dia, tabela) do update set linhas = excluded.linhas, dados = excluded.dados;
  delete from copia.guardado where dia not in (select x.dia from (select distinct g.dia from copia.guardado g) x order by x.dia desc limit 4) or dia < hoje - 35;
  return feitas + 1;
end $$;

-- devolve o que sumiu de uma tabela, sem mexer no que ainda existe. Só roda pelo SQL Editor: select copia.devolver('posts', '2027-01-03');
create or replace function copia.devolver(tabela_ text, dia_ date) returns int language plpgsql security definer set search_path = '' as $$
declare d jsonb; n int; cols text;
begin
  select g.dados into d from copia.guardado g where g.tabela = tabela_ and g.dia = dia_; if d is null then raise exception 'Não há cópia de % em %', tabela_, dia_; end if;
  select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into cols from pg_catalog.pg_attribute a where a.attrelid = ('public.' || quote_ident(tabela_))::regclass and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
  execute format('alter table public.%I disable trigger user', tabela_);
  execute format('insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing', tabela_, cols) using d; get diagnostics n = row_count;
  execute format('alter table public.%I enable trigger user', tabela_);
  return n;
end $$;
revoke all on all functions in schema copia from public, anon, authenticated;

-- só o dono, e só com o segundo fator já feito nesta sessão
create or replace function public.so_dono() returns void language plpgsql stable security definer set search_path = public as $$ begin
  perform public.so_admin();
  if not exists (select 1 from public.profiles where id = auth.uid() and dono) then raise exception 'Só o dono do site' using errcode = '42501'; end if;
  if coalesce(auth.jwt()->>'aal', '') <> 'aal2' then raise exception 'Falta o segundo fator' using errcode = '42501', hint = 'mfa'; end if; end $$;
create or replace function public.admin_copias() returns json language plpgsql stable security definer set search_path = public as $$ begin
  perform public.so_admin();
  return json_build_object('dono', exists (select 1 from public.profiles where id = auth.uid() and dono), 'fator', coalesce(auth.jwt()->>'aal', '') = 'aal2', 'copias', coalesce((select json_agg(x order by x.dia desc) from
    (select dia, count(*)::int as tabelas, sum(greatest(linhas, 0))::int as linhas, sum(pg_column_size(dados))::bigint as tamanho, coalesce(json_agg(tabela order by tabela) filter (where linhas < 0), '[]'::json) as fora from copia.guardado group by dia) x), '[]'::json)); end $$;
create or replace function public.admin_copia_lista(dia_ date) returns json language plpgsql stable security definer set search_path = public as $$ begin
  perform public.so_dono(); return (select json_agg(tabela order by tabela) from copia.guardado where dia = dia_ and dados is not null); end $$;
create or replace function public.admin_copia_parte(dia_ date, tabela_ text) returns jsonb language plpgsql stable security definer set search_path = public as $$ begin
  perform public.so_dono(); return (select dados from copia.guardado where dia = dia_ and tabela = tabela_); end $$;
create or replace function public.admin_copia_baixou(dia_ date) returns void language plpgsql security definer set search_path = public as $$ begin
  perform public.so_dono(); insert into public.admin_log (admin, acao, detalhe) values (auth.uid(), 'baixou cópia de segurança', to_char(dia_, 'DD/MM/YYYY')); end $$;
create or replace function public.admin_copia_agora() returns int language plpgsql security definer set search_path = public as $$ begin
  perform public.so_dono(); return copia.fazer(); end $$;
do $$ declare f text; begin
  revoke execute on function public.so_dono() from public, anon, authenticated;
  foreach f in array array['admin_copias()', 'admin_copia_lista(date)', 'admin_copia_parte(date, text)', 'admin_copia_baixou(date)', 'admin_copia_agora()'] loop
    execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
end $$;

-- todo domingo, às 4h de Brasília
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('pdh-copia-semanal', '0 7 * * 0', 'select copia.fazer()');
exception when others then raise notice 'agendador: %', sqlerrm; end $$;
notify pgrst, 'reload schema';
select copia.fazer() as tabelas_copiadas, (select sum(greatest(linhas, 0)) from copia.guardado) as linhas, to_regclass('cron.job') is not null as agendador;
