# PRO Dragon Hub: site que se atualiza sozinho

A cada 3 horas o GitHub busca os vídeos novos do Rafa PRO e do PRO English, monta o site de novo e publica. Você não precisa fazer nada.

## Colocar no ar (uma vez só, uns 10 minutos)

1. No GitHub, crie um repositório novo chamado **pro-dragon-hub**, marcado como **Public**.
2. Na página do repositório, clique em **uploading an existing file** (ou Add file > Upload files).
3. Arraste para lá TUDO o que está dentro desta pasta: a pasta **build**, a pasta **.github** e este arquivo. Clique em **Commit changes**.
4. Vá em **Settings > Pages** e, em "Source", escolha **GitHub Actions**.
5. Vá na aba **Actions**, clique em **Atualizar e publicar o site** e depois em **Run workflow**.
6. Em uns 3 minutos o site estará em: https://SEU-USUARIO.github.io/pro-dragon-hub/

A primeira execução já busca a lista completa de vídeos dos dois canais.

## Ligar o domínio próprio

1. Em **Settings > Pages > Custom domain**, digite o domínio (ex.: prodragonhub.com.br) e salve.
2. Crie na raiz do repositório um arquivo chamado **CNAME** com só o domínio dentro.
3. No site onde você comprou o domínio, aponte o DNS para o GitHub Pages (o GitHub mostra os endereços).

## AdSense e afiliados

Arquivo **build/static/assets/config.js**: cole o código ca-pub do AdSense e o seu ID de Associado da Amazon.
Arquivo **build/static/assets/loja.js**: produtos escolhidos para a página Colecionáveis.
Para editar no GitHub: abra o arquivo, clique no lápis, mude e clique em Commit. O site se atualiza sozinho.

## Rodar a atualização na hora

Aba **Actions > Atualizar e publicar o site > Run workflow**.

## Comentários (giscus)

1. No repositório, vá em **Settings > General > Features** e marque **Discussions**.
2. Instale o app giscus em https://github.com/apps/giscus e dê acesso a este repositório.
3. Abra https://giscus.app/pt, digite o repositório, escolha a categoria **Announcements** e copie os valores de repo, repo-id, category e category-id.
4. Cole esses valores em **window.GISCUS**, no arquivo **build/static/assets/config.js**, e faça o Commit.

## Shorts

A busca automática agora traz também os Shorts dos dois canais. Eles aparecem na home e na aba Shorts da página de vídeos.
