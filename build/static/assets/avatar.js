/* PRO Dragon Hub: avatar v4, montado com as imagens desenhadas (manequim + cabelo já na cor da pele).
   As imagens ficam em assets/av/: m01.webp ... f12.webp (corpo inteiro, uma folha por sexo e cor de pele)
   e m01-c.webp ... f12-c.webp (só a cabeça, para os avatares redondos). Em cada folha, uma célula por cabelo:
   a célula 0 é careca, as outras seguem a ordem das imagens da pasta "Novos avatares". */
(function(root){
  var PT = typeof document === 'undefined' || (document.documentElement.lang || 'pt').indexOf('pt') === 0;
  function T(pt, en){ return PT ? pt : en; }
  var SCR = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  var BASE = SCR ? SCR.replace(/[^\/]*$/, '') + 'av/' : 'assets/av/';
  var IMGV = '1';
  // folha de corpo: células de 300x450, 8 por linha. Folha de cabeça: células de 128x128, 8 por linha.
  var G = {M: {n: 38, rows: 5}, F: {n: 32, rows: 4}}, COLS = 8;
  var SKIN = [
    ['p1', T('Clara', 'Fair'), '#fde7d6'], ['p2', T('Pêssego', 'Peach'), '#fbccaa'], ['p3', T('Dourada', 'Golden'), '#f3bc85'],
    ['p4', T('Morena clara', 'Tan'), '#da9b6c'], ['p5', T('Morena', 'Brown'), '#aa684a'], ['p6', T('Escura', 'Dark'), '#674233'],
    ['p7', T('Verde', 'Green'), '#62d34e'], ['p8', T('Rosa', 'Pink'), '#f88fb7'], ['p9', T('Roxa', 'Purple'), '#9a55d8'],
    ['p10', T('Azul', 'Blue'), '#33c9f2'], ['p11', T('Vermelha', 'Red'), '#ee5357'], ['p12', T('Branca', 'White'), '#eef0f4']
  ];
  function hairOpts(sexo){ var l = [], n = G[sexo].n; for(var i = 0; i < n; i++) l.push({id: 'h' + i, n: i ? T('Cabelo ', 'Hair ') + i : T('Careca', 'Bald')}); return l; }
  var CAT = {
    sexo: {n: T('Corpo', 'Body'), o: [{id: 'M', n: T('Masculino', 'Male')}, {id: 'F', n: T('Feminino', 'Female')}]},
    pele: {n: T('Cor da pele', 'Skin color'), color: {}, o: SKIN.map(function(s){ return {id: s[0], n: s[1]}; })},
    cabelo: {n: T('Cabelo', 'Hair'), o: hairOpts('M'), byGender: {M: hairOpts('M'), F: hairOpts('F')}}
  };
  SKIN.forEach(function(s){ CAT.pele.color[s[0]] = s[2]; });
  var TABS = [{n: T('Corpo e pele', 'Body and skin'), k: ['sexo', 'pele']}, {n: T('Cabelo', 'Hair'), k: ['cabelo']}];
  var DEF = {v: 4, sexo: 'M', pele: 'p2', cabelo: 'h1'};
  var OLDSKIN = {t1: 'p1', t2: 'p2', t3: 'p3', t4: 'p4', t5: 'p5', t6: 'p6', x_verde: 'p7', x_lilas: 'p9', x_azul: 'p10', x_ouro: 'p3'};
  function hash(s){ var h = 2166136261; String(s || 'x').split('').forEach(function(ch){ h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; }); return h; }
  function find(cat, id){ var C = CAT[cat]; if(!C) return null; var l = C.o; for(var i = 0; i < l.length; i++) if(l[i].id === id) return l[i]; return null; }
  function clean(cfg){
    cfg = cfg || {};
    var c = {v: 4};
    c.sexo = cfg.sexo === 'F' ? 'F' : 'M';
    var p = cfg.pele; if(cfg.v !== 4) p = OLDSKIN[p] || null;
    c.pele = find('pele', p) ? p : DEF.pele;
    var h = /^h\d+$/.test(cfg.cabelo || '') ? +cfg.cabelo.slice(1) : -1;
    if(cfg.v !== 4) h = 1 + hash(JSON.stringify(cfg)) % (G[c.sexo].n - 1);
    if(h < 0 || h >= G[c.sexo].n) h = 1;
    c.cabelo = 'h' + h;
    return c;
  }
  function cell(c){ var i = +c.cabelo.slice(1); return {col: i % COLS, row: Math.floor(i / COLS), rows: G[c.sexo].rows}; }
  function sheet(c, head){ return BASE + c.sexo.toLowerCase() + ('0' + c.pele.slice(1)).slice(-2) + (head ? '-c' : '') + '.webp?v=' + IMGV; }
  function bg(c, head){
    var k = cell(c);
    return 'background-image:url(' + sheet(c, head) + ');background-size:' + COLS * 100 + '% ' + k.rows * 100 + '%;background-position:' + (k.col / (COLS - 1) * 100).toFixed(4) + '% ' + (k.rows > 1 ? (k.row / (k.rows - 1) * 100).toFixed(4) : 0) + '%;background-repeat:no-repeat';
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
  // imagem para baixar: corpo inteiro com fundo
  function render(cfg, opt){
    opt = opt || {}; var c = clean(cfg), head = !!opt.bust, cw = head ? 128 : 300, ch = head ? 128 : 450, k = cell(c);
    var sc = (opt.size || (head ? 512 : 900)) / ch;
    return load(sheet(c, head)).then(function(img){
      var cv = document.createElement('canvas'); cv.width = Math.round(cw * sc); cv.height = Math.round(ch * sc);
      var x = cv.getContext('2d');
      if(!opt.noBg){ var g = x.createRadialGradient(cv.width / 2, cv.height * .4, 10, cv.width / 2, cv.height * .45, cv.height * .7); g.addColorStop(0, '#2c4bb0'); g.addColorStop(1, '#0d1536'); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); }
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, k.col * cw, k.row * ch, cw, ch, 0, 0, cv.width, cv.height);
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
  function random(){
    var s = Math.random() < .5 ? 'M' : 'F';
    return clean({v: 4, sexo: s, pele: SKIN[Math.floor(Math.random() * SKIN.length)][0], cabelo: 'h' + (1 + Math.floor(Math.random() * (G[s].n - 1)))});
  }
  // avatar inicial de quem ainda não montou o seu: sempre o mesmo para a mesma pessoa
  function seed(id){
    var h = hash(id), s = h % 2 ? 'F' : 'M';
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    var p = SKIN[h % 6][0];
    h = Math.imul(h ^ (h >>> 11), 2246822519) >>> 0;
    return clean({v: 4, sexo: s, pele: p, cabelo: 'h' + (1 + h % (G[s].n - 1))});
  }
  // peças exclusivas voltam quando as roupas chegarem; por enquanto tudo é livre
  var LEVELS = [0, 500, 2000, 6000, 12000, 25000];
  var LVNAME = PT ? ['Saibaman', 'Guerreiro Z', 'Super Saiyajin', 'Super Saiyajin Deus', 'Super Saiyajin Blue', 'Instinto Superior'] : ['Saibaman', 'Z Fighter', 'Super Saiyan', 'Super Saiyan God', 'Super Saiyan Blue', 'Ultra Instinct'];
  function req(){ return null; }
  function canUse(){ return true; }
  function reqKind(){ return null; }
  function reqLabel(){ return ''; }
  function locked(){ return []; }
  var API = {V: 4, seed: seed, svg: svg, clean: clean, CAT: CAT, TABS: TABS, DEF: DEF, SKIN: SKIN, G: G, find: find, sheet: sheet, bg: bg, LEVELS: LEVELS, LVNAME: LVNAME, req: req, reqKind: reqKind, canUse: canUse, reqLabel: reqLabel, locked: locked, render: render, hydrate: hydrate, random: random};
  if(typeof module !== 'undefined') module.exports = API; else root.PDHAV = API;
})(this);
