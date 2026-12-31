(function(){
  document.documentElement.classList.add('js');
  // o portal só abre no endereço oficial. Tradutor e arquivo público continuam funcionando
  var CASA = document.documentElement.dataset.casa || '', AQUI = location.hostname;
  window.PDH_FORA = !!CASA && !!AQUI && (' ' + CASA + ' ').indexOf(' ' + AQUI + ' ') < 0 && !/^(localhost|127\.|192\.168\.|10\.)|\.translate\.goog$|^(web\.archive\.org|webcache\.googleusercontent\.com)$/.test(AQUI);
  if(window.PDH_FORA){
    var CN = document.querySelector('link[rel=canonical]'), OF = 'https://' + CASA.split(' ')[0], EN_ = document.documentElement.lang === 'en', LK = CN && CN.href.indexOf(OF) === 0 ? CN.href : OF;
    document.body.innerHTML = '<main style="min-height:100vh;display:grid;place-content:center;gap:18px;padding:24px;text-align:center;background:#07080c;color:#f4f5fa;font:18px/1.5 Outfit,Arial,sans-serif"><h1 style="margin:0;font-size:32px;line-height:1.15">' + (EN_ ? 'This is a copy' : 'Esta página é uma cópia') + '</h1><p style="margin:0;max-width:30em">' + (EN_ ? 'The real PRO Dragon Hub is at another address. Do not type your password here.' : 'O PRO Dragon Hub de verdade fica em outro endereço. Não digite a sua senha aqui.') + '</p><p style="margin:0"><a style="display:inline-block;padding:14px 26px;border-radius:99px;background:#ff8a1f;color:#1a0a00;font-weight:700;text-decoration:none"></a></p></main>';
    var LA = document.body.querySelector('a'); LA.href = LK; LA.textContent = EN_ ? 'Go to the official site' : 'Ir para o site oficial'; return;
  }
  // arte do site não sai arrastando nem pelo menu da imagem. Texto, links e campos continuam normais
  document.addEventListener('contextmenu', function(e){ var t = e.target; if(t && t.closest && t.closest('img,canvas,picture,.pfig,.wt3') && !t.closest('a[href],input,textarea,article')) e.preventDefault(); });
  document.addEventListener('dragstart', function(e){ var t = e.target; if(t && t.tagName === 'IMG' && !(t.closest('[draggable=true]'))) e.preventDefault(); });
  // trecho longo copiado de matéria leva o endereço de onde saiu
  document.addEventListener('copy', function(e){ var s = window.getSelection && getSelection(), n = s && s.rangeCount && s.anchorNode, p = n && (n.nodeType === 1 ? n : n.parentElement), x = String(s || ''); if(!p || !p.closest('main article') || x.length < 200 || !e.clipboardData) return; e.clipboardData.setData('text/plain', x + '\n\n' + (document.documentElement.lang === 'en' ? 'Read it all at PRO Dragon Hub: ' : 'Leia completo no PRO Dragon Hub: ') + location.href.split('#')[0]); e.preventDefault(); });
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function ss(k, v){ try{ if(v === undefined) return sessionStorage.getItem(k); if(v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); }catch(e){ return null; } }

  // troca de página: a esfera gira e o fundo amarelo fecha a página velha (aqui); a nova já nasce coberta e abre só com CSS (classe posta no topo do HTML), então nunca espera script nenhum
  var H = document.documentElement, SEMMOV = RM; try{ if(JSON.parse(localStorage.getItem('pdh-a11y') || '{}').motion) SEMMOV = true; }catch(e){}
  // pré-carrega a próxima página quando o mouse (ou o dedo) chega no link
  var pre = {};
  function prepara(e){
    var a = e.target.closest && e.target.closest('a[href]'); if(!a) return; var h = a.getAttribute('href');
    if(!h || h.charAt(0) === '#' || /^(https?:|mailto:|tel:|blob:|data:)/.test(h) || pre[a.href]) return;
    pre[a.href] = 1; var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href.split('#')[0]; document.head.appendChild(l);
  }
  document.addEventListener('mouseover', prepara); document.addEventListener('touchstart', prepara, {passive: true});
  // trocar de idioma pede confirmação, nos dois idiomas, porque quem clica pode não ler o da página
  function lingua(a){
    var en = a.hreflang === 'en', F = document.querySelectorAll('.lang a .bd'), d = document.createElement('dialog'); d.className = 'ling'; d.setAttribute('aria-labelledby', 'ling-t');
    d.innerHTML = '<div class="ling-m" aria-hidden="true">' + F[en ? 0 : 1].outerHTML + '<svg class="ling-s" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg>' + F[en ? 1 : 0].outerHTML + '</div><h2 id="ling-t" lang="' + (en ? 'en' : 'pt-BR') + '">' + (en ? 'Switch to English?' : 'Mudar para o português?') + '</h2>' +
      '<p>' + (en ? 'Tem certeza que quer mudar o site para o inglês? As notícias e os vídeos passam a ser os do canal PRO English.' : 'Are you sure you want the site in Portuguese? Stories and videos will come from the Rafa PRO channel.') + '</p>' +
      '<div class="ling-b"><a class="cta" data-sim href="' + a.getAttribute('href') + '" lang="' + (en ? 'en' : 'pt-BR') + '">' + (en ? 'Yes, English' : 'Sim, português') + '</a><button type="button" class="cta ghost">' + (en ? 'Ficar no português' : 'Stay in English') + '</button></div>';
    document.body.appendChild(d); d.addEventListener('close', function(){ d.remove(); }); d.querySelector('button').addEventListener('click', function(){ d.close(); }); d.addEventListener('click', function(e){ if(e.target === d) d.close(); }); d.showModal();
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest('a[href]');
    if(!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.origin !== location.origin || a.hasAttribute('data-video') || a.hasAttribute('download')) return;
    if(a.pathname === location.pathname && a.search === location.search) return;
    if(a.closest('.lang')){ e.preventDefault(); lingua(a); return; }
    if(SEMMOV) return;
    var sim = a.hasAttribute('data-sim'); if(sim) a.closest('dialog').close();
    // três entradas: a esfera (padrão), a mesma esfera em azul (comunidade) e as duas metades com a medalha (idioma)
    var cm = (window.PDH || {}).community, tp = sim || a.closest('.lang') ? 'lang' : cm && a.pathname.slice(-cm.length) === cm && location.pathname.replace(/\/$/, '/index.html').replace(/(\/[\w-]+)$/, '$1.html').slice(-cm.length) !== cm ? 'com' : '';
    ss('pdh-vt', Date.now() + '|' + tp); e.preventDefault(); H.classList.remove('abre', 'carrega', 'fecha', 't-com', 't-lang'); if(tp) H.classList.add('t-' + tp); H.classList.add('indo');
    setTimeout(function(){ location.href = a.href; }, tp === 'lang' ? 720 : 270);
    var demora = setTimeout(function(){ H.classList.add('carrega'); }, 1300);   // página demorou: entra a tela de carregamento
    setTimeout(function(){ clearTimeout(demora); H.classList.remove('indo', 'carrega', 't-com', 't-lang'); }, 9000);
  });
  addEventListener('pageshow', function(e){ if(e.persisted) H.classList.remove('indo', 'carrega', 'fecha', 'abre', 'cobre', 't-com', 't-lang'); });
  // inscrição no canal: abre a confirmação do YouTube em uma janelinha, sem tirar a pessoa do site
  document.addEventListener('click', function(e){
    var a = e.target.closest('a[data-inscreve]'); if(!a || !matchMedia('(hover:hover) and (pointer:fine)').matches || e.ctrlKey || e.metaKey) return;
    var w = window.open(a.href, 'inscricao', 'width=760,height=720,left=' + Math.max(0, (screen.width - 760) / 2) + ',top=80'); if(w) e.preventDefault();
  });
  // vídeo do cartão do canal: o player do YouTube entra quando o mouse chega ou quando aparece na tela do celular. O play é da pessoa, então conta como visualização
  document.querySelectorAll('.cvid[data-yt]').forEach(function(b){
    function poe(){ if(b.dataset.ok) return; b.dataset.ok = 1; var f = document.createElement('iframe'); f.title = b.dataset.t; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.addEventListener('load', function(){ b.classList.add('pronto'); }); f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?rel=0&playsinline=1&hl=' + (H.lang.indexOf('pt') === 0 ? 'pt' : 'en'); b.appendChild(f); }
    b.addEventListener('pointerenter', poe); b.addEventListener('click', poe); b.addEventListener('focusin', poe);
    if('IntersectionObserver' in window && matchMedia('(hover:none)').matches) new IntersectionObserver(function(l, o){ if(l[0].isIntersecting){ o.disconnect(); poe(); } }, {threshold: .6}).observe(b);
  });
  var L = document.documentElement.lang.indexOf('pt') === 0 ? 'pt' : 'en';
  var T = {
    pt:{d:'dias',h:'horas',m:'min',s:'seg',none:'Nenhum vídeo encontrado com esses filtros.',more:'Ver mais vídeos',count:function(n){return n+' vídeos'},copied:'Link copiado',fan:'História criada por fãs. Não é conteúdo oficial de Dragon Ball.',yt:'Ver no YouTube'},
    en:{d:'days',h:'hours',m:'min',s:'sec',none:'No videos match these filters.',more:'Load more videos',count:function(n){return n+' videos'},copied:'Link copied',fan:'Fan-made story. Not official Dragon Ball content.',yt:'Watch on YouTube'}
  }[L];

  // capas do YouTube: tenta a maior, e se não existir cai para a próxima (maxres > sd > hq)
  function nextImg(img){ var n = img.dataset.hq; if(n){ img.removeAttribute('data-hq'); img.removeAttribute('srcset'); if(img.dataset.hq2){ img.dataset.hq = img.dataset.hq2; img.removeAttribute('data-hq2'); } img.src = n; } }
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

  // menu Universo: abre no clique, no toque e ao passar o mouse; fecha no Esc ou fora dele
  var largo = matchMedia('(min-width:841px) and (hover:hover)'), UN = [];
  document.querySelectorAll('.uni').forEach(function(g){
    var ut = g.querySelector('.uni-t'), up = g.querySelector('.uni-p'), pass = false, uf;
    var uni = function(o){ if(o) UN.forEach(function(f){ if(f !== uni) f(false); }); clearTimeout(uf); up.hidden = !o; ut.setAttribute('aria-expanded', o); if(!o) pass = false; }; UN.push(uni);
    ut.addEventListener('click', function(){ if(pass){ pass = false; return; } uni(up.hidden); });
    g.addEventListener('mouseenter', function(){ clearTimeout(uf); if(largo.matches && up.hidden){ uni(true); pass = true; } });
    g.addEventListener('mouseleave', function(){ if(largo.matches) uf = setTimeout(function(){ uni(false); }, 200); });
    document.addEventListener('click', function(e){ if(!up.hidden && !g.contains(e.target)) uni(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !up.hidden){ uni(false); ut.focus(); } });
    g.addEventListener('focusout', function(e){ if(largo.matches && e.relatedTarget && !g.contains(e.relatedTarget)) uni(false); });
  });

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

  // publicidade. Com AdSense ligado em assets/config.js os espaços viram anúncio quando chegam perto da tela;
  // sem ele, até dois espaços por página mostram um parceiro ou uma chamada do próprio site, e o resto some
  var ADN = 0, ADO = window.IntersectionObserver ? new IntersectionObserver(function(l){ l.forEach(function(x){ if(x.isIntersecting){ ADO.unobserve(x.target); poeAd(x.target); } }); }, {rootMargin: '700px 0px'}) : null;
  function slotDe(box){ var S = window.ADSENSE_SLOTS || {}; return box.closest('.body') ? S.materia : box.classList.contains('listad') ? S.lista : box.classList.contains('tall') ? S.lateral : box.hasAttribute('data-lazy-ad') ? S.video : S.geral; }
  function poeAd(box){
    var pt = L === 'pt', sl = slotDe(box); box.textContent = ''; box.innerHTML = '<span class="adl">' + (pt ? 'Publicidade' : 'Advertisement') + '</span>';
    var ins = document.createElement('ins'); ins.className = 'adsbygoogle'; ins.style.display = 'block'; ins.style.width = '100%'; ins.setAttribute('data-ad-client', window.ADSENSE_CLIENT); ins.setAttribute('data-ad-slot', sl);
    if(box.closest('.body')){ ins.setAttribute('data-ad-format', 'fluid'); ins.setAttribute('data-ad-layout', 'in-article'); ins.style.textAlign = 'center'; } else { ins.setAttribute('data-ad-format', box.classList.contains('tall') ? 'vertical' : 'auto'); ins.setAttribute('data-full-width-responsive', 'true'); }
    box.appendChild(ins); try{ (window.adsbygoogle = window.adsbygoogle || []).push({}); }catch(e){}
  }
  function fillAd(box){
    if(!box || !window.ADSENSE_CLIENT || box.dataset.filled) return; box.dataset.filled = 1;
    if(!slotDe(box)){ box.classList.add('sem'); return; }   // sem bloco próprio, quem escolhe o lugar são os anúncios automáticos do Google
    box.classList.add('cheio'); if(ADO) ADO.observe(box); else poeAd(box);
  }
  function adCasa(){
    if(window.ADSENSE_CLIENT) return; var pt = L === 'pt', P = window.PDH || {}, R = P.root || '', hj = new Date().toISOString().slice(0, 10);
    var par = (window.PARCEIROS || []).filter(function(x){ return x && x.link && x.titulo && (!x.ate || x.ate >= hj) && (!x.idioma || x.idioma === L); }).map(function(x){ return {c: x.cor || '#ff8a2a', i: x.imagem, t: x.titulo, d: x.texto || '', b: x.botao || (pt ? 'Conhecer' : 'Check it out'), u: x.link, s: pt ? 'Publicidade' : 'Ad', r: 'sponsored noopener'}; });
    var A = [{c: '#ffd23f', i: R + 'assets/av/ab-colecionaveis.webp', t: pt ? 'Monte a sua coleção' : 'Build your collection', d: pt ? 'Bonecos, mangás e jogos de Dragon Ball escolhidos para fã.' : 'Dragon Ball figures, manga and games picked for fans.', b: pt ? 'Ver os colecionáveis' : 'See collectibles', u: R + P.shop, s: pt ? 'Do PRO Dragon Hub' : 'From PRO Dragon Hub'},
      {c: '#3fc4ff', i: R + 'assets/av/ab-ranking.webp', t: pt ? 'Sua marca na frente de quem ama anime' : 'Your brand in front of anime fans', d: pt ? 'Este espaço pode ser seu, no site e nos canais.' : 'This spot can be yours, on the site and on the channels.', b: pt ? 'Anunciar aqui' : 'Advertise here', u: R + P.ads, s: pt ? 'Espaço para parceiros' : 'Partner spot'}];
    var F = par.concat(A), k = 0, max = Math.max(2, Math.min(3, par.length)); if(par.length < 2 && !par.length && Math.floor(Date.now() / 864e5) % 2) F.reverse();
    document.querySelectorAll('.ad:not([data-lazy-ad])').forEach(function(box){
      if(k >= max || k >= F.length){ box.classList.add('sem'); return; } var x = F[k++], a = document.createElement('a'); a.className = box.className + ' casa'; a.href = x.u; a.style.setProperty('--c', x.c); if(/^https?:/.test(x.u)){ a.target = '_blank'; a.rel = x.r || 'noopener'; }
      a.innerHTML = (x.i ? '<img loading="lazy" alt="">' : '<span></span>') + '<span><b></b><span class="t"></span></span><span class="cta ghost"></span><small></small>'; if(x.i) a.querySelector('img').src = x.i; a.querySelector('b').textContent = x.t; a.querySelector('.t').textContent = x.d; a.querySelector('.cta').textContent = x.b; a.querySelector('small').textContent = x.s; box.replaceWith(a);
    });
    document.querySelectorAll('.ad[data-lazy-ad]').forEach(function(b){ b.classList.add('sem'); });
  }
  adCasa();

  // player com capa (só carrega o YouTube no clique)
  // player de vídeo com controles próprios embaixo do vídeo, assim a barra do YouTube nunca cobre a legenda
  var VT = L === 'pt' ? {vol:'Volume do vídeo', play:'Assistir', pause:'Pausar', cc:'Legendas', speed:'Velocidade', mute:'Tirar o som', unmute:'Ligar o som', fs:'Tela cheia', exitfs:'Sair da tela cheia', pos:'Posição do vídeo'}
                      : {vol:'Video volume', play:'Play', pause:'Pause', cc:'Captions', speed:'Speed', mute:'Mute', unmute:'Unmute', fs:'Full screen', exitfs:'Exit full screen', pos:'Video position'};
  var YTQ = [];
  function ytApi(cb){
    if(window.YT && window.YT.Player){ cb(); return; }
    YTQ.push(cb); if(ytApi.loading) return; ytApi.loading = 1;
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function(){ try{ if(prev) prev(); }catch(_){} YTQ.splice(0).forEach(function(f){ f(); }); };
    var sc2 = document.createElement('script'); sc2.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc2);
  }
  function ccPref(){ try{ return !!JSON.parse(localStorage.getItem('pdh-a11y') || '{}').cc; }catch(_){ return false; } }
  function ccSave(v){ try{ var o = JSON.parse(localStorage.getItem('pdh-a11y') || '{}'); o.cc = v; localStorage.setItem('pdh-a11y', JSON.stringify(o)); }catch(_){} if(typeof A === 'object' && A){ A.cc = v; } document.querySelectorAll('.a11y-sw[data-a11y=cc]').forEach(function(b){ b.setAttribute('aria-checked', v); }); }
  var ICO = {
    play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L19.5 12z" fill="currentColor"/></svg>',
    pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>',
    vol:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
    mute:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
    fs:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
  };
  function vfmt(s){ s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function destroyEmbed(box){
    if(!box) return;
    clearInterval(box._ytTick);
    if(box._yt){ try{ box._yt.destroy(); }catch(_){} box._yt = null; }
    var w = box.closest('.vwrap'), b = w && w.querySelector('.vbar'); if(b) b.remove();
    box._ytid = null;
  }
  function plainEmbed(box, id, start){
    var cc = ccPref();
    var src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&iv_load_policy=3&hl=' + L + (cc ? '&cc_load_policy=1&cc_lang_pref=' + L : '') + (start ? '&start=' + start : '');
    box.innerHTML = '<iframe src="' + src + '" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  }
  function embed(box, id, start){
    if(box._yt && box._ytid === id){ try{ box._yt.seekTo(start || 0, true); box._yt.playVideo(); return; }catch(_){} }
    document.dispatchEvent(new CustomEvent('pdh-play', {detail: id}));
    destroyEmbed(box);
    var wrap = box.closest('.vwrap');
    if(!wrap){ wrap = document.createElement('div'); wrap.className = 'vwrap'; box.parentNode.insertBefore(wrap, box); wrap.appendChild(box); }
    box.innerHTML = '<div class="ytslot"></div>'; box._ytid = id;
    var bar = document.createElement('div'); bar.className = 'vbar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Player');
    var cc = ccPref();
    bar.innerHTML = '<button type="button" class="vb-play" data-v="play" aria-label="' + VT.pause + '">' + ICO.pause + '</button>' +
      '<span class="vb-time"><b>0:00</b> / <span>0:00</span></span>' +
      '<input type="range" class="vb-seek" min="0" max="1000" step="1" value="0" aria-label="' + VT.pos + '">' +
      '<button type="button" class="vb-cc" data-v="cc" aria-pressed="' + cc + '" aria-label="' + VT.cc + '">CC</button>' +
      '<button type="button" class="vb-speed" data-v="speed" aria-label="' + VT.speed + '">1×</button>' +
      '<button type="button" class="vb-vol" data-v="mute" aria-label="' + VT.mute + '">' + ICO.vol + '</button>' +
      '<input type="range" class="vb-volr" min="0" max="100" step="5" value="100" aria-label="' + VT.vol + '">' +
      (document.fullscreenEnabled ? '<button type="button" class="vb-fs" data-v="fs" aria-label="' + VT.fs + '">' + ICO.fs + '</button>' : '');
    wrap.appendChild(bar);
    var ok = false, fb = setTimeout(function(){ if(!ok && box._ytid === id){ bar.remove(); plainEmbed(box, id, start); } }, 9000);
    ytApi(function(){
      if(box._ytid !== id) return;
      var P = new YT.Player(box.querySelector('.ytslot'), {videoId:id, host:'https://www.youtube-nocookie.com', width:'100%', height:'100%',
        playerVars:{autoplay:1, controls:0, rel:0, iv_load_policy:3, playsinline:1, fs:0, disablekb:1, hl:L, cc_lang_pref:L, cc_load_policy:cc ? 1 : 0, start:start || 0},
        events:{
          onReady:function(){ ok = true; clearTimeout(fb); try{ P.playVideo(); }catch(_){} sync(); },
          onStateChange:function(){ sync(); }
        }});
      box._yt = P;
      var seek = bar.querySelector('.vb-seek'), dragging = false;
      function sync(){
        try{
          var d = P.getDuration() || 0, t = P.getCurrentTime() || 0, st = P.getPlayerState(), on = st === 1 || st === 3;
          bar.querySelector('.vb-time b').textContent = vfmt(t); bar.querySelector('.vb-time span').textContent = vfmt(d);
          if(!dragging && d) seek.value = Math.round(t / d * 1000);
          seek.style.setProperty('--p', (d ? t / d * 100 : 0) + '%');
          seek.setAttribute('aria-valuetext', vfmt(t) + ' / ' + vfmt(d));
          var pb = bar.querySelector('.vb-play'); pb.innerHTML = on ? ICO.pause : ICO.play; pb.setAttribute('aria-label', on ? VT.pause : VT.play);
          var mb = bar.querySelector('.vb-vol'), mu = P.isMuted(); mb.innerHTML = mu ? ICO.mute : ICO.vol; mb.setAttribute('aria-label', mu ? VT.unmute : VT.mute);
        }catch(_){}
      }
      box._ytTick = setInterval(sync, 250);
      var volr = bar.querySelector('.vb-volr');
      volr.addEventListener('input', function(){ try{ var v = +volr.value; P.setVolume(v); if(v > 0 && P.isMuted()) P.unMute(); if(v === 0) P.mute(); volr.style.setProperty('--p', v + '%'); }catch(_){} setTimeout(sync, 60); });
      volr.style.setProperty('--p', '100%');
      seek.addEventListener('input', function(){ dragging = true; try{ var d = P.getDuration(); bar.querySelector('.vb-time b').textContent = vfmt(seek.value / 1000 * d); seek.style.setProperty('--p', seek.value / 10 + '%'); }catch(_){} });
      seek.addEventListener('change', function(){ try{ P.seekTo(seek.value / 1000 * P.getDuration(), true); }catch(_){} dragging = false; });
      bar.addEventListener('click', function(e){
        var b = e.target.closest('[data-v]'); if(!b) return; var k = b.dataset.v;
        try{
          if(k === 'play'){ var st = P.getPlayerState(); if(st === 1 || st === 3) P.pauseVideo(); else P.playVideo(); }
          if(k === 'mute'){ if(P.isMuted()) P.unMute(); else P.mute(); }
          if(k === 'speed'){ var rs = [1, 1.25, 1.5, 2, 0.75], cur2 = P.getPlaybackRate(), nx = rs[(rs.indexOf(cur2) + 1) % rs.length]; P.setPlaybackRate(nx); b.textContent = String(nx).replace('.', L === 'pt' ? ',' : '.') + '×'; }
          if(k === 'cc'){ var on2 = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on2); ccSave(on2); if(on2){ P.loadModule('captions'); try{ P.setOption('captions', 'track', {languageCode:L}); }catch(_){} } else P.unloadModule('captions'); }
          if(k === 'fs'){ if(document.fullscreenElement) document.exitFullscreen(); else wrap.requestFullscreen(); }
        }catch(_){}
        setTimeout(sync, 60);
      });
      document.addEventListener('fullscreenchange', function(){ var f = bar.querySelector('.vb-fs'); if(f) f.setAttribute('aria-label', document.fullscreenElement === wrap ? VT.exitfs : VT.fs); });
    });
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
  var ROOT = null;
  (function(){ var sc = document.querySelector('script[src*="assets/site.js"]'); if(sc) ROOT = sc.getAttribute('src').replace(/assets\/site\.js.*$/, ''); })();
  var dlg = document.getElementById('videoModal');
  function openVideo(v){
    if(!dlg) return;
    dlg.querySelector('h3').textContent = v.t;
    dlg.classList.toggle('vertical', v.f === 'short');
    dlg.querySelector('.fanflag').hidden = v.k !== 'historia_de_fa';
    dlg.querySelector('.dfoot a.ghost').href = 'https://www.youtube.com/watch?v=' + v.id;
    var rd = dlg.querySelector('.dread');
    if(v.m && ROOT !== null && location.href.split('#')[0].indexOf(v.m) < 0){ rd.href = ROOT + v.m; rd.textContent = v.ml; rd.hidden = false; } else rd.hidden = true;
    embed(dlg.querySelector('.player'), v.id, 0);
    if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
    fillAd(dlg.querySelector('[data-lazy-ad]'));
    try{ document.dispatchEvent(new CustomEvent('pdh:video', {detail:{id:v.id, box:dlg.querySelector('.dfoot')}})); }catch(_){}
  }
  if(dlg){
    dlg.querySelector('.close').addEventListener('click', function(){ dlg.close(); });
    dlg.addEventListener('close', function(){ var pl = dlg.querySelector('.player'); if(document.fullscreenElement) try{ document.exitFullscreen(); }catch(_){} destroyEmbed(pl); pl.innerHTML = ''; });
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
      if(v.f === 'short') return '<button type="button" class="short" data-video="' + data + '"><span class="sthumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + v.id + '/oardefault.jpg" data-cai="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt=""><span class="play">▶</span></span><span class="stitle">' + esc(v.t) + '</span></button>';
      return '<article class="post"><div class="thumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" srcset="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg 480w, https://i.ytimg.com/vi/' + v.id + '/maxresdefault.jpg 1280w" sizes="(max-width:840px) 92vw, 300px" data-mq alt=""><span class="play">▶</span></div>' +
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
    var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('a11y-motion');
    document.querySelectorAll('.sectiontitle').forEach(function(t){ if(!quieto && t.getBoundingClientRect().top > innerHeight) t.classList.add('esp'); io.observe(t); });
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
    function foto(k){ var i = slides[(k + slides.length) % slides.length].querySelector('img[data-src]'); if(i){ i.src = i.dataset.src; i.removeAttribute('data-src'); } }
    function show(n){
      foto(n);
      var foi = slides[si]; si = (n + slides.length) % slides.length; slides.forEach(function(x){ x.classList.remove('saindo'); });
      if(sl.dataset.ja && foi !== slides[si]){ foi.classList.add('saindo'); clearTimeout(tm); tm = setTimeout(function(){ foi.classList.remove('saindo'); }, 900); }
      if(sl.dataset.ja) sl.classList.add('girou'); sl.dataset.ja = 1;
      slides.forEach(function(x, k){ x.classList.toggle('on', k === si); });
      dots.forEach(function(x, k){ x.classList.toggle('on', k === si); });
      if(document.readyState === 'complete') foto(si + 1); else window.addEventListener('load', function(){ foto(si + 1); }, {once: true});
      bar.classList.remove('run'); void bar.offsetWidth; if(!RM) bar.classList.add('run');
      
    }
    dots.forEach(function(d){ d.addEventListener('click', function(){ show(+d.dataset.go); }); });
    sl.querySelectorAll('[data-step]').forEach(function(b){ b.addEventListener('click', function(){ show(si + (+b.dataset.step)); }); });
    sl.addEventListener('keydown', function(e){ if(e.key === 'ArrowLeft') show(si - 1); if(e.key === 'ArrowRight') show(si + 1); });
    var sx = null;
    sl.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive:true});
    sl.addEventListener('touchend', function(e){ if(sx === null) return; var dx = e.changedTouches[0].clientX - sx; if(Math.abs(dx) > 45) show(si + (dx < 0 ? 1 : -1)); sx = null; }, {passive:true});
    bar.addEventListener('animationend', function(){ show(si + 1); });
    sl.addEventListener('mouseenter', function(){ sl.classList.add('espera'); });
    sl.addEventListener('mouseleave', function(){ sl.classList.remove('espera'); });
    show(0);
  }

  // afiliados e vitrine
  // links de comissão por jogo (assets/config.js). Mercado Livre entra como físico, Nuuvem como digital de PC
  (function(){
    var ol = document.querySelector('.pl-l[data-pl]'), M = (window.LINKS_COMISSAO || {})[L] || {}, pt = L === 'pt'; if(!ol) return;
    Object.keys(M).forEach(function(k){
      var u = (M[k] || {})[ol.dataset.pl], li = document.getElementById(k), h = li && li.querySelector('.pl-b'), a; if(!u || !li || !/^https:\/\//.test(u)) return;
      if(!h){ h = document.createElement('div'); h.className = 'pl-b'; li.querySelector('.pl-c').appendChild(h); }
      a = document.createElement('a'); a.className = 'cta fis'; a.href = u; a.target = '_blank'; a.rel = 'sponsored nofollow noopener';
      a.textContent = /mercadoli[vb]re|meli\.la/.test(u) ? (pt ? 'Físico no Mercado Livre' : 'Physical on Mercado Livre') : /nuuvem|linksynergy/.test(u) ? (pt ? 'Comprar na Nuuvem' : 'Buy on Nuuvem') : /humble/.test(u) ? (pt ? 'Comprar na Humble' : 'Buy on Humble') : /greenmangaming/.test(u) ? (pt ? 'Comprar na Green Man Gaming' : 'Buy on Green Man Gaming') : /fanatical/.test(u) ? (pt ? 'Comprar na Fanatical' : 'Buy on Fanatical') : /xbox|microsoft/.test(u) ? (pt ? 'Comprar no Xbox' : 'Buy on Xbox') : (pt ? 'Comprar com parceiro' : 'Buy from a partner');
      h.insertBefore(a, h.querySelector('.fis')); 
    });
  })();
  if((/^pt/.test(document.documentElement.lang) ? window.AMAZON_TAG : window.AMAZON_TAG_EN)) document.querySelectorAll('a.aff').forEach(function(a){ a.href += (a.href.indexOf('?') > 0 ? '&' : '?') + 'tag=' + encodeURIComponent((/^pt/.test(document.documentElement.lang) ? window.AMAZON_TAG : window.AMAZON_TAG_EN)); });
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
    var ballSvg = document.querySelector('.sectiontitle .balls svg, .balls svg');
    function item(it){
      if(it.y === 'v'){
        var d = esc4(JSON.stringify({id:it.id, t:it.n || it.t, s:it.s, k:it.k, c:it.c, f:it.f}));
        return '<button type="button" class="hit vid' + (it.f === 'short' ? ' isshort' : '') + '" data-video="' + d + '"><img loading="lazy" src="https://i.ytimg.com/vi/' + it.id + '/mqdefault.jpg" alt=""><span><b>' + e3(it.n || it.t) + '</b><small>' + (it.f === 'short' ? 'Short' : e3(it.s)) + '</small></span></button>';
      }
      var pic = it.i ? '<img loading="lazy" src="' + (/^dbs_/.test(it.i) ? ((window.PDH || {}).root || '') + 'assets/pers/' + it.i.slice(4).replace(/_+$/, '') + '-s.webp' : 'https://i.ytimg.com/vi/' + it.i + '/mqdefault.jpg') + '" alt="">' : ((it.y === 'w' || it.y === 's') && ballSvg ? '<span class="hb">' + ballSvg.outerHTML + '</span>' : '<span class="hb"></span>');
      return '<a class="hit" href="' + e3(it.u) + '">' + pic + '<span><b>' + e3(it.n) + '</b>' + (it.d ? '<small>' + e3(it.d) + '</small>' : '') + '</span></a>';
    }
    function esc4(x){ return x.replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    // filtros por tipo, pessoas e conversas: o que é do site aparece na hora, o que é da comunidade chega logo depois
    var PTB = L === 'pt', FIL = 'tudo', G = {}, ped = 0, tqb = 0, bar = document.getElementById('searchFil'), CB = function(){ return window.PDHC; }, NOME = Object.assign({p: PTB ? 'Pessoas' : 'People', t: PTB ? 'Comunidade' : 'Community'}, LB), AMG = null;
    function perto(a, b){ if(Math.abs(a.length - b.length) > 1) return false; var i = 0, j = 0, e = 0; while(i < a.length && j < b.length){ if(a[i] === b[j]){ i++; j++; continue; } if(++e > 1) return false; if(a[i + 1] === b[j] && a[i] === b[j + 1]){ i += 2; j += 2; } else if(a.length > b.length) i++; else if(b.length > a.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; }
    function pessoa(x){
      var C = CB(), eu = C.prof(), S = AMG || {}, b = !eu || x.id === eu.id ? '' : S[x.id] === 'a' ? '<span class="am-ja">' + (PTB ? 'Seu amigo' : 'Your friend') + '</span>' : S[x.id] === 'e' ? '<span class="am-ja">' + (PTB ? 'Pedido enviado' : 'Request sent') + '</span>' : '<button type="button" class="cta" data-amigo="' + x.id + '" data-nm="' + e3(x.apelido) + '">' + (PTB ? 'Adicionar' : 'Add friend') + '</button>';
      return '<div class="hit hit-p">' + C.avatar(x, 'sm') + '<span><b><a href="' + C.perfil(x.id) + '">' + e3(x.apelido) + '</a></b><small>' + C.num(x.pontos || 0) + (PTB ? ' pontos' : ' points') + '</small></span>' + b + '</div>'; }
    function conversa(x){ var R = (window.PDH || {}).root || '', com = /^comunidade\//.test(x.pagina), u = com ? R + window.PDH.community + '#p=' + x.id : R + String(x.pagina).replace(/\.html$/, '') + '.html'; return '<a class="hit hit-t" href="' + e3(u) + '"><span><b>' + e3(x.titulo || (PTB ? 'Comentário' : 'Comment')) + '</b><small>' + (x.spoiler ? (PTB ? 'Tem spoiler. Abra para ler.' : 'Contains a spoiler. Open to read.') : e3(String(x.texto || '').slice(0, 150))) + '</small></span></a>'; }
    function pinta(){
      var T0 = qi.value.trim(), ord = ['s','c','p','a','w','t','v'], tot = 0; if(!T0){ // sem nada digitado: tudo o que existe no site
        var S = window.SEARCH.filter(function(it){ return it.y === 's'; }); if(bar) bar.hidden = true; sc2.textContent = ''; sr.innerHTML = '<section class="hitgroup"><h2>' + (PTB ? 'Tudo o que tem no site' : 'Everything on the site') + '</h2><div class="hits hits-s">' + S.map(function(it){ return '<a class="hit hit-t" href="' + e3(it.u) + '"><span><b>' + e3(it.n) + '</b>' + (it.d ? '<small>' + e3(it.d) + '</small>' : '') + '</span></a>'; }).join('') + '</div></section>'; return; }
      var nq = norm(T0).replace(/^@/, ''), melhor = function(y){ return y === 'p' ? (norm(G.p[0].apelido).indexOf(nq) === 0 ? 0 : .5) : y === 't' ? 1 : Math.min.apply(null, G[y].map(function(x){ return x._s; })); }; ord = ord.filter(function(y){ return (G[y] || []).length; }); ord = ord.map(function(y, i){ return [melhor(y), i, y]; }).sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; }).map(function(x){ return x[2]; }); ord.forEach(function(y){ tot += G[y].length; }); if(FIL !== 'tudo' && ord.indexOf(FIL) < 0) FIL = 'tudo';
      if(bar){ bar.hidden = !tot; bar.innerHTML = [['tudo', PTB ? 'Tudo' : 'All', tot]].concat(ord.map(function(y){ return [y, NOME[y], G[y].length]; })).map(function(b){ return '<button type="button" class="fchip" data-f="' + b[0] + '" aria-pressed="' + (FIL === b[0]) + '">' + e3(b[1]) + ' <small>' + b[2] + '</small></button>'; }).join(''); }
      sr.innerHTML = ord.filter(function(y){ return FIL === 'tudo' || FIL === y; }).map(function(y){ var g = G[y], m = FIL === y ? 90 : y === 'v' ? 12 : 6; return '<section class="hitgroup"><h2>' + e3(NOME[y]) + ' <small>' + g.length + '</small></h2><div class="hits">' + g.slice(0, m).map(y === 'p' ? pessoa : y === 't' ? conversa : item).join('') + '</div>' + (g.length > m && FIL !== y ? '<p class="crow"><button type="button" class="cta ghost" data-f="' + y + '">' + (PTB ? 'Ver todos os ' : 'See all ') + g.length + '</button></p>' : '') + '</section>'; }).join('') || (G.espera ? '<p class="count">' + (PTB ? 'Procurando...' : 'Searching...') + '</p>' : '<p class="count">' + (PTB ? 'Nada encontrado. Tente só um pedaço do nome.' : 'Nothing found. Try just part of the name.') + '</p>');
      sc2.textContent = tot ? (PTB ? tot + (tot === 1 ? ' resultado' : ' resultados') : tot + (tot === 1 ? ' result' : ' results')) : ''; }
    function run(){
      var cru = qi.value.trim(), q = norm(cru).replace(/^@/, '').trim(), terms = q.split(/\s+/).filter(Boolean), eu = ++ped; clearTimeout(tqb);
      try{ history.replaceState(null, '', q ? '?q=' + encodeURIComponent(cru) : location.pathname); }catch(e){}
      G = {}; if(!terms.length){ pinta(); return; }
      var hits = window.SEARCH.filter(function(it){ return terms.every(function(t){ return it._h.indexOf(t) >= 0; }); });
      if(!hits.length && q.length > 3) hits = window.SEARCH.filter(function(it){ var W = it._w || (it._w = it._n.split(/[^a-z0-9]+/)); return terms.every(function(t){ return it._h.indexOf(t) >= 0 || t.length > 3 && W.some(function(w){ return w.length > 2 && perto(t, w); }); }); });   // erro de digitação de uma letra
      hits.forEach(function(it){ it._s = it._n.indexOf(q) === 0 ? 0 : it._n.indexOf(q) >= 0 ? 0.5 : 1; (G[it.y] = G[it.y] || []).push(it); }); Object.keys(G).forEach(function(y){ G[y].sort(function(a, b){ return a._s - b._s; }); }); G.espera = q.length > 1; pinta();
      if(q.length > 1) tqb = setTimeout(function(){ var C = CB(); if(!C || !C.gente) return; C.onReady(function(){ var sb = C.sb(); if(eu !== ped) return; if(!sb){ G.espera = false; return pinta(); }
        if(C.prof() && !AMG && window.PDHArena) { AMG = {}; window.PDHArena.d.rpc('meus_amigos').then(function(r){ (r.amigos || []).forEach(function(x){ AMG[x.quem.id] = 'a'; }); (r.enviados || []).forEach(function(x){ AMG[x.quem.id] = 'e'; }); if((G.p || []).length) pinta(); }, function(){}); }
        var pat = '%' + cru.replace(/[%_\\*(),."']/g, '').replace(/\s+/g, '%') + '%', posts = function(k){ return sb.from('posts').select('id,titulo,texto,pagina,spoiler,criado_em').ilike(k, pat).order('criado_em', {ascending: false}).limit(30).then(function(r){ return r.data || []; }, function(){ return []; }); };
        Promise.all([C.gente(cru, 40), posts('titulo'), posts('texto')]).then(function(R){ if(eu !== ped) return; var M = {}; G.p = R[0]; G.t = R[1].concat(R[2]).filter(function(x){ return M[x.id] || !x.texto ? 0 : M[x.id] = 1; }); G.espera = false; pinta(); }); }); }, 260); }
    qi.addEventListener('input', run);
    document.addEventListener('click', function(e){ var b = e.target.closest('#searchFil [data-f],#searchResults [data-f]'); if(b){ FIL = b.dataset.f; pinta(); var f = bar && bar.querySelector('[data-f="' + FIL + '"]'); if(f) f.focus({preventScroll: true}); if(!bar.contains(b)) bar.scrollIntoView({block: 'center'}); return; }
      b = e.target.closest('[data-amigo]'); if(!b) return; b.disabled = true; var D = window.PDHArena.d; D.rpc('amizade_pedir', {u: b.dataset.amigo}).then(function(r){ (AMG = AMG || {})[b.dataset.amigo] = r === 'amigos' ? 'a' : 'e'; D.aviso(r === 'amigos' ? (PTB ? 'Vocês agora são amigos!' : 'You are friends now!') : (PTB ? 'Pedido enviado para ' : 'Request sent to ') + e3(b.dataset.nm) + '.'); pinta(); }, function(){ b.disabled = false; D.aviso(PTB ? 'Não deu agora. Tente de novo.' : 'That did not work. Try again.', true); }); });
    var q0 = new URLSearchParams(location.search).get('q'); if(q0){ qi.value = q0; } run(); qi.focus();
  }

  // desenho em canvas (tier list e quizzes)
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
  function wrapText(ctx, txt, maxW){ var words = String(txt).split(' '), lines = [], cur = ''; words.forEach(function(w){ var t = cur ? cur + ' ' + w : w; if(ctx.measureText(t).width > maxW && cur){ lines.push(cur); cur = w; } else cur = t; }); if(cur) lines.push(cur); return lines; }
  function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cardBase(W, H){
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var ctx = cv.getContext('2d');
    var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1c2c6b'); bg.addColorStop(.4, '#0f1a44'); bg.addColorStop(1, '#070c22'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var glow = ctx.createRadialGradient(W / 2, H * .42, 10, W / 2, H * .42, W * .62); glow.addColorStop(0, 'rgba(255,184,28,.40)'); glow.addColorStop(.5, 'rgba(255,107,0,.10)'); glow.addColorStop(1, 'rgba(255,107,0,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .07; ctx.strokeStyle = '#ffd76a'; for(var k = 0; k < 46; k++){ var an = k / 46 * Math.PI * 2; ctx.lineWidth = k % 3 ? 2 : 5; ctx.beginPath(); ctx.moveTo(W / 2, H * .42); ctx.lineTo(W / 2 + Math.cos(an) * 2000, H * .42 + Math.sin(an) * 2000); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; for(var k2 = 0; k2 < 80; k2++){ ctx.fillRect((k2 * 157) % W, (k2 * 97) % H, k2 % 5 ? 1.5 : 2.5, k2 % 5 ? 1.5 : 2.5); }
    ctx.lineWidth = 6; ctx.strokeStyle = '#030717'; rr(ctx, 10, 10, W - 20, H - 20, 26); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,184,28,.65)'; rr(ctx, 18, 18, W - 36, H - 36, 22); ctx.stroke();
    return {cv:cv, ctx:ctx};
  }
  async function cardHead(ctx, W, kicker){
    var logo = await loadImg(ROOT + 'assets/logo.png', false);
    if(logo){ var lw = 300, lh = lw * logo.height / logo.width; ctx.drawImage(logo, (W - lw) / 2, 34, lw, lh); }
    ctx.textAlign = 'center'; ctx.font = '700 30px Archivo, Arial, sans-serif'; ctx.fillStyle = '#c3cee5'; ctx.fillText(kicker, W / 2, 200);
  }
  function cardFoot(ctx, W, H, cta){
    var fy = H - 170;
    for(var b2 = 1; b2 <= 7; b2++) dball(ctx, W / 2 + (b2 - 4) * 50, fy + 20, 19, b2);
    ctx.textAlign = 'center'; ctx.font = '700 26px Archivo, Arial, sans-serif'; ctx.fillStyle = '#c3cee5'; ctx.fillText(cta, W / 2, fy + 84);
    ctx.font = '42px Bangers, Impact, sans-serif'; outlined(ctx, siteUrl().toUpperCase(), W / 2, fy + 130, '#ffb81c', '#030717', 7);
  }
  function toBlob(cv){ return new Promise(function(ok){ cv.toBlob(function(b){ ok(b); }, 'image/png'); }); }
  function saveBlob(b, name){ var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
  function canShareFiles(){ try{ return !!(navigator.canShare && navigator.canShare({files:[new File([''], 'x.png', {type:'image/png'})]})); }catch(_){ return false; } }

  // quiz
  var qb = document.getElementById('quiz');
  if(qb && window.QUIZ){
    var Q = window.QUIZ, X = window.QTXT, kind = qb.dataset.kind, rr2 = qb.dataset.r;
    var esc5 = function(x){ return String(x).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
    var base = location.href.split('?')[0].split('#')[0];
    function share(text, url){
      return '<div class="share qshare"><a href="https://wa.me/?text=' + encodeURIComponent(text + ' ' + url) + '" target="_blank" rel="noopener">WhatsApp</a><a href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">X</a><button type="button" data-qcopy="' + esc5(url) + '">' + (L === 'pt' ? 'Copiar link' : 'Copy link') + '</button></div>';
    }
    function imgBtns(){
      return '<div class="qimg"><button type="button" class="cta" data-qsave>' + X.saveimg + '</button>' + (canShareFiles() ? '<button type="button" class="cta ghost" data-qshareimg>' + X.shareimg + '</button>' : '') + '<p class="count">' + X.imghint + '</p></div>';
    }
    var makeImg = null, imgName = 'pro-dragon-hub.png', shareText = '';
    qb.addEventListener('click', async function(e){
      var b = e.target.closest('[data-qcopy]'); if(b){ try{ navigator.clipboard.writeText(b.dataset.qcopy); b.textContent = T.copied; }catch(_){} return; }
      var sv = e.target.closest('[data-qsave],[data-qshareimg]'); if(!sv || !makeImg) return;
      var old = sv.textContent; sv.textContent = X.making; sv.disabled = true;
      try{
        var blob = await makeImg();
        if(sv.hasAttribute('data-qsave')) saveBlob(blob, imgName);
        else await navigator.share({files:[new File([blob], imgName, {type:'image/png'})], title:'PRO Dragon Hub', text: shareText + ' ' + base});
      }catch(_){}
      sv.textContent = old; sv.disabled = false;
    });
    function progress(i, n){ return '<div class="qprog"><span style="width:' + Math.round(i / n * 100) + '%"></span></div><p class="qcount">' + (i + 1) + ' ' + X.of + ' ' + n + '</p>'; }
    // não repetir perguntas: guarda as últimas vistas neste aparelho e sorteia primeiro as que faltam
    function drawQs(pool, n, key){
      var seen = []; try{ seen = JSON.parse(localStorage.getItem(key) || '[]'); }catch(_){}
      var fresh = shuffle(pool.filter(function(q){ return seen.indexOf(q.id) < 0; })), old = shuffle(pool.filter(function(q){ return seen.indexOf(q.id) >= 0; }));
      var pick = fresh.concat(old).slice(0, n);
      seen = seen.concat(pick.map(function(q){ return q.id; })); if(seen.length > pool.length - n) seen = seen.slice(-(pool.length - n));
      try{ localStorage.setItem(key, JSON.stringify(seen)); }catch(_){}
      return pick;
    }
    async function fonts(){ try{ await document.fonts.load('60px Bangers'); await document.fonts.load('700 20px Archivo'); }catch(_){} }
    if(kind === 'pers'){
      var P = Q.pers, pts = {}, max = {}, QS = [];
      function newRoundP(){
        QS = drawQs(P.qs, 8, 'pdh-qp-' + L).map(function(q){ return {q:q.q, o:shuffle(q.o)}; });
        pts = {}; max = {};
        QS.forEach(function(q){ var seen = {}; q.o.forEach(function(o){ o.c.forEach(function(c){ if(!seen[c]){ max[c] = (max[c] || 0) + 1; seen[c] = 1; } }); }); });
      }
      function result(k){
        var R = P.res[k]; var url = base + '?r=' + k;
        shareText = (L === 'pt' ? 'Deu ' : 'I got ') + R.n + (L === 'pt' ? ' no quiz do PRO Dragon Hub! E você?' : ' on the PRO Dragon Hub quiz! What about you?');
        imgName = (L === 'pt' ? 'meu-guerreiro-' : 'my-fighter-') + k + '.png';
        makeImg = async function(){
          await fonts();
          var W = 1080, H = 1350, c = cardBase(W, H), ctx = c.ctx;
          await cardHead(ctx, W, X.kpers);
          var img = await loadImg(R.big, true) || await loadImg(R.img, true);
          var px = 140, py = 236, pw = W - 280, ph = 560;
          ctx.save(); ctx.shadowColor = 'rgba(255,184,28,.55)'; ctx.shadowBlur = 40; ctx.fillStyle = '#0b1331'; rr(ctx, px, py, pw, ph, 24); ctx.fill(); ctx.restore();
          ctx.save(); rr(ctx, px, py, pw, ph, 24); ctx.clip();
          if(img) cover(ctx, img, px, py, pw, ph, R.pos); else { ctx.fillStyle = '#26345f'; ctx.fillRect(px, py, pw, ph); }
          var sh = ctx.createLinearGradient(0, py + ph - 200, 0, py + ph); sh.addColorStop(0, 'rgba(3,7,23,0)'); sh.addColorStop(1, 'rgba(3,7,23,.95)'); ctx.fillStyle = sh; ctx.fillRect(px, py + ph - 200, pw, 200);
          ctx.restore();
          ctx.lineWidth = 5; ctx.strokeStyle = '#ffb81c'; rr(ctx, px, py, pw, ph, 24); ctx.stroke();
          ctx.textAlign = 'center'; ctx.font = '700 30px Archivo, Arial, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(X.you, W / 2, py + ph - 96);
          ctx.font = '120px Bangers, Impact, sans-serif';
          var tg = ctx.createLinearGradient(0, py + ph - 80, 0, py + ph + 30); tg.addColorStop(0, '#fff6c9'); tg.addColorStop(.5, '#ffd24a'); tg.addColorStop(1, '#ff8a00');
          outlined(ctx, R.n.toUpperCase(), W / 2, py + ph + 34, tg, '#030717', 12);
          ctx.font = '400 32px Archivo, Arial, sans-serif'; ctx.fillStyle = '#e3e9f7';
          var lines = wrapText(ctx, R.d, W - 200).slice(0, 5);
          lines.forEach(function(t, i){ ctx.fillText(t, W / 2, py + ph + 110 + i * 44); });
          cardFoot(ctx, W, H, X.ctapers);
          return toBlob(c.cv);
        };
        qb.innerHTML = '<div class="qresult"><img src="' + R.img + '" alt="" style="object-position:' + R.pos + '"><div><p class="qkicker">' + X.you + '</p><h2>' + esc5(R.n) + '</h2><p>' + esc5(R.d) + '</p><p><a class="cta ghost" href="' + rr2 + R.u + '">' + X.seeprof + '</a> <button type="button" class="cta" data-again>' + X.again + '</button></p>' + imgBtns() + share(shareText, url) + '</div></div>';
        qb.querySelector('[data-again]').addEventListener('click', function(){ newRoundP(); ask(0); history.replaceState(null, '', base); });
        qb.scrollIntoView({behavior:'smooth', block:'start'});
      }
      function ask(i){
        if(i >= QS.length){
          var best = null, bv = -1;
          shuffle(Object.keys(P.res)).forEach(function(k){ var v = (pts[k] || 0) / (max[k] || 1); if(max[k] && v > bv){ bv = v; best = k; } });
          history.replaceState(null, '', base + '?r=' + best); return result(best);
        }
        var q = QS[i];
        qb.innerHTML = progress(i, QS.length) + '<h2 class="qq">' + esc5(q.q) + '</h2><div class="qopts">' + q.o.map(function(o, k){ return '<button type="button" data-k="' + k + '">' + esc5(o.t) + '</button>'; }).join('') + '</div>';
        qb.querySelectorAll('[data-k]').forEach(function(b){ b.addEventListener('click', function(){ q.o[+b.dataset.k].c.forEach(function(c){ pts[c] = (pts[c] || 0) + 1; }); ask(i + 1); }); });
      }
      newRoundP();
      var pre = new URLSearchParams(location.search).get('r');
      if(pre && P.res[pre]) result(pre); else ask(0);
    } else {
      var TV = [], ok = 0;
      function newRoundT(){
        TV = drawQs(Q.triv, 10, 'pdh-qt-' + L).map(function(q){ var idx = shuffle([0, 1, 2, 3]); return {q:q.q, o:idx.map(function(k){ return q.o[k]; }), a:idx.indexOf(q.a), x:q.x}; });
        ok = 0;
      }
      function end(){
        var lvi = ok >= 10 ? 3 : ok >= 7 ? 2 : ok >= 4 ? 1 : 0, lv = X.lvl[lvi];
        shareText = (L === 'pt' ? 'Acertei ' : 'I got ') + ok + '/' + TV.length + (L === 'pt' ? ' no teste de Dragon Ball do PRO Dragon Hub. Duvido você bater!' : ' on the PRO Dragon Hub Dragon Ball quiz. Bet you can\'t beat it!');
        imgName = (L === 'pt' ? 'teste-dragon-ball-' : 'dragon-ball-quiz-') + ok + '-de-10.png';
        var score = ok, total = TV.length;
        makeImg = async function(){
          await fonts();
          var W = 1080, H = 1350, c = cardBase(W, H), ctx = c.ctx;
          await cardHead(ctx, W, X.ktriv);
          // esfera gigante com a nota
          var cx = W / 2, cy = 520, R0 = 230;
          ctx.save(); ctx.shadowColor = 'rgba(255,184,28,.7)'; ctx.shadowBlur = 70; dball(ctx, cx, cy, R0, Math.max(1, Math.min(7, Math.round(score / total * 7)))); ctx.restore();
          ctx.fillStyle = 'rgba(255,243,176,.97)'; ctx.beginPath(); ctx.arc(cx, cy + 6, R0 * .66, 0, Math.PI * 2); ctx.fill();
          ctx.textAlign = 'center'; ctx.font = '210px Bangers, Impact, sans-serif'; outlined(ctx, String(score), cx - 34, cy + 70, '#7a2a00', '#fff3b0', 6);
          ctx.font = '84px Bangers, Impact, sans-serif'; outlined(ctx, '/' + total, cx + 98, cy + 70, '#7a2a00', '#fff3b0', 5);
          ctx.font = '86px Bangers, Impact, sans-serif';
          var tg = ctx.createLinearGradient(0, 810, 0, 880); tg.addColorStop(0, '#fff6c9'); tg.addColorStop(.5, '#ffd24a'); tg.addColorStop(1, '#ff8a00');
          outlined(ctx, X.lvlname[lvi].toUpperCase(), W / 2, 880, tg, '#030717', 10);
          ctx.font = '400 32px Archivo, Arial, sans-serif'; ctx.fillStyle = '#e3e9f7';
          wrapText(ctx, (L === 'pt' ? 'Acertei ' : 'I got ') + score + ' ' + X.of + ' ' + total + '. ' + lv, W - 200).slice(0, 4).forEach(function(t, i){ ctx.fillText(t, W / 2, 950 + i * 44); });
          cardFoot(ctx, W, H, X.ctatriv);
          return toBlob(c.cv);
        };
        qb.innerHTML = '<div class="qresult score"><span class="qball">' + ok + '<small>/' + TV.length + '</small></span><div><p class="qkicker">' + X.score + '</p><h2>' + ok + ' ' + X.of + ' ' + TV.length + '</h2><p>' + esc5(lv) + '</p><p><button type="button" class="cta" data-again>' + X.again + '</button></p>' + imgBtns() + share(shareText, base) + '</div></div>';
        qb.querySelector('[data-again]').addEventListener('click', function(){ newRoundT(); ask(0); });
        try{ document.dispatchEvent(new CustomEvent('pdh:quiz', {detail:{ok:score, total:total}})); }catch(_){}
        try{ var bst = +localStorage.getItem('pdh-quiz-best') || 0; if(score > bst) localStorage.setItem('pdh-quiz-best', score); }catch(_){}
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
      newRoundT(); ask(0);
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

  // acessibilidade: preferências, narração com player e Libras
  var A = {}; try{ A = JSON.parse(localStorage.getItem('pdh-a11y') || '{}'); }catch(_){ A = {}; }
  var HTML = document.documentElement;
  var SIZES = ['100%', '112%', '125%', '140%'];
  function applyA11y(){
    HTML.classList.remove('a11y-f1', 'a11y-f2', 'a11y-f3');
    if(A.font) HTML.classList.add('a11y-f' + A.font);
    HTML.classList.toggle('a11y-hc', !!A.contrast); HTML.classList.toggle('a11y-sp', !!A.spacing); HTML.classList.toggle('a11y-nm', !!A.motion);
    HTML.classList.toggle('a11y-ff', !!A.easy); HTML.classList.toggle('a11y-ul', !!A.links);
    var map = {contrast:'contrast', spacing:'spacing', motion:'motion', font:'easy', links:'links', cc:'cc'};
    document.querySelectorAll('.a11y-sw').forEach(function(b){ b.setAttribute('aria-checked', !!A[map[b.dataset.a11y]]); });
    document.querySelectorAll('[data-a11y-size]').forEach(function(o){ o.textContent = SIZES[A.font || 0]; });
    try{ localStorage.setItem('pdh-a11y', JSON.stringify(A)); }catch(_){}
  }
  applyA11y();

  var PT = L === 'pt';
  var TX = PT ? {vol:'Volume da narração', art:'Ouvir matéria', stopart:'Parar', play:'Ouvir', pause:'Pausar', resume:'Continuar', prev:'Voltar um trecho', next:'Avançar um trecho', speed:'Velocidade', close:'Fechar o player', pos:'Posição na leitura', part:'Trecho', of:'de', listening:'Ouvindo esta página', tip:'Toque em qualquer parágrafo para ouvir a partir dele.', novoice:'Seu navegador não tem voz para leitura.', libras:'Ver em Libras', lload:'Abrindo o intérprete de Libras…', lnow:'Libras: trecho', lstop:'Parar Libras', lpause:'Pausar Libras', lfail:'Não foi possível abrir o VLibras agora. Tente de novo em instantes.'}
                : {vol:'Narration volume', art:'Listen', stopart:'Stop', play:'Play', pause:'Pause', resume:'Resume', prev:'Back one passage', next:'Forward one passage', speed:'Speed', close:'Close the player', pos:'Reading position', part:'Passage', of:'of', listening:'Listening to this page', tip:'Tap any paragraph to listen from there.', novoice:'Your browser has no reading voice.'};

  // monta a lista de trechos a partir do texto da página, guardando onde cada um está para destacar
  var SKIP = '.ad,.credit,.qrel,.cbox,.share,.crumbs,.byline,.sources,.comments,.tagrow,.explore,.cards,.charchips,.charnav,.filters,.slidenav,.tactions,.quizbox,.tierapp,.toc,.shopgrid,.posts,.shorts,.gallery,.hits,.searchbox,.chips,.a11y,.reader,nav,footer,aside';
  var SEL = 'h1,h2,h3,p,li,dt,dd,summary,td,th,figcaption,blockquote';
  function textMap(el){
    var nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, raw = '';
    while((n = w.nextNode())){ if(n.parentElement.closest('script,style,svg,.vh')) continue; nodes.push([n, raw.length]); raw += n.data; }
    var norm = '', idx = [], sp = true;
    for(var i = 0; i < raw.length; i++){
      var c = raw[i];
      if(/\s/.test(c)){ if(!sp){ norm += ' '; idx.push(i); sp = true; } }
      else { norm += c; idx.push(i); sp = false; }
    }
    return {nodes:nodes, norm:norm, idx:idx, raw:raw};
  }
  function buildChunks(){
    var root = document.querySelector('.article') || document.querySelector('.wiki') || document.querySelector('main');
    if(!root) return [];
    var els = Array.prototype.filter.call(root.querySelectorAll(SEL), function(el){
      if(el.closest(SKIP)) return false;
      var up = el.parentElement && el.parentElement.closest(SEL); if(up && root.contains(up)) return false;
      return true;
    });
    var out = [];
    els.forEach(function(el){
      var m = textMap(el), re = /[^.!?…]+(?:[.!?…]+["”’)]*|$)\s*/g, mt, pend = null;
      if(!m.norm.trim()) return;
      while((mt = re.exec(m.norm)) && mt[0]){
        var st = mt.index, en = mt.index + mt[0].length, txt = mt[0].trim();
        if(!txt) continue;
        if(pend && pend.text.length < 40){ pend.text += ' ' + txt; pend.ne = en; continue; }
        if(pend) out.push(pend);
        pend = {el:el, m:m, ns:st, ne:en, text:txt};
      }
      if(pend) out.push(pend);
    });
    return out;
  }
  function rangeOf(c){
    try{
      var a = c.m.idx[c.ns], b = c.m.idx[Math.min(c.ne, c.m.norm.length) - 1] + 1, r = document.createRange(), set = 0;
      while(a < b && /\s/.test(c.m.raw[a])) a++;
      for(var i = 0; i < c.m.nodes.length; i++){
        var nd = c.m.nodes[i][0], off = c.m.nodes[i][1], end = off + nd.data.length;
        if(!(set & 1) && a >= off && a <= end){ r.setStart(nd, a - off); set |= 1; }
        if((set & 1) && b >= off && b <= end){ r.setEnd(nd, b - off); set |= 2; break; }
      }
      return set === 3 ? r : null;
    }catch(_){ return null; }
  }
  var HL = window.CSS && CSS.highlights && window.Highlight;
  var lastEl = null;
  function mark(c){
    if(lastEl) lastEl.classList.remove('reading-now');
    if(HL) CSS.highlights.delete('pdh-reading');
    if(!c){ lastEl = null; return; }
    var d = c.el.closest('details'); if(d && !d.open) d.open = true;
    lastEl = c.el; c.el.classList.add('reading-now');
    if(HL){ var r = rangeOf(c); if(r) CSS.highlights.set('pdh-reading', new Highlight(r)); }
    var b = c.el.getBoundingClientRect();
    if(b.top < 70 || b.bottom > innerHeight - 150) c.el.scrollIntoView({block:'center', behavior: A.motion ? 'auto' : 'smooth'});
  }

  // narração
  var SY = window.speechSynthesis, R = null;
  var SPEEDS = [0.75, 1, 1.25, 1.5, 2];
  function pickVoice(){
    if(!SY) return null;
    var vs = SY.getVoices(), pre = PT ? 'pt' : 'en', best = null, score = -1;
    vs.forEach(function(v){
      var lg = v.lang.toLowerCase().replace('_', '-'); if(lg.indexOf(pre) !== 0) return;
      var sc = 0;
      if(PT ? lg === 'pt-br' : (lg === 'en-us' || lg === 'en-gb')) sc += 4;
      if(/natural|neural|online|google|francisca|antonio|thalita|samantha|aria|jenny|guy/i.test(v.name)) sc += 3;
      if(v.localService === false) sc += 1;
      if(sc > score){ score = sc; best = v; }
    });
    return best;
  }
  function fmt(sec){ sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s2 = sec % 60; return m + ':' + (s2 < 10 ? '0' : '') + s2; }
  var rbar = null;
  function makeBar(){
    if(rbar) return rbar;
    rbar = document.createElement('div'); rbar.className = 'reader'; rbar.setAttribute('role', 'region'); rbar.setAttribute('aria-label', TX.listening);
    rbar.innerHTML = '<div class="rd-top"><span class="rd-title"></span><label class="rd-vol"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg><span class="vh">' + TX.vol + '</span><input type="range" min="0" max="100" step="10" value="100"></label><button type="button" class="rd-x" data-r="close" aria-label="' + TX.close + '">×</button></div>' +
      '<div class="rd-track" role="slider" tabindex="0" aria-label="' + TX.pos + '" aria-valuemin="0"><div class="rd-fill"></div><div class="rd-knob"></div></div>' +
      '<div class="rd-row"><span class="rd-time"><b class="rd-now">0:00</b> / <span class="rd-total">0:00</span></span>' +
      '<div class="rd-ctrl"><button type="button" data-r="prev" aria-label="' + TX.prev + '" title="' + TX.prev + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 5 9 12l10 7z"/></svg></button>' +
      '<button type="button" class="rd-play" data-r="play" aria-label="' + TX.pause + '"><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L19.5 12z"/></svg></button>' +
      '<button type="button" data-r="next" aria-label="' + TX.next + '" title="' + TX.next + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 5l10 7-10 7z"/></svg></button></div>' +
      '<button type="button" class="rd-speed" data-r="speed" aria-label="' + TX.speed + '">1×</button></div>' +
      '<p class="rd-tip">' + TX.tip + '</p>';
    document.body.appendChild(rbar);
    rbar.addEventListener('click', function(e){
      var b = e.target.closest('[data-r]'); if(!b) return;
      var k = b.dataset.r;
      if(k === 'close') return stopRead(true);
      if(k === 'play') return R.playing ? pauseRead() : resumeRead();
      if(k === 'prev'){ var back = (Date.now() - R.t0 > 2500 && R.playing) ? R.i : R.i - 1; return goTo(Math.max(0, back)); }
      if(k === 'next') return goTo(Math.min(R.list.length - 1, R.i + 1));
      if(k === 'speed'){ R.rate = SPEEDS[(SPEEDS.indexOf(R.rate) + 1) % SPEEDS.length]; A.rate = R.rate; applyA11y(); b.textContent = String(R.rate).replace('.', PT ? ',' : '.') + '×'; if(R.playing) speakFrom(R.i); else draw(); }
    });
    var vr = rbar.querySelector('.rd-vol input');
    vr.value = Math.round((R.vol == null ? 1 : R.vol) * 100); vr.style.setProperty('--p', vr.value + '%');
    vr.addEventListener('input', function(){ vr.style.setProperty('--p', vr.value + '%'); });
    vr.addEventListener('change', function(){ R.vol = vr.value / 100; A.vol = R.vol; applyA11y(); if(R.playing) speakFrom(R.i); });
    var tr = rbar.querySelector('.rd-track');
    function seekX(x){ var b = tr.getBoundingClientRect(), f = Math.min(1, Math.max(0, (x - b.left) / b.width)); goTo(idxAt(f)); }
    var drag = false;
    tr.addEventListener('pointerdown', function(e){ drag = true; tr.setPointerCapture(e.pointerId); seekX(e.clientX); });
    tr.addEventListener('pointerup', function(){ drag = false; });
    tr.addEventListener('keydown', function(e){
      if(e.key === 'ArrowLeft' || e.key === 'ArrowDown'){ e.preventDefault(); goTo(Math.max(0, R.i - 1)); }
      if(e.key === 'ArrowRight' || e.key === 'ArrowUp'){ e.preventDefault(); goTo(Math.min(R.list.length - 1, R.i + 1)); }
      if(e.key === 'Home'){ e.preventDefault(); goTo(0); }
      if(e.key === 'End'){ e.preventDefault(); goTo(R.list.length - 1); }
    });
    return rbar;
  }
  function idxAt(f){ var target = f * R.total, acc = 0; for(var i = 0; i < R.list.length; i++){ acc += R.list[i].text.length; if(acc > target) return i; } return R.list.length - 1; }
  function elapsedChars(){
    var before = 0; for(var i = 0; i < R.i; i++) before += R.list[i].text.length;
    var cur = R.list[R.i] ? R.list[R.i].text.length : 0, inside = 0;
    if(R.playing){ inside = R.bnd >= 0 ? R.bnd : (Date.now() - R.t0) / 1000 * R.cps * R.rate; }
    return before + Math.min(cur, inside);
  }
  function draw(){
    if(!R || !rbar) return;
    var done = elapsedChars(), f = R.total ? done / R.total : 0, sp = R.cps * R.rate;
    rbar.querySelector('.rd-fill').style.width = (f * 100) + '%';
    rbar.querySelector('.rd-knob').style.left = (f * 100) + '%';
    rbar.querySelector('.rd-now').textContent = fmt(done / sp);
    rbar.querySelector('.rd-total').textContent = fmt(R.total / sp);
    var tr = rbar.querySelector('.rd-track');
    tr.setAttribute('aria-valuemax', R.list.length); tr.setAttribute('aria-valuenow', R.i + 1);
    tr.setAttribute('aria-valuetext', TX.part + ' ' + (R.i + 1) + ' ' + TX.of + ' ' + R.list.length + ', ' + fmt(done / sp));
    var pb = rbar.querySelector('.rd-play'); pb.classList.toggle('paused', !R.playing); pb.setAttribute('aria-label', R.playing ? TX.pause : (R.i > 0 ? TX.resume : TX.play));
  }
  function setButtons(on){
    document.querySelectorAll('[data-listen]').forEach(function(b){ b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? TX.stopart : TX.art; });
  }
  function speakFrom(i){
    if(!R) return;
    R.tok++; var tok = R.tok; SY.cancel();
    R.i = i; R.playing = true; R.bnd = -1;
    var c = R.list[i]; if(!c){ stopRead(true); return; }
    mark(c);
    var u = new SpeechSynthesisUtterance(c.text);
    u.lang = PT ? 'pt-BR' : 'en-US'; if(R.voice) u.voice = R.voice; u.rate = R.rate; u.volume = R.vol == null ? 1 : R.vol;
    u.onstart = function(){ if(tok !== R.tok) return; R.t0 = Date.now(); };
    u.onboundary = function(ev){ if(tok !== R.tok) return; if(typeof ev.charIndex === 'number') R.bnd = ev.charIndex; };
    u.onend = function(){
      if(!R || tok !== R.tok) return;
      var secs = (Date.now() - R.t0) / 1000;
      if(secs > 0.6 && c.text.length > 30){ var m = c.text.length / (secs * R.rate); if(m > 6 && m < 40) R.cps = R.cps * 0.7 + m * 0.3; }
      if(R.i + 1 < R.list.length) speakFrom(R.i + 1);
      else { R.playing = false; R.i = 0; mark(null); setButtons(false); draw(); }
    };
    R.t0 = Date.now();
    setTimeout(function(){ if(R && tok === R.tok){ R.t0 = Date.now(); SY.speak(u); } }, 80); draw();
  }
  function goTo(i){ if(!R) return; if(R.playing) speakFrom(i); else { R.i = i; mark(R.list[i]); draw(); } }
  function pauseRead(){ if(!R) return; R.tok++; SY.cancel(); R.playing = false; draw(); }
  function resumeRead(){ if(!R) return; setButtons(true); speakFrom(R.i); }
  function stopRead(closeBar){
    if(SY) SY.cancel();
    if(R){ R.tok++; R.playing = false; }
    mark(null); setButtons(false);
    if(closeBar && rbar){ rbar.remove(); rbar = null; R = null; HTML.classList.remove('reader-on'); }
  }
  function startRead(){
    if(!SY){ alert(TX.novoice); return; }
    var list = buildChunks(); if(!list.length) return;
    stopLibras();
    var total = 0; list.forEach(function(c){ total += c.text.length; });
    R = {list:list, total:total, i:0, rate:A.rate || 1, vol:A.vol == null ? 1 : A.vol, cps:PT ? 14.5 : 15.5, voice:pickVoice(), tok:0, playing:false, t0:Date.now(), bnd:-1};
    makeBar(); HTML.classList.add('reader-on');
    rbar.querySelector('.rd-title').textContent = (document.querySelector('h1') || {}).textContent || TX.listening;
    rbar.querySelector('.rd-speed').textContent = String(R.rate).replace('.', PT ? ',' : '.') + '×';
    setButtons(true); speakFrom(0);
    rbar.querySelector('.rd-play').focus();
  }
  if(SY){ SY.getVoices(); if('onvoiceschanged' in SY) SY.addEventListener('voiceschanged', function(){ if(R && !R.voice) R.voice = pickVoice(); }); }
  setInterval(function(){ if(R && R.playing) draw(); }, 250);
  addEventListener('pagehide', function(){ if(SY) SY.cancel(); });
  document.querySelectorAll('[data-listen]').forEach(function(b){ b.addEventListener('click', function(){ if(R && R.playing) pauseRead(), setButtons(false); else if(R) resumeRead(); else startRead(); }); });
  // tocar num parágrafo com o player aberto: ouvir dali
  document.addEventListener('click', function(e){
    if(!R && !LB.on) return;
    if(e.target.closest('a,button,input,select,textarea,.reader,.a11y,[data-video],summary,#vlibras-app-root')) return;
    var list = R ? R.list : LB.list, el = e.target.closest(SEL); if(!el || !list) return;
    for(var i = 0; i < list.length; i++){ if(list[i].el === el || list[i].el.contains(el) || el.contains(list[i].el)){ if(R) goTo(i), R.playing || resumeRead(); else librasFrom(i); return; } }
  });

  // Libras com o VLibras: sinaliza a página inteira, parágrafo por parágrafo
  var LB = {on:false};
  function vl(){ return window.vlibras || null; }
  function lbBar(msg){
    var t = document.getElementById('lbstatus');
    if(!t){ t = document.createElement('div'); t.id = 'lbstatus'; t.className = 'lbstatus'; t.setAttribute('role', 'status'); t.innerHTML = '<span></span><button type="button" data-lb="stop">' + TX.lstop + '</button>'; document.body.appendChild(t); t.querySelector('button').addEventListener('click', stopLibras); }
    t.querySelector('span').textContent = msg; return t;
  }
  function stopLibras(){
    if(!LB.on) return;
    LB.on = false; clearInterval(LB.tm); mark(null);
    try{ var v = vl(); if(v && v.stop) v.stop(); }catch(_){}
    var t = document.getElementById('lbstatus'); if(t) t.remove();
    document.querySelectorAll('[data-libras]').forEach(function(b){ b.setAttribute('aria-pressed', 'false'); });
  }
  function groups(list){
    var g = [], cur = null;
    list.forEach(function(c, i){ if(cur && cur.el === c.el && cur.text.length + c.text.length < 380){ cur.text += ' ' + c.text; } else { cur = {el:c.el, m:c.m, ns:c.ns, ne:c.ne, text:c.text, i:i}; g.push(cur); } if(cur) cur.ne = c.ne; });
    return g;
  }
  function librasFrom(i){
    LB.k = i; LB.phase = 'send'; LB.wait = 0;
  }
  function startLibras(){
    if(!window.VLibrasWidget){ return; }
    if(window.PDHLIBRAS && !window.VLibrasWidget.open){ window.PDHLIBRAS(function(){ if(window.VLibrasWidget.open) startLibras(); }); return; }
    if(R) stopRead(true);
    var list = buildChunks(); if(!list.length) return;
    LB = {on:true, list:groups(list), k:0, phase:'load', wait:0};
    document.querySelectorAll('[data-libras]').forEach(function(b){ b.setAttribute('aria-pressed', 'true'); });
    lbBar(TX.lload);
    try{ window.VLibrasWidget.open && window.VLibrasWidget.open(); }catch(_){}
    LB.tm = setInterval(function(){
      if(!LB.on) return;
      var v = vl(), p = window.plugin;
      if(LB.phase === 'load'){
        LB.wait += 400;
        if(p && p.translate && v && v.isLoaded){ LB.phase = 'send'; LB.wait = 0; }
        else if(LB.wait > 45000){ lbBar(TX.lfail); setTimeout(stopLibras, 4000); LB.phase = 'dead'; }
        return;
      }
      if(v && v.isOpen === false && LB.phase !== 'send'){ stopLibras(); return; }
      if(LB.phase === 'send'){
        var c = LB.list[LB.k]; if(!c){ stopLibras(); return; }
        mark(c); lbBar(TX.lnow + ' ' + (LB.k + 1) + ' ' + TX.of + ' ' + LB.list.length);
        try{ p.translate(c.text); }catch(_){}
        LB.phase = 'wait'; LB.wait = 0; LB.started = false; return;
      }
      if(LB.phase === 'wait'){
        LB.wait += 400;
        var st = v && v.status;
        if(st === 'playing' || st === 'paused' || (v && v.isTranslating)) LB.started = true;
        if((LB.started && st === 'idle' && !(v && v.isTranslating)) || (!LB.started && LB.wait > 25000)){ LB.k++; LB.phase = 'send'; }
      }
    }, 400);
  }
  document.querySelectorAll('[data-libras]').forEach(function(b){ b.addEventListener('click', function(){ if(LB.on) stopLibras(); else startLibras(); }); });

  // painel
  var aBtn = document.querySelector('.a11y-btn'), aPanel = document.getElementById('a11y');
  function closePanel(focus){ aPanel.hidden = true; aBtn.setAttribute('aria-expanded', 'false'); if(focus) aBtn.focus(); }
  if(aBtn && aPanel){
    if(!SY) aPanel.querySelectorAll('[data-a11y=listen]').forEach(function(b){ b.hidden = true; });
    aBtn.addEventListener('click', function(){ var o = aPanel.hidden; aPanel.hidden = !o; aBtn.setAttribute('aria-expanded', o); if(o) aPanel.querySelector('.a11y-big,button').focus(); });
    aPanel.addEventListener('click', function(e){
      var b = e.target.closest('[data-a11y]'); if(!b) return; var k = b.dataset.a11y;
      if(k === 'close') return closePanel(true);
      if(k === 'listen'){ closePanel(false); return R ? (R.playing ? null : resumeRead()) : startRead(); }
      if(k === 'libras'){ closePanel(false); return startLibras(); }
      if(k === 'font+') A.font = Math.min(3, (A.font || 0) + 1);
      if(k === 'font-') A.font = Math.max(0, (A.font || 0) - 1);
      if(k === 'contrast') A.contrast = !A.contrast;
      if(k === 'spacing') A.spacing = !A.spacing;
      if(k === 'motion') A.motion = !A.motion;
      if(k === 'font') A.easy = !A.easy;
      if(k === 'links') A.links = !A.links;
      if(k === 'cc') A.cc = !A.cc;
      if(k === 'reset') A = {};
      applyA11y();
    });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !aPanel.hidden) closePanel(true); });
    document.addEventListener('click', function(e){ if(!aPanel.hidden && !aPanel.contains(e.target) && !aBtn.contains(e.target)) closePanel(false); });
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

  // AdSense: liga sozinho quando houver código em assets/config.js, e só depois da escolha de cookies.
  // Na Europa e no Reino Unido quem pergunta é a mensagem do próprio Google (AdSense > Privacidade e mensagens), que é a exigida lá
  function ligaAds(pers){
    if(window.__ads || /\/(entrar|login|sign-in|signin|perfil|profile|painel|admin|privacidade|privacy|termos|terms)[\w-]*\.html/.test(location.pathname.replace(/\/$/, '/index.html').replace(/(\/[\w-]+)$/, '$1.html'))) return; window.__ads = 1; if(!pers) (window.adsbygoogle = window.adsbygoogle || []).requestNonPersonalizedAds = 1;
    var sc = document.createElement('script'); sc.async = true; sc.crossOrigin = 'anonymous'; sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + window.ADSENSE_CLIENT; document.head.appendChild(sc);
    document.querySelectorAll('.ad:not([data-lazy-ad])').forEach(fillAd);
  }
  function perguntaCk(){
    var v = document.querySelector('.ckb'); if(v) v.remove(); var pt = L === 'pt', d = document.createElement('section'); d.className = 'ckb'; d.setAttribute('aria-label', pt ? 'Escolha de cookies' : 'Cookie choice');
    d.innerHTML = '<div><b>' + (pt ? 'Posso usar cookies de anúncio?' : 'May we use ad cookies?') + '</b><p>' + (pt ? 'Os anúncios mantêm o site de graça. Com cookies, eles combinam mais com você. Sem cookies, aparecem do mesmo jeito, só que genéricos.' : 'Ads keep the site free. With cookies they fit you better. Without them, ads still show but are generic.') + ' <a href="' + (window.PDH || {}).root + (window.PDH || {}).privacy + '">' + (pt ? 'Como funciona' : 'How it works') + '</a></p></div><div class="ckb-a"><button type="button" class="cta ghost" data-c="nao">' + (pt ? 'Sem cookies' : 'No cookies') + '</button><button type="button" class="cta ghost" data-c="sim">' + (pt ? 'Pode usar' : 'That is fine') + '</button></div>';
    d.addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if(!b) return; try{ localStorage.setItem('pdh-ck', b.dataset.c); }catch(_){} d.remove(); if(window.__ads) location.reload(); else ligaAds(b.dataset.c === 'sim'); });
    document.body.appendChild(d);
  }
  if(window.ADSENSE_CLIENT){
    var fuso = ''; try{ fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; }catch(_){}
    var ck = null; try{ ck = localStorage.getItem('pdh-ck'); }catch(_){}
    if(/^(Europe\/|Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe))/.test(fuso)) ligaAds(true); else if(ck) ligaAds(ck === 'sim'); else perguntaCk();
    document.querySelectorAll('[data-ck-botao]').forEach(function(x){ x.hidden = false; });
    document.addEventListener('click', function(e){ if(e.target.closest('[data-ck]')) perguntaCk(); });
  }

  // ---- páginas de hub: pergunta do dia, filtros, curiosidades, buscador de produtos ----
  (function(){
    var PTL = (document.documentElement.lang || 'pt').indexOf('pt') === 0;
    function ls(k, d){ try{ var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(_){ return d; } }
    function lset(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(_){} }
    function esc2(x){ return String(x).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    // pergunta do dia
    var dq = document.querySelector('[data-dq]');
    if(dq){
      var Qs = JSON.parse(dq.dataset.dq), now = new Date(), day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5), today = String(day);
      var q = Qs[(day * 37) % Qs.length], st = ls('pdh-dq', {}), mine = st[today];
      dq.querySelector('[data-dq-date]').textContent = now.toLocaleDateString(PTL ? 'pt-BR' : 'en-US', {weekday: 'long', day: 'numeric', month: 'long'});
      dq.querySelector('[data-dq-q]').textContent = q.q;
      function streak(){ var n = 0, d = day; while(st[String(d)] && st[String(d)].ok){ n++; d--; } return n; }
      function paint(){
        var box = dq.querySelector('[data-dq-o]');
        box.innerHTML = q.o.map(function(o, i){ var cls = ''; if(mine){ if(i === q.a) cls = 'ok'; else if(i === mine.pick) cls = 'bad'; } return '<button type="button" class="' + cls + '" data-i="' + i + '"' + (mine ? ' disabled' : '') + '>' + esc2(o) + '</button>'; }).join('');
        dq.querySelector('[data-dq-x]').textContent = mine ? ((mine.ok ? (PTL ? 'Acertou! ' : 'Correct! ') : (PTL ? 'Não foi dessa vez. ' : 'Not this time. ')) + q.x) : '';
        var sk = streak(); dq.querySelector('[data-dq-streak]').textContent = sk ? (PTL ? 'Sequência: ' : 'Streak: ') + sk + (PTL ? (sk === 1 ? ' dia' : ' dias') : (sk === 1 ? ' day' : ' days')) : '';
      }
      dq.querySelector('[data-dq-o]').addEventListener('click', function(e){ var b = e.target.closest('button[data-i]'); if(!b || mine) return; var i = +b.dataset.i; mine = {pick: i, ok: i === q.a}; st[today] = mine; lset('pdh-dq', st); paint(); });
      paint();
    }
    // números do quiz
    var qs = document.querySelectorAll('[data-qs]');
    if(qs.length){ var best = ls('pdh-quiz-best', null), done = ls('pdh-trilha-ok', []); qs.forEach(function(el){ if(el.dataset.qs === 'best') el.textContent = best === null ? '–' : best + '/10'; if(el.dataset.qs === 'done') el.textContent = done.length; }); }
    var dn = ls('pdh-trilha-ok', []);
    document.querySelectorAll('[data-qq]').forEach(function(c){ if(dn.indexOf(c.dataset.qq) >= 0){ c.classList.add('done'); var m = c.querySelector('.qqdone'); if(m) m.hidden = false; } });
    // filtros por categoria e busca
    document.querySelectorAll('[data-filterbox]').forEach(function(fb){
      var items = fb.querySelectorAll('[data-cat]'), chips = fb.querySelectorAll('.fchip[data-f]'), search = fb.querySelector('[data-search]'), empty = fb.querySelector('[data-empty]'), cat = '';
      function apply(){
        var t = search ? search.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : '', shown = 0;
        items.forEach(function(it){ var okc = !cat || it.dataset.cat === cat, okt = !t || it.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(t) >= 0; it.hidden = !(okc && okt); if(!it.hidden) shown++; });
        if(empty) empty.hidden = shown > 0;
      }
      chips.forEach(function(c){ c.addEventListener('click', function(){ cat = c.dataset.f; chips.forEach(function(x){ x.setAttribute('aria-pressed', x === c); }); apply(); }); });
      if(search) search.addEventListener('input', apply);
    });
    // curiosidades
    var fx = document.querySelector('[data-facts]');
    if(fx){
      var F = JSON.parse(fx.dataset.facts), k = Math.floor(Math.random() * F.length), root = (window.PDH && window.PDH.root) || '';
      function show(){ var f = F[k % F.length]; fx.querySelector('[data-fact-t]').textContent = f.t; var a = fx.querySelector('[data-fact-u]'); a.textContent = (PTL ? 'Leia mais em: ' : 'Read more in: ') + f.w; a.href = root + f.u; }
      fx.querySelector('[data-fact-next]').addEventListener('click', function(){ k += 1 + Math.floor(Math.random() * 3); show(); });
      show();
    }
    // buscador de produtos por personagem
    var cf = document.querySelector('[data-cfind]');
    if(cf){
      var base = cf.dataset.cfind, sel = cf.querySelector('[data-cfchar]');
      function links(){ cf.querySelectorAll('.cpick').forEach(function(a){ a.href = base + encodeURIComponent('dragon ball ' + sel.value + ' ' + a.dataset.kind).replace(/%20/g, '+'); if((/^pt/.test(document.documentElement.lang) ? window.AMAZON_TAG : window.AMAZON_TAG_EN)) a.href += '&tag=' + encodeURIComponent((/^pt/.test(document.documentElement.lang) ? window.AMAZON_TAG : window.AMAZON_TAG_EN)); a.setAttribute('aria-label', a.textContent + ': ' + sel.value); }); }
      sel.addEventListener('change', links); links();
    }
  })();
})();

// versão nova no ar: se o navegador abriu uma página antiga que tinha guardado, busca a nova uma vez
(function(){
  var C = window.PDH; if(!C || !C.v || !/^http/.test(location.protocol) || !window.fetch) return;
  fetch(C.root + 'assets/versao.json?t=' + Date.now(), {cache: 'no-store'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
    if(!j || !j.v || j.v === C.v) return;
    try{ if(sessionStorage.getItem('pdh-versao') === j.v) return; sessionStorage.setItem('pdh-versao', j.v); }catch(_){ return; }
    fetch(location.href, {cache: 'reload'}).then(function(){ location.reload(); });
  }).catch(function(){});
})();
