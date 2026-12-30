/* PRO Dragon Hub: avatar em camadas com as imagens desenhadas.
   Pasta assets/av: uma folha por sexo (m, f) e por tipo de peça.
   corpo: 12 cores de pele, inteiro e sem pernas (usado com calça). cabeca: traço do rosto e da orelha que vem com cada cabelo.
   cabeca-pele: molde liso pintado com a cor da pele. cabelo, cabelo-tras e cabelo-chapeu (o que aparece embaixo de boné e capacete).
   rosto, partes (olhos, boca e nariz), barba, roupa, calca, acessorio e acessorio-pele. fundo e mascote servem para os dois.
   O arquivo com -g no nome é a versão média (60%), usada em tudo que aparece grande no site; a inteira só serve para baixar imagem.
   O arquivo com -p no nome é a versão pequena, usada nas fotinhas da comunidade e nas miniaturas. */
(function(root){
  var PT = typeof document === 'undefined' || (document.documentElement.lang || 'pt').indexOf('pt') === 0;
  function T(pt, en){ return PT ? pt : en; }
  var SCR = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  var BASE = SCR ? SCR.replace(/[^\/]*$/, '') + 'av/' : 'assets/av/';
  var META = /*META*/{"ver":"63","f":{"nh":31,"nf":25,"ne":13,"nk":4,"nn":10,"nb":0,"nt":21,"nc":15,"na":36,"atras":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"sob":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"sobf":[31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61],"topoH":[408,403,417,301,391,340,329,303,371,366,398,359,333,341,267,328,337,355,339,355,338,409,367,335,408,380,270,334,401,310,396],"larg":[227,211,213,259,248,218,193,232,215,202,208,256,235,222,216,299,210,245,224,208,274,216,200,259,253,198,248,367,208,257,236],"topoA":[397,415,396,336,392,369,368,384,383,364,333,295,285,412,414,325,371,389,402,500,374,410,566,428,395,398,490,389,321,395,420,399,344,440,545,266],"br":[[411,694,76,47],[419,688,63,22],[431,679,40,49],[413,683,78,61],[432,710,38,15],[408,678,86,64],[420,675,61,53],[411,691,80,48],[421,680,59,60],[416,690,73,19],[410,681,81,56],[411,688,80,24],[400,680,104,59],[399,686,105,36],[425,676,52,67],[419,674,63,54],[411,690,83,48],[398,677,105,61],[412,690,80,53],[432,704,38,7],[409,694,85,46],[402,685,99,48],[407,687,90,42],[413,703,77,23],[404,690,92,50]],"bk":[[398,688,104,56],[389,688,122,54],[394,695,112,38],[389,688,122,49]],"ab":[],"f":{"corpo":[252,708,399,618,12,2],"cabeca":[111,435,681,333,7,5],"cabeca-pele":[255,438,396,330,12,3],"cabelo":[78,261,747,675,6,6],"cabelo-tras":[108,522,687,471,7,5],"cabelo-chapeu":[144,498,609,492,8,8],"rosto":[303,513,294,240,16,2],"partes":[330,546,240,207,20,2],"roupa":[183,729,537,525,9,3],"calca":[288,933,324,405,15,1],"acessorio":[168,279,573,549,8,5],"acessorio-pele":[240,258,423,495,11,5]}},"m":{"nh":36,"nf":25,"ne":13,"nk":4,"nn":10,"nb":20,"nt":21,"nc":15,"na":36,"atras":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35],"sob":[-1,-1,-1,0,-1,1,2,-1,3,-1,-1,4,5,6,-1,-1,-1,7,8,9,10,11,12,13,14,15,16,17,18,19,20,-1,21,22,-1,23],"sobf":[24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59],"topoH":[345,314,252,290,298,276,310,311,247,248,372,351,288,364,351,371,346,217,207,253,194,201,198,224,211,137,233,215,314,314,356,340,198,357,335,196],"larg":[214,229,172,246,139,259,257,155,265,176,192,204,257,214,192,189,205,243,370,299,330,335,250,318,234,284,228,231,284,246,207,193,377,194,199,349],"topoA":[391,403,387,336,386,369,362,384,383,350,281,347,286,399,423,344,366,377,437,506,374,432,554,412,394,398,491,381,329,406,407,398,352,489,545,251],"br":[[416,665,70,74],[419,677,64,52],[432,677,40,50],[414,685,75,57],[433,679,38,48],[399,672,105,62],[406,671,85,66],[408,667,87,74],[412,670,79,69],[408,683,94,40],[396,675,110,64],[402,679,99,50],[384,661,133,82],[393,679,122,61],[413,660,76,83],[418,671,71,55],[406,672,93,72],[385,655,134,88],[385,672,134,92],[428,712,45,16],[404,667,96,75],[371,664,161,86],[374,669,155,77],[404,690,92,50],[405,699,93,29]],"bk":[[418,684,64,67],[405,688,91,48],[390,699,120,29],[398,688,104,56]],"ab":[[451,684,42,18],[451,684,33,16],[449,694,35,18],[450,686,38,18],[451,688,30,18],[451,688,28,18],[450,679,40,21],[454,689,30,15],[449,694,25,19],[450,719,20,20],[450,692,28,19],[451,682,48,26],[450,690,64,20],[450,699,64,47],[451,687,49,23],[450,676,52,27],[451,681,41,22],[450,679,51,24],[450,690,64,43],[450,683,46,23]],"f":{"corpo":[243,711,414,618,11,3],"cabeca":[72,435,765,333,6,7],"cabeca-pele":[111,210,621,558,7,6],"cabelo":[72,129,747,627,6,6],"cabelo-tras":[72,522,762,651,6,6],"cabelo-chapeu":[99,498,729,675,6,10],"rosto":[276,444,351,327,14,2],"partes":[327,546,246,210,19,2],"barba":[297,579,306,351,16,3],"roupa":[174,729,555,537,8,3],"calca":[288,933,324,399,15,1],"acessorio":[189,273,525,555,9,4],"acessorio-pele":[240,243,423,513,11,5]}},"cover":[1,1,1,0,1,0,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,0,0,0],"frente":[1,0,0,0,0,1,1,1,1,1,0,1,0,0,0,1,1,0,0,0,0,0,0,1,1,1,0,1,0,1,1,1,0,0,0,0],"pele":[32,33,34,35],"fica":[0,1,2,3,4,6,7,8,9,10,13,14,15,16,17,18,19,20,21,22,23,24,26,28,29,30,31,32,33,34,35,36,37,38,39,40]}/*END*/;
  var IMGV = META.ver, W = 900, H = 1350;
  var G = {};
  ['M', 'F'].forEach(function(s){
    var m = META[s.toLowerCase()];
    G[s] = {n: m.nh + 1, nf: m.nf, nb: m.nb, na: m.na, nt: m.nt, nc: m.nc, nn: m.nn, br: m.br, bk: m.bk, ab: m.ab, sobf: m.sobf, frente: META.frente, ne: m.ne, nk: m.nk, cover: META.cover, atras: m.atras, sob: m.sob, topoH: m.topoH, larg: m.larg, topoA: m.topoA, f: m.f};
  });
  var SKIN = [
    ['p1', T('Clara', 'Fair'), '#fde9d7'], ['p2', T('Pêssego', 'Peach'), '#facdaa'], ['p3', T('Dourada', 'Golden'), '#f3bc87'],
    ['p4', T('Morena clara', 'Tan'), '#db9c6e'], ['p5', T('Morena', 'Brown'), '#aa6a4b'], ['p6', T('Escura', 'Dark'), '#694335'],
    ['p7', T('Verde', 'Green'), '#92dc61'], ['p8', T('Rosa', 'Pink'), '#f9a3bb'], ['p9', T('Roxa', 'Purple'), '#a478d0'],
    ['p10', T('Azul', 'Blue'), '#5fd2eb'], ['p11', T('Vermelha', 'Red'), '#f26461'], ['p12', T('Branca', 'White'), '#eeedf4']
  ];
  function opts(sexo, key, pre, name, none){
    var l = none ? [{id: '', n: none}] : [], n = G[sexo][key];
    for(var i = 0; i < n; i++) l.push({id: pre + i, n: name + (i + 1)});
    return l;
  }
  var ACN = PT ? ["Turbante roxo", "Capacete preto", "Capacete de gelo", "Chifres vermelhos", "Capacete mecânico", "Orelhas de coelho", "Capacete de piloto", "Quepe", "Chapéu com laço", "Gorro com esfera", "Auréola", "Capacete viking", "Capacete verde de orelhas", "Capacete branco e roxo", "Capacete com antenas", "Chapéu alto branco", "Turbante com joia", "Chifres pretos", "Capacete vermelho", "Faixa vermelha", "Capacete dourado de chifres", "Capacete dourado", "Visor azul", "Lenço branco", "Chapéu redondo preto", "Boné laranja", "Faixa e óculos escuros", "Turbante com asas", "Coroa", "Boina", "Boné azul", "Chapéu de palha", "Tentáculo da cor da pele", "Antenas da cor da pele", "Orelhas pontudas da cor da pele", "Orelhas altas da cor da pele"] : ["Purple turban", "Black helmet", "Ice helmet", "Red horns", "Mech helmet", "Bunny ears", "Pilot helmet", "Peaked cap", "Hat with bow", "Beanie with orb", "Halo", "Viking helmet", "Green eared helmet", "White and purple helmet", "Helmet with antennae", "Tall white hat", "Jeweled turban", "Black horns", "Red helmet", "Red headband", "Golden horned helmet", "Golden helmet", "Blue visor", "White bandana", "Round black cap", "Orange cap", "Headband and sunglasses", "Winged turban", "Crown", "Beret", "Blue cap", "Straw hat", "Skin-tone tentacle", "Skin-tone antennae", "Skin-tone pointed ears", "Skin-tone tall ears"];
  var FUN = PT ? ["Casa na ilha", "Arena do torneio", "Planeta verde", "Templo branco", "Galáxia dourada", "Explosão de cores", "Deserto rochoso", "Cidade do futuro", "Templo no céu", "Vulcões", "Arena no espaço", "Energia azul"] : ["Island house", "Tournament arena", "Green planet", "White temple", "Golden galaxy", "Color burst", "Rocky desert", "Future city", "Sky temple", "Volcanoes", "Space arena", "Blue energy"];
  var MAN = PT ? ["Nuvem dourada", "Dragãozinho", "Gatinho com asas", "Robô esfera", "Anel de esferas", "Chaminha", "Dragão da galáxia"] : ["Golden cloud", "Little dragon", "Winged cat", "Sphere robot", "Orb ring", "Little flame", "Galaxy dragon"];
  var CAN = PT ? ["Cargo com bota", "Tática preta", "Treino verde", "Saia com bota", "Short azul de luta", "Short jeans com tênis", "Armadura dourada", "Roxa com pele", "Azul com faixa", "Armadura rosa", "Vinho com faixa", "Preta com bota branca", "Azul-marinho larga", "Armadura branca", "Azul-petróleo com faixa"] : ["Cargo and boots", "Black tactical", "Green training", "Skirt and boots", "Blue fight shorts", "Denim shorts and sneakers", "Golden armor", "Purple with fur", "Blue with sash", "Pink armor", "Wine with sash", "Black and white boots", "Loose navy", "White armor", "Teal with sash"];
  function named(l, pre, none){ return [{id: '', n: none}].concat(l.map(function(n, i){ return {id: pre + i, n: n}; })); }
  function hairOpts(sexo){ var l = [], n = G[sexo].n; for(var i = 0; i < n; i++) l.push({id: 'h' + i, n: i ? T('Cabelo ', 'Hair ') + i : T('Careca', 'Bald')}); return l; }
  function by(fn){ return {M: fn('M'), F: fn('F')}; }
  var CAT = {
    sexo: {n: T('Corpo', 'Body'), o: [{id: 'M', n: T('Masculino', 'Male')}, {id: 'F', n: T('Feminino', 'Female')}]},
    pele: {n: T('Cor da pele', 'Skin color'), color: {}, o: SKIN.map(function(s){ return {id: s[0], n: s[1]}; })},
    cabelo: {n: T('Cabelo', 'Hair'), byGender: by(hairOpts)},
    rosto: {n: T('Rosto pronto', 'Ready face'), byGender: by(function(s){ return opts(s, 'nf', 'r', T('Rosto ', 'Face '), T('Sem rosto pronto', 'No ready face')); })},
    olhos: {n: T('Olhos', 'Eyes'), byGender: by(function(s){ return opts(s, 'ne', 'e', T('Olhos ', 'Eyes '), T('Nenhum', 'None')); })},
    boca: {n: T('Boca', 'Mouth'), byGender: by(function(s){ return opts(s, 'nk', 'k', T('Boca ', 'Mouth '), T('Nenhuma', 'None')); })},
    nariz: {n: T('Nariz', 'Nose'), byGender: by(function(s){ return opts(s, 'nn', 'n', T('Nariz ', 'Nose '), T('Nenhum', 'None')); })},
    calca: {n: T('Calça e calçado', 'Pants and shoes'), byGender: by(function(){ return named(CAN, 'c', T('Só o short', 'Just shorts')); })},
    fundo: {n: T('Fundo', 'Background'), byGender: by(function(){ return named(FUN, 'f', T('Azul do site', 'Site blue')); })},
    mascote: {n: T('Mascote', 'Mascot'), byGender: by(function(){ return named(MAN, 'm', T('Nenhum', 'None')); })},
    roupa: {n: T('Parte de cima', 'Top'), byGender: by(function(s){ return opts(s, 'nt', 't', T('Roupa ', 'Top '), T('Sem camisa', 'No top')); })},
    barba: {n: T('Barba e bigode', 'Beard and mustache'), byGender: by(function(s){ return opts(s, 'nb', 'b', T('Barba ', 'Beard '), T('Nenhuma', 'None')); })},
    acessorio: {n: T('Acessório de cabeça', 'Headwear'), byGender: by(function(s){ var l = opts(s, 'na', 'a', '', T('Nenhum', 'None')); return l.map(function(o, i){ return i ? {id: o.id, n: ACN[i - 1] || o.n} : o; }); })}
  };
  CAT.olhos.o = CAT.olhos.byGender.M; CAT.nariz.o = CAT.nariz.byGender.M; CAT.calca.o = CAT.calca.byGender.M; CAT.fundo.o = CAT.fundo.byGender.M; CAT.mascote.o = CAT.mascote.byGender.M; CAT.boca.o = CAT.boca.byGender.M; CAT.roupa.o = CAT.roupa.byGender.M; CAT.cabelo.o = CAT.cabelo.byGender.M; CAT.rosto.o = CAT.rosto.byGender.M; CAT.barba.o = CAT.barba.byGender.M; CAT.acessorio.o = CAT.acessorio.byGender.M;
  SKIN.forEach(function(s){ CAT.pele.color[s[0]] = s[2]; });
  var TABS = [{n: T('Corpo e pele', 'Body and skin'), k: ['sexo', 'pele']}, {n: T('Cabelo', 'Hair'), k: ['cabelo']}, {n: T('Rosto', 'Face'), k: ['rosto']}, {n: T('Barba', 'Beard'), k: ['barba']}, {n: T('Acessórios', 'Headwear'), k: ['acessorio']}];
  var DEF = {v: 6, sexo: 'M', pele: 'p2', cabelo: 'h36', rosto: 'r5', olhos: '', boca: '', barba: '', acessorio: '', roupa: 't2', calca: 'c2', nariz: '', fundo: '', mascote: ''};
  var OLDSKIN = {t1: 'p1', t2: 'p2', t3: 'p3', t4: 'p4', t5: 'p5', t6: 'p6', x_verde: 'p7', x_lilas: 'p9', x_azul: 'p10', x_ouro: 'p3'};
  // peças desenhadas só para o corpo feminino: não aparecem no armário masculino. Quem já tinha uma salva fica com a peça livre do lado
  var SOF = {roupa: {t3: 't2'}, calca: {c3: 'c2'}};
  ['roupa', 'calca'].forEach(function(k){ CAT[k].byGender.M = CAT[k].byGender.M.filter(function(o){ return !SOF[k][o.id]; }); CAT[k].o = CAT[k].byGender.F; });
  function hash(s){ var h = 2166136261; String(s || 'x').split('').forEach(function(ch){ h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; }); return h; }
  function find(cat, id){ var C = CAT[cat]; if(!C || !C.o) return null; for(var i = 0; i < C.o.length; i++) if(C.o[i].id === id) return C.o[i]; return null; }
  function pick(v, pre, n){ var i = new RegExp('^' + pre + '\\d+$').test(v || '') ? +v.slice(1) : -1; return i >= 0 && i < n ? pre + i : ''; }
  function clean(cfg){
    cfg = cfg || {};
    var c = {v: 6}, ok = cfg.v === 4 || cfg.v === 5 || cfg.v === 6;
    c.sexo = cfg.sexo === 'F' ? 'F' : 'M';
    var g = G[c.sexo];
    var p = cfg.pele; if(!ok) p = OLDSKIN[p] || null;
    c.pele = find('pele', p) ? p : DEF.pele;
    var h = /^h\d+$/.test(cfg.cabelo || '') ? +cfg.cabelo.slice(1) : -1;
    if(!ok) h = 1 + hash(JSON.stringify(cfg)) % Math.max(1, g.n - 1);
    if(h < 0 || h >= g.n) h = Math.min(1, g.n - 1);
    c.cabelo = 'h' + h;
    // quem salvou antes de existirem rostos ganha o primeiro rosto
    c.rosto = ok && 'rosto' in cfg ? pick(cfg.rosto, 'r', g.nf) : (g.nf ? 'r0' : '');
    if(/^(sem|adm|t1|t2|t3|apo|fan)$/.test(cfg.emb || '')) c.emb = cfg.emb; if(/^n[0-6]$/.test(cfg.aura || '')) c.aura = cfg.aura;   // emblema escolhido; quem tem direito é conferido no comunidade.js
    c.barba = ok ? pick(cfg.barba, 'b', g.nb) : '';
    c.acessorio = cfg.v === 6 ? pick(cfg.acessorio, 'a', g.na) : '';
    // a lista de acessórios encolheu na versão 6: acha a mesma peça pela posição antiga
    if(cfg.v === 5 && /^a\d+$/.test(cfg.acessorio || '')){ var na = META.fica.indexOf(+cfg.acessorio.slice(1)); if(na >= 0) c.acessorio = 'a' + na; }
    c.olhos = ok ? pick(cfg.olhos, 'e', g.ne) : '';
    c.boca = ok ? pick(cfg.boca, 'k', g.nk) : '';
    c.nariz = cfg.v === 6 ? pick(cfg.nariz, 'n', g.nn) : '';
    if(c.olhos || c.boca || c.nariz) c.rosto = '';
    c.calca = cfg.v === 6 ? pick(cfg.calca, 'c', g.nc) : '';
    c.fundo = cfg.v === 6 ? pick(cfg.fundo, 'f', FUN.length) : '';
    c.mascote = cfg.v === 6 ? pick(cfg.mascote, 'm', MAN.length) : '';
    c.roupa = ok && 'roupa' in cfg ? pick(cfg.roupa, 't', g.nt) : (g.nt ? 't0' : '');
    if(c.sexo === 'M'){ c.roupa = SOF.roupa[c.roupa] || c.roupa; c.calca = SOF.calca[c.calca] || c.calca; }
    return c;
  }
  // onde cada mascote fica [centro x, centro y, tamanho]; o anel de esferas fica atrás do boneco
  var MPOS = [[694, 1130, 236], [694, 1080, 252], [694, 1110, 236], [694, 1100, 226], [450, 640, 640], [690, 1090, 240], [694, 1080, 252]];
  // a boca encolhe e muda de altura para caber na abertura de cada barba
  function cabe(bb, ab){
    var s = Math.max(.8, Math.min(1, 2 * ab[2] * 1.05 / bb[2], (ab[3] + 12) / bb[3]));
    return {s: s, cx: bb[0] + bb[2] / 2, cy: bb[1], x: ab[0], y: Math.max(ab[1] - 4, ab[1] + (ab[3] - bb[3] * s) / 2)};
  }
  var DENTRO = [8, 12, 16, 17], CORTE = {M: {4: 966, 5: 976, 18: 968}, F: {4: 978, 5: 978, 18: 955}};
  // camadas de baixo para cima. t: folha, i: célula, q: pedaço da tela [x, y, largura, altura] quando não é a peça toda, z: escala e posição nova
  function layers(c){
    var g = G[c.sexo], L = [], p = +c.pele.slice(1) - 1, a = c.acessorio ? +c.acessorio.slice(1) : -1, h = +c.cabelo.slice(1) - 1, cobre = a >= 0 && g.cover[a], m = c.mascote ? +c.mascote.slice(1) : -1;
    if(m === 4) L.push({t: 'mascote', i: m, r: MPOS[m]});
    if(h >= 0 && !cobre && g.atras[h] >= 0) L.push({t: 'cabelo-tras', i: g.atras[h]});
    if(h >= 0 && cobre && g.sob[h] >= 0) L.push({t: 'cabelo-chapeu', i: g.sob[h]});
    L.push({t: 'corpo', i: c.calca ? SKIN.length + p : p});
    var cab = cobre || h < 0 ? 0 : h + 1;
    L.push({t: 'cabeca-pele', i: cab, cor: SKIN[p][2]});
    L.push({t: 'cabeca', i: cab});
    // camisa curta entra por dentro da calça; nas de faixa, a calça começa na altura da faixa
    var ti = c.roupa ? +c.roupa.slice(1) : -1, dentro = DENTRO.indexOf(ti) >= 0, cl = c.calca && {t: 'calca', i: +c.calca.slice(1)}, y0 = CORTE[c.sexo][ti];
    if(cl && y0) cl.q = [0, y0, W, H - y0];
    if(cl && !dentro) L.push(cl);
    if(ti >= 0) L.push({t: 'roupa', i: ti});
    if(cl && dentro) L.push(cl);
    var ri = c.rosto ? +c.rosto.slice(1) : -1, ki = c.boca ? +c.boca.slice(1) : -1, b = c.barba ? +c.barba.slice(1) : -1;
    if(ri >= 0) L.push(b < 0 ? {t: 'rosto', i: ri} : {t: 'rosto', i: ri, q: [0, 0, W, g.br[ri][1]]});
    if(c.olhos) L.push({t: 'partes', i: +c.olhos.slice(1)});
    if(c.nariz) L.push({t: 'partes', i: g.ne + g.nk + (+c.nariz.slice(1))});
    if(ki >= 0 && b < 0) L.push({t: 'partes', i: g.ne + ki});
    if(b >= 0){
      L.push({t: 'barba', i: b});
      if(ri >= 0) L.push({t: 'rosto', i: ri, q: g.br[ri], z: cabe(g.br[ri], g.ab[b])});
      if(ki >= 0) L.push({t: 'partes', i: g.ne + ki, q: g.bk[ki], z: cabe(g.bk[ki], g.ab[b])});
      L.push({t: 'barba', i: g.nb + b});
    }
    if(h >= 0 && !cobre) L.push({t: 'cabelo', i: h});
    if(h >= 0 && cobre && g.frente[a] && g.sobf[h] >= 0) L.push({t: 'cabelo-chapeu', i: g.sobf[h]});
    if(a >= 0){
      var k = META.pele.indexOf(a);
      if(k >= 0) L.push({t: 'acessorio-pele', i: k * SKIN.length + p});
      L.push({t: 'acessorio', i: a});
    }
    if(m >= 0 && m !== 4) L.push({t: 'mascote', i: m, r: MPOS[m]});
    return L;
  }
  // enquadramento: aproxima o máximo que dá sem cortar cabelo alto nem chapéu
  function view(c, head){
    var g = G[c.sexo], a = c.acessorio ? +c.acessorio.slice(1) : -1, h = +c.cabelo.slice(1) - 1, topo = 430;
    if(a >= 0) topo = Math.min(topo, g.topoA[a]);
    if(h >= 0 && !(a >= 0 && g.cover[a])) topo = Math.min(topo, g.topoH[h]);
    if(head === 'rosto') return [250, 440, 400, 400];
    if(head){ var y = Math.max(0, Math.min(350, topo - 22)), s = 806 - y; return [W / 2 - s / 2, y, s, s]; }
    var y2 = Math.max(0, Math.min(400, topo - 28)), h2 = 1344 - y2, w2 = h2 * 2 / 3;
    if(h >= 0 && (!(a >= 0 && g.cover[a]) || g.sob[h] >= 0)) w2 = Math.max(w2, 2 * g.larg[h] + 14);
    if(c.mascote) w2 = Math.max(w2, c.mascote === 'm4' ? 664 : 730);
    if(w2 * 1.5 > h2){ h2 = w2 * 1.5; y2 = 1344 - h2; }
    return [W / 2 - w2 / 2, y2, w2, h2];
  }
  function sheet(c, t, small){ return BASE + (t === 'mascote' || t === 'fundo' ? '' : c.sexo.toLowerCase() + '-') + t + (small === true ? '-p' : small || '') + '.webp?v=' + IMGV; }
  // só a peça usada, em vez da folha inteira com todas: o boneco passa de 1,3 MB para uns 60 KB
  var VAZIAS = {"m-corpo":[24,25,26,27,28,29,30,31,32],"m-cabeca":[37,38,39,40,41],"m-cabeca-pele":[37,38,39,40,41],"m-rosto":[25,26,27],"m-partes":[27,28,29,30,31,32,33,34,35,36,37],"m-barba":[32,38,40,41,42,43,44,45,46,47],"m-roupa":[21,22,23],"m-acessorio":[34,35],"m-acessorio-pele":[48,49,50,51,52,53,54],"f-cabeca":[32,33,34],"f-cabeca-pele":[32,33,34,35],"f-cabelo":[31,32,33,34,35],"f-cabelo-tras":[31,32,33,34],"f-cabelo-chapeu":[62,63],"f-rosto":[25,26,27,28,29,30,31],"f-partes":[27,28,29,30,31,32,33,34,35,36,37,38,39],"f-roupa":[21,22,23,24,25,26],"f-acessorio":[34,35,36,37,38,39],"f-acessorio-pele":[48,49,50,51,52,53,54]};
  function peca(c, t, i, small){
    var n = (t === 'mascote' || t === 'fundo' ? '' : c.sexo.toLowerCase() + '-') + t; if(VAZIAS[n] && VAZIAS[n].indexOf(i) >= 0) return '';
    return BASE + 'p/' + n + (small === true ? '-p' : small) + '-' + i + '.webp?v=' + IMGV;
  }
  // mesmo lugar de place(), com o recorte contado dentro da peça
  function solta(l, F){
    var r = place(l, F), z = l.z ? l.z.s : 1, f = F[l.t]; if(l.r){ r.ox = 0; r.iw = l.r[2]; return r; }
    r.ox -= (l.i % f[4]) * f[2] * z; r.oy -= Math.floor(l.i / f[4]) * f[3] * z; r.iw = f[2] * z; r.ih = f[3] * z; return r;
  }
  function pc(n){ return (+(n * 100).toFixed(3)) + '%'; }
  // recorte na folha (em unidades da tela) e lugar onde ele aparece
  function place(l, F){
    if(l.r){ var d = l.r[2]; return {x: l.r[0] - d / 2, y: l.r[1] - d / 2, w: d, h: d, ox: l.i * d, oy: 0, iw: 7 * d, ih: d}; }
    var f = F[l.t], q = l.q || f, x = Math.max(q[0], f[0]), y = Math.max(q[1], f[1]), w = Math.min(q[0] + q[2], f[0] + f[2]) - x, h = Math.min(q[1] + q[3], f[1] + f[3]) - y;
    var r = {x: x, y: y, w: w, h: h, ox: (l.i % f[4]) * f[2] + x - f[0], oy: Math.floor(l.i / f[4]) * f[3] + y - f[1], iw: f[4] * f[2], ih: f[5] * f[3]}, z = l.z;
    if(z){ r.x = z.x + (x - z.cx) * z.s; r.y = z.y + (y - z.cy) * z.s; ['w', 'h', 'ox', 'oy', 'iw', 'ih'].forEach(function(k){ r[k] *= z.s; }); }
    return r;
  }
  function html(c, head, small){
    var V = view(c, head), F = G[c.sexo].f, H1 = '';
    if(c.fundo){
      var fi = +c.fundo.slice(1), k = V[3] / V[2];
      H1 = '<b class="fd" style="background-image:url(' + peca(c, 'fundo', fi, small) + ');background-size:' + pc(k) + ' 100%;background-position:50% 50%"></b>';
      if(!head) H1 += '<b class="sb" style="left:' + pc((270 - V[0]) / V[2]) + ';top:' + pc((1283 - V[1]) / V[3]) + ';width:' + pc(360 / V[2]) + ';height:' + pc(62 / V[3]) + '"></b>';
    }
    return H1 + layers(c).map(function(l){
      var r = solta(l, F), u = peca(c, l.t, l.i, small), url = 'url(' + u + ')', size = pc(r.iw / r.w) + ' ' + pc(r.ih / r.h), pos = (r.iw > r.w + .01 ? pc(r.ox / (r.iw - r.w)) : '0') + ' ' + (r.ih > r.h + .01 ? pc(r.oy / (r.ih - r.h)) : '0');
      var box = '<b style="left:' + pc((r.x - V[0]) / V[2]) + ';top:' + pc((r.y - V[1]) / V[3]) + ';width:' + pc(r.w / V[2]) + ';height:' + pc(r.h / V[3]) + ';';
      if(!u) return '';
      if(l.cor) return box + 'background:' + l.cor + ';-webkit-mask:' + url + ' ' + pos + '/' + size + ' no-repeat;mask:' + url + ' ' + pos + '/' + size + ' no-repeat"></b>';
      return box + 'background-image:' + url + ';background-size:' + size + ';background-position:' + pos + '"></b>';
    }).join('');
  }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  // opt.rosto: aproxima no rosto, para as miniaturas de rosto, olhos, boca e barba
  // opt.bust: só a cabeça (quadrado). Sem bust: corpo inteiro (2:3). opt.mini usa as folhas pequenas; opt.big, as grandes
  // o avatar de quem está na conta fica guardado pronto no navegador: uma imagem pequena no lugar de várias folhas em toda página
  var MEU = {b: null, c: null}; try{ ['b', 'c'].forEach(function(k){ MEU[k] = JSON.parse(localStorage.getItem('pdh-fig-' + k) || 'null'); }); }catch(_){}
  function marca(c){ return hash(JSON.stringify(c)).toString(36) + '.' + IMGV; }
  var VIU = {}, NV = 0;
  function junto(c, small){   // enquanto o corpo ainda não foi baixado nenhuma vez, espera as peças e mostra tudo de uma vez
    if(typeof Image === 'undefined' || typeof document === 'undefined') return '';
    var k = peca(c, 'corpo', 0, small); if(VIU[k]) return ''; var id = ++NV, foi = false;
    function mostra(){ if(foi) return; foi = true; VIU[k] = 1; document.querySelectorAll('[data-vem="' + id + '"]').forEach(function(e){ e.removeAttribute('data-vem'); }); }
    Promise.all(layers(c).map(function(l){ var u = peca(c, l.t, l.i, small); return u ? load(u).catch(function(){}) : 0; })).then(mostra); setTimeout(mostra, 1800);
    return ' data-vem="' + id + '"';
  }
  function svg(cfg, opt){
    opt = opt || {}; var c = clean(cfg), head = opt.rosto ? 'rosto' : !!opt.bust, small = opt.mini || (head && !opt.big) ? true : '-g';
    var lab = opt.label ? ' role="img" aria-label="' + esc(opt.label) + '"' : ' aria-hidden="true"', q = head === true ? MEU.b : head ? null : MEU.c;
    var pronta = q && !opt.vivo && q.h === marca(c);
    return '<i class="pav4 ' + (head ? 'head' : 'full') + '"' + lab + (pronta ? '' : junto(c, small)) + '>' + (pronta ? '<img src="' + q.d + '" alt="" draggable="false">' : html(c, head, small)) + '</i>';
  }
  function guarda(cfg){
    var c = clean(cfg), g = clean(cfg); g.fundo = '';
    [['b', c, {bust: true, size: 200}], ['c', g, {size: 760}]].forEach(function(x){
      var m = marca(x[1]); if(MEU[x[0]] && MEU[x[0]].h === m) return; x[2].noBg = true; x[2].folha = '-g';
      render(x[1], x[2]).then(function(cv){ var o = {h: m, d: cv.toDataURL('image/webp', .9)}; MEU[x[0]] = o; try{ localStorage.setItem('pdh-fig-' + x[0], JSON.stringify(o)); }catch(_){} }, function(){});
    });
  }
  var IMGS = {};
  function load(src){ if(!IMGS[src]) IMGS[src] = new Promise(function(res, rej){ var i = new Image(); i.onload = function(){ res(i); }; i.onerror = rej; i.src = src; }); return IMGS[src]; }
  // imagem para baixar
  function render(cfg, opt){
    opt = opt || {}; var c = clean(cfg), head = !!opt.bust, V = view(c, head), F = G[c.sexo].f, L = layers(c), S = (opt.size || (head ? 512 : 900)) / V[3];
    var P = opt.folha, onde = P ? solta : place;
    if(P) L = L.filter(function(l){ return peca(c, l.t, l.i, P); });
    return Promise.all(L.map(function(l){ return load(P ? peca(c, l.t, l.i, P) : sheet(c, l.t)); }).concat(c.fundo ? [load(P ? peca(c, 'fundo', +c.fundo.slice(1), P) : sheet(c, 'fundo'))] : [])).then(function(im){
      var cv = document.createElement('canvas'); cv.width = Math.round(V[2] * S); cv.height = Math.round(V[3] * S);
      var x = cv.getContext('2d'), w = cv.width, h = cv.height;
      if(!opt.noBg){ var g = x.createRadialGradient(w / 2, h * .4, 10, w / 2, h * .45, h * .7); g.addColorStop(0, '#2c4bb0'); g.addColorStop(1, '#0d1536'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      x.imageSmoothingQuality = 'high';
      if(c.fundo){
        var fu = im[L.length], fi = P ? 0 : +c.fundo.slice(1), e = fu.naturalWidth / (P ? 1 : 4), lw = e * w / h; x.drawImage(fu, (fi % 4) * e + (e - lw) / 2, Math.floor(fi / 4) * e, lw, e, 0, 0, w, h);
        if(!head){ x.save(); x.translate((W / 2 - V[0]) * S, (1314 - V[1]) * S); x.scale(1, .17); var so = x.createRadialGradient(0, 0, 0, 0, 0, 180 * S); so.addColorStop(0, 'rgba(0,0,0,.5)'); so.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = so; x.fillRect(-180 * S, -180 * S, 360 * S, 360 * S); x.restore(); }
      }
      L.forEach(function(l, n){
        var r = onde(l, F), ex = im[n].naturalWidth / r.iw, ey = im[n].naturalHeight / r.ih, dx = (r.x - V[0]) * S, dy = (r.y - V[1]) * S, dw = r.w * S, dh = r.h * S;
        if(!l.cor){ x.drawImage(im[n], r.ox * ex, r.oy * ey, r.w * ex, r.h * ey, dx, dy, dw, dh); return; }
        var t = document.createElement('canvas'); t.width = Math.ceil(dw); t.height = Math.ceil(dh); var y = t.getContext('2d'); y.imageSmoothingQuality = 'high';
        y.drawImage(im[n], r.ox * ex, r.oy * ey, r.w * ex, r.h * ey, 0, 0, dw, dh); y.globalCompositeOperation = 'source-in'; y.fillStyle = l.cor; y.fillRect(0, 0, t.width, t.height);
        x.drawImage(t, dx, dy);
      });
      return cv;
    });
  }
  function hydrate(rootEl){
    if(typeof document === 'undefined') return;
    (rootEl || document).querySelectorAll('[data-avcfg]:not([data-avok])').forEach(function(el){
      el.setAttribute('data-avok', '1');
      var cfg; try{ cfg = JSON.parse(el.getAttribute('data-avcfg')); }catch(_){ return; }
      el.innerHTML = svg(cfg, {bust: true, big: /\bbig\b/.test(el.className), label: el.getAttribute('data-alt') || ''});
    });
  }
  if(typeof document !== 'undefined'){
    if('MutationObserver' in window){ var pend = false; new MutationObserver(function(){ if(pend) return; pend = true; requestAnimationFrame(function(){ pend = false; hydrate(); }); }).observe(document.documentElement, {childList: true, subtree: true}); }
    document.addEventListener('DOMContentLoaded', function(){ hydrate(); });
  }
  function rnd(n){ return Math.floor(Math.random() * n); }
  function livre(cat, i, n, s, min){ var p = {cabelo: 'h', rosto: 'r', barba: 'b', roupa: 't', calca: 'c', acessorio: 'a', fundo: 'f', mascote: 'm'}[cat]; min = min || 0; for(var k = 0; k < n && req(cat, p + i, s); k++) i = i + 1 < n ? i + 1 : min; return req(cat, p + i, s) ? '' : p + i; }
  function random(){
    var s = Math.random() < .5 ? 'M' : 'F', g = G[s], montado = Math.random() < .4;
    var c = {v: 6, sexo: s, pele: SKIN[rnd(SKIN.length)][0], cabelo: livre('cabelo', 1 + rnd(g.n - 1), g.n, s, 1), rosto: montado ? '' : livre('rosto', rnd(g.nf), g.nf, s), roupa: livre('roupa', rnd(g.nt), g.nt, s), calca: livre('calca', rnd(g.nc), g.nc, s), barba: g.nb && Math.random() < .35 ? livre('barba', rnd(g.nb), g.nb, s) : '', acessorio: Math.random() < .3 ? livre('acessorio', rnd(g.na), g.na, s) : '', fundo: Math.random() < .7 ? livre('fundo', rnd(FUN.length), FUN.length, s) : '', mascote: Math.random() < .35 ? livre('mascote', rnd(MAN.length), MAN.length, s) : ''};
    if(montado){ c.olhos = 'e' + rnd(g.ne); c.nariz = 'n' + rnd(g.nn); c.boca = 'k' + rnd(g.nk); }
    return clean(c);
  }
  // avatar inicial de quem ainda não montou o seu: sempre o mesmo para a mesma pessoa
  function seed(id){
    var h = hash(id), s = h % 2 ? 'F' : 'M', g = G[s];
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    var p = SKIN[h % 6][0];
    h = Math.imul(h ^ (h >>> 11), 2246822519) >>> 0;
    return clean({v: 6, sexo: s, pele: p, cabelo: livre('cabelo', 1 + h % Math.max(1, g.n - 1), g.n, s, 1), rosto: livre('rosto', (h >>> 7) % g.nf, g.nf, s), roupa: livre('roupa', (h >>> 3) % g.nt, g.nt, s), calca: livre('calca', (h >>> 5) % g.nc, g.nc, s)});
  }
  // peças exclusivas voltam quando as roupas chegarem; por enquanto tudo é livre
  var LEVELS = [0, 500, 2000, 6000, 12000, 25000];
  var LVNAME = PT ? ['Saibaman', 'Guerreiro Z', 'Super Saiyajin', 'Super Saiyajin Deus', 'Super Saiyajin Blue', 'Instinto Superior'] : ['Saibaman', 'Z Fighter', 'Super Saiyan', 'Super Saiyan God', 'Super Saiyan Blue', 'Ultra Instinct'];
  // ordem na tela: nenhum, pretos, coloridos, top 3, top 2, top 1, assinante, admin. O número do nome acompanha a ordem
  var ORDEM = {"M":{"cabelo":[11,29,12,20,28,5,36,32,31,33,30,14,1,6,8,9,15,16,3,27,2,13,24,17,7,4,34,35,10,19,18,26,21,22,23,25],"barba":[12,16,17,18,19,0,11,15,4,9,14,8,1,5,6,13,2,10,3,7],"olhos":[0,10,3,1,12,2,4,5,9,7,8,11,6],"rosto":[23,9,19,8,22,24,18,21,5,12,14,13,17,20,6,7,10,3,15,11,0,1,4,2,16],"roupa":[4,5,11,1,12,16,2,17,10,14,15,7,19,8,0,6,20,13,9,18,3],"calca":[11,0,2,14,3,5,9,1,12,4,8,13,6,10,7],"acessorio":[24,5,4,15,23,26,19,29,8,31,11,30,6,33,32,34,35,7,16,12,14,2,13,25,9,1,22,20,27,28,10,18,3,0,21,17],"fundo":[3,6,2,0,5,1,7,11,4,8,9,10],"mascote":[0,3,4,2,1,5,6]},"F":{"cabelo":[25,7,20,14,18,15,17,16,1,11,13,22,30,23,4,26,3,24,19,2,31,6,29,28,21,27,9,12,8,10,5],"olhos":[0,3,1,2,10,4,5,7,9,8,11,12,6],"rosto":[24,9,19,8,21,22,23,14,18,5,13,12,17,20,6,7,10,3,15,11,0,1,4,2,16],"roupa":[4,5,11,1,12,16,2,17,10,14,15,7,19,8,0,6,20,13,9,18,3],"calca":[11,0,2,14,3,5,9,1,12,4,8,13,6,10,7],"acessorio":[24,5,4,15,23,26,19,29,8,31,11,30,6,33,32,34,35,7,16,12,14,2,13,25,9,1,22,20,27,28,10,18,3,0,21,17],"fundo":[3,6,2,0,5,1,7,11,4,8,9,10],"mascote":[0,3,4,2,1,5,6]}};
  ['M', 'F'].forEach(function(s){ Object.keys(ORDEM[s]).forEach(function(k){
    var l = CAT[k].byGender[s], pos = {}; ORDEM[s][k].forEach(function(n, i){ pos[n] = i + 1; });
    function p(o){ return !o.id || o.id === 'h0' ? 0 : pos[+o.id.slice(1)] || 99; }
    l.sort(function(a, b){ return p(a) - p(b); }); l.forEach(function(o){ if(p(o)) o.n = o.n.replace(/ \d+$/, ' ' + p(o)); });
  }); });
  CAT.pele.o.sort(function(a, b){ var q = ['p6', 'p5', 'p4', 'p3', 'p2', 'p1', 'p12', 'p11', 'p7', 'p10', 'p9', 'p8']; return q.indexOf(a.id) - q.indexOf(b.id); });
  // peças exclusivas: c = sai na cápsula diária, e = prêmio do Torneio do Poder, d = código que fica no Discord, a = assinante do canal, t1 a t3 = posição no ranking geral, adm = administrador
  // a mesma lista fica no banco (tabela avatar_itens), que confere na hora de salvar
  var REQ = {"roupa:t6":"t1","roupa:t20":"t1","calca:c6":"t1","acessorio:a28":"t1","acessorio:a10":"t1","acessorio:a27":"t1","acessorio:a20":"t1","fundo:f4":"t1","fundo:f8":"t1","mascote:m4":"t1","mascote:m2":"t1","rosto:r4":"t1","M:cabelo:h21":"t1","M:cabelo:h26":"t1","M:barba:b10":"t1","F:cabelo:h9":"t1","F:cabelo:h12":"t1","roupa:t8":"t2","roupa:t0":"t2","calca:c13":"t2","calca:c8":"t2","acessorio:a1":"t2","acessorio:a22":"t2","fundo:f11":"t2","fundo:f7":"t2","mascote:m3":"t2","rosto:r1":"t2","M:cabelo:h18":"t2","M:barba:b2":"t2","F:cabelo:h27":"t2","roupa:t19":"t3","calca:c12":"t3","calca:c4":"t3","acessorio:a9":"t3","acessorio:a25":"t3","fundo:f1":"t3","mascote:m0":"t3","rosto:r0":"t3","M:cabelo:h19":"t3","M:cabelo:h10":"t3","M:barba:b13":"t3","F:cabelo:h21":"t3","roupa:t13":"a","roupa:t9":"a","calca:c10":"a","acessorio:a3":"a","acessorio:a18":"a","fundo:f9":"a","mascote:m5":"a","mascote:m1":"a","rosto:r2":"a","M:cabelo:h22":"a","M:barba:b3":"a","F:cabelo:h8":"a","roupa:t18":"adm","roupa:t3":"adm","calca:c7":"adm","acessorio:a21":"adm","acessorio:a0":"adm","acessorio:a17":"adm","fundo:f10":"adm","mascote:m6":"adm","rosto:r16":"adm","M:cabelo:h25":"adm","M:cabelo:h23":"adm","M:barba:b7":"adm","F:cabelo:h5":"adm","F:cabelo:h10":"adm","fundo:f5":"d","acessorio:a13":"c","acessorio:a12":"c","acessorio:a14":"c","acessorio:a16":"c","acessorio:a2":"c","roupa:t15":"c","calca:c1":"c","roupa:t7":"e"};
  // peças do Passe do Guerreiro: só ficam trancadas depois que o banco do passe responde
  var REQP = ['acessorio:a26', 'acessorio:a6', 'roupa:t16', 'acessorio:a11', 'fundo:f3', 'acessorio:a7', 'roupa:t12', 'acessorio:a4'];
  function passe(){ REQP.forEach(function(k){ REQ[k] = 'p'; }); try{ localStorage.setItem('pdh-passe-on', '1'); }catch(_){} }
  try{ if(localStorage.getItem('pdh-passe-on')) passe(); }catch(_){}
  function req(cat, id, sexo){ return id ? REQ[cat + ':' + id] || REQ[(sexo || 'M') + ':' + cat + ':' + id] || null : null; }
  // quem: {admin, apoiador, pos}. Campo desconhecido (undefined) não bloqueia
  function canUse(r, quem, peca){
    if(!r || !quem || quem.admin) return true;
    if(r === 'c' || r === 'e' || r === 'd' || r === 'p') return !quem.itens || quem.itens.indexOf(peca) >= 0;
    if(r === 'adm') return quem.admin === undefined;
    if(r === 'a') return quem.apoiador !== false && quem.apoiador !== null;
    return quem.pos === undefined || (quem.pos > 0 && quem.pos <= +r.slice(1));
  }
  function reqLabel(r){ return r === 'c' ? T('Cápsula', 'Capsule') : r === 'e' ? T('Torneio', 'Tournament') : r === 'd' ? 'Discord' : r === 'p' ? T('Passe', 'Pass') : r === 'adm' ? 'Admin' : r === 'a' ? T('Assinante', 'Member') : 'Top ' + r.slice(1); }
  var TRAVA = ['cabelo', 'rosto', 'barba', 'roupa', 'calca', 'acessorio', 'fundo', 'mascote'];
  function locked(cfg, quem){
    var c = clean(cfg), L = [];
    TRAVA.forEach(function(k){ var r = req(k, c[k], c.sexo); if(r && !canUse(r, quem, k + ':' + c[k])){ var o = CAT[k].byGender[c.sexo].filter(function(x){ return x.id === c[k]; })[0]; L.push({cat: k, id: c[k], req: r, n: o ? o.n : ''}); } });
    return L;
  }
  // conjuntos: cada categoria com cabelo, rosto, roupa, fundo e mascote no tema da moldura, do cartão e do emblema
  var SETS = [
    {k: 'fan', n: T('Lendário Verde', 'Green Legend'), t: {rosto: 'r3', roupa: 't2', calca: 'c2', fundo: 'f2'}, M: {cabelo: 'h24'}, F: {cabelo: 'h4'}},
    {k: 't3', n: T('Mestre do Dojo', 'Dojo Master'), t: {rosto: 'r0', roupa: 't19', calca: 'c12', fundo: 'f1', mascote: 'm0'}, M: {cabelo: 'h19'}, F: {cabelo: 'h21'}},
    {k: 't2', n: T('Raio Azul', 'Blue Lightning'), t: {rosto: 'r1', roupa: 't8', calca: 'c13', fundo: 'f11', mascote: 'm3'}, M: {cabelo: 'h18'}, F: {cabelo: 'h27'}},
    {k: 't1', n: T('Rei Celestial', 'Celestial King'), t: {rosto: 'r4', roupa: 't6', calca: 'c6', acessorio: 'a28', fundo: 'f4', mascote: 'm4'}, M: {cabelo: 'h21'}, F: {cabelo: 'h9', nome: T('Rainha Celestial', 'Celestial Queen')}},
    {k: 'apo', n: T('Fogo Divino', 'Divine Fire'), t: {rosto: 'r2', roupa: 't13', calca: 'c10', acessorio: 'a3', fundo: 'f9', mascote: 'm5'}, M: {cabelo: 'h22'}, F: {cabelo: 'h8'}},
    {k: 'adm', n: T('Lorde da Galáxia', 'Galaxy Lord'), t: {rosto: 'r16', roupa: 't18', calca: 'c7', fundo: 'f10', mascote: 'm6'}, M: {cabelo: 'h25'}, F: {cabelo: 'h10', nome: T('Lady da Galáxia', 'Galaxy Lady')}}
  ];
  function vestir(k, cfg){
    var s = SETS.filter(function(x){ return x.k === k; })[0], c = {v: 6, sexo: cfg.sexo, pele: cfg.pele, emb: cfg.emb, aura: cfg.aura}; if(!s) return cfg;
    [s.t, s[cfg.sexo]].forEach(function(o){ for(var q in o) if(q !== 'nome') c[q] = o[q]; }); return clean(c);
  }
  // troca o que a pessoa não pode usar por uma peça livre (quem perde o topo devolve os itens do topo)
  function strip(cfg, quem){
    var L = locked(cfg, quem); if(!L.length) return cfg;
    var c = clean(cfg), D = {cabelo: 'h36', rosto: 'r5', roupa: 't2', calca: 'c2'}; L.forEach(function(x){ c[x.cat] = D[x.cat] || ''; }); return clean(c);
  }
  var API = {guarda: guarda, V: 6, seed: seed, svg: svg, clean: clean, layers: layers, CAT: CAT, TABS: TABS, DEF: DEF, SKIN: SKIN, G: G, find: find, passe: passe, sheet: sheet, peca: peca, solta: solta, view: view, LEVELS: LEVELS, LVNAME: LVNAME, req: req, canUse: canUse, reqLabel: reqLabel, locked: locked, strip: strip, REQ: REQ, SETS: SETS, vestir: vestir, render: render, hydrate: hydrate, random: random};
  if(typeof module !== 'undefined') module.exports = API; else root.PDHAV = API;
})(this);
