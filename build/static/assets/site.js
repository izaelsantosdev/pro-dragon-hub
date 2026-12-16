(function(){
  document.documentElement.classList.add('js');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function ss(k, v){ try{ if(v === undefined) return sessionStorage.getItem(k); if(v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); }catch(e){ return null; } }

  // tela de carregamento: só na primeira página da visita
  var loader = document.querySelector('.loader');
  if(loader && !RM && !ss('pdh-seen')){
    ss('pdh-seen', '1'); loader.classList.add('on');
    var t0 = Date.now();
    function bye(){ setTimeout(function(){ loader.classList.add('bye'); setTimeout(function(){ loader.remove(); }, 500); }, Math.max(0, 900 - (Date.now() - t0))); }
    if(document.readyState === 'complete') bye(); else addEventListener('load', bye);
    setTimeout(bye, 2200);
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
      if(!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href) || a.hasAttribute('data-video')) return;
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

  // thumbnails: swap maxres for hq when YouTube has no maxres version
  document.querySelectorAll('img[data-hq]').forEach(function(img){
    function check(){ if(img.naturalWidth && img.naturalWidth <= 120){ img.src = img.dataset.hq; img.removeAttribute('data-hq'); } }
    if(img.complete) check(); else img.addEventListener('load', check);
    img.addEventListener('error', function(){ if(img.dataset.hq){ img.src = img.dataset.hq; img.removeAttribute('data-hq'); } });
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
    var src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0' + (start ? '&start=' + start : '');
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
    var all = window.VIDEOS, shown = 24, F = {s:'', k:'', c:'', q:''};
    var count = document.getElementById('videoCount'), more = document.getElementById('videoMore');
    function esc(s){ return s.replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    function card(v){
      var data = esc(JSON.stringify(v));
      return '<article class="post"><div class="thumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt=""><span class="play">▶</span></div>' +
        '<div class="copy"><div class="tagrow"><span class="tag t-serie">' + esc(v.s) + '</span>' + (v.k === 'historia_de_fa' ? '<span class="fanflag">' + (L === 'pt' ? 'História de fã' : 'Fan story') + '</span>' : '') + '</div>' +
        '<h3><button type="button" data-video="' + data + '">' + esc(v.t) + '</button></h3></div></article>';
    }
    function render(){
      var q = F.q.toLowerCase();
      var list = all.filter(function(v){
        return (!F.s || v.s === F.s) && (!F.k || v.k === F.k) && (!F.c || v.c.indexOf(F.c) >= 0) && (!q || v.t.toLowerCase().indexOf(q) >= 0);
      });
      grid.innerHTML = list.length ? list.slice(0, shown).map(card).join('') : '<p class="count">' + T.none + '</p>';
      count.textContent = T.count(list.length);
      more.hidden = list.length <= shown;
    }
    document.querySelectorAll('[data-filter]').forEach(function(el){
      el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', function(){ F[el.dataset.filter] = el.value; shown = 24; render(); });
    });
    more.addEventListener('click', function(){ shown += 24; render(); });
    var p = new URLSearchParams(location.search);
    if(p.get('personagem')){ F.c = p.get('personagem'); var sel = document.querySelector('[data-filter=c]'); if(sel) sel.value = F.c; }
    render();
  }

  // filtro de notícias por tipo
  var chips = document.querySelectorAll('.chips button[data-kind]');
  chips.forEach(function(b){
    b.addEventListener('click', function(){
      chips.forEach(function(x){ x.setAttribute('aria-pressed', x === b); });
      document.querySelectorAll('.rows .row').forEach(function(r){ r.hidden = b.dataset.kind && r.dataset.kind !== b.dataset.kind; });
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
    var slides = sl.querySelectorAll('.slide'), dots = document.querySelectorAll('.slidenav button'), bar = sl.querySelector('.bar'), cur = 0, tm;
    function show(n){
      cur = (n + slides.length) % slides.length;
      slides.forEach(function(x, k){ x.classList.toggle('on', k === cur); });
      dots.forEach(function(x, k){ x.classList.toggle('on', k === cur); });
      bar.classList.remove('run'); void bar.offsetWidth; if(!RM) bar.classList.add('run');
      clearTimeout(tm); if(!RM) tm = setTimeout(function(){ show(cur + 1); }, 7000);
    }
    dots.forEach(function(d){ d.addEventListener('click', function(){ show(+d.dataset.go); }); });
    sl.addEventListener('mouseenter', function(){ clearTimeout(tm); bar.style.animationPlayState = 'paused'; });
    sl.addEventListener('mouseleave', function(){ bar.style.animationPlayState = ''; show(cur); });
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
