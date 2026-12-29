/* PRO Dragon Hub: Arena. Jogos diários, esferas da semana, equipes, torneio, avisos, cartão para compartilhar e instalação do app.
   Usa o que o comunidade.js deixa em window.PDHC. Pontos e prêmios são decididos no banco; aqui só aparece o resultado. */
(function(){
  var C = window.PDHC, P = window.PDH || {}; if(!C) return;
  var PT = C.PT, ROOT = P.root || '', LG = PT ? 0 : 1, A = window.PDHAV, esc = C.esc, num = C.num;
  function T(a, b){ return PT ? a : b; }
  function $(s, r){ return (r || document).querySelector(s); }
  function rpc(n, a){ return C.sb().rpc(n, a || {}).then(function(r){ if(r.error) throw r.error; return r.data; }); }
  // ---------- dia no fuso de Brasília ----------
  var HOJE = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
  var DIA = Math.round(Date.parse(HOJE + 'T00:00:00Z') / 864e5), SEM = (DIA + 3) % 7 + 1, SEG = DIA - SEM + 1;   // SEM: 1 = segunda, 7 = domingo
  function semente(n){ n = Math.imul(n ^ 0x9e3779b9, 2654435761) >>> 0; return function(){ n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; }
  function embaralha(l, s){ var r = semente(s), a = l.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var GENTE = (window.AVATARES || []).filter(function(x){ return x.img && x.f; }), PORK = {}; GENTE.forEach(function(x){ PORK[x.k] = x; });
  function foto(x, cls, cheia){
    var g = x.g || x.img, p = /-s\.webp/.test(x.img) && !cheia ? ' srcset="' + esc(x.img) + ' 640w, ' + esc(g) + ' 1280w" sizes="auto, (max-width:700px) 60vw, 460px"' : '';
    return '<img loading="lazy" decoding="async" class="' + (cls || '') + (/hqdefault/.test(x.g || '') ? ' hq43' : '') + '"' + p + ' src="' + esc(g) + '" onerror="this.onerror=null;this.className=\'\';this.removeAttribute(\'srcset\');this.src=\'' + esc(x.img) + '\'" alt="" style="object-position:' + esc(x.pos) + '">';
  }
  function capa(u){ return '<img loading="lazy" decoding="async"' + (/hqdefault/.test(u) ? ' class="hq43"' : '') + ' src="' + esc(u) + '" alt="">'; }
  function aviso(txt, ruim){
    var b = $('.toasts') || document.body.appendChild(Object.assign(document.createElement('div'), {className: 'toasts'})); b.setAttribute('role', 'status');
    var t = document.createElement('div'); t.className = 'toast' + (ruim ? ' ruim' : ''); t.textContent = txt; b.appendChild(t); setTimeout(function(){ t.classList.add('sai'); setTimeout(function(){ t.remove(); }, 400); }, 4200);
  }
  function falhou(e){ aviso(e && e.code === '42501' && /suspensa/.test(e.message || '') ? T('A sua conta está suspensa por enquanto.', 'Your account is suspended for now.') : (e && /já|Faltam|Ainda|Faça/.test(e.message || '') && PT) ? e.message : T('Não deu certo agora. Atualize a página e tente de novo.', 'That did not work. Refresh the page and try again.'), true); }
  function precisa(){ if(C.prof()) return false; aviso(T('Entre na sua conta para jogar e ganhar pontos.', 'Sign in to play and earn points.')); setTimeout(C.login, 900); return true; }
  function nomePeca(id){ if(!id || !A) return ''; var q = id.split(':'), l = A.CAT[q[0]].byGender.M, o = l.filter(function(x){ return x.id === q[1]; })[0]; return o ? o.n : ''; }
  function figPeca(id, cls){ var q = id.split(':'), c = {v: 6, sexo: 'M', pele: 'p2', cabelo: 'h36', rosto: 'r5', roupa: 't2', calca: 'c2'}; c[q[0]] = q[1]; return '<span class="' + (cls || 'apeca') + '">' + A.svg(c, q[0] === 'acessorio' ? {bust: true, big: true} : {mini: true}) + '</span>'; }
  var ME = null;   // resumo do dia que vem do banco
  // última cena da pessoa (boneco, nível e sequência), guardada no navegador: aparece na hora e o servidor atualiza por cima
  var CENA = 'pdh-cena', FIGS = [];
  try{ [['c', '@@C@@'], ['b', '@@B@@']].forEach(function(x){ var f = JSON.parse(localStorage.getItem('pdh-fig-' + x[0]) || 'null'); if(f) FIGS.push([f.d, x[1]]); }); }catch(_){}
  function limpo(h){ return h.replace(/ data-vem="\d+"/g, ''); }
  function tira(){
    if(!C.prof()) return; var o = {d: HOJE, l: PT ? 1 : 0, r: ROOT};
    ['eu', 'capsula'].forEach(function(k){ var e = $('[data-a-' + k + ']'); if(!e || !e.innerHTML) return; var h = limpo(e.innerHTML); FIGS.forEach(function(f){ h = h.split(f[0]).join(f[1]); }); if(h.length < 60000) o[k] = [h, e.className, e.getAttribute('style') || '']; });
    if(!o.capsula) return; try{ var a = JSON.parse(localStorage.getItem(CENA) || 'null'); if(a && a.d === o.d && a.l === o.l && a.r === o.r && !o.eu) o.eu = a.eu; localStorage.setItem(CENA, JSON.stringify(o)); }catch(_){}
  }
  (function(){
    if(!document.documentElement.classList.contains('conta')) return; var o; try{ o = JSON.parse(localStorage.getItem(CENA) || 'null'); }catch(_){}
    if(!o || o.d !== HOJE || o.r !== ROOT || o.l !== (PT ? 1 : 0)) return;
    ['eu', 'capsula'].forEach(function(k){ var e = $('[data-a-' + k + ']'), x = o[k]; if(!e || !x) return; var h = x[0]; FIGS.forEach(function(f){ h = h.split(f[1]).join(f[0]); }); if(/@@[BC]@@/.test(h)) return; e.innerHTML = h; e.className = x[1]; if(x[2]) e.setAttribute('style', x[2]); e._h = limpo(e.innerHTML); e.inert = true; e.hidden = false; });
  })();
  function carrega(){ var d1 = C.dia1 && C.dia1(); return C.prof() ? (d1 || rpc('meu_dia')).then(function(d){ ME = d; }, function(){ ME = null; }) : Promise.resolve(); }

  // ---------- desenhos próprios ----------
  var CAPI = '<img class="capi" src="' + ROOT + 'assets/av/capsula-mini.webp" alt="" width="17" height="26">';
  var EQ = [
    {k: 'saiyajins', n: T('Saiyajins', 'Saiyans'), cor: '#ffb81c', a: {v: 6, sexo: 'M', pele: 'p2', cabelo: 'h27', rosto: 'r0', roupa: 't19', calca: 'c12'}},
    {k: 'namek', n: T('Namekuseijins', 'Namekians'), cor: '#5fd35a', a: {v: 6, sexo: 'M', pele: 'p7', cabelo: 'h0', rosto: 'r3', roupa: 't18', calca: 'c12', acessorio: 'a33'}},
    {k: 'deuses', n: T('Deuses', 'Gods'), cor: '#b98bff', a: {v: 6, sexo: 'F', pele: 'p10', cabelo: 'h9', rosto: 'r4', roupa: 't13', calca: 'c10', acessorio: 'a10'}},
    {k: 'androides', n: T('Androides', 'Androids'), cor: '#46c8ff', a: {v: 6, sexo: 'F', pele: 'p1', cabelo: 'h23', rosto: 'r1', roupa: 't17', calca: 'c5'}}
  ];
  function eq(k){ return EQ.filter(function(x){ return x.k === k; })[0]; }
  function eqIcone(k){ var x = eq(k); return x ? '<span class="eqi" title="' + esc(T('Equipe ', 'Team ') + x.n) + '">' + C.emb3('e-' + k) + '<span class="vh">' + esc(T('Equipe ', 'Team ') + x.n) + '</span></span>' : ''; }
  C.equipe = eqIcone;

  // ---------- batalha do dia ----------
  var DUPLAS = [['goku', 'vegeta'], ['gogeta', 'vegetto'], ['broly', 'gohan'], ['beerus', 'whis'], ['freeza', 'majin-boo'], ['caulifla', 'gohan'], ['zeno', 'daishinkan'], ['gomah', 'freeza'], ['goku', 'broly'], ['vegeta', 'freeza'], ['whis', 'daishinkan'], ['vegetto', 'beerus'], ['gohan', 'majin-boo'], ['gogeta', 'broly'], ['caulifla', 'vegeta'], ['shenlong', 'zeno'], ['goku', 'beerus'], ['gomah', 'majin-boo'], ['vegetto', 'broly'], ['gohan', 'freeza'], ['goku', 'gohan']].filter(function(d){ return PORK[d[0]] && PORK[d[1]]; });
  function dupla(dia){ return DUPLAS[((dia % DUPLAS.length) + DUPLAS.length) % DUPLAS.length].map(function(k){ return PORK[k]; }); }
  function placar(){ return C.sb() ? rpc('placar_batalha').then(function(l){ var o = {}; (l || []).forEach(function(x){ var d = Math.round(Date.parse(x.dia + 'T00:00:00Z') / 864e5); o[d] = o[d] || [0, 0]; o[d][x.lado] = +x.votos; }); return o; }, function(){ return {}; }) : Promise.resolve({}); }
  var VOTEI = false;
  function batalha(el){
    var D = dupla(DIA), O = dupla(DIA - 1);
    placar().then(function(pl){
      var v = ME && ME.batalha, votou = v === 0 || v === 1, a = pl[DIA] || [0, 0], tot = a[0] + a[1], pc = tot ? Math.round(a[0] / tot * 100) : 50, b = pl[DIA - 1], lin = Math.max(24, Math.min(76, pc)), anima = VOTEI; VOTEI = false;
      el.innerHTML = '<div class="panel"><div class="btl' + (votou ? ' votou' : '') + '" style="--p:' + (votou && !anima ? lin : 50) + '%">' + D.map(function(x, i){ var q = i ? 100 - pc : pc;
        return '<button type="button" class="bl l' + i + (v === i ? ' meu' : '') + '" data-lado="' + i + '"' + (votou ? ' disabled' : '') + '>' + foto(x) + '<span class="bt"><span class="bn">' + esc(x.n) + '</span>' + (votou ? '<span class="bp">' + q + '%</span>' : '<span class="cta">' + T('Votar', 'Vote') + '</span>') + '</span></button>'; }).join('') + '<span class="bvs" aria-hidden="true">VS</span></div>' +
        '<div class="btlr"><p>' + (votou ? T('Você votou em ', 'You voted for ') + '<b>' + esc(D[v].n) + '</b>. ' + T(num(tot) + (tot === 1 ? ' voto' : ' votos') + ' até agora, e o resultado sai amanhã.', num(tot) + (tot === 1 ? ' vote' : ' votes') + ' so far. The result comes out tomorrow.') : T('Quem vence essa luta? Vote para ver o placar e ganhar 5 pontos.', 'Who wins this fight? Vote to see the score and earn 5 points.')) + '</p>' +
        (b && b[0] + b[1] ? '<p><b>' + T('Ontem:', 'Yesterday:') + '</b> ' + (b[0] === b[1] ? T('empate entre ', 'a tie between ') + esc(O[0].n) + T(' e ', ' and ') + esc(O[1].n) : esc(O[b[0] > b[1] ? 0 : 1].n) + T(' venceu ', ' beat ') + esc(O[b[0] > b[1] ? 1 : 0].n) + T(' com ', ' with ') + Math.round(Math.max(b[0], b[1]) / (b[0] + b[1]) * 100) + '%') + '.</p>' : '') + '</div></div>';
      if(anima) requestAnimationFrame(function(){ requestAnimationFrame(function(){ $('.btl', el).style.setProperty('--p', lin + '%'); }); });
      el.querySelectorAll('[data-lado]').forEach(function(bt){ bt.addEventListener('click', function(){ if(precisa()) return; el.querySelectorAll('[data-lado]').forEach(function(x){ x.disabled = true; }); rpc('votar_batalha', {lado: +bt.dataset.lado}).then(function(){ VOTEI = true; aviso(T('Voto contado! +5 pontos.', 'Vote counted! +5 points.')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); }); });
    });
  }
  function eu(el){
    var p = C.prof(); el.inert = false; el.hidden = !p; if(!p){ el.innerHTML = ''; el._h = null; return; } var f = C.faixa(p), h;
    el.className = 'eu n' + f.i; el.style.setProperty('--cor', f.cor);
    h = '<div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div><div class="luta" aria-hidden="true"><span class="aura"></span><img class="chao" src="' + ROOT + 'assets/av/arena' + f.i + '.webp" alt="" width="1120" height="444"><span class="pfig" data-u="' + esc(p.id) + '">' + f.fig + '</span></div><div class="eu-t"><a href="' + ROOT + P.profile + '">' + esc(p.apelido) + '</a>' + f.selos + '<div class="feixe"><span style="--w:' + f.pct + '%"></span></div><p>' + f.falta + '</p></div>';
    var mol = document.createElement('div'); mol.innerHTML = limpo(h); if(el._h !== mol.innerHTML){ el.innerHTML = h; el._h = mol.innerHTML; }
  }
  // na capa: o quiz primeiro, depois a batalha e o guerreiro do dia, com os pontos à vista
  function jogos(el){
    var L = []; try{ L = JSON.parse(el.dataset.aJogos); }catch(_){} var q = fase(L), D = dupla(DIA), v = ME && ME.batalha, votou = v === 0 || v === 1, g = gler(), ok = !!(g.fim || (ME && ME.guerreiro));
    function t(u, img, nome, txt, pts, feito, cls){ return '<a class="wikitile arte jg' + (feito ? ' feito' : '') + (cls || '') + '" href="' + ROOT + u + '">' + img + '<span class="jgp">' + (feito ? T('Feito', 'Done') : pts) + '</span><b>' + nome + '</b><small>' + txt + '</small></a>'; }
    el.innerHTML = t(licao().u, capa(q.at[3]), T('Quiz de Dragon Ball', 'Dragon Ball quiz'), q.fim ? T('Você passou todas as fases. Revise uma hoje.', 'You cleared every stage. Replay one today.') : T('Fase ', 'Stage ') + (q.cur + 1) + T(' de ', ' of ') + L.length + ': ' + esc(q.at[2]), ME && ME.licao ? '' : T('Fase de hoje', 'Today\'s stage'), ME && ME.licao) +
      t(P.arena + '#batalha', '<span class="duo">' + foto(D[0]) + foto(D[1]) + '</span>', esc(D[0].n) + T(' ou ', ' or ') + esc(D[1].n) + '?', votou ? T('Você votou em ', 'You voted for ') + esc(D[v].n) : T('Vote em quem vence a batalha de hoje', 'Vote for the winner of today\'s battle'), T('5 pontos', '5 points'), votou) +
      (ALVO ? t(P.arena + '#guerreiro', '<span class="dz" style="--o:' + esc(ALVO.pos) + '">' + foto(ALVO) + '</span>', T('Quem é esse guerreiro?', 'Who is this fighter?'), ok ? T('Amanhã tem outro', 'Another one comes tomorrow') : T('Adivinhe pela foto, com cinco chances', 'Guess from the picture, with five tries'), T('até 20 pontos', 'up to 20 points'), ok) : '');
  }
  // em que fase da trilha a pessoa está
  function fase(L){
    var ok = {}, n = 0, cur = -1; ((ME && ME.fases) || []).forEach(function(x){ ok[x] = 1; }); try{ JSON.parse(localStorage.getItem('pdh-trilha-ok') || '[]').forEach(function(x){ ok[x] = 1; }); }catch(_){}
    L.forEach(function(x, i){ if(ok[x[0]]) n++; else if(cur < 0) cur = i; }); return {n: n, cur: cur, fim: cur < 0, at: L[cur < 0 ? L.length - 1 : cur]};
  }

  // ---------- quem é esse guerreiro ----------
  var ZOOM = [4.6, 3.3, 2.4, 1.7, 1.25, 1], ALVO = GENTE.length ? embaralha(GENTE, Math.floor(DIA / GENTE.length) + 77)[DIA % GENTE.length] : null, GK = 'pdh-guerreiro';
  function gler(){ try{ var g = JSON.parse(localStorage.getItem(GK) || 'null'); if(g && g.d === DIA) return g; }catch(_){} return {d: DIA, e: [], fim: 0}; }
  function guerreiro(el){
    if(!ALVO){ el.hidden = true; return; }
    var g = gler(); if(ME && ME.guerreiro && !g.fim) g.fim = ME.guerreiro.tentativa > 0 ? 1 : 2;
    var n = g.e.length, certo = g.fim === 1, f = ALVO.f, dicas = f.slice().reverse().map(function(x){ return '<b>' + esc(x[LG]) + ':</b> ' + esc(x[2 + LG]); }).concat([esc(ALVO.d[LG]).split(ALVO.n).join('?????')]).slice(0, 4);
    el.innerHTML = '<div class="gfoto"><span class="gzoom" style="--z:' + (g.fim ? 1 : ZOOM[n]) + ';--o:' + esc(ALVO.pos) + '">' + foto(ALVO, '', 1) + '</span>' + (g.fim ? '<span class="gnome">' + esc(ALVO.n) + '</span>' : '<span class="gtent">' + T('Tentativa ', 'Try ') + (n + 1) + T(' de 5', ' of 5') + '</span>') + '</div>' +
      (g.fim ? '<div class="gfim"><p class="' + (certo ? 'ok' : 'no') + '">' + (certo ? T('Acertou!', 'You got it!') : T('Não foi dessa vez. Era ', 'Not this time. It was ') + esc(ALVO.n) + '.') + '</p><p class="crow"><a class="cta" href="' + ROOT + ALVO.u[LG] + '">' + T('Ver a ficha', 'See the profile') + '</a><button type="button" class="cta ghost" data-gshare>' + T('Desafiar um amigo', 'Challenge a friend') + '</button></p><p class="anota">' + T('Guerreiro novo todo dia, à meia-noite.', 'A new fighter every day at midnight, Brasília time.') + '</p></div>' :
      (n ? '<ul class="gdicas">' + dicas.slice(0, n).map(function(d){ return '<li>' + d + '</li>'; }).join('') + '</ul>' : '<p class="anota">' + T('A foto abre um pouco a cada erro, e aparece uma dica. Quanto antes acertar, mais pontos.', 'The picture opens up a little with each miss, and you get a hint. The sooner you get it, the more points.') + '</p>') +
      '<div class="gops">' + GENTE.map(function(x){ var er = g.e.indexOf(x.k) >= 0; return '<button type="button" data-g="' + x.k + '"' + (er ? ' disabled class="er"' : '') + '>' + esc(x.n) + '</button>'; }).join('') + '</div>');
    function fecha(t){
      g.fim = t ? 1 : 2; g.t = t; localStorage.setItem(GK, JSON.stringify(g));
      if(!C.prof()){ guerreiro(el); if(t) aviso(T('Acertou! Entre na sua conta para os próximos valerem pontos.', 'You got it! Sign in so the next ones earn points.')); return; }
      rpc('jogar_guerreiro', {tentativa: t}).then(function(p){ if(p) aviso(T('Acertou! +' + p + ' pontos.', 'You got it! +' + p + ' points.')); return tudo(); }).catch(falhou);
    }
    el.querySelectorAll('[data-g]').forEach(function(b){ b.addEventListener('click', function(){
      if(b.dataset.g === ALVO.k){ fecha(g.e.length + 1); return; }
      g.e.push(b.dataset.g); try{ localStorage.setItem(GK, JSON.stringify(g)); }catch(_){}
      if(g.e.length >= 5) fecha(0); else { guerreiro(el); var pr = $('.gops button:not(:disabled)', el); if(pr) pr.focus({preventScroll: true}); }
    }); });
    var s = $('[data-gshare]', el); if(s) s.addEventListener('click', function(){
      var t = T('Quem é esse guerreiro? ', 'Who is this fighter? ') + (certo ? (g.e.length + 1) + '/5 ' : 'X/5 ') + g.e.map(function(){ return '🟧'; }).join('') + (certo ? '🟩' : '') + T('\nTenta você: ', '\nYour turn: ') + location.href.split('#')[0] + '#guerreiro';
      if(navigator.share) navigator.share({text: t}).catch(function(){}); else { try{ navigator.clipboard.writeText(t); aviso(T('Resultado copiado. É só colar.', 'Result copied. Just paste it.')); }catch(_){} }
    });
  }

  // ---------- cápsula diária ----------
  // a lição de hoje: a próxima fase da trilha; quem já passou todas revisa uma, que muda a cada dia
  function licao(){
    var o = $('[data-a-jogos],[data-a-trilha],[data-fases]'), L = []; try{ L = JSON.parse(o.dataset.aJogos || o.dataset.aTrilha || o.dataset.fases); }catch(_){}
    if(!L.length) return {u: P.trail}; var q = fase(L); return q.fim ? {u: L[DIA % L.length][1], rev: 1} : {u: q.at[1]};
  }
  function capsula(el){ el.inert = false;
    var lic = !!(ME && (ME.licao === undefined || ME.licao)), LQ = licao(), QA = function(t, k){ return '<a class="cta" href="' + ROOT + LQ.u + '"' + (k || '') + '>' + t + '</a>'; };   // banco sem a v43: vale a regra antiga
    var of = ME ? ME.ofensiva : 0, ab = ME && ME.capsula, passo = ME && ME.ativo ? (of - 1) % 7 + 1 : of % 7 + 1, h = '', IMG = function(i){ return '<img src="' + ROOT + 'assets/av/capsula' + (i === 7 ? 2 : 1) + '.webp" alt="" width="192" height="400" draggable="false">'; };
    var LT = [], oT = $('[data-a-jogos],[data-a-trilha],[data-fases]'); try{ LT = JSON.parse(oT.dataset.aJogos || oT.dataset.aTrilha || oT.dataset.fases); }catch(_){}
    var QF = LT.length ? fase(LT) : {n: 0, cur: 0, fim: false}, hj = QF.fim ? LT.length : lic && ME && ME.licao !== undefined ? Math.max(0, QF.cur - 1) : QF.cur, TIT = LT[hj] ? esc(LT[hj][2]) : '', eu0 = C.prof(), Y = [58, 30, 58, 30, 58, 30, 50];
    var num1 = function(i){ var f = hj + i - passo; return f < 0 || f >= LT.length ? '' : f + 1; }, rota = function(m){ return Y.slice(0, m).map(function(y, k){ var x = 50 + k * 100; return k ? 'C' + (x - 50) + ' ' + Y[k - 1] + ' ' + (x - 50) + ' ' + y + ' ' + x + ' ' + y : 'M' + x + ' ' + y; }).join(''); }, cam = rota(7);
    for(var i = 1; i <= 7; i++){
      var foi = i < passo || (ab && i === passo), eh = i === passo && !ab, st = ' style="--i:' + (i - 1) + ';--y:' + Y[i - 1] + '%"', FN = num1(i), LB = i === passo ? '<em>' + T('Hoje', 'Today') + '</em>' : i === 7 ? '<em>' + T('Dia 7', 'Day 7') + '</em>' : '', EU = i === passo ? '<span class="tri-eu" aria-hidden="true">' + (eu0 ? C.avatar(eu0, 'sm') : C.esfera(4)) + '</span>' : '', CK = '<svg class="tri-k" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.600 4.600L19 7.500"/></svg>', BL = '<b' + (i === passo ? '' : ' aria-hidden="true"') + '>' + i + '</b>';
      h += eh && !lic ? '<a class="cps agora presa" href="' + ROOT + LQ.u + '"' + st + ' aria-label="' + T('Dia ' + i + ' da sequência. Jogar a fase de hoje: ', 'Day ' + i + " of your streak. Play today's stage: ") + (FN ? T('fase ', 'stage ') + FN : T('revisão', 'replay')) + '">' + EU + BL + (i === 7 ? '<img class="tri-o" src="' + ROOT + 'assets/av/capsula2.webp" alt="" width="192" height="400">' : '') + LB + '</a>' : eh ? '<button type="button" class="cps agora"' + st + ' aria-label="' + T('Abrir a cápsula de hoje, dia ', "Open today's capsule, day ") + i + '">' + IMG(i) + LB + '<span class="fumo" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function(k){ return '<i style="--a:' + k * 40 + 'deg;--d:' + (k % 3) + '"></i>'; }).join('') + '</span></button>' : '<span class="cps ' + (foi ? 'foi' : 'fut') + (i === 7 ? ' ouro' : '') + '"' + st + '>' + (foi ? (i === passo ? EU : '') + CK : i === 7 ? IMG(7) : BL) + '<span class="vh">' + T('Dia ', 'Day ') + i + (foi ? T(', feito', ', done') : T(', ainda fechado', ', still locked')) + '</span>' + LB + '</span>';
    }
    var seq = of ? '<p class="seq"><b>' + of + '</b><span>' + (of === 1 ? T('dia seguido', 'day in a row') : T('dias seguidos', 'days in a row')) + (ME && ME.recorde > of ? '<small>' + T('Seu recorde: ', 'Your best: ') + ME.recorde + '</small>' : '') + '</span></p>' : '<h3>' + T('Uma fase por dia, um prêmio', 'One stage a day, one prize') + '</h3>';
    el.innerHTML = '<div class="panel caps' + (eu0 ? '' : ' vis') + '"><div class="caso tri"><svg class="tri-l" viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + cam + '"/>' + (passo > 1 ? '<path class="on" d="' + rota(passo) + '"/>' : '') + '</svg>' + h + '</div><div class="capt">' + (ab && ab.item ? figPeca(ab.item) : '') + seq + (ab ? '<p>' + (ab.pontos ? T('Hoje saíram ', 'Today you got ') + '<b>' + ab.pontos + ' ' + T('pontos', 'points') + '</b>' : T('Cápsula de hoje aberta', 'Today\'s capsule is open')) + (ab.item ? T(' e uma peça nova: ', ' and a new item: ') + '<b>' + esc(nomePeca(ab.item)) + '</b>' : '') + '. ' + T('Volte amanhã para a próxima parada.', 'Come back tomorrow for the next stop.') + '</p>' + (QF.fim ? '' : QA(T('Adiantar a fase ', 'Get ahead: stage ') + (QF.cur + 1), ' data-mais')) :
      !lic ? '<p>' + (TIT ? '<b class="tri-f">' + T('Fase ', 'Stage ') + (hj + 1) + T(' de ', ' of ') + LT.length + '</b><span class="tri-n">' + TIT + '</span>' : '') + (passo === 7 ? T('Hoje é a dourada: 100 pontos e uma peça de avatar que só sai aqui. ', 'Today is the golden one: 100 points and an avatar item you can only get here. ') : '') + T('Acerte 7 de 10 e a cápsula de hoje abre', 'Get 7 of 10 right and today\'s capsule opens') + (of ? T('. Assim a sua ofensiva continua.', '. That keeps your streak going.') : T('. No sétimo dia seguido vem a dourada, com 100 pontos e uma peça de avatar.', '. Day seven in a row brings the golden one, with 100 points and an avatar item.')) + '</p>' + QA(LQ.rev ? T('Revisar uma fase', 'Replay a stage') : T('Jogar a fase ', 'Play stage ') + (hj + 1)) :
      '<p>' + (passo === 7 ? T('Fase vencida! Hoje é a dourada: 100 pontos e uma peça de avatar que só sai aqui.', 'Lesson done. Today is the golden one: 100 points and an avatar item you can only get here.') : T('Fase de hoje vencida! A cápsula está liberada, com 10 a 80 pontos.', 'Today\'s stage is cleared! The capsule is unlocked, with 10 to 80 points.')) + '</p><button type="button" class="cta" data-abre>' + T('Abrir a cápsula de hoje', 'Open today\'s capsule') + '</button>') + '</div></div>';
    function abre(){
      if(precisa()) return; var bx = $('.caps', el), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, t0 = Date.now(); if(bx.classList.contains('abrindo')) return; bx.classList.add('abrindo');
      rpc('abrir_capsula').then(function(r){
        setTimeout(function(){ bx.classList.add('pou'); setTimeout(function(){ aviso('+' + r.pontos + ' ' + T('pontos', 'points') + (r.item ? T(' e peça nova: ', ' and a new item: ') + nomePeca(r.item) : '') + '!'); tudo(); }, calmo ? 0 : 620); }, calmo ? 0 : Math.max(0, 520 - (Date.now() - t0)));
      }).catch(function(e){ bx.classList.remove('abrindo'); falhou(e); tudo(); });
    }
    el.querySelectorAll('button.cps.agora,[data-abre]').forEach(function(b){ b.addEventListener('click', abre); });
  }

  // ---------- esferas da semana ----------
  var ORB = window.PDH_ORB || [], ESC = ORB.length ? embaralha(ORB, SEG).slice(0, 7) : [];
  function esferas(el){
    var tem = ME ? ME.esferas : [], fez = ME && ME.pedido, NOME = T('segunda terça quarta quinta sexta sábado domingo', 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday').split(' ');
    var falta = ESC.slice(0, SEM).map(function(o, i){ return [i + 1, o[2 + LG]]; }).filter(function(x){ return tem.indexOf(x[0]) < 0; }), dia = function(n){ var x = NOME[n - 1]; return n === SEM ? T('Hoje', 'Today') : x.charAt(0).toUpperCase() + x.slice(1); };
    el.innerHTML = '<div class="panel shen" style="--n:' + tem.length + '">' + (PORK.shenlong ? '<div class="shen-i">' + foto(PORK.shenlong) + '</div>' : '') + '<div class="shen-t"><ol class="orbs">' + [1, 2, 3, 4, 5, 6, 7].map(function(n){ var ok = tem.indexOf(n) >= 0; return '<li class="' + (ok ? 'ok' : n > SEM ? 'fut' : 'falta') + '"><img class="o3" src="' + ROOT + 'assets/av/esfera' + n + '.webp" alt="" width="70" height="70"><span class="vh">' + T('Esfera de ', 'Ball ') + n + ' ' + (ok ? T('encontrada', 'found') : n > SEM ? T('ainda não apareceu', 'not out yet') : T('escondida', 'hidden')) + '</span></li>'; }).join('') + '</ol>' +
      (fez ? '<h3>' + T('Pedido feito', 'Wish granted') + '</h3><p>' + T('Você ganhou ', 'You got ') + '<b>' + (fez.item ? esc(nomePeca(fez.item)) : fez.pontos + ' ' + T('pontos', 'points')) + '</b>. ' + T('As esferas voltam na segunda.', 'The balls return on Monday.') + '</p>' + (fez.item ? figPeca(fez.item) : '') :
      tem.length >= 7 ? '<h3>' + T('Shenlong apareceu. Qual é o seu pedido?', 'Shenlong is here. What is your wish?') + '</h3><p class="crow"><button type="button" class="cta" data-quer="peca">' + T('Uma peça de cápsula', 'A capsule item') + '</button><button type="button" class="cta ghost" data-quer="pontos">' + T('150 pontos', '150 points') + '</button></p>' :
      '<h3>' + (tem.length ? tem.length + T(' de 7 esferas', ' of 7 balls') : T('Junte as sete até domingo', 'Collect all seven by Sunday')) + '</h3><p>' + T('Todo dia uma esfera se esconde em uma página do site. Com as sete, você faz um pedido ao dragão.', 'Every day a ball hides on one of the site\'s pages. With all seven, you make a wish to the dragon.') + '</p>' + (falta.length ? '<ul class="orbd">' + falta.reverse().map(function(x){ return '<li><b>' + dia(x[0]) + '</b><span>' + T('Procure em ', 'Look in ') + esc(x[1]) + '</span></li>'; }).join('') + '</ul>' : '<p class="ok">' + T('Você já achou a de hoje. Amanhã tem outra.', 'You already found today\'s. Another one comes tomorrow.') + '</p>')) + '</div></div>';
    el.querySelectorAll('[data-quer]').forEach(function(b){ b.addEventListener('click', function(){ b.disabled = true; rpc('pedido_dragao', {quero: b.dataset.quer}).then(function(r){ aviso(r.item ? T('Seu pedido foi atendido: ', 'Your wish came true: ') + nomePeca(r.item) + '!' : '+' + r.pontos + ' ' + T('pontos!', 'points!')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); }); });
  }
  // a esfera escondida na página: fica no título de uma seção, nunca perto de anúncio
  function escondida(){
    var velha = $('.orb-pg'); if(velha) velha.remove(); if(!ESC.length) return;
    var aqui = location.pathname.replace(/\/$/, '/index.html'), tem = ME ? ME.esferas : [];
    for(var i = 0; i < SEM; i++){
      if(aqui.slice(-ESC[i][LG].length) !== ESC[i][LG] || tem.indexOf(i + 1) >= 0) continue;
      var hs = [].filter.call(document.querySelectorAll('main h1,main h2'), function(h){ return h.offsetParent && !h.closest('.ad,dialog,.vh') && !h.classList.contains('vh'); }); if(!hs.length) return;
      (function(n){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'orb-pg'; b.innerHTML = C.esfera(n); b.setAttribute('aria-label', T('Você achou a esfera de ' + n + (n > 1 ? ' estrelas' : ' estrela') + '. Pegar', 'You found the ' + n + '-star ball. Take it'));
        hs[Math.min(hs.length - 1, 1 + (SEG + n) % 3)].appendChild(b);
        b.addEventListener('click', function(){ if(precisa()) return; b.disabled = true; rpc('pegar_esfera', {n: n}).then(function(q){ b.classList.add('foi'); aviso(T('Esfera ' + n + ' encontrada! ' + q + ' de 7. +5 pontos.', 'Ball ' + n + ' found! ' + q + ' of 7. +5 points.')); setTimeout(tudo, 700); }).catch(function(e){ b.disabled = false; falhou(e); }); });
      })(i + 1); return;
    }
  }

  // ---------- torneio ----------
  function torneio(el){
    if(!C.sb()) return;
    rpc('torneio').then(function(t){
      var ini = Date.parse(t.inicio + 'T00:00:00Z') / 864e5, fim = Date.parse(t.fim + 'T00:00:00Z') / 864e5, d = function(x){ return new Date(x * 864e5).toLocaleDateString(PT ? 'pt-BR' : 'en-US', {day: 'numeric', month: 'long', timeZone: 'UTC'}); };
      var PR = [['capsulas', 4, T('Abrir 4 cápsulas', 'Open 4 capsules')], ['batalhas', 4, T('Votar em 4 batalhas', 'Vote in 4 battles')], ['guerreiros', 3, T('Acertar 3 guerreiros', 'Guess 3 fighters')], ['comentarios', 3, T('Escrever 3 comentários', 'Write 3 comments')], ['quizzes', 2, T('Jogar 2 quizzes ou fases da trilha', 'Play 2 quizzes or path stages')]];
      var ok = PR.every(function(x){ return t[x[0]] >= x[1]; });
      el.innerHTML = '<div class="panel torn' + (t.aberto ? ' on' : '') + '">' + '<div class="torn-i t3"><img src="' + ROOT + 'assets/av/ilha-torneio.webp" alt="" width="860" height="756" loading="lazy"></div>' + '<div class="torn-t"><h3>' + (t.feito ? T('Você venceu o torneio deste mês', 'You won this month\'s tournament') : t.aberto ? T('Aberto até ' + d(fim), 'Open until ' + d(fim)) : T('Começa em ' + d(ini), 'Starts ' + d(ini))) + '</h3><p>' + (t.feito ? T('A roupa de herói já está no seu montador de avatar.', 'The hero outfit is already in your avatar builder.') : T('Cumpra as cinco provas na última semana do mês e leve 200 pontos e a roupa de herói com capa.', 'Complete the five trials in the last week of the month to win 200 points and the caped hero outfit.')) + '</p>' +
        '<ul class="prv">' + PR.map(function(x){ var v = t.aberto && C.prof() ? Math.min(t[x[0]], x[1]) : 0, p = ''; for(var i = 0; i < x[1]; i++) p += '<i' + (i < v ? ' class="on"' : '') + '></i>'; return '<li class="' + (v >= x[1] ? 'ok' : '') + '"><span>' + x[2] + '</span><span class="pip" aria-hidden="true">' + p + '</span><span class="vh">' + v + T(' de ', ' of ') + x[1] + '</span></li>'; }).join('') + '</ul>' + (t.aberto && !t.feito ? '<button type="button" class="cta" data-venc' + (ok && C.prof() ? '' : ' disabled') + '>' + (ok && C.prof() ? T('Resgatar o prêmio', 'Claim the prize') : T('Complete as 5 provas', 'Complete the 5 trials')) + '</button>' : '') + '</div>' + (A ? '<span class="tornf" aria-hidden="true">' + A.svg({v: 6, sexo: 'M', pele: 'p2', cabelo: 'h36', rosto: 'r1', roupa: 't7', calca: 'c11'}, {big: true}) + '</span>' : '') + '</div>';
      var b = $('[data-venc]', el); if(b) b.addEventListener('click', function(){ b.disabled = true; rpc('vencer_torneio').then(function(){ aviso(T('Você venceu o Torneio do Poder! +200 pontos e a roupa de herói.', 'You won the Tournament of Power! +200 points and the hero outfit.')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); });
    }).catch(function(){ (el.closest('section') || el).hidden = true; });
  }

  // ---------- equipes ----------
  function equipes(el){
    if(!C.sb()) return;
    rpc('placar_equipes').then(function(l){
      var topo = Math.max.apply(null, l.map(function(x){ return +x.pontos; }).concat([0])), minha = ME && ME.equipe, pode = !C.prof() || !ME || ME.troca;
      el.innerHTML = '<ol class="eqs panel">' + l.map(function(x, i){ var q = eq(x.equipe), m = minha === x.equipe, dif = topo - x.pontos; return '<li class="' + (m ? 'minha' : '') + '" style="--c:' + q.cor + '"><span class="eqp">' + (i + 1) + '</span><span class="eqf" aria-hidden="true">' + (A ? A.svg(q.a, {bust: true, big: true}) : '') + '</span><div class="eqx"><b>' + esc(q.n) + eqIcone(x.equipe) + '</b><small>' + num(x.membros) + ' ' + (x.membros == 1 ? T('guerreiro', 'fighter') : T('guerreiros', 'fighters')) + (m ? T(', com você', ', including you') : '') + '</small></div><div class="eqn"><b>' + num(x.pontos) + '</b><small>' + (i === 0 && topo ? T('na frente', 'in the lead') : dif ? T('a ' + num(dif) + ' do líder', num(dif) + ' behind') : T('pontos', 'points')) + '</small></div>' + (m ? '<span class="tag">' + T('Sua equipe', 'Your team') + '</span>' : pode ? '<button type="button" class="cta ghost" data-eq="' + x.equipe + '" aria-label="' + esc(T('Entrar na equipe ', 'Join team ') + q.n) + '">' + T('Entrar', 'Join') + '</button>' : '') + '</li>'; }).join('') + '</ol><p class="anota">' + (minha && !pode ? T('Os pontos que você faz neste mês somam para a sua equipe. Dá para trocar no mês que vem.', 'The points you earn this month count for your team. You can switch next month.') : T('Escolha a sua equipe. Tudo que você pontuar no mês soma para ela, e só dá para trocar no mês seguinte.', 'Pick your team. Everything you score this month counts for it, and you can only switch next month.')) + '</p>';
      el.querySelectorAll('[data-eq]').forEach(function(b){ b.addEventListener('click', function(){ if(precisa()) return; var n = eq(b.dataset.eq).n; if(!confirm(T('Entrar na equipe ' + n + '? Você só pode trocar no mês que vem.', 'Join team ' + n + '? You can only switch next month.'))) return; b.disabled = true; rpc('entrar_equipe', {nome: b.dataset.eq}).then(function(){ aviso(T('Agora você luta pelos ' + n + '!', 'You now fight for the ' + n + '!')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); }); });
    }).catch(function(){ (el.closest('section') || el).hidden = true; });
  }
  function campeoes(el){
    if(!C.sb()) return;
    rpc('campeoes').then(function(l){
      if(!l || !l.length){ el.innerHTML = '<p class="anota">' + T('O primeiro campeão sai quando este mês fechar. O ranking do mês zera todo dia 1º.', 'The first champion will be crowned when this month closes. The monthly ranking resets on the 1st.') + '</p>'; return; }
      el.innerHTML = '<ol class="camps">' + l.map(function(x){ return '<li><a href="' + C.perfil(x.id) + '">' + C.avatar(x, '') + '<b>' + esc(x.apelido) + '</b></a><span>' + new Date(x.mes + 'T12:00:00Z').toLocaleDateString(PT ? 'pt-BR' : 'en-US', {month: 'long', year: 'numeric'}) + '</span><small>' + num(x.pontos) + ' ' + T('pontos', 'points') + '</small></li>'; }).join('') + '</ol>';
    }).catch(function(){ (el.closest('section') || el).hidden = true; });
  }

  // ---------- painel do dia na capa ----------
  // ---------- guia de primeiro acesso: as cartas na capa, na Arena, no perfil e na página Comece aqui, e a faixa que acompanha a pessoa ----------
  var CERTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg>';
  function abreCarta(ol, li){ ol.querySelectorAll('.gc').forEach(function(x){ var s = x === li; x.classList.toggle('on', s); x.querySelector('.gc-b').setAttribute('aria-expanded', s); }); }
  function abreMs(li){ var ol = li.parentNode, ms = ol.parentNode, L = [].slice.call(ol.children), k = L.indexOf(li); L.forEach(function(x){ var s = x === li; x.classList.toggle('on', s); x.querySelector('.ms-b').setAttribute('aria-expanded', s); }); ms.style.setProperty('--mc', li.style.getPropertyValue('--c')); ms.style.setProperty('--pg', ms.dataset.pg || k / Math.max(1, L.length - 1) * 100 + '%');
    var s = ms.querySelector('.ms-s'); if(s){ s.className = 'ms-s n' + li.dataset.n; s.querySelector('.chao').src = ROOT + 'assets/av/arena' + li.dataset.n + '.webp'; } }
  document.addEventListener('click', function(e){ var b = e.target.closest('.ms-b'); if(b) abreMs(b.parentNode); });
  function passos(){ return [
    ['avatar', T('Monte o seu guerreiro', 'Build your fighter'), T('Escolha cabelo, roupa e aura, e clique em salvar.', 'Pick hair, outfit and aura, then hit save.'), T('Montar agora', 'Build it now'), ROOT + P.avatar, 'personagens', '#ff8a2a'],
    ['trilha', T('Passe a fase 1', 'Clear stage 1'), T('São 10 perguntas. Acertou 7, passou.', '10 questions. Get 7 right and you pass.'), T('Jogar a fase 1', 'Play stage 1'), ROOT + P.trail, 'quiz', '#ffb020'],
    ['capsula', T('Abra a sua cápsula', 'Open your capsule'), T('Ela libera depois da fase e sempre vem com pontos.', 'It unlocks after the stage and always holds points.'), T('Ir até a cápsula', 'Go to the capsule'), ROOT + P.arena + '#capsula', 'colecionaveis', '#ffd23f'],
    ['equipe', T('Entre numa equipe', 'Join a team'), T('Os seus pontos ajudam a equipe a vencer o mês. Escolha com calma, só dá para trocar no mês que vem.', 'Your points help the team win the month. Choose well, you can only switch next month.'), T('Escolher equipe', 'Pick a team'), ROOT + P.arena + '#equipes', 'arena', '#a45cff'],
    ['comentario', T('Dê um alô para a galera', 'Say hi to everyone'), T('Comente numa matéria ou responda alguém na comunidade.', 'Comment on a story or reply to someone in the community.'), T('Abrir a comunidade', 'Open the community'), ROOT + P.community, 'comunidade', '#19b8ff']]; }
  function inicio(el){
    var i = ME && ME.inicio, p = C.prof(); el.classList.remove('vis');
    if(!p){ if(el.dataset.visita !== undefined){ el.hidden = false; el.classList.add('vis'); } else el.hidden = true; return; }
    if(!i || ((ME.inicio_feito || p.admin) && el.dataset.sempre === undefined)){ el.hidden = true; return; }
    var L = passos(), n = L.filter(function(x){ return i[x[0]]; }).length, tudoOk = n === 5, feito = ME.inicio_feito, prox = L.filter(function(x){ return !i[x[0]]; })[0]; el.hidden = false; el.classList.add('gui');
    var GAN = [T('Aparece no site inteiro', 'Shown across the site'), T('Até 60 pontos', 'Up to 60 points'), T('De 10 a 80 pontos', '10 to 80 points'), T('Vale para o mês todo', 'Counts all month'), T('10 pontos', '10 points')], CT = [T('Guerreiro', 'Fighter'), T('Fase 1', 'Stage 1'), T('Cápsula', 'Capsule'), T('Equipe', 'Team'), T('Conversa', 'Chat')], ai = L.indexOf(prox || L[4]), f0 = C.faixa(p);
    el.innerHTML = '<div class="ms" data-pg="' + Math.max(0, n - 1) * 25 + '%" style="--mc:' + L[ai][6] + ';--pg:' + Math.max(0, n - 1) * 25 + '%"><div class="ms-f" aria-hidden="true"></div><div class="ms-h"><div><h2>' + (tudoOk ? T('Missão cumprida', 'Mission complete') : n ? T('Continue a sua saga', 'Continue your saga') : T('Comece por aqui', 'Start here')) + '</h2><p>' + (feito ? T('Você já fez os cinco passos e pegou os 100 pontos.', 'You finished all five steps and claimed the 100 points.') : tudoOk ? T('Os 100 pontos são seus.', 'The 100 points are yours.') : n + T(' de 5 passos feitos. O seu guerreiro fica mais forte a cada um.', ' of 5 steps done. Your fighter gets stronger with each one.')) + '</p></div>' +
      (tudoOk && !feito ? '<button type="button" class="cta" data-ini>' + T('Resgatar 100 pontos', 'Claim 100 points') + '</button>' : '<div class="ms-p"><img src="' + ROOT + 'assets/av/capsula2.webp" alt="" width="210" height="438">' + T('100 pontos no final', '100 points at the end') + '</div>') + '</div><div class="ms-s n' + (ai + 1) + '" aria-hidden="true"><div class="luta"><span class="aura"></span><img class="chao" src="' + ROOT + 'assets/av/arena' + (ai + 1) + '.webp" alt="" width="1120" height="444"><span class="pfig">' + f0.fig + '</span></div></div><ol class="ms-l">' +
      L.map(function(x, k){ var ok = i[x[0]], on = k === ai; return '<li class="ms-c' + (ok ? ' ok' : '') + (on ? ' on' : '') + '" data-n="' + (k + 1) + '" style="--c:' + ['#ff9a3a', '#ffd23f', '#ff5a44', '#3fc4ff', '#e9eefc'][k] + '"><button type="button" class="ms-b" aria-expanded="' + on + '"><i><img src="' + ROOT + 'assets/av/esfera' + (k + 1) + '.webp" alt="" width="58" height="58"></i><span><span class="vh">' + T('Passo ', 'Step ') + (k + 1) + (ok ? T(', feito', ', done') : '') + ': </span>' + CT[k] + '</span></button><div class="ms-x"><div class="ms-t"><span class="ms-g">' + (ok ? T('Feito', 'Done') : GAN[k]) + '</span><h3>' + x[1] + '</h3><p>' + (ok ? T('Este já está pronto. Pode voltar quando quiser.', 'This one is done. Come back any time.') : x[2]) + '</p><a class="cta' + (ok ? ' ghost' : '') + '" href="' + x[4] + '">' + (ok ? T('Ver de novo', 'See it again') : x[3]) + '</a></div></div></li>'; }).join('') + '</ol></div>';
    var b = $('[data-ini]', el); if(b) b.addEventListener('click', function(){ b.disabled = true; rpc('premio_inicio').then(function(){ aviso(T('Começou bem! +100 pontos.', 'Great start! +100 points.')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); });
  }
  // só aparece nas páginas em que os passos acontecem, e some para sempre se a pessoa fechar
  function faixa(){
    var v = $('.gfx'), i = ME && ME.inicio, p = C.prof(), aqui = location.pathname, onde = function(u){ return u.split('#')[0].replace(ROOT, ''); }; if(v) v.remove();
    var fase = /\/(quiz-relampago|flash-quiz|quick-quiz)\//.test(aqui) || document.body.classList.contains('k-quiz');
    if(!i || !p || p.admin || ME.inicio_feito || document.querySelector('[data-a-inicio][data-visita],[data-sempre]')) return; try{ if(localStorage.getItem('pdh-guia-x')) return; }catch(_){}
    var L = passos(), em = function(x){ return aqui.slice(-onde(x[4]).length) === onde(x[4]) || (x[0] === 'trilha' && fase); }; if(!L.some(em)) return;
    var n = L.filter(function(x){ return i[x[0]]; }).length, x = L.filter(function(y){ return !i[y[0]]; })[0], ja = x && em(x), m = document.getElementById('conteudo'); if(!m) return;
    var d = document.createElement('aside'); d.className = 'gfx'; d.setAttribute('aria-label', T('Primeiros passos', 'First steps'));
    d.innerHTML = '<span class="gfx-d" aria-hidden="true">' + L.map(function(y){ return '<i class="' + (i[y[0]] ? 'ok' : y === x ? 'on' : '') + '"></i>'; }).join('') + '</span><p>' + (x ? '<b>' + T('Passo ', 'Step ') + (L.indexOf(x) + 1) + T(' de 5: ', ' of 5: ') + x[1] + '.</b> ' + x[2] : '<b>' + T('Você fez os cinco passos.', 'You did all five steps.') + '</b> ' + T('Pegue os seus 100 pontos na capa.', 'Claim your 100 points on the home page.')) + '</p>' +
      (x ? (ja && !/#/.test(x[4]) ? '<span></span>' : '<a class="cta" href="' + x[4] + '">' + x[3] + '</a>') : '<a class="cta" href="' + ROOT + (PT ? 'pt' : 'en') + '/index.html#comece">' + T('Pegar os pontos', 'Claim the points') + '</a>') + '<button type="button" class="gfx-x" aria-label="' + T('Fechar o guia', 'Close the guide') + '">×</button>';
    d.querySelector('.gfx-x').addEventListener('click', function(){ d.remove(); try{ localStorage.setItem('pdh-guia-x', '1'); }catch(_){} aviso(T('Guia fechado. Ele continua em Guia do site, no menu Jogar.', 'Guide closed. You can still find it under Start here, in the footer.')); });
    var cb = m.querySelector('.cab'); if(cb) cb.insertAdjacentElement('afterend', d); else m.insertBefore(d, m.firstChild);
  }
  function fogo(){ window.PDHArena.of = ME ? {n: ME.ofensiva, hoje: ME.ativo} : null; C.topo(); var s = $('[data-tr=streak]'); if(s && ME) s.textContent = ME.ofensiva; }

  // ---------- trilha do guerreiro: em que fase a pessoa está, com o caminho e o botão para continuar ----------
  function trilha(el){
    var L = []; try{ L = JSON.parse(el.dataset.aTrilha); }catch(_){} if(!L.length){ el.hidden = true; return; }
    var ok = {}, n = 0, cur = -1; ((ME && ME.fases) || []).forEach(function(x){ ok[x] = 1; }); try{ JSON.parse(localStorage.getItem('pdh-trilha-ok') || '[]').forEach(function(x){ ok[x] = 1; }); }catch(_){}
    L.forEach(function(x, i){ if(ok[x[0]]) n++; else if(cur < 0) cur = i; });
    var fim = cur < 0, at = L[fim ? L.length - 1 : cur], u = ROOT + (fim ? P.trail : at[1]);
    el.innerHTML = '<div class="thumb">' + capa(at[3]) + '</div><div class="copy"><div class="tagrow"><span class="tag">' + T('Trilha', 'Path') + '</span><span>' + (fim ? n + T(' fases concluídas', ' stages cleared') : T('Fase ', 'Stage ') + (cur + 1) + T(' de ', ' of ') + L.length) + '</span></div><h3><a href="' + u + '">' + (fim ? T('Você passou todas as fases', 'You cleared every stage') : esc(at[2])) + '</a></h3><small><span>' + (fim ? T('Uma nova chega a cada matéria', 'A new one comes with each story') : T('Acerte 7 de 10', 'Get 7 of 10 right')) + '</span><span>' + (fim ? '' : T('até 60 pontos', 'up to 60 points')) + '</span></small></div>';
    var px = el.nextElementSibling, dep = fim ? [] : L.slice(cur + 1, cur + 4);
    if(px && px.classList.contains('prox') && dep.length){ px.hidden = false; px.innerHTML = '<h3 class="asidehead">' + T('Depois dessa', 'After this one') + '</h3>' + dep.map(function(x, k){ return '<div class="entry"><b>' + (cur + 2 + k) + '</b><span>' + esc(x[2]) + '</span></div>'; }).join(''); }
  }

  // ---------- convite: quem traz um amigo ganha pontos quando ele joga em 3 dias diferentes ----------
  function guarda(k, x){ try{ if(x === undefined) return localStorage.getItem(k); if(x === null) localStorage.removeItem(k); else localStorage.setItem(k, x); }catch(_){} return null; }
  function aparelho(){ var k = guarda('pdh-aparelho'); if(!k || k.length < 16){ k = [].map.call(crypto.getRandomValues(new Uint8Array(16)), function(x){ return ('0' + x.toString(16)).slice(-2); }).join(''); guarda('pdh-aparelho', k); } return k; }
  function convite(el){
    if(!C.prof()){ el.hidden = true; return; }
    rpc('meus_convites').then(function(r){
      if(!r || !r.codigo) return; el.hidden = false;
      var u = new URL(ROOT + (PT ? 'pt' : 'en') + '/index.html', location.href); u.search = '?convite=' + r.codigo; u.hash = '';
      var L = r.amigos || [];
      el.innerHTML = '<div class="panel conv"><div class="conv-t"><h3>' + T('Chame um amigo para lutar', 'Bring a friend to the fight') + '</h3><p>' + T('Quando ele criar a conta pelo seu link e fizer a lição em 3 dias diferentes, você ganha <b>50 pontos</b> e ele ganha <b>30</b>.', 'When they sign up with your link and do the lesson on 3 different days, you get <b>50 points</b> and they get <b>30</b>.') + '</p><div class="conv-l"><input type="text" readonly value="' + esc(u.href) + '" aria-label="' + T('Seu link de convite', 'Your invite link') + '"><button type="button" class="cta" data-copia>' + T('Copiar link', 'Copy link') + '</button></div><p class="count">' + T('Vale para conta nova em um aparelho que ainda não entrou no site. Até ', 'Counts for new accounts on a device that has not signed in here before. Up to ') + r.limite + T(' amigos por mês', ' friends a month') + (r.mes ? T('; você já trouxe ', '; you brought ') + r.mes + T(' neste mês', ' this month') : '') + '.</p></div>' +
        (L.length ? '<ul class="conv-a">' + L.map(function(x){ return '<li>' + C.avatar(x, 'sm') + '<a href="' + C.perfil(x.id) + '">' + esc(x.apelido) + '</a><span class="conv-d" role="img" aria-label="' + x.dias + T(' de 3 dias', ' of 3 days') + '">' + [1, 2, 3].map(function(k){ return '<i' + (k <= x.dias ? ' class="ok"' : '') + '></i>'; }).join('') + '</span><small>' + (x.pago ? T('+50 pontos', '+50 points') : x.dias + T(' de 3 dias', ' of 3 days')) + '</small></li>'; }).join('') + '</ul>' : '<img class="conv-i" src="' + ROOT + 'assets/av/ab-arena.webp" alt="" width="640" height="550" loading="lazy">') + '</div>';
      $('[data-copia]', el).addEventListener('click', function(){ var bt = this, ok = function(){ bt.textContent = T('Link copiado!', 'Link copied!'); setTimeout(function(){ bt.textContent = T('Copiar link', 'Copy link'); }, 2200); };
        if(navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share({title: 'PRO Dragon Hub', text: T('Vem jogar comigo no PRO Dragon Hub', 'Come play with me on PRO Dragon Hub'), url: u.href}).catch(function(){});
        var i = $('input', el); i.select(); if(navigator.clipboard) navigator.clipboard.writeText(u.href).then(ok, function(){ document.execCommand('copy'); ok(); }); else { document.execCommand('copy'); ok(); } });
    }, function(){ el.hidden = true; });
  }
  // chegou por um link de convite: guarda o código até a pessoa criar a conta
  (function(){
    var m = /[?&]convite=([0-9a-f]{8})(?:&|$)/.exec(location.search); if(!m) return; guarda('pdh-convite', m[1]);
    if(history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
    C.onReady(function(){
      if(C.prof() || !C.sb()) return;
      rpc('quem_convidou', {codigo_: m[1]}).then(function(n){
        C.chegada(n || '');
      }, function(){ C.chegada(''); });
    });
  })();
  function conferirConvite(){
    var p = C.prof(), k = guarda('pdh-convite'); if(!p) return;
    if(k) rpc('aceitar_convite', {codigo_: k, aparelho_: aparelho()}).then(function(r){
      guarda('pdh-convite', null); guarda('pdh-ap-' + p.id, '1');
      if(r === 'ok') aviso(T('Convite aceito! Faça a lição em 3 dias e ganhe 30 pontos.', 'Invite accepted! Do the lesson on 3 days and get 30 points.')); else if(r === 'aparelho') aviso(T('Este aparelho já tem uma conta no site, então o convite não vale pontos.', 'This device already has an account here, so the invite earns no points.'), true);
    }, function(){});
    else if(!guarda('pdh-ap-' + p.id)) rpc('registrar_aparelho', {aparelho_: aparelho()}).then(function(){ guarda('pdh-ap-' + p.id, '1'); }, function(){});
  }

  // ---------- avisos ----------
  var AV = [];
  function marcaAvisos(){ var n = AV.filter(function(x){ return x.novo; }).length, hb = $('[data-auth]'); if(hb) hb.classList.toggle('tem', n > 0); document.querySelectorAll('[data-avn]').forEach(function(b){ b.textContent = n || ''; b.hidden = !n; }); }
  // matéria nova sobre personagem que a pessoa segue: sai do próprio site, sem passar pelo banco
  function novidades(){
    var S = []; try{ S = JSON.parse(localStorage.getItem('pdh-segue') || '[]'); }catch(_){} if(!S.length || !C.prof()) return;
    fetch(ROOT + 'assets/novidades-' + (PT ? 'pt' : 'en') + '.json?v=' + P.v).then(function(r){ return r.json(); }).then(function(N){
      var visto = guarda('pdh-seg-visto') || '', lim = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10), ja = {}, l = [];
      S.forEach(function(k){ (N.v[k] || []).forEach(function(x){ if(x[0] < lim || ja[x[2]]) return; ja[x[2]] = 1; l.push({tipo: 'novidade', apelido: N.n[k], texto: x[1], pagina: x[2], quando: x[0], novo: x[0] > visto}); }); });
      if(!visto){ guarda('pdh-seg-visto', new Date(Date.now() - 864e5).toISOString().slice(0, 10)); l.forEach(function(x){ x.novo = false; }); }
      AV = AV.filter(function(x){ return x.tipo !== 'novidade'; }).concat(l.sort(function(a, b){ return a.quando < b.quando ? 1 : -1; }).slice(0, 6)); marcaAvisos();
    }).catch(function(){});
  }
  var GRUPOS = [[T('Esperando você', 'Waiting for you'), ['duelo', 'quiz', 'amizade']], [T('Conversas', 'Conversations'), ['resposta', 'mencao']], [T('Resultados', 'Results'), ['duelo_fim', 'quiz_fim', 'amizade_ok']], [T('Personagens que você segue', 'Characters you follow'), ['novidade']], [T('Votos nos seus posts', 'Votes on your posts'), ['voto']]];
  function umAviso(x){
    var nm = '<b>' + esc(x.apelido || '') + '</b> ', res = +x.texto > 0 ? T('Você venceu!', 'You won!') : +x.texto < 0 ? T('Dessa vez você perdeu.', 'You lost this one.') : T('Deu empate.', 'It was a tie.');
    var u = x.pagina.indexOf('comunidade/') === 0 ? P.community + '#p=' + x.raiz : x.pagina + '.html', t, s = esc(x.texto);
    if(x.tipo === 'duelo'){ u = P.arena + '#duelo'; t = nm + T('desafiou você para um duelo', 'challenged you to a duel'); s = T('Você tem 7 dias para lutar.', 'You have 7 days to fight.'); }
    else if(x.tipo === 'duelo_fim'){ u = P.arena + '#duelo'; t = nm + T('respondeu o seu duelo', 'answered your duel'); s = res; }
    else if(x.tipo === 'quiz'){ u = P.quiz + '#desafio'; t = nm + T('desafiou você no quiz', 'challenged you to a quiz'); s = T('São 10 perguntas. Você tem 7 dias.', '10 questions. You have 7 days.'); }
    else if(x.tipo === 'quiz_fim'){ u = P.quiz + '#desafio'; t = nm + T('respondeu o seu desafio no quiz', 'answered your quiz challenge'); s = res; }
    else if(x.tipo === 'amizade'){ u = P.profile + '#amigos'; t = nm + T('quer ser seu amigo', 'wants to be your friend'); s = T('Aceite para jogar em dupla.', 'Accept to play together.'); }
    else if(x.tipo === 'amizade_ok'){ u = P.profile + '#amigos'; t = nm + T('aceitou a sua amizade', 'accepted your friend request'); s = T('A ofensiva em dupla já conta.', 'Your joint streak is on.'); }
    else if(x.tipo === 'novidade'){ u = x.pagina; t = T('Matéria nova sobre ', 'New story about ') + '<b>' + esc(x.apelido) + '</b>'; }
    else if(x.tipo === 'mencao') t = nm + T('mencionou você', 'mentioned you'); else if(x.tipo === 'resposta') t = nm + T('respondeu você', 'replied to you');
    else t = '<b>' + num(x.n) + (x.n == 1 ? T(' voto', ' upvote') : T(' votos', ' upvotes')) + '</b> ' + T('em um post seu', 'on your post');
    return '<li class="' + (x.novo ? 'novo' : '') + '"><a href="' + ROOT + esc(u) + '"><p>' + t + (x.novo ? '<span class="vh">' + T(', novo', ', new') + '</span>' : '') + '</p><span>' + s + '</span></a></li>';
  }
  function avisosAbre(){
    var d = $('#avisos') || document.body.appendChild(Object.assign(document.createElement('dialog'), {id: 'avisos', className: 'avd'}));
    function pinta(){
      var n = AV.filter(function(x){ return x.novo; }).length;
      d.innerHTML = '<div class="dhead"><span>' + T('Avisos', 'Notifications') + '</span><button class="close" type="button" aria-label="' + T('Fechar', 'Close') + '">×</button></div>' +
        (n ? '<div class="av-t"><span>' + (n === 1 ? T('1 aviso novo', '1 new notification') : n + T(' avisos novos', ' new notifications')) + '</span><button type="button" data-lidos>' + T('Marcar tudo como lido', 'Mark all as read') + '</button></div>' : '') +
        (AV.length ? GRUPOS.map(function(g){ var l = AV.filter(function(x){ return g[1].indexOf(x.tipo) >= 0; }); return l.length ? '<h3 class="av-g">' + g[0] + '</h3><ul>' + l.map(umAviso).join('') + '</ul>' : ''; }).join('') : '<p class="anota">' + T('Nada por aqui ainda. Respostas, desafios e pedidos de amizade aparecem nesta lista.', 'Nothing here yet. Replies, challenges and friend requests show up in this list.') + '</p>');
      $('.close', d).addEventListener('click', function(){ d.close(); }); d.querySelectorAll('a').forEach(function(x){ x.addEventListener('click', function(){ d.close(); }); });
      var b = $('[data-lidos]', d); if(b) b.addEventListener('click', function(){ b.disabled = true; rpc('ver_avisos').then(function(){ guarda('pdh-seg-visto', new Date().toISOString().slice(0, 10)); AV.forEach(function(x){ x.novo = false; }); marcaAvisos(); pinta(); $('.close', d).focus(); }, falhou); });
    }
    pinta(); if(!d.dataset.ok){ d.dataset.ok = 1; d.addEventListener('click', function(e){ if(e.target === d) d.close(); }); } d.showModal();
  }
  document.addEventListener('click', function(e){ if(e.target.closest('[data-avisos]')) avisosAbre(); });

  // ---------- cartão do guerreiro em imagem ----------
  var JAN = {adm: [.185, .135, .63, .5], apo: [.185, .135, .63, .5], t1: [.185, .135, .63, .5], t2: [.185, .13, .63, .53], t3: [.186, .136, .626, .474], fan: [.215, .13, .57, .49]}, ORDC = ['adm', 'apo', 't1', 't2', 't3', 'fan'];
  var TINTA = {adm: ['#7b3fe0', '#ffe9b0', '#efe2ff', .653], apo: ['#c8521a', '#4a2605', '#4a2f0c', .653], t1: ['#d9b44a', '#2d3d63', '#2d3d63', .653], t2: ['#1f8fb8', '#d8fbff', '#d8fbff', .686], t3: ['#c8611f', '#5a2c0c', '#ffe9c9', .617], fan: ['#2f8a55', '#4a2605', '#4a2f0c', .627]};
  function img(u){ return new Promise(function(ok, no){ var i = new Image(); i.onload = function(){ ok(i); }; i.onerror = no; i.src = u; }); }
  function cartao(p, cfg, role, nivel, bt){
    var txt = bt.textContent; bt.disabled = true; bt.textContent = T('Gerando...', 'Creating...');
    Promise.all([A.render(cfg, {size: 760, bust: true}), img(ROOT + 'assets/av/cartao.webp?v=37'), img(ROOT + 'assets/logo.png'), document.fonts.load('60px Bangers')]).then(function(r){
      var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d'), k = TINTA[role];
      var g = x.createRadialGradient(W / 2, 600, 60, W / 2, 600, 900); g.addColorStop(0, k[0]); g.addColorStop(.55, '#141f4a'); g.addColorStop(1, '#070b20'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.save(); x.translate(W / 2, 600); x.fillStyle = 'rgba(255,255,255,.055)'; for(var i = 0; i < 18; i++){ x.rotate(Math.PI / 9); x.beginPath(); x.moveTo(0, 0); x.lineTo(1300, -90); x.lineTo(1300, 90); x.fill(); } x.restore();
      var cw = 820, ch = cw * 732 / 560, cx = (W - cw) / 2, cy = 66, j = JAN[role], wx = cx + j[0] * cw, wy = cy + j[1] * ch, ww = j[2] * cw, wh = j[3] * ch, lado = Math.max(ww, wh);
      x.save(); x.beginPath(); if(role === 't3') x.ellipse(wx + ww / 2, wy + wh / 2, ww / 2, wh / 2, 0, 0, 7); else x.rect(wx, wy, ww, wh); x.clip(); x.fillStyle = '#1b2a72'; x.fillRect(wx, wy, ww, wh); x.imageSmoothingQuality = 'high'; x.drawImage(r[0], wx + (ww - lado) / 2, wy + (wh - lado) / 2, lado, lado); x.restore();
      x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.shadowOffsetY = 18; x.drawImage(r[1], ORDC.indexOf(role) * 560, 0, 560, 732, cx, cy, cw, ch); x.shadowColor = 'transparent';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      function placa(l, t, w, h, f, s){ x.fillStyle = f; x.strokeStyle = s; x.lineWidth = 5; x.beginPath(); x.roundRect(cx + l * cw, cy + t * ch, w * cw, h * ch, 16); x.fill(); x.stroke(); }
      if(role === 't2'){ placa(.145, .648, .71, .076, '#0f4857', '#4fd0e0'); placa(.186, .736, .628, .17, '#0d2b38', '#3fb9c9'); } if(role === 't3') placa(.206, .688, .588, .166, '#122b46', '#4f86ad');
      function texto(s, y, tam, cor, max, fonte){ do { x.font = tam + 'px ' + (fonte || 'Bangers'); tam -= 2; } while(x.measureText(s).width > max && tam > 16); x.fillStyle = cor; x.fillText(s, W / 2, y); }
      texto(p.apelido, cy + k[3] * ch, 72, k[1], cw * .5); texto(nivel, cy + (role === 't2' ? .795 : role === 't3' ? .748 : .772) * ch, 54, k[2], cw * .48); texto(p.admin ? T('Poder infinito', 'Infinite power') : num(p.pontos) + ' ' + T('pontos', 'points'), cy + (role === 't2' ? .85 : role === 't3' ? .802 : .826) * ch, 34, k[2], cw * .48, '800 34px Archivo,Arial'.slice(9));
      x.drawImage(r[2], W / 2 - 330, 1196, 300, 112); x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '44px Bangers'; x.fillText(T('Monte o seu guerreiro', 'Build your own fighter'), W / 2, 1236); x.fillStyle = '#ffd23f'; x.font = '700 22px Archivo,Arial'; x.fillText((location.host + location.pathname.split('/' + P.lang + '/')[0]).replace(/\/$/, ''), W / 2, 1278);
      return new Promise(function(ok){ cv.toBlob(ok, 'image/png'); });
    }).then(function(b){
      var f = new File([b], 'guerreiro-' + p.apelido.replace(/[^\w-]+/g, '_') + '.png', {type: 'image/png'});
      if(navigator.canShare && navigator.canShare({files: [f]}) && matchMedia('(pointer:coarse)').matches) return navigator.share({files: [f], text: T('Meu guerreiro no PRO Dragon Hub', 'My fighter on PRO Dragon Hub')}).catch(function(){});
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 2000); aviso(T('Cartão salvo. É só postar!', 'Card saved. Ready to post!'));
    }).catch(function(e){ console.error(e); falhou(); }).then(function(){ bt.disabled = false; bt.textContent = txt; });
  }

  // ---------- app instalável ----------
  if('serviceWorker' in navigator && /^http/.test(location.protocol)) window.addEventListener('load', function(){ navigator.serviceWorker.register(ROOT + 'sw.js').catch(function(){}); });
  var INST = null;
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); INST = e; document.querySelectorAll('[data-instala]').forEach(function(b){ b.hidden = false; }); });
  window.addEventListener('appinstalled', function(){ document.querySelectorAll('[data-instala]').forEach(function(b){ b.hidden = true; }); });
  document.addEventListener('click', function(e){ if(e.target.closest('[data-instala] button') && INST){ INST.prompt(); INST = null; } });

  // ---------- duelo: arquivo próprio, carregado só onde a seção existe ----------
  var VEIO = {};
  function traz(n){
    return VEIO[n] = VEIO[n] || new Promise(function(ok, no){
      var ja = document.querySelector('link[href*="assets/' + n + '.css"]'), l = document.createElement('link'); l.rel = 'stylesheet'; l.href = ROOT + 'assets/' + n + '.css?v=' + P.v; var css = ja ? Promise.resolve() : new Promise(function(z){ l.onload = l.onerror = z; }); if(!ja) document.head.appendChild(l);
      var s = document.createElement('script'); s.src = ROOT + 'assets/' + n + '.js?v=' + P.v; s.onload = function(){ css.then(ok); }; s.onerror = no; document.head.appendChild(s);
    });
  }
  function vem(n, g, f){ return function(el){ traz(n).then(function(){ if(window[g] && document.contains(el)) window[g][f](el); }, function(){ (el.closest('section') || el).hidden = true; }); }; }
  function duelo(el){ if(window.PDHDuelo) window.PDHDuelo.recarrega(); else vem('duelo', 'PDHDuelo', 'abre')(el); }

  // ---------- liga tudo ----------
  var LIGA = {fas: vem('fas', 'PDHFas', 'abre'), duelo: duelo, relogio: vem('relogio', 'PDHRelogio', 'abre'), amigos: vem('social', 'PDHSocial', 'amigos'), capsula: capsula, batalha: batalha, guerreiro: guerreiro, esferas: esferas, torneio: torneio, equipes: equipes, campeoes: campeoes, inicio: inicio, trilha: trilha, jogos: jogos, convite: convite, eu: eu};
  function desenha(){ Object.keys(LIGA).forEach(function(k){ document.querySelectorAll('[data-a-' + k + ']').forEach(function(el){ try{ LIGA[k](el); }catch(e){ console.error(e); } }); }); tira(); escondida(); fogo(); faixa(); var tx = $('[data-a-batalha]') ? $('[data-community] textarea') : null; if(tx && ALVO){ var du = dupla(DIA); tx.placeholder = du[0].n + T(' ou ', ' or ') + du[1].n + T('? Conte por quê.', '? Tell us why.'); } }
  function tudo(){ return carrega().then(function(){ desenha(); return C.atualiza(); }).then(function(){ marcaAvisos(); document.querySelectorAll('[data-a-eu]').forEach(eu); }); }
  window.PDHArena = {traz: traz, d: {rpc: rpc, aviso: aviso, precisa: precisa, eq: eq}, peca: figPeca, nome: nomePeca, foto: foto, eq: eq, desenha: function(){ return carrega().then(desenha); }, cartao: cartao, equipe: eqIcone, of: null, avisos: marcaAvisos};
  C.onReady(function(){
    carrega().then(desenha); conferirConvite();
    if(C.prof()) rpc('avisos').then(function(l){ AV = (l || []).concat(AV.filter(function(x){ return x.tipo === 'novidade'; })); marcaAvisos(); }, function(){});
    if(C.prof()) setTimeout(function(){ try{ if(Date.now() - (+sessionStorage.getItem('pdh-pz') || 0) < 6e5) return; }catch(_){ return; } traz('passe').then(function(){ window.PDHPasse.avisa(); }, function(){}); }, 5000);
    novidades(); if(!continuaGuia()){ boasVindas(); setTimeout(convidaGuia, 4000); }
  });
  // guia ao vivo: botão de ajuda da página, continuação entre as páginas e convite na primeira visita a cada área
  function guiado(o){ return traz('guiado').then(function(){ window.PDHGuiado.abre(o); }, function(){}); }
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-guiado]'); if(!b) return; e.preventDefault(); var x = document.querySelector('[data-menu][aria-expanded=true]'); if(x) x.click(); setTimeout(function(){ guiado({so: b.dataset.guiado !== 'tudo'}); }, x ? 350 : 0); });
  function continuaGuia(){
    var q = /[?&]guia\b/.test(location.search), k = ''; try{ k = sessionStorage.getItem('pdh-gv-on') || ''; }catch(_){}
    if(q) history.replaceState(null, '', location.pathname + location.hash); if(!q || document.querySelector('dialog[open]')) return false; setTimeout(function(){ guiado({}); }, 700); return true;
  }
  function convidaGuia(){
    var b = $('.gvq'), p = C.prof(), k = location.pathname.split('/').pop(); if(!b || !p || p.admin || !p.criado_em || Date.now() - new Date(p.criado_em) > 12096e5 || document.querySelector('dialog[open],.livre69')) return;
    try{ if(localStorage.getItem('pdh-gv-of-' + k)) return; localStorage.setItem('pdh-gv-of-' + k, '1'); }catch(_){ return; }
    var d = document.createElement('div'); d.className = 'livre69'; d.setAttribute('role', 'status'); d.innerHTML = '<span>' + T('Primeira vez aqui? Veja o que cada botão faz.', 'First time here? See what each button does.') + '</span><a href="#" data-guiado>' + T('Ver o guia', 'Show me') + '</a><button type="button" aria-label="' + T('Fechar', 'Close') + '">×</button>'; d.addEventListener('click', function(){ d.remove(); }); document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 16000);
  }
  function boasVindas(){
    var demo = /[?&]boas-vindas\b/.test(location.search), p = C.prof(); if(!A) return;
    if(!demo){ if(!p || p.admin || !p.criado_em || Date.now() - new Date(p.criado_em) > 2592e5 || document.querySelector('dialog[open]') || /\/(quiz-relampago|flash-quiz|quick-quiz)\//.test(location.pathname)) return; try{ var k = 'pdh-bv-' + p.id; if(localStorage.getItem(k)) return; localStorage.setItem(k, '1'); }catch(_){ return; } }
    traz('boas').then(function(){ window.PDHBoas.abre({demo: demo}); }, function(){});
  }
  C.aoTrocar(function(){ carrega().then(desenha); });
})();

// ---------- capa: a faixa da Arena toca uma luta de verdade só quando aparece na tela ----------
(function(){
  var s = document.querySelector('[data-arh]'); if(!s) return; var PT = (document.documentElement.lang || 'pt').slice(0, 2) === 'pt', T = function(a, b){ return PT ? a : b; }, v = s.querySelector('video'), h = s.querySelector('.arh-h');
  // Hora da Arena: todo dia das 20h às 21h de Brasília, mostrada no horário de quem está lendo
  function hora(){ var n = new Date(), m = (n.getUTCHours() * 60 + n.getUTCMinutes() - 180 + 1440) % 1440, on = m >= 1200 && m < 1260, falta = (1200 - m + 1440) % 1440, l = function(min){ return new Date(n.getTime() + min * 6e4).toLocaleTimeString(PT ? 'pt-BR' : 'en-US', {hour: 'numeric', minute: '2-digit'}).replace(':00', PT ? 'h' : ''); }, H = Math.floor(falta / 60);
    h.hidden = false; h.classList.toggle('on', on); h.querySelector('span').textContent = on ? T('Hora da Arena agora, até ', 'Arena Hour is on, until ') + l(1260 - m) : T('Hora da Arena às ', 'Arena Hour at ') + l(falta) + T('. Faltam ', '. Starts in ') + (H ? H + ' h ' : '') + falta % 60 + ' min'; }
  hora(); setInterval(function(){ if(!document.hidden) hora(); }, 30000);
  var c = navigator.connection || {}, r = document.documentElement, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches || r.classList.contains('a11y-motion') || r.classList.contains('a11y-nm'); if(calmo || c.saveData || /2g/.test(c.effectiveType || '') || !window.IntersectionObserver) return;
  new IntersectionObserver(function(L){ var on = L[L.length - 1].isIntersecting; if(on){ if(!v.src) v.src = v.dataset.src; var p = v.play(); if(p && p.catch) p.catch(function(){}); } else if(v.src) v.pause(); }, {threshold: .25}).observe(s); v.addEventListener('playing', function(){ v.classList.add('vai'); }, {once: true});
})();
