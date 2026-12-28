# Onde comprar cada jogo. Endereços oficiais abertos e conferidos em 28/12/2026 (Steam, PlayStation, Xbox, Nintendo, Google Play e App Store).
# '' = não vendido nessa loja nesse país; nota explica. fis = busca do físico na Amazon (link de afiliado)
CONFERIDO = ('28 de dezembro de 2026', 'December 28, 2026')
def _st(i): return 'https://store.steampowered.com/app/%d/' % i
def _ps(s): return ('https://www.playstation.com/pt-br/games/%s/' % s, 'https://www.playstation.com/en-us/games/%s/' % s)
def _xb(s, i): return ('https://www.xbox.com/pt-BR/games/store/%s/%s' % (s, i), 'https://www.xbox.com/en-US/games/store/%s/%s' % (s, i))
def _nt(s): return ('https://www.nintendo.com/pt-br/store/products/%s/' % s, 'https://www.nintendo.com/us/store/products/%s/' % s)
def _gp(i): return ('https://play.google.com/store/apps/details?id=%s&hl=pt_BR' % i, 'https://play.google.com/store/apps/details?id=%s&hl=en' % i)
def _ap(i): return ('https://apps.apple.com/br/app/id%d' % i, 'https://apps.apple.com/us/app/id%d' % i)
D2 = lambda u: (u, u)
LOJA = {
 'sparking-zero': dict(pc=D2(_st(1790600)), ps=_ps('dragon-ball-sparking-zero'), xbox=_xb('dragon-ball-sparking-zero', '9n7xmjjhnfc3'), switch=_nt('dragon-ball-sparking-zero-switch'), switch2=_nt('dragon-ball-sparking-zero-switch-2'), fis='dragon ball sparking zero', fisps='ps5'),
 'xenoverse-2': dict(pc=D2(_st(454650)), ps=_ps('dragon-ball-xenoverse-2'), xbox=_xb('dragon-ball-xenoverse-2', 'bx03760d0qgn'), switch=_nt('dragon-ball-xenoverse-2-for-nintendo-switch-switch'), fis='dragon ball xenoverse 2'),
 'fighterz': dict(pc=D2(_st(678950)), ps=_ps('dragon-ball-fighterz'), xbox=_xb('dragon-ball-fighterz-xbox-series-xs-xbox-one', '9p6hkh56d3dh'), switch=_nt('dragon-ball-fighterz-switch'), fis='dragon ball fighterz'),
 'kakarot': dict(pc=D2(_st(851850)), ps=_ps('dragon-ball-z-kakarot'), xbox=_xb('dragon-ball-z-kakarot', 'bt5x0xgcwgd6'), switch=_nt('dragon-ball-z-kakarot-plus-a-new-power-awakens-set-switch'), fis='dragon ball z kakarot', fisps='playstation'),
 'the-breakers': dict(pc=('', _st(1276760)), ps=('', _ps('dragon-ball-the-breakers')[1]), xbox=('', _xb('dragon-ball-the-breakers', '9nw5bhkz45cl')[1]), switch=('', _nt('dragon-ball-the-breakers-switch')[1]), fis='dragon ball the breakers', nota=dict((k, ('Hoje a versão digital não é vendida no Brasil.', '')) for k in ('pc', 'ps', 'xbox', 'switch'))),
 'gekishin-squadra': dict(gratis=1, pc=('', _st(2072560)), ps=('https://store.playstation.com/pt-br/concept/10007638', 'https://store.playstation.com/en-us/concept/10007638'), switch=_nt('dragon-ball-gekishin-squadra-switch'), cel=_gp('com.bandainamcoent.dbgekishinsquadra'), apple=_ap(6744439943), nota=dict(pc=('A Steam não oferece o jogo no Brasil hoje. Dá para jogar grátis no console e no celular.', ''))),
 'legends': dict(gratis=1, cel=_gp('com.bandainamcoent.dblegends_ww'), apple=('', _ap(1358222641)[1]), nota=dict(cel=('Não está na App Store do Brasil hoje, e no Google Play depende do aparelho.', ''))),
 'dokkan-battle': dict(gratis=1, cel=_gp('com.bandainamcogames.dbzdokkanww'), apple=_ap(951627425)),
 'xenoverse-3': dict(breve=1, pc=D2(_st(1857810)), ps=_ps('dragon-ball-xenoverse-3'), xbox=_xb('dragon-ball-xenoverse-3', '9n30klm8jp2s')),
}
# página de cada plataforma: arquivo pt/en, nome, cor, arte, nome da loja, sufixo da busca física, acessórios na Amazon
PAG = {
 'ps': dict(a=('playstation', 'playstation'), n=('PlayStation', 'PlayStation'), cor='#3f8cff', art='ab-anime', loja=('PlayStation Store', 'PlayStation Store'), fis=(('PlayStation', 'ps4'),),
   d=('Do Sparking! ZERO ao Kakarot, tudo o que dá para jogar de Dragon Ball no PS5 e no PS4.', 'From Sparking! ZERO to Kakarot, every Dragon Ball game you can play on PS5 and PS4.'),
   ac=((('Controle DualSense', 'DualSense controller'), 'controle dualsense ps5', 'dualsense controller ps5'), (('Console PS5', 'PS5 console'), 'console playstation 5', 'playstation 5 console'), (('Headset para PS5', 'PS5 headset'), 'headset ps5', 'ps5 headset'))),
 'xbox': dict(a=('xbox', 'xbox'), n=('Xbox', 'Xbox'), cor='#4ade5b', art='ab-guias', loja=('loja do Xbox', 'Xbox store'), fis=(('Xbox', 'xbox'),),
   d=('Os jogos de Dragon Ball para Xbox Series X|S e Xbox One, com o link oficial de cada um.', 'Dragon Ball games for Xbox Series X|S and Xbox One, each with its official link.'),
   ac=((('Controle Xbox', 'Xbox controller'), 'controle xbox series', 'xbox series controller'), (('Console Xbox Series', 'Xbox Series console'), 'console xbox series', 'xbox series console'), (('Headset para Xbox', 'Xbox headset'), 'headset xbox', 'xbox headset'))),
 'pc': dict(a=('pc-steam', 'pc-steam'), n=('PC e Steam', 'PC and Steam'), cor='#c7d6f5', art='ab-manga', loja=('Steam', 'Steam'), fis=(),
   d=('No PC o jogo é digital e fica na sua conta da Steam. Compre direto na página oficial.', 'On PC games are digital and stay on your Steam account. Buy straight from the official page.'),
   ac=((('Controle para PC', 'PC controller'), 'controle para pc gamer', 'pc game controller'), (('Placa de vídeo', 'Graphics card'), 'placa de video', 'graphics card'), (('Headset gamer', 'Gaming headset'), 'headset gamer', 'gaming headset'))),
 'switch': dict(a=('nintendo-switch', 'nintendo-switch'), n=('Nintendo Switch', 'Nintendo Switch'), cor='#ff5148', art='ab-sagas', loja=('Nintendo Store', 'Nintendo Store'), fis=(('Switch', 'nintendo switch'),),
   d=('Dragon Ball para jogar em casa ou levar no bolso, no Switch e no Switch 2.', 'Dragon Ball at home or on the go, on Switch and Switch 2.'),
   ac=((('Controle Pro', 'Pro Controller'), 'controle pro nintendo switch', 'nintendo switch pro controller'), (('Console Switch', 'Switch console'), 'console nintendo switch', 'nintendo switch console'), (('Cartão de memória', 'Memory card'), 'cartao microsd nintendo switch', 'microsd card nintendo switch'))),
 'cel': dict(a=('celular', 'mobile'), n=('Celular', 'Mobile'), cor='#a874ff', art='ab-jogos', loja=('Google Play', 'Google Play'), fis=(),
   d=('Todos são grátis para baixar, no Android e no iPhone.', 'All free to download, on Android and iPhone.'),
   ac=((('Controle para celular', 'Phone controller'), 'controle gamer celular bluetooth', 'mobile game controller bluetooth'), (('Carregador portátil', 'Power bank'), 'power bank', 'power bank'), (('Fone sem fio', 'Wireless earbuds'), 'fone bluetooth gamer', 'wireless gaming earbuds'))),
}
