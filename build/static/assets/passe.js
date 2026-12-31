// Passe do Guerreiro: conquistas em níveis e prêmios. Os números e os pagamentos vêm do banco (passe_de e resgatar_passe)
(function(){
  var C = window.PDHC, AR = window.PDHArena, PT = (document.documentElement.lang || 'pt').indexOf('pt') === 0, P = window.PDH || {}, ROOT = P.root || '';
  function T(a, b){ return PT ? a : b; }
  function esc(x){ return String(x == null ? '' : x).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function num(n){ return Number(n || 0).toLocaleString(PT ? 'pt-BR' : 'en-US'); }
  // [chave no banco, nome, o que fazer (com {n}), página onde se faz, grupo]
  var S = [
    ['comentarios', T('Comentários', 'Comments'), T('Comente {n} vezes', 'Comment {n} times'), P.news, 0], ['teorias', T('Teorias', 'Theories'), T('Publique {n} teorias', 'Post {n} theories'), P.theories || P.community, 0],
    ['curtidas', T('Curtidas recebidas', 'Likes received'), T('Receba {n} curtidas', 'Get {n} likes'), P.community, 0], ['topicos', T('Posts', 'Posts'), T('Abra {n} conversas na comunidade', 'Start {n} community threads'), P.community, 0],
    ['licoes', T('Dias de treino', 'Training days'), T('Passe uma fase em {n} dias', 'Clear a stage on {n} days'), P.quiz, 1], ['perfeitas', T('Fases perfeitas', 'Perfect stages'), T('Acerte 10 de 10 em {n} fases', 'Get 10 out of 10 in {n} stages'), P.quiz, 1],
    ['sequencia', T('Sequência', 'Streak'), T('Treine {n} dias seguidos', 'Train {n} days in a row'), P.quiz, 1], ['duelos', T('Duelos vencidos', 'Duels won'), T('Vença {n} duelos', 'Win {n} duels'), P.arena + '#duelo', 2],
    ['relogio', T('Contra o relógio', 'Against the clock'), T('Acerte {n} em 60 segundos', 'Get {n} right in 60 seconds'), P.quiz, 1], ['esferas', T('Esferas', 'Dragon Balls'), T('Ache {n} esferas escondidas', 'Find {n} hidden balls'), P.arena + '#esferas', 2],
    ['palpites', T('Palpites certos', 'Right predictions'), T('Acerte {n} palpites do episódio', 'Get {n} episode predictions right'), P.community, 2], ['amigos', T('Amigos', 'Friends'), T('Tenha {n} amigos', 'Have {n} friends'), P.profile + '#amigos', 3],
    ['convites', T('Convites', 'Invites'), T('Traga {n} amigos que treinem 3 dias', 'Bring {n} friends who train for 3 days'), P.profile + '#mis', 3], ['poder', T('Poder', 'Power'), T('Chegue a {n} pontos', 'Reach {n} points'), P.arena, 3]];
  var UM = {comentarios: T('Faça o seu primeiro comentário', 'Post your first comment'), teorias: T('Publique a sua primeira teoria', 'Post your first theory'), curtidas: T('Receba a primeira curtida', 'Get your first like'), topicos: T('Abra a sua primeira conversa', 'Start your first thread'), licoes: T('Passe a sua primeira fase', 'Clear your first stage'), perfeitas: T('Acerte 10 de 10 em uma fase', 'Get 10 out of 10 in one stage'), duelos: T('Vença o seu primeiro duelo', 'Win your first duel'), esferas: T('Ache a primeira esfera', 'Find your first ball'), palpites: T('Acerte um palpite do episódio', 'Get one episode prediction right'), amigos: T('Faça o seu primeiro amigo', 'Make your first friend'), convites: T('Traga um amigo que treine 3 dias', 'Bring a friend who trains for 3 days')};
  var GR = [[T('Comunidade', 'Community'), T('Falar, criar e ajudar.', 'Talk, create and help.')], [T('Quiz', 'Quiz'), T('Treinar todo dia.', 'Train every day.')], [T('Arena', 'Arena'), T('Lutar, procurar e prever.', 'Fight, search and predict.')], [T('Você e os amigos', 'You and your friends'), T('Crescer junto.', 'Grow together.')]];
  // degraus: [estrelas, pontos, peça]. Igual ao passe_degraus() do banco
  var D = [[2, 50], [4, 0, 'acessorio:a26'], [6, 75], [8, 75], [10, 100], [13, 0, 'acessorio:a6'], [16, 100], [19, 100], [22, 0, 'roupa:t16'], [25, 150], [29, 125], [33, 0, 'acessorio:a11'], [37, 150], [41, 150], [45, 200], [50, 0, 'fundo:f3'], [55, 175], [60, 0, 'acessorio:a7'], [65, 200], [70, 300], [76, 225], [82, 0, 'roupa:t12'], [88, 250], [94, 250], [100, 400], [106, 0, 'acessorio:a4'], [112, 300], [118, 350], [124, 400], [130, 1000]];
  var TIT = {5: T('Aprendiz dedicado', 'Dedicated trainee'), 10: T('Guerreiro de elite', 'Elite fighter'), 15: T('Caçador de esferas', 'Ball hunter'), 20: T('Mestre do torneio', 'Tournament master'), 25: T('Lenda do portal', 'Portal legend'), 30: T('Além dos limites', 'Beyond the limits')};
  var NOMES = {'roupa:t16': T('Colete de treino', 'Training vest'), 'roupa:t12': T('Armadura de batalha', 'Battle armor')};
  function nomeP(k){ return NOMES[k] || AR.nome(k); }
  function ix(k){ for(var i = 0; i < S.length; i++) if(S[i][0] === k) return i; return -1; }
  function tier(n){ return n <= 3 ? 0 : n <= 6 ? 1 : n <= 9 ? 2 : 3; }
  function medalha(k, n, cls){ var i = ix(k); return '<span class="cqm' + (n ? '' : ' off') + (cls ? ' ' + cls : '') + '" style="--i:' + i + ';--t:' + tier(n) + '" aria-hidden="true"></span>'; }
  function titulo(d){ var r = ''; for(var k in TIT) if(+k <= d) r = TIT[k]; return r; }
  function meta(s, x){ return x.n === 0 && UM[s[0]] && x.meta === 1 ? UM[s[0]] : s[2].replace('{n}', num(x.meta)); }
  function pend(d){ var n = 0, e = d.estrelas; d.series.forEach(function(x){ n += Math.max(0, x.n - x.pagos); }); var g = 0; D.forEach(function(q, i){ if(i >= d.degrau && q[0] <= e + n) g++; }); return {n: n, g: g}; }
  function premio(i, peq){ var q = D[i]; return q[2] ? AR.peca(q[2]) : TIT[i + 1] ? '<span class="pzt-t">' + medalha('poder', [0, 1, 4, 7, 8, 10, 12][(i + 1) / 5]) + '</span>' : '<img src="' + ROOT + 'assets/av/capsula' + (q[1] >= 200 ? 2 : 1) + '.webp" alt="" width="44" height="92">'; }
  function premioTxt(i){ var q = D[i], l = []; if(q[2]) l.push(nomeP(q[2])); if(TIT[i + 1]) l.push(T('Título ', 'Title ') + '“' + TIT[i + 1] + '”'); if(q[1]) l.push(num(q[1]) + T(' pontos', ' points')); return l.join(T(' e ', ' and ')); }

  // painel completo, só no próprio perfil
  function abre(el){
    var p = C.prof(); if(!p) return; var d = null;
    AR.d.rpc('passe_de', {u: p.id}).then(function(r){ d = r; if(!d) throw 0; pinta(); }).catch(function(){ el.innerHTML = '<p class="count">' + T('O passe não carregou agora. Atualize a página para tentar de novo.', 'The pass did not load. Refresh the page to try again.') + '</p>'; });
    function pinta(){
      var pe = pend(d), g = d.degrau, tot = pe.n + pe.g, px = Math.min(g, 29), ant = g ? D[g - 1][0] : 0, prox = D[px][0], fim = g >= 30, npe = -1; for(var i = g; i < 30; i++) if(D[i][2]){ npe = i; break; }
      var pct = fim ? 100 : Math.max(3, Math.min(100, (d.estrelas - ant) / (prox - ant) * 100));
      var h = '<section class="pz" aria-labelledby="pz-t"><div class="pz-c"><h2 id="pz-t">' + T('Passe do Guerreiro', 'Fighter pass') + '</h2><p>' + T('Cada nível de conquista vale uma estrela. As estrelas sobem o passe e abrem pontos, títulos e peças que só saem aqui.', 'Every achievement level is worth one star. Stars move you up the pass and unlock points, titles and pieces found only here.') + '</p>' +
        '<div class="pz-n"><b>' + g + '</b><span>' + T('Degrau ', 'Step ') + g + T(' de 30', ' of 30') + (titulo(g) ? '<em>' + titulo(g) + '</em>' : '') + '</span></div><div class="pz-b" role="progressbar" aria-valuemin="0" aria-valuemax="' + prox + '" aria-valuenow="' + d.estrelas + '" aria-label="' + T('Estrelas para o próximo degrau', 'Stars to the next step') + '"><i style="width:' + pct + '%"></i></div>' +
        '<p class="pz-f">' + (fim ? T('Você completou os 30 degraus. As conquistas continuam subindo e pagando pontos.', 'You finished all 30 steps. Achievements keep levelling up and paying points.') : '<b>' + num(d.estrelas) + T(' estrelas', ' stars') + '</b>' + (prox - d.estrelas > 1 ? T('. Faltam ', '. ') : T('. Falta ', '. ')) + Math.max(1, prox - d.estrelas) + T(' para o degrau ', ' to go for step ') + (g + 1) + '.') + '</p>' +
        '<p class="crow">' + (tot ? '<button type="button" class="cta" data-res>' + T('Resgatar ', 'Claim ') + tot + (tot > 1 ? T(' prêmios', ' rewards') : T(' prêmio', ' reward')) + '</button>' : '<a class="cta" href="#pz-s">' + T('Ver o que falta', 'See what is left') + '</a>') + '</p><p class="cmsg" role="status"></p></div>' +
        (npe >= 0 ? '<div class="pz-p"><div class="pz-q">' + AR.peca(D[npe][2], 'pz-g') + '</div><p><small>' + T('Próxima peça, no degrau ', 'Next piece, at step ') + (npe + 1) + '</small><b>' + esc(nomeP(D[npe][2])) + '</b></p></div>' : '<div class="pz-p"><img class="chao" src="' + ROOT + 'assets/av/ab-ranking.webp" alt=""></div>') + '</section>';
      h += '<ol class="pzt" tabindex="0" aria-label="' + T('Os 30 degraus do passe', 'The 30 pass steps') + '">' + D.map(function(q, i){ var ok = i < g, ag = i === g, ab = !ok && q[0] <= d.estrelas + pe.n; return '<li class="' + (ok ? 'ok' : ab ? 'ab' : ag ? 'ag' : '') + (q[2] || TIT[i + 1] ? ' raro' : '') + '"><span class="pzt-n">' + (i + 1) + '</span><span class="pzt-i" aria-hidden="true">' + premio(i) + '</span><b>' + esc(q[2] ? nomeP(q[2]) : TIT[i + 1] || num(q[1]) + T(' pontos', ' points')) + '</b><small>' + (ok ? T('Resgatado', 'Claimed') : ab ? T('Pronto para resgatar', 'Ready to claim') : q[0] + T(' estrelas', ' stars')) + '</small></li>'; }).join('') + '</ol>';
      h += '<div id="pz-s">' + GR.map(function(gr, gi){ return '<section class="cqg"><h3>' + gr[0] + '</h3><p>' + gr[1] + '</p><ul>' + S.map(function(s){ if(s[4] !== gi) return ''; var x = d.series.filter(function(y){ return y.k === s[0]; })[0] || {n: 0, v: 0, pagos: 0, meta: 1, antes: 0}, mx = x.meta == null, w = mx ? 100 : Math.max(2, Math.min(100, x.v / x.meta * 100)), pr = x.n - x.pagos;
          return '<li' + (pr > 0 ? ' class="pr"' : '') + '><a href="' + ROOT + s[3] + '">' + medalha(s[0], x.n) + '<span class="cq-t"><b>' + s[1] + '</b><em>' + (x.n ? T('Nível ', 'Level ') + x.n : T('Ainda não começou', 'Not started')) + '</em><span>' + (mx ? T('Nível máximo. Você zerou esta.', 'Top level. You finished this one.') : meta(s, x)) + '</span><i class="cq-b"><i style="width:' + w + '%"></i></i><small>' + (mx ? num(x.v) : num(x.v) + T(' de ', ' of ') + num(x.meta)) + '<u>' + (pr > 0 ? T('Prêmio pronto', 'Reward ready') : mx ? '' : T('1 estrela e ', '1 star and ') + x.ganha + T(' pontos', ' points')) + '</u></small></span></a></li>'; }).join('') + '</ul></section>'; }).join('') + '</div>' +
        '<p class="count cq-r">' + T('Para ser justo: contam até 20 comentários e 5 vitórias em duelo por dia. A maioria das conquistas não tem limite de nível.', 'To keep it fair: up to 20 comments and 5 duel wins count per day. Most achievements have no level limit.') + '</p>';
      el.innerHTML = h;
      var ol = el.querySelector('.pzt'), at = ol.children[px]; ol.scrollLeft = Math.max(0, at.offsetLeft - ol.clientWidth / 2 + at.clientWidth / 2);
      el.querySelectorAll('a[href*="' + P.profile + '#"]').forEach(function(a){ a.addEventListener('click', function(e){ var t = document.querySelector('[data-ptab="' + a.hash.slice(1) + '"]'); if(t){ e.preventDefault(); t.click(); t.scrollIntoView({behavior: 'smooth', block: 'center'}); } }); });
      var b = el.querySelector('[data-res]'); if(b) b.addEventListener('click', function(){ b.disabled = true; resgata().then(function(){ return AR.d.rpc('passe_de', {u: p.id}); }).then(function(r){ d = r; pinta(); if(C.atualiza) C.atualiza(); }, function(){ b.disabled = false; var m = el.querySelector('.cmsg'); m.textContent = T('Não deu certo agora. Tente de novo.', 'That did not work. Try again.'); m.className = 'cmsg err'; }); });
    }
  }
  function resgata(){ return AR.d.rpc('resgatar_passe').then(function(r){ festa(r); return r; }); }
  function festa(r){
    var N = {}, L; (r.novas || []).forEach(function(x){ if(!N[x.k] || N[x.k] < x.n) N[x.k] = x.n; }); L = Object.keys(N); var dg = r.degraus || [], d = document.createElement('dialog'), foco = document.activeElement; if(!L.length && !dg.length) return;
    var ult = dg.length ? dg[dg.length - 1].d : 0, pc = dg.filter(function(x){ return x.peca; }), tt = ''; dg.forEach(function(x){ if(TIT[x.d]) tt = TIT[x.d]; });
    d.className = 'pzd'; d.setAttribute('aria-labelledby', 'pzd-t');
    d.innerHTML = '<div class="pzd-w"><p class="pzd-p">+' + num(r.pontos) + '<span>' + T('pontos', 'points') + '</span></p><h2 id="pzd-t" tabindex="-1">' + (ult ? T('Você chegou ao degrau ', 'You reached step ') + ult : T('Conquista nova', 'New achievement')) + '</h2>' + (tt ? '<p class="pzd-tt">' + T('Título liberado: ', 'Title unlocked: ') + '<b>' + tt + '</b></p>' : '') +
      (pc.length ? '<ul class="pzd-x">' + pc.map(function(x){ return '<li>' + AR.peca(x.peca) + '<b>' + esc(nomeP(x.peca)) + '</b></li>'; }).join('') + '</ul>' : '') + (L.length ? '<ul class="pzd-m">' + L.map(function(k){ return '<li>' + medalha(k, N[k]) + '<b>' + S[ix(k)][1] + '</b><small>' + T('Nível ', 'Level ') + N[k] + '</small></li>'; }).join('') + '</ul>' : '') +
      '<div class="crow">' + (pc.length ? '<a class="cta ghost" href="' + ROOT + P.avatar + '">' + T('Usar no avatar', 'Use on my avatar') + '</a>' : '') + '<button type="button" class="cta" data-x>' + T('Continuar', 'Continue') + '</button></div></div>';
    document.body.appendChild(d); d.addEventListener('close', function(){ d.remove(); if(foco && document.contains(foco)) foco.focus(); }); d.querySelector('[data-x]').addEventListener('click', function(){ d.close(); }); d.showModal(); d.querySelector('h2').focus({preventScroll: true});
  }
  // resumo que aparece no perfil de qualquer pessoa
  function mural(el, d, eu){
    if(!d || !d.series){ (el.closest('section') || el).hidden = true; return; } var L = d.series.slice().sort(function(a, b){ return b.n - a.n; });
    el.innerHTML = '<ul class="cqv">' + L.map(function(x){ var s = S[ix(x.k)]; return s ? '<li' + (x.n ? '' : ' class="off"') + '>' + medalha(x.k, x.n) + '<b>' + s[1] + '</b><small>' + (x.n ? T('Nível ', 'Level ') + x.n : T('Ainda não', 'Not yet')) + '</small></li>' : ''; }).join('') + '</ul>';
  }
  // aviso no site inteiro quando há prêmio esperando. Uma vez para cada prêmio novo
  function avisa(){
    var p = C.prof(); if(!p || document.querySelector('dialog[open],.gv-m,.muro69') || /\/(perfil|profile)\.html/.test(location.pathname.replace(/\/$/, '/index.html').replace(/(\/[\w-]+)$/, '$1.html'))) return;
    try{ var u = +sessionStorage.getItem('pdh-pz') || 0; if(Date.now() - u < 6e5) return; sessionStorage.setItem('pdh-pz', Date.now()); }catch(_){ return; }
    AR.d.rpc('passe_de', {u: p.id}).then(function(d){
      if(!d || !d.series) return; if(window.PDHAV && PDHAV.passe) PDHAV.passe(); var pe = pend(d), id = d.estrelas + pe.n + '-' + d.degrau, v = ''; try{ v = localStorage.getItem('pdh-pz-v') || ''; }catch(_){} if(!pe.n && !pe.g || v === id || document.querySelector('dialog[open]')) return; try{ localStorage.setItem('pdh-pz-v', id); }catch(_){}
      var x = d.series.filter(function(y){ return y.n > y.pagos; })[0], t = document.createElement('div'), s = x && S[ix(x.k)]; t.className = 'pza'; t.setAttribute('role', 'status');
      t.innerHTML = (x ? medalha(x.k, x.n) : '') + '<span><b>' + (s ? s[1] + T(', nível ', ', level ') + x.n : T('Degrau novo no passe', 'New pass step')) + '</b>' + (pe.n + pe.g > 1 ? pe.n + pe.g + T(' prêmios esperando você', ' rewards waiting for you') : T('Seu prêmio está esperando', 'Your reward is waiting')) + '</span><a href="' + ROOT + P.profile + '#passe">' + T('Resgatar', 'Claim') + '</a><button type="button" aria-label="' + T('Fechar', 'Close') + '">×</button>';
      t.querySelector('button').addEventListener('click', function(){ t.remove(); }); document.body.appendChild(t); setTimeout(function(){ t.remove(); }, 15000);
    }).catch(function(){});
  }
  window.PDHPasse = {abre: abre, mural: mural, medalha: medalha, titulo: titulo, avisa: avisa, S: S, D: D, nome: function(k){ var s = S[ix(k)]; return s ? s[1] : ''; }};
})();
