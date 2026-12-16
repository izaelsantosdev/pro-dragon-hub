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
