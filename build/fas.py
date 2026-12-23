# Dados e pedaços de página das interações dos fãs (v49)
import re
JOGOS = [
 dict(k='sparking-zero', n='Dragon Ball: Sparking! ZERO', p=['ps', 'xbox', 'pc', 'switch'], ano='2024', mp=1, d=('Lutas em 3D com mais de 180 guerreiros. Tem online e luta local.', '3D battles with over 180 fighters. Online and local play.')),
 dict(k='xenoverse-2', n='Dragon Ball Xenoverse 2', p=['ps', 'xbox', 'pc', 'switch'], ano='2016', mp=1, d=('Crie o seu guerreiro e faça missões paralelas em grupo de três.', 'Create your fighter and run parallel quests in teams of three.')),
 dict(k='gekishin-squadra', n='Dragon Ball Gekishin Squadra', p=['ps', 'pc', 'switch', 'cel'], ano='2025', mp=1, d=('Grátis, 4 contra 4 em equipe.', 'Free to play, 4 on 4 team battles.')),
 dict(k='fighterz', n='Dragon Ball FighterZ', p=['ps', 'xbox', 'pc', 'switch'], ano='2018', mp=1, d=('Luta 2D em trios, com visual de anime.', '2D fights in teams of three, with an anime look.')),
 dict(k='the-breakers', n='Dragon Ball: The Breakers', p=['ps', 'xbox', 'pc', 'switch'], ano='2022', mp=1, d=('Sete sobreviventes tentam fugir de um vilão.', 'Seven survivors try to escape one villain.')),
 dict(k='legends', n='Dragon Ball Legends', p=['cel'], ano='2018', mp=1, d=('Lutas em tempo real com cartas, no celular.', 'Real-time card battles on your phone.')),
 dict(k='kakarot', n='Dragon Ball Z: Kakarot', p=['ps', 'xbox', 'pc', 'switch'], ano='2020', mp=0, d=('RPG que reconta a história de Z. Para jogar sozinho.', 'An RPG that retells the story of Z. Single player.')),
 dict(k='dokkan-battle', n='Dragon Ball Z Dokkan Battle', p=['cel'], ano='2015', mp=0, d=('Junte esferas de energia e monte o seu time, no celular.', 'Link ki spheres and build your team on your phone.')),
 dict(k='xenoverse-3', n='Dragon Ball Xenoverse 3', p=['ps', 'xbox', 'pc'], ano='2027', mp=0, d=('Ainda sem dia de lançamento. História em West City, na Era 1000.', 'No release day yet. Set in West City, Age 1000.')),
]
PLAT = [('ps', 'PlayStation'), ('xbox', 'Xbox'), ('pc', 'PC (Steam)'), ('switch', 'Nintendo Switch'), ('cel', ('Celular', 'Mobile'))]
MXA = [
 ('batalha-dos-deuses', ('Batalha dos Deuses', 'Battle of Gods'), ('O anime de 2015 leva 14 episódios para contar o despertar de Beerus.', 'The 2015 anime takes 14 episodes to tell the story of Beerus waking up.'), ('O mangá resume a chegada de Beerus nos primeiros capítulos e parte logo para o torneio de Champa.', 'The manga sums up Beerus\'s arrival in its first chapters and moves straight to Champa\'s tournament.')),
 ('universo-6', ('Torneio do Universo 6', 'Universe 6 Tournament'), ('Contra Hit, Goku junta o Kaioken ao Super Saiyajin Blue.', 'Against Hit, Goku combines Kaioken with Super Saiyan Blue.'), ('Goku alterna entre o Super Saiyajin Deus e o Blue para gastar menos energia.', 'Goku switches between Super Saiyan God and Blue to save energy.')),
 ('trunks-do-futuro', ('Trunks do Futuro', 'Future Trunks'), ('Trunks corta Zamasu com a espada carregada de energia antes de Zeno aparecer.', 'Trunks cuts Zamasu down with an energy-charged sword before Zeno shows up.'), ('Não existe a espada de energia, e o fim fica nas mãos de Zeno.', 'There is no energy sword, and the ending is left to Zeno.')),
 ('torneio-do-poder', ('Torneio do Poder', 'Tournament of Power'), ('São 55 episódios, com espaço para quase todos os guerreiros. Goku é quem vence Kefla.', 'It runs for 55 episodes, with room for almost every fighter. Goku is the one who beats Kefla.'), ('A luta é bem mais curta, e quem tira Kefla da arena é Gohan.', 'It is much shorter, and Gohan is the one who takes Kefla out of the ring.')),
]
ARCOS = [
 ('batalha-dos-deuses', 'battle-of-gods', ('Batalha dos Deuses', 'Battle of Gods'), '1', '4', '2015', ('Beerus acorda e vem à Terra atrás do Super Saiyajin Deus.', 'Beerus wakes up and comes to Earth looking for the Super Saiyan God.'), ['beerus', 'whis', 'goku']),
 ('universo-6', 'universe-6', ('Torneio do Universo 6', 'Universe 6 Tournament'), '5', '13', '2015', ('Champa desafia o irmão, e os universos 6 e 7 disputam as Super Esferas.', 'Champa challenges his brother, and Universes 6 and 7 fight over the Super Dragon Balls.'), ['champa', 'vados', 'beerus', 'vegeta']),
 ('trunks-do-futuro', 'future-trunks', ('Trunks do Futuro', 'Future Trunks'), '14', '26', '2016', ('Trunks volta pedindo ajuda contra Goku Black e Zamasu.', 'Trunks returns asking for help against Goku Black and Zamasu.'), ['zamasu', 'vegetto', 'goku', 'vegeta']),
 ('torneio-do-poder', 'tournament-of-power', ('Torneio do Poder', 'Tournament of Power'), '27', '42', '2017', ('Oito universos lutam, e quem perde é apagado por Zeno.', 'Eight universes fight, and Zeno erases the losers.'), ['jiren', 'zeno', 'numero-17', 'freeza', 'caulifla']),
 ('prisioneiro-da-patrulha', 'galactic-patrol-prisoner', ('Prisioneiro da Patrulha Galáctica', 'Galactic Patrol Prisoner'), '42', '67', '2018', ('Moro foge da prisão e devora a energia dos planetas. É o arco que vai virar anime.', 'Moro breaks out of prison and devours the energy of planets. This is the arc becoming an anime.'), ['merus', 'goku', 'vegeta', 'daishinkan']),
 ('granola', 'granolah', ('Granola, o Sobrevivente', 'Granolah the Survivor'), '68', '87', '2021', ('O último cerealiano quer vingança, e no fim Black Freeza derruba todo mundo.', 'The last Cerealian wants revenge, and in the end Black Frieza takes everyone down.'), ['bardock', 'freeza', 'vegeta', 'goku']),
 ('super-hero', 'super-hero', ('Super Hero', 'Super Hero'), '88', '103', '2022', ('Goten e Trunks viram heróis, e Gohan e Piccolo enfrentam a Red Ribbon.', 'Goten and Trunks become heroes, and Gohan and Piccolo face the Red Ribbon.'), ['gohan', 'piccolo']),
 ('capitulo-104', 'chapter-104', ('Capítulo especial 104', 'Special chapter 104'), '104', '104', '2025', ('Uma história fechada, publicada em 20 de fevereiro de 2025, durante a pausa.', 'A standalone story, published on February 20, 2025, during the break.'), ['gohan']),
]
HISTORIA = [
 ('Goku chama a Nuvem Voadora e ela não vem. No lugar dela cai do céu uma cápsula sem número.', 'Goku calls the Flying Nimbus and it does not come. Instead, a capsule with no number falls from the sky.'),
 ('Beerus acorda antes da hora porque sentiu um cheiro que não conhecia. Whis finge que não sabe de nada.', 'Beerus wakes up early because of a smell he has never known. Whis pretends he has no idea.'),
 ('Vegeta perde uma luta para alguém que não levantou a mão. À noite, ele volta sozinho ao lugar.', 'Vegeta loses a fight to someone who never raised a hand. That night, he goes back alone.'),
 ('As sete esferas são reunidas, o céu escurece, mas quem aparece não é Shenlong.', 'All seven balls are gathered, the sky goes dark, but it is not Shenlong who appears.'),
 ('Piccolo recebe uma carta de Namekusei com a própria letra. A data é de cem anos atrás.', 'Piccolo gets a letter from Namek in his own handwriting. It is dated one hundred years ago.'),
 ('Zeno pede para brincar de esconde-esconde e, pela primeira vez, ninguém consegue encontrá-lo.', 'Zeno asks to play hide and seek and, for the first time, nobody can find him.'),
 ('Gohan está dando aula quando o quadro começa a responder ao que ele escreve.', 'Gohan is teaching a class when the board starts writing back.'),
 ('Freeza bate na porta da Corporação Cápsula com flores na mão e um pedido de desculpas.', 'Frieza knocks on Capsule Corporation\'s door with flowers in hand and an apology.'),
 ('Na Sala do Tempo, Trunks encontra uma marca na parede contando dias. São mais dias do que ele esteve lá.', 'In the Hyperbolic Time Chamber, Trunks finds tally marks on the wall. There are more days than he spent there.'),
 ('Broly planta uma árvore no planeta vazio. Uma semana depois, há pegadas em volta dela.', 'Broly plants a tree on his empty planet. A week later, there are footprints around it.'),
 ('O Mestre Kame perde os óculos, e quem os encontra passa a ver o ki de todo mundo.', 'Master Roshi loses his sunglasses, and whoever finds them starts seeing everyone\'s ki.'),
 ('Um menino vence Goku no par ou ímpar dez vezes seguidas. Whis para de comer para assistir.', 'A boy beats Goku at odds and evens ten times in a row. Whis stops eating to watch.'),
]
def frases(corpo, n=3):
    secs = re.split(r'\n*## ', corpo); out = []
    for k, s_ in enumerate(secs[1:] + secs[:1]):
        t = s_.split('\n', 1)[1] if k < len(secs) - 1 and '\n' in s_ else s_
        t = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', re.sub(r'\*\*|^[-*] ', '', t.strip()))
        f = re.split(r'(?<=[.!?])\s', t)[0].strip()
        if 40 <= len(f) <= 215 and f[-1] in '.!?' and f not in out: out.append(f)
        if len(out) == n: break
    return out if len(out) >= 2 else []
def slug(t): return re.sub(r'[^a-z0-9]+', '-', t.lower().replace('’', '').replace('‘', '')).strip('-')
