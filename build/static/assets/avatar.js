/* PRO Dragon Hub: avatar montável (personagem próprio, desenho original em camadas SVG).
   Itens com id começando em "x_" são exclusivos de apoiadores (o banco confere isso também). */
(function(){
  var PT = (document.documentElement.lang || 'pt').indexOf('pt') === 0;
  var INK = '#10142a';
  function T(pt, en){ return PT ? pt : en; }

  var PELE = [['p1', '#f8d6b8'], ['p2', '#f1c08e'], ['p3', '#d9a066'], ['p4', '#a86b3c'], ['p5', '#7a4a26'], ['p6', '#4f3220'], ['p7', '#8fd16a'], ['p8', '#c9b3f0'], ['x_p9', '#9fb6ff']];
  var CORES_CABELO = [['preto', '#1b1b24'], ['castanho', '#5a3825'], ['dourado', '#ffd23f'], ['azul', '#3fa9ff'], ['rosa', '#ff6fb5'], ['prata', '#d9dde8'], ['vermelho', '#e23b3b'], ['verde', '#4fc46a'], ['x_magenta', '#ff3fd2']];
  var CORES_ROUPA = [['laranja', '#ff7a1a'], ['azul', '#2f6fe0'], ['roxo', '#7b4fd6'], ['verde', '#2fa86a'], ['vermelho', '#d8312f'], ['preto', '#262a3a'], ['branco', '#eef1f8'], ['x_ouro', '#e8b22a']];
  var AURAS = [['nenhuma', null], ['dourada', '#ffd23f'], ['azul', '#40c8ff'], ['vermelha', '#ff4b3a'], ['roxa', '#b46cff'], ['verde', '#5ff07a'], ['x_prata', '#e8ecff'], ['x_arcoiris', 'rainbow']];
  var FUNDOS = [['ceu', '#2b6cff', '#7fc0ff'], ['noite', '#101a44', '#2a3c8a'], ['deserto', '#d98a3a', '#ffd08a'], ['planeta', '#a8322a', '#ff8a5a'], ['floresta', '#1f6b45', '#6fd19a'], ['torneio', '#5b4b8a', '#c9b3f0'], ['x_divino', '#2b0f5c', '#ffcf5a']];

  var SET = {
    pele:     {n: T('Pele', 'Skin'), color: PELE},
    cabelo:   {n: T('Cabelo', 'Hair'), items: [['espetado', T('Espetado', 'Spiky')], ['curto', T('Curto', 'Short')], ['moicano', T('Moicano', 'Mohawk')], ['longo', T('Longo e rebelde', 'Long and wild')], ['rabo', T('Rabo de cavalo', 'Ponytail')], ['coque', T('Coque', 'Bun')], ['franja', T('Franja', 'Bob')], ['careca', T('Careca', 'Bald')], ['x_chamas', T('Chamas divinas', 'Divine flames')]]},
    corCabelo:{n: T('Cor do cabelo', 'Hair color'), color: CORES_CABELO},
    olhos:    {n: T('Olhos', 'Eyes'), items: [['normal', T('Atentos', 'Alert')], ['serio', T('Sérios', 'Serious')], ['feliz', T('Felizes', 'Happy')], ['bravo', T('Bravos', 'Angry')], ['x_brilho', T('Brilho divino', 'Divine glow')]]},
    boca:     {n: T('Boca', 'Mouth'), items: [['sorriso', T('Sorriso', 'Smile')], ['confiante', T('Confiante', 'Confident')], ['serio', T('Séria', 'Serious')], ['grito', T('Grito de poder', 'Power shout')]]},
    roupa:    {n: T('Roupa', 'Outfit'), items: [['kimono', T('Kimono de treino', 'Training gi')], ['armadura', T('Armadura de batalha', 'Battle armor')], ['regata', T('Regata', 'Tank top')], ['moletom', T('Moletom', 'Hoodie')], ['jaqueta', T('Jaqueta', 'Jacket')], ['manto', T('Manto de mestre', 'Master robe')], ['x_armadura_real', T('Armadura real', 'Royal armor')], ['x_manto_anjo', T('Manto celestial', 'Celestial robe')]]},
    corRoupa: {n: T('Cor da roupa', 'Outfit color'), color: CORES_ROUPA},
    sapato:   {n: T('Calçado', 'Shoes'), items: [['botas', T('Botas de combate', 'Combat boots')], ['tenis', T('Tênis', 'Sneakers')], ['sandalias', T('Sandálias', 'Sandals')], ['faixas', T('Faixas de treino', 'Training wraps')], ['x_botas_ouro', T('Botas douradas', 'Golden boots')]]},
    cabeca:   {n: T('Na cabeça', 'Headwear'), items: [['nenhum', T('Nada', 'None')], ['faixa', T('Faixa de treino', 'Headband')], ['bone', T('Boné', 'Cap')], ['x_aureola', T('Auréola', 'Halo')], ['x_coroa', T('Coroa', 'Crown')]]},
    rosto:    {n: T('No rosto', 'Face'), items: [['nenhum', T('Nada', 'None')], ['visor', T('Visor de batalha', 'Battle visor')], ['oculos', T('Óculos escuros', 'Sunglasses')], ['cicatriz', T('Cicatriz', 'Scar')]]},
    pescoco:  {n: T('No pescoço', 'Neck'), items: [['nenhum', T('Nada', 'None')], ['esfera', T('Pingente de esfera', 'Orb pendant')], ['cachecol', T('Cachecol', 'Scarf')], ['x_colar', T('Colar dos deuses', 'Gods\' necklace')]]},
    pulso:    {n: T('Nos pulsos', 'Wrists'), items: [['nenhum', T('Nada', 'None')], ['munhequeira', T('Munhequeiras', 'Wristbands')], ['luvas', T('Luvas de luta', 'Fight gloves')]]},
    aura:     {n: T('Aura', 'Aura'), color: AURAS},
    fundo:    {n: T('Fundo', 'Background'), color: FUNDOS}
  };
  var ORDER = ['pele', 'cabelo', 'corCabelo', 'olhos', 'boca', 'roupa', 'corRoupa', 'sapato', 'cabeca', 'rosto', 'pescoco', 'pulso', 'aura', 'fundo'];
  var DEF = {pele:'p2', cabelo:'curto', corCabelo:'castanho', olhos:'normal', boca:'sorriso', roupa:'kimono', corRoupa:'azul', sapato:'botas', cabeca:'nenhum', rosto:'nenhum', pescoco:'nenhum', pulso:'munhequeira', aura:'nenhuma', fundo:'ceu'};

  function pick(list, k){ for(var i = 0; i < list.length; i++) if(list[i][0] === k) return list[i]; return list[0]; }
  function clean(cfg){
    var c = {}; cfg = cfg || {};
    ORDER.forEach(function(k){ var s = SET[k], l = s.items || s.color; c[k] = pick(l, cfg[k])[0]; });
    return c;
  }
  function shade(hex, f){ var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function m(v){ return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); } return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1); }

  var uid = 0;
  function svg(cfg, opt){
    opt = opt || {}; var c = clean(cfg), id = 'pa' + (++uid);
    var skin = pick(PELE, c.pele)[1], hair = pick(CORES_CABELO, c.corCabelo)[1], cloth = pick(CORES_ROUPA, c.corRoupa)[1];
    var aura = pick(AURAS, c.aura)[1], bg = pick(FUNDOS, c.fundo);
    var st = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    var o = '<defs><linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + bg[1] + '"/><stop offset="1" stop-color="' + bg[2] + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4b6e"/><stop offset=".33" stop-color="#ffd23f"/><stop offset=".66" stop-color="#4fe0a0"/><stop offset="1" stop-color="#6aa8ff"/></linearGradient></defs>';
    // fundo
    o += '<rect width="200" height="200" fill="url(#' + id + 'b)"/>';
    if(c.fundo === 'noite' || c.fundo === 'x_divino') o += '<g fill="#fff" opacity=".8"><circle cx="30" cy="30" r="1.6"/><circle cx="170" cy="24" r="1.2"/><circle cx="150" cy="60" r="1.8"/><circle cx="44" cy="80" r="1.1"/><circle cx="176" cy="110" r="1.4"/><circle cx="22" cy="130" r="1.6"/></g>';
    if(c.fundo === 'deserto' || c.fundo === 'planeta') o += '<path d="M0 170 Q40 150 80 166 T160 160 T200 164 V200 H0Z" fill="' + shade(bg[1], -.25) + '"/>';
    if(c.fundo === 'floresta') o += '<g fill="' + shade(bg[1], -.3) + '"><path d="M10 200 L30 140 L50 200Z"/><path d="M150 200 L172 130 L194 200Z"/></g>';
    if(c.fundo === 'torneio') o += '<rect x="0" y="168" width="200" height="32" fill="#d9d2c0"/><path d="M0 168 H200" stroke="' + INK + '" stroke-width="2"/>';
    if(c.fundo === 'x_divino') o += '<circle cx="100" cy="92" r="70" fill="none" stroke="#ffcf5a" stroke-width="2" opacity=".6"/>';
    // aura
    if(aura){
      var af = aura === 'rainbow' ? 'url(#' + id + 'r)' : aura;
      o += '<path d="M100 2 C112 22 128 14 134 30 C150 22 150 44 160 52 C176 70 170 96 178 118 C186 150 168 176 160 200 H40 C32 176 14 150 22 118 C30 96 24 70 40 52 C50 44 50 22 66 30 C72 14 88 22 100 2Z" fill="' + af + '" opacity=".55"/>' +
           '<path d="M100 24 C110 38 122 34 126 46 C140 44 138 62 146 70 C158 88 152 110 158 130 C162 156 150 176 146 200 H54 C50 176 38 156 42 130 C48 110 42 88 54 70 C62 62 60 44 74 46 C78 34 90 38 100 24Z" fill="' + (aura === 'rainbow' ? '#fff' : shade(aura, .5)) + '" opacity=".45"/>';
    }
    // cabelo de trás
    var hb = {longo: 'M66 62 C52 90 46 120 34 150 L58 132 L54 160 L76 136 L80 108Z M134 62 C148 90 154 120 166 150 L142 132 L146 160 L124 136 L120 108Z',
              rabo: 'M126 50 C150 52 162 76 156 110 C152 128 142 140 132 150 C138 128 140 108 132 92Z',
              franja: 'M64 70 C60 96 64 108 72 112 L128 112 C136 108 140 96 136 70Z',
              x_chamas: 'M64 70 C50 90 52 118 44 138 L66 120 L70 100Z M136 70 C150 90 148 118 156 138 L134 120 L130 100Z'}[c.cabelo];
    if(hb) o += '<path d="' + hb + '" fill="' + hair + '"' + st + '/>';
    // pernas e calçado
    var pants = c.roupa === 'regata' || c.roupa === 'moletom' || c.roupa === 'jaqueta' ? '#2b3550' : (c.roupa === 'armadura' || c.roupa === 'x_armadura_real' ? '#1f2c6b' : cloth);
    o += '<path d="M80 150 L80 176 L98 176 L100 158 L102 176 L120 176 L120 150Z" fill="' + pants + '"' + st + '/>';
    var shoe = {botas: ['#f4f4f4', '#ffd23f'], tenis: ['#e23b3b', '#fff'], sandalias: ['#8a5a32', skin], faixas: ['#efe6d2', '#c9bea4'], x_botas_ouro: ['#ffcf3a', '#fff3b0']}[c.sapato];
    if(c.sapato === 'botas' || c.sapato === 'x_botas_ouro') o += '<path d="M76 166 h24 v18 h-28 q-2 -8 4 -10Z M100 166 h24 q6 2 4 10 v8 h-28Z" fill="' + shoe[0] + '"' + st + '/><path d="M76 166 h24 v6 h-24Z M100 166 h24 v6 h-24Z" fill="' + shoe[1] + '"' + st + '/>';
    else if(c.sapato === 'tenis') o += '<path d="M74 174 q2 -6 10 -6 h16 v14 h-26Z M100 168 h16 q8 0 10 6 v8 h-26Z" fill="' + shoe[0] + '"' + st + '/><path d="M74 180 h26 M100 180 h26" stroke="#fff" stroke-width="3"/>';
    else if(c.sapato === 'sandalias') o += '<path d="M76 172 h24 v10 h-24Z M100 172 h24 v10 h-24Z" fill="' + skin + '"' + st + '/><path d="M74 182 h28 M98 182 h28" stroke="' + shoe[0] + '" stroke-width="5"/><path d="M80 174 l8 6 l8 -6 M104 174 l8 6 l8 -6" stroke="' + shoe[0] + '" stroke-width="3" fill="none"/>';
    else o += '<path d="M78 166 h22 v16 h-22Z M100 166 h22 v16 h-22Z" fill="' + shoe[0] + '"' + st + '/><path d="M78 171 h22 M78 176 h22 M100 171 h22 M100 176 h22" stroke="' + shoe[1] + '" stroke-width="2"/>';
    // braços
    var sleeve = c.roupa === 'regata' || c.roupa === 'armadura' || c.roupa === 'x_armadura_real' ? skin : (c.roupa === 'kimono' ? skin : cloth);
    o += '<path d="M72 116 Q58 126 56 148" fill="none" stroke="' + INK + '" stroke-width="17" stroke-linecap="round"/><path d="M72 116 Q58 126 56 148" fill="none" stroke="' + sleeve + '" stroke-width="11" stroke-linecap="round"/>';
    o += '<path d="M128 116 Q142 126 144 148" fill="none" stroke="' + INK + '" stroke-width="17" stroke-linecap="round"/><path d="M128 116 Q142 126 144 148" fill="none" stroke="' + sleeve + '" stroke-width="11" stroke-linecap="round"/>';
    if(c.roupa === 'kimono' || c.roupa === 'manto' || c.roupa === 'x_manto_anjo') o += '<path d="M72 116 Q64 122 62 128" fill="none" stroke="' + INK + '" stroke-width="17" stroke-linecap="round"/><path d="M72 116 Q64 122 62 128" fill="none" stroke="' + (c.roupa === 'x_manto_anjo' ? '#eef1f8' : cloth) + '" stroke-width="11" stroke-linecap="round"/><path d="M128 116 Q136 122 138 128" fill="none" stroke="' + INK + '" stroke-width="17" stroke-linecap="round"/><path d="M128 116 Q136 122 138 128" fill="none" stroke="' + (c.roupa === 'x_manto_anjo' ? '#eef1f8' : cloth) + '" stroke-width="11" stroke-linecap="round"/>';
    // mãos e pulsos
    var hand = c.pulso === 'luvas' ? '#f4f4f4' : skin;
    o += '<circle cx="56" cy="152" r="8" fill="' + hand + '"' + st + '/><circle cx="144" cy="152" r="8" fill="' + hand + '"' + st + '/>';
    if(c.pulso === 'munhequeira') o += '<path d="M50 140 l12 2 l-1 7 l-12 -2Z M150 140 l-12 2 l1 7 l12 -2Z" fill="#2f6fe0"' + st + '/>';
    if(c.pulso === 'luvas') o += '<path d="M49 141 l14 2 l-1 6 l-14 -2Z M151 141 l-14 2 l1 6 l14 -2Z" fill="#d8312f"' + st + '/>';
    // tronco e roupa
    var torso = 'M70 122 Q72 106 88 104 L112 104 Q128 106 130 122 L128 156 L72 156Z';
    if(c.roupa === 'kimono'){
      o += '<path d="' + torso + '" fill="' + cloth + '"' + st + '/><path d="M88 104 L100 128 L112 104" fill="' + shade(cloth === '#eef1f8' ? '#2f6fe0' : cloth, -.45) + '"' + st + '/><path d="M72 144 H128 V152 H72Z" fill="' + (cloth === '#2f6fe0' ? '#ff7a1a' : '#2f6fe0') + '"' + st + '/>';
    } else if(c.roupa === 'armadura' || c.roupa === 'x_armadura_real'){
      var arm = c.roupa === 'armadura' ? '#f2f2f2' : '#f7e7a8', trim = c.roupa === 'armadura' ? cloth : '#e8b22a';
      o += '<path d="' + torso + '" fill="#1f2c6b"' + st + '/><path d="M74 114 Q100 102 126 114 L124 150 Q100 156 76 150Z" fill="' + arm + '"' + st + '/><path d="M64 110 Q72 98 86 104 L80 122 Q68 122 64 110Z M136 110 Q128 98 114 104 L120 122 Q132 122 136 110Z" fill="' + trim + '"' + st + '/><path d="M80 136 H120" stroke="' + shade(arm, -.25) + '" stroke-width="3"/>';
      if(c.roupa === 'x_armadura_real') o += '<path d="M92 120 l8 -8 l8 8 l-8 8Z" fill="#ff4b6e"' + st + '/>';
    } else if(c.roupa === 'regata'){
      o += '<path d="M78 156 L80 110 Q88 106 90 112 Q100 120 110 112 Q112 106 120 110 L122 156Z" fill="' + cloth + '"' + st + '/>';
    } else if(c.roupa === 'moletom'){
      o += '<path d="' + torso + '" fill="' + cloth + '"' + st + '/><path d="M86 104 Q100 118 114 104" fill="none"' + st + '/><path d="M86 132 H114 V148 H86Z" fill="' + shade(cloth, -.15) + '"' + st + '/><path d="M94 108 V124 M106 108 V124" stroke="#fff" stroke-width="2"/>';
    } else if(c.roupa === 'jaqueta'){
      o += '<path d="' + torso + '" fill="' + cloth + '"' + st + '/><path d="M90 104 L100 156 L110 104Z" fill="#eef1f8"' + st + '/><path d="M90 104 L84 122 L92 126 M110 104 L116 122 L108 126" fill="' + shade(cloth, -.2) + '"' + st + '/>';
    } else if(c.roupa === 'manto' || c.roupa === 'x_manto_anjo'){
      var rb = c.roupa === 'manto' ? cloth : '#eef1f8';
      o += '<path d="M70 122 Q72 106 88 104 L112 104 Q128 106 130 122 L136 170 L64 170Z" fill="' + rb + '"' + st + '/><path d="M86 104 L100 120 L114 104" fill="none"' + st + '/><path d="M70 140 H130" stroke="' + (c.roupa === 'manto' ? '#ffd23f' : '#2b0f5c') + '" stroke-width="6"/>';
      if(c.roupa === 'x_manto_anjo') o += '<path d="M84 104 Q100 96 116 104 L112 116 Q100 110 88 116Z" fill="#2b0f5c"' + st + '/><path d="M98 150 h4 v18 h-4Z" fill="#ffcf5a"/>';
    }
    // pescoço e colares
    o += '<path d="M92 96 H108 V108 Q100 112 92 108Z" fill="' + skin + '"' + st + '/>';
    if(c.pescoco === 'cachecol') o += '<path d="M84 102 Q100 112 116 102 L118 110 Q100 120 82 110Z M108 112 L114 132 L104 130Z" fill="#e23b3b"' + st + '/>';
    if(c.pescoco === 'esfera') o += '<path d="M90 106 Q100 120 110 106" fill="none" stroke="#c9a14a" stroke-width="2"/><circle cx="100" cy="122" r="7" fill="#ffa21a"' + st + '/><path d="M100 118 l1.4 2.8 3 .4 -2.2 2 .6 3 -2.8 -1.5 -2.8 1.5 .6 -3 -2.2 -2 3 -.4Z" fill="#e23b3b"/>';
    if(c.pescoco === 'x_colar') o += '<path d="M86 104 Q100 124 114 104" fill="none" stroke="#e8b22a" stroke-width="5"/><circle cx="100" cy="118" r="5" fill="#40c8ff"' + st + '/>';
    // cabeça
    o += '<circle cx="66" cy="74" r="7" fill="' + skin + '"' + st + '/><circle cx="134" cy="74" r="7" fill="' + skin + '"' + st + '/>';
    o += '<ellipse cx="100" cy="70" rx="33" ry="34" fill="' + skin + '"' + st + '/>';
    // olhos
    var ey = 74;
    if(c.olhos === 'feliz') o += '<path d="M82 76 Q88 68 94 76 M106 76 Q112 68 118 76" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>';
    else {
      var pr = c.olhos === 'bravo' ? 3 : 4.2, glow = c.olhos === 'x_brilho';
      o += '<ellipse cx="88" cy="' + ey + '" rx="7" ry="8" fill="' + (glow ? '#bff4ff' : '#fff') + '"' + st.replace('3"', '2.5"') + '/><ellipse cx="112" cy="' + ey + '" rx="7" ry="8" fill="' + (glow ? '#bff4ff' : '#fff') + '"' + st.replace('3"', '2.5"') + '/>';
      if(!glow) o += '<circle cx="89" cy="' + (ey + 1) + '" r="' + pr + '" fill="' + INK + '"/><circle cx="111" cy="' + (ey + 1) + '" r="' + pr + '" fill="' + INK + '"/><circle cx="90.5" cy="' + (ey - 1) + '" r="1.3" fill="#fff"/><circle cx="112.5" cy="' + (ey - 1) + '" r="1.3" fill="#fff"/>';
      else o += '<circle cx="88" cy="' + ey + '" r="3" fill="#40c8ff"/><circle cx="112" cy="' + ey + '" r="3" fill="#40c8ff"/>';
      if(c.olhos === 'serio') o += '<path d="M79 64 L96 66 M104 66 L121 64" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
      if(c.olhos === 'bravo') o += '<path d="M79 61 L96 68 M104 68 L121 61" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
      if(c.olhos === 'normal') o += '<path d="M80 62 Q88 58 96 62 M104 62 Q112 58 120 62" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    }
    // boca
    var mo = {sorriso: '<path d="M92 90 Q100 97 108 90" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>',
              confiante: '<path d="M92 91 Q102 95 110 88" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>',
              serio: '<path d="M93 92 H107" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>',
              grito: '<path d="M90 88 Q100 86 110 88 Q108 102 100 102 Q92 102 90 88Z" fill="#7a1a24" stroke="' + INK + '" stroke-width="2.5"/><path d="M92 89 H108" stroke="#fff" stroke-width="2"/>'}[c.boca];
    o += mo;
    if(c.rosto === 'cicatriz') o += '<path d="M118 82 L126 94 M119 90 L124 86" stroke="#b5654a" stroke-width="2.5" stroke-linecap="round"/>';
    // cabelo da frente
    var hf = {espetado: 'M64 76 L56 50 L74 58 L70 30 L88 46 L94 16 L106 42 L122 22 L122 48 L142 40 L136 62 L146 72 Q132 52 112 56 L104 48 L98 58 L88 50 L84 60 Q70 58 64 76Z',
              curto: 'M67 72 Q62 40 100 38 Q138 40 133 72 Q128 56 116 52 Q104 60 92 52 Q76 54 67 72Z',
              moicano: 'M90 52 L84 24 L96 32 L100 10 L106 32 L118 22 L112 52 Q100 46 90 52Z',
              longo: 'M64 78 L54 48 L72 54 L70 28 L88 42 L100 18 L110 40 L128 26 L128 52 L146 48 L138 70 Q128 54 112 56 L100 48 L88 56 Q72 58 64 78Z',
              rabo: 'M67 70 Q64 40 100 38 Q130 40 134 60 Q120 50 104 52 Q86 52 74 60Z',
              coque: 'M67 70 Q64 40 100 38 Q136 40 133 70 Q124 50 100 50 Q76 50 67 70Z',
              franja: 'M66 76 Q60 38 100 36 Q140 38 134 76 L126 60 L118 70 L112 56 L102 68 L96 56 L86 70 L80 58Z',
              x_chamas: 'M64 74 L48 40 L70 48 L62 12 L86 36 L100 0 L114 36 L138 12 L130 48 L152 40 L136 74 Q128 52 100 50 Q72 52 64 74Z'}[c.cabelo];
    if(c.cabelo === 'coque') o += '<circle cx="100" cy="30" r="12" fill="' + hair + '"' + st + '/>';
    if(c.cabelo === 'x_chamas') o += '<path d="' + hf + '" fill="' + hair + '" opacity=".45" transform="translate(100 60) scale(1.12) translate(-100 -60)"/>';
    if(c.cabelo === 'moicano') o += '<path d="M68 70 Q66 52 80 46 L84 56 Q74 60 68 70Z M132 70 Q134 52 120 46 L116 56 Q126 60 132 70Z" fill="' + shade(hair, .25) + '"' + st + '/>';
    if(hf) o += '<path d="' + hf + '" fill="' + hair + '"' + st + '/>';
    if(c.corCabelo === 'dourado' || c.corCabelo === 'x_magenta') o += '<path d="' + (hf || '') + '" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7" transform="translate(100 60) scale(.92) translate(-100 -60)"/>';
    // acessórios de cabeça e rosto
    if(c.cabeca === 'faixa') o += '<path d="M66 60 Q100 48 134 60 L134 68 Q100 56 66 68Z" fill="#d8312f"' + st + '/><path d="M134 62 L150 56 L146 68 L156 74 L136 68Z" fill="#d8312f"' + st + '/>';
    if(c.cabeca === 'bone') o += '<path d="M66 58 Q66 32 100 32 Q134 32 134 58Z" fill="' + cloth + '"' + st + '/><path d="M66 56 Q60 60 50 60 Q56 52 70 50Z" fill="' + shade(cloth, -.25) + '"' + st + '/><circle cx="100" cy="34" r="3" fill="' + INK + '"/>';
    if(c.cabeca === 'x_aureola') o += '<ellipse cx="100" cy="18" rx="26" ry="6" fill="none" stroke="#ffe27a" stroke-width="5"/><ellipse cx="100" cy="18" rx="26" ry="6" fill="none" stroke="#fff6c2" stroke-width="1.5"/>';
    if(c.cabeca === 'x_coroa') o += '<path d="M78 42 L78 22 L89 32 L100 16 L111 32 L122 22 L122 42Z" fill="#ffcf3a"' + st + '/><circle cx="100" cy="34" r="3.5" fill="#ff4b6e"/>';
    if(c.rosto === 'visor') o += '<path d="M126 66 L140 60 L142 80 L130 78Z" fill="#59e07a" opacity=".85"' + st + '/><path d="M104 70 Q100 60 106 64 L126 66" fill="none" stroke="' + INK + '" stroke-width="2.5"/><path d="M128 78 L136 88" stroke="' + INK + '" stroke-width="3"/>';
    if(c.rosto === 'oculos') o += '<path d="M78 68 H98 Q98 82 88 82 Q78 82 78 68Z M102 68 H122 Q122 82 112 82 Q102 82 102 68Z" fill="#1b1b24"' + st + '/><path d="M98 70 H102 M66 70 H78 M122 70 H134" stroke="' + INK + '" stroke-width="3"/>';
    var vb = opt.bust ? '34 4 132 132' : '0 0 200 200';
    return '<svg class="pav" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg"' + (opt.label ? ' role="img" aria-label="' + String(opt.label).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"') + ' preserveAspectRatio="xMidYMid slice">' + o + '</svg>';
  }
  var NAMES = {p1:['Tom 1','Tone 1'],p2:['Tom 2','Tone 2'],p3:['Tom 3','Tone 3'],p4:['Tom 4','Tone 4'],p5:['Tom 5','Tone 5'],p6:['Tom 6','Tone 6'],p7:['Verde','Green'],p8:['Lilás','Lilac'],x_p9:['Azul celeste','Sky blue'],
    preto:['Preto','Black'],castanho:['Castanho','Brown'],dourado:['Dourado','Golden'],azul:['Azul','Blue'],rosa:['Rosa','Pink'],prata:['Prata','Silver'],vermelho:['Vermelho','Red'],verde:['Verde','Green'],x_magenta:['Magenta','Magenta'],
    laranja:['Laranja','Orange'],roxo:['Roxo','Purple'],branco:['Branco','White'],x_ouro:['Ouro','Gold'],
    nenhuma:['Sem aura','No aura'],dourada:['Dourada','Golden'],vermelha:['Vermelha','Red'],roxa:['Roxa','Purple'],x_prata:['Prata','Silver'],x_arcoiris:['Arco-íris','Rainbow'],
    ceu:['Céu','Sky'],noite:['Noite','Night'],deserto:['Deserto','Desert'],planeta:['Planeta vermelho','Red planet'],floresta:['Floresta','Forest'],torneio:['Arena','Arena'],x_divino:['Reino divino','Divine realm']};
  function label(id){ var n = NAMES[id]; return n ? n[PT ? 0 : 1] : id; }
  function hasLocked(cfg){ cfg = clean(cfg); return ORDER.some(function(k){ return String(cfg[k]).indexOf('x_') === 0; }); }
  function random(allowX){
    var c = {};
    ORDER.forEach(function(k){ var l = (SET[k].items || SET[k].color).filter(function(x){ return allowX || x[0].indexOf('x_') !== 0; }); c[k] = l[Math.floor(Math.random() * l.length)][0]; });
    if(Math.random() < .5) c.aura = 'nenhuma';
    return c;
  }
  window.PDHAV = {SET: SET, ORDER: ORDER, DEF: DEF, svg: svg, clean: clean, hasLocked: hasLocked, random: random, pick: pick, label: label};
})();
