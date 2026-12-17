# Quizzes do PRO Dragon Hub (PT e EN). Tudo roda no navegador, sem servidor.

# Personalidade: cada opção dá pontos a personagens; o resultado é normalizado pelo máximo possível de cada um.
PERS = [
 (('Como você começa o dia?', 'How do you start your day?'), [
   (('Treinando antes do café', 'Training before breakfast'), ['goku', 'broly']),
   (('Planejando como ser o melhor', 'Planning how to be the best'), ['vegeta', 'freeza']),
   (('Estudando, mas pronto para a ação', 'Studying, but ready for action'), ['gohan', 'whis']),
   (('Dormindo até tarde, depois um banquete', 'Sleeping in, then a feast'), ['beerus'])]),
 (('Um rival mais forte aparece. Você...', 'A stronger rival shows up. You...'), [
   (('Fica animado para lutar', 'Get excited to fight'), ['goku', 'caulifla']),
   (('Treina até superar, nem que leve anos', 'Train until you surpass them, even if it takes years'), ['vegeta', 'broly']),
   (('Protege primeiro quem está perto', 'Protect the people around you first'), ['gohan']),
   (('Manda alguém resolver e assiste de longe', 'Send someone else and watch from afar'), ['freeza', 'beerus'])]),
 (('Qual é a sua comida ideal?', 'What is your ideal meal?'), [
   (('Qualquer coisa, desde que seja muita', 'Anything, as long as there is a lot'), ['goku', 'broly']),
   (('Pudim, sorvete e doces da Terra', 'Pudding, ice cream and Earth sweets'), ['beerus', 'whis']),
   (('Comida caseira com a família', 'Home cooking with the family'), ['gohan']),
   (('Só o melhor, servido do meu jeito', 'Only the best, served my way'), ['vegeta', 'freeza'])]),
 (('Onde você gostaria de morar?', 'Where would you like to live?'), [
   (('Nas montanhas, perto da natureza', 'In the mountains, close to nature'), ['goku', 'gohan']),
   (('Num palácio só meu', 'In a palace of my own'), ['freeza', 'beerus']),
   (('Num planeta selvagem e isolado', 'On a wild, isolated planet'), ['broly', 'caulifla']),
   (('Numa sala de treino com gravidade 300 vezes maior', 'In a training room with 300 times gravity'), ['vegeta'])]),
 (('Num grupo de amigos, você é...', 'In a group of friends, you are...'), [
   (('O líder que puxa todo mundo', 'The leader who pulls everyone along'), ['caulifla', 'goku']),
   (('O mentor que ensina', 'The mentor who teaches'), ['whis', 'gohan']),
   (('Aquele de quem todos têm um pouco de medo', 'The one everyone is a little afraid of'), ['beerus', 'freeza']),
   (('O quieto que explode quando precisa', 'The quiet one who explodes when needed'), ['broly', 'vegeta'])]),
 (('Que poder você queria ter?', 'Which power would you want?'), [
   (('Instinto Superior', 'Ultra Instinct'), ['goku', 'whis']),
   (('Ultra Ego', 'Ultra Ego'), ['vegeta', 'beerus']),
   (('Um potencial escondido enorme', 'A huge hidden potential'), ['gohan', 'broly']),
   (('Comandar o universo inteiro', 'Rule the entire universe'), ['freeza'])]),
 (('Como você lida com uma derrota?', 'How do you deal with a loss?'), [
   (('Dou risada e treino mais', 'Laugh and train harder'), ['goku', 'caulifla']),
   (('Fico furioso e volto mais forte', 'Get furious and come back stronger'), ['vegeta', 'broly']),
   (('Aprendo com o erro e sigo em frente', 'Learn from it and move on'), ['gohan', 'whis']),
   (('Derrota? Nunca ouvi falar', 'Losing? Never heard of it'), ['beerus', 'freeza'])]),
 (('Qual frase combina mais com você?', 'Which line fits you best?'), [
   (('Bora ver até onde dá para chegar!', 'Let\'s see how far we can go!'), ['goku', 'caulifla']),
   (('Eu vou te superar, custe o que custar.', 'I will surpass you, whatever it takes.'), ['vegeta']),
   (('Ninguém mexe com quem eu amo.', 'Nobody messes with the people I love.'), ['gohan', 'broly']),
   (('Com calma, por favor. Tudo tem seu tempo.', 'Calm down, please. Everything in its time.'), ['whis'])]),
]

RES = {
 'goku': ('Você é o Goku! Alegre, simples e viciado em ficar mais forte. Para você, todo adversário é um convite para treinar.', 'You are Goku! Cheerful, simple and hooked on getting stronger. Every opponent is an invitation to train.'),
 'vegeta': ('Você é o Vegeta! Orgulhoso, determinado e incansável. Pode demorar, mas você sempre volta mais forte.', 'You are Vegeta! Proud, driven and relentless. It may take time, but you always come back stronger.'),
 'gohan': ('Você é o Gohan! Inteligente e calmo, mas com um poder escondido que aparece quando alguém que você ama está em perigo.', 'You are Gohan! Smart and calm, with hidden power that shows up when someone you love is in danger.'),
 'beerus': ('Você é o Beerus! Gosta de dormir, de comer bem e de fazer as coisas do seu jeito. E ninguém tem coragem de te contrariar.', 'You are Beerus! You love sleeping, eating well and doing things your way. And nobody dares to argue.'),
 'whis': ('Você é o Whis! Sereno, sábio e sempre um passo à frente. Os outros correm, você só sorri e ensina.', 'You are Whis! Serene, wise and always one step ahead. Others rush, you just smile and teach.'),
 'freeza': ('Você é o Freeza! Ambicioso, estrategista e com gosto pelo controle. Quando você decide algo, o universo inteiro sente.', 'You are Frieza! Ambitious, strategic and fond of control. When you decide something, the whole universe feels it.'),
 'broly': ('Você é o Broly! Quieto e gentil no dia a dia, mas com uma força enorme que ninguém deve provocar.', 'You are Broly! Quiet and gentle day to day, with enormous strength nobody should provoke.'),
 'caulifla': ('Você é a Caulifla! Ousada, competitiva e aprende tudo rapidíssimo. Você nasceu para liderar.', 'You are Caulifla! Bold, competitive and a lightning-fast learner. You were born to lead.'),
}

# Conhecimento: (pergunta, [opções], índice certo, explicação)
TRIVIA = [
 (('Quem criou Dragon Ball?', 'Who created Dragon Ball?'), [('Akira Toriyama', 'Akira Toriyama'), ('Toyotarou', 'Toyotarou'), ('Eiichiro Oda', 'Eiichiro Oda'), ('Masashi Kishimoto', 'Masashi Kishimoto')], 0,
  ('Akira Toriyama criou Dragon Ball em 1984. Toyotarou desenha o mangá de Dragon Ball Super.', 'Akira Toriyama created Dragon Ball in 1984. Toyotarou draws the Dragon Ball Super manga.')),
 (('Em que ano o mangá de Dragon Ball começou?', 'In what year did the Dragon Ball manga start?'), [('1980', '1980'), ('1984', '1984'), ('1986', '1986'), ('1989', '1989')], 1,
  ('O mangá estreou na Weekly Shonen Jump em 1984. O anime veio em 1986.', 'The manga debuted in Weekly Shonen Jump in 1984. The anime came in 1986.')),
 (('Contra quem Goku virou Super Saiyajin pela primeira vez?', 'Who was Goku fighting when he first became a Super Saiyan?'), [('Cell', 'Cell'), ('Vegeta', 'Vegeta'), ('Freeza', 'Frieza'), ('Majin Boo', 'Majin Buu')], 2,
  ('Foi em Namekusei, depois que Freeza matou Kuririn.', 'It happened on Namek, after Frieza killed Krillin.')),
 (('Quantas Esferas do Dragão existem na Terra?', 'How many Dragon Balls are there on Earth?'), [('5', '5'), ('6', '6'), ('7', '7'), ('12', '12')], 2,
  ('São sete, com uma a sete estrelas. Juntas, chamam Shenlong.', 'There are seven, with one to seven stars. Together they summon Shenron.')),
 (('Quem criou o Kamehameha?', 'Who created the Kamehameha?'), [('Senhor Kaioh', 'King Kai'), ('Mestre Kame', 'Master Roshi'), ('Kami', 'Kami'), ('Piccolo', 'Piccolo')], 1,
  ('O Mestre Kame levou 50 anos para criar o golpe. Goku aprendeu só de ver uma vez.', 'Master Roshi took 50 years to create it. Goku learned it after seeing it once.')),
 (('Onde Goku aprendeu o Teletransporte?', 'Where did Goku learn Instant Transmission?'), [('Namekusei', 'Namek'), ('Planeta Vegeta', 'Planet Vegeta'), ('Sala do Tempo', 'Time Chamber'), ('Yardrat', 'Yardrat')], 3,
  ('Ele aprendeu com o povo de Yardrat depois de sair de Namekusei.', 'He learned it from the Yardrat people after leaving Namek.')),
 (('Quantos universos existem em Dragon Ball Super?', 'How many universes exist in Dragon Ball Super?'), [('7', '7'), ('12', '12'), ('13', '13'), ('18', '18')], 1,
  ('São 12. Eram 18, mas Zeno apagou seis.', 'There are 12. There used to be 18, but Zeno erased six.')),
 (('Quem é o anjo do Universo 7?', 'Who is the angel of Universe 7?'), [('Vados', 'Vados'), ('Whis', 'Whis'), ('Daishinkan', 'Grand Priest'), ('Merus', 'Merus')], 1,
  ('Whis é o mestre e assistente de Beerus. Vados é a anja do Universo 6.', 'Whis is Beerus\'s teacher and attendant. Vados is Universe 6\'s angel.')),
 (('Que fusão nasce dos brincos Potara?', 'Which fusion comes from the Potara earrings?'), [('Gogeta', 'Gogeta'), ('Gotenks', 'Gotenks'), ('Vegetto', 'Vegito'), ('Nenhuma delas', 'None of these')], 2,
  ('Vegetto vem dos brincos Potara. Gogeta e Gotenks vêm da Dança da Fusão.', 'Vegito comes from the Potara earrings. Gogeta and Gotenks come from the Fusion Dance.')),
 (('Quem venceu o Torneio do Poder para o Universo 7?', 'Who won the Tournament of Power for Universe 7?'), [('Goku', 'Goku'), ('Vegeta', 'Vegeta'), ('Freeza', 'Frieza'), ('Número 17', 'Android 17')], 3,
  ('O Número 17 foi o último de pé e pediu a volta dos universos apagados.', 'Android 17 was the last one standing and wished back the erased universes.')),
]

# Banco extra de perguntas do teste. A cada partida o site sorteia 10 do banco inteiro e embaralha as opções.
def _t(qpt, qen, opts, ans, xpt, xen):
    return ((qpt, qen), [o if isinstance(o, tuple) else (o, o) for o in opts], ans, (xpt, xen))

TRIVIA += [
 _t('Qual é o nome saiyajin de Goku?', 'What is Goku\'s Saiyan name?', ['Kakarotto', 'Raditz', 'Tarble', 'Bardock'], 0, 'Goku nasceu como Kakarotto e foi mandado à Terra ainda bebê.', 'Goku was born Kakarot and sent to Earth as a baby.'),
 _t('Quem é o pai de Goku?', 'Who is Goku\'s father?', ['Paragus', 'Bardock', ('Rei Vegeta', 'King Vegeta'), 'Nappa'], 1, 'Bardock é o pai de Goku e de Raditz.', 'Bardock is the father of Goku and Raditz.'),
 _t('Quem é o irmão mais velho de Goku?', 'Who is Goku\'s older brother?', ['Raditz', 'Nappa', 'Broly', 'Turles'], 0, 'Raditz chega à Terra no começo de Z e revela a origem saiyajin de Goku.', 'Raditz lands on Earth at the start of Z and reveals Goku\'s Saiyan origin.'),
 _t('Quem criou Goku quando ele chegou à Terra?', 'Who raised Goku after he landed on Earth?', [('Mestre Kame', 'Master Roshi'), ('Vovô Gohan', 'Grandpa Gohan'), ('Senhor Kaioh', 'King Kai'), 'Kami'], 1, 'O Vovô Gohan achou o bebê e o criou. O primeiro filho de Goku ganhou o nome dele.', 'Grandpa Gohan found the baby and raised him. Goku named his first son after him.'),
 _t('Como se chama a nuvem em que Goku voa?', 'What is the cloud Goku rides called?', [('Nuvem Voadora', 'Flying Nimbus'), ('Nuvem Dourada', 'Golden Cloud'), ('Nuvem Kaioh', 'Kai Cloud'), ('Nuvem Kame', 'Turtle Cloud')], 0, 'A Nuvem Voadora foi presente do Mestre Kame e só carrega quem tem coração puro.', 'The Flying Nimbus was a gift from Master Roshi and only carries the pure of heart.'),
 _t('Qual empresa pertence à família de Bulma?', 'Which company belongs to Bulma\'s family?', [('Corporação Cápsula', 'Capsule Corporation'), ('Red Ribbon', 'Red Ribbon'), ('Kame House', 'Kame House'), ('Corporação Satan', 'Satan Corp')], 0, 'A Corporação Cápsula é do pai de Bulma, o inventor das cápsulas.', 'Capsule Corporation belongs to Bulma\'s father, who invented the capsules.'),
 _t('De que povo Piccolo faz parte?', 'What race is Piccolo?', [('Saiyajin', 'Saiyan'), ('Namekuseijin', 'Namekian'), ('Demônio do Frio', 'Frost Demon'), ('Majin', 'Majin')], 1, 'Piccolo é namekuseijin, como Kami, Dende e o Grande Patriarca.', 'Piccolo is a Namekian, like Kami, Dende and the Grand Elder.'),
 _t('Quem derrotou Cell no fim da saga?', 'Who defeated Cell at the end of the saga?', ['Goku', 'Vegeta', 'Gohan', ('Trunks do futuro', 'Future Trunks')], 2, 'Gohan venceu Cell com o Kamehameha de Pai e Filho, já como Super Saiyajin 2.', 'Gohan beat Cell with the Father-Son Kamehameha, as a Super Saiyan 2.'),
 _t('Quem criou o Majin Boo?', 'Who created Majin Buu?', ['Babidi', 'Bibbidi', ('Dr. Gero', 'Dr. Gero'), 'Dabura'], 1, 'O mago Bibbidi criou Boo. Babidi é o filho dele, que tentou acordar o monstro.', 'The wizard Bibbidi created Buu. Babidi is his son, who tried to wake the monster.'),
 _t('Gotenks é a fusão de quem?', 'Gotenks is a fusion of whom?', [('Goku e Vegeta', 'Goku and Vegeta'), ('Goten e Trunks', 'Goten and Trunks'), ('Gohan e Goten', 'Gohan and Goten'), ('Goku e Trunks', 'Goku and Trunks')], 1, 'Goten e Trunks aprenderam a Dança da Fusão para enfrentar Majin Boo.', 'Goten and Trunks learned the Fusion Dance to face Majin Buu.'),
 _t('Com quem Kuririn se casou?', 'Who did Krillin marry?', [('Número 18', 'Android 18'), 'Launch', 'Maron', 'Videl'], 0, 'Kuririn e a Número 18 têm uma filha, Marron.', 'Krillin and Android 18 have a daughter, Marron.'),
 _t('Qual foi o primeiro desejo feito a Shenlong na série?', 'What was the first wish made to Shenron in the series?', [('Vida eterna', 'Eternal life'), ('Uma calcinha', 'A pair of panties'), ('Reviver Kuririn', 'Reviving Krillin'), ('Dinheiro infinito', 'Endless money')], 1, 'Oolong pediu a calcinha para impedir que Pilaf ganhasse a vida eterna.', 'Oolong asked for the panties to stop Pilaf from getting eternal life.'),
 _t('Qual é o planeta natal dos Saiyajins?', 'What is the Saiyans\' home planet?', [('Planeta Vegeta', 'Planet Vegeta'), 'Namekusei', 'Yardrat', ('Planeta Sadala', 'Planet Sadala')], 0, 'O Planeta Vegeta foi destruído por Freeza. Sadala é o planeta saiyajin do Universo 6.', 'Planet Vegeta was destroyed by Frieza. Sadala is the Saiyan planet of Universe 6.'),
 _t('Quem destruiu o Planeta Vegeta?', 'Who destroyed Planet Vegeta?', ['Cell', 'Beerus', 'Freeza', 'Cooler'], 2, 'Freeza destruiu o planeta por medo de um Super Saiyajin surgir.', 'Frieza destroyed the planet, afraid a Super Saiyan would appear.'),
 _t('Quem criou os androides da Red Ribbon?', 'Who created the Red Ribbon androids?', [('Dr. Gero', 'Dr. Gero'), ('Dr. Hedo', 'Dr. Hedo'), ('Dr. Myuu', 'Dr. Myuu'), ('Dr. Briefs', 'Dr. Briefs')], 0, 'O Dr. Gero criou os androides para se vingar de Goku. O Dr. Hedo criou os Gammas de Super Hero.', 'Dr. Gero built the androids to get revenge on Goku. Dr. Hedo built the Gammas in Super Hero.'),
 _t('Quem Cell absorve para chegar à forma perfeita?', 'Who does Cell absorb to reach his perfect form?', [('Números 17 e 18', 'Androids 17 and 18'), ('Números 16 e 17', 'Androids 16 and 17'), ('Piccolo e Kami', 'Piccolo and Kami'), ('Número 19 e Dr. Gero', 'Android 19 and Dr. Gero')], 0, 'Cell absorve o 17 e depois a 18 para virar o Cell Perfeito.', 'Cell absorbs 17 and then 18 to become Perfect Cell.'),
 _t('Na Sala do Espírito e do Tempo, um dia aqui fora equivale a quanto tempo lá dentro?', 'In the Hyperbolic Time Chamber, one day outside equals how long inside?', [('Um mês', 'One month'), ('Um ano', 'One year'), ('Dez anos', 'Ten years'), ('Uma semana', 'One week')], 1, 'Um dia do lado de fora vale um ano de treino lá dentro.', 'One day outside equals a year of training inside.'),
 _t('Quantas vezes a gravidade do planeta do Senhor Kaioh é maior que a da Terra?', 'How many times stronger than Earth\'s is the gravity on King Kai\'s planet?', ['2', '10', '100', '300'], 1, 'A gravidade lá é dez vezes a da Terra. Na nave para Namekusei, Goku treinou com cem.', 'It is ten times Earth\'s gravity. On the ship to Namek, Goku trained at a hundred.'),
 _t('Quem ensinou o Kaioken para Goku?', 'Who taught Goku the Kaioken?', [('Mestre Kame', 'Master Roshi'), ('Senhor Kaioh', 'King Kai'), 'Whis', 'Kami'], 1, 'O Senhor Kaioh ensinou o Kaioken e a Genki Dama no outro mundo.', 'King Kai taught him the Kaioken and the Spirit Bomb in the Other World.'),
 _t('Qual técnica reúne a energia de todos os seres vivos?', 'Which technique gathers energy from every living being?', ['Kamehameha', ('Genki Dama', 'Spirit Bomb'), ('Final Flash', 'Final Flash'), 'Kienzan'], 1, 'A Genki Dama junta a energia de pessoas, animais e plantas.', 'The Spirit Bomb gathers energy from people, animals and plants.'),
 _t('De quem é o golpe Makankosappo?', 'Whose technique is the Special Beam Cannon?', ['Vegeta', 'Piccolo', 'Tenshinhan', 'Gohan'], 1, 'Piccolo criou o Makankosappo para derrotar Goku, e acabou usando contra Raditz.', 'Piccolo created it to defeat Goku, and ended up using it against Raditz.'),
 _t('Quem usa o Kienzan, o disco cortante?', 'Who uses the Destructo Disc?', ['Yamcha', 'Kuririn', 'Chaozu', ('Número 17', 'Android 17')], 1, 'O Kienzan de Kuririn cortou até a cauda de Freeza.', 'Krillin\'s Destructo Disc even sliced off Frieza\'s tail.'),
 _t('Quem é o Deus da Destruição do Universo 6?', 'Who is the God of Destruction of Universe 6?', ['Beerus', 'Champa', 'Quitela', 'Belmod'], 1, 'Champa é irmão gêmeo de Beerus e tem a anja Vados como mestra.', 'Champa is Beerus\'s twin brother, with the angel Vados as his teacher.'),
 _t('Quem é Goku Black de verdade?', 'Who is Goku Black really?', ['Zamasu', ('Gowasu', 'Gowasu'), ('Goku do futuro', 'Future Goku'), 'Fu'], 0, 'Goku Black é Zamasu no corpo de Goku, roubado com as Super Esferas do Dragão.', 'Goku Black is Zamasu in Goku\'s body, stolen with the Super Dragon Balls.'),
 _t('De que universo é Jiren?', 'What universe is Jiren from?', ['3', '6', '9', '11'], 3, 'Jiren é da Tropa do Orgulho do Universo 11.', 'Jiren belongs to the Pride Troopers of Universe 11.'),
 _t('Kefla nasce da fusão de quem?', 'Kefla is a fusion of whom?', [('Caulifla e Kale', 'Caulifla and Kale'), ('Vados e Champa', 'Vados and Champa'), ('Cabba e Caulifla', 'Cabba and Caulifla'), ('Kale e Cabba', 'Kale and Cabba')], 0, 'Caulifla e Kale usaram os brincos Potara durante o Torneio do Poder.', 'Caulifla and Kale used Potara earrings during the Tournament of Power.'),
 _t('Quanto tempo durou o Torneio do Poder?', 'How long did the Tournament of Power last?', [('12 minutos', '12 minutes'), ('48 minutos', '48 minutes'), ('2 horas', '2 hours'), ('Um dia inteiro', 'A whole day')], 1, 'Foram 48 minutos, contados no relógio do torneio.', 'It lasted 48 minutes on the tournament clock.'),
 _t('Quem é o pai de Broly?', 'Who is Broly\'s father?', ['Paragus', 'Bardock', 'Nappa', ('Rei Vegeta', 'King Vegeta')], 0, 'Paragus criou Broly no exílio, num planeta distante.', 'Paragus raised Broly in exile on a remote planet.'),
 _t('Em que ano saiu o filme Dragon Ball Super: Broly?', 'What year did Dragon Ball Super: Broly come out?', ['2015', '2018', '2020', '2022'], 1, 'O filme estreou no Japão em dezembro de 2018.', 'The film opened in Japan in December 2018.'),
 _t('Que forma Gohan alcança no filme Super Hero?', 'Which form does Gohan reach in Super Hero?', [('Gohan Besta', 'Beast Gohan'), ('Místico', 'Ultimate'), ('Super Saiyajin 3', 'Super Saiyan 3'), ('Ultra Ego', 'Ultra Ego')], 0, 'Gohan desperta a forma Besta lutando contra o Cell Max.', 'Gohan awakens his Beast form fighting Cell Max.'),
 _t('Qual vilão do mangá de Super é conhecido como devorador de planetas?', 'Which manga villain of Super is known as the planet eater?', ['Moro', 'Granolah', 'Gas', 'Zamasu'], 0, 'Moro suga a energia de planetas inteiros e foi preso pela Patrulha Galáctica.', 'Moro drains the energy of whole planets and was jailed by the Galactic Patrol.'),
 _t('Granolah é o último de que povo?', 'Granolah is the last of which people?', [('Cereal', 'Cerealian'), ('Heeter', 'Heeter'), ('Namekuseijin', 'Namekian'), ('Saiyajin', 'Saiyan')], 0, 'Granolah é o último cereal, povo quase extinto por Freeza e pelos Saiyajins.', 'Granolah is the last Cerealian, a people nearly wiped out by Frieza and the Saiyans.'),
 _t('Que forma Vegeta aprende com os ensinamentos de Beerus?', 'Which form does Vegeta learn from Beerus\'s teachings?', [('Instinto Superior', 'Ultra Instinct'), ('Ultra Ego', 'Ultra Ego'), ('Super Saiyajin 4', 'Super Saiyan 4'), ('Super Saiyajin Deus', 'Super Saiyan God')], 1, 'O Ultra Ego é o caminho dos Deuses da Destruição. O Instinto Superior é o dos anjos.', 'Ultra Ego is the path of the Gods of Destruction. Ultra Instinct is the angels\' path.'),
 _t('O que acontece com Goku e os amigos em Dragon Ball Daima?', 'What happens to Goku and his friends in Dragon Ball Daima?', [('Viram crianças', 'They turn into kids'), ('Perdem a memória', 'They lose their memory'), ('Viram Majins', 'They turn into Majins'), ('Ficam presos no futuro', 'They get trapped in the future')], 0, 'Um desejo feito por Gomah transforma o grupo em crianças.', 'A wish made by Gomah turns the group into kids.'),
 _t('Em que ano Dragon Ball Daima estreou?', 'What year did Dragon Ball Daima premiere?', ['2022', '2023', '2024', '2025'], 2, 'Daima estreou em outubro de 2024, no aniversário de 40 anos da série.', 'Daima premiered in October 2024, for the series\' 40th anniversary.'),
 _t('Qual é a última transformação de Goku em Dragon Ball GT?', 'What is Goku\'s last transformation in Dragon Ball GT?', [('Super Saiyajin 3', 'Super Saiyan 3'), ('Super Saiyajin 4', 'Super Saiyan 4'), ('Super Saiyajin Azul', 'Super Saiyan Blue'), ('Instinto Superior', 'Ultra Instinct')], 1, 'O Super Saiyajin 4 aparece pela primeira vez contra o Baby Vegeta.', 'Super Saiyan 4 first appears against Baby Vegeta.'),
 _t('Quem é o último vilão de Dragon Ball GT?', 'Who is the final villain of Dragon Ball GT?', [('Baby', 'Baby'), ('Super 17', 'Super 17'), ('Omega Shenlong', 'Omega Shenron'), ('Li Shenlong', 'Syn Shenron')], 2, 'Omega Shenlong nasce quando Li Shenlong absorve as sete esferas negativas.', 'Omega Shenron is born when Syn Shenron absorbs all seven negative Dragon Balls.'),
 _t('Como são as Super Esferas do Dragão?', 'What are the Super Dragon Balls like?', [('Do tamanho de planetas', 'Planet-sized'), ('Do tamanho de bolas de gude', 'Marble-sized'), ('Feitas de ouro', 'Made of gold'), ('Invisíveis', 'Invisible')], 0, 'As Super Esferas são enormes e ficam espalhadas pelos Universos 6 e 7.', 'The Super Dragon Balls are huge and scattered across Universes 6 and 7.'),
 _t('Quantos desejos Porunga, o dragão de Namekusei, concede?', 'How many wishes does Porunga, the Namekian dragon, grant?', ['1', '2', '3', '7'], 2, 'Porunga concede três desejos, mas só revive uma pessoa por desejo.', 'Porunga grants three wishes, but revives only one person per wish.'),
 _t('Qual guerreiro tem três olhos?', 'Which fighter has three eyes?', ['Chaozu', 'Tenshinhan', 'Yamcha', ('Senhor Kaioh', 'King Kai')], 1, 'Tenshinhan vem da linhagem dos três olhos e foi aluno do Mestre Tsuru.', 'Tien comes from the three-eyed clan and studied under Master Shen.'),
 _t('Quem transformou Vegeta em Majin Vegeta?', 'Who turned Vegeta into Majin Vegeta?', ['Babidi', 'Dabura', ('Majin Boo', 'Majin Buu'), 'Freeza'], 0, 'O mago Babidi usou o orgulho de Vegeta para controlá-lo.', 'The wizard Babidi used Vegeta\'s pride to control him.'),
 _t('Quem é a filha de Mr. Satan?', 'Who is Mr. Satan\'s daughter?', ['Videl', 'Pan', 'Bra', 'Marron'], 0, 'Videl se casa com Gohan e os dois têm a Pan.', 'Videl marries Gohan and they have Pan.'),
 _t('Qual é a identidade de super-herói de Gohan no colégio?', 'What is Gohan\'s superhero identity in high school?', [('Grande Saiyaman', 'Great Saiyaman'), ('Capitão Ginyu', 'Captain Ginyu'), ('Saiyaman Dourado', 'Golden Saiyaman'), ('Gamma 1', 'Gamma 1')], 0, 'Gohan vira o Grande Saiyaman com um traje feito por Bulma.', 'Gohan becomes the Great Saiyaman with a suit made by Bulma.'),
 _t('Que forma Freeza ganha em O Renascimento de F?', 'Which form does Frieza get in Resurrection \'F\'?', [('Golden Freeza', 'Golden Frieza'), ('Black Freeza', 'Black Frieza'), ('Meta Freeza', 'Mecha Frieza'), ('Freeza Final', 'Final Frieza')], 0, 'Golden Freeza estreou no filme de 2015. Black Freeza veio depois, no mangá.', 'Golden Frieza debuted in the 2015 film. Black Frieza came later, in the manga.'),
 _t('Onde o Black Freeza apareceu pela primeira vez?', 'Where did Black Frieza first appear?', [('No mangá de Dragon Ball Super', 'In the Dragon Ball Super manga'), ('No anime de Super', 'In the Super anime'), ('Em Dragon Ball Heroes', 'In Dragon Ball Heroes'), ('No filme Super Hero', 'In the Super Hero film')], 0, 'Black Freeza surgiu no mangá de Super, no fim do arco de Granolah.', 'Black Frieza showed up in the Super manga, at the end of the Granolah arc.'),
 _t('Contra quem Goku despertou o Instinto Superior?', 'Who was Goku fighting when he awakened Ultra Instinct?', ['Jiren', 'Hit', 'Kefla', 'Beerus'], 0, 'O Instinto Superior apareceu no Torneio do Poder, na luta contra Jiren.', 'Ultra Instinct appeared in the Tournament of Power, in the fight with Jiren.'),
 _t('Qual é o poder especial de Hit, o assassino do Universo 6?', 'What is the special power of Hit, Universe 6\'s assassin?', [('Salto temporal', 'Time-Skip'), ('Teletransporte', 'Instant Transmission'), ('Absorção', 'Absorption'), ('Multiplicação', 'Multi-Form')], 0, 'Hit para o tempo por frações de segundo para atacar.', 'Hit freezes time for fractions of a second to strike.'),
 _t('Quantos Saiyajins o ritual do Super Saiyajin Deus usa ao todo?', 'How many Saiyans does the Super Saiyan God ritual use in total?', ['3', '5', '6', '7'], 2, 'Cinco Saiyajins de coração puro passam a energia para um sexto.', 'Five pure-hearted Saiyans pour their energy into a sixth.'),
 _t('Qual é o trabalho do Número 17 em Dragon Ball Super?', 'What is Android 17\'s job in Dragon Ball Super?', [('Guarda florestal', 'Park ranger'), ('Policial', 'Police officer'), ('Professor', 'Teacher'), ('Piloto', 'Pilot')], 0, 'Ele protege animais em extinção numa ilha, como guarda florestal.', 'He protects endangered animals on an island as a park ranger.'),
]

# Banco extra do quiz de personalidade. A cada partida o site sorteia 8 perguntas.
PERS += [
 (('Qual é o seu jeito de estudar para uma prova?', 'How do you study for a test?'), [
   (('Nem estudo, vou no instinto', 'I don\'t, I go on instinct'), ['goku', 'caulifla']),
   (('Estudo dias antes, com tudo organizado', 'Days ahead, everything organized'), ['gohan', 'whis']),
   (('Estudo até ser o melhor da sala', 'Until I\'m top of the class'), ['vegeta', 'freeza']),
   (('Deixo para a última hora e durmo', 'Leave it to the last minute and nap'), ['beerus'])]),
 (('Seu celular está com 1% de bateria. Você...', 'Your phone is at 1% battery. You...'), [
   (('Nem percebe, está treinando', 'Don\'t notice, you\'re training'), ['goku', 'broly']),
   (('Já tinha carregador reserva', 'Already had a spare charger'), ['whis', 'gohan']),
   (('Manda alguém achar uma tomada', 'Order someone to find an outlet'), ['freeza', 'beerus']),
   (('Desafia a bateria a durar mais', 'Dare the battery to last longer'), ['vegeta', 'caulifla'])]),
 (('Que tipo de música você escuta para treinar?', 'What music do you train to?'), [
   (('Rock pesado, no volume máximo', 'Heavy rock, max volume'), ['vegeta', 'broly']),
   (('Clássica, para manter a calma', 'Classical, to stay calm'), ['whis', 'freeza']),
   (('Qualquer uma animada', 'Anything upbeat'), ['goku', 'caulifla']),
   (('Música? Prefiro uma soneca', 'Music? I\'d rather nap'), ['beerus', 'gohan'])]),
 (('Você ganhou um desejo das Esferas do Dragão. O que pede?', 'You get one Dragon Ball wish. What do you ask for?'), [
   (('Um adversário muito forte', 'A really strong opponent'), ['goku', 'caulifla']),
   (('Ser o mais forte do universo', 'To be the strongest in the universe'), ['vegeta', 'freeza']),
   (('Paz para minha família', 'Peace for my family'), ['gohan', 'broly']),
   (('O doce mais gostoso do universo', 'The tastiest dessert in the universe'), ['beerus', 'whis'])]),
 (('Qual seria o seu hobby?', 'What would your hobby be?'), [
   (('Pescar e caçar dinossauros', 'Fishing and chasing dinosaurs'), ['goku', 'broly']),
   (('Ler e pesquisar', 'Reading and research'), ['gohan']),
   (('Provar comidas de outros planetas', 'Tasting food from other planets'), ['whis', 'beerus']),
   (('Colecionar planetas', 'Collecting planets'), ['freeza', 'vegeta'])]),
 (('Alguém te zoa na frente de todo mundo. Você...', 'Someone mocks you in front of everyone. You...'), [
   (('Ri junto, nem liga', 'Laugh along, no big deal'), ['goku', 'whis']),
   (('Guarda isso para sempre', 'Remember it forever'), ['vegeta', 'freeza']),
   (('Responde na hora, sem medo', 'Fire back right away'), ['caulifla', 'beerus']),
   (('Fica quieto, mas a raiva cresce', 'Stay quiet while the anger builds'), ['broly', 'gohan'])]),
 (('Qual lugar de Dragon Ball você visitaria?', 'Which Dragon Ball place would you visit?'), [
   (('O torneio de artes marciais', 'The martial arts tournament'), ['goku', 'caulifla']),
   (('O planeta de Beerus', 'Beerus\'s planet'), ['beerus', 'whis']),
   (('A Corporação Cápsula', 'Capsule Corporation'), ['vegeta', 'gohan']),
   (('Uma nave de conquista', 'A conquest spaceship'), ['freeza', 'broly'])]),
 (('Seu time está perdendo. O que você faz?', 'Your team is losing. What do you do?'), [
   (('Dou tudo de mim e me divirto', 'Give it my all and have fun'), ['goku', 'caulifla']),
   (('Assumo o comando, do meu jeito', 'Take command, my way'), ['vegeta', 'freeza']),
   (('Penso numa estratégia', 'Think up a strategy'), ['gohan', 'whis']),
   (('Libero todo o meu poder de uma vez', 'Unleash all my power at once'), ['broly', 'beerus'])]),
 (('Qual cor tem mais a ver com você?', 'Which color suits you best?'), [
   (('Laranja', 'Orange'), ['goku']),
   (('Azul', 'Blue'), ['vegeta', 'whis']),
   (('Roxo', 'Purple'), ['freeza', 'beerus']),
   (('Verde', 'Green'), ['broly', 'caulifla', 'gohan'])]),
 (('Como você reage quando acorda com fome?', 'How do you react when you wake up hungry?'), [
   (('Como tudo que tiver na cozinha', 'Eat everything in the kitchen'), ['goku', 'broly']),
   (('Fico de mau humor até comer', 'Stay grumpy until I eat'), ['beerus', 'vegeta']),
   (('Preparo algo bem feito', 'Cook something properly'), ['whis', 'gohan']),
   (('Mando alguém trazer o café', 'Have someone bring breakfast'), ['freeza', 'caulifla'])]),
 (('O que mais te motiva?', 'What motivates you most?'), [
   (('A emoção de uma boa luta', 'The thrill of a good fight'), ['goku', 'caulifla']),
   (('Orgulho', 'Pride'), ['vegeta', 'freeza']),
   (('Proteger quem eu amo', 'Protecting the people I love'), ['gohan', 'broly']),
   (('Paz e sossego', 'Peace and quiet'), ['beerus', 'whis'])]),
 (('Qual é o seu ponto fraco?', 'What is your weak spot?'), [
   (('Me distraio fácil', 'I get distracted easily'), ['goku', 'beerus']),
   (('Não aceito perder', 'I can\'t accept losing'), ['vegeta', 'caulifla']),
   (('Sou bonzinho demais', 'I\'m too nice'), ['gohan', 'broly']),
   (('Subestimo os outros', 'I underestimate others'), ['freeza', 'whis'])]),
 (('Escolha um transporte:', 'Pick a ride:'), [
   (('Nuvem Voadora', 'Flying Nimbus'), ['goku', 'gohan']),
   (('Nave espacial particular', 'Private spaceship'), ['freeza', 'vegeta']),
   (('O cajado de Whis', 'Whis\'s staff'), ['whis', 'beerus']),
   (('Voando na raça, no meu ritmo', 'Flying on my own, my pace'), ['broly', 'caulifla'])]),
 (('Como você gosta de passar o fim de semana?', 'How do you like to spend the weekend?'), [
   (('Treinando com os amigos', 'Training with friends'), ['goku', 'caulifla']),
   (('Treinando sozinho, sem plateia', 'Training alone, no audience'), ['vegeta', 'broly']),
   (('Com a família, em casa', 'At home with family'), ['gohan']),
   (('Comendo bem e dormindo', 'Eating well and sleeping'), ['beerus', 'whis', 'freeza'])]),
 (('Qual é o seu estilo de luta?', 'What is your fighting style?'), [
   (('Improviso e me adapto', 'Improvise and adapt'), ['goku', 'whis']),
   (('Ataques poderosos e diretos', 'Powerful, direct attacks'), ['vegeta', 'broly']),
   (('Técnica e inteligência', 'Technique and smarts'), ['gohan', 'freeza']),
   (('Velocidade e ousadia', 'Speed and boldness'), ['caulifla', 'beerus'])]),
 (('Que apelido os amigos te dariam?', 'What nickname would friends give you?'), [
   (('O esfomeado', 'The bottomless stomach'), ['goku', 'beerus']),
   (('O príncipe', 'The prince'), ['vegeta', 'freeza']),
   (('O nerd', 'The nerd'), ['gohan', 'whis']),
   (('O furacão', 'The hurricane'), ['broly', 'caulifla'])]),
]
