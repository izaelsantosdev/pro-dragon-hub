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
  function foto(x, cls){ return '<img class="' + (cls || '') + '" src="' + esc(x.g || x.img) + '" onerror="this.onerror=null;this.src=\'' + esc(x.img) + '\'" alt="" style="object-position:' + esc(x.pos) + '">'; }
  function aviso(txt, ruim){
    var b = $('.toasts') || document.body.appendChild(Object.assign(document.createElement('div'), {className: 'toasts'})); b.setAttribute('role', 'status');
    var t = document.createElement('div'); t.className = 'toast' + (ruim ? ' ruim' : ''); t.textContent = txt; b.appendChild(t); setTimeout(function(){ t.classList.add('sai'); setTimeout(function(){ t.remove(); }, 400); }, 4200);
  }
  function falhou(e){ aviso((e && /já|Faltam|Ainda/.test(e.message || '') && PT) ? e.message : T('Não deu certo agora. Atualize a página e tente de novo.', 'That did not work. Refresh the page and try again.'), true); }
  function precisa(){ if(C.prof()) return false; aviso(T('Entre na sua conta para jogar e ganhar pontos.', 'Sign in to play and earn points.')); setTimeout(C.login, 900); return true; }
  function nomePeca(id){ if(!id || !A) return ''; var q = id.split(':'), l = A.CAT[q[0]].byGender.M, o = l.filter(function(x){ return x.id === q[1]; })[0]; return o ? o.n : ''; }
  function figPeca(id, cls){ var q = id.split(':'), c = {v: 6, sexo: 'M', pele: 'p2', cabelo: 'h36', rosto: 'r5', roupa: 't2', calca: 'c2'}; c[q[0]] = q[1]; return '<span class="' + (cls || 'apeca') + '">' + A.svg(c, q[0] === 'acessorio' ? {bust: true, big: true} : {mini: true}) + '</span>'; }
  var ME = null;   // resumo do dia que vem do banco
  function carrega(){ return C.prof() ? rpc('meu_dia').then(function(d){ ME = d; }, function(){ ME = null; }) : Promise.resolve(); }

  // ---------- desenhos próprios ----------
  function capsulaSvg(){ return '<svg viewBox="0 0 120 200" class="capsv" aria-hidden="true"><defs><linearGradient id="cpa" x1="0" x2="1"><stop offset="0" stop-color="#fff4c4"/><stop offset=".35" stop-color="#ffc21f"/><stop offset="1" stop-color="#d96a00"/></linearGradient><linearGradient id="cpb" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#dfe6f7"/><stop offset="1" stop-color="#8f9cc4"/></linearGradient></defs><g class="cp-a"><path d="M14 96V60a46 46 0 0 1 92 0v36Z" fill="url(#cpa)" stroke="#10142a" stroke-width="5"/><path d="M28 88V62a32 32 0 0 1 20-28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/><rect x="50" y="4" width="20" height="13" rx="4" fill="#ff5a3a" stroke="#10142a" stroke-width="4"/></g><g class="cp-b"><path d="M14 104v36a46 46 0 0 0 92 0v-36Z" fill="url(#cpb)" stroke="#10142a" stroke-width="5"/><path d="m60 118 6.500 13.200 14.500 2-10.500 10.200 2.500 14.500L60 151l-13 6.900 2.500-14.500L39 133.200l14.500-2Z" fill="#ff8a1a" stroke="#10142a" stroke-width="3" stroke-linejoin="round"/></g><rect class="cp-c" x="9" y="93" width="102" height="14" rx="5" fill="#26336e" stroke="#10142a" stroke-width="4"/></svg>'; }
  var CHAMA = '<svg viewBox="0 0 24 24" class="chama" aria-hidden="true"><path d="M12.600 1.500c.8 3.600 5.900 5.700 5.900 12a6.700 6.700 0 0 1-13.400 0c0-3 1.600-4.700 2.700-6.700.7 1.200.9 2 1 3 2-1.800 3.400-4.600 3.800-8.300Z" fill="#ff7a1a"/><path d="M12.200 10.500c.5 1.900 2.900 2.700 2.900 5.400a3.200 3.200 0 0 1-6.400 0c0-1.900 1.200-2.600 1.800-4 .5.500.8 1 .9 1.600.5-.8.800-1.800.8-3Z" fill="#ffe27a"/></svg>';
  var EQ = [
    {k: 'saiyajins', n: T('Saiyajins', 'Saiyans'), cor: '#ffb81c', a: {v: 6, sexo: 'M', pele: 'p2', cabelo: 'h27', rosto: 'r0', roupa: 't19', calca: 'c12'}, i: '<path d="M4 15 2 8l5 2 0-7 5 5 3-6 2 6 5-2-2 7 2 5H3Z"/>'},
    {k: 'namek', n: T('Namekuseijins', 'Namekians'), cor: '#5fd35a', a: {v: 6, sexo: 'M', pele: 'p7', cabelo: 'h0', rosto: 'r3', roupa: 't3', calca: 'c12', acessorio: 'a33'}, i: '<path d="M7 11C7 6 5 5 3 5M17 11c0-5 2-6 4-6" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/><path d="M12 9c5 0 7 3.500 7 7s-3 6-7 6-7-2.500-7-6 2-7 7-7Z"/>'},
    {k: 'deuses', n: T('Deuses', 'Gods'), cor: '#b98bff', a: {v: 6, sexo: 'F', pele: 'p10', cabelo: 'h9', rosto: 'r4', roupa: 't13', calca: 'c10', acessorio: 'a10'}, i: '<ellipse cx="12" cy="5" rx="8" ry="2.800" fill="none" stroke="currentColor" stroke-width="2.400"/><path d="m12 9 2 4.600 5 .5-3.800 3.300L16.400 22 12 19.300 7.600 22l1.200-4.600L5 14.100l5-.5Z"/>'},
    {k: 'androides', n: T('Androides', 'Androids'), cor: '#46c8ff', a: {v: 6, sexo: 'F', pele: 'p1', cabelo: 'h23', rosto: 'r1', roupa: 't17', calca: 'c5'}, i: '<path d="M5 6h14v13H5Zm4 4.500v3h2v-3Zm4 0v3h2v-3Z" fill-rule="evenodd"/><path d="M12 6V2M3 11v4M21 11v4" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'}
  ];
  function eq(k){ return EQ.filter(function(x){ return x.k === k; })[0]; }
  function eqIcone(k){ var x = eq(k); return x ? '<span class="eqi" style="color:' + x.cor + '" title="' + esc(T('Equipe ', 'Team ') + x.n) + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + x.i + '</svg><span class="vh">' + esc(T('Equipe ', 'Team ') + x.n) + '</span></span>' : ''; }
  C.equipe = eqIcone;

  // ---------- batalha do dia ----------
  var DUPLAS = [['goku', 'vegeta'], ['gogeta', 'vegetto'], ['broly', 'gohan'], ['beerus', 'whis'], ['freeza', 'majin-boo'], ['caulifla', 'gohan'], ['zeno', 'daishinkan'], ['gomah', 'freeza'], ['goku', 'broly'], ['vegeta', 'freeza'], ['whis', 'daishinkan'], ['vegetto', 'beerus'], ['gohan', 'majin-boo'], ['gogeta', 'broly'], ['caulifla', 'vegeta'], ['shenlong', 'zeno'], ['goku', 'beerus'], ['gomah', 'majin-boo'], ['vegetto', 'broly'], ['gohan', 'freeza'], ['goku', 'gohan']].filter(function(d){ return PORK[d[0]] && PORK[d[1]]; });
  function dupla(dia){ return DUPLAS[((dia % DUPLAS.length) + DUPLAS.length) % DUPLAS.length].map(function(k){ return PORK[k]; }); }
  function placar(){ return C.sb() ? rpc('placar_batalha').then(function(l){ var o = {}; (l || []).forEach(function(x){ var d = Math.round(Date.parse(x.dia + 'T00:00:00Z') / 864e5); o[d] = o[d] || [0, 0]; o[d][x.lado] = +x.votos; }); return o; }, function(){ return {}; }) : Promise.resolve({}); }
  function batalha(el){
    var D = dupla(DIA), O = dupla(DIA - 1);
    placar().then(function(pl){
      var v = ME && ME.batalha, votou = v === 0 || v === 1, a = pl[DIA] || [0, 0], tot = a[0] + a[1], pc = tot ? Math.round(a[0] / tot * 100) : 50, b = pl[DIA - 1];
      el.innerHTML = '<div class="btl' + (votou ? ' votou' : '') + '">' + D.map(function(x, i){ var q = i ? 100 - pc : pc;
        return '<button type="button" class="bl l' + i + (v === i ? ' meu' : '') + '" data-lado="' + i + '"' + (votou ? ' disabled' : '') + '>' + foto(x) + '<span class="bn">' + esc(x.n) + '</span>' + (votou ? '<span class="bp">' + q + '%</span>' : '<span class="bv">' + T('Votar', 'Vote') + '</span>') + '</button>'; }).join('') + '<span class="bvs" aria-hidden="true">VS</span></div>' +
        (votou ? '<div class="bbar" role="img" aria-label="' + esc(D[0].n + ' ' + pc + '%, ' + D[1].n + ' ' + (100 - pc) + '%') + '"><i style="width:' + pc + '%"></i></div>' : '') +
        '<p class="anota">' + (votou ? T(num(tot) + (tot === 1 ? ' voto' : ' votos') + ' até agora. O resultado final sai amanhã.', num(tot) + (tot === 1 ? ' vote' : ' votes') + ' so far. The final result comes out tomorrow.') : T('Quem vence essa luta? Vote para ver o placar e ganhar 5 pontos.', 'Who wins this fight? Vote to see the score and earn 5 points.')) + '</p>' +
        (b && b[0] + b[1] ? '<p class="anota ontem"><b>' + T('Ontem:', 'Yesterday:') + '</b> ' + (b[0] === b[1] ? T('empate entre ', 'a tie between ') + esc(O[0].n) + T(' e ', ' and ') + esc(O[1].n) : esc(O[b[0] > b[1] ? 0 : 1].n) + T(' venceu ', ' beat ') + esc(O[b[0] > b[1] ? 1 : 0].n) + T(' com ', ' with ') + Math.round(Math.max(b[0], b[1]) / (b[0] + b[1]) * 100) + '%') + '.</p>' : '');
      el.querySelectorAll('[data-lado]').forEach(function(bt){ bt.addEventListener('click', function(){ if(precisa()) return; el.querySelectorAll('[data-lado]').forEach(function(x){ x.disabled = true; }); rpc('votar_batalha', {lado: +bt.dataset.lado}).then(function(){ aviso(T('Voto contado! +5 pontos.', 'Vote counted! +5 points.')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); }); });
    });
  }

  // ---------- quem é esse guerreiro ----------
  var ZOOM = [4.6, 3.3, 2.4, 1.7, 1.25, 1], ALVO = GENTE.length ? embaralha(GENTE, Math.floor(DIA / GENTE.length) + 77)[DIA % GENTE.length] : null, GK = 'pdh-guerreiro';
  function gler(){ try{ var g = JSON.parse(localStorage.getItem(GK) || 'null'); if(g && g.d === DIA) return g; }catch(_){} return {d: DIA, e: [], fim: 0}; }
  function guerreiro(el){
    if(!ALVO){ el.hidden = true; return; }
    var g = gler(); if(ME && ME.guerreiro && !g.fim) g.fim = ME.guerreiro.tentativa > 0 ? 1 : 2;
    var n = g.e.length, certo = g.fim === 1, f = ALVO.f, dicas = f.slice().reverse().map(function(x){ return '<b>' + esc(x[LG]) + ':</b> ' + esc(x[2 + LG]); }).concat([esc(ALVO.d[LG]).split(ALVO.n).join('?????')]).slice(0, 4);
    el.innerHTML = '<div class="gfoto"><span class="gzoom" style="--z:' + (g.fim ? 1 : ZOOM[n]) + ';--o:' + esc(ALVO.pos) + '">' + foto(ALVO) + '</span>' + (g.fim ? '<span class="gnome">' + esc(ALVO.n) + '</span>' : '<span class="gtent">' + T('Tentativa ', 'Try ') + (n + 1) + T(' de 5', ' of 5') + '</span>') + '</div>' +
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
  function capsula(el){
    var of = ME ? ME.ofensiva : 0, ab = ME && ME.capsula, passo = ME && ME.ativo ? (of - 1) % 7 + 1 : of % 7 + 1, dias = [];
    for(var i = 1; i <= 7; i++) dias.push('<li class="' + (i < passo || (ab && i === passo) ? 'ok' : i === passo ? 'agora' : '') + (i === 7 ? ' grande' : '') + '"><span>' + (i === 7 ? T('Dia 7', 'Day 7') : i) + '</span></li>');
    el.innerHTML = '<div class="capbox' + (ab ? ' aberta' : '') + '"><button type="button" class="capbt"' + (ab ? ' disabled' : '') + ' aria-label="' + T('Abrir a cápsula de hoje', 'Open today\'s capsule') + '"><span class="capluz" aria-hidden="true"></span>' + capsulaSvg() + '</button><div class="captx"><h2>' + T('Cápsula diária', 'Daily capsule') + '</h2>' +
      (ab ? '<p class="capg">+' + ab.pontos + ' ' + T('pontos', 'points') + (ab.item ? T(' e uma peça: ', ' and an item: ') + esc(nomePeca(ab.item)) : '') + '</p><p>' + T('Volte amanhã para manter a ofensiva.', 'Come back tomorrow to keep your streak.') + '</p>' : '<p>' + T('Abra uma por dia e ganhe de 10 a 80 pontos. No sétimo dia seguido vêm 100 pontos e uma peça de avatar que só sai em cápsula.', 'Open one a day for 10 to 80 points. Seven days in a row earns 100 points and an avatar item you can only get from capsules.') + '</p><button type="button" class="cta" data-abre>' + T('Abrir cápsula', 'Open capsule') + '</button>') +
      '<ol class="capdias" aria-label="' + T('Dias seguidos', 'Days in a row') + '">' + dias.join('') + '</ol><p class="capof">' + CHAMA + '<b>' + of + '</b> ' + (of === 1 ? T('dia seguido', 'day in a row') : T('dias seguidos', 'days in a row')) + (ME && ME.recorde > of ? '<small>' + T('Recorde: ', 'Best: ') + ME.recorde + '</small>' : '') + '</p></div>' + (ab && ab.item ? figPeca(ab.item) : '') + '</div>';
    function abre(){
      if(precisa()) return; var bx = $('.capbox', el); if(bx.classList.contains('abrindo')) return; bx.classList.add('abrindo');
      rpc('abrir_capsula').then(function(r){ setTimeout(function(){ aviso('+' + r.pontos + ' ' + T('pontos', 'points') + (r.item ? T(' e peça nova: ', ' and a new item: ') + nomePeca(r.item) : '') + '!'); tudo(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1100); }).catch(function(e){ bx.classList.remove('abrindo'); falhou(e); tudo(); });
    }
    el.querySelectorAll('.capbt,[data-abre]').forEach(function(b){ b.addEventListener('click', abre); });
  }

  // ---------- esferas da semana ----------
  var ORB = window.PDH_ORB || [], ESC = ORB.length ? embaralha(ORB, SEG).slice(0, 7) : [];
  function esferas(el){
    var tem = ME ? ME.esferas : [], fez = ME && ME.pedido, NOME = T('segunda terça quarta quinta sexta sábado domingo', 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday').split(' ');
    el.innerHTML = '<ol class="orbs">' + [1, 2, 3, 4, 5, 6, 7].map(function(n){ var ok = tem.indexOf(n) >= 0; return '<li class="' + (ok ? 'ok' : n > SEM ? 'fut' : 'falta') + '">' + C.esfera(n) + '<span class="vh">' + T('Esfera de ', 'Ball ') + n + ' ' + (ok ? T('encontrada', 'found') : n > SEM ? T('ainda não apareceu', 'not out yet') : T('escondida', 'hidden')) + '</span></li>'; }).join('') + '</ol>' +
      (fez ? '<p class="orbg">' + T('Pedido feito! Você ganhou ', 'Wish granted! You got ') + (fez.item ? esc(nomePeca(fez.item)) : fez.pontos + ' ' + T('pontos', 'points')) + '. ' + T('As esferas voltam na segunda.', 'The balls return on Monday.') + '</p>' + (fez.item ? figPeca(fez.item) : '') :
      tem.length >= 7 ? '<div class="dragao"><span class="drf" aria-hidden="true"></span><div><p><b>' + T('As sete esferas estão juntas! Qual é o seu pedido?', 'All seven balls are together! What is your wish?') + '</b></p><p class="crow"><button type="button" class="cta" data-quer="peca">' + T('Uma peça de cápsula', 'A capsule item') + '</button><button type="button" class="cta ghost" data-quer="pontos">' + T('150 pontos', '150 points') + '</button></p></div></div>' :
      '<p class="anota">' + T('Todo dia uma esfera se esconde em uma página do site. Junte as sete até domingo e faça um pedido ao dragão.', 'Every day a ball hides on one of the site\'s pages. Collect all seven by Sunday and make a wish to the dragon.') + '</p><ul class="orbd">' + ESC.slice(0, SEM).map(function(o, i){ return tem.indexOf(i + 1) >= 0 ? '' : '<li><b>' + NOME[i].charAt(0).toUpperCase() + NOME[i].slice(1) + ':</b> ' + T('procure em ', 'look in ') + esc(o[2 + LG]) + '</li>'; }).join('') + '</ul>');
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
      el.innerHTML = '<div class="torn' + (t.aberto ? ' on' : '') + '"><div class="torn-t"><h2>' + T('Torneio do Poder', 'Tournament of Power') + '</h2><p>' + (t.feito ? T('Você venceu o torneio deste mês. A roupa de herói já está no seu montador.', 'You won this month\'s tournament. The hero outfit is in your builder.') : t.aberto ? T('Aberto até ' + d(fim) + '. Cumpra as 5 provas e ganhe 200 pontos e a roupa de herói com capa.', 'Open until ' + d(fim) + '. Complete the 5 trials for 200 points and the caped hero outfit.') : T('Começa em ' + d(ini) + ', nos sete últimos dias do mês. O prêmio são 200 pontos e a roupa de herói com capa.', 'Starts ' + d(ini) + ', for the last seven days of the month. The prize is 200 points and the caped hero outfit.')) + '</p>' +
        '<ul class="prv">' + PR.map(function(x){ var v = t.aberto && C.prof() ? Math.min(t[x[0]], x[1]) : 0; return '<li class="' + (v >= x[1] ? 'ok' : '') + '"><span>' + x[2] + '</span><b>' + v + '/' + x[1] + '</b><i style="--p:' + v / x[1] * 100 + '%"></i></li>'; }).join('') + '</ul>' + (t.aberto && !t.feito ? '<button type="button" class="cta" data-venc' + (ok && C.prof() ? '' : ' disabled') + '>' + (ok && C.prof() ? T('Resgatar o prêmio', 'Claim the prize') : T('Complete as 5 provas', 'Complete the 5 trials')) + '</button>' : '') + '</div>' + (A ? '<span class="tornf">' + A.svg({v: 6, sexo: 'M', pele: 'p2', cabelo: 'h36', rosto: 'r1', roupa: 't7', calca: 'c11'}, {big: true}) + '</span>' : '') + '</div>';
      var b = $('[data-venc]', el); if(b) b.addEventListener('click', function(){ b.disabled = true; rpc('vencer_torneio').then(function(){ aviso(T('Você venceu o Torneio do Poder! +200 pontos e a roupa de herói.', 'You won the Tournament of Power! +200 points and the hero outfit.')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); });
    }).catch(function(){ el.hidden = true; });
  }

  // ---------- equipes ----------
  function equipes(el){
    if(!C.sb()) return;
    rpc('placar_equipes').then(function(l){
      var max = Math.max.apply(null, l.map(function(x){ return +x.pontos; }).concat([1])), minha = ME && ME.equipe, pode = !C.prof() || !ME || ME.troca;
      el.innerHTML = '<ol class="eqs">' + l.map(function(x, i){ var q = eq(x.equipe), m = minha === x.equipe; return '<li class="' + (m ? 'minha' : '') + '" style="--c:' + q.cor + '"><span class="eqf" aria-hidden="true">' + (A ? A.svg(q.a, {mini: true}) : '') + '</span><span class="eqp" aria-hidden="true">' + (i + 1) + '</span><b>' + eqIcone(x.equipe) + esc(q.n) + '</b><span class="eqn">' + num(x.pontos) + ' ' + T('pontos', 'points') + '</span><i class="eqb"><u style="width:' + Math.max(2, x.pontos / max * 100) + '%"></u></i><small>' + num(x.membros) + ' ' + (x.membros == 1 ? T('guerreiro', 'fighter') : T('guerreiros', 'fighters')) + '</small>' + (m ? '<em>' + T('Sua equipe', 'Your team') + '</em>' : pode ? '<button type="button" class="cta ghost" data-eq="' + x.equipe + '">' + T('Entrar', 'Join') + '</button>' : '') + '</li>'; }).join('') + '</ol><p class="anota">' + (minha && !pode ? T('Os pontos que você faz neste mês somam para a sua equipe. Dá para trocar no mês que vem.', 'The points you earn this month count for your team. You can switch next month.') : T('Escolha a sua equipe. Tudo que você pontuar no mês soma para ela, e só dá para trocar no mês seguinte.', 'Pick your team. Everything you score this month counts for it, and you can only switch next month.')) + '</p>';
      el.querySelectorAll('[data-eq]').forEach(function(b){ b.addEventListener('click', function(){ if(precisa()) return; var n = eq(b.dataset.eq).n; if(!confirm(T('Entrar na equipe ' + n + '? Você só pode trocar no mês que vem.', 'Join team ' + n + '? You can only switch next month.'))) return; b.disabled = true; rpc('entrar_equipe', {nome: b.dataset.eq}).then(function(){ aviso(T('Agora você luta pelos ' + n + '!', 'You now fight for the ' + n + '!')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); }); });
    }).catch(function(){ el.hidden = true; });
  }
  function campeoes(el){
    if(!C.sb()) return;
    rpc('campeoes').then(function(l){
      if(!l || !l.length){ el.innerHTML = '<p class="anota">' + T('O primeiro campeão sai quando este mês fechar. O ranking do mês zera todo dia 1º.', 'The first champion will be crowned when this month closes. The monthly ranking resets on the 1st.') + '</p>'; return; }
      el.innerHTML = '<ol class="camps">' + l.map(function(x){ return '<li><a href="' + C.perfil(x.id) + '">' + C.avatar(x, '') + '<b>' + esc(x.apelido) + '</b></a><span>' + new Date(x.mes + 'T12:00:00Z').toLocaleDateString(PT ? 'pt-BR' : 'en-US', {month: 'long', year: 'numeric'}) + '</span><small>' + num(x.pontos) + ' ' + T('pontos', 'points') + '</small></li>'; }).join('') + '</ol>';
    }).catch(function(){ el.hidden = true; });
  }

  // ---------- painel do dia na capa ----------
  function painel(el){
    var g = gler(), feito = {capsula: !!(ME && ME.capsula), batalha: !!(ME && ME.batalha !== null && ME.batalha !== undefined), guerreiro: !!(g.fim || (ME && ME.guerreiro)), esfera: !!(ME && ME.esferas.indexOf(SEM) >= 0)}, n = 0, ds = {capsula: capsulaSvg(), batalha: '<b>VS</b>', guerreiro: '<b>?</b>', esfera: C.esfera(SEM)};
    Object.keys(feito).forEach(function(k){ var t = $('[data-h=' + k + ']', el); if(feito[k]) n++; if(t){ if(!$('.hji', t)) t.insertAdjacentHTML('afterbegin', '<span class="hji" aria-hidden="true">' + ds[k] + '</span>'); t.classList.toggle('feito', feito[k]); $('small', t).textContent = feito[k] ? T('Feito hoje', 'Done today') : t.dataset.t; } });
    var s = $('[data-hs]', el); if(s) s.innerHTML = CHAMA + '<b>' + (ME ? ME.ofensiva : 0) + '</b> <span>' + ((ME && ME.ofensiva === 1) ? T('dia seguido', 'day in a row') : T('dias seguidos', 'days in a row')) + '</span><em>' + n + '/4 ' + T('hoje', 'today') + '</em>';
  }

  // ---------- primeiros passos de quem criou a conta agora ----------
  function inicio(el){
    var i = ME && ME.inicio; if(!i || ME.inicio_feito){ el.hidden = true; el.innerHTML = ''; return; }
    var L = [['avatar', T('Monte o seu avatar', 'Build your avatar'), T('É ele que aparece ao lado do seu nome.', 'It shows next to your name.'), ROOT + P.avatar], ['capsula', T('Abra a primeira cápsula', 'Open your first capsule'), T('Tem uma nova todo dia.', 'There is a new one every day.'), ROOT + P.arena + '#capsula'], ['trilha', T('Passe a fase 1 da trilha', 'Clear stage 1 of the path'), T('São 10 perguntas; acerte 7.', '10 questions; get 7 right.'), ROOT + P.quiz + '#trilha'], ['equipe', T('Entre em uma equipe', 'Join a team'), T('Seus pontos do mês somam para ela.', 'Your monthly points count for it.'), ROOT + P.arena + '#equipes'], ['comentario', T('Faça o primeiro comentário', 'Post your first comment'), T('Conte quem é o seu favorito.', 'Tell us who your favorite is.'), ROOT + P.community]];
    var n = L.filter(function(x){ return i[x[0]]; }).length, prox = L.filter(function(x){ return !i[x[0]]; })[0]; el.hidden = false;
    el.innerHTML = '<div class="ini"><div class="ini-t"><h2>' + T('Primeiros passos', 'First steps') + '</h2><p>' + T('Complete os cinco e ganhe 100 pontos.', 'Complete all five for 100 points.') + '</p><div class="inib" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="' + n + '" aria-label="' + T('Passos completos', 'Steps done') + '"><i style="width:' + n * 20 + '%"></i></div>' + (n === 5 ? '<button type="button" class="cta" data-ini>' + T('Resgatar 100 pontos', 'Claim 100 points') + '</button>' : '<a class="cta" href="' + prox[3] + '">' + prox[1] + '</a>') + '</div><ol>' + L.map(function(x){ return '<li class="' + (i[x[0]] ? 'ok' : x === prox ? 'agora' : '') + '"><a href="' + x[3] + '"><b>' + x[1] + '</b><span>' + (i[x[0]] ? T('Feito', 'Done') : x[2]) + '</span></a></li>'; }).join('') + '</ol></div>';
    var b = $('[data-ini]', el); if(b) b.addEventListener('click', function(){ b.disabled = true; rpc('premio_inicio').then(function(){ aviso(T('Começou bem! +100 pontos.', 'Great start! +100 points.')); return tudo(); }).catch(function(e){ falhou(e); tudo(); }); });
  }
  function fogo(){ window.PDHArena.of = ME ? {n: ME.ofensiva, hoje: ME.ativo} : null; C.topo(); var s = $('[data-tr=streak]'); if(s && ME) s.textContent = ME.ofensiva; }

  // ---------- trilha do guerreiro: em que fase a pessoa está, com o caminho e o botão para continuar ----------
  function trilha(el){
    var L = []; try{ L = JSON.parse(el.dataset.aTrilha); }catch(_){} if(!L.length){ el.hidden = true; return; }
    var ok = {}, n = 0, cur = -1; ((ME && ME.fases) || []).forEach(function(x){ ok[x] = 1; }); try{ JSON.parse(localStorage.getItem('pdh-trilha-ok') || '[]').forEach(function(x){ ok[x] = 1; }); }catch(_){}
    L.forEach(function(x, i){ if(ok[x[0]]) n++; else if(cur < 0) cur = i; });
    var fim = cur < 0, i0 = Math.max(0, Math.min((fim ? L.length - 1 : cur) - 2, L.length - 6)), at = L[fim ? L.length - 1 : cur], av = C.prof() ? C.avatar(C.prof(), '') : '';
    el.innerHTML = '<div class="tri"><div class="tri-t"><h2>' + T('Trilha do Guerreiro', 'Fighter Path') + '</h2><p>' + (fim ? T('Você passou todas as fases! Uma nova chega a cada matéria.', 'You cleared every stage! A new one arrives with each story.') : '<b>' + T('Fase ', 'Stage ') + (cur + 1) + T(' de ', ' of ') + L.length + ':</b> ' + esc(at[2])) + '</p><p class="tri-r">' + T('10 perguntas. Acerte 7 para passar, ganhe até 60 pontos e mantenha a ofensiva.', '10 questions. Get 7 right to pass, earn up to 60 points and keep your streak.') + '</p><a class="cta" href="' + ROOT + (fim ? P.quiz + '#trilha' : at[1]) + '">' + (fim ? T('Rever a trilha', 'See the path') : n ? T('Continuar', 'Continue') : T('Começar', 'Start')) + '</a></div>' +
      '<ol class="tri-c" aria-label="' + T('Suas fases', 'Your stages') + '">' + L.slice(i0, i0 + 6).map(function(x, k){ var i = i0 + k, d = ok[x[0]], a = i === cur; return '<li class="' + (d ? 'ok' : a ? 'agora' : '') + '"><span class="tri-b">' + (i + 1) + '</span>' + (a && av ? '<span class="tri-a" aria-hidden="true">' + av + '</span>' : '') + '<span class="vh">' + (d ? T('concluída', 'cleared') : a ? T('você está aqui', 'you are here') : T('bloqueada', 'locked')) + '</span></li>'; }).join('') + '</ol></div>';
  }

  // ---------- avisos ----------
  var AV = [];
  function marcaAvisos(){ var n = AV.filter(function(x){ return x.novo; }).length, hb = $('[data-auth]'); if(hb) hb.classList.toggle('tem', n > 0); document.querySelectorAll('[data-avn]').forEach(function(b){ b.textContent = n || ''; b.hidden = !n; }); }
  function avisosAbre(){
    var d = $('#avisos') || document.body.appendChild(Object.assign(document.createElement('dialog'), {id: 'avisos', className: 'avd'}));
    d.innerHTML = '<div class="dhead"><span>' + T('Avisos', 'Notifications') + '</span><button class="close" type="button" aria-label="' + T('Fechar', 'Close') + '">×</button></div>' + (AV.length ? '<ul>' + AV.map(function(x){ var forum = x.pagina.indexOf('comunidade/') === 0 || x.pagina.indexOf('arena') === 0; var u = x.pagina.indexOf('comunidade/') === 0 ? ROOT + P.community + '#p=' + x.raiz : ROOT + x.pagina + '.html'; return '<li class="' + (x.novo ? 'novo' : '') + '"><a href="' + esc(u) + '"><p>' + (x.tipo === 'resposta' ? '<b>' + esc(x.apelido) + '</b> ' + T('respondeu você', 'replied to you') : '<b>' + num(x.n) + (x.n == 1 ? T(' voto', ' upvote') : T(' votos', ' upvotes')) + '</b> ' + T('em um post seu', 'on your post')) + '</p><span>' + esc(x.texto) + '</span></a></li>'; }).join('') + '</ul>' : '<p class="anota">' + T('Nada por aqui ainda. Quando alguém responder ou votar em você, aparece nesta lista.', 'Nothing here yet. Replies and upvotes will show up in this list.') + '</p>');
    d.showModal(); $('.close', d).addEventListener('click', function(){ d.close(); }); d.addEventListener('click', function(e){ if(e.target === d) d.close(); });
    if(AV.some(function(x){ return x.novo; })) rpc('ver_avisos').then(function(){ AV.forEach(function(x){ x.novo = false; }); marcaAvisos(); }, function(){});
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
      texto(p.apelido, cy + k[3] * ch, 72, k[1], cw * .5); texto(nivel, cy + (role === 't2' ? .795 : role === 't3' ? .748 : .772) * ch, 54, k[2], cw * .48); texto(num(p.pontos) + ' ' + T('pontos', 'points'), cy + (role === 't2' ? .85 : role === 't3' ? .802 : .826) * ch, 34, k[2], cw * .48, '800 34px Archivo,Arial'.slice(9));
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

  // ---------- liga tudo ----------
  var LIGA = {capsula: capsula, batalha: batalha, guerreiro: guerreiro, esferas: esferas, torneio: torneio, equipes: equipes, campeoes: campeoes, inicio: inicio, trilha: trilha, hoje: painel};
  function desenha(){ Object.keys(LIGA).forEach(function(k){ document.querySelectorAll('[data-a-' + k + ']').forEach(function(el){ try{ LIGA[k](el); }catch(e){ console.error(e); } }); }); escondida(); fogo(); var tx = $('[data-a-batalha]') ? $('[data-community] textarea') : null; if(tx && ALVO){ var du = dupla(DIA); tx.placeholder = du[0].n + T(' ou ', ' or ') + du[1].n + T('? Conte por quê.', '? Tell us why.'); } }
  function tudo(){ return carrega().then(function(){ desenha(); return C.atualiza(); }).then(function(){ marcaAvisos(); }); }
  window.PDHArena = {cartao: cartao, equipe: eqIcone, of: null, avisos: marcaAvisos};
  C.onReady(function(){
    carrega().then(desenha);
    if(C.prof()) rpc('avisos').then(function(l){ AV = l || []; marcaAvisos(); }, function(){});
  });
  C.aoTrocar(function(){ carrega().then(desenha); });
})();
