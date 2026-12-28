-- PRO Dragon Hub: pontos da luta ao vivo. Pode rodar mais de uma vez.
-- Os dois lutadores contam o resultado; o banco só fecha a luta quando as duas respostas batem.
create table if not exists public.lutas_vivo (
  id bigserial primary key, sala text not null, a uuid not null references public.profiles(id) on delete cascade, b uuid not null references public.profiles(id) on delete cascade,
  va smallint, vb smallint, vencedor uuid references public.profiles(id) on delete set null, pontos int not null default 0, criado_em timestamptz not null default now(), fim_em timestamptz,
  check (a < b), unique (sala, a, b));
create index if not exists lutas_vivo_fim on public.lutas_vivo (fim_em desc);
create index if not exists lutas_vivo_venc on public.lutas_vivo (vencedor, fim_em desc);
alter table public.lutas_vivo enable row level security;
revoke all on public.lutas_vivo from anon, authenticated;

create or replace function public.luta_vivo(sala_ text, rival_ uuid, v_ int) returns json
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); x uuid; y uuid; l public.lutas_vivo; g uuid; pts int := 0; hoje timestamptz := public.inicio_dia(public.hoje_br()); dobro int;
begin
  if u is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  if rival_ is null or rival_ = u or v_ is null or v_ not in (-1, 0, 1) or sala_ !~ '^[a-z0-9]{6,24}(-[0-9]{1,3})?$' then raise exception 'Luta inválida'; end if;
  if public.bloqueado(u) or public.bloqueado(rival_) or not exists (select 1 from public.profiles where id = rival_) then return json_build_object('fechou', true, 'pontos', 0); end if;
  x := least(u, rival_); y := greatest(u, rival_);
  if (select count(*) from public.lutas_vivo where (a = u or b = u) and criado_em > now() - interval '1 day') >= 200 then return json_build_object('fechou', true, 'pontos', 0); end if;
  insert into public.lutas_vivo (sala, a, b) values (sala_, x, y) on conflict (sala, a, b) do nothing;
  select * into l from public.lutas_vivo where sala = sala_ and a = x and b = y for update;
  if l.fim_em is null then
    if u = l.a and l.va is null then l.va := v_; elsif u = l.b and l.vb is null then l.vb := v_; end if;
    if l.va is not null and l.vb is not null then
      g := case when l.va = 1 and l.vb = -1 then l.a when l.vb = 1 and l.va = -1 then l.b end;
      -- a mesma dupla vale ponto no máximo duas vezes por dia, e cada pessoa cinco
      if g is not null and (select count(*) from public.lutas_vivo where a = x and b = y and pontos > 0 and fim_em >= hoje) < 2 then
        dobro := case when extract(hour from now() at time zone 'America/Sao_Paulo') = 20 then 2 else 1 end;
        pts := public.pagar_duelo(g, 'duelo_vivo', 15 * dobro, 5);
      end if;
      l.vencedor := g; l.pontos := pts; l.fim_em := now();
    end if;
    update public.lutas_vivo set va = l.va, vb = l.vb, vencedor = l.vencedor, pontos = l.pontos, fim_em = l.fim_em where id = l.id;
  end if;
  return json_build_object('fechou', l.fim_em is not null, 'pontos', case when l.vencedor = u then l.pontos else 0 end);
end $$;

create or replace function public.painel_vivo() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('ok', true, 'semana', (select json_agg(json_build_object('quem', public.lutador(t.v), 'vitorias', t.n) order by t.n desc) from (
    select vencedor v, count(*) n from public.lutas_vivo where pontos > 0 and fim_em >= public.inicio_dia(date_trunc('week', public.hoje_br())::date) and vencedor is not null and not public.banido(vencedor) group by vencedor order by 2 desc limit 5) t)) $$;

revoke execute on function public.luta_vivo(text, uuid, int) from public, anon;
grant execute on function public.luta_vivo(text, uuid, int) to authenticated;
grant execute on function public.painel_vivo() to anon, authenticated;
notify pgrst, 'reload schema';
select public.painel_vivo() as painel_ao_vivo;
