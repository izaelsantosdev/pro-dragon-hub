/* PRO Dragon Hub: amigos, ofensiva em dupla e ranking entre amigos. Carregado só no perfil e no ranking. */
(function(){
  var C = window.PDHC, X = window.PDHArena, P = window.PDH || {}; if(!C || !X || !X.d || window.PDHSocial) return;
  var D = X.d, PT = C.PT, T = function(a, b){ return PT ? a : b; }, esc = C.esc, num = C.num, ROOT = P.root || '', M = null, EL = null, RK = null;
  function $(s, r){ return (r || document).querySelector(s); }
  var EN = {'Já foram 20 pedidos': 'That is 20 requests today. More tomorrow.', 'Já são 200': 'You reached the limit of 200 friends.', 'suspensa': 'Your account is suspended for now.'};
  function erro(e){ var m = e && e.message || '', k = Object.keys(EN).filter(function(x){ return m.indexOf(x) >= 0; })[0]; D.aviso(k ? (PT ? m + '.' : EN[k]) : T('Não deu certo agora. Tente de novo em um minuto.', 'That did not work. Try again in a minute.'), true); }
  function busca(){ return D.rpc('meus_amigos').then(function(r){ M = r; return r; }); }
  var FOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M25 3c3 8-2 11 3 16 2-2 3-4 3-7 7 6 11 13 9 21-2 8-8 12-16 12S10 41 8 33c-2-9 5-14 8-19 1 4 2 6 4 7 0-7 1-13 5-18Z" fill="#ff7a1a" stroke="#030717" stroke-width="2.5"/><path d="M24 24c4 5 7 8 6 13-1 3-3 5-6 5s-6-2-6-6 3-6 6-12Z" fill="#ffd23f"/></svg>';
  function linha(q, dir, meio){ return '<li>' + C.avatar(q, 'sm') + '<div class="am-n"><a href="' + C.perfil(q.id) + '">' + esc(q.apelido) + '</a>' + (meio || '') + '</div>' + dir + '</li>'; }
  function dupla(x){
    var s = x.hoje && M.eu_hoje ? T('Os dois já fizeram a lição de hoje', 'Both of you did today\'s lesson') : x.hoje ? T('Já fez a lição de hoje, falta você', 'Did today\'s lesson, now it is your turn') : M.eu_hoje ? T('Você já fez a lição, falta ele', 'You did the lesson, waiting for them') : T('Nenhum dos dois fez a lição de hoje', 'Neither of you did today\'s lesson yet');
    return '<small>' + s + '</small>';
  }
  function tela(){
    if(!EL || !M) return; var A = M.amigos, R = M.recebidos, E = M.enviados;
    EL.innerHTML = (R.length ? '<section class="psec"><div class="sectiontitle"><h2>' + T('Pedidos de amizade', 'Friend requests') + '</h2><span class="rule" aria-hidden="true"></span></div><ul class="am-l panel">' + R.map(function(x){ return linha(x.quem, '<span class="am-b"><button type="button" class="cta" data-sim="' + x.quem.id + '">' + T('Aceitar', 'Accept') + '</button><button type="button" class="cta ghost" data-nao="' + x.quem.id + '">' + T('Recusar', 'Decline') + '</button></span>'); }).join('') + '</ul></section>' : '') +
      '<section class="psec"><div class="sectiontitle"><h2>' + T('Seus amigos', 'Your friends') + '</h2><span class="rule" aria-hidden="true"></span>' + (A.length ? '<span class="pq">' + A.length + '</span>' : '') + '</div>' +
      '<div class="panel am-p"><div class="am-e"><span class="am-f">' + FOGO + '</span><div><h3>' + T('Ofensiva em dupla', 'Joint streak') + '</h3><p>' + T('Quando você e um amigo fazem a lição no mesmo dia, a dupla ganha mais um dia. A cada 7 dias seguidos, 20 pontos para cada um.', 'When you and a friend do the lesson on the same day, your duo gets one more day. Every 7 days in a row, 20 points each.') + '</p></div>' + (M.eu_hoje ? '' : '<a class="cta" href="' + ROOT + P.quiz + '#trilha">' + T('Fazer a lição de hoje', 'Do today\'s lesson') + '</a>') + '</div>' +
      (A.length ? '<ul class="am-l am-g">' + A.map(function(x){ return linha(x.quem, '<span class="am-d' + (x.dupla ? ' on' : '') + '" title="' + T('Recorde: ', 'Best: ') + x.recorde + '">' + FOGO + '<b>' + x.dupla + '</b><span class="vh">' + T(' dias em dupla', ' days together') + '</span></span><span class="am-b"><a class="cta" href="' + ROOT + P.arena + '#duelo=' + x.quem.id + '">' + T('Duelo', 'Duel') + '</a><a class="cta" href="' + ROOT + P.quiz + '#desafio=' + x.quem.id + '">Quiz</a><button type="button" class="am-x" data-sai="' + x.quem.id + '" data-nm="' + esc(x.quem.apelido) + '" aria-label="' + T('Desfazer amizade com ', 'Remove ') + esc(x.quem.apelido) + '">×</button></span>', dupla(x)); }).join('') + '</ul>' : '<p class="am-v">' + T('Você ainda não tem amigos por aqui. Procure pelo apelido ou abra o perfil de alguém e toque em Adicionar.', 'No friends here yet. Search by nickname, or open a profile and tap Add friend.') + '</p>') +
      '<div class="am-q"><label for="am-q">' + T('Procurar pessoas pelo nome', 'Search people by name') + '</label><input id="am-q" type="search" autocomplete="off" maxlength="24" placeholder="' + T('Nome ou parte do nome', 'Name or part of it') + '"><ul class="am-l am-r" aria-live="polite"></ul></div></div></section>' +
      (E.length ? '<section class="psec"><div class="sectiontitle"><h2>' + T('Pedidos enviados', 'Sent requests') + '</h2><span class="rule" aria-hidden="true"></span></div><ul class="am-l panel">' + E.map(function(x){ return linha(x.quem, '<span class="am-b"><button type="button" class="cta ghost" data-cancela="' + x.quem.id + '">' + T('Cancelar', 'Cancel') + '</button></span>'); }).join('') + '</ul></section>' : '');
  }
  function acao(p){ return p.then(busca).then(function(){ tela(); lista(); }, erro); }
  function pede(id, nome){ return D.rpc('amizade_pedir', {u: id}).then(function(r){ D.aviso(r === 'amigos' ? T('Vocês agora são amigos!', 'You are friends now!') : T('Pedido enviado para ', 'Request sent to ') + nome + '.'); return r; }); }
  function clique(e){
    var b = e.target.closest('button'); if(!b) return; var s = b.dataset;
    if(s.sim || s.nao){ b.disabled = true; acao(D.rpc('amizade_responder', {u: s.sim || s.nao, aceita: !!s.sim}).then(function(){ if(s.sim) D.aviso(T('Vocês agora são amigos!', 'You are friends now!')); })); }
    else if(s.cancela){ b.disabled = true; acao(D.rpc('amizade_desfazer', {u: s.cancela})); }
    else if(s.sai){ if(confirm(T('Desfazer a amizade com ' + s.nm + '? A ofensiva em dupla se perde.', 'Remove ' + s.nm + ' from your friends? Your joint streak will be lost.'))) acao(D.rpc('amizade_desfazer', {u: s.sai})); }
    else if(s.add){ b.disabled = true; acao(pede(s.add, s.nm)); }
  }
  var tq = 0;
  function procura(e){
    if(e.target.id !== 'am-q') return; var ul = $('.am-r', EL), q = e.target.value.trim(); clearTimeout(tq); if(q.length < 2){ ul.innerHTML = ''; return; }
    tq = setTimeout(function(){ C.gente(q, 12).then(function(L){
      if(!document.contains(ul) || e.target.value.trim() !== q) return; var ja = {}, A = {}; M.amigos.forEach(function(x){ A[x.quem.id] = 1; }); M.enviados.forEach(function(x){ ja[x.quem.id] = 1; }); L = L.filter(function(x){ return x.id !== C.prof().id; });
      ul.innerHTML = L.length ? L.map(function(x){ return linha(x, '<span class="am-b">' + (A[x.id] ? '<span class="am-ja">' + T('Já é seu amigo', 'Already a friend') + '</span>' : ja[x.id] ? '<span class="am-ja">' + T('Pedido enviado', 'Request sent') + '</span>' : '<button type="button" class="cta" data-add="' + x.id + '" data-nm="' + esc(x.apelido) + '">' + T('Adicionar', 'Add') + '</button>') + '</span>'); }).join('') : '<li class="am-v">' + T('Ninguém com esse nome. Tente só um pedaço dele.', 'Nobody with that name. Try just part of it.') + '</li>'; }); }, 250);
  }
  function amigos(el){ EL = el; if(!el.dataset.ok){ el.dataset.ok = 1; el.addEventListener('click', clique); el.addEventListener('input', procura); } busca().then(tela, function(){ el.innerHTML = '<p class="count">' + T('Os amigos chegam em breve.', 'Friends are coming soon.') + '</p>'; }); }
  // no perfil de outra pessoa
  function botao(b, id, nome){
    if(!C.prof()) return; D.rpc('amizade_com', {u: id}).then(function(s){ pinta(s); }, function(){});
    function pinta(s){ b.hidden = false; b.dataset.s = s; b.disabled = s === 'pedido'; b.className = 'cta' + (s === 'recebido' ? '' : ' ghost'); b.textContent = {nada: T('Adicionar amigo', 'Add friend'), pedido: T('Pedido enviado', 'Request sent'), recebido: T('Aceitar amizade', 'Accept friend request'), amigos: T('Amigos', 'Friends')}[s]; if(s === 'amigos') b.setAttribute('aria-label', T('Vocês são amigos. Desfazer amizade', 'You are friends. Remove friend')); else b.removeAttribute('aria-label'); }
    b.onclick = function(){ var s = b.dataset.s; if(s === 'amigos'){ if(confirm(T('Desfazer a amizade com ' + nome + '? A ofensiva em dupla se perde.', 'Remove ' + nome + ' from your friends? Your joint streak will be lost.'))) D.rpc('amizade_desfazer', {u: id}).then(function(){ pinta('nada'); }, erro); return; } b.disabled = true; pede(id, nome).then(pinta, function(e){ b.disabled = false; erro(e); }); };
  }
  // ranking entre amigos, com a seta de quem subiu ou desceu desde ontem
  function lista(){
    if(!RK || !document.contains(RK) || !M) return; var L = M.ranking;
    RK.innerHTML = '<p class="count">' + T('Pontos desta semana. A seta mostra quem subiu ou desceu desde ontem.', 'Points this week. The arrow shows who moved up or down since yesterday.') + '</p><ol class="rklist panel am-rk">' + L.map(function(x){ var d = x.antes === null || x.antes === undefined ? 0 : x.antes - x.pos, eu = C.prof() && x.quem.id === C.prof().id;
      return '<li' + (eu ? ' class="me"' : '') + '><span class="rpos">' + x.pos + '</span><span class="am-s ' + (d > 0 ? 'sobe' : d < 0 ? 'desce' : '') + '"><i aria-hidden="true"></i><b aria-hidden="true">' + (d ? Math.abs(d) : '') + '</b><span class="vh">' + (d > 0 ? T('subiu ', 'up ') + d : d < 0 ? T('desceu ', 'down ') + -d : T('igual a ontem', 'same as yesterday')) + '</span></span>' + C.avatar(x.quem, 'sm') + '<a href="' + C.perfil(x.quem.id) + '"><b>' + esc(x.quem.apelido) + '</b>' + (eu ? ' <small>(' + T('você', 'you') + ')</small>' : '') + '</a><span class="rsc">' + num(x.pontos) + ' ' + T('pontos', 'points') + '</span></li>'; }).join('') + '</ol>' +
      (L.length < 2 ? '<p class="am-v2">' + T('Adicione amigos para ver quem está na frente.', 'Add friends to see who is ahead.') + ' <a class="cta" href="' + ROOT + P.profile + '#amigos">' + T('Encontrar amigos', 'Find friends') + '</a></p>' : '');
  }
  function ranking(el){ RK = el; if(!C.prof()){ el.innerHTML = '<p class="am-v2">' + T('Entre na sua conta para disputar com os seus amigos.', 'Sign in to compete with your friends.') + ' <button type="button" class="cta" data-entra>' + T('Entrar', 'Sign in') + '</button></p>'; $('[data-entra]', el).addEventListener('click', C.login); return; } busca().then(lista, function(){ el.innerHTML = '<p class="count">' + T('O ranking entre amigos chega em breve.', 'The friends ranking is coming soon.') + '</p>'; }); }
  window.PDHSocial = {amigos: amigos, botao: botao, ranking: ranking};
})();
