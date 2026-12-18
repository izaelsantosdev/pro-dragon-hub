/* PRO Dragon Hub: avatar v4, montado em camadas com as imagens desenhadas.
   assets/av/m01.webp ... f12.webp: corpo inteiro, uma folha por sexo e cor de pele.
   assets/av/m01-c.webp ... f12-c.webp: só a cabeça, para os avatares redondos e a foto de perfil.
   Em cada folha, 10 células por linha, nesta ordem: cabelos (a 0 é careca), rostos, barbas e acessórios.
   Rosto, barba e acessório são camadas transparentes que vão por cima do corpo com cabelo.
   Acessórios que cobrem a cabeça (capacete, chapéu) escondem o cabelo; os outros ficam junto. */
(function(root){
  var PT = typeof document === 'undefined' || (document.documentElement.lang || 'pt').indexOf('pt') === 0;
  function T(pt, en){ return PT ? pt : en; }
  var SCR = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  var BASE = SCR ? SCR.replace(/[^\/]*$/, '') + 'av/' : 'assets/av/';
  var META = /*META*/{"ver":"3","f":{"nh":32,"nf":25,"nb":0,"cover":[1,0,0,1,1,1,1,0,0,1,1,1,1,0,1,1,0,1,0,1,1,0,0,0,1,1,0,0,0,0,0,0,1,1,1,1,0,1,1,1,1,1],"rows":10},"m":{"nh":38,"nf":25,"nb":20,"cover":[1,1,1,1,1,1,1,0,0,1,1,1,1,0,1,1,0,1,1,1,0,0,0,1,0,0,0,0,0,0,1,1,1,1,0,1,1,1,1,1],"rows":13}}/*END*/;
  var IMGV = META.ver || '3', COLS = 10;
  var G = {};
  ['M', 'F'].forEach(function(s){
    var m = META[s.toLowerCase()] || {nh: 1, nf: 0, nb: 0, cover: [], rows: 1};
    G[s] = {n: m.nh, nf: m.nf, nb: m.nb, na: m.cover.length, cover: m.cover, rows: m.rows, offF: m.nh, offB: m.nh + m.nf, offA: m.nh + m.nf + m.nb};
  });
  var SKIN = [
    ['p1', T('Clara', 'Fair'), '#fde7d6'], ['p2', T('Pêssego', 'Peach'), '#fbccaa'], ['p3', T('Dourada', 'Golden'), '#f3bc85'],
    ['p4', T('Morena clara', 'Tan'), '#da9b6c'], ['p5', T('Morena', 'Brown'), '#aa684a'], ['p6', T('Escura', 'Dark'), '#674233'],
    ['p7', T('Verde', 'Green'), '#62d34e'], ['p8', T('Rosa', 'Pink'), '#f88fb7'], ['p9', T('Roxa', 'Purple'), '#9a55d8'],
    ['p10', T('Azul', 'Blue'), '#33c9f2'], ['p11', T('Vermelha', 'Red'), '#ee5357'], ['p12', T('Branca', 'White'), '#eef0f4']
  ];
  function opts(sexo, key, pre, name, none){
    var l = none ? [{id: '', n: none}] : [], n = G[sexo][key];
    for(var i = 0; i < n; i++) l.push({id: pre + i, n: name + (i + 1)});
    return l;
  }
  function hairOpts(sexo){ var l = [], n = G[sexo].n; for(var i = 0; i < n; i++) l.push({id: 'h' + i, n: i ? T('Cabelo ', 'Hair ') + i : T('Careca', 'Bald')}); return l; }
  function by(fn){ return {M: fn('M'), F: fn('F')}; }
  var CAT = {
    sexo: {n: T('Corpo', 'Body'), o: [{id: 'M', n: T('Masculino', 'Male')}, {id: 'F', n: T('Feminino', 'Female')}]},
    pele: {n: T('Cor da pele', 'Skin color'), color: {}, o: SKIN.map(function(s){ return {id: s[0], n: s[1]}; })},
    cabelo: {n: T('Cabelo', 'Hair'), byGender: by(hairOpts)},
    rosto: {n: T('Rosto', 'Face'), byGender: by(function(s){ return opts(s, 'nf', 'r', T('Rosto ', 'Face '), T('Sem rosto', 'No face')); })},
    barba: {n: T('Barba e bigode', 'Beard and mustache'), byGender: by(function(s){ return opts(s, 'nb', 'b', T('Barba ', 'Beard '), T('Nenhuma', 'None')); })},
    acessorio: {n: T('Acessório de cabeça', 'Headwear'), byGender: by(function(s){ return opts(s, 'na', 'a', T('Acessório ', 'Accessory '), T('Nenhum', 'None')); })}
  };
  CAT.cabelo.o = CAT.cabelo.byGender.M; CAT.rosto.o = CAT.rosto.byGender.M; CAT.barba.o = CAT.barba.byGender.M; CAT.acessorio.o = CAT.acessorio.byGender.M;
  SKIN.forEach(function(s){ CAT.pele.color[s[0]] = s[2]; });
  var TABS = [{n: T('Corpo e pele', 'Body and skin'), k: ['sexo', 'pele']}, {n: T('Cabelo', 'Hair'), k: ['cabelo']}, {n: T('Rosto', 'Face'), k: ['rosto']}, {n: T('Barba', 'Beard'), k: ['barba']}, {n: T('Acessórios', 'Headwear'), k: ['acessorio']}];
  var DEF = {v: 4, sexo: 'M', pele: 'p2', cabelo: 'h1', rosto: 'r0', barba: '', acessorio: ''};
  var OLDSKIN = {t1: 'p1', t2: 'p2', t3: 'p3', t4: 'p4', t5: 'p5', t6: 'p6', x_verde: 'p7', x_lilas: 'p9', x_azul: 'p10', x_ouro: 'p3'};
  function hash(s){ var h = 2166136261; String(s || 'x').split('').forEach(function(ch){ h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; }); return h; }
  function find(cat, id){ var C = CAT[cat]; if(!C || !C.o) return null; for(var i = 0; i < C.o.length; i++) if(C.o[i].id === id) return C.o[i]; return null; }
  function pick(v, pre, n){ var i = new RegExp('^' + pre + '\\d+$').test(v || '') ? +v.slice(1) : -1; return i >= 0 && i < n ? pre + i : ''; }
  function clean(cfg){
    cfg = cfg || {};
    var c = {v: 4};
    c.sexo = cfg.sexo === 'F' ? 'F' : 'M';
    var g = G[c.sexo];
    var p = cfg.pele; if(cfg.v !== 4) p = OLDSKIN[p] || null;
    c.pele = find('pele', p) ? p : DEF.pele;
    var h = /^h\d+$/.test(cfg.cabelo || '') ? +cfg.cabelo.slice(1) : -1;
    if(cfg.v !== 4) h = 1 + hash(JSON.stringify(cfg)) % Math.max(1, g.n - 1);
    if(h < 0 || h >= g.n) h = Math.min(1, g.n - 1);
    c.cabelo = 'h' + h;
    // quem salvou antes de existirem rostos ganha o primeiro rosto
    c.rosto = cfg.v === 4 && 'rosto' in cfg ? pick(cfg.rosto, 'r', g.nf) : (g.nf ? 'r0' : '');
    c.barba = cfg.v === 4 ? pick(cfg.barba, 'b', g.nb) : '';
    c.acessorio = cfg.v === 4 ? pick(cfg.acessorio, 'a', g.na) : '';
    return c;
  }
  // camadas de baixo para cima: corpo com cabelo, rosto, barba, acessório
  function layers(c){
    var g = G[c.sexo], L = [], a = c.acessorio ? +c.acessorio.slice(1) : -1;
    L.push(a >= 0 && g.cover[a] ? 0 : +c.cabelo.slice(1));
    if(c.rosto) L.push(g.offF + (+c.rosto.slice(1)));
    if(c.barba) L.push(g.offB + (+c.barba.slice(1)));
    if(a >= 0) L.push(g.offA + a);
    return L;
  }
  function pos(i, rows){ var col = i % COLS, row = Math.floor(i / COLS); return (col / (COLS - 1) * 100).toFixed(4) + '% ' + (rows > 1 ? (row / (rows - 1) * 100).toFixed(4) : 0) + '%'; }
  function sheet(c, head){ return BASE + c.sexo.toLowerCase() + ('0' + c.pele.slice(1)).slice(-2) + (head ? '-c' : '') + '.webp?v=' + IMGV; }
  function bg(c, head){
    var L = layers(c).reverse(), rows = G[c.sexo].rows, u = 'url(' + sheet(c, head) + ')';
    return 'background-image:' + L.map(function(){ return u; }).join(',') + ';background-size:' + L.map(function(){ return COLS * 100 + '% ' + rows * 100 + '%'; }).join(',') + ';background-position:' + L.map(function(i){ return pos(i, rows); }).join(',') + ';background-repeat:no-repeat';
  }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  // opt.bust: só a cabeça (quadrado). Sem bust: corpo inteiro (2:3)
  function svg(cfg, opt){
    opt = opt || {}; var c = clean(cfg), head = !!opt.bust;
    var lab = opt.label ? ' role="img" aria-label="' + esc(opt.label) + '"' : ' aria-hidden="true"';
    return '<i class="pav4 ' + (head ? 'head' : 'full') + '"' + lab + ' style="' + bg(c, head) + '"></i>';
  }
  var IMGS = {};
  function load(src){ if(!IMGS[src]) IMGS[src] = new Promise(function(res, rej){ var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function(){ res(i); }; i.onerror = rej; i.src = src; }); return IMGS[src]; }
  // imagem para baixar
  function render(cfg, opt){
    opt = opt || {}; var c = clean(cfg), head = !!opt.bust, cw = head ? 256 : 300, ch = head ? 256 : 450;
    var sc = (opt.size || (head ? 512 : 900)) / ch;
    return load(sheet(c, head)).then(function(img){
      var cv = document.createElement('canvas'); cv.width = Math.round(cw * sc); cv.height = Math.round(ch * sc);
      var x = cv.getContext('2d');
      if(!opt.noBg){ var g = x.createRadialGradient(cv.width / 2, cv.height * .4, 10, cv.width / 2, cv.height * .45, cv.height * .7); g.addColorStop(0, '#2c4bb0'); g.addColorStop(1, '#0d1536'); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); }
      x.imageSmoothingQuality = 'high';
      layers(c).forEach(function(i){ x.drawImage(img, (i % COLS) * cw, Math.floor(i / COLS) * ch, cw, ch, 0, 0, cv.width, cv.height); });
      return cv;
    });
  }
  function hydrate(rootEl){
    if(typeof document === 'undefined') return;
    (rootEl || document).querySelectorAll('[data-avcfg]:not([data-avok])').forEach(function(el){
      el.setAttribute('data-avok', '1');
      var cfg; try{ cfg = JSON.parse(el.getAttribute('data-avcfg')); }catch(_){ return; }
      el.innerHTML = svg(cfg, {bust: true, label: el.getAttribute('data-alt') || ''});
    });
  }
  if(typeof document !== 'undefined'){
    if('MutationObserver' in window){ var pend = false; new MutationObserver(function(){ if(pend) return; pend = true; requestAnimationFrame(function(){ pend = false; hydrate(); }); }).observe(document.documentElement, {childList: true, subtree: true}); }
    document.addEventListener('DOMContentLoaded', function(){ hydrate(); });
  }
  function rnd(n){ return Math.floor(Math.random() * n); }
  function random(){
    var s = Math.random() < .5 ? 'M' : 'F', g = G[s];
    return clean({v: 4, sexo: s, pele: SKIN[rnd(SKIN.length)][0], cabelo: 'h' + (1 + rnd(g.n - 1)), rosto: g.nf ? 'r' + rnd(g.nf) : '', barba: g.nb && Math.random() < .35 ? 'b' + rnd(g.nb) : '', acessorio: g.na && Math.random() < .3 ? 'a' + rnd(g.na) : ''});
  }
  // avatar inicial de quem ainda não montou o seu: sempre o mesmo para a mesma pessoa
  function seed(id){
    var h = hash(id), s = h % 2 ? 'F' : 'M', g = G[s];
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    var p = SKIN[h % 6][0];
    h = Math.imul(h ^ (h >>> 11), 2246822519) >>> 0;
    return clean({v: 4, sexo: s, pele: p, cabelo: 'h' + (1 + h % Math.max(1, g.n - 1)), rosto: g.nf ? 'r' + (h >>> 7) % g.nf : ''});
  }
  // peças exclusivas voltam quando as roupas chegarem; por enquanto tudo é livre
  var LEVELS = [0, 500, 2000, 6000, 12000, 25000];
  var LVNAME = PT ? ['Saibaman', 'Guerreiro Z', 'Super Saiyajin', 'Super Saiyajin Deus', 'Super Saiyajin Blue', 'Instinto Superior'] : ['Saibaman', 'Z Fighter', 'Super Saiyan', 'Super Saiyan God', 'Super Saiyan Blue', 'Ultra Instinct'];
  function req(){ return null; }
  function canUse(){ return true; }
  function reqKind(){ return null; }
  function reqLabel(){ return ''; }
  function locked(){ return []; }
  var API = {V: 4, seed: seed, svg: svg, clean: clean, layers: layers, CAT: CAT, TABS: TABS, DEF: DEF, SKIN: SKIN, G: G, find: find, sheet: sheet, bg: bg, LEVELS: LEVELS, LVNAME: LVNAME, req: req, reqKind: reqKind, canUse: canUse, reqLabel: reqLabel, locked: locked, render: render, hydrate: hydrate, random: random};
  if(typeof module !== 'undefined') module.exports = API; else root.PDHAV = API;
})(this);
