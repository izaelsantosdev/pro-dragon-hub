-- PRO Dragon Hub v47: vitrine do perfil, visitas, apagar conta e contato. Rode antes a atualizacao-v46.sql.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- 25. v47: vitrine do perfil, visitas, apagar a própria conta e mensagens do contato
alter table public.profiles add column if not exists vitrine text[] not null default '{}';
alter table public.profiles add column if not exists visitas int not null default 0;
alter table public.profiles drop constraint if exists vitrine_tamanho;
alter table public.profiles add constraint vitrine_tamanho check (cardinality(vitrine) <= 6 and char_length(array_to_string(vitrine, ',')) <= 200);
grant update (vitrine) on public.profiles to authenticated;

-- visita conta uma vez por dia para cada pessoa com conta. Ninguém vê quem visitou, e a lista do dia é apagada depois
create table if not exists public.visitas_perfil (
  dono uuid not null references public.profiles(id) on delete cascade,
  visitante uuid not null references public.profiles(id) on delete cascade,
  dia date not null,
  primary key (dono, visitante, dia)
);
alter table public.visitas_perfil enable row level security;
revoke all on public.visitas_perfil from anon, authenticated;
create or replace function public.visitar_perfil(u uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or auth.uid() = u or public.bloqueado(auth.uid()) or not exists (select 1 from public.profiles where id = u) then return; end if;
  delete from public.visitas_perfil where dia < public.hoje_br() - 1;
  insert into public.visitas_perfil values (u, auth.uid(), public.hoje_br()) on conflict do nothing;
  if found then update public.profiles set visitas = visitas + 1 where id = u; end if;
end $$;

-- o bloqueio do aparelho continua mesmo que a conta punida seja apagada
alter table public.aparelhos_bloqueados drop constraint if exists aparelhos_bloqueados_usuario_fkey;
alter table public.aparelhos_bloqueados add constraint aparelhos_bloqueados_usuario_fkey foreign key (usuario) references public.profiles(id) on delete set null;
create or replace function public.apagar_minha_conta() returns void
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where id = u and dono) then raise exception 'O dono do site não apaga a conta por aqui'; end if;
  delete from auth.users where id = u;
end $$;

create table if not exists public.contatos (
  id bigint generated always as identity primary key,
  assunto text not null check (assunto in ('sugestao', 'erro', 'conta', 'remocao', 'outro')),
  contato text not null check (char_length(contato) between 5 and 120),
  pagina text check (char_length(pagina) <= 300),
  mensagem text not null check (char_length(mensagem) between 10 and 2000),
  usuario uuid references public.profiles(id) on delete set null,
  lang text not null check (lang in ('pt', 'en')),
  situacao text not null default 'nova' check (situacao in ('nova', 'resolvida')),
  criado_em timestamptz not null default now()
);
alter table public.contatos enable row level security;
revoke all on public.contatos from anon, authenticated;
drop policy if exists "admin cuida das mensagens" on public.contatos;
create policy "admin cuida das mensagens" on public.contatos for all to authenticated using (public.eh_admin()) with check (public.eh_admin());
grant select, update, delete on public.contatos to authenticated;
create or replace function public.enviar_contato(assunto_ text, contato_ text, pagina_ text, mensagem_ text, idioma text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.contatos where criado_em > now() - interval '1 day') >= 80 or (select count(*) from public.contatos where (lower(contato) = lower(trim(contato_)) or usuario = auth.uid()) and criado_em > now() - interval '1 day') >= 4 then return false; end if;
  insert into public.contatos (assunto, contato, pagina, mensagem, usuario, lang) values (assunto_, trim(contato_), nullif(trim(coalesce(pagina_, '')), ''), trim(mensagem_), auth.uid(), idioma);
  return true;
end $$;
do $$ declare f text; begin
  execute 'revoke execute on function public.enviar_contato(text, text, text, text, text) from public'; execute 'grant execute on function public.enviar_contato(text, text, text, text, text) to anon, authenticated';
  foreach f in array array['visitar_perfil(uuid)', 'apagar_minha_conta()'] loop execute format('revoke execute on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
end $$;
