(function(){
  document.documentElement.classList.add('js');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function ss(k, v){ try{ if(v === undefined) return sessionStorage.getItem(k); if(v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); }catch(e){ return null; } }

  // tela de carregamento: aparece desde o primeiro desenho da página, só na primeira visita da sessão
  var loader = document.querySelector('.loader'), H = document.documentElement;
  if(loader && H.classList.contains('firstload')){
    ss('pdh-seen', '1');
    var t0 = performance.now ? performance.now() : 0;
    var bye = function(){ if(bye.done) return; bye.done = 1; setTimeout(function(){ loader.classList.add('bye'); setTimeout(function(){ H.classList.remove('firstload'); loader.remove(); }, 450); }, Math.max(0, 1100 - ((performance.now ? performance.now() : 0) - t0))); };
    if(document.readyState === 'complete') bye(); else addEventListener('load', bye);
    setTimeout(bye, 3000);
  } else if(loader) loader.remove();
  if(RM || !document.querySelector('.warp')) document.documentElement.classList.remove('warping');

  // transição entre páginas com a esfera do dragão
  var warp = document.querySelector('.warp');
  if(warp && !RM){
    if(ss('pdh-warp')){
      ss('pdh-warp', null);
      requestAnimationFrame(function(){ warp.classList.add('in'); document.documentElement.classList.remove('warping'); setTimeout(function(){ warp.classList.remove('in'); }, 750); });
    }
    // pré-carrega a próxima página quando o mouse para em cima do link
    var pre = {};
    document.addEventListener('mouseover', function(e){
      var a = e.target.closest('a[href]'); if(!a) return; var h = a.getAttribute('href');
      if(!h || h.charAt(0) === '#' || /^(https?:|mailto:)/.test(h) || pre[a.href]) return;
      pre[a.href] = 1; var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
    });
    document.addEventListener('click', function(e){
      var a = e.target.closest('a[href]');
      if(!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
      var href = a.getAttribute('href');
      if(!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:|blob:|data:)/.test(href) || a.hasAttribute('data-video') || a.hasAttribute('download')) return;
      e.preventDefault(); ss('pdh-warp', '1');
      warp.classList.remove('in'); warp.classList.add('out');
      setTimeout(function(){ location.href = a.href; }, 400);
    });
    addEventListener('pageshow', function(ev){ if(ev.persisted){ warp.classList.remove('out','in'); } });
  }
  var L = document.documentElement.lang.indexOf('pt') === 0 ? 'pt' : 'en';
  var T = {
    pt:{d:'dias',h:'horas',m:'min',s:'seg',none:'Nenhum vídeo encontrado com esses filtros.',more:'Ver mais vídeos',count:function(n){return n+' vídeos'},copied:'Link copiado',fan:'História criada por fãs. Não é conteúdo oficial de Dragon Ball.',yt:'Ver no YouTube'},
    en:{d:'days',h:'hours',m:'min',s:'sec',none:'No videos match these filters.',more:'Load more videos',count:function(n){return n+' videos'},copied:'Link copied',fan:'Fan-made story. Not official Dragon Ball content.',yt:'Watch on YouTube'}
  }[L];

  // capas do YouTube: tenta a maior, e se não existir cai para a próxima (maxres > sd > hq)
  function nextImg(img){ var n = img.dataset.hq; if(n){ img.removeAttribute('data-hq'); if(img.dataset.hq2){ img.dataset.hq = img.dataset.hq2; img.removeAttribute('data-hq2'); } img.src = n; } }
  document.querySelectorAll('img[data-hq]').forEach(function(img){
    function check(){ if(img.naturalWidth && img.naturalWidth <= 120) nextImg(img); }
    if(img.complete) check();
    img.addEventListener('load', check);
    img.addEventListener('error', function(){ nextImg(img); });
  });

  // menu no celular
  var nav = document.querySelector('.mainnav');
  var tog = document.querySelector('.navtoggle');
  if(tog) tog.addEventListener('click', function(){ var o = nav.classList.toggle('open'); tog.setAttribute('aria-expanded', o); });

  // contagem regressiva
  document.querySelectorAll('[data-countdown]').forEach(function(el){
    if(!el.dataset.countdown){ el.querySelectorAll('b').forEach(function(b){ b.textContent = '--'; }); return; }
    var target = new Date(el.dataset.countdown).getTime();
    if(el.dataset.schedule){
      var sch = JSON.parse(el.dataset.schedule), now = Date.now();
      for(var j=0;j<sch.length;j++){ var tt = new Date(sch[j][1]).getTime(); if(tt > now){ target = tt; var lb = document.querySelectorAll('[data-epnum]'); lb.forEach(function(x){ x.textContent = sch[j][0]; }); break; } }
    }
    var parts = el.querySelectorAll('b');
    function tick(){
      var ms = Math.max(0, target - Date.now());
      var v = [Math.floor(ms/864e5), Math.floor(ms/36e5)%24, Math.floor(ms/6e4)%60, Math.floor(ms/1e3)%60];
      parts.forEach(function(b,k){ b.textContent = String(v[k]).padStart(2,'0'); });
    }
    tick(); setInterval(tick, 1000);
  });

  // player com capa (só carrega o YouTube no clique)
  function embed(box, id, start){
    var src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&cc_load_policy=1&cc_lang_pref=' + L + '&hl=' + L + (start ? '&start=' + start : '');
    box.innerHTML = '<iframe src="' + src + '" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  }
  document.querySelectorAll('.player[data-id]').forEach(function(box){
    var f = box.querySelector('.facade');
    if(f) f.addEventListener('click', function(){ embed(box, box.dataset.id, 0); });
  });
  document.querySelectorAll('.moments button[data-t], .scenelist button[data-t]').forEach(function(b){
    b.addEventListener('click', function(){
      var box = document.querySelector('.player[data-id]');
      embed(box, box.dataset.id, +b.dataset.t);
      box.scrollIntoView({behavior:'smooth', block:'center'});
    });
  });

  // compartilhar
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      try{ navigator.clipboard.writeText(location.href); b.textContent = T.copied; }catch(e){}
    });
  });

  // modal de vídeo
  var dlg = document.getElementById('videoModal');
  function openVideo(v){
    if(!dlg) return;
    dlg.querySelector('h3').textContent = v.t;
    dlg.classList.toggle('vertical', v.f === 'short');
    dlg.querySelector('.fanflag').hidden = v.k !== 'historia_de_fa';
    dlg.querySelector('.dfoot a').href = 'https://www.youtube.com/watch?v=' + v.id;
    embed(dlg.querySelector('.player'), v.id, 0);
    if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  }
  if(dlg){
    dlg.querySelector('.close').addEventListener('click', function(){ dlg.close(); });
    dlg.addEventListener('close', function(){ dlg.querySelector('.player').innerHTML = ''; });
    dlg.addEventListener('click', function(e){ if(e.target === dlg) dlg.close(); });
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-video]');
    if(!b) return;
    e.preventDefault();
    openVideo(JSON.parse(b.dataset.video));
  });

  // página de vídeos
  var grid = document.getElementById('videoGrid');
  if(grid && window.VIDEOS){
    var all = window.VIDEOS, shown = 24, F = {s:'', k:'', c:'', q:'', f:'video'};
    var count = document.getElementById('videoCount'), more = document.getElementById('videoMore');
    function esc(s){ return s.replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    function card(v){
      var data = esc(JSON.stringify(v));
      if(v.f === 'short') return '<button type="button" class="short" data-video="' + data + '"><span class="sthumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt=""><span class="play">▶</span></span><span class="stitle">' + esc(v.t) + '</span></button>';
      return '<article class="post"><div class="thumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt=""><span class="play">▶</span></div>' +
        '<div class="copy"><div class="tagrow"><span class="tag t-serie">' + esc(v.s) + '</span>' + (v.k === 'historia_de_fa' ? '<span class="fanflag">' + (L === 'pt' ? 'História de fã' : 'Fan story') + '</span>' : '') + '</div>' +
        '<h3><button type="button" data-video="' + data + '">' + esc(v.t) + '</button></h3></div></article>';
    }
    function render(){
      var q = F.q.toLowerCase();
      var list = all.filter(function(v){
        return (v.f || 'video') === F.f && (!F.s || v.s === F.s) && (F.f === 'short' || !F.k || v.k === F.k) && (!F.c || v.c.indexOf(F.c) >= 0) && (!q || v.t.toLowerCase().indexOf(q) >= 0);
      });
      grid.className = F.f === 'short' ? 'shorts' : 'cards four';
      grid.innerHTML = list.length ? list.slice(0, shown).map(card).join('') : '<p class="count">' + T.none + '</p>';
      count.textContent = F.f === 'short' ? list.length + ' shorts' : T.count(list.length);
      more.hidden = list.length <= shown;
    }
    document.querySelectorAll('[data-filter]').forEach(function(el){
      el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', function(){ F[el.dataset.filter] = el.value; shown = 24; render(); });
    });
    more.addEventListener('click', function(){ shown += 24; render(); });
    var fmts = document.querySelectorAll('[data-fmt]'), kindf = document.querySelector('.kindf');
    function setFmt(f){ F.f = f; shown = 24; fmts.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.fmt === f); }); if(kindf) kindf.hidden = f === 'short'; render(); }
    fmts.forEach(function(b){ b.addEventListener('click', function(){ setFmt(b.dataset.fmt); }); });
    var p = new URLSearchParams(location.search);
    if(p.get('formato') === 'shorts'){ F.f = 'short'; fmts.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.fmt === 'short'); }); if(kindf) kindf.hidden = true; }
    if(p.get('personagem')){ F.c = p.get('personagem'); var sel = document.querySelector('[data-filter=c]'); if(sel) sel.value = F.c; }
    render();
  }

  // filtro de notícias por tipo
  var chips = document.querySelectorAll('.chips button[data-kind]');
  chips.forEach(function(b){
    b.addEventListener('click', function(){
      chips.forEach(function(x){ x.setAttribute('aria-pressed', x === b); });
      document.querySelectorAll('.rows .row').forEach(function(r){ r.hidden = b.dataset.kind && r.dataset.kind !== b.dataset.kind; });
      var since = 0; document.querySelectorAll('.rows > *').forEach(function(x){ if(x.classList.contains('row')){ if(!x.hidden) since++; } else if(x.classList.contains('listad')){ x.hidden = since < 5; if(!x.hidden) since = 0; } });
    });
  });
  // esferas acendem quando o título aparece
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('lit'); io.unobserve(en.target); } }); }, {threshold:.6});
    document.querySelectorAll('.sectiontitle').forEach(function(t){ io.observe(t); });
  } else document.querySelectorAll('.sectiontitle').forEach(function(t){ t.classList.add('lit'); });

  // prévia do vídeo ao passar o mouse (só no computador)
  if(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches){
    var timer, cur;
    document.addEventListener('mouseover', function(e){
      var card = e.target.closest('.post'); if(!card || card === cur) return;
      var b = card.querySelector('[data-video]'); if(!b) return;
      stop(); cur = card;
      timer = setTimeout(function(){
        var v = JSON.parse(b.dataset.video), th = card.querySelector('.thumb');
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&mute=1&controls=0&start=40&playsinline=1&loop=1&playlist=' + v.id + '&modestbranding=1';
        f.allow = 'autoplay'; f.tabIndex = -1; f.title = '';
        f.addEventListener('load', function(){ setTimeout(function(){ f.classList.add('on'); }, 600); });
        th.appendChild(f);
      }, 450);
    });
    document.addEventListener('mouseout', function(e){ if(cur && !cur.contains(e.relatedTarget)) stop(); });
    function stop(){ clearTimeout(timer); if(cur){ var f = cur.querySelector('.thumb iframe'); if(f) f.remove(); } cur = null; }
  }

  // botão de topo e barra de ki (leitura)
  var top = document.querySelector('.totop'), ki = document.querySelector('.kibar'), art = document.querySelector('.article');
  if(!art && ki) ki.remove();
  function onScroll(){
    var y = window.scrollY;
    if(top) top.classList.toggle('show', y > 700);
    if(art && ki){
      var r = art.getBoundingClientRect(), total = art.offsetHeight - innerHeight * .6;
      ki.style.transform = 'scaleX(' + Math.min(1, Math.max(0, -r.top / total)) + ')';
    }
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  if(top) top.addEventListener('click', function(e){ e.preventDefault(); scrollTo({top:0, behavior:'smooth'}); });

  // carrossel de destaques
  var sl = document.querySelector('.feature.slider');
  if(sl){
    var slides = sl.querySelectorAll('.slide'), dots = document.querySelectorAll('.slidenav button'), bar = sl.querySelector('.bar'), si = 0, tm;
    function show(n){
      si = (n + slides.length) % slides.length;
      slides.forEach(function(x, k){ x.classList.toggle('on', k === si); });
      dots.forEach(function(x, k){ x.classList.toggle('on', k === si); });
      bar.classList.remove('run'); void bar.offsetWidth; if(!RM) bar.classList.add('run');
      clearTimeout(tm); if(!RM && !document.documentElement.classList.contains('a11y-nm')) tm = setTimeout(function(){ show(si + 1); }, 7000);
    }
    dots.forEach(function(d){ d.addEventListener('click', function(){ show(+d.dataset.go); }); });
    sl.querySelectorAll('[data-step]').forEach(function(b){ b.addEventListener('click', function(){ show(si + (+b.dataset.step)); }); });
    sl.addEventListener('keydown', function(e){ if(e.key === 'ArrowLeft') show(si - 1); if(e.key === 'ArrowRight') show(si + 1); });
    var sx = null;
    sl.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive:true});
    sl.addEventListener('touchend', function(e){ if(sx === null) return; var dx = e.changedTouches[0].clientX - sx; if(Math.abs(dx) > 45) show(si + (dx < 0 ? 1 : -1)); sx = null; }, {passive:true});
    sl.addEventListener('mouseenter', function(){ clearTimeout(tm); bar.style.animationPlayState = 'paused'; });
    sl.addEventListener('mouseleave', function(){ bar.style.animationPlayState = ''; show(si); });
    show(0);
  }

  // afiliados e vitrine
  if(window.AMAZON_TAG) document.querySelectorAll('a.aff').forEach(function(a){ a.href += (a.href.indexOf('?') > 0 ? '&' : '?') + 'tag=' + encodeURIComponent(window.AMAZON_TAG); });
  var pg = document.getElementById('pickGrid');
  if(pg && window.PRODUTOS && window.PRODUTOS.length){
    var esc2 = function(x){ return String(x || '').replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
    pg.innerHTML = window.PRODUTOS.map(function(p){ return '<article class="post product"><div class="thumb"><img loading="lazy" src="' + esc2(p.imagem) + '" alt=""></div><div class="copy"><h3><a href="' + esc2(p.link) + '" target="_blank" rel="sponsored nofollow noopener">' + esc2(p.nome) + '</a></h3><small><span class="price">' + esc2(p.preco) + '</span></small></div></article>'; }).join('');
    document.getElementById('picks').hidden = false;
  }

  // busca no site
  var sr = document.getElementById('searchResults');
  if(sr && window.SEARCH){
    var qi = document.getElementById('q'), sc2 = document.getElementById('searchCount'), LB = JSON.parse(sr.dataset.labels);
    var norm = function(x){ return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
    var e3 = function(x){ return String(x || '').replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
    window.SEARCH.forEach(function(it){ if(it.y === 'v') it.n = it.t; });
    window.SEARCH.forEach(function(it){ it._h = norm(it.n + ' ' + (it.d || '') + ' ' + (it.x || '') + ' ' + (it.c ? it.c.join(' ') : '') + ' ' + (it.s || '')); it._n = norm(it.n); });
    var ballSvg = document.querySelector('.warp svg');
    function item(it){
      if(it.y === 'v'){
        var d = esc4(JSON.stringify({id:it.id, t:it.n || it.t, s:it.s, k:it.k, c:it.c, f:it.f}));
        return '<button type="button" class="hit vid' + (it.f === 'short' ? ' isshort' : '') + '" data-video="' + d + '"><img loading="lazy" src="https://i.ytimg.com/vi/' + it.id + '/mqdefault.jpg" alt=""><span><b>' + e3(it.n || it.t) + '</b><small>' + (it.f === 'short' ? 'Short' : e3(it.s)) + '</small></span></button>';
      }
      var pic = it.i ? '<img loading="lazy" src="https://i.ytimg.com/vi/' + it.i + '/mqdefault.jpg" alt="">' : (it.y === 'w' && ballSvg ? '<span class="hb">' + ballSvg.outerHTML + '</span>' : '<span class="hb"></span>');
      return '<a class="hit" href="' + e3(it.u) + '">' + pic + '<span><b>' + e3(it.n) + '</b>' + (it.d ? '<small>' + e3(it.d) + '</small>' : '') + '</span></a>';
    }
    function esc4(x){ return x.replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    function run(){
      var q = norm(qi.value).trim(), terms = q.split(/\s+/).filter(Boolean);
      try{ history.replaceState(null, '', q ? '?q=' + encodeURIComponent(qi.value.trim()) : location.pathname); }catch(e){}
      if(!terms.length){ sr.innerHTML = ''; sc2.textContent = ''; return; }
      var hits = window.SEARCH.filter(function(it){ return terms.every(function(t){ return it._h.indexOf(t) >= 0; }); });
      hits.forEach(function(it){ it._s = (it._n.indexOf(q) >= 0 ? 0 : 1); });
      var order = ['s','w','c','a','v'], html = '', total = 0;
      order.forEach(function(y){
        var g = hits.filter(function(it){ return it.y === y; }).sort(function(a, b){ return a._s - b._s; });
        if(!g.length) return; total += g.length;
        html += '<section class="hitgroup"><h2>' + e3(LB[y]) + ' <small>' + g.length + '</small></h2><div class="hits">' + g.slice(0, y === 'v' ? 30 : 12).map(item).join('') + '</div></section>';
      });
      sr.innerHTML = html || '<p class="count">' + (L === 'pt' ? 'Nada encontrado. Tente outro nome, como Goku, Zeno ou Blue.' : 'Nothing found. Try another name, like Goku, Zeno or Blue.') + '</p>';
      sc2.textContent = total ? (L === 'pt' ? total + ' resultados' : total + ' results') : '';
    }
    qi.addEventListener('input', run);
    var q0 = new URLSearchParams(location.search).get('q'); if(q0){ qi.value = q0; } run(); qi.focus();
  }

  // quiz
  var qb = document.getElementById('quiz');
  if(qb && window.QUIZ){
    var Q = window.QUIZ, X = window.QTXT, kind = qb.dataset.kind, rr = qb.dataset.r;
    var esc5 = function(x){ return String(x).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
    var base = location.href.split('?')[0].split('#')[0];
    function share(text, url){
      return '<div class="share qshare"><a href="https://wa.me/?text=' + encodeURIComponent(text + ' ' + url) + '" target="_blank" rel="noopener">WhatsApp</a><a href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">X</a><button type="button" data-qcopy="' + esc5(url) + '">' + (L === 'pt' ? 'Copiar link' : 'Copy link') + '</button></div>';
    }
    qb.addEventListener('click', function(e){ var b = e.target.closest('[data-qcopy]'); if(b){ try{ navigator.clipboard.writeText(b.dataset.qcopy); b.textContent = T.copied; }catch(_){} } });
    function progress(i, n){ return '<div class="qprog"><span style="width:' + Math.round(i / n * 100) + '%"></span></div><p class="qcount">' + (i + 1) + ' ' + X.of + ' ' + n + '</p>'; }
    if(kind === 'pers'){
      var P = Q.pers, pts = {}, max = {};
      P.qs.forEach(function(q){ var seen = {}; q.o.forEach(function(o){ o.c.forEach(function(c){ if(!seen[c]){ max[c] = (max[c] || 0) + 1; seen[c] = 1; } }); }); });
      function result(k){
        var R = P.res[k]; var url = base + '?r=' + k;
        qb.innerHTML = '<div class="qresult"><img src="' + R.img + '" alt="" style="object-position:' + R.pos + '"><div><p class="qkicker">' + X.you + '</p><h2>' + esc5(R.n) + '</h2><p>' + esc5(R.d) + '</p><p><a class="cta ghost" href="' + rr + R.u + '">' + X.seeprof + '</a> <button type="button" class="cta" data-again>' + X.again + '</button></p>' + share((L === 'pt' ? 'Deu ' : 'I got ') + R.n + (L === 'pt' ? ' no quiz do PRO Dragon Hub! E você?' : ' on the PRO Dragon Hub quiz! What about you?'), url) + '</div></div>';
        qb.querySelector('[data-again]').addEventListener('click', function(){ pts = {}; ask(0); history.replaceState(null, '', base); });
        qb.scrollIntoView({behavior:'smooth', block:'start'});
      }
      function ask(i){
        if(i >= P.qs.length){
          var best = null, bv = -1;
          Object.keys(P.res).forEach(function(k){ var v = (pts[k] || 0) / (max[k] || 1); if(v > bv){ bv = v; best = k; } });
          history.replaceState(null, '', base + '?r=' + best); return result(best);
        }
        var q = P.qs[i];
        qb.innerHTML = progress(i, P.qs.length) + '<h2 class="qq">' + esc5(q.q) + '</h2><div class="qopts">' + q.o.map(function(o, k){ return '<button type="button" data-k="' + k + '">' + esc5(o.t) + '</button>'; }).join('') + '</div>';
        qb.querySelectorAll('[data-k]').forEach(function(b){ b.addEventListener('click', function(){ q.o[+b.dataset.k].c.forEach(function(c){ pts[c] = (pts[c] || 0) + 1; }); ask(i + 1); }); });
      }
      var pre = new URLSearchParams(location.search).get('r');
      if(pre && P.res[pre]) result(pre); else ask(0);
    } else {
      var TV = Q.triv, ok = 0;
      function end(){
        var lv = X.lvl[ok >= 10 ? 3 : ok >= 7 ? 2 : ok >= 4 ? 1 : 0];
        qb.innerHTML = '<div class="qresult score"><span class="qball">' + ok + '<small>/' + TV.length + '</small></span><div><p class="qkicker">' + X.score + '</p><h2>' + ok + ' ' + X.of + ' ' + TV.length + '</h2><p>' + esc5(lv) + '</p><p><button type="button" class="cta" data-again>' + X.again + '</button></p>' + share((L === 'pt' ? 'Acertei ' : 'I got ') + ok + '/' + TV.length + (L === 'pt' ? ' no teste de Dragon Ball do PRO Dragon Hub. Duvido você bater!' : ' on the PRO Dragon Hub Dragon Ball quiz. Bet you can\'t beat it!'), base) + '</div></div>';
        qb.querySelector('[data-again]').addEventListener('click', function(){ ok = 0; ask(0); });
      }
      function ask(i){
        if(i >= TV.length) return end();
        var q = TV[i];
        qb.innerHTML = progress(i, TV.length) + '<h2 class="qq">' + esc5(q.q) + '</h2><div class="qopts">' + q.o.map(function(o, k){ return '<button type="button" data-k="' + k + '">' + esc5(o) + '</button>'; }).join('') + '</div><div class="qfeed" hidden></div>';
        qb.querySelectorAll('[data-k]').forEach(function(b){ b.addEventListener('click', function(){
          var k = +b.dataset.k, right = k === q.a; if(right) ok++;
          qb.querySelectorAll('[data-k]').forEach(function(x){ x.disabled = true; if(+x.dataset.k === q.a) x.classList.add('right'); });
          if(!right) b.classList.add('wrong');
          var f = qb.querySelector('.qfeed'); f.hidden = false;
          f.innerHTML = '<p><b>' + (right ? X.right : X.wrong) + '</b> ' + esc5(q.x) + '</p><button type="button" class="cta">' + (i + 1 < TV.length ? X.next : (L === 'pt' ? 'Ver resultado' : 'See result')) + '</button>';
          f.querySelector('button').addEventListener('click', function(){ ask(i + 1); }); f.querySelector('button').focus();
        }); });
      }
      ask(0);
    }
  }

  // tier list
  var ta = document.getElementById('tierapp');
  if(ta && window.TIER){
    var TI = window.TIER, TT = window.TTXT, KEY = 'pdh-tier-' + L, sel = null;
    var byId = {}; TI.forEach(function(c){ byId[c.id] = c; });
    var state = {}; try{ state = JSON.parse(localStorage.getItem(KEY) || '{}'); }catch(_){ state = {}; }
    function tile(c){ return '<button type="button" class="titem" draggable="true" data-id="' + c.id + '" title="' + c.n + '"><img src="' + c.img + '" data-hq="' + c.img2 + '" alt="" style="object-position:' + c.pos + '"><span>' + c.n + '</span></button>'; }
    function render(){
      ta.querySelectorAll('.tzone').forEach(function(z){ z.innerHTML = ''; });
      TI.forEach(function(c){ var z = ta.querySelector('[data-zone="' + (state[c.id] || 'pool') + '"]') || ta.querySelector('[data-zone="pool"]'); z.insertAdjacentHTML('beforeend', tile(c)); });
      ta.querySelectorAll('.titem img').forEach(function(img){
        var fb = function(){ if(img.dataset.hq){ img.src = img.dataset.hq; img.removeAttribute('data-hq'); } };
        img.addEventListener('error', fb); img.addEventListener('load', function(){ if(img.naturalWidth <= 120) fb(); });
      });
      try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(_){}
    }
    function move(id, zone){ if(zone === 'pool') delete state[id]; else state[id] = zone; sel = null; render(); }
    ta.addEventListener('dragstart', function(e){ var it = e.target.closest('.titem'); if(it){ e.dataTransfer.setData('text/plain', it.dataset.id); it.classList.add('drag'); } });
    ta.addEventListener('dragover', function(e){ var z = e.target.closest('.tzone'); if(z){ e.preventDefault(); z.classList.add('over'); } });
    ta.addEventListener('dragleave', function(e){ var z = e.target.closest('.tzone'); if(z) z.classList.remove('over'); });
    ta.addEventListener('drop', function(e){ var z = e.target.closest('.tzone'); if(!z) return; e.preventDefault(); z.classList.remove('over'); move(e.dataTransfer.getData('text/plain'), z.dataset.zone); });
    ta.addEventListener('click', function(e){
      var it = e.target.closest('.titem');
      if(it){ e.stopPropagation(); if(sel === it.dataset.id){ sel = null; it.classList.remove('sel'); return; } ta.querySelectorAll('.titem.sel').forEach(function(x){ x.classList.remove('sel'); }); sel = it.dataset.id; it.classList.add('sel'); ta.classList.add('picking'); return; }
      var z = e.target.closest('.trow, .tpoolwrap');
      if(z && sel){ var zone = z.querySelector('.tzone').dataset.zone; ta.classList.remove('picking'); move(sel, zone); }
    });
    ta.querySelector('[data-treset]').addEventListener('click', function(){ state = {}; render(); });
    function loadImg(src, cors){ return new Promise(function(ok){ var i = new Image(); if(cors) i.crossOrigin = 'anonymous'; i.onload = function(){ ok(i.naturalWidth > 120 ? i : null); }; i.onerror = function(){ ok(null); }; i.src = src; }); }
    function siteUrl(){ var h = location.href.split('?')[0], m = h.match(/^https?:\/\/(.*?)\/(pt|en)\//); return m ? m[1] : location.host; }
    function cover(ctx, img, x, y, w, h, pos){
      var px = parseFloat(pos) / 100 || .5, py = parseFloat((pos || '').split(' ')[1]) / 100 || .5;
      var s = Math.max(w / img.width, h / img.height), sw = w / s, sh = h / s;
      ctx.drawImage(img, (img.width - sw) * px, (img.height - sh) * py, sw, sh, x, y, w, h);
    }
    function rr(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function star(ctx, cx, cy, R){ ctx.beginPath(); for(var k = 0; k < 10; k++){ var a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? R * .45 : R; ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); }
    function dball(ctx, cx, cy, R, n){
      var g = ctx.createRadialGradient(cx - R * .35, cy - R * .45, R * .1, cx, cy, R); g.addColorStop(0, '#fff3b0'); g.addColorStop(.45, '#ffb81c'); g.addColorStop(1, '#e06a00');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = Math.max(1.5, R * .08); ctx.strokeStyle = '#030717'; ctx.stroke();
      var pos = {1:[[0,0]],2:[[-.3,0],[.3,0]],3:[[0,-.32],[-.32,.22],[.32,.22]],4:[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]],5:[[0,0],[-.42,-.42],[.42,-.42],[-.42,.42],[.42,.42]],6:[[-.3,-.42],[.3,-.42],[-.3,0],[.3,0],[-.3,.42],[.3,.42]],7:[[0,0],[0,-.5],[0,.5],[-.45,-.27],[.45,-.27],[-.45,.27],[.45,.27]]}[n];
      ctx.fillStyle = '#d62828'; pos.forEach(function(p){ star(ctx, cx + p[0] * R, cy + p[1] * R, R * .2); });
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(cx - R * .32, cy - R * .5, R * .32, R * .13, -.45, 0, Math.PI * 2); ctx.fill();
    }
    function outlined(ctx, txt, x, y, fill, stroke, lw){ ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); }
    async function makePng(){
      try{ await document.fonts.load('60px Bangers'); await document.fonts.load('700 20px Archivo'); }catch(_){}
      var tiers = [['S', '#ff4d4d', '#b3122a'], ['A', '#ffa12e', '#c65a00'], ['B', '#ffd84a', '#c99500'], ['C', '#7ee07a', '#2f9b3b'], ['D', '#5fb8ff', '#1f63c4']];
      var W = 1080, M = 36, LB = 128, TS = 120, GAP = 10, PER = Math.floor((W - M * 2 - LB - 20) / (TS + GAP)), HEAD = 230, FOOT = 150;
      var rowsH = tiers.map(function(t){ var n = TI.filter(function(c){ return state[c.id] === t[0]; }).length; return Math.max(1, Math.ceil(n / PER)) * (TS + GAP) + GAP + 10; });
      var H = HEAD + rowsH.reduce(function(a, b){ return a + b + 12; }, 0) + FOOT;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var ctx = cv.getContext('2d');
      // fundo: azul profundo, brilho dourado atrás do título e linhas de velocidade
      var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1c2c6b'); bg.addColorStop(.35, '#0f1a44'); bg.addColorStop(1, '#070c22'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var glow = ctx.createRadialGradient(W / 2, 110, 10, W / 2, 110, 520); glow.addColorStop(0, 'rgba(255,184,28,.42)'); glow.addColorStop(.45, 'rgba(255,107,0,.12)'); glow.addColorStop(1, 'rgba(255,107,0,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = .07; ctx.strokeStyle = '#ffd76a'; for(var k = 0; k < 46; k++){ var a = k / 46 * Math.PI * 2; ctx.lineWidth = k % 3 ? 2 : 5; ctx.beginPath(); ctx.moveTo(W / 2, 110); ctx.lineTo(W / 2 + Math.cos(a) * 1600, 110 + Math.sin(a) * 1600); ctx.stroke(); } ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; for(var k2 = 0; k2 < 70; k2++){ var sx = (k2 * 157) % W, sy = (k2 * 97) % H; ctx.fillRect(sx, sy, k2 % 5 ? 1.5 : 2.5, k2 % 5 ? 1.5 : 2.5); }
      // moldura
      ctx.lineWidth = 6; ctx.strokeStyle = '#030717'; rr(ctx, 10, 10, W - 20, H - 20, 26); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,184,28,.65)'; rr(ctx, 18, 18, W - 36, H - 36, 22); ctx.stroke();
      // cabeçalho
      var logo = await loadImg(ta.dataset.logo, false);
      if(logo){ var lw = 330, lh = lw * logo.height / logo.width; ctx.drawImage(logo, (W - lw) / 2, 26, lw, lh); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = '64px Bangers, Impact, sans-serif';
      var tg = ctx.createLinearGradient(0, 150, 0, 205); tg.addColorStop(0, '#fff6c9'); tg.addColorStop(.5, '#ffd24a'); tg.addColorStop(1, '#ff8a00');
      outlined(ctx, TT.title.toUpperCase(), W / 2, 200, tg, '#030717', 9);
      var imgs = {}; await Promise.all(TI.map(function(c){ return loadImg(c.img, true).then(function(i){ return i || loadImg(c.img2, true); }).then(function(i){ imgs[c.id] = i; }); }));
      var y = HEAD;
      tiers.forEach(function(t, k){
        var h = rowsH[k], x = M, w = W - M * 2;
        // painel da faixa
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
        ctx.fillStyle = 'rgba(16,24,58,.94)'; rr(ctx, x, y, w, h, 16); ctx.fill(); ctx.restore();
        ctx.lineWidth = 2.5; ctx.strokeStyle = k === 0 ? 'rgba(255,184,28,.9)' : 'rgba(3,7,23,.9)'; rr(ctx, x, y, w, h, 16); ctx.stroke();
        // etiqueta com a letra
        ctx.save(); rr(ctx, x, y, LB, h, 16); ctx.clip();
        var lg = ctx.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, t[1]); lg.addColorStop(1, t[2]); ctx.fillStyle = lg; ctx.fillRect(x, y, LB, h);
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x, y, LB, Math.min(26, h / 3)); ctx.restore();
        ctx.fillStyle = 'rgba(3,7,23,.9)'; ctx.fillRect(x + LB, y + 6, 3, h - 12);
        ctx.font = '84px Bangers, Impact, sans-serif'; ctx.textAlign = 'center'; outlined(ctx, t[0], x + LB / 2, y + h / 2 + 30, '#ffffff', '#030717', 10);
        // personagens
        var list = TI.filter(function(c){ return state[c.id] === t[0]; });
        list.forEach(function(c, i){
          var cx = x + LB + 14 + (i % PER) * (TS + GAP), cy = y + GAP + 5 + Math.floor(i / PER) * (TS + GAP);
          ctx.save(); rr(ctx, cx, cy, TS, TS, 12); ctx.clip();
          if(imgs[c.id]) cover(ctx, imgs[c.id], cx, cy, TS, TS, c.pos); else { ctx.fillStyle = '#26345f'; ctx.fillRect(cx, cy, TS, TS); }
          var ng = ctx.createLinearGradient(0, cy + TS - 46, 0, cy + TS); ng.addColorStop(0, 'rgba(3,7,23,0)'); ng.addColorStop(1, 'rgba(3,7,23,.92)'); ctx.fillStyle = ng; ctx.fillRect(cx, cy + TS - 46, TS, 46);
          ctx.fillStyle = '#fff'; ctx.font = '700 15px Archivo, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(c.n, cx + TS / 2, cy + TS - 9);
          ctx.restore();
          ctx.lineWidth = 3; ctx.strokeStyle = t[1]; rr(ctx, cx, cy, TS, TS, 12); ctx.stroke();
        });
        y += h + 12;
      });
      // rodapé com as sete esferas e o endereço
      var fy = H - FOOT + 18;
      for(var b = 1; b <= 7; b++) dball(ctx, W / 2 + (b - 4) * 46, fy + 18, 17, b);
      ctx.textAlign = 'center'; ctx.font = '700 22px Archivo, Arial, sans-serif'; ctx.fillStyle = '#c3cee5'; ctx.fillText(TT.cta, W / 2, fy + 72);
      ctx.font = '38px Bangers, Impact, sans-serif'; outlined(ctx, siteUrl().toUpperCase(), W / 2, fy + 112, '#ffb81c', '#030717', 6);
      return new Promise(function(ok){ cv.toBlob(function(b2){ ok(b2); }, 'image/png'); });
    }
    var saveBtn = ta.querySelector('[data-tsave]'), shareBtn = ta.querySelector('[data-tshare]');
    saveBtn.addEventListener('click', async function(){
      var old = saveBtn.textContent; saveBtn.textContent = TT.saving; saveBtn.disabled = true;
      try{ var b = await makePng(); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'tier-list-pro-dragon-hub.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 2000); }catch(_){}
      saveBtn.textContent = old; saveBtn.disabled = false;
    });
    if(navigator.canShare){
      try{ if(navigator.canShare({files:[new File([''], 'x.png', {type:'image/png'})]})) shareBtn.hidden = false; }catch(_){}
      shareBtn.addEventListener('click', async function(){
        try{ var b = await makePng(); await navigator.share({files:[new File([b], 'tier-list-pro-dragon-hub.png', {type:'image/png'})], title: TT.title, text: TT.title + ' ' + location.href.split('?')[0]}); }catch(_){}
      });
    }
    render();
  }

  // acessibilidade: preferências, leitura em voz alta
  var A = {}; try{ A = JSON.parse(localStorage.getItem('pdh-a11y') || '{}'); }catch(_){ A = {}; }
  var HTML = document.documentElement;
  function applyA11y(){
    HTML.classList.remove('a11y-f1', 'a11y-f2', 'a11y-f3');
    if(A.font) HTML.classList.add('a11y-f' + A.font);
    HTML.classList.toggle('a11y-hc', !!A.contrast); HTML.classList.toggle('a11y-sp', !!A.spacing); HTML.classList.toggle('a11y-nm', !!A.motion);
    document.querySelectorAll('[data-a11y=contrast]').forEach(function(b){ b.setAttribute('aria-pressed', !!A.contrast); });
    document.querySelectorAll('[data-a11y=spacing]').forEach(function(b){ b.setAttribute('aria-pressed', !!A.spacing); });
    document.querySelectorAll('[data-a11y=motion]').forEach(function(b){ b.setAttribute('aria-pressed', !!A.motion); });
    try{ localStorage.setItem('pdh-a11y', JSON.stringify(A)); }catch(_){}
  }
  applyA11y();
  var SY = window.speechSynthesis, speaking = false;
  var LBL = L === 'pt' ? {listen:'Ouvir esta página', stop:'Parar leitura', art:'Ouvir matéria'} : {listen:'Listen to this page', stop:'Stop reading', art:'Listen'};
  function readable(){
    var root = document.querySelector('.article') || document.querySelector('.wiki') || document.querySelector('main'), parts = [];
    root.querySelectorAll('h1,h2,h3,p,li,dt,dd,summary,td').forEach(function(el){
      if(el.closest('.ad,.share,.crumbs,.byline,.sources,.comments,.tagrow,.explore,.cards,.charchips,.filters,.slidenav,.tactions,.quizbox,.tierapp,.toc,.shopgrid,.posts,.shorts,.gallery,.hits,.searchbox,.chips')) return;
      var t = (el.innerText || '').replace(/\s+/g, ' ').trim(); if(t) parts.push(t);
    });
    return parts;
  }
  function chunks(parts){ var out = []; parts.forEach(function(p){ (p.match(/[^.!?]+[.!?]*\s*/g) || [p]).forEach(function(s){ var last = out[out.length - 1]; if(last && last.length + s.length < 220) out[out.length - 1] = last + ' ' + s; else out.push(s); }); }); return out; }
  function setLabels(on){
    document.querySelectorAll('[data-a11y=listen] span').forEach(function(x){ x.textContent = on ? LBL.stop : LBL.listen; });
    document.querySelectorAll('[data-listen] span').forEach(function(x){ x.textContent = on ? LBL.stop : LBL.art; });
    document.querySelectorAll('[data-a11y=listen],[data-listen]').forEach(function(b){ b.setAttribute('aria-pressed', on); });
  }
  function stopRead(){ if(SY) SY.cancel(); speaking = false; setLabels(false); }
  function startRead(){
    if(!SY) return; SY.cancel();
    var list = chunks(readable()), voices = SY.getVoices(), want = L === 'pt' ? 'pt' : 'en';
    var voice = voices.filter(function(v){ return v.lang.toLowerCase().indexOf(L === 'pt' ? 'pt-br' : 'en') === 0; })[0] || voices.filter(function(v){ return v.lang.toLowerCase().indexOf(want) === 0; })[0];
    speaking = true; setLabels(true);
    list.forEach(function(txt, i){
      var u = new SpeechSynthesisUtterance(txt); u.lang = L === 'pt' ? 'pt-BR' : 'en-US'; if(voice) u.voice = voice; u.rate = 1;
      if(i === list.length - 1) u.onend = function(){ speaking = false; setLabels(false); };
      SY.speak(u);
    });
  }
  function toggleRead(){ if(speaking) stopRead(); else startRead(); }
  if(!SY) document.querySelectorAll('[data-a11y=listen],[data-listen]').forEach(function(b){ b.hidden = true; });
  else { SY.getVoices(); addEventListener('pagehide', stopRead); }
  document.querySelectorAll('[data-listen]').forEach(function(b){ b.addEventListener('click', toggleRead); });
  var aBtn = document.querySelector('.a11y-btn'), aPanel = document.getElementById('a11y');
  if(aBtn && aPanel){
    aBtn.addEventListener('click', function(){ var o = aPanel.hidden; aPanel.hidden = !o; aBtn.setAttribute('aria-expanded', o); if(o) aPanel.querySelector('button').focus(); });
    aPanel.addEventListener('click', function(e){
      var b = e.target.closest('[data-a11y]'); if(!b) return; var k = b.dataset.a11y;
      if(k === 'close'){ aPanel.hidden = true; aBtn.setAttribute('aria-expanded', 'false'); aBtn.focus(); return; }
      if(k === 'listen') return toggleRead();
      if(k === 'font+') A.font = Math.min(3, (A.font || 0) + 1);
      if(k === 'font-') A.font = Math.max(0, (A.font || 0) - 1);
      if(k === 'font0') A.font = 0;
      if(k === 'contrast') A.contrast = !A.contrast;
      if(k === 'spacing') A.spacing = !A.spacing;
      if(k === 'motion') A.motion = !A.motion;
      applyA11y();
    });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !aPanel.hidden){ aPanel.hidden = true; aBtn.setAttribute('aria-expanded', 'false'); aBtn.focus(); } });
  }

  // comentários: Disqus ou giscus, ligam sozinhos quando houver os dados em assets/config.js
  var cm = document.querySelector('[data-comments]');
  if(cm){
    var G = window.GISCUS || {}, DQ = window.DISQUS_SHORTNAME;
    if(DQ){
      // Disqus: o fã comenta com Google, Facebook, X ou como visitante
      var box = document.createElement('div'); box.id = 'disqus_thread'; cm.appendChild(box);
      var ident = location.pathname.replace(/^.*?\/(pt|en)\//, '$1/');
      window.disqus_config = function(){ this.page.url = location.href.split('#')[0].split('?')[0]; this.page.identifier = ident; this.language = L === 'pt' ? 'pt_BR' : 'en'; };
      var loadDq = function(){ if(loadDq.done) return; loadDq.done = 1; var ds = document.createElement('script'); ds.src = 'https://' + DQ + '.disqus.com/embed.js'; ds.setAttribute('data-timestamp', +new Date()); document.body.appendChild(ds); };
      if('IntersectionObserver' in window){ var dio = new IntersectionObserver(function(es){ if(es[0].isIntersecting){ loadDq(); dio.disconnect(); } }, {rootMargin:'600px'}); dio.observe(cm); } else loadDq();
    } else if(G.repo && G.repoId && G.categoryId){
      var gs = document.createElement('script');
      gs.src = 'https://giscus.app/client.js'; gs.async = true; gs.crossOrigin = 'anonymous';
      var at = {'data-repo':G.repo,'data-repo-id':G.repoId,'data-category':G.category || 'Comentarios','data-category-id':G.categoryId,'data-mapping':'pathname','data-strict':'0','data-reactions-enabled':'1','data-emit-metadata':'0','data-input-position':'top','data-theme':'dark_dimmed','data-lang':L === 'pt' ? 'pt' : 'en','data-loading':'lazy'};
      for(var k in at) gs.setAttribute(k, at[k]);
      cm.appendChild(gs);
    } else cm.remove();
  }

  // AdSense: liga sozinho quando houver código em assets/config.js
  if(window.ADSENSE_CLIENT){
    var sc = document.createElement('script');
    sc.async = true; sc.crossOrigin = 'anonymous';
    sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + window.ADSENSE_CLIENT;
    document.head.appendChild(sc);
    document.querySelectorAll('.ad').forEach(function(box){
      box.textContent = ''; box.style.background = 'none'; box.style.border = '0';
      var ins = document.createElement('ins');
      ins.className = 'adsbygoogle'; ins.style.display = 'block'; ins.style.width = '100%';
      ins.setAttribute('data-ad-client', window.ADSENSE_CLIENT); ins.setAttribute('data-ad-format', 'auto'); ins.setAttribute('data-full-width-responsive', 'true');
      box.appendChild(ins);
      try{ (window.adsbygoogle = window.adsbygoogle || []).push({}); }catch(e){}
    });
  }
})();
