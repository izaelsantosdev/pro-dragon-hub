/* PRO Dragon Hub: duelo de energia. Só carrega na Arena. Contra o bot, contra outra pessoa e em equipe.
   O banco sorteia o adversário, confere a luta e decide os pontos; aqui fica o jogo. Sem conta, dá para treinar com os bots. */
(function(){
  var C = window.PDHC, X = window.PDHArena, P = window.PDH || {}; if(!C || !X || !X.d) return;
  var D = X.d, PT = C.PT, T = function(a, b){ return PT ? a : b; }, esc = C.esc, num = C.num, A = window.PDHAV, ROOT = P.root || '';
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function calmo(){ return matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('a11y-motion'); }
  var BOTS = [
    {n: 'Tapi', cor: '#8fe08a', au: 0, f: T('Começou a treinar ontem', 'Started training yesterday'), a: {sexo: 'M', pele: 'p2', cabelo: 'h1', rosto: 'r18', roupa: 't14', calca: 'c0'}},
    {n: 'Jilo', cor: '#ff9a5a', au: 0, f: T('Luta sorrindo e erra bastante', 'Fights with a smile and misses a lot'), a: {sexo: 'F', pele: 'p4', cabelo: 'h11', rosto: 'r5', roupa: 't11', calca: 'c11'}},
    {n: 'Koen', cor: '#8fc7ff', au: 1, f: T('Calmo, não desperdiça energia', 'Calm, never wastes energy'), a: {sexo: 'M', pele: 'p1', cabelo: 'h15', rosto: 'r15', roupa: 't15', calca: 'c1'}},
    {n: 'Pimen', cor: '#ff6a3a', au: 2, f: T('Esquenta a cada golpe', 'Heats up with every hit'), a: {sexo: 'M', pele: 'p2', cabelo: 'h3', rosto: 'r3', roupa: 't18', calca: 'c12'}},
    {n: 'Rabane', cor: '#a8f04a', au: 3, f: T('Rápida e quase não falha', 'Fast and rarely misses'), a: {sexo: 'F', pele: 'p2', cabelo: 'h4', rosto: 'r4', roupa: 't4', calca: 'c4'}},
    {n: 'Kuskuz', cor: '#4a8dff', au: 4, f: T('Veterana de sete torneios', 'Veteran of seven tournaments'), a: {sexo: 'F', pele: 'p2', cabelo: 'h27', rosto: 'r7', roupa: 't7', calca: 'c13'}},
    {n: T('Rei Kakau', 'King Kakau'), cor: '#ffc62e', au: 5, f: T('Ninguém tirou a coroa dele', 'Nobody has taken his crown'), a: {sexo: 'M', pele: 'p2', cabelo: 'h26', rosto: 'r7', roupa: 't6', calca: 'c6', acessorio: 'a28'}}
  ];
  // o bot de cada nível: a energia de um golpe (só para quem treina sem conta), o tempo da barra e o tamanho da faixa dourada
  var FORCA = [38, 48, 58, 67, 75, 82, 88], VAR = [30, 28, 25, 22, 18, 15, 11], PASSO = [2000, 1800, 1600, 1400, 1250, 1100, 950], FAIXA = [.30, .27, .24, .21, .18, .16, .14];
  var ED = null, ABA = 'bot', SEL = -1, ALVO = null, LK = 'pdh-duelo';
  function local(n){ try{ if(n !== undefined) localStorage.setItem(LK, n); return +localStorage.getItem(LK) || 0; }catch(_){ return 0; } }
  function figura(cfg, muda){ var c = {}; for(var k in cfg) c[k] = cfg[k]; c.v = 6; for(k in muda || {}) c[k] = muda[k]; c.fundo = ''; return A.svg(c, {big: true}); }
  function pessoa(p){ var f = C.faixa(p); return {n: p.apelido, cor: f.cor, au: Math.min(6, f.i), html: f.fig, p: p}; }
  function eu(){ var p = C.prof(); return p ? pessoa(p) : {n: T('Você', 'You'), cor: '#ffb81c', au: 1, a: {sexo: 'M', pele: 'p2', cabelo: 'h16', rosto: 'r16', roupa: 't19', calca: 'c12'}}; }
  function bot(i){ var b = BOTS[i]; return {n: b.n, cor: b.cor, au: b.au, a: b.a}; }
  function corpo(l, muda){ if(l.a) return figura(l.a, muda); var c = l.p && l.p.avatar_cfg; if(muda && c && c.sexo){ var m = {}; for(var k in muda) m[k] = muda[k]; m.olhos = ''; m.boca = ''; m.nariz = ''; return figura(c, m); } return l.html; }
  function soma(g){ return g.reduce(function(a, b){ return a + b; }, 0); }
  // mensagens que o banco devolve em português, para o site em inglês
  var EN = {'Já foram muitas lutas hoje': 'That is a lot of fights for today. More tomorrow.', 'Ainda falta vencer': 'Beat the previous level first.', 'Já tem um desafio aberto': 'There is already an open challenge between you two.', 'Ainda não dá para desafiar': 'You cannot challenge this person again yet.', 'Já foram 10 desafios': 'You already sent 10 challenges today. More tomorrow.', 'Faça parte': 'Join a team first.', 'Você já lutou': 'You already fought for your team today.', 'Já não dá': 'That challenge is no longer open.', 'suspensa': 'Your account is suspended for now.'};
  function erro(e){ var m = e && e.message || '', k = Object.keys(EN).filter(function(x){ return m.indexOf(x) >= 0; })[0]; D.aviso(k ? (PT ? (k === 'suspensa' ? 'A sua conta está suspensa por enquanto.' : m + '.') : EN[k]) : T('Não deu certo agora. Tente de novo em um minuto.', 'That did not work. Try again in a minute.'), true); }

  // ---------- a luta ----------
  var AU = null;
  function lutar(o){   // o: {eu, ele, contra: [5] ou null, passo, faixa, cega, titulo, fim(golpes) -> Promise<{titulo, texto, pontos, botoes}>}
    if(AU) AU();
    var d = document.createElement('dialog'), leve = calmo(), viva = true, G = [], fase = 'intro', quadro = 0, tm = 0, desde = 0, zona = .5, pos = 0, clash = .5, vai = .5, tensao = 0, brilho = 0, fag = [], fim = null;
    d.className = 'duel' + (leve ? ' leve' : ''); d.setAttribute('aria-label', o.titulo);
    function lado(l, k){ return '<div class="dl-l ' + k + '" style="--cor:' + l.cor + '"><span class="dl-au" style="background-image:url(' + ROOT + 'assets/av/aura' + l.au + '.webp)"></span><span class="dl-fig">' + corpo(l) + '</span></div>'; }
    function placa(l, k){ return '<div class="dl-p ' + k + '"><b>' + esc(l.n) + '</b><span data-f="' + k + '">0</span></div>'; }
    d.innerHTML = '<div class="dl-topo">' + placa(o.eu, 'a') + '<ol class="dl-r" aria-hidden="true">' + '<li></li>'.repeat(5) + '</ol>' + placa(o.ele, 'b') + '<button type="button" class="close" aria-label="' + T('Sair da luta', 'Leave the fight') + '">×</button></div>' +
      '<div class="dl-cena"><div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div>' + lado(o.eu, 'a') + lado(o.ele, 'b') + '<canvas aria-hidden="true"></canvas><p class="dl-grito" aria-hidden="true"></p></div>' +
      '<div class="dl-base"><p class="dl-dica">' + T('Solte a energia quando o marcador passar pela faixa dourada.', 'Release your energy when the marker crosses the gold zone.') + '</p><div class="dl-barra"><i class="dl-z"></i><i class="dl-m"></i></div><button type="button" class="cta dl-go">' + T('Soltar energia', 'Release energy') + '</button></div><p class="vh" role="status"></p>';
    document.body.appendChild(d); d.showModal();
    var cv = $('canvas', d), cx = cv.getContext('2d'), cena = $('.dl-cena', d), barra = $('.dl-barra', d), mk = $('.dl-m', d), zn = $('.dl-z', d), go = $('.dl-go', d), grito = $('.dl-grito', d), diz = $('[role=status]', d), W = 0, H = 0, LB = 0;
    function mede(){ var r = cena.getBoundingClientRect(), q = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; cx.setTransform(q, 0, 0, q, 0, 0); LB = barra.clientWidth; }
    mede(); window.addEventListener('resize', mede);
    function espera(ms, f){ clearTimeout(tm); tm = setTimeout(function(){ if(viva) f(); }, ms); }
    function fala(t, cls){ grito.className = 'dl-grito'; void grito.offsetWidth; grito.textContent = t; grito.className = 'dl-grito vai ' + (cls || ''); }
    function mostra(k, n){ $('[data-f=' + k + ']', d).textContent = n; }
    // um golpe: o marcador vai e volta; quanto mais perto do centro da faixa, mais energia
    function ritmo(){ return o.passo * (1 - .06 * G.length); }
    function onde(t){ var u = (t / ritmo()) % 2; return u < 1 ? u : 2 - u; }
    function valor(p){ var h = o.faixa / 2, k = Math.abs(p - zona); if(k <= h * .18) return 100; if(k <= h) return Math.round(100 - 30 * (k - h * .18) / (h * .82)); return Math.max(0, Math.round(70 - 70 * (k - h) / (h * 2.4))); }
    function rodada(){
      fase = 'mira'; zona = .2 + Math.random() * .6; zn.style.left = (zona - o.faixa / 2) * 100 + '%'; zn.style.width = o.faixa * 100 + '%'; barra.classList.add('on'); mk.classList.remove('parou'); go.disabled = false; $$('.dl-r li', d)[G.length].className = 'agora'; desde = performance.now(); go.focus({preventScroll: true});
      diz.textContent = T('Golpe ', 'Hit ') + (G.length + 1) + T(' de 5', ' of 5');
    }
    function solta(quando, tarde){
      if(fase !== 'mira') return; fase = 'golpe'; go.disabled = true; var p = onde(Math.max(0, quando - desde)), v = tarde ? 0 : valor(p); mk.style.transform = 'translateX(' + p * LB + 'px)'; mk.classList.add('parou'); G.push(v);
      var i = G.length - 1, c = o.contra ? o.contra[i] : null, ma = soma(G), mb = o.contra ? soma(o.contra.slice(0, G.length)) : 0;
      mostra('a', ma); if(o.contra) mostra('b', mb); $$('.dl-r li', d)[i].className = c === null ? 'foi' : v > c ? 'meu' : v < c ? 'dele' : 'foi';
      fala(tarde ? T('Demorou!', 'Too slow!') : v === 100 ? T('Perfeito!', 'Perfect!') : v >= 85 ? T('Que golpe!', 'Great hit!') : v >= 70 ? T('Forte!', 'Strong!') : v >= 40 ? T('Quase!', 'Close!') : T('Passou longe', 'Way off'), v >= 70 ? 'bom' : '');
      vai = Math.max(.16, Math.min(.84, .5 + (o.contra ? (ma - mb) / 330 : (v - 50) / 260))); tensao = 1; brilho = v / 100; if(!leve && v >= 85) { cena.classList.remove('treme'); void cena.offsetWidth; cena.classList.add('treme'); }
      diz.textContent = T('Você: ', 'You: ') + v + (c === null ? '' : '. ' + o.ele.n + ': ' + c) + '.';
      espera(G.length < 5 ? 1250 : 1500, G.length < 5 ? rodada : acaba);
    }
    function acaba(){
      fase = 'fim'; barra.classList.remove('on'); var a = soma(G), b = o.contra ? soma(o.contra) : null, v = b === null ? null : a > b ? 1 : a < b ? -1 : 0;
      if(v !== null){ vai = v > 0 ? .93 : v < 0 ? .07 : .5; if(v){ var perde = v > 0 ? 'b' : 'a', L = v > 0 ? o.ele : o.eu, V = v > 0 ? o.eu : o.ele; espera(420, function(){ tensao = 0; $('.dl-l.' + perde, d).classList.add('caiu'); $('.dl-l.' + (v > 0 ? 'a' : 'b'), d).classList.add('venceu'); $('.dl-l.' + perde + ' .dl-fig', d).innerHTML = corpo(L, {rosto: 'r13'}); $('.dl-l.' + (v > 0 ? 'a' : 'b') + ' .dl-fig', d).innerHTML = corpo(V, {rosto: 'r5'}); fecha(v); }); return; } }
      espera(300, function(){ tensao = 0; fecha(v); });
    }
    function fecha(v){
      var base = $('.dl-base', d); base.innerHTML = '<div class="dl-fim"><h2>' + (v === null ? T('Luta gravada', 'Fight recorded') : v > 0 ? T('Você venceu!', 'You won!') : v < 0 ? T('Não foi dessa vez', 'Not this time') : T('Empate!', 'It is a tie!')) + '</h2><p class="dl-msg">' + T('Conferindo a luta...', 'Checking the fight...') + '</p>' + tabela() + '<p class="crow"></p></div>';
      Promise.resolve(o.fim(G, v)).then(function(r){ if(viva) pronto(r); }, function(e){ erro(e); if(viva) pronto({texto: T('A luta não pôde ser salva agora.', 'The fight could not be saved right now.'), botoes: []}); });
    }
    function tabela(){ return '<ol class="dl-tab">' + G.map(function(g, i){ var c = o.contra ? o.contra[i] : null; return '<li><span class="vh">' + T('Golpe ', 'Hit ') + (i + 1) + ': </span><b class="' + (c !== null && g > c ? 'g' : '') + '">' + g + '</b>' + (c === null ? '' : '<i' + (c > g ? ' class="g"' : '') + '>' + c + '</i>') + '</li>'; }).join('') + '</ol>'; }
    function pronto(r){
      if(r.titulo) $('.dl-fim h2', d).textContent = r.titulo; $('.dl-msg', d).innerHTML = r.texto + (r.pontos ? ' <b class="dl-pts">+' + r.pontos + T(' pontos', ' points') + '</b>' : '');
      var c = $('.dl-fim .crow', d), B = (r.botoes || []).concat([[T('Fechar', 'Close'), null]]); c.innerHTML = B.map(function(b, i){ return '<button type="button" class="cta' + (i ? ' ghost' : '') + '" data-i="' + i + '">' + b[0] + '</button>'; }).join('');
      $$('button', c).forEach(function(b){ b.addEventListener('click', function(){ var f = B[+b.dataset.i][1]; some(); if(f) f(); }); }); fim = r; $('button', c).focus({preventScroll: true}); diz.textContent = $('.dl-fim h2', d).textContent + ' ' + $('.dl-msg', d).textContent;
    }
    // ---------- o choque de energia ----------
    function feixe(x0, x1, y, cor, g){
      if(Math.abs(x1 - x0) < 2 || g < .5) return; var s = x1 > x0 ? 1 : -1, L = Math.abs(x1 - x0), t = leve ? 0 : performance.now() / 90, n = Math.max(6, Math.round(L / 16));
      [[g, cor, .34], [g * .62, cor, .75], [g * .3, '#ffffff', .95]].forEach(function(k, z){
        cx.beginPath(); for(var i = 0; i <= n; i++){ var u = i / n, r = k[0] * Math.min(1, .35 + u * 1.9) * (1 + .13 * Math.sin(t * (1.3 + z * .3) - u * 15 * (1 + z * .2))); cx.lineTo(x0 + s * L * u, y - r); }
        for(i = n; i >= 0; i--){ u = i / n; r = k[0] * Math.min(1, .35 + u * 1.9) * (1 + .13 * Math.sin(t * (1.1 + z * .3) - u * 13 + 2)); cx.lineTo(x0 + s * L * u, y + r); }
        cx.closePath(); cx.globalAlpha = k[2]; cx.fillStyle = k[1]; cx.fill();
      }); cx.globalAlpha = 1;
    }
    var forca = 0, antes = performance.now();
    function pinta(t){
      if(!viva) return; quadro = requestAnimationFrame(pinta); var dt = Math.min(50, t - antes); antes = t;
      if(fase === 'mira'){ var e = t - desde; if(e > ritmo() * 6) solta(t, true); else mk.style.transform = 'translateX(' + onde(Math.max(0, e)) * LB + 'px)'; }
      var alvo = tensao ? (fase === 'mira' ? .55 : 1) : 0; forca += (alvo - forca) * Math.min(1, dt / 130); clash += (vai - clash) * Math.min(1, dt / (fase === 'fim' ? 130 : 260)); brilho *= .985;
      cx.clearRect(0, 0, W, H); if(forca < .02) return;
      var y = H * .6, a = W * .2, b = W * .8, x = a + (b - a) * clash, g = Math.min(W * .055, H * .11) * forca * (1 + brilho * .35);
      feixe(a, x, y, o.eu.cor, g); feixe(b, x, y, o.contra ? o.ele.cor : '#7f8bb5', o.contra ? g : g * .5);
      var R = g * (2.1 + (leve ? 0 : .22 * Math.sin(t / 60))), gr = cx.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, '#fff'); gr.addColorStop(.42, '#fff'); gr.addColorStop(.6, vai >= .5 ? o.eu.cor : o.ele.cor); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, R, 0, 7); cx.fill();
      if(!leve){ if(fag.length < 46 && fase !== 'mira') for(var i = 0; i < 2; i++){ var an = Math.random() * 6.3, v = 1.5 + Math.random() * 4; fag.push({x: x, y: y, u: Math.cos(an) * v, w: Math.sin(an) * v - 1, l: 1, r: 2 + Math.random() * 3.5}); }
        fag = fag.filter(function(q){ q.x += q.u; q.y += q.w; q.w += .09; q.l -= .028; if(q.l <= 0) return false; cx.globalAlpha = q.l; cx.fillStyle = q.r > 4 ? '#fff' : o.eu.cor; cx.save(); cx.translate(q.x, q.y); cx.rotate(Math.atan2(q.w, q.u)); cx.fillRect(-q.r * 2, -q.r / 2, q.r * 4, q.r); cx.restore(); return true; }); cx.globalAlpha = 1; }
    }
    quadro = requestAnimationFrame(pinta);
    function some(){ if(!viva) return; viva = false; AU = null; cancelAnimationFrame(quadro); clearTimeout(tm); window.removeEventListener('resize', mede); document.removeEventListener('visibilitychange', volta); if(d.open) d.close(); d.remove(); if(o.volta) o.volta(); }
    // sair no meio de uma luta que vale: os golpes que faltam contam zero, senão bastava fechar quando estivesse perdendo
    function sai(){ if(!fim && fase !== 'fim' && o.vale && !confirm(T('Se você sair agora, os golpes que faltam valem zero. Quer sair?', 'If you leave now, the remaining hits count as zero. Leave?'))) return; if(!fim && fase !== 'fim' && o.vale){ var g = G.slice(); while(g.length < 5) g.push(0); Promise.resolve(o.fim(g, null, true)).catch(function(){}); } some(); }
    function volta(){ if(document.hidden) return; if(fase === 'mira') desde = performance.now(); antes = performance.now(); mede(); }
    document.addEventListener('visibilitychange', volta); AU = some;
    $('.close', d).addEventListener('click', sai); d.addEventListener('cancel', function(e){ e.preventDefault(); sai(); });
    go.addEventListener('pointerdown', function(e){ e.preventDefault(); solta(e.timeStamp || performance.now()); }); go.addEventListener('click', function(e){ solta(performance.now()); });
    cena.addEventListener('pointerdown', function(e){ solta(e.timeStamp || performance.now()); }); barra.addEventListener('pointerdown', function(e){ solta(e.timeStamp || performance.now()); });
    d.addEventListener('keydown', function(e){ if((e.key === ' ' || e.key === 'Enter') && fase === 'mira' && !e.target.closest('.close')){ e.preventDefault(); if(!e.repeat) solta(e.timeStamp || performance.now()); } });
    go.disabled = true; fala(T('Preparar!', 'Get ready!')); espera(1300, rodada);
    d.pdh = {zona: function(){ return zona; }, solta: function(p){ var k = p === undefined ? zona : p; desde = performance.now() - k * ritmo(); solta(performance.now()); }, fase: function(){ return fase; }};   // usado nos testes
  }

  // ---------- começar cada modo ----------
  var ocupado = false;
  function pede(n, a, f){ if(ocupado) return; ocupado = true; D.rpc(n, a).then(function(r){ ocupado = false; f(r); }, function(e){ ocupado = false; erro(e); }); }
  function termina(id){ return function(g){ return D.rpc('terminar_duelo', {id_: id, golpes_: g}); }; }
  function serve(){ return C.prof() && ED && !ED.sem; }
  function contraBot(i){
    function vai(id, c){
      lutar({titulo: T('Duelo contra ', 'Duel against ') + BOTS[i].n, eu: eu(), ele: bot(i), contra: c, passo: PASSO[i] * (lenta() ? 1.6 : 1), faixa: FAIXA[i], volta: recarrega, fim: function(g, v){
        var ult = i === 6, seg = ult ? [] : [[T('Enfrentar ', 'Fight ') + BOTS[i + 1].n, function(){ SEL = i + 1; contraBot(i + 1); }]], bis = [T('Lutar de novo', 'Fight again'), function(){ contraBot(i); }];
        function monta(p){ if(v > 0){ local(Math.max(local(), i + 1)); if(ED) ED.nivel = Math.max(ED.nivel || 0, i + 1); }
          return {pontos: p, texto: v > 0 ? (ult ? T('A coroa é sua. Não sobrou bot para vencer.', 'The crown is yours. No bots left to beat.') : esc(BOTS[i].n) + T(' caiu, e o próximo nível abriu.', ' is down, and the next level is open.')) + (id ? '' : ' ' + T('Entre na sua conta para as vitórias valerem pontos.', 'Sign in so your wins earn points.')) : v < 0 ? T('Mire no centro da faixa: ali o golpe vale 100.', 'Aim for the center of the zone: that hit is worth 100.') : T('Mesma energia dos dois lados.', 'Same energy on both sides.'), botoes: v > 0 ? seg.concat([bis]).slice(0, 2) : [bis]}; }
        return id ? termina(id)(g).then(function(r){ return monta(r.pontos); }) : monta(0);
      }});
    }
    if(serve()) pede('comecar_duelo', {modo_: 'bot', nivel_: i + 1}, function(r){ vai(r.id, r.contra); });
    else vai(null, [0, 0, 0, 0, 0].map(function(){ return Math.max(8, Math.min(100, Math.round(FORCA[i] + (Math.random() + Math.random() - 1) * VAR[i]))); }));
  }
  function lenta(){ try{ return localStorage.getItem(LK + '-lenta') === '1'; }catch(_){ return false; } }
  function igual(o){ o.passo = 1400; o.faixa = .21; o.vale = true; o.eu = eu(); o.volta = recarrega; lutar(o); }   // entre pessoas, a barra é a mesma para todo mundo
  function sorteia(){
    if(D.precisa()) return;
    pede('comecar_duelo', {modo_: 'gente'}, function(r){ var q = r.rival ? pessoa(r.rival) : Object.assign(bot(2), {n: T('Ainda sem rival', 'No rival yet')});
      igual({titulo: T('Duelo contra ', 'Duel against ') + q.n, ele: q, contra: r.contra, fim: function(g, v){ return termina(r.id)(g).then(function(z){
        return {pontos: z.pontos, texto: z.gravada ? T('Você é o primeiro da fila. Quem sortear você vai enfrentar essa luta.', 'You are first in line. Whoever draws you will face this fight.') : v > 0 ? (z.pontos ? T('A sua energia passou a de ', 'Your energy beat ') + esc(q.n) + '.' : T('Vitória! As três que valem pontos hoje já foram.', 'You won! Your three scoring wins for today are used up.')) : v < 0 ? esc(q.n) + T(' levou essa.', ' took this one.') : T('Mesma energia dos dois lados.', 'Same energy on both sides.'), botoes: [[T('Sortear outro', 'Draw another'), sorteia]]}; }); }}); });
  }
  function desafia(p){
    if(D.precisa()) return;
    pede('comecar_duelo', {modo_: 'desafio', rival_: p.id}, function(r){ var q = pessoa(r.rival);
      igual({titulo: T('Desafio para ', 'Challenge to ') + q.n, ele: q, contra: null, fim: function(g){ return termina(r.id)(g).then(function(){ ALVO = null; return {titulo: T('Desafio enviado', 'Challenge sent'), texto: esc(q.n) + T(' tem 7 dias para responder. Você recebe um aviso com o resultado.', ' has 7 days to answer. You will get a notification with the result.'), botoes: []}; }); }}); });
  }
  function responde(id){
    if(D.precisa()) return;
    pede('responder_duelo', {id_: id}, function(r){ var q = pessoa(r.rival);
      igual({titulo: T('Duelo contra ', 'Duel against ') + q.n, ele: q, contra: r.contra, fim: function(g, v){ return termina(id)(g).then(function(z){ return {pontos: z.pontos, texto: v > 0 ? T('Desafio respondido com vitória.', 'Challenge answered with a win.') : v < 0 ? esc(q.n) + T(' venceu o desafio.', ' won the challenge.') : T('Mesma energia dos dois lados.', 'Same energy on both sides.'), botoes: [[T('Pedir revanche', 'Ask for a rematch'), function(){ desafia(r.rival); }]]}; }); }}); });
  }
  function porEquipe(){
    if(D.precisa()) return;
    pede('comecar_duelo', {modo_: 'equipe'}, function(r){ var e = D.eq(r.contra_equipe), q = r.rival ? pessoa(r.rival) : {n: e.n, cor: e.cor, au: 3, a: e.a};
      igual({titulo: T('Duelo de equipe', 'Team duel'), ele: q, contra: r.contra, fim: function(g){ return termina(r.id)(g).then(function(){ return {titulo: soma(g) + T(' de energia para a equipe', ' energy for your team'), texto: T('As 5 melhores lutas do dia contam. Se a sua equipe vencer, você ganha 10 pontos amanhã.', 'The 5 best fights of the day count. If your team wins, you get 10 points tomorrow.'), botoes: []}; }); }}); });
  }

  // ---------- a seção na Arena ----------
  var EL = null;
  function recarrega(){ return (C.sb() ? D.rpc('painel_duelo').then(function(r){ ED = r || {sem: true}; }, function(){ ED = {sem: true}; }) : Promise.resolve(ED = {sem: true})).then(function(){ if(C.prof() && ED.sem) ED.nivel = local(); if(!C.prof()) ED.nivel = local(); desenha(); if(C.prof()) C.atualiza(); }); }
  function desenha(){
    if(!EL) return; var foco = document.activeElement && EL.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    var N = (ED.recebidos || []).length, AB = [['bot', '<span class="dl-gg">' + T('Contra o bot', 'Against bots') + '</span><span class="dl-pp" aria-hidden="true">' + T('Bot', 'Bots') + '</span>'], ['gente', '<span class="dl-gg">' + T('Contra a galera', 'Against fans') + '</span><span class="dl-pp" aria-hidden="true">' + T('Galera', 'Fans') + '</span>' + (N ? ' <span class="dl-n">' + N + '</span>' : '')], ['equipe', '<span class="dl-gg">' + T('Duelo em equipe', 'Team duel') + '</span><span class="dl-pp" aria-hidden="true">' + T('Equipe', 'Team') + '</span>']]; if(ED.sem) AB = AB.slice(0, 1), ABA = 'bot';
    EL.innerHTML = (AB.length > 1 ? '<div class="ctabs dl-abas" role="tablist" aria-label="' + T('Tipo de duelo', 'Duel type') + '">' + AB.map(function(a){ return '<button type="button" role="tab" id="dl-' + a[0] + '" data-k="aba-' + a[0] + '" data-aba="' + a[0] + '" aria-controls="dl-p" aria-selected="' + (ABA === a[0]) + '"' + (ABA === a[0] ? '' : ' tabindex="-1"') + '>' + a[1] + '</button>'; }).join('') + '</div>' : '') +
      '<div class="panel dl-panel" id="dl-p"' + (AB.length > 1 ? ' role="tabpanel" aria-labelledby="dl-' + ABA + '"' : '') + '>' + (ABA === 'bot' ? telaBot() : ABA === 'gente' ? telaGente() : telaEquipe()) + '</div>';
    if(foco){ var f = $('[data-k="' + foco + '"]', EL); if(f) f.focus({preventScroll: true}); }
  }
  function telaBot(){
    var nv = Math.min(7, ED.nivel || 0); if(SEL < 0 || SEL > nv || SEL > 6) SEL = Math.min(6, nv); var b = BOTS[SEL];
    return '<div class="dl-esc"><div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div><ol>' + BOTS.map(function(x, i){ var tr = i > nv, ok = i < nv; return '<li class="' + (i === SEL ? 'sel' : '') + (tr ? ' tr' : '') + (ok ? ' ok' : '') + '" style="--i:' + i + ';--cor:' + x.cor + '"><button type="button" data-k="b' + i + '" data-b="' + i + '"' + (tr ? ' disabled' : '') + ' aria-pressed="' + (i === SEL) + '"><span class="dl-pe">' + figura(x.a) + '</span><span class="dl-de"><b>' + (i + 1) + '</b><i>' + esc(x.n) + '</i></span><span class="vh">' + (tr ? T('fechado', 'locked') : ok ? T('vencido', 'beaten') : T('aberto', 'open')) + '</span></button></li>'; }).join('') + '</ol></div>' +
      '<div class="dl-info"><p class="dl-nv">' + T('Nível ', 'Level ') + (SEL + 1) + T(' de 7', ' of 7') + '</p><h3>' + esc(b.n) + '</h3><p>' + b.f + '.</p><p>' + (SEL < nv ? T('Você já venceu. Lute de novo quando quiser.', 'Already beaten. Fight again whenever you like.') : T('A primeira vitória vale ', 'Your first win is worth ') + '<b>' + (SEL + 1) * 5 + T(' pontos', ' points') + '</b>.') + '</p><button type="button" class="cta" data-lutar data-k="lutar">' + T('Lutar com ', 'Fight ') + esc(b.n) + '</button><label class="dl-len"><input type="checkbox" data-lenta data-k="lenta"' + (lenta() ? ' checked' : '') + '> ' + T('Barra mais lenta', 'Slower bar') + '</label></div>';
  }
  function linha(p, dir, extra){ return '<li>' + C.avatar(p, 'sm') + '<a href="' + C.perfil(p.id) + '">' + esc(p.apelido) + '</a>' + (extra || '') + dir + '</li>'; }
  function telaGente(){
    var on = !!C.prof(), R = ED.recebidos || [], E = ED.enviados || [], U = ED.ultimos || [], S = ED.semana || [];
    return (R.length ? '<div class="dl-rec"><h3>' + (R.length === 1 ? T('Você foi desafiado', 'You have been challenged') : R.length + T(' desafios esperando você', ' challenges waiting for you')) + '</h3><ul>' + R.map(function(x){ return linha(x.quem, '<span class="dl-ac"><button type="button" class="cta" data-k="r' + x.id + '" data-resp="' + x.id + '">' + T('Lutar', 'Fight') + '</button><button type="button" class="cta ghost" data-rec="' + x.id + '">' + T('Recusar', 'Decline') + '</button></span>'); }).join('') + '</ul></div>' : '') +
      '<div class="dl-g"><div><h3>' + T('Escolha o seu rival', 'Choose your rival') + '</h3><p>' + T('Você enfrenta a última luta gravada da pessoa, então ninguém precisa estar online. As três primeiras vitórias do dia valem 10 pontos cada.', 'You face the last recorded fight of that person, so nobody has to be online. Your first three wins of the day are worth 10 points each.') + (on ? ' ' + (ED.valem ? T(ED.valem === 1 ? 'Falta 1 hoje.' : 'Faltam ' + ED.valem + ' hoje.', ED.valem + ' left today.') : T('As de hoje já foram.', 'Today\'s are used up.')) : '') + '</p>' +
      '<p class="crow"><button type="button" class="cta" data-sorteia data-k="sorteia">' + T('Sortear rival', 'Draw a rival') + '</button></p>' +
      (ALVO ? '<div class="dl-alvo">' + C.avatar(ALVO, '') + '<p>' + T('Desafiar ', 'Challenge ') + '<b>' + esc(ALVO.apelido) + '</b>?</p><button type="button" class="cta" data-desafia data-k="desafia">' + T('Lutar e enviar', 'Fight and send') + '</button></div>' : '') +
      '<label class="dl-bus" for="dl-q">' + T('Ou desafie alguém pelo apelido', 'Or challenge someone by nickname') + '</label><input id="dl-q" data-k="q" type="search" autocomplete="off" maxlength="24" placeholder="' + T('Digite o apelido', 'Type the nickname') + '"><ul class="dl-res" aria-live="polite"></ul>' +
      (E.length ? '<h4>' + T('Desafios que você enviou', 'Challenges you sent') + '</h4><ul class="dl-li">' + E.map(function(x){ return linha(x.quem, '<span class="dl-st">' + (x.recusado ? T('Recusou', 'Declined') : T('Esperando resposta', 'Waiting for an answer')) + '</span>'); }).join('') + '</ul>' : '') +
      (U.length ? '<h4>' + T('Suas últimas lutas', 'Your latest fights') + '</h4><ul class="dl-li">' + U.map(function(x){ return linha(x.quem, '<span class="dl-pl ' + (x.vitoria > 0 ? 'v' : x.vitoria < 0 ? 'd' : '') + '"><b>' + (x.vitoria > 0 ? T('Vitória', 'Win') : x.vitoria < 0 ? T('Derrota', 'Loss') : T('Empate', 'Tie')) + '</b> ' + x.meu + ' × ' + x.dele + '</span>'); }).join('') + '</ul>' : '') + '</div>' +
      '<div class="dl-sem"><h3>' + T('Vitórias da semana', 'Wins this week') + '</h3>' + (S.length ? '<ol>' + S.map(function(x, i){ return '<li' + (C.prof() && C.prof().id === x.quem.id ? ' class="me"' : '') + '><b>' + (i + 1) + '</b>' + C.avatar(x.quem, 'sm') + '<a href="' + C.perfil(x.quem.id) + '">' + esc(x.quem.apelido) + '</a><span>' + x.vitorias + '</span></li>'; }).join('') + '</ol>' + (ED.eu && ED.eu.pos > 5 ? '<p>' + T('Você está em ', 'You are number ') + ED.eu.pos + T('º, com ', ', with ') + ED.eu.vitorias + (ED.eu.vitorias == 1 ? T(' vitória', ' win') : T(' vitórias', ' wins')) + '.</p>' : '') : '<p>' + T('Ninguém venceu ainda nesta semana. O primeiro lugar está livre.', 'No wins yet this week. First place is up for grabs.') + '</p>') + '<p class="anota">' + T('Zera toda segunda.', 'Resets every Monday.') + '</p></div></div>';
  }
  function telaEquipe(){
    var t = ED.equipe; if(!t) return '<div class="dl-seq"><h3>' + T('Cada dia, uma equipe contra outra', 'Every day, one team against another') + '</h3><p>' + T('Cada pessoa luta uma vez por dia, e as 5 melhores lutas de cada equipe são somadas. Quem lutou pela equipe vencedora ganha 10 pontos.', 'Everyone fights once a day, and the 5 best fights of each team are added up. Everyone who fought for the winning team gets 10 points.') + '</p><p class="crow">' + (C.prof() ? '<a class="cta" href="#equipes">' + T('Escolher a minha equipe', 'Choose my team') + '</a>' : '<button type="button" class="cta" data-entra>' + T('Entrar para lutar', 'Sign in to fight') + '</button>') + '</p></div>';
    var a = D.eq(t.minha), b = D.eq(t.rival), s = t.forca + t.contra, pc = s ? Math.max(12, Math.min(88, t.forca / s * 100)) : 50;
    function lado(e, f, L, k){ L = L || []; return '<div class="dl-t ' + k + '" style="--cor:' + e.cor + '"><span class="dl-tf">' + figura(e.a) + '</span><div><b>' + esc(e.n) + '</b><strong>' + num(f) + '</strong></div><ol>' + [0, 1, 2, 3, 4].map(function(i){ return L[i] ? '<li>' + C.avatar(L[i].quem, 'sm') + '<span>' + esc(L[i].quem.apelido) + '</span><b>' + L[i].forca + '</b></li>' : '<li class="vz"><span>' + T('Vaga aberta', 'Open spot') + '</span></li>'; }).join('') + '</ol></div>'; }
    return '<div class="dl-eq" style="--p:' + pc + '%;--ca:' + a.cor + ';--cb:' + b.cor + '"><div class="dl-cabo" role="img" aria-label="' + esc(a.n) + ' ' + t.forca + ', ' + esc(b.n) + ' ' + t.contra + '"><i></i></div>' + lado(a, t.forca, t.nossos, 'a') + lado(b, t.contra, t.deles, 'b') + '</div><div class="dl-ep"><p>' + (t.jogou === null || t.jogou === undefined ? T('Contam as 5 melhores lutas do dia. Você tem uma luta por dia para somar.', 'The 5 best fights of the day count. You get one fight a day to add.') : T('Você somou ', 'You added ') + '<b>' + t.jogou + '</b>' + T(' de energia hoje. O dia fecha à meia-noite, no horário de Brasília.', ' energy today. The day closes at midnight, Brasília time.')) + (t.ontem ? ' ' + T('Ontem, contra ', 'Yesterday, against ') + esc(D.eq(t.ontem.rival).n) + ', ' + (t.ontem.vitoria > 0 ? T('a sua equipe venceu.', 'your team won.') : t.ontem.vitoria < 0 ? T('a sua equipe perdeu.', 'your team lost.') : T('deu empate.', 'it was a tie.')) : '') + '</p>' + (t.jogou === null || t.jogou === undefined ? '<button type="button" class="cta" data-equipe data-k="equipe">' + T('Lutar pela equipe', 'Fight for your team') + '</button>' : '') + '</div>';
  }
  var tq = 0;
  function procura(v){
    var ul = $('.dl-res', EL), q = v.trim().replace(/[%_\\]/g, ''); clearTimeout(tq); if(q.length < 2){ ul.innerHTML = ''; return; }
    tq = setTimeout(function(){ C.sb().from('profiles').select('id,apelido,avatar,avatar_cfg,pontos,apoiador,admin,itens,equipe').ilike('apelido', q + '%').limit(6).then(function(r){
      var L = (r.data || []).filter(function(x){ return !C.prof() || x.id !== C.prof().id; }); if(!document.contains(ul)) return; ul.innerHTML = L.length ? L.map(function(x){ return linha(x, '<button type="button" class="cta" data-quem="' + x.id + '">' + T('Desafiar', 'Challenge') + '</button>'); }).join('') : '<li class="vz">' + T('Ninguém com esse apelido.', 'Nobody with that nickname.') + '</li>'; ul.L = L; }); }, 250);
  }
  function abre(el){
    if(EL === el) return desenha(); EL = el;
    el.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return; var s = b.dataset;
      if(s.aba){ ABA = s.aba; desenha(); } else if(s.b !== undefined){ SEL = +s.b; desenha(); } else if('lutar' in s) contraBot(SEL); else if('sorteia' in s) sorteia(); else if('desafia' in s) desafia(ALVO); else if(s.resp) responde(+s.resp);
      else if(s.rec){ b.disabled = true; D.rpc('recusar_duelo', {id_: +s.rec}).then(recarrega, erro); } else if('equipe' in s) porEquipe(); else if('entra' in s) D.precisa(); else if(s.quem){ var p = ($('.dl-res', EL).L || []).filter(function(x){ return x.id === s.quem; })[0]; if(p) desafia(p); }
    });
    el.addEventListener('input', function(e){ if(e.target.id === 'dl-q') procura(e.target.value); });
    el.addEventListener('change', function(e){ if('lenta' in e.target.dataset) try{ localStorage.setItem(LK + '-lenta', e.target.checked ? '1' : '0'); }catch(_){} });
    el.addEventListener('keydown', function(e){ if(e.target.getAttribute('role') !== 'tab' || !/^Arrow(Left|Right)$/.test(e.key)) return; var L = $$('[role=tab]', el), i = L.indexOf(e.target), n = L[(i + (e.key === 'ArrowRight' ? 1 : L.length - 1)) % L.length]; ABA = n.dataset.aba; desenha(); $('[data-aba=' + ABA + ']', el).focus(); });
    var m = /^#duelo=([0-9a-f-]{8,36}|u\d)$/.exec(location.hash);
    recarrega().then(function(){
      if(ED.sem) return; if((ED.recebidos || []).length && /^#duelo/.test(location.hash)){ ABA = 'gente'; desenha(); }
      if(m && C.sb()) C.sb().from('profiles').select('id,apelido,avatar,avatar_cfg,pontos,apoiador,admin,itens,equipe').eq('id', m[1]).maybeSingle().then(function(r){ if(!r.data || (C.prof() && C.prof().id === r.data.id)) return; ALVO = r.data; ABA = 'gente'; desenha(); var s = el.closest('section'); if(s) s.scrollIntoView(); });
    });
  }
  window.PDHDuelo = {abre: abre, recarrega: recarrega};
})();
