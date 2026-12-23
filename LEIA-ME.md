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
4. Assinante do canal: entre no site com a conta de admin, abra o perfil da pessoa e clique em Marcar como assinante. (Também dá pelo Table Editor, tabela profiles, coluna apoiador = true.)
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
* Botões de apoiar o canal (curtir, comentar, se inscrever e virar membro). Desde a versão 38 eles são só atalhos, sem pontos.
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

Versão 31 (avatar completo em camadas):
* O cabelo virou uma camada própria, então ele fica por cima da roupa.
* Entraram 21 roupas da parte de cima (masculino e feminino), olhos (12) e bocas (4). Dá para usar um "rosto pronto" ou montar com olhos e boca separados.
* As barbas agora encaixam na altura certa, do nariz para baixo.
* Os rostos voltaram a ter a parte branca dos olhos.
* Saíram itens repetidos: o cabelo 29 masculino e acessórios parecidos (orelhas pontudas repetidas, antena do Majin Boo, um capacete, uma bandana e um turbante repetidos).
* Não precisa rodar SQL.

Versão 32 (avatar refeito do zero em cima dos seus desenhos):
* Todas as peças foram recortadas de novo com outro método, comparando o mesmo desenho nas 12 cores de pele. Assim só sobra a peça, sem fundo branco, sem buraco e sem pedaço de pele junto.
* As roupas masculinas e femininas estavam trocadas na versão 31. Agora cada corpo usa a sua.
* 41 acessórios com nome, iguais para os dois corpos. A bandana vermelha masculina, que tinha ficado de fora, entrou.
* Cabelo comprido continua aparecendo atrás quando a pessoa usa chapéu ou capacete. Coroa, tiaras, chifres, orelhas e óculos ficam por cima do cabelo.
* Barba e boca combinam: a boca aparece no meio da barba e o bigode passa por cima dela.
* Orelhas pontudas, orelhas altas, antenas e tentáculo podem seguir a cor da pele.
* O enquadramento aproxima o boneco sozinho, sem cortar cabelo alto.
* A pasta build/static/assets/av tem arquivos com nomes novos (m-cabelo.webp, f-roupa.webp e assim por diante). No GitHub, apague os antigos que começam com m01 até m12, f01 até f12, mx e fx.
* Quem já tinha avatar salvo só precisa escolher o acessório de novo.
* Não precisa rodar SQL.

Versão 33 (avatar com calças, nariz, fundo e mascote):
* Cabelos encaixados na cabeça: cada cabelo traz a linha do couro cabeludo e as orelhas do desenho original, e a cor da pele entra por baixo. O filete branco das bordas saiu.
* Com boné, chapéu e turbante aparecem a franja e as laterais do cabelo; com capacete aparece só o comprimento.
* Peças novas: 15 calças com calçado, 10 narizes, 12 fundos e 6 mascotes.
* Olhos, nariz e boca seguem a mesma medida e combinam em qualquer mistura. As bocas foram centralizadas e se ajustam à abertura de cada barba.
* A barba passa por cima do queixo e do cabelo comprido.
* Auréola refeita, sem fundo branco.
* Saíram os acessórios repetidos em outra cor: capuz rosa com tentáculo, antenas verdes, orelhas roxas, orelhas pontudas vermelhas e o capacete vermelho de orelhas. Ficaram os que seguem a cor da pele.
* Na aba Rosto as miniaturas mostram sempre o rosto pronto original.
* A pasta build/static/assets/av mudou: no GitHub, apague a pasta av inteira antes de enviar a nova.
* Quem já tinha avatar salvo continua com ele. Não precisa rodar SQL.

Versão 35 (roupa com calça, molduras, cartões, emblemas e itens exclusivos; substitui a 34):
* ANTES DE USAR: rode o arquivo supabase/atualizacao-v39.sql (o mais novo, já inclui os anteriores) no SQL Editor do Supabase (cole tudo e clique em Run). Sem ele o site abre normal, mas o banco não trava os itens exclusivos e o botão de assinante do painel do admin não funciona.
* No GitHub, apague a pasta build/static/assets/av inteira antes de enviar a nova.
* A barra de todas as roupas foi recortada de novo, seguindo o contorno. Camisa curta entra por dentro da calça. A boca fica maior quando o avatar tem barba.
* Cada categoria é um tema só, com moldura redonda (comentários, comunidade, ranking e topo do site), cartão do perfil, emblema ao lado do nome e peças do avatar combinando. Quanto mais forte e raro, mais alta a categoria:
  * Top 1, branco e dourado: Instinto Superior, Besta, coroa, auréola, armadura com capa, galáxia dourada, templo no céu, anel de esferas e gatinho com asas.
  * Top 2, raio azul: cabelo Blue, armadura prateada, roupa azul, capacete preto, visor, energia azul, cidade do futuro e robô.
  * Top 3, dojo laranja e azul-marinho: Super Saiyajin 3, roupa rasgada, arena do torneio e nuvem dourada.
  * Assinante, fogo vermelho: Super Saiyajin Deus, manto vinho, chifres vermelhos, vulcões, chaminha e dragãozinho.
  * Admin, galáxia roxa: Ultra Ego, Rosé, roupas roxas, arena no espaço e dragão da galáxia. Admin também usa tudo dos outros.
  * Comum, verde: conjunto Lendário Verde, livre para todos.
* Mascote é só para Top 1, 2 e 3, assinante e admin.
* Aba Conjuntos no montador: veste o conjunto inteiro com um clique.
* Ordem das peças: nenhum, pretos, coloridos, Top 3, Top 2, Top 1, assinante e admin.
* Quem é mais de uma coisa mostra a moldura mais alta (admin, Top 1, 2, 3, assinante) e todos os emblemas. Top 1 também usa os itens do 2 e do 3. Quem perde a posição volta a aparecer com itens comuns.
* A lista dos exclusivos fica em avatar.js (REQ) e na tabela avatar_itens do Supabase.
* No perfil de outra pessoa, o admin vê o Painel do administrador, com o botão para marcar ou tirar a pessoa de assinante.

Versão 36 (perfil sempre atual, mapa da jornada novo e revisão geral):
* Não precisa rodar SQL se você já rodou o da versão 35.
* Montador de avatar em um lugar só: a página Montar avatar. O perfil tem um botão que leva até ela, e depois de salvar aparece o atalho Ver meu perfil. O perfil mostra o avatar novo na hora, mesmo usando os botões voltar e avançar.
* O montador só guarda rascunho quando a pessoa mexe em alguma peça, separado por conta, e avisa quando o avatar na tela ainda não foi salvo.
* Quando sobe uma versão nova do site, quem estava com a página antiga guardada no navegador recebe a nova sozinho (arquivo assets/versao.json, criado pelo build).
* Mapa da jornada refeito no perfil e no ranking: seis paradas ilustradas, estrada que pinta conforme os pontos, o avatar da pessoa na posição dela e silhueta nas próximas formas.
* Trilha do Guerreiro (Quiz) dividida em capítulos ilustrados, com o avatar da pessoa na fase atual.
* Chamada Monte seu guerreiro na capa e imagem de compartilhamento do site (compartilhar-pt.jpg e compartilhar-en.jpg) para WhatsApp e redes.
* Consertos: Enciclopédia e Quiz no celular, 16 links que não levavam a lugar nenhum, título principal em todas as páginas, descrição própria em cada página para o Google e nome do botão de acessibilidade para leitores de tela.

Versão 37:
* Os espaços de Publicidade continuam aparecendo no site para mostrar onde cada anúncio vai ficar. Quando o código do AdSense entrar no config.js, eles viram anúncios sozinhos.
* Não precisa rodar SQL se você já rodou o da versão 35.

Versão 38 (sem recompensa por ação no YouTube):
* O arquivo supabase/atualizacao-v39.sql já inclui esta mudança. Ele desliga no banco os pontos por ações no YouTube.
* Curtir, comentar, se inscrever e assistir no YouTube não valem mais ponto. O YouTube proíbe dar recompensa em troca de engajamento, e isso podia prejudicar os canais. Os botões continuam no site como atalhos.
* Trilha do Guerreiro: as perguntas abrem direto. O vídeo fica na página para quem quiser ver, sem tempo mínimo.
* Os pontos vêm só do que a pessoa faz no site: comentar, postar, teoria, quiz, bolão, trilha, missão da semana e visita do dia.

Versão 39 (Arena):
* RODE PRIMEIRO o arquivo supabase/atualizacao-v39.sql no SQL Editor do Supabase (cole tudo e clique em Run). Ele já inclui as versões anteriores e pode rodar mais de uma vez. Depois suba a pasta build.
* Página nova **Arena** (pt/arena.html e en/arena.html): cápsula diária, Trilha do Guerreiro, batalha do dia, Quem é esse guerreiro?, esferas da semana, Torneio do Poder e equipes. Tudo troca sozinho à meia-noite de Brasília, sem você mexer.
* Ofensiva: conta o dia em que a pessoa fizer qualquer coisa (cápsula, batalha, guerreiro, esfera ou fase da trilha). Aparece no topo do site, ao lado do avatar.
* Primeiros passos: cartão para quem acabou de criar conta. Completou os cinco, ganha 100 pontos.
* Peças que agora saem na cápsula: fundo 5, acessórios 2, 12, 13, 14 e 16, roupa 15 e calça 1. Prêmio do Torneio: roupa 7. Para mudar, edite a tabela avatar_itens (req 'c' = cápsula, 'e' = torneio) e o mapa REQ no avatar.js.
* Torneio do Poder: abre sozinho nos sete últimos dias de cada mês.
* Ranking: aba Este mês, equipes do mês e campeões dos meses anteriores.
* Avisos: respostas e votos recebidos, no menu do perfil.
* Cartão do guerreiro: botão Baixar cartão no perfil (imagem 1080 por 1350).
* Avatar, moldura, emblema e nome mudam em todo o site, inclusive em comentários antigos, em até 45 segundos ou ao voltar para a aba.
* Fotos do Sobre: a do canal vem do YouTube e muda sozinha. A do Izael fica em build/data/equipe.json, campo "foto" (o Instagram não deixa outro site buscar a foto automaticamente).
* O site pode ser instalado como aplicativo no celular (manifest.webmanifest e sw.js, criados pelo build.py).

Versão 40 (cartão do canal):
* Cartão do canal na capa e na lateral: banner, foto, inscritos, último vídeo, inscrição e o que o membro ganha. O GitHub atualiza os números e o vídeo a cada 3 horas; se o YouTube não responder, valem os valores fixos de CANAIS no build.py.
* Instagram do Izael no Sobre (build/data/equipe.json).
* Não tem SQL novo nesta versão. O último é o atualizacao-v39.sql.

Versão 41 (visual novo da Arena, esfera na troca de página e tela de carregamento):
* Troca de página: voltou a esfera girando com o fundo amarelo. A página nova já nasce coberta e abre só com CSS, então não espera script.
* Tela de carregamento: voo da esfera sobre um cânion em camadas (desenho próprio, em build/static/assets/av/canion0 a canion2). Aparece na primeira página de cada visita (cerca de 1,5 s na capa e 1 s nas outras) e quando a próxima página demora. Quem desliga animações não vê nenhuma das duas.
* Arena, "Hoje na Arena" da capa, primeiros passos, equipes e cartão do canal redesenhados com os mesmos títulos, painéis e cartões das notícias. A cápsula virou um estojo 3D com sete lugares (estojo.webp, capsula1.webp e a dourada capsula2.webp).
* Fotos de Número 17, Piccolo, Champa, Vados e Zamasu, tiradas de capas dos vídeos do canal (EXTRA_FOTO no chars_extra.py). O Merus não aparece em nenhuma capa, então segue com a letra.
* Não tem SQL novo. O último é o atualizacao-v39.sql.

Versão 42 (perfil, ranking, emblemas e capa):
* Capa: um bloco só, "Jogue e ganhe pontos", com o estojo de cápsulas, os dias seguidos em destaque e três jogos (quiz, batalha e guerreiro do dia) com os pontos à vista. A cápsula abre ali mesmo. Os primeiros passos continuam na Arena e no perfil.
* Ranking: pódio em 3D (podio1 a podio3.webp) com o guerreiro de corpo inteiro de cada um; "Como ganhar pontos" separado por Participando, Todo dia e De vez em quando.
* Perfil: medidor de poder com o próximo nível, números em uma linha, conquistas nas sete esferas.
* Emblemas de nível, Top 10 e equipes em 3D (emb-*.webp em build/static/assets/av).
* Enciclopédia, Séries, Jogos do Quiz e Explore: cartões com arte dos vídeos do canal no lugar da esfera repetida (mapa ARTE no build.py; troque o código do vídeo para trocar a imagem).
* Capa agrupada por assunto: notícias e teorias, canal, comunidade e, por último, o Explore.
* Imagens: notícias e vídeos usam a capa em alta quando a tela pede; os Shorts usam a capa original em pé (oardefault.jpg).
* Celular e tablet conferidos de 320 a 1180 de largura, sem nada passando da borda.
* Montador: no celular o boneco fica visível no topo enquanto a pessoa escolhe as peças.
* Não tem SQL novo. O último é o atualizacao-v39.sql.

## Versão 51: prêmio do Discord, menu Universo e capa

1. No Supabase, rode `supabase/atualizacao-v51.sql` (depois da v50).
2. O código do prêmio é criado e trocado no painel do site, na aba Assinantes. Ele não fica neste repositório porque o repositório é público. Trocou no painel, troque a mensagem no canal de avatares do Discord.
3. Quem digita o código em Monte seu avatar ganha o fundo Explosão de cores.
4. Pop-up do Discord: `popDc`, em `comunidade.js`. Aparece num canto, depois de 45 segundos ou na segunda página, e volta só depois de 14 dias.
5. Menu Universo: lista `UNIVERSO`, no `build.py`. A capa abre com o próximo episódio (`slide_ep`).

## Versão 50: proteção da Comunidade

1. No Supabase, rode `supabase/atualizacao-v50.sql` (depois da v49).
2. A data de post e voto é a do banco. Cada pessoa publica até 5 vezes por minuto e 100 por dia, sem repetir o mesmo texto.
3. O filtro de palavras vale no site (`BAD`, em `comunidade.js`) e no banco (`texto_ruim`). Mudou um, mude o outro.
4. Curtida paga uma vez por pessoa e post. Quem apaga o próprio post devolve os pontos. O teste de Dragon Ball vale 10 pontos por dia.
5. Apelidos da equipe (Rafa PRO, PRO English, Izael, admin) são reservados. Para o Rafael usar o dele: ele cria a conta com outro apelido, um administrador dá o cargo a ele no site e aí ele troca.
6. A biblioteca do Supabase fica em `assets/supabase.js` (versão 2.121.0).
7. Para trocar um título de vídeo só no site, use `TITULO_NO_SITE`, no `build.py`.

## Ajustes de 23/12

- Não precisa de SQL novo.
- Busca: acha páginas de mangá por arco, salas de episódio e recursos do site. Para incluir outro recurso, edite a lista `RECS` no `build.py`.
- Salas "Procuro parceiro" e "Mostre sua estante" com ícone, cor e descrição.
- Atalhos no topo do Quiz e coluna "Participe" no rodapé.
- Convite do Discord no rodapé, na Comunidade, no Duelo e na busca. Para trocar o link, mude a variável `DISCORD` no começo do `build.py`.

## Versão 49: amigos, quiz contra o relógio e opiniões dos fãs

1. No Supabase, rode `supabase/atualizacao-v49.sql` (depois da v48). Sem ele o site funciona, mas amigos, votos e desafio no quiz ficam escondidos ou fechados.
2. Personagens, sagas e votos usam a mesma tabela (`opinioes`). Ninguém vê o voto de ninguém, só os totais.
3. Quando sair o capítulo 105 do mangá, mude o texto de situação em `build/build.py` (procure por "capítulos publicados") e acrescente o arco em `build/fas.py`, na lista `ARCOS`.
4. Jogos e plataformas ficam em `build/fas.py`, na lista `JOGOS`. As datas de jogos vêm de `build/calendario.py`.
5. As salas de episódio são criadas sozinhas para todo episódio com data na lista `EPS`.
6. Login com Discord (opcional): crie um aplicativo em https://discord.com/developers/applications, ligue o Discord no Supabase (Authentication > Sign In / Providers) e troque `SUPABASE_DISCORD` para `true` em `assets/config.js`. A chave secreta do Discord vai só no Supabase.

## Versão 48: duelo de energia

1. No Supabase, rode `supabase/atualizacao-v48.sql` (depois da v47).
2. O duelo fica na Arena: contra 7 bots, contra outra pessoa (sorteio ou desafio pelo apelido) e em equipe.
3. São 5 golpes de 0 a 100. O banco sorteia o adversário, confere a luta e paga os pontos: 5 a 35 na primeira vitória de cada bot, 10 por vitória contra outra pessoa (até 3 por dia) e 10 para quem lutou pela equipe vencedora do dia.
4. Sem o SQL rodado, o site continua funcionando e o duelo fica só no treino com os bots, sem pontos.
5. Arquivos: `assets/duelo.js` e `assets/duelo.css`, carregados só na Arena.

## Versão 47: vitrine do perfil e institucional completo

**Antes de usar:** rode `supabase/atualizacao-v46.sql` e depois `supabase/atualizacao-v47.sql` no SQL Editor do Supabase.

- **Vitrine:** cada pessoa escolhe até 6 conquistas, peças, equipe ou personagem para mostrar no perfil. O perfil também conta visitas.
- **Apagar minha conta:** fica em Perfil, Configurações. O dono do site não apaga por ali.
- **Institucional:** textos em `build/institucional.py` (privacidade, política editorial, termos, direitos autorais, história e assuntos do contato). Mudou um texto legal? Troque também a data em `REVISAO`.
- **Contato:** as mensagens caem no painel, na aba Mensagens.
- **Mídia kit:** `build/static/assets/midia-kit-pro-dragon-hub.pdf` e `media-kit-pro-dragon-hub.pdf`. Os números são de dezembro de 2026.
- **Cookies:** o aviso só aparece quando houver código do AdSense em `config.js`. Para a Europa e o Reino Unido, ligue a mensagem do Google em AdSense, Privacidade e mensagens.

## Versão 46: painel do administrador e comunidade mais viva

**Antes de usar:** no Supabase, SQL Editor, cole `supabase/atualizacao-v46.sql` e clique em Run. Enquanto não rodar, o site continua funcionando como antes.

- **Painel** (menu do seu avatar, só para administradores): visão geral com gráficos, contas (suspender, banir, dar selo, dar admin), denúncias, assinantes, semana, agenda, YouTube, parcerias, bonecos e registro. A trava de quem está suspenso fica no banco, não só na tela.
- **Dono e administradores:** só o dono dá e tira a permissão de administrador.
- **Código de assinante:** crie no painel, em Assinantes, e poste todo mês na aba de membros do canal. Vale 40 dias.
- **Bonecos:** troque o guerreiro da abertura de cada seção pelo painel.
- **Comunidade:** enquete, menção com arroba, reações, imagem (a partir de 50 pontos), denúncia com motivo e pergunta do dia (edite em `build/pergunta.py`).
- **Capa:** guerreiro da semana e teoria da semana.
- **Parcerias:** página nova no lugar de Anuncie; edite os formatos em `build/parceria.py`. As propostas chegam no painel.
- **Não sou robô (Cloudflare Turnstile):** 1) crie o widget na Cloudflare; 2) cole a Site Key em `build/static/assets/config.js`; 3) publique; 4) só então ligue no Supabase, em Authentication, Attack Protection, com a Secret Key.

## Versão 43

* **Rode o arquivo `supabase/atualizacao-v43.sql` no SQL Editor do Supabase.** Precisa da v39 já rodada. Pode rodar mais de uma vez. Enquanto não rodar, o site funciona com a regra antiga da cápsula e a parte do convite fica escondida.
* Lição do dia: passar em uma fase do quiz (7 de 10), nova ou de revisão. Só a lição conta a sequência de dias, e a cápsula só abre depois dela. Batalha, guerreiro e esfera continuam dando pontos.
* Convite de amigo: link pessoal na Arena e na aba Missões do perfil. O amigo precisa criar conta nova, em um aparelho em que ninguém entrou antes, e fazer a lição em 3 dias diferentes. Aí quem chamou ganha 50 pontos e o amigo 30. Limite de 10 amigos por mês. Tudo conferido no banco (tabelas `convites` e `aparelhos`, que ninguém lê pelo site).
* Perfil novo: cena com o guerreiro no palco 3D e a aura na cor do nível, próxima forma em silhueta, o dia da pessoa (cápsula) e a estante com o cartão, as peças raras nos nichos, o personagem favorito e a equipe.
* Imagens 3D novas em `assets/av`: `arena0` a `arena5` (palco por nível), `aura`, `nicho0` e `nicho1`, `esfera1` a `esfera7`.
* Montador: aba Emblema, para escolher qual emblema e moldura mostrar ou nenhum (campo `emb` dentro de `avatar_cfg`; só vale se a pessoa tem direito). O quadrado inteiro das peças exclusivas usa a cor da categoria (roxo para admin).
* Topo: guerreiro maior e menu com retrato, aberto embaixo do botão. Capa: faixa com o guerreiro de quem entrou.
* Janela de criar conta na chegada, só para quem nunca entrou naquele aparelho. Fechou, só volta depois de 3 dias. No celular é uma faixa embaixo, porque o Google penaliza janela que cobre a página inteira.
* Troca de idioma com confirmação. Transições próprias para a comunidade e para o idioma; o resto segue com a esfera.
* Abertura em cena 3D em todas as seções (Notícias, Anime, Mangá, Jogos, Colecionáveis, Teorias, Guias, Personagens, Sagas, Enciclopédia, Vídeos, Calendário, Quiz, Arena, Ranking e Comunidade), cada uma com a sua cor e o seu guerreiro. A lista fica em `CENAS`, no `build.py`, e as imagens são `av/ab-*.webp`.

## Versão 44

* Não precisa de SQL novo (continua valendo o da v43).
* Montador no palco 3D: o fundo escolhido vira o cenário, a aura e o anel seguem o nível, e cada categoria mostra a peça em uso como ícone.
* Pontos subindo na tela sempre que o total da pessoa aumenta, com qualquer ação do site. Ao passar de nível, abre a tela "Você subiu de nível". Quem desliga animações não vê o número subindo.
* Capa: faixa do próximo episódio com a contagem e o palpite do bolão. Sem rodada aberta no bolão, o palpite some e fica só a contagem. Para abrir uma rodada: Comunidade, Modo admin do bolão.
* Matéria: bloco "Teste o que você aprendeu" no fim. Cartões de notícia na cor da categoria.
* Correções: texto das opções do bolão, que aparecia cortado, e estante do administrador com todas as peças.

## Versão 45

* Não precisa de SQL novo.
* Nível de administrador, "Rei de Tudo": acima do Instinto Superior, sem depender de pontos, com palco roxo, cenário de galáxia, aura dourada, emblema de coroa e poder infinito. Vale para toda conta com admin ligado. A posição no ranking continua sendo a dos pontos de verdade. O nome fica em `NV`, no comunidade.js.
* Armários separados: a Roupa 21 e a Saia com bota só aparecem no feminino (lista `SOF`, no avatar.js). Quem tinha uma delas no corpo masculino passa para a peça livre.
* Leveza: folhas médias (`-g`) no lugar das inteiras, avatar de quem está na conta guardado pronto no navegador (`pdh-fig-b` e `pdh-fig-c`), aura como imagem pronta só deslocada, e a página nova espera montar antes de abrir (no máximo 0,9 segundo).
* Transição da comunidade: a mesma esfera das outras, com o fundo azul. Troca de idioma: bandeiras de Portugal e dos Estados Unidos.

