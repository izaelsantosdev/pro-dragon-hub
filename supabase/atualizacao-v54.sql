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
