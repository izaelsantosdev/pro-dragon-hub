# Personagens sem foto revisada (aparecem com arte própria do site, sem imagem de terceiros).
# Textos escritos pelo PRO Dragon Hub, conferidos com a Dragon Ball Wiki Brasil (Fandom), que fica como fonte.
FANDOM = 'https://dragonball.fandom.com/pt-br/wiki/'
FANDOM_SLUG = {'goku': 'Goku', 'vegeta': 'Vegeta', 'beerus': 'Beerus', 'whis': 'Whis', 'freeza': 'Freeza', 'daishinkan': 'Sumo_Sacerdote',
               'gohan': 'Gohan', 'gogeta': 'Gogeta', 'caulifla': 'Caulifla', 'vegetto': 'Vegetto', 'broly': 'Broly', 'majin-boo': 'Majin_Boo',
               'gomah': 'Goma', 'shenlong': 'Shenlong', 'piccolo': 'Piccolo', 'bardock': 'Bardock', 'champa': 'Champa', 'vados': 'Vados',
               'zalama': 'Zalama', 'merus': 'Merus', 'zamasu': 'Zamasu', 'jiren': 'Jiren', 'numero-17': 'Androide_17'}

# (chave, nome, descrição PT, descrição EN, fatos, regex dos vídeos, cor, seções)
EXTRA = [
 ('piccolo', 'Piccolo', 'Namekuseijin que foi de inimigo a mentor de Gohan.', 'The Namekian who went from enemy to Gohan\'s mentor.',
  [('Raça', 'Race', 'Namekuseijin', 'Namekian'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'Dragon Ball, saga do Rei Piccolo', 'Dragon Ball, King Piccolo saga')],
  r'piccolo', '#2f9b3b', [
   ('Quem é Piccolo', 'Who is Piccolo',
    'Piccolo nasceu do Rei Piccolo, o vilão que Goku derrotou no clássico, e chegou ao Torneio de Artes Marciais querendo vingança. Em Z, ele se une a Goku contra Raditz e acaba virando o grande mestre de Gohan.\n\nAo longo da série ele se funde com Nail e depois com Kami, e em Dragon Ball Super: Super Hero (2022) ganha a forma Piccolo Laranja.',
    'Piccolo was born from King Piccolo, the villain Goku beat in the original series, and entered the martial arts tournament seeking revenge. In Z he teams up with Goku against Raditz and becomes Gohan\'s great teacher.\n\nAlong the way he fuses with Nail and later with Kami, and in Dragon Ball Super: Super Hero (2022) he gains his Orange Piccolo form.')]),
 ('bardock', 'Bardock', 'O pai de Goku, guerreiro Saiyajin de classe baixa.', 'Goku\'s father, a low-class Saiyan warrior.',
  [('Raça', 'Race', 'Saiyajin', 'Saiyan'), ('Família', 'Family', 'Pai de Goku e Raditz', 'Father of Goku and Raditz'), ('Estreia', 'Debut', 'Especial Bardock, o Pai de Goku (1990)', 'Bardock: The Father of Goku special (1990)')],
  r'bardock', '#7a2a2a', [
   ('Quem é Bardock', 'Who is Bardock',
    'Bardock é um Saiyajin de classe baixa, pai de Raditz e de Goku. No especial de 1990, ele percebe a traição de Freeza e enfrenta o tirano sozinho na destruição do planeta Vegeta.\n\nEm Dragon Ball Super: Broly (2018), com história de Akira Toriyama, ele e a esposa, Gine, desconfiam de Freeza e mandam o pequeno Kakarotto para a Terra, salvando o filho.',
    'Bardock is a low-class Saiyan, father of Raditz and Goku. In the 1990 special he uncovers Frieza\'s betrayal and faces the tyrant alone as planet Vegeta is destroyed.\n\nIn Dragon Ball Super: Broly (2018), written by Akira Toriyama, he and his wife Gine distrust Frieza and send little Kakarot to Earth, saving their son.')]),
 ('champa', 'Champa', 'Deus da Destruição do Universo 6 e irmão gêmeo de Beerus.', 'God of Destruction of Universe 6 and Beerus\'s twin brother.',
  [('Cargo', 'Role', 'Deus da Destruição', 'God of Destruction'), ('Universo', 'Universe', '6', '6'), ('Estreia', 'Debut', 'Dragon Ball Super', 'Dragon Ball Super')],
  r'champa', '#7b4fb3', [
   ('Quem é Champa', 'Who is Champa',
    'Champa cuida da destruição do Universo 6, o gêmeo do Universo 7. É irmão de Beerus, parecido com ele, mas mais gordo, e os dois vivem competindo, principalmente quando o assunto é comida.\n\nFoi ele quem propôs o torneio entre os Universos 6 e 7, com as Super Esferas do Dragão como prêmio. A anja Vados é sua mestra e assistente.',
    'Champa handles destruction in Universe 6, the twin of Universe 7. He is Beerus\'s brother, similar but chubbier, and the two are always competing, especially about food.\n\nHe proposed the tournament between Universes 6 and 7, with the Super Dragon Balls as the prize. The angel Vados is his teacher and attendant.')]),
 ('vados', 'Vados', 'Anja do Universo 6, irmã de Whis.', 'Angel of Universe 6, Whis\'s sister.',
  [('Cargo', 'Role', 'Anjo', 'Angel'), ('Universo', 'Universe', '6', '6'), ('Família', 'Family', 'Filha do Grande Sacerdote', 'Daughter of the Grand Priest')],
  r'vados', '#2a6fd6', [
   ('Quem é Vados', 'Who is Vados',
    'Vados é a anja do Universo 6, mestra e assistente de Champa. Como os outros anjos, é filha do Grande Sacerdote, e é irmã mais velha de Whis.\n\nCalma e bem-humorada, ela costuma provocar o irmão e acompanha Champa em todas as disputas contra o Universo 7.',
    'Vados is the angel of Universe 6, Champa\'s teacher and attendant. Like the other angels she is a daughter of the Grand Priest, and she is Whis\'s older sister.\n\nCalm and playful, she likes to tease her brother and follows Champa through every rivalry with Universe 7.')]),
 ('zalama', 'Zalama', 'O Deus Dragão que criou as Super Esferas do Dragão.', 'The Dragon God who created the Super Dragon Balls.',
  [('Tipo', 'Type', 'Deus Dragão', 'Dragon God'), ('Criação', 'Creation', 'Super Esferas do Dragão', 'Super Dragon Balls'), ('Aparece em', 'Appears in', 'Mangá de Dragon Ball Super', 'Dragon Ball Super manga')],
  r'zarama|zalama', '#c99500', [
   ('Quem é Zalama', 'Who is Zalama',
    'Zalama é o Deus Dragão que criou as Super Esferas do Dragão, do tamanho de planetas, espalhadas pelos Universos 6 e 7. No mangá de Dragon Ball Super, as esferas comuns, como as da Terra e as de Namekusei, seriam imitações das dele.\n\nComo quase nada foi mostrado sobre ele, Zalama virou um dos temas preferidos de teorias no canal.',
    'Zalama is the Dragon God who created the planet-sized Super Dragon Balls, scattered across Universes 6 and 7. In the Dragon Ball Super manga, the regular balls, like Earth\'s and Namek\'s, are said to be copies of his.\n\nSince almost nothing has been shown about him, Zalama became one of the channel\'s favorite theory topics.')]),
 ('merus', 'Merus', 'Anjo infiltrado na Patrulha Galáctica e mestre de Goku no mangá.', 'An angel undercover in the Galactic Patrol and Goku\'s teacher in the manga.',
  [('Cargo', 'Role', 'Anjo, agente da Patrulha Galáctica', 'Angel, Galactic Patrol agent'), ('Estreia', 'Debut', 'Mangá, arco de Moro', 'Manga, Moro arc'), ('Treinou', 'Trained', 'Goku no Instinto Superior', 'Goku in Ultra Instinct')],
  r'merus|meerus', '#4aa3c7', [
   ('Quem é Merus', 'Who is Merus',
    'Merus parece um agente comum da Patrulha Galáctica, mas é um anjo treinado pelo Grande Sacerdote e mandado para viver entre os mortais. Ele chega a ser o melhor patrulheiro da tropa.\n\nNo arco de Moro do mangá, Merus treina Goku para controlar o Instinto Superior e, ao interferir diretamente na luta, quebra a regra mais séria dos anjos.',
    'Merus looks like an ordinary Galactic Patrol agent, but he is an angel trained by the Grand Priest and sent to live among mortals. He becomes the Patrol\'s top officer.\n\nIn the manga\'s Moro arc, Merus trains Goku to control Ultra Instinct and, by stepping directly into the fight, breaks the angels\' most serious rule.')]),
 ('zamasu', 'Zamasu', 'O aprendiz de Supremo Senhor Kaioh que virou Goku Black.', 'The Supreme Kai apprentice who became Goku Black.',
  [('Cargo', 'Role', 'Aprendiz de Supremo Senhor Kaioh', 'Supreme Kai apprentice'), ('Universo', 'Universe', '10', '10'), ('Estreia', 'Debut', 'Dragon Ball Super, saga de Trunks do Futuro', 'Dragon Ball Super, Future Trunks saga')],
  r'zamasu|goku black', '#3a3a3a', [
   ('Quem é Zamasu', 'Who is Zamasu',
    'Zamasu era aprendiz de Supremo Senhor Kaioh no Universo 10 e passou a odiar os mortais. Usando as Super Esferas do Dragão, roubou o corpo de Goku e virou Goku Black, enquanto outra versão dele ganhou a imortalidade.\n\nNa linha do tempo de Trunks, os dois se fundem com os brincos Potara. A ameaça só acaba quando o Zeno daquele futuro apaga o universo inteiro.',
    'Zamasu was a Supreme Kai apprentice in Universe 10 who came to hate mortals. Using the Super Dragon Balls he stole Goku\'s body and became Goku Black, while another version of him gained immortality.\n\nIn Trunks\'s timeline the two fuse with the Potara earrings. The threat only ends when that future\'s Zeno erases the whole universe.')]),
 ('jiren', 'Jiren', 'O guerreiro mais forte do Universo 11 no Torneio do Poder.', 'Universe 11\'s strongest fighter in the Tournament of Power.',
  [('Equipe', 'Team', 'Tropa do Orgulho', 'Pride Troopers'), ('Universo', 'Universe', '11', '11'), ('Estreia', 'Debut', 'Dragon Ball Super, Torneio do Poder', 'Dragon Ball Super, Tournament of Power')],
  r'jiren', '#b3122a', [
   ('Quem é Jiren', 'Who is Jiren',
    'Jiren faz parte da Tropa do Orgulho, os defensores da justiça do Universo 11, e chegou ao Torneio do Poder com uma força acima até de alguns deuses. Foi contra ele que Goku chegou ao Instinto Superior.\n\nNo fim do torneio, ele é eliminado por Goku e Freeza juntos, e o Número 17 garante a vitória do Universo 7.',
    'Jiren belongs to the Pride Troopers, Universe 11\'s defenders of justice, and arrived at the Tournament of Power stronger than some gods. Against him, Goku reached Ultra Instinct.\n\nAt the end of the tournament he is knocked out by Goku and Frieza together, and Android 17 secures the win for Universe 7.')]),
 ('numero-17', 'Número 17', 'O androide que venceu o Torneio do Poder.', 'The android who won the Tournament of Power.',
  [('Tipo', 'Type', 'Androide (humano modificado)', 'Android (modified human)'), ('Família', 'Family', 'Irmão gêmeo da Número 18', 'Twin brother of Android 18'), ('Estreia', 'Debut', 'Dragon Ball Z, saga dos Androides', 'Dragon Ball Z, Android saga')],
  r'\b17\b|androide 17|android 17', '#1f63c4', [
   ('Quem é o Número 17', 'Who is Android 17',
    'O Número 17 é um humano transformado em androide pelo Dr. Gero, irmão gêmeo da Número 18. Em Z, aparece como vilão na saga dos Androides; em Super, vive como guarda-florestal numa ilha.\n\nNo Torneio do Poder ele é o último de pé, e com as Super Esferas pede a volta de todos os universos apagados.',
    'Android 17 is a human turned into an android by Dr. Gero, twin brother of Android 18. In Z he shows up as a villain in the Android saga; in Super he works as a park ranger on an island.\n\nIn the Tournament of Power he is the last one standing, and he uses the Super Dragon Balls to bring back every erased universe.')]),
]

# Fotos revisadas (capas dos canais sem texto). Quem não está aqui aparece com o símbolo de cor.
EXTRA_FOTO = {'bardock': ('OExslYY7RXo', '50% 35%'), 'jiren': ('VqrT51FV-r8', '32% 45%'), 'zalama': ('YyAEGDHBPdA', '22% 45%'),
 # terceiro campo: aproximação da imagem (zoom, ponto fixo na horizontal e na vertical)
 'numero-17': ('Klso8yrGq1w', '37% 50%', '2.88 50% 54%'), 'piccolo': ('Klso8yrGq1w', '100% 50%', '2.3 100% 12%'), 'champa': ('sLbx8h48nr4', '19% 50%', '1.45 50% 100%'),
 'vados': ('5LsYrIXE-3Q', '90% 45%'), 'zamasu': ('QWT3wFb6XZw', '100% 45%', '2 100% 4%')}

# Categorias da página de personagens
CATEGORIAS = [
 ('saiyajins', 'Saiyajins', 'Saiyans', ['goku', 'vegeta', 'gohan', 'gogeta', 'vegetto', 'broly', 'caulifla', 'bardock']),
 ('deuses', 'Deuses, anjos e o Rei de Tudo', 'Gods, angels and the King of All', ['beerus', 'whis', 'zeno', 'daishinkan', 'champa', 'vados', 'merus', 'zalama']),
 ('viloes', 'Vilões', 'Villains', ['freeza', 'majin-boo', 'gomah', 'zamasu']),
 ('aliados', 'Aliados, rivais e o dragão', 'Allies, rivals and the dragon', ['piccolo', 'numero-17', 'jiren', 'shenlong']),
]

# fichas novas (Bulma e Sorbet) e as artes de cada personagem
FOTO_DBS = {'goku': ('dbs_goku___', '50% 30%'), 'vegeta': ('dbs_vegeta_', '61% 30%'), 'beerus': ('dbs_beerus_', '36% 20%'), 'whis': ('dbs_whis___', '50% 20%'), 'freeza': ('dbs_freeza_', '53% 20%'),
            'zeno': ('dbs_zeno___', '53% 30%'), 'daishinkan': ('dbs_daishin', '5% 30%'), 'gohan': ('dbs_gohan__', '50% 30%'), 'broly': ('dbs_broly__', '50% 20%'), 'shenlong': ('dbs_shenron', '74% 40%'),
            'vegetto': ('dbs_vegetto', '52% 20%'), 'caulifla': ('dbs_caulif_', '55% 40%'), 'majin-boo': ('dbs_boo____', '55% 15%'), 'gomah': ('dbs_gomah__', '53% 25%')}
EXTRA += [
 ('bulma', 'Bulma', 'Cientista da Corporação Cápsula e inventora do Radar do Dragão.', 'Capsule Corporation scientist and inventor of the Dragon Radar.',
  [('Raça', 'Race', 'Humana', 'Human'), ('Família', 'Family', 'Esposa de Vegeta, mãe de Trunks e Bra', 'Wife of Vegeta, mother of Trunks and Bulla'), ('Estreia', 'Debut', 'Dragon Ball, capítulo 1 (1984)', 'Dragon Ball, chapter 1 (1984)')],
  r'bulma', '#1f8fc4', [
   ('Quem é Bulma', 'Who is Bulma',
    'É com Bulma que Dragon Ball começa. Ela encontra Goku na montanha enquanto procura as Esferas do Dragão com o radar que ela mesma construiu, e os dois saem em viagem pelo mundo.\n\nFilha do dono da Corporação Cápsula, ela resolve com tecnologia o que os outros resolvem na luta: naves, radares e consertos passam pelas mãos dela. Em Z, forma família com Vegeta e tem Trunks. Bra, a caçula, nasce em Super.',
    'Dragon Ball starts with Bulma. She runs into Goku in the mountains while hunting for the Dragon Balls with a radar she built herself, and the two set off around the world.\n\nThe daughter of Capsule Corporation\'s owner, she solves with technology what everyone else solves by fighting: ships, radars and repairs all go through her hands. In Z she starts a family with Vegeta and has Trunks. Bulla, the youngest, is born in Super.', 'bulma2', 'Bulma confere o Radar do Dragão no laboratório', 'Bulma checks the Dragon Radar in her lab'),
   ('A festa de Beerus', 'Beerus at the party',
    'É no aniversário dela, a bordo de um navio, que Beerus aparece para conhecer os guerreiros da Terra. A festa vai bem enquanto há comida nova para provar, até uma briga por pudim estragar tudo.\n\nMesmo sem poder de luta, Bulma enfrenta o Deus da Destruição e dá um tapa nele. Beerus revida, e é aí que Vegeta perde a cabeça.',
    'Her birthday, held on a ship, is where Beerus shows up to meet Earth\'s fighters. The party goes well as long as there is new food to try, until a fight over pudding ruins it.\n\nWith no fighting power at all, Bulma stands up to the God of Destruction and slaps him. Beerus hits back, and that is when Vegeta snaps.')]),
 ('pan', 'Pan', 'Filha de Gohan e Videl, treinada por Piccolo desde pequena.', 'Gohan and Videl\'s daughter, trained by Piccolo from a very young age.',
  [('Raça', 'Race', 'Humana com sangue Saiyajin', 'Human with Saiyan blood'), ('Família', 'Family', 'Filha de Gohan e Videl, neta de Goku e de Mr. Satan', 'Daughter of Gohan and Videl, granddaughter of Goku and Mr. Satan'), ('Estreia', 'Debut', 'Dragon Ball, capítulo 518 (1995)', 'Dragon Ball, chapter 518 (1995)')],
  r'\bpan\b', '#d8343c', [
   ('Quem é Pan', 'Who is Pan',
    'Pan une duas famílias famosas da Terra: por um lado é neta de Goku, por outro é neta de Mr. Satan. Ela aparece pela primeira vez nos últimos capítulos do mangá, já pronta para lutar em um torneio.\n\nEm Super a gente acompanha o começo de tudo. Ainda na barriga de Videl, ela ajuda Goku a virar Super Saiyajin Deus. Em GT, já mais velha, embarca na viagem pelo espaço ao lado do avô.',
    'Pan brings together two famous families on Earth: Goku is one grandfather and Mr. Satan is the other. She first shows up in the manga\'s final chapters, already set to fight in a tournament.\n\nSuper shows how it all began. Before she is even born, she helps Goku become a Super Saiyan God. In GT, now older, she joins her grandfather on his trip through space.'),
   ('Aluna de Piccolo', 'Piccolo\'s student',
    'No filme Super Hero, Pan tem 3 anos e treina artes marciais com Piccolo, que também busca a menina na escola quando os pais estão ocupados. O que mais incomoda a pequena é ainda não conseguir voar.\n\nPiccolo combina com ela um falso sequestro na base da Red Ribbon para acordar a força de Gohan. O plano funciona, e no meio da luta contra Cell Max ela finalmente sai do chão.',
    'In the film Super Hero, Pan is 3 and studies martial arts with Piccolo, who also picks her up from school when her parents are busy. What bothers her most is not being able to fly yet.\n\nPiccolo sets up a fake kidnapping with her at the Red Ribbon base to wake up Gohan\'s strength. The plan works, and in the middle of the fight against Cell Max she finally leaves the ground.')]),
 ('marcarita', 'Marcarita', 'Anja do Universo 11, guia de Belmod.', 'Angel of Universe 11 and Belmod\'s guide.',
  [('Cargo', 'Role', 'Anjo', 'Angel'), ('Universo', 'Universe', '11', '11'), ('Família', 'Family', 'Filha do Grande Sacerdote', 'Daughter of the Grand Priest'), ('Estreia', 'Debut', 'Dragon Ball Super, episódio 78 (2017)', 'Dragon Ball Super, episode 78 (2017)')],
  r'mar[ck]arita', '#3b3fd0', [
   ('Quem é Marcarita', 'Who is Marcarita',
    'Marcarita é a anja do Universo 11, o universo de Jiren e da Tropa do Orgulho. Ela acompanha e treina Belmod, o Deus da Destruição de lá, e é irmã de Whis, Vados e dos outros anjos.\n\nDiferente do jeito provocador dos irmãos, ela dá conselhos sem rodeio. As duas marias-chiquinhas e o cajado cor-de-rosa ajudam a reconhecer a anja no meio da família.',
    'Marcarita is the angel of Universe 11, home of Jiren and the Pride Troopers. She serves and trains Belmod, that universe\'s God of Destruction, and is a sister of Whis, Vados and the other angels.\n\nWhere her siblings like to tease, she gives advice straight. Her twin tails and pink staff make her easy to spot in the family.'),
   ('No Torneio do Poder', 'In the Tournament of Power',
    'É ela quem leva a Tropa do Orgulho até a arena, e depois assiste a tudo da arquibancada.\n\nNo mangá, Marcarita também entende o que move Jiren. Quando Belmod tenta convencer o guerreiro a lutar, ela aposta nas Super Esferas do Dragão como o argumento que vai funcionar.',
    'She is the one who takes the Pride Troopers to the arena, then watches it all from the stands.\n\nIn the manga, Marcarita also understands what drives Jiren. When Belmod tries to talk the warrior into fighting, she bets on the Super Dragon Balls as the argument that will work.')]),
 ('sorbet', 'Sorbet', 'Comandante que assumiu o exército de Freeza depois da morte do imperador.', 'The commander who took over Frieza\'s army after the emperor\'s death.',
  [('Cargo', 'Role', 'Comandante do exército de Freeza', 'Commander of the Frieza Force'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'O Renascimento de Freeza (2015)', 'Resurrection \'F\' (2015)')],
  r'sorbet', '#3f5fb5', [
   ('Quem é Sorbet', 'Who is Sorbet',
    'Antes de comandar tudo, Sorbet era um oficial de uma das regiões do império. Com Freeza morto, herdou um exército que perdia força a cada ano e decidiu que só a volta do chefe resolveria.\n\nPor isso ele vem à Terra com o soldado Tagoma, atrás das Esferas do Dragão. O pedido dele a Shenlong é o que traz Freeza de volta.',
    'Before he ran everything, Sorbet was an officer in one of the empire\'s regions. With Frieza dead, he inherited an army that got weaker every year and decided only the boss\'s return could fix it.\n\nSo he comes to Earth with the soldier Tagoma, looking for the Dragon Balls. His wish to Shenron is what brings Frieza back.'),
   ('O tiro do anel', 'The ring shot',
    'Sorbet não luta na linha de frente. A arma dele é um anel que dispara um feixe de energia.\n\nFoi com esse anel que ele virou a luta entre Goku e Freeza: escondido, esperou o Saiyajin baixar a guarda e acertou o peito dele.',
    'Sorbet does not fight on the front line. His weapon is a ring that fires an energy beam.\n\nThat ring turned the fight between Goku and Frieza around: from hiding, he waited for the Saiyan to drop his guard and hit him in the chest.')]),
]
FANDOM_SLUG['bulma'] = 'Bulma'; FANDOM_SLUG['pan'] = 'Pan'; FANDOM_SLUG['marcarita'] = 'Marcarita'
EXTRA_FOTO.update({'bulma': ('dbs_bulma__', '34% 20%'), 'sorbet': ('dbs_sorbet_', '46% 34%'), 'pan': ('dbs_pan____', '56% 22%'), 'marcarita': ('dbs_marca__', '54% 15%'),
 'bardock': ('dbs_bardock', '74% 25%'), 'champa': ('dbs_champa_', '53% 20%'), 'zamasu': ('dbs_zamasu_', '68% 20%'), 'vados': ('dbs_vados__', '50% 20%'), 'jiren': ('dbs_jiren__', '86% 20%'),
 'piccolo': ('dbs_piccolo', '46% 10%'), 'zalama': ('dbs_zalama_', '40% 20%'), 'numero-17': ('dbs_desset_', '36% 30%'), 'merus': ('dbs_merus__', '53% 15%')})
for c_ in CATEGORIAS:
    if c_[0] == 'aliados': c_[3].insert(0, 'bulma')
    if c_[0] == 'saiyajins': c_[3].insert(c_[3].index('gohan') + 1, 'pan')
    if c_[0] == 'deuses': c_[3].insert(c_[3].index('vados') + 1, 'marcarita')
    if c_[0] == 'viloes': c_[3].append('sorbet')
