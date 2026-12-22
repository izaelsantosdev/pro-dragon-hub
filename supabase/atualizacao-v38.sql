-- PRO Dragon Hub v38: tira os pontos por ações no YouTube.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.

-- v38: curtir, comentar, se inscrever ou assistir no YouTube não dá ponto (regra de engajamento do YouTube)
drop function if exists public.pontos_acao_yt() cascade;
do $$ begin
  if to_regclass('public.acoes_yt') is not null then
    drop policy if exists "marcar minha acao" on public.acoes_yt;
  end if;
end $$;
