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

## Comentários com Disqus (recomendado)

1. Crie uma conta em https://disqus.com e clique em "I want to install Disqus on my site".
2. Dê um nome ao site. O Disqus mostra o **shortname** (ex.: prodragonhub).
3. No GitHub, abra **build/static/assets/config.js**, clique no lápis e cole o shortname em `window.DISQUS_SHORTNAME = 'prodragonhub';`.
4. Clique em Commit. Em 3 minutos os comentários aparecem no fim das matérias e da Enciclopédia.

## Google Search Console (aparecer no Google)

1. Entre em https://search.google.com/search-console e adicione a propriedade do tipo **Prefixo do URL** com o endereço do site.
2. Escolha o método **Tag HTML** e copie só o código que fica dentro de content="...".
3. No GitHub, abra **build/google.json**, cole o código em "google_site_verification" e faça o Commit.
4. Espere o site atualizar (uns 3 minutos) e clique em **Verificar** no Search Console.
5. Em **Sitemaps**, envie: sitemap.xml

## Google Analytics 4 (ver quantas visitas o site tem)

1. Crie uma propriedade em https://analytics.google.com e um fluxo de dados da Web com o endereço do site.
2. Copie o **ID da métrica** (começa com G-).
3. No GitHub, cole em "google_analytics_id" no arquivo **build/google.json** e faça o Commit.

## Netlify antigo

O site antigo do Netlify deve mandar todo mundo para o novo, para o Google não ver duas cópias.
No painel do Netlify, abra o site, vá em **Deploys** e arraste a pasta **netlify-redireciona** (do zip netlify-redireciona.zip) para a área de deploy manual.

## Calendário de lançamentos

Arquivo **build/calendario.py**. Cada data é um bloco com dia, texto em português e inglês e a fonte. Para adicionar uma data nova, copie um bloco, ajuste e faça o Commit. Os episódios de Dragon Ball Super: Beerus entram sozinhos, e datas que já passaram somem sozinhas.

## Equipe (página Sobre)

Arquivo **build/data/equipe.json**: nome, função e biografia de quem faz o site. Pode editar à vontade.

## Comissão da Amazon (Colecionáveis)

1. Cadastre-se no programa de Associados da Amazon (associados.amazon.com.br).
2. Copie o seu ID de associado (algo como prodragonhub-20).
3. Cole em `window.AMAZON_TAG` no arquivo **build/static/assets/config.js** e faça o Commit. Todos os links da loja e das seções passam a contar comissão.

## Acessibilidade

O botão azul no canto da tela abre o painel de acessibilidade:

* Ouvir a página com um player: tempo, pausar e continuar de onde parou, voltar ou avançar um trecho, velocidade de 0,75x a 2x. O trecho lido fica destacado e dá para tocar num parágrafo para ouvir dali.
* Traduzir em Libras (só nas páginas em português): o intérprete do VLibras sinaliza o texto inteiro, parágrafo por parágrafo. Nas matérias também tem o botão "Ver em Libras".
* Tamanho do texto, texto espaçado, fonte de leitura fácil, destacar links, alto contraste, pausar animações e legendas nos vídeos.

Legendas: os vídeos abrem como no YouTube, sem legenda forçada. Quem precisa liga "Legendas nos vídeos" no painel e todos os vídeos abrem com legenda.


## Quizzes

O teste de conhecimento sorteia 10 perguntas de um banco grande a cada partida e embaralha as respostas. O site lembra quais perguntas a pessoa já viu e mostra primeiro as que faltam. O "Qual guerreiro você seria?" sorteia 8 perguntas de um banco de 24. Para adicionar perguntas, edite build/quiz_data.py (tem um modelo no fim do arquivo).

No fim dos dois quizzes dá para baixar uma imagem do resultado, com a logo e o endereço do site, pronta para postar nas redes.


## Vídeos

Os vídeos tocam com controles do próprio site embaixo do vídeo (assistir, tempo, barra, legendas, velocidade, som e tela cheia). Assim a barra do YouTube não fica por cima da legenda. Se o YouTube demorar para responder, o site volta sozinho para o player normal.

## Comunidade (Supabase)

O site usa o projeto Supabase zenly-rafa-pro-dragon-hub. Os dados públicos (URL e chave publishable) já estão em build/static/assets/config.js. A chave secreta nunca vai para o site.

1. Rode o arquivo supabase/comunidade.sql no SQL Editor do Supabase (pode rodar de novo quando ele mudar).
2. Em Authentication > URL Configuration: Site URL https://izaelsantosdev.github.io/pro-dragon-hub/ e Redirect URL https://izaelsantosdev.github.io/pro-dragon-hub/**
3. E-mails de login: o servidor de e-mail grátis do Supabase é só para teste. Para o público, ligue um SMTP próprio em Authentication > Emails > SMTP Settings (por exemplo Brevo, plano grátis) ou ligue o login com Google e troque SUPABASE_GOOGLE para true no config.js.
4. Selo de apoiador: no Table Editor, tabela profiles, marque a coluna apoiador como true para a pessoa.
5. Esconder um comentário: tabela posts, coluna oculto = true. Com 3 denúncias ele some sozinho.

O que tem: botão de perfil no topo (Entrar), perfil com avatar, nível, conquistas e missão da semana, comentários e teorias com votos em todas as matérias e na Enciclopédia, ranking da semana e geral, destaques da comunidade na página inicial, nota do teste salva no ranking e 5 pontos por dia de visita.

Novidades da versão 18:
* Quiz relâmpago no fim de cada matéria: 3 perguntas sobre o texto. Logado, cada acerto vale 5 pontos e acertar as 3 vale mais 10 (uma vez por matéria, até 6 por dia). As perguntas ficam em build/quiz_materias.py; matéria nova ganha quiz copiando um bloco.
* Entrar com senha: no perfil a pessoa cria uma senha opcional e depois entra com e-mail e senha em qualquer aparelho, sem esperar o e-mail.
* Login com Google: o botão já está pronto. Depois de ligar o Google no Supabase (Authentication > Sign In / Providers > Google), troque SUPABASE_GOOGLE para true no config.js.
* Rode o comunidade.sql de novo no SQL Editor (ele cria a tabela do quiz relâmpago e pode ser rodado quantas vezes precisar).

Novidades da versão 19:
* Página própria para entrar e criar conta (pt/entrar.html e en/sign-in.html): criar conta com apelido, e-mail e senha, entrar com senha, esqueci minha senha, entrar pelo link no e-mail e Google (quando ligado).
* Comentários e teorias agora aparecem para todo mundo e qualquer um pode clicar em Responder (quem não entrou vai para a página de login).
* Quiz relâmpago abre em uma aba nova, sem a matéria do lado e sem mostrar as respostas certas. O gabarito NÃO fica no site nem no GitHub: ele fica só no banco do Supabase (arquivo quiz-gabarito.sql, entregue à parte).
* Pontos por apoiar o canal: curtir ou comentar um vídeo no YouTube (5 pontos por vídeo), se inscrever (50 pontos, uma vez) e ser membro do canal (200 pontos por mês, com o selo de apoiador marcado no Supabase). Curtida, comentário e inscrição são marcados pelo próprio fã: o site não tem como conferir no YouTube.
* Volume no player dos vídeos e na narração do "Ouvir matéria".
* Botão de acessibilidade agora fica do lado direito, junto do VLibras.
* Vídeos novos dos canais estão PAUSADOS: build/data/publicacao.json com "novos_videos": false. Troque para true quando o site estiver no ar com o domínio.


Novidades da versão 20:
* Selos ao lado do nome: admin, apoiador, medalha de 1º, 2º e 3º do ranking geral, Top 10 e o ícone do nível. Para virar admin: Table Editor, tabela profiles, coluna admin = true no seu perfil.
* "Ranking dos fãs" virou "Ranking dos usuários", com pódio dos 3 primeiros e o Mapa da jornada (as 6 paradas de nível, quantos usuários chegaram em cada uma e onde você está). O mapa aparece também no perfil.
* Montador de avatar (pt/avatar.html e en/avatar.html, também no menu do perfil): pele, cabelo, cor do cabelo, olhos, boca, roupa, cor da roupa, calçado, acessórios, aura e fundo. Desenho próprio do site, sem personagem oficial. Itens com cadeado (começam com x_) são só para apoiador ou admin, e o banco recusa se outra pessoa tentar salvar.
* No perfil saiu o campo "descrição do avatar": o texto para leitor de tela agora é automático ("Avatar de fulano").
* Quiz, Enciclopédia e Colecionáveis mais completos: pergunta do dia com sequência, recorde e lista de todos os quiz relâmpago com filtro; busca na enciclopédia, "Você sabia?", linha do tempo das séries; buscador de produtos por personagem, filtro de categorias e guia rápido de compra.
* Personagens separados por grupo (Saiyajins, Deuses e anjos, Vilões, Aliados), agora com foto também para Bardock, Jiren e Zalama.
* Nenhuma foto repetida na mesma página: o build confere sozinho e avisa se aparecer repetição. Capas sem versão HD carregam direto na versão menor (mais rápido).
* Rode o comunidade.sql de novo no SQL Editor (cria as colunas admin e avatar_cfg e as funções top_geral e niveis).

Novidades da versão 21:
* Montador de avatar novo, feito com as peças que o Izael desenhou (pasta AVATAR SITE): 870 peças recortadas e encaixadas no boneco base, masculino e feminino, numa pose só (em pé). Abas: corpo e tom de pele, cabelo, rosto (olhos, boca, expressão completa, barba, extras), cabeça, roupa com cor, calça e calçado com cor, acessórios, mão, costas, companheiro, aura, fundo e moldura.
* Peças bloqueadas: umas liberam por nível do ranking (Guerreiro Z, Super Saiyajin, Deus, Blue e Instinto Superior) e outras são só de apoiador (companheiros, auras grandes, cabelos arco‑íris, armaduras especiais, cor ouro, tons de pele especiais). A pessoa pode experimentar tudo, mas só salva o que já liberou. O banco confere de novo na hora de salvar (tabela avatar_itens).
* As peças ficam em build/static/assets/avatar (folhas WebP + manifest.json). Existe uma versão menor (mini-...) só para os avatares pequenos dos comentários e do ranking, para carregar rápido.
* Rode o comunidade.sql de novo no SQL Editor (cria a tabela avatar_itens e atualiza a conferência do avatar).
* Subir no GitHub: a pasta build agora tem 85 arquivos e cabe num upload só (o limite do site é 100 por vez).

Novidades da versão 22 (correção do avatar):
* Recorte refeito em resolução cheia: borda limpa, sem o cinza do fundo em volta das peças, brilho dos cabelos e auras sem a mancha cinza, fundos (cenários) sem buracos.
* Tom de pele escuro sem branco em volta dos olhos, sobrancelhas e boca: o rosto padrão agora existe em cada tom, e as peças de rosto e roupa deixam a pele do corpo aparecer.
* Encaixe revisado peça por peça: calças mais largas para cobrir as pernas, brincos um em cada orelha, orelhas nas laterais da cabeça, visores no olho, coroas e auréolas em cima da cabeça, faixas na testa, lenços no pescoço, cintos na cintura, munhequeiras no pulso, rabos e espadas nas costas, asas maiores, itens da mão maiores.
* Tirei dois cabelos com brilho vermelho que não ficaram bons no recorte.
* Rode o comunidade.sql de novo (só atualiza a lista de peças bloqueadas).

Novidades da versão 23 (avatar desenhado do zero):
* O montador agora usa um boneco desenhado pelo próprio site, no estilo do modelo do Izael: cabeção, contorno grosso, sombreado, pose de foto de perfil com as mãos na cintura. Tudo é desenhado em cima da mesma base, então cabelo, olhos, boca, óculos, chapéu, coroa, brinco, colar, roupa e aura já nascem no lugar certo e combinam entre si.
* Escolhas: corpo (masculino ou feminino), 10 tons de pele, 14 cabelos e 16 cores (com cores de ki que brilham), 7 olhos e 11 cores, 8 bocas, marcas no rosto, barbas, óculos e visor, 10 coisas na cabeça, brincos, colares, munhequeiras e luvas, 13 roupas com cor principal e de detalhe, calças, costas (capa, espada, mochila, rabo, asas), companheiros, 9 auras, 10 fundos e molduras.
* Peças exclusivas com selo: estrela rosa para apoiador (membro do canal), medalha para Top 1, 2 e 3 do ranking geral, e o ícone do nível para quem sobe no ranking. O banco confere tudo na hora de salvar (tabela avatar_itens).
* A pasta build/static/assets/avatar (as imagens recortadas da v21 e v22) não é mais usada. No GitHub, pode apagar essa pasta.
* Rode o comunidade.sql de novo no SQL Editor.
* Perfil: saiu a escolha de foto de personagem (Goku, Vegeta e outros). Cada pessoa monta o próprio boneco, e o montador fica no próprio perfil, logo embaixo. Quem ainda não montou ganha um boneco inicial só dele.
* Quiz: saiu o quadro "Quizzes relâmpago / Perguntas do banco do teste". No lugar dos cartões de quiz das matérias entrou a Trilha do Guerreiro, no estilo Duolingo: cada lição mostra um trecho do vídeo do canal (precisa assistir pelo menos 40 segundos), depois 3 perguntas. Acertos valem pontos no ranking, a lição seguinte libera quando termina a anterior, e conta dias seguidos.

Novidades da versão 24:
* Trilha do Guerreiro com 10 perguntas por fase. Para passar precisa acertar 7, aí a próxima fase libera. Ganha 4 pontos por acerto, mais 10 ao passar e 20 se acertar as 10. Tem a ofensiva (dias seguidos fazendo fase) e dá para tentar de novo: o melhor resultado fica salvo.
* IMPORTANTE: rode o comunidade.sql E o quiz-gabarito.sql no SQL Editor do Supabase (o gabarito agora tem 10 respostas por fase).
* Comunidade estilo fórum (Comunidade no menu): salas (Bate-papo, Teorias, Anime, Mangá, Jogos, Dúvidas, Vídeos dos canais), posts com título, votos para cima e para baixo, respostas, spoiler, denúncia, ordem por Em alta, Novos e Mais votados. Cada vídeo novo do canal ganha uma conversa própria automaticamente.
* Bolão do episódio na lateral da comunidade: a galera palpita até a hora do episódio, o admin lança a resposta certa e quem acertou ganha 50 pontos na hora. Já vêm duas rodadas do episódio 11. Admin cria rodada nova pelo próprio site.
* Avatar: cabelo cobrindo o topo da cabeça (sem linha de pele), olhos redesenhados, vista de corpo inteiro no montador (calça e calçado aparecem), calçados novos, cabelos novos (repartido, black power, espetado com mecha, fera desperta, juba lendária), barbas novas, antenas, pontos de monge, roupas no clima de Dragon Ball (gi de mestre, jaqueta do futuro, uniforme da patrulha, armadura clássica, traje do lendário, gi com capa pesada, túnica celestial, traje da destruição) e itens só de admin (armadura, coroa, aura, botas e moldura do criador).

Novidades da versão 25:
* Avatar refeito sobre o modelo do Izael (o SVG do boneco em pé, braços para baixo, masculino e feminino). Todas as peças foram encaixadas nessa base: cabelos, rostos, roupas, calças, calçados, luvas, munhequeiras, capas, auras, companheiros e molduras.
* Roupas femininas novas: top de treino, vestido de gola alta, macacão de inventora, traje de guerreira (nível) e vestido estelar (apoiador). Calças novas: saia e legging.
* Perfil novo em formato de ficha do guerreiro: o boneco inteiro em destaque, a função da pessoa escrita no topo (Administrador, Apoiador, Top 1, 2 ou 3), selos com nome, nível de poder, posição no ranking e abas (Visão geral, Montar avatar, Missões, Configurações). As conquistas viraram as 7 esferas.
* Ao lado do nome, em todo o site: ADMIN e MEMBRO aparecem escritos, e o avatar ganha um anel colorido (roxo e dourado para admin, rosa para apoiador, ouro, prata e bronze para o pódio).
* Menu numa linha só, com Comunidade em destaque.
* Rode o comunidade.sql de novo (peças novas na lista de exclusivas).

Novidades da versão 26 (revisão das abas da comunidade, o avatar continua o mesmo da versão 25):
* Comunidade: faixa de abertura com os números da comunidade (membros, posts na semana e palpites abertos), barra "No que você está pensando?" para criar post, cor diferente para cada sala, botão Compartilhar em cada post, cartão com o seu perfil e o seu nível na lateral, Top 5 da semana e o bolão com um "modo admin" (os botões de lançar resultado só aparecem quando você liga). No celular, os posts vêm antes da lateral.
* Entrar: painel ao lado do formulário com o que a pessoa ganha ao entrar (ranking, avatar, bolão e peças exclusivas).
* Ranking: cartão "sua posição" no topo da lateral.
* Quiz: botão "Começar" ou "Continuar na fase N" na Trilha do Guerreiro.
* Perfil: últimas participações em lista com o tipo (post, teoria, comentário) e link direto para a conversa.
* Rode o comunidade.sql de novo (função nova resumo_comunidade).

Versão 27 (avatar novo em imagem, só para testar):
* O avatar antigo desenhado em código saiu. Agora o avatar usa as imagens da pasta "Novos avatares": o manequim em 12 cores de pele e os cabelos masculinos e femininos já pintados em cada cor.
* As imagens prontas ficam em build/static/assets/av (uma folha por sexo e cor de pele, mais uma folha só com as cabeças para os avatares redondos).
* No montador dá para escolher corpo (masculino ou feminino), cor da pele e cabelo. As abas Roupa e Rosto mostram "chegando em breve".
* Quem já tinha salvo um avatar antigo continua com o mesmo sexo e uma cor de pele parecida, e ganha um cabelo sorteado até montar de novo.
* Não precisa rodar SQL nesta versão.
* Agora a pasta build tem mais de 80 arquivos. Se o GitHub reclamar do limite de 100 por envio, suba primeiro a pasta build/static/assets/av e depois o resto.

Versão 28 (comunidade):
* Criar post: a escolha da sala virou cartões com ícone, cor e uma frase explicando cada sala. O título tem um exemplo, o texto mostra quantas letras faltam e o spoiler virou uma chave de ligar e desligar.
* Ordem dos posts: virou botões (Em alta, Novos, Mais votados) com ícone, no lugar da caixinha de seleção.
* Já inclui o avatar novo da versão 27. Não precisa rodar SQL.

Versão 29 (avatar):
* Entraram os acessórios de cabeça da pasta "ACESSÓRIOS CABEÇA": 40 para o corpo masculino e 42 para o feminino, em todas as cores de pele. O acessório aparece no lugar do cabelo.
* A foto de perfil ficou com o dobro da resolução, bem mais nítida.
* Recorte refeito: o cabelo branco ou prateado (ex.: cabelo 6 na pele azul) não some mais e as bordas não ficam com fundo branco.
* Uma imagem de acessório (a 38, bandana masculina) ficou de fora porque os bonecos estavam colados um no outro e não dava para recortar. Se quiser, gere de novo com mais espaço entre eles.
* Não precisa rodar SQL.

Versão 30 (avatar em camadas):
* O avatar agora é montado em camadas: corpo com cabelo, rosto, barba e acessório por cima. Assim o acessório aparece junto com o cabelo.
* Entraram 50 rostos (25 masculinos e 25 femininos) e 20 barbas e bigodes (só no corpo masculino), em todas as cores de pele.
* Tiaras, auréolas, óculos, orelhas e antenas ficam junto com o cabelo. Capacetes e chapéus que cobrem a cabeça escondem o cabelo.
* Quem já tinha salvo um avatar ganha o primeiro rosto automaticamente.
* Não precisa rodar SQL.
