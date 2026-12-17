/* PRO Dragon Hub: avatar montável com as peças desenhadas pelo Izael.
   As peças ficam em folhas WebP (assets/avatar/*.webp) e o manifest.json diz onde cada uma fica.
   Há duas versões: completa (montador e perfil) e mini (comentários, ranking, menu). */
(function(){
  var PT = (document.documentElement.lang || 'pt').indexOf('pt') === 0;
  function T(pt, en){ return PT ? pt : en; }
  var SCRIPT = document.currentScript, BASE = (SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/avatar\.js.*$/, '') : 'assets/') + 'avatar/';
  var ORDER = ['fundo', 'aura', 'costas', 'corpo', 'calca', 'calcado', 'roupa', 'emblema', 'acessorio', 'barba', 'boca', 'olhos', 'expressao', 'rosto', 'cabelo', 'cabeca', 'mao', 'pet', 'moldura'];
  var CAT = {
    sexo: T('Corpo', 'Body'), pele: T('Tom de pele', 'Skin tone'), cabelo: T('Cabelo', 'Hair'), olhos: T('Olhos', 'Eyes'), boca: T('Boca', 'Mouth'),
    expressao: T('Expressão completa', 'Full expression'), barba: T('Barba e bigode', 'Beard'), rosto: T('No rosto', 'Face extras'), cabeca: T('Na cabeça', 'Headwear'),
    roupa: T('Parte de cima', 'Top'), emblema: T('Emblema', 'Badge'), calca: T('Calça', 'Pants'), calcado: T('Calçado', 'Shoes'), acessorio: T('Acessório', 'Accessory'),
    mao: T('Na mão', 'In hand'), costas: T('Nas costas', 'On the back'), pet: T('Companheiro', 'Companion'), aura: T('Aura e efeito', 'Aura and effect'),
    fundo: T('Fundo', 'Background'), moldura: T('Moldura', 'Frame'), corRoupa: T('Cor da parte de cima', 'Top color'), corCalca: T('Cor da calça', 'Pants color')
  };
  // abas do montador
  var TABS = [
    {n: T('Corpo', 'Body'), k: ['sexo', 'pele']},
    {n: T('Cabelo', 'Hair'), k: ['cabelo']},
    {n: T('Rosto', 'Face'), k: ['olhos', 'boca', 'expressao', 'barba', 'rosto']},
    {n: T('Cabeça', 'Head'), k: ['cabeca']},
    {n: T('Roupa', 'Outfit'), k: ['corRoupa', 'roupa', 'emblema']},
    {n: T('Calça e calçado', 'Pants and shoes'), k: ['corCalca', 'calca', 'calcado']},
    {n: T('Acessórios', 'Accessories'), k: ['acessorio', 'mao', 'costas', 'pet']},
    {n: T('Aura e fundo', 'Aura and background'), k: ['aura', 'fundo', 'moldura']}
  ];
  var OPTIONAL = {expressao: 1, barba: 1, rosto: 1, cabeca: 1, emblema: 1, calcado: 1, acessorio: 1, mao: 1, costas: 1, pet: 1, aura: 1, moldura: 1, cabelo: 1, olhos: 0, boca: 0, roupa: 1, calca: 1, fundo: 1};
  var TONS = ['t1', 't6', 't2', 't3', 't4', 't5', 'x_verde', 'x_lilas', 'x_azul'];
  var TONCOR = {t1: '#f6c9a2', t6: '#eecdb4', t2: '#e1b696', t3: '#c68c64', t4: '#966240', t5: '#68422a', x_verde: '#78be6e', x_lilas: '#bea5e6', x_azul: '#96b9f0'};
  var LEVELS = [0, 500, 2000, 6000, 12000, 25000];
  var LVNAME = PT ? ['Saibaman', 'Guerreiro Z', 'Super Saiyajin', 'Super Saiyajin Deus', 'Super Saiyajin Blue', 'Instinto Superior'] : ['Saibaman', 'Z Fighter', 'Super Saiyan', 'Super Saiyan God', 'Super Saiyan Blue', 'Ultra Instinct'];
  // cores de roupa (da paleta do Izael). 'cor_ouro' é de apoiador
  var CORES = [['cor_vermelho', '#d8312f'], ['cor_laranja', '#ff7a1a'], ['cor_amarelo', '#ffd23f'], ['cor_verde', '#2fa86a'], ['cor_azul', '#2f6fe0'], ['cor_ciano', '#29c4d8'],
    ['cor_roxo', '#7b4fd6'], ['cor_rosa', '#ff6fb5'], ['cor_marrom', '#8a5a32'], ['cor_cinza', '#9aa0ad'], ['cor_preto', '#22252e'], ['cor_ouro', '#e8b22a']];
  var CORHEX = {}; CORES.forEach(function(c){ CORHEX[c[0]] = c[1]; });
  var DEF = {v: 2, sexo: 'M', pele: 't1', cabelo: '006_13', roupa: '113_00', calca: '003_10', fundo: '015_00'};

  var MAN = {}, IMGS = {};
  function manifest(mini){
    var k = mini ? 'mini' : 'full';
    if(!MAN[k]) MAN[k] = fetch(BASE + (mini ? 'mini-' : '') + 'manifest.json').then(function(r){ return r.json(); });
    return MAN[k];
  }
  function page(name){
    if(!IMGS[name]) IMGS[name] = new Promise(function(res, rej){ var i = new Image(); i.decoding = 'async'; i.onload = function(){ res(i); }; i.onerror = rej; i.src = BASE + name; });
    return IMGS[name];
  }
  function clean(cfg, man){
    var c = {v: 2}; cfg = cfg && cfg.v === 2 ? cfg : DEF;
    c.sexo = cfg.sexo === 'F' ? 'F' : 'M';
    c.pele = TONS.indexOf(cfg.pele) >= 0 ? cfg.pele : 't1';
    if(CORHEX[cfg.corRoupa]) c.corRoupa = cfg.corRoupa;
    if(CORHEX[cfg.corCalca]) c.corCalca = cfg.corCalca;
    Object.keys(OPTIONAL).forEach(function(cat){ var id = cfg[cat]; if(id && (!man || (man.items[id] && man.items[id].c === cat))) c[cat] = id; });
    return c;
  }
  function layers(c){
    var L = [];
    ORDER.forEach(function(cat){
      if(cat === 'corpo'){
        L.push('corpo' + c.sexo + '_' + c.pele);
        if(!c.expressao){ L.push(c.olhos || 'olhosbase_' + c.sexo + '_' + c.pele); L.push(c.boca || 'bocabase_' + c.sexo + '_' + c.pele); }
        return;
      }
      if(cat === 'olhos' || cat === 'boca') return;
      if(c[cat]) L.push(c[cat]);
    });
    return L;
  }
  // desenha o avatar num canvas. opt: {mini, bust, size}
  function render(cfg, opt){
    opt = opt || {};
    return manifest(!!opt.mini).then(function(man){
      var c = clean(cfg, man), ids = layers(c).filter(function(id){ return man.items[id]; });
      if(opt.noBg) ids = ids.filter(function(id){ var it = man.items[id]; return it.c !== 'fundo' && it.c !== 'moldura'; });
      var need = {}; ids.forEach(function(id){ need[man.items[id].p] = 1; });
      return Promise.all(Object.keys(need).map(function(p){ return page(man.pages[p]); })).then(function(){
        var W = man.W, H = man.H, cv = document.createElement('canvas');
        // recorte do busto (cabeça e ombros) para avatares redondos
        var box = opt.bust ? [W * 0.272, H * 0.1, W * 0.456, W * 0.456] : [0, 0, W, H];
        var size = opt.size || (opt.bust ? 128 : W), sc = size / box[2];
        cv.width = Math.round(box[2] * sc); cv.height = Math.round(box[3] * sc);
        var g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
        if(opt.bust && !c.fundo){ g.fillStyle = '#1a2350'; g.fillRect(0, 0, cv.width, cv.height); }
        ids.forEach(function(id){
          var it = man.items[id], s = it.s, d = it.d, img = IMGS_DONE[man.pages[it.p]];
          var cor = it.c === 'roupa' ? c.corRoupa : it.c === 'calca' ? c.corCalca : null;
          if(cor) img = tint(img, s, CORHEX[cor], cor), s = [0, 0, s[2], s[3]];
          g.drawImage(img, s[0], s[1], s[2], s[3], (d[0] - box[0]) * sc, (d[1] - box[1]) * sc, s[2] * sc, s[3] * sc);
        });
        return cv;
      });
    });
  }
  // pinta a peça mantendo sombras e contorno (modo de mistura 'color')
  function tint(img, s, hex, key){
    var c = document.createElement('canvas'); c.width = s[2]; c.height = s[3]; var g = c.getContext('2d');
    g.drawImage(img, s[0], s[1], s[2], s[3], 0, 0, s[2], s[3]);
    if(key === 'cor_cinza' || key === 'cor_preto'){
      g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, s[2], s[3]);
      if(key === 'cor_preto'){ g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a4f5c'; g.fillRect(0, 0, s[2], s[3]); }
    } else { g.globalCompositeOperation = 'color'; g.fillStyle = hex; g.fillRect(0, 0, s[2], s[3]); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(img, s[0], s[1], s[2], s[3], 0, 0, s[2], s[3]);
    return c;
  }
  // guarda as imagens já carregadas para desenhar de forma síncrona
  var IMGS_DONE = {};
  var _page = page;
  page = function(name){ return _page(name).then(function(i){ IMGS_DONE[name] = i; return i; }); };

  var CACHE = {};
  function url(cfg, opt){
    var key = JSON.stringify([clean(cfg), opt.bust ? 1 : 0, opt.size || 0, opt.mini ? 1 : 0]);
    if(!CACHE[key]) CACHE[key] = render(cfg, opt).then(function(cv){ try{ return cv.toDataURL('image/webp', 0.9); }catch(_){ return cv.toDataURL(); } });
    return CACHE[key];
  }
  // <span data-avcfg='{...}'> vira imagem quando aparece na tela
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); fill(e.target); } }); }, {rootMargin: '200px'}) : null;
  function fill(el){
    var cfg; try{ cfg = JSON.parse(el.getAttribute('data-avcfg')); }catch(_){ return; }
    var px = Math.max(48, Math.round((el.clientWidth || 48) * (window.devicePixelRatio || 1)));
    url(cfg, {bust: true, mini: px <= 140, size: Math.min(px, 256)}).then(function(u){
      var img = el.querySelector('img') || document.createElement('img');
      img.alt = el.getAttribute('data-alt') || ''; img.src = u; if(!img.parentNode){ el.textContent = ''; el.appendChild(img); }
    }, function(){});
  }
  function hydrate(root){
    (root || document).querySelectorAll('[data-avcfg]:not([data-avok])').forEach(function(el){ el.setAttribute('data-avok', '1'); if(io) io.observe(el); else fill(el); });
  }
  if('MutationObserver' in window){
    var pend = false;
    new MutationObserver(function(){ if(pend) return; pend = true; requestAnimationFrame(function(){ pend = false; hydrate(); }); }).observe(document.documentElement, {childList: true, subtree: true});
  }
  document.addEventListener('DOMContentLoaded', function(){ hydrate(); });

  function req(id, man){ var it = man && man.items[id]; return it && it.r !== undefined ? it.r : null; }
  function canUse(id, man, prof){
    var r = id === 'cor_ouro' ? 'a' : req(id, man); if(r === null) return true;
    if(!prof) return false;
    if(prof.admin) return true;
    if(r === 'a') return !!prof.apoiador;
    return (prof.pontos || 0) >= LEVELS[r];
  }
  function reqLabel(id, man){
    var r = id === 'cor_ouro' ? 'a' : req(id, man); if(r === null) return '';
    return r === 'a' ? T('Exclusivo para apoiadores', 'Supporters only') : T('Libera no nível ', 'Unlocks at level ') + LVNAME[r] + ' (' + LEVELS[r] + T(' pontos', ' points') + ')';
  }
  function locked(cfg, man, prof){
    var c = clean(cfg, man), bad = [];
    layers(c).forEach(function(id){ if(man.items[id] && !canUse(id, man, prof)) bad.push(id); });
    [c.corRoupa, c.corCalca].forEach(function(k){ if(k && !canUse(k, man, prof)) bad.push(k); });
    return bad;
  }
  function list(cat, man){
    function rk(id){ var r = man.items[id].r; return r === undefined ? 0 : r === 'a' ? 10 : 1 + r; }
    return Object.keys(man.items).filter(function(id){ return man.items[id].c === cat && id.indexOf('base_') < 0; }).sort(function(x, y){ return rk(x) - rk(y) || (x < y ? -1 : 1); });
  }
  function random(man, prof){
    var c = {v: 2, sexo: Math.random() < .5 ? 'M' : 'F'};
    var tons = TONS.filter(function(t){ return canUse('corpo' + c.sexo + '_' + t, man, prof); }); c.pele = tons[Math.floor(Math.random() * tons.length)];
    ['cabelo', 'roupa', 'calca', 'fundo', 'olhos', 'boca'].forEach(function(cat){ var l = list(cat, man).filter(function(id){ return canUse(id, man, prof); }); if(l.length) c[cat] = l[Math.floor(Math.random() * l.length)]; });
    ['calcado', 'cabeca', 'barba', 'aura', 'mao', 'acessorio'].forEach(function(cat){ if(Math.random() < .3){ var l = list(cat, man).filter(function(id){ return canUse(id, man, prof); }); if(l.length) c[cat] = l[Math.floor(Math.random() * l.length)]; } });
    if(c.sexo === 'F') delete c.barba;
    return c;
  }
  window.PDHAV = {CORES: CORES, V: 2, DEF: DEF, TABS: TABS, CAT: CAT, OPTIONAL: OPTIONAL, TONS: TONS, TONCOR: TONCOR, LEVELS: LEVELS, LVNAME: LVNAME,
    manifest: manifest, page: page, render: render, url: url, hydrate: hydrate, clean: clean, list: list, canUse: canUse, reqLabel: reqLabel, req: req, locked: locked, random: random, base: BASE, IMGS: IMGS_DONE};
})();
