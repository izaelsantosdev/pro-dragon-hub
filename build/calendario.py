# Calendário de lançamentos. 'd' = data para ordenar (AAAA-MM-DD); 'quando' = como mostrar.
# Os episódios de Dragon Ball Super: Beerus entram sozinhos a partir do guia de episódios.
# Para adicionar: copie um bloco, ajuste a data, o texto e a fonte. Datas passadas somem sozinhas.

EVENTOS = [
 dict(d='2027-01-04', qc=('4 jan','Jan 4'), ts=('Xenoverse 2 sai do PS Plus','Xenoverse 2 leaves PS Plus'), cat='jogo', quando=('Até 4 jan 2027', 'Until Jan 4, 2027'),
      t=('Último dia de Xenoverse 2 no PlayStation Plus', 'Last day of Xenoverse 2 on PlayStation Plus'),
      x=('O jogo pode ser resgatado no PS4 e no PS5 em todos os planos.', 'The game can be claimed on PS4 and PS5 on every plan.'),
      src='https://www.gematsu.com/2026/11/playstation-plus-monthly-games-lineup-for-december-2026-announced', art='xenoverse-2-ps-plus-dezembro'),
 dict(d='2027-01-16', qc=('jan','Jan'), ts=('Guia Dragon Ball Forever','Dragon Ball Forever guide'), cat='manga', quando=('2ª quinzena de jan 2027', 'Second half of Jan 2027'),
      t=('Guia Dragon Ball Forever pela Panini', 'Dragon Ball Forever guide from Panini (Brazil)'),
      x=('O guia oficial Dragon Ball Forever chega às bancas e livrarias por R$ 56,90.', 'The official Dragon Ball Forever guide comes out in Brazil.'),
      src='https://criticalhits.com.br/anime/panini-anuncia-dragon-ball-forever-e-relanca-cowa-em-janeiro-de-2027/', pt_only=True),
 dict(d='2027-01-27', qc=('27 jan','Jan 27'), ts=('Fim do festival do Legends','Legends festival ends'), cat='jogo', quando=('Até 27 jan 2027', 'Until Jan 27, 2027'),
      t=('Fim do festival de Dragon Ball Legends', 'Dragon Ball Legends festival ends'),
      x=('Gohan Besta e Piccolo Laranja seguem em destaque até essa data.', 'Beast Gohan and Orange Piccolo stay featured until then.'),
      src='https://criticalhits.com.br/games/dragon-ball-legends-traz-gohan-beast-de-volta-como-personagem-ultra/', art='legends-festival-2026-gohan-beast-piccolo'),
 dict(d='2027-04-01', qc=('abr','Apr'), ts=('Sparking! ZERO: atualização','Sparking! ZERO update'), cat='jogo', quando=('Primavera de 2027 (no Japão)', 'Spring 2027'),
      t=('Sparking! ZERO: atualização grátis', 'Sparking! ZERO free update'),
      x=('Torre do Poder em equipe online, Missão 100 SP e Sobrevivência SP no PS5, Xbox Series e PC.', 'Online team Tower of Power, Mission 100 SP and Survival SP on PS5, Xbox Series and PC.'),
      src='https://insider-gaming.com/dragon-ball-sparking-zero-roadmap-revealed-through-summer-2027/'),
 dict(d='2027-09-01', qc=('set','Sep'), ts=('Sparking! ZERO: crossplay','Sparking! ZERO crossplay'), cat='jogo', quando=('Depois do meio de 2027', 'After summer 2027'),
      t=('Sparking! ZERO: teste de crossplay e novo personagem', 'Sparking! ZERO crossplay beta and new character'),
      x=('Beta de jogo entre plataformas e um personagem pago novo, ainda sem nome.', 'Cross-platform beta and a new paid character, still unnamed.'),
      src='https://www.siliconera.com/dragon-ball-sparking-zero-cross-play-beta-on-update-and-dlc-roadmap/'),
 dict(d='2027-12-31', qc=('2027','2027'), ts=('Xenoverse 3 é lançado','Xenoverse 3 launches'), cat='jogo', quando=('2027, sem dia definido', '2027, no exact date'),
      t=('Dragon Ball Xenoverse 3', 'Dragon Ball Xenoverse 3'),
      x=('Para PS5, Xbox Series e PC. A Bandai Namco ainda não deu o dia.', 'For PS5, Xbox Series and PC. Bandai Namco has not set a day yet.'),
      src='https://en.bandainamcoent.eu/dragon-ball/news/dragon-ball-games-battle-hour-2026-dragon-ball-xenoverse-3-announced-and-more', art='xenoverse-3-tudo-que-se-sabe'),
 dict(d='2027-12-31', qc=('2027','2027'), ts=('Sparking! ZERO no Switch','Sparking! ZERO DLC on Switch'), cat='jogo', quando=('2027, sem dia definido', '2027, no exact date'),
      t=('DLC Super Limit-Breaking NEO no Switch e Switch 2', 'Super Limit-Breaking NEO DLC on Switch and Switch 2'),
      x=('O pacote que saiu em julho de 2026 nas outras plataformas chega aos consoles da Nintendo.', 'The pack released in July 2026 on other platforms comes to Nintendo consoles.'),
      src='https://finalweapon.net/2026/07/29/dragon-ball-sparking-zero-super-limit-breaking-neo-nintendo-switch-2-2027/'),
 dict(d='2099-01-01', qc=('Em breve','Soon'), ts=('Anime da Patrulha Galáctica','Galactic Patrol anime'), cat='anime', quando=('Sem data', 'No date yet'),
      t=('Dragon Ball Super: The Galactic Patrol', 'Dragon Ball Super: The Galactic Patrol'),
      x=('O anime que vai adaptar o arco de Moro do mangá. A Toei ainda não anunciou a estreia.', 'The anime adapting the manga\'s Moro arc. Toei has not announced a premiere date.'),
      src=None),
]

CATS = {'anime': ('Anime', 'Anime'), 'manga': ('Mangá', 'Manga'), 'jogo': ('Jogo', 'Game'), 'evento': ('Evento', 'Event')}
