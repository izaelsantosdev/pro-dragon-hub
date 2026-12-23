-- PRO Dragon Hub v51: prêmio do Discord. Rode antes a atualizacao-v50.sql.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez. O código é criado no painel do site, na aba Assinantes.

-- 29. v51: prêmio do Discord. O fundo "Explosão de cores" sai da cápsula e passa a ser liberado com o código que fica no servidor
update public.avatar_itens set req = 'd' where id = 'fundo:f5';
alter table public.codigos_membro drop constraint if exists codigos_membro_canal_check;
alter table public.codigos_membro add constraint codigos_membro_canal_check check (canal in ('pt', 'en', 'dc'));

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
      or (i.req in ('c', 'e', 'd') and not (i.id = any(coalesce(new.itens, '{}'))))
      or (i.req in ('t1', 't2', 't3') and coalesce(lugar, 99) > substr(i.req, 2)::int);
  if falta > 0 then raise exception 'Peça do avatar ainda bloqueada para este perfil'; end if;
  return new;
end $$;

-- o mesmo campo aceita o código de assinante (dá o selo) e o do Discord (dá a peça). O do Discord não vence: vale até a equipe trocar
create or replace function public.usar_codigo(codigo_ text) returns json
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(codigo_, ''), '[^A-Za-z0-9]', '', 'g')); u uuid := auth.uid(); k record;
begin
  if u is null or public.bloqueado(u) then raise exception 'Conta suspensa' using errcode = '42501'; end if;
  perform 1 from public.profiles where id = u for update;
  if (select count(*) from public.tentativas_codigo where usuario = u and em > now() - interval '1 day') >= 6 then return json_build_object('ok', false, 'erro', 'muitas'); end if;
  insert into public.tentativas_codigo (usuario) values (u);
  select * into k from public.codigos_membro where codigo = c and ativo and (canal = 'dc' or criado_em > now() - interval '40 days');
  if k.codigo is null then return json_build_object('ok', false, 'erro', 'errado'); end if;
  if k.canal = 'dc' then
    if exists (select 1 from public.profiles where id = u and 'fundo:f5' = any(itens)) then return json_build_object('ok', false, 'erro', 'tem', 'canal', 'dc'); end if;
    insert into public.codigos_usados (usuario, codigo) values (u, c) on conflict do nothing;
    update public.codigos_membro set usos = usos + 1 where codigo = c;
    update public.profiles set itens = array_append(itens, 'fundo:f5') where id = u;
    return json_build_object('ok', true, 'canal', 'dc', 'peca', 'fundo:f5');
  end if;
  insert into public.codigos_usados (usuario, codigo) values (u, c) on conflict do nothing;
  if not found then return json_build_object('ok', false, 'erro', 'usado'); end if;
  update public.codigos_membro set usos = usos + 1 where codigo = c;
  update public.profiles set apoiador = true, apoiador_ate = case when apoiador and apoiador_ate is null then null else greatest(coalesce(apoiador_ate, now()), k.criado_em + interval '40 days') end where id = u;
  return json_build_object('ok', true, 'canal', k.canal, 'ate', (select apoiador_ate from public.profiles where id = u));
end $$;
create or replace function public.admin_codigo(canal_ text, codigo_ text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(regexp_replace(coalesce(codigo_, ''), '[^A-Za-z0-9]', '', 'g')); n text := case when canal_ = 'dc' then 'código do Discord' else 'código de assinante' end;
begin
  perform public.so_admin();
  update public.codigos_membro set ativo = false where canal = canal_ and ativo;
  if c = '' then insert into public.admin_log (admin, acao, detalhe) values (auth.uid(), 'desligou o ' || n, canal_); return; end if;
  if char_length(c) not between 5 and 20 then raise exception 'Código inválido: use de 5 a 20 letras e números'; end if;
  if exists (select 1 from public.codigos_membro where codigo = c) then raise exception 'Este código já foi usado. Invente outro (inválido)'; end if;
  insert into public.codigos_membro (codigo, canal) values (c, canal_);
  insert into public.admin_log (admin, acao, detalhe) values (auth.uid(), 'trocou o ' || n, canal_);
end $$;
-- o site só oferece o prêmio quando existe um código valendo
create or replace function public.premio_discord() returns boolean
language sql stable security definer set search_path = public as $$ select exists (select 1 from public.codigos_membro where canal = 'dc' and ativo) $$;
revoke execute on function public.premio_discord() from public;
grant execute on function public.premio_discord() to anon, authenticated;
