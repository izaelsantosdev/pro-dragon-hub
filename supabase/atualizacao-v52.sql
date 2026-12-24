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
