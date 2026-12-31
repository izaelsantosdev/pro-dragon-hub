/* v61: movimentos do visual novo. Tudo aqui é enfeite ou navegação; o conteúdo funciona sem ele */
(function(){
  'use strict';
  var D = document, H = D.documentElement, $ = function(s, p){ return (p || D).querySelector(s); }, $$ = function(s, p){ return [].slice.call((p || D).querySelectorAll(s)); };
  function calmo(){ return matchMedia('(prefers-reduced-motion:reduce)').matches || H.classList.contains('a11y-motion') || H.classList.contains('a11y-nm'); }

  // menu do topo: o destaque laranja acompanha o mouse e volta para a aba atual
  var nl = $('.topo .navlinks'), on = nl && $(':scope>a[aria-current],.uni-t.on', nl), hl;
  function poe(b, anima){
    if(!b || !nl.offsetParent){ return; } var c = nl.getBoundingClientRect(), r = b.getBoundingClientRect(), l = r.left - c.left - nl.clientLeft, w = r.width, l0 = hl.offsetLeft, w0 = hl.offsetWidth;
    hl.style.left = l + 'px'; hl.style.width = w + 'px';
    if(anima && !calmo() && Math.abs(l - l0) > 2) hl.animate([{left: l0 + 'px', width: w0 + 'px'}, {left: Math.min(l, l0) + 'px', width: Math.max(l + w, l0 + w0) - Math.min(l, l0) + 'px', offset: .4}, {left: l + 'px', width: w + 'px'}], {duration: 420, easing: 'cubic-bezier(.3,.9,.3,1)'});
  }
  if(on){
    hl = D.createElement('span'); hl.className = 'hl'; hl.setAttribute('aria-hidden', 'true'); nl.appendChild(hl); poe(on); H.classList.add('dk-ok');
    var veio = null; try{ veio = sessionStorage.getItem('pdh-aba'); sessionStorage.setItem('pdh-aba', String($$('.navlinks>a,.uni-t').indexOf(on))); }catch(_){}
    var de = veio !== null && $$('.navlinks>a,.uni-t')[+veio]; if(de && de !== on){ poe(de); requestAnimationFrame(function(){ poe(on, true); }); }
    addEventListener('resize', function(){ poe(on); }); if(window.ResizeObserver){ var RO = new ResizeObserver(function(){ poe(on); }); $$('.navlinks>*').forEach(function(x){ if(x !== hl) RO.observe(x); }); RO.observe(nl); } if(D.fonts) D.fonts.ready.then(function(){ poe(on); });
  } else try{ sessionStorage.removeItem('pdh-aba'); }catch(_){}

  /* v64: páginas longas em abas. Sem script, tudo aparece em sequência como antes */
  (function(){
    var nav = $('.inst.atalhos'), main = D.getElementById('conteudo'); if(!nav || !main) return;
    var L = $$('a[href^="#"]', nav).map(function(a){ return {a: a, id: a.getAttribute('href').slice(1), el: D.getElementById(a.getAttribute('href').slice(1))}; }).filter(function(x){ return x.el; }); if(L.length < 2) return;
    var topo = [].slice.call(main.children), i0 = topo.indexOf(nav), G = [], atual = [L[0]];
    if(i0 < 0) return;
    topo.slice(i0 + 1).forEach(function(c){ var d = L.filter(function(x){ return c === x.el || c.contains(x.el); }); if(d.length) atual = d; G.push([c, atual]); });
    nav.classList.add('abas'); main.classList.add('em-abas');
    function dono(h){ if(!h) return null; var x = L.filter(function(y){ return y.id === h; })[0]; if(x) return x; var el = D.getElementById(h); if(!el) return null; x = L.filter(function(y){ return y.el.contains(el); })[0]; if(x) return x; var g = G.filter(function(q){ return q[0].contains(el); })[0]; return g && g[1] ? g[1][0] : null; }
    function abre(x, rola){
      G.forEach(function(g){ g[0].classList.toggle('aba-off', !(g[1] && g[1].indexOf(x) >= 0)); if(g[1] && g[1].length > 1) g[1].forEach(function(y){ if(y.el !== g[0]) y.el.classList.toggle('aba-off', y !== x); }); });
      L.forEach(function(y){ if(y === x) y.a.setAttribute('aria-current', 'true'); else y.a.removeAttribute('aria-current'); });
      nav.scrollTo({left: x.a.offsetLeft - nav.clientWidth / 2 + x.a.offsetWidth / 2, behavior: 'auto'});
      if(rola){ var t = nav.getBoundingClientRect().top + scrollY - 92, baixo = innerWidth < 761 && nav.offsetHeight > 90; if(baixo) scrollTo({top: t + nav.offsetHeight + 16, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); else if(scrollY > t) scrollTo({top: t, behavior: 'auto'}); }
      dispatchEvent(new Event('resize'));
    }
    var pega = function(){ var h = ''; try{ h = decodeURIComponent(location.hash.slice(1)); }catch(_){} return dono(h); };
    nav.addEventListener('click', function(e){ var a = e.target.closest('a'), x = a && L.filter(function(y){ return y.a === a; })[0]; if(!x) return; e.preventDefault(); e.stopPropagation(); history.replaceState(null, '', '#' + x.id); abre(x, true); });
    addEventListener('hashchange', function(){ var x = pega(); if(x) abre(x, true); });
    D.addEventListener('click', function(e){ var a = e.target.closest('a[href^="#"]'); if(!a || nav.contains(a)) return; var x = dono(a.getAttribute('href').slice(1)); if(x) abre(x); }, true);
    abre(pega() || L[0]);
  })();
  // menu de baixo, no celular
  var mb = $('[data-menu]'), mn = $('.topo .mainnav');
  function menu(o){ if(!mb) return; mn.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); H.style.overflow = o ? 'hidden' : ''; }
  if(mb){ mb.addEventListener('click', function(){ menu(!mn.classList.contains('open')); }); mn.addEventListener('click', function(e){ if(e.target === mn) menu(false); }); D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && mn.classList.contains('open')){ menu(false); mb.focus(); } }); }

  // os números da contagem viram quando mudam
  if(window.MutationObserver) $$('.clock b').forEach(function(b){ var u = b.textContent; new MutationObserver(function(){ if(b.textContent === u) return; u = b.textContent; if(calmo()) return; b.classList.remove('vira'); void b.offsetWidth; b.classList.add('vira'); }).observe(b, {childList: true, characterData: true, subtree: true}); });

  // cartões inclinam de leve com o mouse
  if(matchMedia('(hover:hover)').matches){
    var at = null; D.addEventListener('pointermove', function(e){ var c = e.target.closest && e.target.closest('.inc'); if(at && at !== c){ at.style.transform = ''; at = null; } if(!c || calmo()) return; var r = c.getBoundingClientRect(); at = c; c.style.transform = 'perspective(1100px) rotateX(' + ((r.top + r.height / 2 - e.clientY) / r.height * 5).toFixed(2) + 'deg) rotateY(' + ((e.clientX - r.left - r.width / 2) / r.width * 7).toFixed(2) + 'deg)'; }, {passive: true});
  }

  // abas de vídeo da capa
  $$('[data-abas]').forEach(function(g){
    var b = $$('[role=tab]', g), p = b.map(function(x){ return D.getElementById(x.getAttribute('aria-controls')); });
    function vai(i, f){ b.forEach(function(x, j){ x.setAttribute('aria-selected', i === j); x.tabIndex = i === j ? 0 : -1; p[j].hidden = i !== j; }); if(f) b[i].focus(); }
    b.forEach(function(x, i){ x.addEventListener('click', function(){ vai(i); }); x.addEventListener('keydown', function(e){ var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if(d){ e.preventDefault(); vai((i + d + b.length) % b.length, true); } }); });
  });

  // abertura da capa: só na primeira visita, sem conta, com movimento ligado e internet boa
  var cp = $('.capa'), cn = navigator.connection || {};
  function abertura(){
    var c = $('canvas', cp), x = c.getContext('2d'), bo = $('.bo', cp), f = new Image(), g = new Image(), fim = false, W = c.width, A = c.height;
    function acaba(){ if(fim) return; fim = true; H.classList.remove('abre-capa'); x.clearRect(0, 0, W, A); bo.style.opacity = 0; try{ localStorage.setItem('pdh-capa', 1); }catch(_){} }
    var pronto = Promise.all([f, g].map(function(i, k){ i.src = k ? cp.dataset.bola : cp.dataset.abre.replace('.webp', innerWidth <= 760 ? '-m.webp' : '.webp'); return i.decode(); })), lim = setTimeout(acaba, 3200);
    cp.addEventListener('click', acaba); addEventListener('scroll', function(){ if(scrollY > 80) acaba(); }, {passive: true});
    pronto.then(function(){
      clearTimeout(lim); if(fim) return; bo.style.backgroundImage = 'url(' + g.src + ')'; var t0 = performance.now();
      requestAnimationFrame(function q(t){
        if(fim) return; var u = (t - t0) / 1000;
        if(u < 1.15){ var k = Math.min(19, Math.floor(Math.max(0, u) * 19)), s = 1 - Math.exp(-6 * u) * Math.cos(9 * u), z = Math.max(0, (u - .9) / .25); bo.style.opacity = 1 - z; bo.style.transform = 'scale(' + Math.max(.02, s) * (1 + z * 2.4) + ')'; bo.style.filter = z ? 'blur(' + z * 12 + 'px)' : ''; bo.style.backgroundPosition = k % 10 * 100 / 9 + '% ' + (k > 9 ? 100 : 0) + '%'; } else bo.style.opacity = 0;
        if(u > .95){ var n = Math.floor((u - .95) * 19); if(n >= 39){ acaba(); return; } x.clearRect(0, 0, W, A); var fw = f.naturalWidth / 8, fh = fw * A / W; x.drawImage(f, n % 8 * fw, Math.floor(n / 8) * fh, fw, fh, 0, 0, W, A); }
        requestAnimationFrame(q);
      });
    }, acaba);
  }
  if(cp){ if(H.classList.contains('abre-capa')){ if(calmo() || cn.saveData || /2g|3g/.test(cn.effectiveType || '')) H.classList.remove('abre-capa'); else abertura(); } }
  // o mural só corre enquanto a capa está na tela
  var fd = $('.mfd'); if(fd && 'IntersectionObserver' in window) new IntersectionObserver(function(l){ fd.classList.toggle('para', !l[l.length - 1].isIntersecting); }).observe(fd);
  if(cp && 'IntersectionObserver' in window) new IntersectionObserver(function(l){ cp.classList.toggle('para', !l[l.length - 1].isIntersecting); }).observe(cp);

  // títulos: uma luz laranja segue o mouse por dentro do texto. As letras não saem do lugar
  if(matchMedia('(hover:hover)').matches && !matchMedia('(forced-colors:active)').matches){
    var TIT = '.cab h1,.pagehead h1,.article>h1,.charhead h1,.wikihero h1,.sectiontitle h1,.sectiontitle h2,.epx h2,.dsc h2,.hct h2,.canal h2,.caps h3,.eu-t>a';
    document.addEventListener('pointerover', function(e){
      if(e.pointerType === 'touch' || !e.target.closest || calmo() || H.classList.contains('a11y-hc')) return;
      var h = e.target.closest(TIT); if(!h || h._luz || h.querySelector('.selo,svg,img')) return;
      var fim, pos = function(v){ var r = h.getBoundingClientRect(); h.style.setProperty('--lx', v.clientX - r.left + 'px'); h.style.setProperty('--ly', v.clientY - r.top + 'px'); };
      h._luz = 1; h.style.setProperty('--lc', getComputedStyle(h).color); pos(e); h.classList.add('luz-t'); requestAnimationFrame(function(){ h.classList.add('ja'); });
      h.addEventListener('pointermove', pos);
      h.addEventListener('pointerleave', function sai(){ h.removeEventListener('pointerleave', sai); h.removeEventListener('pointermove', pos); h.classList.remove('ja'); clearTimeout(fim); fim = setTimeout(function(){ h.classList.remove('luz-t'); h._luz = 0; }, 380); });
    });
  }

  // foto atual do canal: troca depois que tudo carregou
  addEventListener('load', function(){ setTimeout(function(){ D.querySelectorAll('img[data-viva]').forEach(function(i){ var n = new Image(); n.referrerPolicy = 'no-referrer'; n.onload = function(){ i.src = n.src; }; n.src = i.dataset.viva; i.removeAttribute('data-viva'); }); }, 1500); });
  // adianta a página do link em que a pessoa está com o mouse ou o dedo, para abrir na hora
  (function(){
    var N = navigator.connection || {}, foi = {}, tm; if(N.saveData || /2g/.test(N.effectiveType || '') || !/^http/.test(location.protocol)) return;
    function vai(a){ var u; try{ u = new URL(a.href); }catch(_){ return; } var k = u.origin + u.pathname + u.search; if(u.origin !== location.origin || foi[k] || !/(\.html|\/[\w-]*)$/.test(u.pathname) || u.pathname.replace(/(index)?\.html$/, '') === location.pathname.replace(/(index)?\.html$/, '') || a.target === '_blank' || a.download) return; foi[k] = 1; var l = D.createElement('link'); l.rel = 'prefetch'; l.href = k; D.head.appendChild(l); }
    D.addEventListener('pointerover', function(e){ var a = e.target.closest && e.target.closest('a[href]'); clearTimeout(tm); if(a) tm = setTimeout(vai, 90, a); }, {passive: true});
    D.addEventListener('touchstart', function(e){ var a = e.target.closest && e.target.closest('a[href]'); if(a) vai(a); }, {passive: true});
  })();

  // Libras com a cara do site: o VLibras deixa trocar as cores e o botão, então ele entra na pilha de acessibilidade
  if(window.VLibrasWidget){
    // o intérprete entra depois da página pronta, ou na hora em que alguém pede
    var pedido = null; window.PDHLIBRAS = function(f){
      if(!pedido) pedido = new Promise(function(ok){ var s = D.createElement('script'); s.src = 'https://vlibras.gov.br/app/vlibras-plugin.js'; s.async = true; s.onload = function(){ var n = 0, t = setInterval(function(){ if(window.VLibrasWidget.open || ++n > 60){ clearInterval(t); ok(); } }, 50); }; s.onerror = function(){ pedido = null; ok(); }; D.body.appendChild(s); });
      if(f) pedido.then(f);
    };
    var logo = function(){ setTimeout(window.PDHLIBRAS, 700); }; if(D.readyState === 'complete') logo(); else addEventListener('load', logo);
    var MAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10m0-.5V4a1.5 1.5 0 0 1 3 0v6m0-4.5a1.5 1.5 0 0 1 3 0V11m0-3.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.3 16a1.6 1.6 0 0 1 2.5-2L7 15.5"/></svg>', ab = $('.a11y-btn'), base = function(){ var r = ab && ab.getBoundingClientRect(); return r && r.height ? Math.max(18, innerHeight - r.top + 12) : 78; };
    var TEMA = ':host{--background:#12141d!important;--foreground:#f1f3fa!important;--primary:#ff7a12!important;--primary-foreground:#140700!important;--secondary:#232739!important;--secondary-foreground:#ffd9a0!important;--muted:#1b1e2b!important;--muted-foreground:#b6bdd2!important;--accent:#262a3d!important;--accent-foreground:#fff!important;--border:#ffffff24!important;--radius-xl:26px!important}#vlibras-app:not(:has([class*="expanded:w-full"][data-expanded=true])){top:auto!important;bottom:var(--pdh-b,78px)!important;right:16px!important;translate:none!important}#vlibras-app>div{border:1.5px solid #ffffff2e;box-shadow:0 40px 90px #000c,0 0 70px #ff7a1a2e;overflow:hidden}';
    var BOTAO = '#vlibras-access{top:auto!important;bottom:var(--pdh-b,78px);right:16px!important;width:48px!important;height:48px!important;transition:none;z-index:149!important}#vlibras-popup,#vlibras-button>img{display:none!important}#vlibras-button{width:48px!important;height:48px!important;display:grid;place-items:center;border-radius:99px!important;border:1.5px solid #ffffff2e!important;background:#12141df2!important;color:#fff;box-shadow:0 14px 30px #0009;transition:background .2s,color .2s}#vlibras-button svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}#vlibras-button:hover,#vlibras-button:focus-visible{background:linear-gradient(180deg,#ffa63f,#ff6a00)!important;color:#140700;filter:none!important;outline:3px solid #ffd9a0;outline-offset:2px;box-shadow:0 0 40px #ff7a1a88!important}#vlibras-button:hover:not(:focus-visible){outline:0}';
    var pele = function(h, css, dark){ if(!h || !h.shadowRoot || h.shadowRoot.getElementById('pdh')) return; var t = D.createElement('style'); t.id = 'pdh'; t.textContent = css; h.shadowRoot.appendChild(t); if(dark) h.classList.add('dark'); h.style.setProperty('--pdh-b', base() + 'px'); };
    var veste = function(){
      var w = $('#vlibras-access-wrapper'), a = $('#vlibras-app-root'); pele(a, TEMA, true); pele(w, BOTAO);
      var bt = w && w.shadowRoot && w.shadowRoot.getElementById('vlibras-button'); if(bt && !bt.querySelector('svg')){ bt.insertAdjacentHTML('beforeend', MAO); bt.title = 'Ver em Libras'; H.classList.add('tem-libras'); }
    };
    new MutationObserver(veste).observe(D.body, {childList: true}); veste(); [600, 1500, 3500, 8000].forEach(function(t){ setTimeout(veste, t); });
    addEventListener('resize', function(){ ['#vlibras-access-wrapper', '#vlibras-app-root'].forEach(function(q){ var e = $(q); if(e) e.style.setProperty('--pdh-b', base() + 'px'); }); });
  }

  // celular: os botões que flutuam saem da frente enquanto a pessoa desce lendo e voltam quando ela sobe
  (function(){
    var y0 = scrollY, base = y0, M = matchMedia('(max-width:840px)');
    addEventListener('scroll', function(){ var y = Math.max(0, scrollY); if(!M.matches || y < 160){ H.classList.remove('desce'); base = y; } else if(y > y0){ if(y - base > 40) H.classList.add('desce'); } else if(y < y0){ if(H.classList.contains('desce') && base - y < 0) base = y; if(base - y > 60 || !H.classList.contains('desce')){ H.classList.remove('desce'); base = y; } } if(H.classList.contains('desce') && y > y0) base = y; y0 = y; }, {passive: true});
    var ac = D.querySelector('[data-abre-ac]'), bt = D.querySelector('.a11y-btn'), mn = D.querySelector('.baixo [data-menu]');
    if(ac && bt) ac.addEventListener('click', function(){ H.classList.remove('desce'); if(mn && mn.getAttribute('aria-expanded') === 'true') mn.click(); setTimeout(function(){ if(bt.getAttribute('aria-expanded') !== 'true') bt.click(); }, 60); });
  })();

  // contador de visitas: só soma um na página. Não manda quem é, não segue ninguém e respeita quem pediu para não ser contado
  (function(){
    var C = window.PDH || {}, U = window.SUPABASE_URL, K = window.SUPABASE_KEY, h = location.hostname;
    if(!U || !K || !window.fetch || /^(localhost|127\.|$)/.test(h) && !window.PDH_CONTA || navigator.webdriver && !window.PDH_CONTA || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    var m = location.pathname.match(/\/(pt|en)\/(.*)$/); if(!m) return;
    var pg = m[1] + '/' + (m[2].replace(/\.html$/, '').replace(/\/$/, '') || 'index'); var SO = /(painel|panel|entrar|sign-in)$/.test(pg);
    var foi = 0, t0 = 0, hoje = new Date().toLocaleDateString('sv-SE', {timeZone: 'America/Sao_Paulo'});
    function origem(){ var u = /[?&]utm_source=([\w-]+)/.exec(location.search), d = u ? u[1].toLowerCase() : '';
      if(!d){ try{ d = document.referrer ? new URL(document.referrer).hostname : ''; }catch(e){} } if(!d || d === h) return 'direto';
      var L = [['google', /google|bing|duckduckgo|yahoo/], ['youtube', /youtu/], ['discord', /discord/], ['instagram', /instagram/], ['reddit', /reddit/], ['whatsapp', /whatsapp|wa\.me/], ['facebook', /facebook|fb\./], ['tiktok', /tiktok/], ['x', /^(t\.co|x|x\.com|twitter)|twitter/]];
      for(var i = 0; i < L.length; i++) if(L[i][1].test(d)) return L[i][0]; return 'outros'; }
    function conta(){ if(foi) return; foi = 1; var nova = false; try{ nova = localStorage.getItem('pdh-dia') !== hoje; if(nova) localStorage.setItem('pdh-dia', hoje); }catch(e){}
      fetch(U + '/rest/v1/rpc/contar_visita', {method: 'POST', keepalive: true, headers: {apikey: K, 'Content-Type': 'application/json'}, body: JSON.stringify({pagina_: pg.toLowerCase(), nova_: nova, origem_: origem()})}).catch(function(){}); }
    // erro que aconteceu nesta página vai para o painel, no máximo três por página, sem dizer de quem é
    var NAV = [['edge', /edg/i], ['opera', /opr\/|opera/i], ['samsung', /samsung/i], ['firefox', /firefox|fxios/i], ['chrome', /chrome|crios/i], ['safari', /safari/i]].filter(function(x){ return x[1].test(navigator.userAgent); })[0], JA = {}, QT = 0;
    function erro(e){
      if(QT >= 3) return; var m = '', o = '', t = e.target, u;
      if(t && t !== window && (t.src || t.href)){ if(!/^(SCRIPT|LINK)$/.test(t.tagName)) return; u = t.src || t.href; if(u.indexOf(location.origin) !== 0) return; m = 'Arquivo não carregou: ' + u.split('?')[0].split('/').pop(); }
      else { var r = e.reason; m = String(e.message || r && (r.message || r) || ''); u = e.filename || r && r.stack || ''; var q = /([\w.-]+\.js)[^\s:)]*:(\d+)(?::(\d+))?/.exec(e.filename ? e.filename.split('?')[0] + ':' + e.lineno + ':' + e.colno : u); o = q ? q[1] + ':' + q[2] + (q[3] ? ':' + q[3] : '') : '';
        if(String(u).indexOf(location.origin) < 0 || /extension:/.test(u)) return; }
      if(!m || /^script error|resizeobserver|failed to fetch|networkerror|load failed|abort|cancel|play\(\) request|not allowed by the user agent|quotaexceeded|timed? ?out/i.test(m)) return;
      m = m.replace(/^uncaught /i, '').slice(0, 200); if(JA[m + o]) return; JA[m + o] = 1; QT++;
      fetch(U + '/rest/v1/rpc/contar_erro', {method: 'POST', keepalive: true, headers: {apikey: K, 'Content-Type': 'application/json'}, body: JSON.stringify({pagina_: pg.toLowerCase(), msg_: m, onde_: o, nav_: NAV ? NAV[0] : 'outro'})}).catch(function(){});
    }
    (window.__er || []).splice(0).forEach(erro); window.__er = {push: erro};
    // conta depois de 2 segundos com a página na tela, assim aba aberta sem querer e robô não entram
    function vigia(){ clearTimeout(t0); if(!document.hidden) t0 = setTimeout(conta, 2000); }
    if(!SO){ document.addEventListener('visibilitychange', vigia); vigia(); }
  })();
  /* v67: guia passo a passo e conta da rotina */
  (function(){
    var t = $('[data-tour]'); if(!t) return; var S = $$('.tr-s', t), B = $$('.tr-n button', t), an = $('[data-ant]', t), pr = $('[data-prox]', t), tx = pr.textContent, k = 0;
    t.classList.add('js'); $('.tr-n', t).hidden = $('.tr-b', t).hidden = false;
    function vai(n, foco){
      if(n >= S.length){ var a = D.querySelector('.atalhos a[href="#numero-1"]'); if(a) a.click(); return; } if(n < 0) return;
      t.classList.toggle('volta', n < k); k = n; S.forEach(function(s, i){ s.classList.toggle('on', i === n); }); B.forEach(function(b, i){ b.classList.toggle('foi', i < n); if(i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      an.disabled = !n; pr.textContent = n === S.length - 1 ? pr.dataset.fim : tx; var m = S[n + 1] && $('img', S[n + 1]); if(m) m.loading = 'eager';
      if(foco){ var y = t.getBoundingClientRect().top; if(y < 0) scrollTo({top: y + scrollY - 150, behavior: 'auto'}); $('h3', S[n]).focus({preventScroll: true}); }
    }
    B.forEach(function(b, i){ b.addEventListener('click', function(){ vai(i); }); }); an.addEventListener('click', function(){ vai(k - 1, 1); }); pr.addEventListener('click', function(){ vai(k + 1, 1); });
    D.addEventListener('keydown', function(e){ if(t.classList.contains('aba-off') || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if(e.key === 'ArrowRight' && k < S.length - 1) vai(k + 1, 1); if(e.key === 'ArrowLeft') vai(k - 1, 1); });
    var x0 = null, y0 = 0; t.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive: true}); t.addEventListener('touchend', function(e){ if(x0 === null) return; var c = e.changedTouches[0], dx = c.clientX - x0; if(Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(c.clientY - y0) && (dx > 0 || k < S.length - 1)) vai(k + (dx < 0 ? 1 : -1), 1); x0 = null; });
    vai(0);
  })();
  (function(){
    var r = $('[data-rotina]'); if(!r) return; var L = $$('input', r), o = $('output', r), pt = D.documentElement.lang.slice(0, 2) === 'pt', K = 'pdh-rotina';
    function conta(){ var n = L.reduce(function(a, i){ return a + (i.checked ? +i.value : 0); }, 0); o.textContent = n; $$('[data-min]', r).forEach(function(l){ var d = n ? Math.ceil(l.dataset.min / n) : 0; $('strong', l).textContent = d ? d.toLocaleString(pt ? 'pt-BR' : 'en') + ' ' + (d === 1 ? (pt ? 'dia' : 'day') : (pt ? 'dias' : 'days')) : (pt ? 'nunca' : 'never'); }); }
    try{ var g = JSON.parse(localStorage.getItem(K)); if(g && g.length === L.length) L.forEach(function(i, n){ i.checked = !!g[n]; }); }catch(_){}
    r.addEventListener('change', function(){ conta(); try{ localStorage.setItem(K, JSON.stringify(L.map(function(i){ return i.checked ? 1 : 0; }))); }catch(_){} }); conta();
  })();
  /* v69: conteúdo livre por dia para quem não tem conta. Lista, vídeos, capa e páginas do site ficam sempre abertas */
  (function(){
    var N = window.LIVRE_POR_DIA, m = /\/(pt|en)\/([\w-]+)\/([\w-]+)\.html$/.exec(location.pathname.replace(/\/$/, '/index.html').replace(/(\/[\w-]+)$/, '$1.html')), main = D.getElementById('conteudo'); if(!N || !m || !main || /^(autor|author|jogos|games)$/.test(m[2])) return;
    var pt = m[1] === 'pt', P = window.PDH || {}, R = P.root || '', K = 'pdh-livre', hoje = new Date().toLocaleDateString('sv-SE', {timeZone: 'America/Sao_Paulo'}), v;
    function conta(){ try{ for(var i = 0; i < localStorage.length; i++) if(/^sb-.*-auth-token$/.test(localStorage.key(i))) return true; }catch(_){ return true; } return false; }
    if(conta()) return; try{ v = JSON.parse(localStorage.getItem(K)); }catch(_){} if(!v || v.d !== hoje) v = {d: hoje, l: []}; var id = m[1] + '/' + m[2] + '/' + m[3], ja = v.l.indexOf(id) >= 0;
    var ent = R + P.login + '?volta=' + encodeURIComponent(location.pathname);
    if(ja || v.l.length < N){
      if(!ja){ v.l.push(id); try{ localStorage.setItem(K, JSON.stringify(v)); }catch(_){} }
      var n = v.l.indexOf(id) + 1; if(ja || n < 2) return;
      setTimeout(function(){ var b = D.createElement('div'); b.className = 'livre69'; b.setAttribute('role', 'status'); b.innerHTML = '<span>' + (n >= N ? (pt ? 'Este é o seu último conteúdo livre de hoje.' : 'This is your last free read today.') : (pt ? 'Conteúdo livre ' + n + ' de ' + N + ' hoje.' : 'Free read ' + n + ' of ' + N + ' today.')) + '</span><a href="' + ent + '">' + (pt ? 'Criar conta grátis' : 'Create a free account') + '</a><button type="button" aria-label="' + (pt ? 'Fechar' : 'Close') + '">×</button>'; b.querySelector('button').addEventListener('click', function(){ b.remove(); }); D.body.appendChild(b); setTimeout(function(){ b.remove(); }, 14000); }, 2500);
      return;
    }
    main.classList.add('trava'); main.setAttribute('inert', '');
    var g = window.SUPABASE_GOOGLE, dc = window.SUPABASE_DISCORD, s = D.createElement('section'), es = function(k, t){ return '<li><img src="' + R + 'assets/av/esfera' + k + '.webp" alt="">' + t + '</li>'; }; s.className = 'muro69'; s.setAttribute('aria-labelledby', 'mu-t');
    s.innerHTML = '<div><h2 id="mu-t">' + (pt ? 'Continue lendo com a sua conta' : 'Keep reading with your account') + '</h2><p>' + (pt ? 'Você já viu ' + N + ' conteúdos livres hoje. A conta é grátis, leva um minuto e abre o site inteiro.' : 'You have used your ' + N + ' free reads today. An account is free, takes a minute and opens the whole site.') + '</p><ul>' + es(1, pt ? 'Matérias, personagens e guias sem limite' : 'Unlimited stories, characters and guides') + es(4, pt ? 'Guerreiro próprio, duelos e ranking' : 'Your own fighter, duels and ranking') + es(7, pt ? 'Pontos, cápsulas e prêmios todo dia' : 'Points, capsules and prizes every day') + '</ul><div class="crow"><a class="cta" href="' + ent + '">' + (pt ? 'Criar conta grátis' : 'Create a free account') + '</a><a class="cta ghost" href="' + ent + '">' + (pt ? 'Já tenho conta' : 'I have an account') + '</a></div><small>' + (g && dc ? (pt ? 'Dá para entrar com Google ou Discord. ' : 'You can sign in with Google or Discord. ') : '') + (pt ? 'Prefere esperar? Amanhã tem mais ' + N + ' livres.' : 'Rather wait? You get ' + N + ' more tomorrow.') + '</small></div><img src="' + R + 'assets/av/ab-personagens.webp" alt="" width="500" height="558">';
    main.insertAdjacentElement('afterend', s);
  })();
})();

// suporte: o assistente só é baixado quando alguém abre
(function(){
  var D = document, eu = (D.currentScript || D.querySelector('script[src*="assets/novo.js"]') || {}).src || '', indo = false;
  D.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-suporte]'); if(!b || e.ctrlKey || e.metaKey) return; e.preventDefault(); if(!b.closest('.sp-btn') && !b.closest('main')){ var m = D.querySelector('.baixo [data-menu]'); if(m && m.getAttribute('aria-expanded') === 'true') m.click(); }
    if(window.PDHSuporte) return window.PDHSuporte.alterna(b); if(indo) return; indo = true; var s = D.createElement('script'); s.src = eu.replace('novo.js', 'suporte.js'); s.onload = function(){ indo = false; window.PDHSuporte.abre(b); }; s.onerror = function(){ indo = false; s.remove(); if(b.href) location.href = b.href; }; D.head.appendChild(s);
  });
})();
