"""Título e descrição que o Google mostra. O título da página em si não muda, só o da aba e o da busca."""
import re
M = ' | PRO Dragon Hub'
TIT = {
 'pt/anime.html': 'Anime de Dragon Ball: séries, guias e novidades' + M, 'en/anime.html': 'Dragon Ball anime: series, guides and updates' + M,
 'pt/arena.html': 'Arena: jogo de luta e desafios de Dragon Ball' + M, 'en/arena.html': 'Arena: Dragon Ball fighting game and dailies' + M,
 'pt/contato.html': 'Contato: fale com a equipe' + M, 'en/contact.html': 'Contact: talk to the team' + M,
 'pt/guias.html': 'Guias de Dragon Ball: por onde começar' + M, 'en/guides.html': 'Dragon Ball guides: where to start' + M,
 'pt/jogos.html': 'Jogos de Dragon Ball: notícias e lançamentos' + M, 'en/games.html': 'Dragon Ball games: news and releases' + M,
 'pt/manga.html': 'Mangá de Dragon Ball Super: arcos e capítulos' + M, 'en/manga.html': 'Dragon Ball Super manga: arcs and chapters' + M,
 'pt/quiz.html': 'Quiz de Dragon Ball: teste o que você sabe' + M, 'en/quiz.html': 'Dragon Ball quiz: test what you know' + M,
 'pt/sagas.html': 'Sagas de Dragon Ball em ordem da história' + M, 'en/sagas.html': 'Dragon Ball sagas in story order' + M,
 'pt/teorias.html': 'Teorias de Dragon Ball do canal Rafa PRO' + M, 'pt/videos.html': 'Vídeos de Dragon Ball do canal Rafa PRO' + M,
 'en/videos.html': 'Dragon Ball videos from PRO English' + M, 'en/news.html': 'Dragon Ball news, analysis and theories' + M,
 'pt/noticias/arcos-depois-de-beerus-patrulha-granola-black-freeza.html': 'Depois de Beerus: Granola, Super Hero e Black Freeza vêm aí?',
 'pt/noticias/beerus-ep6-fim-batalha-dos-deuses.html': 'Dragon Ball Super: Beerus episódio 6: o que muda no episódio 7',
 'pt/noticias/beerus-estreia-beerus-whis-assustadores.html': 'Dragon Ball Super: Beerus deixou Beerus e Whis assustadores',
 'pt/noticias/calendario-beerus-patrulha-galactica.html': 'Dragon Ball Super voltou: Beerus e Patrulha Galáctica, o que se sabe',
 'pt/noticias/dbs-beerus-calendario-dezembro.html': 'Dragon Ball Super: Beerus tem pausa: quando saem os episódios',
 'pt/noticias/dbs-beerus-sucesso-streaming.html': 'Dragon Ball Super: Beerus passa Solo Leveling no streaming',
 'pt/noticias/goku-forma-angelical-patrulha.html': 'Goku vai virar anjo? A teoria da forma angelical',
 'pt/noticias/goku-mais-maduro-beerus-patrulha.html': 'Goku mais maduro: o que mostram os trailers de Beerus',
 'pt/noticias/guia-ordem-para-assistir-dragon-ball.html': 'Ordem para assistir Dragon Ball: séries e filmes (2026)',
 'pt/noticias/legends-festival-2026-gohan-beast-piccolo.html': 'Legends Festival 2026: Gohan Beast e Piccolo Laranja em dupla',
 'pt/noticias/passado-de-beerus-o-que-se-sabe.html': 'O passado de Beerus pode aparecer em Dragon Ball Super: Beerus',
 'pt/noticias/trailer-beerus-anime-x-manga.html': 'Trailer de Dragon Ball Super: Beerus corrige a saga do anime?',
 'pt/noticias/xenoverse-2-ps-plus-dezembro.html': 'Dragon Ball Xenoverse 2 está no PS Plus de dezembro',
 'pt/noticias/xenoverse-3-tudo-que-se-sabe.html': 'Dragon Ball Xenoverse 3: tudo o que se sabe do jogo de 2027',
 'en/news/beerus-x-black-freeza.html': 'Would Beerus fear Black Frieza? What the manga lets us answer',
 'en/news/calendario-beerus-patrulha-galactica.html': 'Dragon Ball Super is back: Beerus and Galactic Patrol explained',
 'en/news/dbs-beerus-calendario-dezembro.html': 'Dragon Ball Super: Beerus New Year break: next episode dates',
 'en/news/dbs-beerus-sucesso-streaming.html': 'Dragon Ball Super: Beerus beats Solo Leveling on streaming',
 'en/news/legends-festival-2026-gohan-beast-piccolo.html': 'Legends Festival 2026: Beast Gohan and Orange Piccolo team up',
 'en/news/xenoverse-2-ps-plus-dezembro.html': "Dragon Ball Xenoverse 2 is in December's PS Plus",
}
TIT.update({'pt/noticias/beerus-x-black-freeza.html': 'Beerus teria medo de Black Freeza? O que o mangá responde',
 'pt/noticias/calendario-beerus-patrulha-galactica.html': 'Dragon Ball Super voltou: Beerus e Patrulha Galáctica explicados',
 'pt/noticias/freeza-plano-reinar-acima-de-zeno.html': 'O plano de Freeza contra Zeno: reinar acima de todos'})
DES = {
 'pt/manga/prisioneiro-da-patrulha.html': 'Moro foge da prisão e devora a energia dos planetas. É o arco que vai virar anime. Veja os capítulos no mangá de Dragon Ball Super.',
 'pt/index.html': None,
 '404.html': 'O endereço não existe mais ou foi digitado errado. Volte ao início do PRO Dragon Hub para ler as notícias de Dragon Ball.',
 'en/index.html': 'Dragon Ball news, analysis, theories, quizzes and a live fighting Arena, made with the PRO English channel.',
 'pt/sobre.html': 'Conheça o PRO Dragon Hub, o portal de Dragon Ball dos canais Rafa PRO e PRO English: quem faz, como funciona e a história até aqui.',
 'en/about.html': 'Meet PRO Dragon Hub, the Dragon Ball portal from the Rafa PRO and PRO English channels: who makes it, how it works and its story so far.',
 'pt/autor/rafa-pro.html': 'Rafa PRO é o canal brasileiro de Dragon Ball por trás do portal. Veja todas as matérias, análises e teorias feitas a partir dos vídeos.',
 'en/author/pro-english.html': 'PRO English is the Dragon Ball channel behind the portal in English. See every story, analysis and theory based on its videos.',
 'pt/anime.html': 'Dragon Ball Super: Beerus, Daima, GT e todas as séries do anime: guias, ordem para assistir, próximo episódio e vídeos do canal.',
 'en/anime.html': 'Dragon Ball Super: Beerus, Daima, GT and every anime series: guides, watch order, the next episode and channel videos.',
 'pt/colecionaveis.html': 'Figuras, mangás, jogos e presentes de Dragon Ball para a sua coleção, com busca por personagem e a sua estante para marcar o que já tem.',
 'en/collectibles.html': 'Dragon Ball figures, manga, games and gifts for your collection, with search by character and your own shelf to track what you have.',
 'pt/direitos-autorais.html': 'De quem são as imagens e os personagens de Dragon Ball usados no PRO Dragon Hub e como pedir a remoção de um conteúdo.',
 'pt/excluir-conta.html': 'Como excluir a sua conta do PRO Dragon Hub, o que é apagado na hora e como pedir a exclusão mesmo sem conseguir entrar.',
 'en/delete-account.html': 'How to delete your PRO Dragon Hub account, what is removed right away and how to request deletion if you cannot sign in.',
 'en/copyright.html': 'Who owns the Dragon Ball images and characters used on PRO Dragon Hub, and how to ask for content to be removed.',
 'pt/dragon-ball-super-beerus.html': 'Guia de Dragon Ball Super: Beerus: contagem para o próximo episódio, lista de episódios com data e onde assistir no Brasil.',
 'en/dragon-ball-super-beerus.html': 'Dragon Ball Super: Beerus guide: countdown to the next episode, episode list with dates and where to watch.',
 'pt/politica-editorial.html': 'Como o PRO Dragon Hub escolhe, confere e corrige o que publica: fontes, vazamentos, teorias, spoilers e publicidade.',
 'en/editorial-policy.html': 'How PRO Dragon Hub chooses, checks and corrects what it publishes: sources, leaks, theories, spoilers and advertising.',
 'pt/guias.html': 'Guias de Dragon Ball para começar do jeito certo: ordem para assistir, episódios de Beerus, sagas e fichas dos personagens.',
 'en/guides.html': 'Dragon Ball guides to start the right way: watch order, Beerus episodes, sagas and character profiles.',
 'pt/jogos.html': 'Sparking! ZERO, Xenoverse, Legends, Dokkan e os próximos jogos de Dragon Ball: notícias, datas e onde jogar em cada plataforma.',
 'en/games.html': 'Sparking! ZERO, Xenoverse, Legends, Dokkan and upcoming Dragon Ball games: news, dates and where to play on each platform.',
 'pt/jogos/celular.html': 'Os jogos de Dragon Ball para Android e iPhone: Legends, Dokkan Battle e Gekishin Squadra. Todos são grátis para baixar.',
 'en/games/mobile.html': 'Dragon Ball games for Android and iPhone: Legends, Dokkan Battle and Gekishin Squadra. All of them are free to download.',
 'en/games/nintendo-switch.html': 'Dragon Ball games for Nintendo Switch and Switch 2: what each one offers and where to buy, at home or on the go.',
 'pt/quiz/qual-guerreiro-voce-seria.html': 'Responda 8 perguntas rápidas e descubra qual personagem de Dragon Ball tem mais a ver com você. Dá para baixar a imagem do resultado.',
 'en/quiz/which-fighter-are-you.html': 'Answer 8 quick questions and find out which Dragon Ball character matches you best. You can download an image of your result.',
 'pt/sagas.html': 'Todas as sagas de Dragon Ball, Z, Daima e Super na ordem da história. Marque as que já assistiu e dê a sua nota.',
 'en/sagas.html': 'Every Dragon Ball, Z, Daima and Super arc in story order. Mark the ones you have watched and rate them.',
 'pt/manga/capitulo-104.html': 'O capítulo especial 104 do mangá de Dragon Ball Super: a história avulsa publicada em 20 de fevereiro de 2025, durante a pausa.',
 'en/manga/chapter-104.html': 'Special chapter 104 of the Dragon Ball Super manga: a standalone story published on February 20, 2025, during the break.',
 'pt/termos.html': 'Regras de uso do site e da comunidade do PRO Dragon Hub: contas, pontos, publicações, denúncias e banimento.',
 'en/terms.html': 'Rules for using the PRO Dragon Hub site and community: accounts, points, posts, reports and bans.',
}
def titulo(path, title, cheio):
    if path in TIT: return TIT[path]
    if path.startswith(('pt/manga/', 'en/manga/')): title = title.replace(': o arco no mangá', ' no mangá').replace(': the arc in the', ' in the'); cheio = title + M
    return cheio if len(cheio) <= 65 or not title else title
def resumo(path, title, desc, L):
    if DES.get(path): return DES[path]
    nome = re.sub(r'^(Quem é|Who is) ', '', title.split(':')[0])
    if path.startswith(('pt/personagens/', 'en/characters/')) and len(desc) < 90:
        return desc.rstrip('.') + (f'. Veja a ficha, a história e os vídeos de {nome} em Dragon Ball.' if L == 'pt' else f'. See the profile, story and videos of {nome} in Dragon Ball.')
    if path.startswith(('pt/manga/', 'en/manga/')) and len(desc) < 95:
        return desc.rstrip('.') + (f'. Os capítulos do arco {nome} no mangá de Dragon Ball Super.' if L == 'pt' else f'. The chapters of the {nome} arc in the Dragon Ball Super manga.')
    if len(desc) > 165:   # corta na última frase que cabe
        c = ''
        for f in re.split(r'(?<=[.!?]) ', desc):
            if len(c) + len(f) + 1 > 160: break
            c = (c + ' ' + f).strip()
        if len(c) >= 70: return c
        return desc[:157].rsplit(' ', 1)[0].rstrip(',;:') + '...'
    return desc
