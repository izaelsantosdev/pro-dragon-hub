/* PRO Dragon Hub: duelo. Só carrega na Arena. Contra o bot, contra outra pessoa e em equipe.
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
  // a força de cada golpe do bot, por nível (só para quem treina sem conta)
  var FORCA = [38, 48, 58, 67, 75, 82, 88], VAR = [30, 28, 25, 22, 18, 15, 11];
  var ED = null, ABA = 'bot', SEL = -1, ALVO = null, LK = 'pdh-duelo';
  function local(n){ try{ if(n !== undefined) localStorage.setItem(LK, n); return +localStorage.getItem(LK) || 0; }catch(_){ return 0; } }
  function figura(cfg, muda){ var c = {}; for(var k in cfg) c[k] = cfg[k]; c.v = 6; for(k in muda || {}) c[k] = muda[k]; c.fundo = ''; return A.svg(c, {big: true, vivo: !!muda}); }
  function pessoa(p){ var f = C.faixa(p); return {n: p.apelido, cor: f.cor, au: Math.min(6, f.i), html: f.fig, p: p}; }
  function eu(){ var p = C.prof(); return p ? pessoa(p) : {n: T('Você', 'You'), cor: '#ffb81c', au: 1, a: {sexo: 'M', pele: 'p2', cabelo: 'h16', rosto: 'r16', roupa: 't19', calca: 'c12'}}; }
  function bot(i){ var b = BOTS[i]; return {n: b.n, cor: b.cor, au: b.au, a: b.a}; }
  function corpo(l, muda){ if(l.a) return figura(l.a, muda); var c = l.p && l.p.avatar_cfg; if(muda && c && c.sexo){ var m = {}; for(var k in muda) m[k] = muda[k]; m.olhos = ''; m.boca = ''; m.nariz = ''; return figura(c, m); } return l.html; }
  function cfgDe(l){ var c = {}, a = l.a || l.p && l.p.avatar_cfg; if(!a || !a.sexo) a = A.seed(l.p && (l.p.id || l.p.apelido) || l.n); for(var k in a) c[k] = a[k]; c.v = 6; return c; }
  function soma(g){ return g.reduce(function(a, b){ return a + b; }, 0); }
  // mensagens que o banco devolve em português, para o site em inglês
  var EN = {'Já foram muitas lutas hoje': 'That is a lot of fights for today. More tomorrow.', 'Ainda falta vencer': 'Beat the previous level first.', 'Já tem um desafio aberto': 'There is already an open challenge between you two.', 'Ainda não dá para desafiar': 'You cannot challenge this person again yet.', 'Já foram 10 desafios': 'You already sent 10 challenges today. More tomorrow.', 'Faça parte': 'Join a team first.', 'Você já lutou': 'You already fought for your team today.', 'Já não dá': 'That challenge is no longer open.', 'suspensa': 'Your account is suspended for now.'};
  function erro(e){ var m = e && e.message || '', k = Object.keys(EN).filter(function(x){ return m.indexOf(x) >= 0; })[0]; D.aviso(k ? (PT ? (k === 'suspensa' ? 'A sua conta está suspensa por enquanto.' : m + '.') : EN[k]) : T('Não deu certo agora. Tente de novo em um minuto.', 'That did not work. Try again in a minute.'), true); }

  // ---------- a luta: arquivo próprio, que só vem quando alguém chega perto do duelo ----------
  var MB = null;
  function motor(){
    if(window.PDHBatalha) return Promise.resolve(); if(MB) return MB;
    return MB = new Promise(function(ok, nao){
      var l = document.createElement('link'), n = 0, foi = function(){ if(++n === 4) ok(); }; l.rel = 'stylesheet'; l.href = ROOT + 'assets/batalha.css?v=' + P.v; l.onload = l.onerror = foi; document.head.appendChild(l);
      ['batalha-gl', 'batalha-som', 'batalha'].forEach(function(x){ var s = document.createElement('script'); s.async = false; s.src = ROOT + 'assets/' + x + '.js?v=' + P.v; s.onload = foi; s.onerror = function(){ MB = null; nao(); }; document.head.appendChild(s); });
    });
  }
  function lutar(o){ o.liberado = Math.max(local(), ED && ED.nivel || 0); motor().then(function(){ window.PDHBatalha.lutar(o, {corpo: corpo, cfg: cfgDe, erro: erro, calmo: calmo, lenta: lenta}); }, erro); }

  // ---------- começar cada modo ----------
  var ocupado = false;
  function pede(n, a, f){ if(ocupado) return; ocupado = true; D.rpc(n, a).then(function(r){ ocupado = false; f(r); }, function(e){ ocupado = false; erro(e); }); }
  function termina(id){ return function(g){ return D.rpc('terminar_duelo', {id_: id, golpes_: g}); }; }
  function serve(){ return C.prof() && ED && !ED.sem; }
  function contraBot(i){
    function vai(id, c){
      lutar({titulo: T('Duelo contra ', 'Duel against ') + BOTS[i].n, eu: eu(), ele: bot(i), contra: c, nivel: i + 1, palco: i + 1, volta: recarrega, fim: function(g, v){
        var ult = i === 6, seg = ult ? [] : [[T('Enfrentar ', 'Fight ') + BOTS[i + 1].n, function(){ SEL = i + 1; contraBot(i + 1); }]], bis = [T('Lutar de novo', 'Fight again'), function(){ contraBot(i); }];
        function monta(p){ if(v > 0){ local(Math.max(local(), i + 1)); if(ED) ED.nivel = Math.max(ED.nivel || 0, i + 1); }
          return {pontos: p, texto: v > 0 ? (ult ? T('A coroa é sua. Não sobrou bot para vencer.', 'The crown is yours. No bots left to beat.') : esc(BOTS[i].n) + T(' caiu, e o próximo nível abriu.', ' is down, and the next level is open.')) + (id ? '' : ' ' + T('Entre na sua conta para as vitórias valerem pontos.', 'Sign in so your wins earn points.')) : v < 0 ? T('Defenda na hora do golpe e guarde ki para soltar um poder quando ele errar.', 'Guard right as the hit comes and save ki for a power when they miss.') : T('Mesma energia dos dois lados.', 'Same energy on both sides.'), botoes: v > 0 ? seg.concat([bis]).slice(0, 2) : [bis]}; }
        return id ? termina(id)(g).then(function(r){ return monta(r.pontos); }) : monta(0);
      }});
    }
    if(serve()) pede('comecar_duelo', {modo_: 'bot', nivel_: i + 1}, function(r){ vai(r.id, r.contra); });
    else vai(null, [0, 0, 0, 0, 0].map(function(){ return Math.max(8, Math.min(100, Math.round(FORCA[i] + (Math.random() + Math.random() - 1) * VAR[i]))); }));
  }
  function lenta(){ try{ return localStorage.getItem(LK + '-lenta') === '1'; }catch(_){ return false; } }
  function igual(o){ o.vale = true; o.eu = eu(); o.palco = 1 + String(o.ele.n).length % 8; o.volta = recarrega; lutar(o); }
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
      '<div class="dl-info"><p class="dl-nv">' + T('Nível ', 'Level ') + (SEL + 1) + T(' de 7', ' of 7') + '</p><h3>' + esc(b.n) + '</h3><p>' + b.f + '.</p><p>' + (SEL < nv ? T('Você já venceu. Lute de novo quando quiser.', 'Already beaten. Fight again whenever you like.') : T('A primeira vitória vale ', 'Your first win is worth ') + '<b>' + (SEL + 1) * 5 + T(' pontos', ' points') + '</b>.') + '</p><button type="button" class="cta" data-lutar data-k="lutar">' + T('Lutar com ', 'Fight ') + esc(b.n) + '</button><label class="dl-len"><input type="checkbox" data-lenta data-k="lenta"' + (lenta() ? ' checked' : '') + '> ' + T('Luta mais lenta', 'Slower fight') + '</label></div>';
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
    el.addEventListener('pointerover', function(){ motor().catch(function(){}); }, {once: true, passive: true});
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
