-- PRO Dragon Hub v58: aviso de erro no painel. Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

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
notify pgrst, 'reload schema';
select 'Pronto: aviso de erro ligado' as resultado;
