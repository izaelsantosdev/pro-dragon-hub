-- PRO Dragon Hub v61: fecha as sobras do site antigo e trava as funções auxiliares. Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.
-- Não apaga nenhuma tabela nem nenhum dado. Só tira o acesso pela internet ao que o site de hoje não usa.

-- 44. v61: sobras do site antigo sem acesso pela internet
do $$ declare t text; f record; p record; begin
  foreach t in array array['advertising_proposals', 'article_reactions', 'articles', 'characters', 'contact_messages', 'partner_logos', 'poll_votes', 'polls', 'portal_schedule', 'power_rankings', 'products', 'sagas', 'site_announcements', 'site_stats', 'sponsors', 'subscribers', 'user_roles', 'videos'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      execute format('revoke all on table public.%I from public, anon, authenticated', t);
    end if;
  end loop;
  -- contador do site antigo, que qualquer pessoa ainda podia chamar
  for f in select p_.oid::regprocedure as nome from pg_proc p_ join pg_namespace n on n.oid = p_.pronamespace where n.nspname = 'public' and p_.proname = 'track_monetization_event' loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.nome);
  end loop;
  -- funções auxiliares com caminho de busca fixo
  for f in select p_.oid::regprocedure as nome from pg_proc p_ join pg_namespace n on n.oid = p_.pronamespace
    where n.nspname = 'public' and p_.proname in ('texto_ruim', 'inicio_dia', 'hoje_br', 'torneio_datas', 'nome_limpo', 'apelido_reservado', 'forca', 'rival_equipe')
      and not exists (select 1 from unnest(coalesce(p_.proconfig, '{}')) c where c like 'search_path=%') loop
    execute format('alter function %s set search_path = public, extensions, pg_temp', f.nome);
  end loop;
  -- pasta de capas do site antigo: as imagens continuam abrindo, mas ninguém lista a pasta inteira
  begin
    for p in select policyname from pg_policies where schemaname = 'storage' and tablename = 'objects' and cmd = 'SELECT' and qual like '%article-covers%' and qual not like '% OR %' loop
      execute format('drop policy %I on storage.objects', p.policyname);
    end loop;
  exception when others then raise notice 'pasta antiga ficou como estava: %', sqlerrm;
  end;
end $$;
notify pgrst, 'reload schema';
select 'Pronto: sobras do site antigo fechadas' as resultado,
  (select count(*) from information_schema.role_table_grants where table_schema = 'public' and grantee in ('anon', 'authenticated') and table_name in ('contact_messages', 'power_rankings', 'subscribers', 'user_roles', 'articles', 'videos')) as acessos_antigos;
