-- PRO Dragon Hub v35: itens exclusivos do avatar e painel do administrador.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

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
      or (i.req in ('t1', 't2', 't3') and coalesce(lugar, 99) > substr(i.req, 2)::int);
  if falta > 0 then raise exception 'Peça do avatar ainda bloqueada para este perfil'; end if;
  return new;
end $$;
drop trigger if exists ao_salvar_avatar on public.profiles;
create trigger ao_salvar_avatar before insert or update of avatar_cfg on public.profiles for each row execute function public.conferir_avatar();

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
