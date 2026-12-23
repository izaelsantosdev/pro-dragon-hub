/* PRO Dragon Hub: quiz contra o relógio e desafio no quiz entre amigos. Carregado só na página Quiz.
   As perguntas vêm de um arquivo sem as respostas; quem confere cada resposta é o banco. Sem conta, joga com a pergunta do dia, sem pontos. */
(function(){
  var C = window.PDHC, X = window.PDHArena, P = window.PDH || {}; if(!C || !X || !X.d || window.PDHRelogio) return;
  var D = X.d, PT = C.PT, L = PT ? 'pt' : 'en', T = function(a, b){ return PT ? a : b; }, esc = C.esc, ROOT = P.root || '', EL = null, Q = null, BANCO = null, ALVO = null;
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  var EN = {'Já foram muitas': 'That is a lot of games for today. More tomorrow.', 'Ainda não são amigos': 'You can only challenge your friends.', 'Já tem um desafio aberto': 'There is already an open challenge between you two.', 'Já não dá': 'That challenge is no longer open.', 'suspensa': 'Your account is suspended for now.'};
  function erro(e){ var m = e && e.message || '', k = Object.keys(EN).filter(function(x){ return m.indexOf(x) >= 0; })[0]; D.aviso(k ? (PT ? (k === 'suspensa' ? 'A sua conta está suspensa por enquanto.' : m + '.') : EN[k]) : T('Não deu certo agora. Tente de novo em um minuto.', 'That did not work. Try again in a minute.'), true); }
  function banco(){ return BANCO ? Promise.resolve(BANCO) : fetch(ROOT + 'assets/perguntas-' + L + '.json?v=' + P.v).then(function(r){ return r.json(); }).then(function(j){ return BANCO = j; }); }
  function mistura(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // o: {perguntas: [{q, o}], n, acertos, segundos, rival, confere(i, opcao) -> Promise<{ok, certa, fim}>, fim() -> Promise<{titulo, texto, pontos, botoes}>}
  function jogar(o){
    var d = document.createElement('dialog'), i = o.n || 0, ok = o.acertos || 0, viva = true, acabou = false, fimEm = 0, quadro = 0, trava = false; d.className = 'rlg'; d.setAttribute('aria-label', o.segundos ? T('Quiz contra o relógio', 'Quiz against the clock') : T('Desafio no quiz', 'Quiz challenge'));
    d.innerHTML = '<div class="rl-t">' + (o.segundos ? '<b class="rl-s" role="timer" aria-live="off">' + o.segundos + '</b><div class="rl-k"><i></i></div>' : '<span class="rl-v">' + (o.rival ? C.avatar(o.rival, 'sm') + '<b>' + esc(o.rival.apelido) + '</b>' : '') + '</span><div class="rl-pp" aria-hidden="true">' + o.perguntas.map(function(){ return '<i></i>'; }).join('') + '</div>') + '<span class="rl-a"><b>' + ok + '</b> ' + T('certas', 'right') + '</span><button type="button" class="close" aria-label="' + T('Encerrar', 'End') + '">×</button></div><div class="rl-c"></div><p class="vh" role="status"></p>';
    document.body.appendChild(d); d.showModal(); var corpo = $('.rl-c', d), diz = $('[role=status]', d);
    function marca(k, c){ var x = $$('.rl-pp i', d)[k]; if(x) x.className = c; }
    function pergunta(){
      if(!viva) return; if(i >= o.perguntas.length) return termina(); var q = o.perguntas[i], ord = mistura(q.o.map(function(_, k){ return k; })); trava = false; marca(i, 'agora');
      corpo.innerHTML = '<h2 tabindex="-1">' + esc(q.q) + '</h2><div class="rl-o">' + ord.map(function(k, z){ return '<button type="button" data-k="' + k + '"><kbd aria-hidden="true">' + (z + 1) + '</kbd><span>' + esc(q.o[k]) + '</span></button>'; }).join('') + '</div>'; $('h2', corpo).focus({preventScroll: true});
    }
    function responde(b){
      if(trava || acabou) return; trava = true; b.classList.add('foi'); var n = i;
      o.confere(n, +b.dataset.k).then(function(r){
        if(!viva || acabou) return; if(r.fim) return termina();
        b.classList.add(r.ok ? 'certa' : 'errada'); if(!r.ok){ var c = $('[data-k="' + r.certa + '"]', corpo); if(c) c.classList.add('certa'); } if(r.ok){ ok++; $('.rl-a b', d).textContent = ok; } marca(n, r.ok ? 'sim' : 'nao'); diz.textContent = r.ok ? T('Certa', 'Right') : T('Errada', 'Wrong');
        i++; setTimeout(pergunta, r.ok ? 380 : 900);
      }, function(e){ trava = false; b.classList.remove('foi'); erro(e); });
    }
    corpo.addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if(b) responde(b); });
    d.addEventListener('keydown', function(e){ if(/^[1-4]$/.test(e.key) && !acabou){ var b = $$('.rl-o button', corpo)[+e.key - 1]; if(b) responde(b); } });
    function tique(t){ if(!viva || acabou) return; var s = Math.max(0, (fimEm - Date.now()) / 1000), e = $('.rl-s', d); if(e.textContent !== String(Math.ceil(s))) e.textContent = Math.ceil(s); $('.rl-k i', d).style.transform = 'scaleX(' + s / o.segundos + ')'; d.classList.toggle('pressa', s <= 10); if(s <= 0) return termina(); quadro = requestAnimationFrame(tique); }
    function termina(){
      if(acabou) return; acabou = true; cancelAnimationFrame(quadro); d.classList.remove('pressa'); corpo.innerHTML = '<div class="rl-f"><p class="count">' + T('Conferindo...', 'Checking...') + '</p></div>';
      Promise.resolve(o.fim(ok, i)).then(mostra, function(e){ erro(e); some(); });
    }
    function mostra(r){
      if(!viva) return; var B = (r.botoes || []).concat([[T('Fechar', 'Close'), null]]);
      corpo.innerHTML = '<div class="rl-f"><p class="rl-g"><b>' + r.n + '</b><span>' + (r.de || T('certas', 'right')) + '</span></p><h2 tabindex="-1">' + r.titulo + '</h2><p>' + r.texto + (r.pontos ? ' <b class="rl-pt">+' + r.pontos + (r.pontos === 1 ? T(' ponto', ' point') : T(' pontos', ' points')) + '</b>' : '') + '</p><p class="crow">' + B.map(function(b, k){ return '<button type="button" class="cta' + (k ? ' ghost' : '') + '" data-b="' + k + '">' + b[0] + '</button>'; }).join('') + '</p></div>';
      $$('[data-b]', corpo).forEach(function(b){ b.addEventListener('click', function(){ var f = B[+b.dataset.b][1]; some(); if(f) f(); }); }); $('h2', corpo).focus({preventScroll: true}); recarrega(); C.atualiza();
    }
    function some(){ if(!viva) return; viva = false; cancelAnimationFrame(quadro); if(d.open) d.close(); d.remove(); }
    function sai(){ if(acabou) return some(); if(!o.segundos && !confirm(T('Se você sair, dá para continuar depois de onde parou. Sair agora?', 'If you leave, you can continue later from where you stopped. Leave now?'))) return; if(o.segundos && i > 0) return termina(); some(); }
    $('.close', d).addEventListener('click', sai); d.addEventListener('cancel', function(e){ e.preventDefault(); sai(); });
    if(o.segundos){ var n3 = 3; corpo.innerHTML = '<p class="rl-3" role="status">3</p>'; var z = setInterval(function(){ if(!viva) return clearInterval(z); n3--; if(n3){ var e = $('.rl-3', corpo); e.textContent = n3; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; } else { clearInterval(z); o.larga().then(function(){ if(!viva) return; fimEm = Date.now() + o.segundos * 1000; pergunta(); quadro = requestAnimationFrame(tique); }, function(e){ erro(e); some(); }); } }, 700); }
    else pergunta();
  }
  function monta(refs){ return banco().then(function(b){ return refs.map(function(r){ var s = String(r[0]).split('/').pop(), q = b[s] && b[s][r[1]]; return q ? {q: q[0], o: q[1]} : null; }); }); }
  function relogio(){
    if(C.prof() && Q) banco();
    if(!C.prof() || !Q){   // treino sem conta: a resposta certa já vem com a pergunta do dia
      var W = []; try{ W = mistura(JSON.parse($('[data-dq]').dataset.dq)).slice(0, 40); }catch(_){} if(!W.length) return;
      return jogar({perguntas: W, segundos: 60, larga: function(){ return Promise.resolve(); }, confere: function(i, k){ return Promise.resolve({ok: W[i].a === k, certa: W[i].a}); }, fim: function(n){ return {n: n, titulo: n >= 15 ? T('Você voou!', 'You flew through it!') : n >= 8 ? T('Mandou bem!', 'Well done!') : T('Fim de jogo', 'Game over'), texto: C.prof() ? '' : T('Entre na sua conta para guardar o recorde e ganhar pontos.', 'Sign in to save your record and earn points.'), botoes: [[T('Jogar de novo', 'Play again'), relogio]].concat(C.prof() ? [] : [[T('Entrar', 'Sign in'), C.login]])}; }});
    }
    var id = 0, o = {perguntas: new Array(1), segundos: 60, larga: function(){ return D.rpc('quiz_comecar', {modo_: 'relogio', idioma: L}).then(function(r){ id = r.id; return monta(r.perguntas); }).then(function(l){ o.perguntas.length = 0; [].push.apply(o.perguntas, l.map(function(x){ return x || {q: '?', o: ['1', '2', '3', '4']}; })); }); },
      confere: function(n, k){ return D.rpc('quiz_responder', {id_: id, n: n, opcao: k}); },
      fim: function(){ return D.rpc('quiz_terminar', {id_: id}).then(function(r){ return {n: r.acertos, pontos: r.pontos, titulo: r.novo ? T('Recorde novo!', 'New record!') : r.acertos >= 15 ? T('Você voou!', 'You flew through it!') : r.acertos >= 8 ? T('Mandou bem!', 'Well done!') : T('Fim de jogo', 'Game over'), texto: T('De ', 'Out of ') + r.respondidas + T(' respondidas. O seu recorde é ', ' answered. Your record is ') + r.recorde + '.', botoes: [[T('Jogar de novo', 'Play again'), relogio]]}; }); }};
    jogar(o);
  }
  function desafio(rival, did){
    if(D.precisa()) return;
    D.rpc('quiz_comecar', {modo_: 'desafio', idioma: L, rival_: did ? null : rival.id, desafio_: did || null}).then(function(r){ return monta(r.perguntas).then(function(l){
      jogar({perguntas: l, n: r.n || 0, acertos: r.acertos || 0, rival: r.rival, confere: function(n, k){ return D.rpc('quiz_responder', {id_: r.id, n: n, opcao: k}); }, fim: function(){ return D.rpc('quiz_terminar', {id_: r.id}).then(function(z){
        var nm = esc(r.rival.apelido); if(z.esperando){ ALVO = null; return {n: z.acertos, de: T('de 10', 'out of 10'), titulo: T('Desafio enviado', 'Challenge sent'), texto: nm + T(' vai responder às mesmas 10 perguntas. Você recebe um aviso com o resultado.', ' will answer the same 10 questions. You will get a notification with the result.')}; }
        return {n: z.acertos + ' × ' + z.deles, de: T('você e ', 'you and ') + nm, pontos: z.pontos, titulo: z.vitoria > 0 ? T('Você venceu!', 'You won!') : z.vitoria < 0 ? T('Não foi dessa vez', 'Not this time') : T('Empate!', 'It is a tie!'), texto: z.acertos === z.deles && z.vitoria ? T('Empate nos acertos: decidiu quem foi mais rápido, ', 'Same score: speed decided it, ') + z.tempo + 's × ' + z.tempo_deles + 's.' : T('Foram as mesmas 10 perguntas para os dois.', 'It was the same 10 questions for both.'), botoes: [[T('Pedir revanche', 'Ask for a rematch'), function(){ desafio(r.rival); }]]}; }); }}); }); }).catch(erro);
  }
  function recarrega(){ return D.rpc('painel_quiz').then(function(r){ Q = r; }, function(){ Q = null; }).then(tela); }
  function linha(q, dir){ return '<li>' + C.avatar(q, 'sm') + '<a href="' + C.perfil(q.id) + '">' + esc(q.apelido) + '</a>' + dir + '</li>'; }
  function tela(){
    if(!EL) return; var S = Q && Q.semana || [], R = Q && Q.recebidos || [], U = Q && Q.ultimos || [], on = C.prof() && Q;
    EL.innerHTML = '<div class="panel rl-p">' + (R.length ? '<div class="rl-r"><h3>' + (R.length === 1 ? T('Desafio no quiz para você', 'A quiz challenge for you') : R.length + T(' desafios no quiz para você', ' quiz challenges for you')) + '</h3><ul>' + R.map(function(x){ return linha(x.quem, '<span class="am-b"><button type="button" class="cta" data-resp="' + x.id + '">' + T('Responder', 'Answer') + '</button><button type="button" class="cta ghost" data-rec="' + x.id + '">' + T('Recusar', 'Decline') + '</button></span>'); }).join('') + '</ul></div>' : '') +
      '<div class="rl-m"><div class="rl-e" aria-hidden="true"><b>60</b><span>' + T('segundos', 'seconds') + '</span></div><div class="rl-x"><h3>' + T('Quantas você acerta em um minuto?', 'How many can you get in a minute?') + '</h3><p>' + T('As perguntas vêm da trilha, embaralhadas. ', 'Questions come from the path, shuffled. ') + (on ? (Q.vale ? T('A primeira partida de hoje vale 1 ponto por acerto, até 20.', 'Your first game today is worth 1 point per right answer, up to 20.') : T('A partida de hoje que valia ponto já foi. Agora é pelo recorde.', 'Today\'s scoring game is done. Now play for the record.')) : T('Com conta, a primeira do dia vale até 20 pontos.', 'With an account, the first game of the day is worth up to 20 points.')) + '</p><p class="crow"><button type="button" class="cta" data-ja>' + T('Começar', 'Start') + '</button>' + (on && Q.recorde ? '<span class="rl-rc">' + T('Seu recorde: ', 'Your record: ') + '<b>' + Q.recorde + '</b></span>' : '') + '</p>' +
      (ALVO ? '<div class="rl-al">' + C.avatar(ALVO, '') + '<p>' + T('10 perguntas iguais para você e ', 'The same 10 questions for you and ') + '<b>' + esc(ALVO.apelido) + '</b>.</p><button type="button" class="cta" data-des>' + T('Jogar e enviar', 'Play and send') + '</button></div>' : on ? '<p class="rl-am">' + T('Para jogar contra alguém, ', 'To play against someone, ') + '<a href="' + ROOT + P.profile + '#amigos">' + T('desafie um amigo pela sua lista', 'challenge a friend from your list') + '</a>.</p>' : '') +
      (U.length ? '<ul class="rl-u">' + U.map(function(x){ return linha(x.quem, '<span class="' + (x.vitoria > 0 ? 'v' : x.vitoria < 0 ? 'd' : '') + '"><b>' + (x.vitoria > 0 ? T('Vitória', 'Win') : x.vitoria < 0 ? T('Derrota', 'Loss') : T('Empate', 'Tie')) + '</b> ' + x.meu + ' × ' + x.dele + '</span>'); }).join('') + '</ul>' : '') + '</div>' +
      '<div class="rl-w"><h3>' + T('Melhores da semana', 'Best this week') + '</h3>' + (S.length ? '<ol>' + S.map(function(x, k){ return '<li><b>' + (k + 1) + '</b>' + C.avatar(x.quem, 'sm') + '<a href="' + C.perfil(x.quem.id) + '">' + esc(x.quem.apelido) + '</a><span>' + x.acertos + '</span></li>'; }).join('') + '</ol>' : '<p>' + T('Ninguém jogou ainda nesta semana.', 'Nobody has played yet this week.') + '</p>') + '</div></div></div>';
  }
  function abre(el){
    if(EL === el) return recarrega(); EL = el;
    el.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; var s = b.dataset; if('ja' in s) relogio(); else if('des' in s) desafio(ALVO); else if(s.resp) desafio(null, +s.resp); else if(s.rec){ b.disabled = true; D.rpc('quiz_recusar', {id_: +s.rec}).then(recarrega, erro); } });
    tela(); recarrega().then(function(){
      var m = /^#desafio(?:=([0-9a-f-]{8,36}|u\d))?$/.exec(location.hash); if(!m) return; var s = el.closest('section'); if(s) s.scrollIntoView();
      if(m[1] && C.prof() && Q) C.sb().from('profiles').select('id,apelido,avatar,avatar_cfg,pontos,apoiador,admin,itens,equipe').eq('id', m[1]).maybeSingle().then(function(r){ if(r.data){ ALVO = r.data; tela(); } });
    });
  }
  window.PDHRelogio = {abre: abre};
})();
