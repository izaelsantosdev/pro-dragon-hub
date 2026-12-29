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
  var ED = null, ABA = 'vivo', SEL = -1, ALVO = null, LK = 'pdh-duelo';
  function local(n){ try{ if(n !== undefined) localStorage.setItem(LK, n); return +localStorage.getItem(LK) || 0; }catch(_){ return 0; } }
  function figura(cfg, muda){ var c = {}; for(var k in cfg) c[k] = cfg[k]; c.v = 6; for(k in muda || {}) c[k] = muda[k]; c.fundo = ''; return A.svg(c, {big: true, vivo: !!muda}); }
  function cara(cfg){ var c = {}; for(var k in cfg) c[k] = cfg[k]; c.v = 6; c.fundo = ''; return A.svg(c, {bust: true, big: true}); }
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

  // ---------- formato da luta e o seu time ----------
  // 1v1 é em até 3 rounds. Em 2v2 e 3v3 a luta é uma só: cada pessoa comanda o time, um lutador por vez, e troca quando quiser
  var FMT = 1, MEU = [], AMG = null, VAGA = -1, DIF = 1; try{ FMT = Math.min(3, Math.max(1, +localStorage.getItem('pdh-formato') || 1)); MEU = JSON.parse(localStorage.getItem('pdh-time') || '[]'); if(!Array.isArray(MEU)) MEU = []; }catch(_){}
  function fmtSala(s){ var m = /^t([23])/.exec(s || ''); return m ? +m[1] : 1; }
  function limpaMate(x){ if(!x || typeof x !== 'object') return null; var y = limpaVV({id: 'v-time00', n: x.n, c: x.c, a: x.a}); return y && x.a && x.a.sexo ? {n: y.n, cor: y.c, au: 2, a: y.a} : null; }
  function deBot(i){ var b = BOTS[i]; return {n: b.n, cor: b.cor, au: 2, a: Object.assign({v: 6}, b.a)}; }
  function meuTime(n){ var L = MEU.map(limpaMate).filter(Boolean).slice(0, n); [2, 4, 1, 3].forEach(function(i){ if(L.length < n && !L.some(function(x){ return x.n === BOTS[i].n; })) L.push(deBot(i)); }); return L; }
  function parceiros(){ var t = meuTime(2), me = eu().n; return (AMG || []).map(function(x){ var p = pessoa(x.quem); return {n: p.n, cor: p.cor, au: 2, a: cfgDe(p), am: 1}; }).concat(BOTS.map(function(b, i){ return deBot(i); })).filter(function(x){ return x.n !== me && !t.slice(0, FMT - 1).some(function(y){ return y.n === x.n; }); }).slice(0, 24); }
  function buscaAmigos(){ if(AMG || !C.prof() || !D.rpc) return; AMG = []; D.rpc('meus_amigos').then(function(r){ AMG = r && r.amigos || []; if(VAGA >= 0) desenha(); }, function(){}); }
  function mudaFmt(n){ if(n === FMT || VV.pn) return; FMT = n; VAGA = -1; try{ localStorage.setItem('pdh-formato', n); }catch(_){} VV.falhou = null; if(VV.st === 'procura') VV.de = Date.now(); mostraEu(); desenha(); casaVV(); }
  function poeMate(i){ var x = parceiros()[i], t = meuTime(2); if(!x || VAGA < 0) return; t[VAGA] = {n: x.n, cor: x.cor, a: x.a}; MEU = t.map(function(y){ return {n: y.n, c: y.cor, a: enxuta(Object.assign({v: 6}, y.a))}; }); try{ localStorage.setItem('pdh-time', JSON.stringify(MEU)); }catch(_){} VAGA = -1; desenha(); }
  function topo(){
    var nm = [T('Você contra outra pessoa, em até 3 rounds.', 'You against someone else, best of 3 rounds.'), T('Você e mais um lutador contra uma dupla. Luta única, sem rounds.', 'You and one more fighter against a duo. One single fight, no rounds.'), T('Você e mais dois lutadores contra um trio. Luta única, sem rounds.', 'You and two more fighters against a trio. One single fight, no rounds.')];
    var h = '<div class="dl-topo"><div class="dl-fmt" role="group" aria-label="' + T('Formato da luta', 'Fight format') + '">' + [1, 2, 3].map(function(n){ return '<button type="button" data-k="f' + n + '" data-fmt="' + n + '" aria-pressed="' + (n === FMT) + '"' + (VV.pn && n !== FMT ? ' disabled' : '') + '>' + n + 'v' + n + '</button>'; }).join('') + '</div><p>' + nm[FMT - 1] + '</p></div>'; if(FMT === 1) return h;
    var E = eu(), t = meuTime(FMT - 1), pc = VAGA >= 0 ? parceiros() : [];
    return h + '<div class="dl-time"><h4>' + T('Seu time', 'Your team') + '</h4><ol><li><span class="dl-rt" style="--cor:' + E.cor + '">' + cara(cfgDe(E)) + '</span><b>' + esc(E.n) + '</b></li>' + t.map(function(x, i){ return '<li><button type="button" data-k="v' + i + '" data-vaga="' + i + '" aria-expanded="' + (VAGA === i) + '"><span class="dl-rt" style="--cor:' + x.cor + '">' + cara(x.a) + '</span><b>' + esc(x.n) + '</b><i>' + T('Mudar', 'Change') + '</i></button></li>'; }).join('') + '</ol></div>' +
      (VAGA >= 0 ? '<div class="dl-parc"><h4>' + (AMG && AMG.length ? T('Escolha um amigo ou um lutador do site', 'Pick a friend or one of our fighters') : T('Escolha um lutador', 'Pick a fighter')) + '</h4><ul>' + pc.map(function(x, i){ return '<li><button type="button" data-k="p' + i + '" data-parc="' + i + '"><span class="dl-rt" style="--cor:' + x.cor + '">' + cara(x.a) + '</span><b>' + esc(x.n) + '</b>' + (x.am ? '<i>' + T('Amigo', 'Friend') + '</i>' : '') + '</button></li>'; }).join('') + '</ul></div>' : '');
  }
  var RIV = {2: [[0, 1], [2, 3], [5, 6]], 3: [[0, 1, 2], [2, 3, 4], [4, 5, 6]]}, DN = [T('Fácil', 'Easy'), T('Normal', 'Normal'), T('Difícil', 'Hard')];
  function botForte(i){ return Object.assign(bot(i), {s: FORCA[i] / 100}); }
  function contraTime(){
    var q = RIV[FMT][DIF], n = FMT, dif = DIF, md = q.reduce(function(a, i){ return a + FORCA[i]; }, 0) / q.length, bis = [T('Lutar de novo', 'Fight again'), function(){ contraTime(); }];
    lutar({titulo: n + 'v' + n, eu: eu(), ele: botForte(q[0]), contra: [md, md, md, md, md].map(Math.round), nivel: 4, palco: 2 + dif * 2 + (n - 2), volta: recarrega, time: {eu: meuTime(n - 1), ele: q.slice(1).map(botForte)}, fim: function(g, v){
      return Promise.resolve({pontos: 0, titulo: v > 0 ? T('Seu time venceu!', 'Your team won!') : '', texto: v > 0 ? (dif < 2 ? T('O outro time caiu inteiro. Já dá para subir a dificuldade.', 'The other team is down. You are ready for a harder one.') : T('Esse era o time mais forte do site.', 'That was the strongest team on the site.')) : v < 0 ? T('Troque de lutador antes que ele caia. Quem sai recupera um pouco da vida.', 'Switch fighters before one falls. Whoever leaves recovers some health.') : T('Os dois times terminaram iguais.', 'Both teams finished even.'), botoes: v > 0 && dif < 2 ? [[T('Subir a dificuldade', 'Go harder'), function(){ DIF = dif + 1; desenha(); contraTime(); }], bis] : [bis]}); }});
  }
  function telaBotTime(){
    var q = RIV[FMT][DIF], t = [eu()].concat(meuTime(FMT - 1)), fila = function(L){ return L.map(function(x){ return '<li><span>' + (x.a ? figura(x.a) : figura(cfgDe(x))) + '</span><b>' + esc(x.n) + '</b></li>'; }).join(''); };
    return '<div class="dl-tv"><img src="' + ROOT + 'assets/luta/c' + (2 + DIF * 2 + (FMT - 2)) + '.webp?v=' + P.v + '" alt="" loading="lazy" decoding="async"><ol class="a n' + FMT + '">' + fila(t) + '</ol><strong aria-hidden="true">VS</strong><ol class="b n' + FMT + '">' + fila(q.map(bot)) + '</ol></div>' +
      '<div class="dl-ti"><div class="dl-fmt" role="group" aria-label="' + T('Dificuldade', 'Difficulty') + '">' + DN.map(function(x, i){ return '<button type="button" data-k="d' + i + '" data-dif="' + i + '" aria-pressed="' + (i === DIF) + '">' + x + '</button>'; }).join('') + '</div><button type="button" class="cta" data-k="lt" data-lutatime>' + T('Começar o ', 'Start the ') + FMT + 'v' + FMT + '</button><label class="dl-len"><input type="checkbox" data-lenta data-k="lenta"' + (lenta() ? ' checked' : '') + '> ' + T('Luta mais lenta', 'Slower fight') + '</label><p>' + T('Contra o bot é treino. Valem pontos as vitórias ao vivo e o duelo em equipe.', 'Bot fights are practice. Live wins and team duels earn points.') + '</p></div>';
  }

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
      var t = ED && ED.equipe || {}, me = C.prof(), md = soma(r.contra) / 500, cola = function(L, fora){ return (L || []).filter(function(x){ return x.quem && x.quem.id !== fora; }).map(function(x){ var p = pessoa(x.quem); return {n: p.n, cor: p.cor, au: 2, a: cfgDe(p)}; }); };
      var meus = cola(t.nossos, me && me.id).concat(meuTime(2)).slice(0, 2), deles = cola(t.deles, r.rival && r.rival.id).concat([3, 5, 2].map(function(i){ return Object.assign(deBot(i), {cor: e.cor}); })).slice(0, 2).map(function(x, i){ x.s = Math.max(.2, md * (i ? .94 : 1.04)); return x; }); q.s = md;
      igual({titulo: T('Duelo de equipe', 'Team duel'), ele: q, contra: r.contra, time: {eu: meus, ele: deles}, fim: function(g){ return termina(r.id)(g).then(function(){ return {titulo: soma(g) + T(' de energia para a equipe', ' energy for your team'), texto: T('As 5 melhores lutas do dia contam. Se a sua equipe vencer, você ganha 10 pontos amanhã.', 'The 5 best fights of the day count. If your team wins, you get 10 points tomorrow.'), botoes: []}; }); }}); });
  }

  var EL = null;
  // ---------- ao vivo: quem está na arena, achar rival, chamar amigo e revanche ----------
  // A lista de quem está aqui e as mensagens da luta passam pelo canal ao vivo do Supabase. Nada disso fica gravado; só o resultado, quando os dois têm conta.
  var VV = {ch: null, st: 'olha', L: [], de: 0, sala: null, pn: null, on: false, erro: false, msg: '', calou: {}, pede: null}, LOT = 6;
  var RID = function(n){ var a = 'abcdefghjkmnpqrstuvwxyz23456789', s = ''; for(var i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
  var ABA_ID = RID(6);
  function convidado(){ var k = 'pdh-visita', v = null; try{ v = sessionStorage.getItem(k); if(!v) sessionStorage.setItem(k, v = RID(8)); }catch(_){ v = VV.vis = VV.vis || RID(8); } return v; }
  function meuVV(){
    var p = C.prof(), l = eu(), v; if(p) return {id: p.id, n: String(p.apelido).slice(0, 24), c: l.cor, a: enxuta(cfgDe(l)), g: 0};
    v = convidado(); var s = 0; for(var i = 0; i < v.length; i++) s = (s * 31 + v.charCodeAt(i)) % 9000; return {id: 'v-' + v, n: T('Visitante ', 'Guest ') + (1000 + s), c: '#ffb81c', a: enxuta(A.clean(A.seed(v))), g: 1};
  }
  function enxuta(c){ var o = {}; for(var k in c) if(c[k] !== '' && c[k] !== null && typeof c[k] !== 'object' && k !== 'fundo') o[k] = c[k]; return o; }
  // tudo o que vem de fora é conferido antes de aparecer na tela
  function limpaVV(x){
    if(x && Array.isArray(x.k) && !x.jaK){ var z = limpaVV(Object.assign({}, x, {k: null})); if(z) z.k = x.k.slice(0, 2).map(limpaMate).filter(Boolean); return z; }
    if(!x || typeof x !== 'object' || !/^(v-[a-z0-9]{4,12}|[0-9a-f-]{8,36}|u\d+)$/.test(x.id)) return null; var a = {}, b = x.a && typeof x.a === 'object' ? x.a : {}, n = 0; for(var k in b) if(n < 40 && /^[a-zA-Z_]{1,14}$/.test(k) && (typeof b[k] === 'number' || /^[#a-zA-Z0-9_-]{0,16}$/.test(b[k]))){ a[k] = b[k]; n++; }
    return {id: x.id, n: String(x.n || '?').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g, '').trim().slice(0, 24) || '?', c: /^#[0-9a-f]{6}$/i.test(x.c) ? x.c : '#8fc7ff', a: a.sexo ? A.clean(a) : A.clean(A.seed(x.id)), g: x.g ? 1 : 0, s: /^(olha|procura|par|luta)$/.test(x.s) ? x.s : 'olha', t: +x.t || 0, p: typeof x.p === 'string' ? x.p : '', r: /^[a-z0-9]{6,24}$/.test(x.r) ? x.r : '', f: +(/^f([23])$/.exec(x.r) || [0, fmtSala(x.r)])[1], i: /^[a-z0-9]{6}$/.test(x.i) ? x.i : ''};
  }
  function lutVV(x){ return {n: x.n, cor: x.c, au: 2, a: x.a}; }
  function eMeu(x){ return x.id === VV.eu.id; }
  function mostraEu(){ if(VV.ch && VV.on){ var m = Object.assign({}, VV.eu, {s: VV.st, t: VV.de, p: VV.par || '', r: VV.st === 'par' || VV.st === 'luta' ? VV.sala || '' : VV.st === 'procura' && FMT > 1 ? 'f' + FMT : '', i: ABA_ID}); VV.ch.track(m); } }
  function estado(s){ if(VV.st === s) return; VV.st = s; if(s === 'procura') VV.de = Date.now(); mostraEu(); pintaVV(); }

  function ligaVV(){
    if(VV.ch || !C.sb() || !C.sb().channel) return; VV.eu = meuVV(); VV.erro = false; var ch = VV.ch = C.sb().channel('arena-vivo', {config: {presence: {key: VV.eu.id + '.' + ABA_ID}, broadcast: {self: false}}});
    ch.on('presence', {event: 'sync'}, ch.pdhSync = function(){ var s = ch.presenceState(), M = {}, F = [], k; for(k in s) (s[k] || []).forEach(function(x){ var y = limpaVV(x), o = {olha: 0, par: 1, procura: 2, luta: 3}; if(!y || !provado(y)) return; if(y.id === VV.eu.id && y.i !== ABA_ID) F.push(y); if(!M[y.id] || o[y.s] > o[M[y.id].s] || o[y.s] === o[M[y.id].s] && y.t > M[y.id].t) M[y.id] = y; }); VV.L = Object.keys(M).map(function(k){ return M[k]; }); VV.fora = F; outroMeu(); casaVV(); pintaVV(); });
    ch.on('broadcast', {event: 'conv'}, function(m){ var x = m.payload || {}, d = limpaVV(x.de); if(x.para === VV.eu.id && d && /^[a-z0-9]{6,24}$/.test(x.sala)) chamado(d, x.sala); });
    ch.on('broadcast', {event: 'nao'}, function(m){ var x = m.payload || {}; if(x.para === VV.eu.id && VV.pn && x.sala === VV.sala && VV.pn.espera && !VV.pn.ele){ largaSala(); VV.msg = T('Agora não deu. Tente outra pessoa ou procure um rival.', 'Not this time. Try someone else or look for a rival.'); pintaVV(); } });
    ch.subscribe(function(s){ if(s === 'SUBSCRIBED'){ provaVV(); VV.on = true; VV.erro = false; mostraEu(); pintaVV(); setTimeout(entraFila, 900); } else if(s === 'CHANNEL_ERROR' || s === 'TIMED_OUT'){ VV.on = false; VV.erro = true; pintaVV(); } else if(s === 'CLOSED') VV.on = false; });
  }
  // cada aparelho com conta prova ao banco de quem é; quem diz ser outra pessoa não entra na lista
  var PROVA = {on: false, m: {}, t: 0};
  function provaVV(){ if(!C.prof()) return; D.rpc('arena_prova', {aba_: ABA_ID}).then(function(){ PROVA.on = true; }, function(e){ if(!/arena_prova|schema cache|PGRST202/.test((e && (e.code + e.message)) || '')) PROVA.on = true; }); }
  function provado(y){ if(y.id.slice(0, 2) === 'v-' || y.id === VV.eu.id) return true; var p = PROVA.m[y.i]; if(p === 'sem') return true; if(p && p.id) return p.id === y.id; if(!p || Date.now() - p > 4000){ PROVA.m[y.i] = Date.now(); clearTimeout(PROVA.t); PROVA.t = setTimeout(confereVV, 120); } return false; }
  function confereVV(){ var L = Object.keys(PROVA.m).filter(function(k){ return typeof PROVA.m[k] === 'number'; }).slice(0, 60); if(!L.length) return; D.rpc('arena_confere', {abas: L}).then(function(r){ (r || []).forEach(function(x){ PROVA.m[x.aba] = x; }); if((r || []).length < L.length) setTimeout(function(){ if(VV.ch && VV.ch.pdhSync) VV.ch.pdhSync(); }, 4200); if(VV.ch && VV.ch.pdhSync) VV.ch.pdhSync(); }, function(){ L.forEach(function(k){ PROVA.m[k] = 'sem'; }); if(VV.ch && VV.ch.pdhSync) VV.ch.pdhSync(); }); }
  function religa(){ var c = VV.ch; VV.ch = null; VV.on = false; if(c) C.sb().removeChannel(c); ligaVV(); pintaVV(); }

  // a mesma conta aberta em outro aparelho: só um deles entra na luta, e o outro sai do caminho calado
  function outroMeu(){
    var F = VV.fora || []; if(!F.length) return; if(VV.conv && F.some(function(x){ return x.s === 'par' || x.s === 'luta'; })) fechaConv();
    if(VV.st === 'procura' && !VV.pn && F.some(function(x){ return x.s === 'luta' || x.s === 'par' || x.s === 'procura' && (x.t > VV.de || x.t === VV.de && x.i > ABA_ID); })){ VV.msg = T('Você entrou na arena em outro aparelho. A luta vai abrir lá.', 'You joined the arena on another device. The fight will open there.'); estado('olha'); pintaVV(); }
  }
  // quem procura é ordenado pela hora de chegada e forma par com o vizinho: os dois lados chegam à mesma conta sozinhos
  function casaVV(){
    if(VV.st !== 'procura' || VV.pn) return; var me = VV.eu.id, ele = VV.L.filter(function(x){ return x.p === me && (x.s === 'par' || x.s === 'luta') && x.r && fmtSala(x.r) === FMT; })[0]; if(ele && !(VV.falhou === ele.r)) return abreSala(ele.r, false, ele, true);
    if(VV.L.filter(function(x){ return x.s === 'luta'; }).length / 2 >= LOT) return; var Q = VV.L.filter(function(x){ return x.s === 'procura' && x.f === FMT && !(VV.calou[x.id] > Date.now()); }).sort(function(a, b){ return a.t - b.t || (a.id < b.id ? -1 : 1); }), i = Q.map(function(x){ return x.id; }).indexOf(me), par = Q[i ^ 1]; if(i < 0 || !par || Q[i].i !== ABA_ID) return;
    var a = i % 2 ? par : Q[i], b = i % 2 ? Q[i] : par, h = 5381, s = a.id + a.t + b.id + b.t; for(var j = 0; j < s.length; j++) h = (h * 33 + s.charCodeAt(j)) >>> 0; abreSala((FMT > 1 ? 't' + FMT : 'q') + h.toString(36) + (a.t % 46656).toString(36).padStart(3, '0'), !(i % 2), par, true);
  }
  function abreSala(sala, dono, ele, auto, espera){ // o canal só dos dois
    largaSala(true); VV.sala = sala; VV.par = ele ? ele.id : ''; VV.msg = ''; var pn = VV.pn = {dono: dono, ele: ele && !auto ? null : null, auto: auto, espera: espera || 0, com: '', n: 0, f: null, rev: 0, quer: 0, foi: 0, chama: ele || null, f_: fmtSala(sala)}, ch = pn.ch = C.sb().channel('luta-' + sala, {config: {broadcast: {self: false}}});
    pn.manda = function(o){ o.i = ABA_ID; ch.send({type: 'broadcast', event: 'j', payload: o}); }; pn.meu = meuTime(pn.f_ - 1); var oi = function(){ pn.manda({k: 'oi', eu: pn.f_ > 1 ? Object.assign({}, VV.eu, {k: pn.meu.map(function(x){ return {n: x.n, c: x.cor, a: enxuta(x.a)}; })}) : VV.eu, d: dono ? 1 : 0, com: pn.com}); };
    var cheia = function(){ var meu = (VV.fora || []).some(function(z){ return z.s === 'par' || z.s === 'luta'; }); var f = pn.f; pn.ele = null; pn.auto = false; largaSala(); if(f) f({k: 'sai'}); VV.msg = meu ? T('A luta abriu no seu outro aparelho.', 'The fight opened on your other device.') : T('Essa sala já está com dois lutadores.', 'That room already has two fighters.'); pintaVV(); };
    ch.on('broadcast', {event: 'j'}, function(m){ var x = m.payload; if(!x || VV.pn !== pn) return;
      // quem abriu a sala fica com o primeiro aparelho que chega e diz com qual ficou; mensagem de qualquer outro aparelho não entra na luta
      if(x.k === 'oi'){ var y = limpaVV(x.eu); if(!y || y.id === VV.eu.id || !!x.d === dono) return; if(!x.i || pn.f_ > 1 && !y.k){ largaSala(); VV.msg = T('Uma das páginas está desatualizada. Recarreguem as duas e chamem de novo.', 'One of the pages is out of date. Reload both and call again.'); return pintaVV(); }
        if(dono){ if(pn.com && pn.com !== x.i) return pn.manda({k: 'cheia', para: x.i}); pn.com = x.i; oi(); } else { if(!x.com) return oi(); if(x.com !== ABA_ID){ if(!pn.com || pn.com === x.i) cheia(); return; } if(pn.com && pn.com !== x.i) return pn.manda({k: 'cheia', para: x.i}); pn.com = x.i; }
        if(!pn.ele){ pn.ele = y; VV.par = y.id; clearTimeout(pn.to); clearInterval(pn.rep); setTimeout(function(){ if(VV.pn === pn) comecaVV(); }, dono ? 350 : 60); } return; }
      if(x.k === 'cheia'){ if(x.para === ABA_ID && (!pn.com || x.i === pn.com)) cheia(); return; }
      if(!pn.com || x.i !== pn.com) return;
      if(x.k === 'rev'){ pn.rev = 1; if(pn.quer) comecaVV(); else { var b = $('.dl-fim .crow [data-i="0"]'); if(b) b.textContent = T('Aceitar a revanche', 'Accept the rematch'); pintaVV(); } return; }
      if(x.k === 'sai' && !pn.lutando){ pn.foi = 1; var z = $('.dl-fim .crow [data-i="0"]'); if(z){ z.disabled = true; z.textContent = pn.ele ? pn.ele.n + T(' já saiu', ' has left') : ''; } if(pn.quer){ largaSala(); VV.msg = T('O rival já saiu. Procure outro.', 'Your rival has left. Look for another one.'); pintaVV(); } return; }
      if(pn.f) pn.f(x); });
    ch.subscribe(function(s){ if(VV.pn !== pn) return; pn.on = s === 'SUBSCRIBED'; if(pn.on && !pn.ele){ oi(); clearInterval(pn.rep); pn.rep = setInterval(function(){ if(VV.pn === pn && !pn.ele) oi(); else clearInterval(pn.rep); }, 1500); } });
    if(!pn.livre) pn.to = setTimeout(function(){ if(VV.pn !== pn || pn.ele) return; if(espera === 'link') return; VV.falhou = sala; largaSala(); if(auto){ VV.st = 'olha'; estado('procura'); } else { VV.msg = T('Ninguém respondeu. Tente outra pessoa ou procure um rival.', 'No answer. Try someone else or look for a rival.'); pintaVV(); } }, auto ? 8000 : 26000);
    estado('par'); mostraEu(); pintaVV();
  }
  function largaSala(quieto){ var pn = VV.pn; if(!pn) return; VV.pn = null; VV.sala = null; VV.par = ''; clearTimeout(pn.to); clearInterval(pn.rep); if(pn.ele) pn.manda({k: 'sai'}); setTimeout(function(){ try{ C.sb().removeChannel(pn.ch); }catch(_){} }, 400); if(!quieto) estado('olha'); }
  function comecaVV(){
    var pn = VV.pn, ele = pn.ele, n = ++pn.n; pn.rev = pn.quer = 0; pn.lutando = true; fechaConv(); estado('luta'); document.title = TIT; var h = 0, s = VV.sala + n; for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
    motor().then(function(){
      if(VV.pn !== pn) return; if(!window.PDHPalco || !window.PDHPalco.tem()){ largaSala(); return D.aviso(T('Este aparelho não consegue abrir a luta ao vivo. O duelo contra o bot funciona.', 'This device cannot open live fights. Bot duels still work.'), true); }
      var sala = VV.sala + (n > 1 ? '-' + n : ''), R = {host: pn.dono, manda: pn.manda, ouve: function(f){ pn.f = f; }, sai: function(){ pn.manda({k: 'sai'}); pn.foi = 1; }, viva: function(){ return pn.on !== false && navigator.onLine !== false; }};
      window.PDHBatalha.lutar({titulo: T('Luta ao vivo contra ', 'Live fight against ') + ele.n, eu: lutVV(VV.eu), ele: lutVV(ele), palco: h % 8 + 1, vale: true, liberado: 9, rede: R, time: pn.f_ > 1 ? {eu: pn.meu, ele: (ele.k || []).concat([deBot(2), deBot(4)]).slice(0, pn.f_ - 1)} : null,
        faltou: function(){ D.aviso(esc(ele.n) + T(' saiu antes de a luta começar.', ' left before the fight started.'), true); if(pn.auto) setTimeout(procuraVV, 300); },
        volta: function(){ pn.lutando = false; VV.parou = 1; setTimeout(function(){ if(VV.pn === pn && !pn.quer && !pn.lutando) largaSala(); pintaVV(); if(!pn.lutando) recarrega(); }, 0); },
        fim: function(g, v, wo){ pn.lutando = false; if(v < 0 && wo === true){ registra(sala, ele, -1, 1); return Promise.resolve({texto: ''}); }
          return registra(sala, ele, wo === 'eu' || wo === 'caiu' ? null : v, v > 0 ? 4 : 1).then(function(r){ var dois = !VV.eu.g && !ele.g, no = esc(ele.n);
            return {titulo: wo === 'eu' || wo === 'caiu' ? T('Luta interrompida', 'Fight interrupted') : wo ? T('Vitória por abandono', 'Win by forfeit') : '', pontos: r.pontos || 0,
              texto: wo === 'eu' ? T('A sua internet caiu no meio da luta. Ela não conta para ninguém.', 'Your internet dropped mid fight. It does not count for anyone.') : wo === 'caiu' ? T('A ligação com ', 'The connection with ') + no + T(' caiu e não voltou. A luta não conta para ninguém.', ' dropped and did not come back. The fight does not count for anyone.') : wo ? no + T(' saiu antes do fim.', ' left before the end.') : v > 0 ? T('Você venceu ', 'You beat ') + no + T(' ao vivo.', ' live.') + (VIVO && !dois ? ' ' + (VV.eu.g ? T('Entre na sua conta para as vitórias ao vivo valerem pontos.', 'Sign in so your live wins earn points.') : T('Contra visitante a luta não vale pontos.', 'Fights against guests do not earn points.')) : VIVO && !r.pontos && r.fechou ? ' ' + T('Essa não somou pontos: valem cinco vitórias por dia, duas contra a mesma pessoa.', 'This one earned no points: five wins a day count, two against the same person.') : '') : v < 0 ? no + T(' levou essa. Peça a revanche.', ' took this one. Ask for a rematch.') : T('Ninguém levou essa. Resolva na revanche.', 'Nobody took this one. Settle it in a rematch.'),
              botoes: (pn.foi || wo && wo !== 'eu' && wo !== 'caiu' ? [] : [[pn.rev ? T('Aceitar a revanche', 'Accept the rematch') : T('Revanche', 'Rematch'), function(){ if(VV.pn !== pn) return; pn.quer = 1; pn.manda({k: 'rev'}); if(pn.rev) comecaVV(); else { ABA = 'vivo'; estado('par'); desenha(); clearTimeout(pn.to); pn.to = setTimeout(function(){ if(VV.pn === pn && pn.quer){ largaSala(); VV.msg = T('A revanche não veio. Procure outro rival.', 'The rematch did not happen. Look for another rival.'); pintaVV(); } }, 25000); } }]]).concat([[T('Procurar outro rival', 'Find another rival'), function(){ largaSala(); setTimeout(procuraVV, 60); }]])}; }); }
      }, {corpo: corpo, cfg: cfgDe, erro: erro, calmo: calmo, lenta: lenta});
    }, function(e){ largaSala(); erro(e); });
  }
  // os dois lados contam o resultado e o banco só fecha quando eles batem
  function registra(sala, ele, v, vezes){ if(v === null || !VIVO || VV.eu.g || ele.g) return Promise.resolve({}); return D.rpc('luta_vivo', {sala_: sala, rival_: ele.id, v_: v}).then(function(r){ r = r || {}; if(r.fechou || vezes <= 1) return r; return new Promise(function(ok){ setTimeout(ok, 1300); }).then(function(){ return registra(sala, ele, v, vezes - 1); }); }, function(){ return {}; }); }
  var VIVO = null, TIT = document.title;
  function painelVV(){ if(!C.sb()) return Promise.resolve(); return D.rpc('painel_vivo').then(function(r){ VIVO = r && r.ok ? r : null; }, function(){ VIVO = null; }).then(pintaVV); }

  function procuraVV(){ VV.parou = 0; VV.auto = 0; if(!VV.ch) ligaVV(); ABA = 'vivo'; if(VV.pn) largaSala(true); VV.msg = ''; VV.st = 'olha'; VV.falhou = null; estado('procura'); desenha(); casaVV(); motor().catch(function(){}); }
  function chamaVV(id){ var x = VV.L.filter(function(y){ return y.id === id; })[0]; if(!x || !VV.on) return; var s = (FMT > 1 ? 't' + FMT : 'c') + RID(9); abreSala(s, true, x, false, 'gente'); VV.pn.espera = 'gente'; VV.ch.send({type: 'broadcast', event: 'conv', payload: {para: id, de: VV.eu, sala: s}}); motor().catch(function(){}); }
  function salaVV(){ var s = (FMT > 1 ? 't' + FMT : 'l') + RID(7); abreSala(s, true, null, false, 'link'); motor().catch(function(){}); copiaVV(); }
  function linkVV(){ return location.origin + location.pathname + '?sala=' + VV.sala + '#duelo'; }
  function copiaVV(){ var t = linkVV(), ok = function(){ D.aviso(T('Link copiado. Mande para o seu amigo.', 'Link copied. Send it to your friend.')); }; try{ navigator.clipboard.writeText(t).then(ok, function(){}); }catch(_){} }
  function mandaVV(){ var t = linkVV(), f = T('Vem lutar comigo ao vivo na Arena do PRO Dragon Hub: ', 'Come fight me live in the PRO Dragon Hub Arena: '); if(navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({title: 'PRO Dragon Hub', text: f, url: t}).catch(function(){}); else window.open('https://wa.me/?text=' + encodeURIComponent(f + t), '_blank', 'noopener'); }

  // alguém chamou você: aparece por cima de tudo, até no meio de uma luta com o bot
  function chamado(d, sala){
    var outro = (VV.fora || []).length, nao = function(){ if(VV.ch) VV.ch.send({type: 'broadcast', event: 'nao', payload: {para: d.id, sala: sala}}); }; if(VV.st === 'luta' || VV.st === 'par' || VV.conv || VV.calou[d.id] > Date.now()) return outro ? 0 : nao();
    var b = document.createElement('div'); b.className = 'vv-conv'; b.setAttribute('role', 'alertdialog'); b.setAttribute('aria-label', T('Convite para lutar', 'Fight invitation')); b.innerHTML = '<span class="vv-r" aria-hidden="true">' + figura(d.a) + '</span><p><b>' + esc(d.n) + '</b> ' + T('chamou você para lutar ao vivo', 'is calling you to a live fight') + (fmtSala(sala) > 1 ? T(' em ', ' in ') + fmtSala(sala) + 'v' + fmtSala(sala) : '') + '</p><button type="button" class="cta" data-ac>' + T('Lutar', 'Fight') + '</button><button type="button" class="cta ghost" data-na>' + T('Agora não', 'Not now') + '</button>';
    (document.querySelector('dialog[open]') || document.body).appendChild(b); VV.conv = b; titulo(T('Chamaram você para lutar!', 'Someone called you to fight!')); b.to = setTimeout(fechaConv, 20000);
    b.addEventListener('click', function(e){ e.stopPropagation(); var t = e.target.closest('button'); if(!t) return; fechaConv(); if('ac' in t.dataset){ ABA = 'vivo'; abreSala(sala, false, d, false, 'gente'); desenha(); } else { VV.calou[d.id] = Date.now() + 9e4; nao(); } });
  }
  function fechaConv(){ if(VV.conv){ clearTimeout(VV.conv.to); VV.conv.remove(); VV.conv = null; } document.title = TIT; }
  function titulo(t){ if(document.hidden) document.title = t; }
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) document.title = TIT; });

  // das 20h às 21h de Brasília a vitória vale o dobro; a arena fica aberta o dia todo
  function hora(){ var n = new Date(), m = (n.getUTCHours() * 60 + n.getUTCMinutes() - 180 + 1440) % 1440, f = 1200, on = m >= f && m < f + 60, d = new Date(n.getTime() + ((f - m + 1440) % 1440) * 6e4), l = function(x){ return x.toLocaleTimeString(PT ? 'pt-BR' : 'en-US', {hour: 'numeric', minute: '2-digit'}).replace(':00', PT ? 'h' : ''); }; return {on: on, as: l(d), fim: l(new Date(n.getTime() + (f + 60 - m) * 6e4)), falta: (f - m + 1440) % 1440}; }
  function faltaTxt(m){ var h = Math.floor(m / 60); return (h ? h + ' h ' : '') + (m % 60) + ' min'; }

  // quem está com a aba Ao vivo na tela já entra na fila. Saiu da tela, trocou de aba ou pediu para parar: sai da fila
  var VISTO = false, SOME = 0, OLHO = null;
  function entraFila(){ if(!VV.on || VV.st !== 'olha' || VV.pn || VV.conv || VV.parou || !VISTO || document.hidden || ABA !== 'vivo' || document.querySelector('dialog[open]')) return; if((VV.fora || []).some(function(x){ return x.s !== 'olha'; })) return; VV.auto = 1; VV.msg = ''; VV.falhou = null; estado('procura'); casaVV(); motor().catch(function(){}); }
  function saiFila(ms){ clearTimeout(SOME); SOME = setTimeout(function(){ if(VV.auto && VV.st === 'procura' && !VV.pn && (!VISTO || document.hidden || ABA !== 'vivo')) estado('olha'); }, ms); }
  function vigiaFila(){ var el = $('#vv'); if(OLHO) OLHO.disconnect(); if(!el){ VISTO = false; saiFila(400); return; } if(!window.IntersectionObserver){ VISTO = true; return entraFila(); } OLHO = new IntersectionObserver(function(L){ var x = L[L.length - 1]; VISTO = x.isIntersecting && (x.intersectionRatio >= .3 || x.intersectionRect.height > innerHeight * .28); if(VISTO){ clearTimeout(SOME); entraFila(); } else saiFila(9000); }, {threshold: [0, .08, .15, .22, .3, .5]}); OLHO.observe(el.closest('.dl-panel') || el); }
  document.addEventListener('visibilitychange', function(){ if(document.hidden) saiFila(12000); else { clearTimeout(SOME); entraFila(); } });

  function telaVivo(){ return topo() + '<div class="vv" id="vv">' + dentroVV() + '</div>'; }
  function dentroVV(){
    if(!VV.eu) VV.eu = meuVV(); var L = VV.L, n = Math.max(L.length, VV.on ? 1 : 0), lu = L.filter(function(x){ return x.s === 'luta'; }).length, me = VV.eu, h = hora(), pn = VV.pn, alvo = pn && (pn.ele || pn.chama), st = VV.st, cheia = lu / 2 >= LOT, outros = L.filter(function(x){ return !eMeu(x); }).sort(function(a, b){ var o = {procura: 0, olha: 1, par: 2, luta: 3}; return o[a.s] - o[b.s] || (a.n < b.n ? -1 : 1); });
    var tit, sub, bt; if(VV.erro){ tit = T('A arena ao vivo não respondeu', 'The live arena did not answer'); sub = T('Pode ser a sua internet. Tente de novo.', 'It may be your connection. Try again.'); bt = '<button type="button" class="cta" data-k="vvr" data-vv="religa">' + T('Tentar de novo', 'Try again') + '</button>'; }
    else if(pn && pn.quer){ tit = T('Esperando ', 'Waiting for ') + esc(pn.ele.n); sub = T('A revanche começa assim que ele aceitar.', 'The rematch starts as soon as they accept.'); bt = '<button type="button" class="cta ghost" data-k="vvc" data-vv="cancela">' + T('Desistir da revanche', 'Drop the rematch') + '</button>'; }
    else if(pn && pn.espera === 'link'){ tit = T('Sua sala está aberta', 'Your room is open'); sub = T('Mande o link. A luta começa quando a pessoa entrar.', 'Send the link. The fight starts when they join.'); bt = '<input class="vv-lk" readonly aria-label="' + T('Link da sala', 'Room link') + '" value="' + esc(linkVV()) + '"><button type="button" class="cta" data-k="vvm" data-vv="manda">' + T('Mandar para um amigo', 'Send to a friend') + '</button><button type="button" class="cta ghost" data-k="vvl" data-vv="copia">' + T('Copiar link', 'Copy link') + '</button><button type="button" class="cta ghost" data-k="vvc" data-vv="cancela">' + T('Fechar a sala', 'Close the room') + '</button>'; }
    else if(pn && pn.espera === 'entra'){ tit = T('Entrando na sala', 'Joining the room'); sub = T('Procurando quem mandou o link.', 'Looking for whoever sent the link.'); bt = '<button type="button" class="cta ghost" data-k="vvc" data-vv="cancela">' + T('Cancelar', 'Cancel') + '</button>'; }
    else if(pn && !pn.auto && !pn.ele && alvo){ tit = T('Chamando ', 'Calling ') + esc(alvo.n); sub = T('A pessoa tem 20 segundos para aceitar.', 'They have 20 seconds to accept.'); bt = '<button type="button" class="cta ghost" data-k="vvc" data-vv="cancela">' + T('Cancelar', 'Cancel') + '</button>'; }
    else if(pn){ tit = T('Rival encontrado', 'Rival found'); sub = alvo ? esc(alvo.n) : ''; bt = ''; }
    else if(st === 'procura'){ tit = cheia ? T('A arena está cheia', 'The arena is full') : T('Procurando rival', 'Looking for a rival'); var ot = L.filter(function(x){ return x.s === 'procura' && x.f !== FMT && !eMeu(x); })[0]; sub = cheia ? T('Você entra assim que uma luta acabar.', 'You are in as soon as a fight ends.') : T('Assim que chegar mais uma pessoa, a luta começa. Enquanto isso, treine com o bot.', 'As soon as one more person shows up, the fight starts. Meanwhile, train with a bot.'); bt = (ot ? '<button type="button" class="cta" data-k="vvf" data-fmt="' + ot.f + '">' + T('Tem gente no ', 'Someone is in ') + ot.f + 'v' + ot.f + T(', lutar lá', ', fight there') + '</button>' : '') + '<button type="button" class="cta' + (ot ? ' ghost' : '') + '" data-k="vvb" data-vv="bot">' + T('Treinar com o bot', 'Train with a bot') + '</button><button type="button" class="cta ghost" data-k="vvs" data-vv="sala">' + T('Chamar um amigo', 'Call a friend') + '</button><button type="button" class="cta ghost" data-k="vvc" data-vv="cancela">' + T('Parar de procurar', 'Stop looking') + '</button>'; }
    else { tit = T('Lute ao vivo', 'Fight live'); sub = FMT > 1 ? T('Cada pessoa comanda o seu time. Troque de lutador quando quiser.', 'Each player leads a team. Switch fighters whenever you like.') : T('Você contra outra pessoa, ao mesmo tempo, sem turno.', 'You against someone else, at the same time, no turns.'); bt = '<button type="button" class="cta" data-k="vvp" data-vv="procura"' + (VV.on ? '' : ' disabled') + '>' + T('Procurar rival', 'Find a rival') + '</button><button type="button" class="cta ghost" data-k="vvs" data-vv="sala"' + (VV.on ? '' : ' disabled') + '>' + T('Chamar um amigo', 'Call a friend') + '</button>'; }
    var S = VIVO && VIVO.semana || [], pts = VIVO ? '<p class="vv-pt">' + (h.on ? T('Cada vitória vale ', 'Each win is worth ') + '<b>30' + T(' pontos', ' points') + '</b>' + T(' até ', ' until ') + h.fim : T('Cada vitória vale ', 'Each win is worth ') + '<b>15' + T(' pontos', ' points') + '</b>' + T(', até 5 por dia', ', up to 5 a day')) + '.</p>' : '';
    return '<div class="vv-palco ' + st + (pn ? ' par' : '') + '"><img src="' + ROOT + 'assets/luta/c1.webp?v=' + P.v + '" alt="" loading="lazy" decoding="async"><p class="vv-on"><i></i><b>' + n + '</b> ' + (n === 1 ? T('na arena agora', 'in the arena now') : T('na arena agora', 'in the arena now')) + (lu ? '<span>' + Math.max(1, Math.round(lu / 2)) + (lu > 2 ? T(' lutas acontecendo', ' fights going on') : T(' luta acontecendo', ' fight going on')) + '</span>' : '') + '</p>' +
      '<div class="vv-ring"><span class="vv-f a">' + figura(me.a) + '<b>' + esc(me.n) + '</b></span><span class="vv-x" aria-hidden="true">VS</span><span class="vv-f b' + (alvo ? '' : ' vazio') + '">' + (alvo ? figura(alvo.a) : figura({sexo: 'M', pele: 'p2', cabelo: 'h16', rosto: 'r0', roupa: 't0', calca: 'c0'})) + '<b>' + (alvo ? esc(alvo.n) : st === 'procura' ? T('procurando', 'searching') : T('seu rival', 'your rival')) + '</b></span></div>' +
      '<div class="vv-ac"><h3>' + tit + '</h3><p role="status">' + (VV.msg && !pn && st === 'olha' ? VV.msg : sub) + '</p><p class="crow">' + bt + '</p></div></div>' +
      '<div class="vv-lado"><div class="vv-hora on"><h4>' + T('Aberta 24 horas', 'Open 24 hours') + '</h4><p>' + T('Com duas pessoas aqui, a luta começa na hora.', 'With two people here, the fight starts right away.') + '</p>' + pts + '</div>' +
      '<div class="vv-gente"><h4>' + T('Quem está aqui', 'Who is here') + '</h4>' + (outros.length ? '<ul>' + outros.slice(0, 8).map(function(x){ return '<li><span class="vv-r" aria-hidden="true">' + rostoVV(x) + '</span><span class="vv-n"><b>' + esc(x.n) + '</b><i class="' + x.s + '">' + {olha: T('Na arena', 'In the arena'), procura: T('Procurando ', 'Looking for ') + (x.f || 1) + 'v' + (x.f || 1), par: T('Entrando na luta', 'Joining a fight'), luta: T('Lutando', 'Fighting')}[x.s] + '</i></span>' + (x.s === 'olha' || x.s === 'procura' ? '<button type="button" class="cta" data-k="c' + x.id + '" data-vvq="' + x.id + '"' + (pn ? ' disabled' : '') + '>' + T('Chamar', 'Call') + '</button>' : '') + '</li>'; }).join('') + '</ul>' + (outros.length > 8 ? '<p class="anota">' + T('E mais ', 'And ') + (outros.length - 8) + T('.', ' more.') + '</p>' : '') : '<p>' + T('Só você por enquanto. Mande o link da sala para um amigo e comecem a movimentar a arena.', 'Just you for now. Send a room link to a friend and get the arena moving.') + '</p>') + '</div>' +
      (S.length ? '<div class="vv-sem"><h4>' + T('Mais vitórias ao vivo na semana', 'Most live wins this week') + '</h4><ol>' + S.map(function(x, i){ return '<li><b>' + (i + 1) + '</b>' + C.avatar(x.quem, 'sm') + '<a href="' + C.perfil(x.quem.id) + '">' + esc(x.quem.apelido) + '</a><span>' + x.vitorias + '</span></li>'; }).join('') + '</ol></div>' : '') + '</div>';
  }
  function rostoVV(x){ return A.svg(Object.assign({}, x.a, {v: 6, fundo: ''}), {bust: true}); }
  var fila_ = 0, HT = '';
  function pintaVV(){ clearTimeout(fila_); fila_ = setTimeout(function(){ var b = $('.dl-abas [data-aba=vivo] .vv-n0', EL || document), n = VV.L.length; if(b){ b.textContent = n; b.hidden = n < 2; } var el = $('#vv'); if(!el) return; var t = dentroVV(); if(t === HT && el.firstChild) return; HT = t; var k = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.k : null; el.innerHTML = t; if(k){ var f = $('[data-k="' + k + '"]', el) || $('.vv-ac .cta', el); if(f) f.focus({preventScroll: true}); } }, 40); }
  setInterval(function(){ if(!document.hidden && ABA === 'vivo') pintaVV(); }, 30000);
  function cliqueVV(s){ if(s.vvq) return chamaVV(s.vvq); ({procura: procuraVV, sala: function(){ VV.parou = 1; if(VV.st === 'procura' && !VV.pn) estado('olha'); salaVV(); }, copia: copiaVV, manda: mandaVV, religa: religa, bot: function(){ VV.auto = 0; ABA = 'bot'; desenha(); if(FMT > 1) contraTime(); else contraBot(Math.max(0, SEL)); }, cancela: function(){ VV.parou = 1; if(VV.pn) largaSala(); else estado('olha'); }}[s.vv] || function(){})(); }
  function chegaLink(){ var m = /[?&]sala=([a-z0-9]{6,24})(&|$)/.exec(location.search); if(!m) return false; try{ history.replaceState(null, '', location.pathname + '#duelo'); }catch(_){} ABA = 'vivo'; abreSala(m[1], false, null, false, 'entra'); motor().catch(function(){}); return true; }
  window.addEventListener('pagehide', function(){ if(VV.pn && VV.pn.ele) VV.pn.manda({k: 'sai'}); });

  // ---------- a seção na Arena ----------
  function recarrega(){ return (C.sb() ? D.rpc('painel_duelo').then(function(r){ ED = r || {sem: true}; }, function(){ ED = {sem: true}; }) : Promise.resolve(ED = {sem: true})).then(function(){ if(C.prof() && ED.sem) ED.nivel = local(); if(!C.prof()) ED.nivel = local(); desenha(); if(C.prof()) C.atualiza(); }); }
  function desenha(){
    if(!EL) return; var foco = document.activeElement && EL.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    var N = (ED.recebidos || []).length, AB = [['vivo', T('Ao vivo', 'Live') + '<span class="vv-n0" hidden></span>'], ['bot', '<span class="dl-gg">' + T('Contra o bot', 'Against bots') + '</span><span class="dl-pp" aria-hidden="true">' + T('Bot', 'Bots') + '</span>'], ['gente', '<span class="dl-gg">' + T('Contra a galera', 'Against fans') + '</span><span class="dl-pp" aria-hidden="true">' + T('Galera', 'Fans') + '</span>' + (N ? ' <span class="dl-n">' + N + '</span>' : '')], ['equipe', '<span class="dl-gg">' + T('Duelo em equipe', 'Team duel') + '</span><span class="dl-pp" aria-hidden="true">' + T('Equipe', 'Team') + '</span>']]; if(!C.sb() || !C.sb().channel) AB = AB.slice(1); if(ED.sem) AB = AB.filter(function(a){ return a[0] === 'vivo' || a[0] === 'bot'; }); if(!AB.some(function(a){ return a[0] === ABA; })) ABA = AB[0][0];
    EL.innerHTML = (AB.length > 1 ? '<div class="ctabs dl-abas" role="tablist" aria-label="' + T('Tipo de duelo', 'Duel type') + '">' + AB.map(function(a){ return '<button type="button" role="tab" id="dl-' + a[0] + '" data-k="aba-' + a[0] + '" data-aba="' + a[0] + '" aria-controls="dl-p" aria-selected="' + (ABA === a[0]) + '"' + (ABA === a[0] ? '' : ' tabindex="-1"') + '>' + a[1] + '</button>'; }).join('') + '</div>' : '') +
      '<div class="panel dl-panel" id="dl-p"' + (AB.length > 1 ? ' role="tabpanel" aria-labelledby="dl-' + ABA + '"' : '') + '>' + (ABA === 'vivo' ? telaVivo() : ABA === 'bot' ? telaBot() : ABA === 'gente' ? telaGente() : telaEquipe()) + '</div>';
    if(foco){ var f = $('[data-k="' + foco + '"]', EL); if(f) f.focus({preventScroll: true}); } HT = ''; pintaVV(); vigiaFila();
  }
  function telaBot(){
    if(FMT > 1) return topo() + telaBotTime();
    var nv = Math.min(7, ED.nivel || 0); if(SEL < 0 || SEL > nv || SEL > 6) SEL = Math.min(6, nv); var b = BOTS[SEL];
    return topo() + '<div class="dl-esc"><div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div><ol>' + BOTS.map(function(x, i){ var tr = i > nv, ok = i < nv; return '<li class="' + (i === SEL ? 'sel' : '') + (tr ? ' tr' : '') + (ok ? ' ok' : '') + '" style="--i:' + i + ';--cor:' + x.cor + '"><button type="button" data-k="b' + i + '" data-b="' + i + '"' + (tr ? ' disabled' : '') + ' aria-pressed="' + (i === SEL) + '"><span class="dl-pe">' + figura(x.a) + '</span><span class="dl-de"><b>' + (i + 1) + '</b><i>' + esc(x.n) + '</i></span><span class="vh">' + (tr ? T('fechado', 'locked') : ok ? T('vencido', 'beaten') : T('aberto', 'open')) + '</span></button></li>'; }).join('') + '</ol></div>' +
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
    var t = ED.equipe; if(!t) return '<div class="dl-seq"><h3>' + T('Cada dia, uma equipe contra outra', 'Every day, one team against another') + '</h3><p>' + T('A luta é 3v3, sem rounds. Cada pessoa luta uma vez por dia, e as 5 melhores lutas de cada equipe são somadas. Quem lutou pela equipe vencedora ganha 10 pontos.', 'Fights are 3v3, no rounds. Everyone fights once a day, and the 5 best fights of each team are added up. Everyone who fought for the winning team gets 10 points.') + '</p><p class="crow">' + (C.prof() ? '<a class="cta" href="#equipes">' + T('Escolher a minha equipe', 'Choose my team') + '</a>' : '<button type="button" class="cta" data-entra>' + T('Entrar para lutar', 'Sign in to fight') + '</button>') + '</p></div>';
    var a = D.eq(t.minha), b = D.eq(t.rival), s = t.forca + t.contra, pc = s ? Math.max(12, Math.min(88, t.forca / s * 100)) : 50;
    function lado(e, f, L, k){ L = L || []; return '<div class="dl-t ' + k + '" style="--cor:' + e.cor + '"><span class="dl-tf">' + figura(e.a) + '</span><div><b>' + esc(e.n) + '</b><strong>' + num(f) + '</strong></div><ol>' + [0, 1, 2, 3, 4].map(function(i){ return L[i] ? '<li>' + C.avatar(L[i].quem, 'sm') + '<span>' + esc(L[i].quem.apelido) + '</span><b>' + L[i].forca + '</b></li>' : '<li class="vz"><span>' + T('Vaga aberta', 'Open spot') + '</span></li>'; }).join('') + '</ol></div>'; }
    return '<div class="dl-eq" style="--p:' + pc + '%;--ca:' + a.cor + ';--cb:' + b.cor + '"><div class="dl-cabo" role="img" aria-label="' + esc(a.n) + ' ' + t.forca + ', ' + esc(b.n) + ' ' + t.contra + '"><i></i></div>' + lado(a, t.forca, t.nossos, 'a') + lado(b, t.contra, t.deles, 'b') + '</div><div class="dl-ep"><p>' + (t.jogou === null || t.jogou === undefined ? T('Você entra com dois colegas de equipe, em luta única. Contam as 5 melhores lutas do dia, e cada pessoa tem uma.', 'You go in with two teammates, in one single fight. The 5 best fights of the day count, one per person.') : T('Você somou ', 'You added ') + '<b>' + t.jogou + '</b>' + T(' de energia hoje. O dia fecha à meia-noite, no horário de Brasília.', ' energy today. The day closes at midnight, Brasília time.')) + (t.ontem ? ' ' + T('Ontem, contra ', 'Yesterday, against ') + esc(D.eq(t.ontem.rival).n) + ', ' + (t.ontem.vitoria > 0 ? T('a sua equipe venceu.', 'your team won.') : t.ontem.vitoria < 0 ? T('a sua equipe perdeu.', 'your team lost.') : T('deu empate.', 'it was a tie.')) : '') + '</p>' + (t.jogou === null || t.jogou === undefined ? '<button type="button" class="cta" data-equipe data-k="equipe">' + T('Lutar pela equipe em 3v3', 'Fight for your team, 3v3') + '</button>' : '') + '</div>';
  }
  var tq = 0;
  function procura(v){
    var ul = $('.dl-res', EL), q = v.trim(); clearTimeout(tq); if(q.length < 2){ ul.innerHTML = ''; return; }
    tq = setTimeout(function(){ C.gente(q, 8).then(function(r){
      var L = r.filter(function(x){ return !C.prof() || x.id !== C.prof().id; }); if(!document.contains(ul)) return; ul.innerHTML = L.length ? L.map(function(x){ return linha(x, '<button type="button" class="cta" data-quem="' + x.id + '">' + T('Desafiar', 'Challenge') + '</button>'); }).join('') : '<li class="vz">' + T('Ninguém com esse apelido.', 'Nobody with that nickname.') + '</li>'; ul.L = L; }); }, 250);
  }
  function abre(el){
    el.addEventListener('pointerover', function(){ motor().catch(function(){}); }, {once: true, passive: true});
    if(EL === el) return ED && desenha(); EL = el;
    el.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return; var s = b.dataset;
      if(s.vv || s.vvq) cliqueVV(s); else if(s.fmt) mudaFmt(+s.fmt); else if(s.vaga){ VAGA = VAGA === +s.vaga ? -1 : +s.vaga; buscaAmigos(); desenha(); } else if(s.parc) poeMate(+s.parc); else if(s.dif){ DIF = +s.dif; desenha(); } else if('lutatime' in s) contraTime(); else if(s.aba){ VAGA = -1; ABA = s.aba; desenha(); } else if(s.b !== undefined){ SEL = +s.b; desenha(); } else if('lutar' in s) contraBot(SEL); else if('sorteia' in s) sorteia(); else if('desafia' in s) desafia(ALVO); else if(s.resp) responde(+s.resp);
      else if(s.rec){ b.disabled = true; D.rpc('recusar_duelo', {id_: +s.rec}).then(recarrega, erro); } else if('equipe' in s) porEquipe(); else if('entra' in s) D.precisa(); else if(s.quem){ var p = ($('.dl-res', EL).L || []).filter(function(x){ return x.id === s.quem; })[0]; if(p) desafia(p); }
    });
    el.addEventListener('input', function(e){ if(e.target.id === 'dl-q') procura(e.target.value); });
    el.addEventListener('change', function(e){ if('lenta' in e.target.dataset) try{ localStorage.setItem(LK + '-lenta', e.target.checked ? '1' : '0'); }catch(_){} });
    el.addEventListener('keydown', function(e){ if(e.target.getAttribute('role') !== 'tab' || !/^Arrow(Left|Right)$/.test(e.key)) return; var L = $$('[role=tab]', el), i = L.indexOf(e.target), n = L[(i + (e.key === 'ArrowRight' ? 1 : L.length - 1)) % L.length]; ABA = n.dataset.aba; desenha(); $('[data-aba=' + ABA + ']', el).focus(); });
    var m = /^#duelo=([0-9a-f-]{8,36}|u\d)$/.exec(location.hash);
    recarrega().then(function(){
      ligaVV(); painelVV(); if(chegaLink()){ desenha(); var sc = el.closest('section'); if(sc) sc.scrollIntoView(); return; }
      if(ED.sem) return; if((ED.recebidos || []).length && /^#duelo/.test(location.hash)){ ABA = 'gente'; desenha(); }
      if(m && C.sb()) C.sb().from('profiles').select('id,apelido,avatar,avatar_cfg,pontos,apoiador,admin,itens,equipe').eq('id', m[1]).maybeSingle().then(function(r){ if(!r.data || (C.prof() && C.prof().id === r.data.id)) return; ALVO = r.data; ABA = 'gente'; desenha(); var s = el.closest('section'); if(s) s.scrollIntoView(); });
    });
  }
  window.PDHDuelo = {abre: abre, recarrega: recarrega};
})();
