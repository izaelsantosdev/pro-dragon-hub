// PRO Dragon Hub: comunidade (login, perfis, comentários, teorias, ranking) com Supabase.
// Só liga quando assets/config.js tem SUPABASE_URL e SUPABASE_KEY.
(function(){
  'use strict';
  var CFG = window.PDH || {}, L = CFG.lang === 'en' ? 'en' : 'pt', PT = L === 'pt', ROOT = CFG.root || '';
  if(!window.SUPABASE_URL || !window.SUPABASE_KEY) return;

  var TX = PT ? {
    signin:'Entrar', myprofile:'Meu perfil', ranking:'Ranking dos fãs', signout:'Sair',
    ltitle:'Entrar na comunidade', lintro:'Digite seu e-mail. Vamos mandar um link de acesso, sem senha para decorar.', email:'Seu e-mail',
    consent:'Tenho 13 anos ou mais, ou a autorização dos meus responsáveis, e aceito os termos e a política de privacidade.', send:'Receber link de acesso', sending:'Enviando...',
    sent:'Pronto! Abra o e-mail que mandamos e clique no link para entrar. Pode levar alguns minutos e às vezes cai no spam.',
    needconsent:'Marque a caixa de confirmação para continuar.', bademail:'Digite um e-mail válido.', close:'Fechar', terms:'Termos', privacy:'Privacidade',
    comments:'Comentários', theories:'Teorias dos fãs', write:'Escreva o que você achou desta matéria...', writeth:'Conte a sua teoria. De qual episódio, capítulo ou vídeo ela parte?',
    thtitle:'Título da teoria', post:'Publicar', posting:'Publicando...', spoiler:'Tem spoiler', loginto:'Entre para comentar e ganhar pontos.', empty:'Ninguém comentou ainda. Seja o primeiro!',
    emptyth:'Nenhuma teoria ainda. Que tal publicar a primeira?', reply:'Responder', like:'Curtir', liked:'Curtido', report:'Denunciar', del:'Apagar', sense:'Faz sentido', far:'Viajou',
    votes:'votos', showsp:'Mostrar spoiler', reported:'Obrigado. Vamos revisar.', confirmdel:'Apagar este comentário?', confirmrep:'Denunciar este conteúdo por desrespeito, spam ou spoiler sem aviso?',
    badword:'Seu texto tem palavras que não são permitidas na comunidade. Ajuste e tente de novo.', tooshort:'Escreva pelo menos 2 caracteres.', error:'Algo deu errado. Tente de novo em instantes.',
    order:'Ordem', top:'Em destaque', recent:'Mais recentes', you:'você', level:'Nível', points:'pontos', joined:'Na comunidade desde',
    edit:'Editar perfil', save:'Salvar', saved:'Perfil salvo!', nick:'Apelido', nickhint:'De 3 a 24 caracteres. É assim que os outros fãs vão te ver.', nicktaken:'Esse apelido já está em uso. Escolha outro.',
    avatar:'Avatar', avdesc:'Descrição do avatar', avdeschint:'Para quem usa leitor de tela. Ex.: Goku sorrindo, de cabelo dourado.', bio:'Sobre você', fav:'Personagem favorito', lang:'Idioma do ranking',
    stats:['Comentários', 'Teorias', 'Curtidas recebidas', 'Melhor nota no teste'], badges:'Conquistas', recentp:'Últimas participações', nonep:'Ainda sem participações.',
    notfound:'Perfil não encontrado.', loginprof:'Entre para criar o seu perfil, comentar nas matérias, publicar teorias e subir no ranking.', delacc:'Para apagar sua conta e seus dados, fale com a gente pela página de contato.',
    rkempty:'O ranking ainda está vazio. Comente, publique teorias e faça o teste para aparecer aqui!', quizsaved:'Nota salva no seu perfil e no ranking.', quizlogin:'Entre na comunidade para salvar sua nota no ranking.',
    seeprof:'Ver perfil', tlogin:'Entrar', tsignup:'Criar conta', forgot:'Esqueci minha senha', forgotsent:'Se esse e-mail tiver conta, mandamos um link para criar uma senha nova.', forgotneed:'Digite seu e-mail no campo acima.', magic:'Entrar sem senha (link no e-mail)', magicsent:'Se esse e-mail tiver conta, mandamos um link de acesso.', newpwt:'Crie sua nova senha', newpwok:'Senha nova salva! Você já está dentro.', signupok:'Conta criada! Bem-vindo à comunidade.', signupmail:'Quase lá: mandamos um e-mail de confirmação para {e}. Clique no link para ativar a conta.', exists:'Esse e-mail já tem conta. Use a aba Entrar.', already:'Você entrou como', goprof:'Ir para o meu perfil', goback:'Voltar para onde eu estava', nosb:'A comunidade está fora do ar agora. Tente de novo mais tarde.',
  qqnext:'Próxima', qqsend:'Ver resultado', qqres:'Você acertou {n} de {t}', qqpts:'+{p} pontos no seu ranking.', qqagain:'Você já tinha feito este quiz. Só a primeira tentativa vale pontos.', qqlogin:'Entre na comunidade para os seus acertos valerem pontos.', qqback:'Voltar para a matéria', qqerr:'Não deu para corrigir agora. Tente de novo em instantes.',
  ytt:'Apoie o canal e ganhe pontos', ytlike:'Curtir no YouTube', ytcom:'Comentar no YouTube', ytdone:'Feito', ytpts:'+5 pontos! Obrigado por apoiar o canal.', ytsub:'Inscrever-se no canal', ytsubp:'+50 pontos uma vez', ytsubdone:'Inscrito', ytjoin:'Seja membro do canal', ytjoinp:'Membros ganham o selo de apoiador e 200 pontos por mês. Depois de assinar, mande seu apelido pela página de contato para liberarmos o selo.', ytlogin:'Entre para ganhar pontos apoiando o canal.', ythint:'Abre o YouTube em outra aba. Conta pontos uma vez por vídeo.',
  pwtitle:'Entrar com senha', pw:'Senha', pwlogin:'Entrar', pwbad:'E-mail ou senha incorretos. Se você ainda não criou uma senha, entre pelo link no e-mail e crie a senha no seu perfil.', pwset:'Senha de acesso', pwhint:'Opcional. Com uma senha você entra em qualquer aparelho sem esperar o e-mail. Mínimo de 8 caracteres.', pwnew:'Nova senha', pwconf:'Repita a senha', pwsave:'Salvar senha', pwshort:'A senha precisa ter pelo menos 8 caracteres.', pwdiff:'As duas senhas não são iguais.', pwok:'Senha salva! Agora você também pode entrar com e-mail e senha.', qrelsaved:'Acertos salvos: {p} pontos para o seu ranking.', qrellogin:'Entre na comunidade para os seus acertos valerem pontos no ranking.', google:'Entrar com Google', or:'ou', supporter:'Apoiador', mission:'Missão da semana', mhint:'Complete tudo até domingo e ganhe 150 pontos.', mitems:['Fazer 3 comentários', 'Publicar 1 teoria', 'Fazer o teste 2 vezes', 'Votar ou curtir 5 vezes'], mclaim:'Resgatar 150 pontos', mdone:'Missão desta semana concluída!', mgot:'150 pontos resgatados!', fanweek:'Fãs da semana', toptheory:'Teoria mais votada do mês', likes:'curtidas', readit:'Ler a teoria', go:'para o próximo nível', max:'Nível máximo alcançado!', ago:['agora', 'há {n} min', 'há {n} h', 'há {n} dias'], th:'Teoria', of:'de'
  } : {
    signin:'Sign in', myprofile:'My profile', ranking:'Fan ranking', signout:'Sign out',
    ltitle:'Join the community', lintro:'Type your email. We will send you a sign-in link, no password to remember.', email:'Your email',
    consent:'I am 13 or older, or have my parent\'s permission, and I accept the terms and the privacy policy.', send:'Send me a sign-in link', sending:'Sending...',
    sent:'Done! Open the email we sent and click the link to sign in. It can take a few minutes and sometimes lands in spam.',
    needconsent:'Tick the confirmation box to continue.', bademail:'Type a valid email.', close:'Close', terms:'Terms', privacy:'Privacy',
    comments:'Comments', theories:'Fan theories', write:'Write what you thought of this story...', writeth:'Tell us your theory. Which episode, chapter or video does it start from?',
    thtitle:'Theory title', post:'Post', posting:'Posting...', spoiler:'Contains spoilers', loginto:'Sign in to comment and earn points.', empty:'No comments yet. Be the first!',
    emptyth:'No theories yet. Why not post the first one?', reply:'Reply', like:'Like', liked:'Liked', report:'Report', del:'Delete', sense:'Makes sense', far:'Too far',
    votes:'votes', showsp:'Show spoiler', reported:'Thanks. We will review it.', confirmdel:'Delete this comment?', confirmrep:'Report this for disrespect, spam or an unmarked spoiler?',
    badword:'Your text has words that are not allowed in the community. Edit it and try again.', tooshort:'Write at least 2 characters.', error:'Something went wrong. Try again in a moment.',
    order:'Order', top:'Top', recent:'Newest', you:'you', level:'Level', points:'points', joined:'In the community since',
    edit:'Edit profile', save:'Save', saved:'Profile saved!', nick:'Nickname', nickhint:'3 to 24 characters. This is how other fans will see you.', nicktaken:'That nickname is taken. Pick another one.',
    avatar:'Avatar', avdesc:'Avatar description', avdeschint:'For screen reader users. E.g.: Goku smiling, with golden hair.', bio:'About you', fav:'Favorite character', lang:'Ranking language',
    stats:['Comments', 'Theories', 'Likes received', 'Best quiz score'], badges:'Achievements', recentp:'Latest activity', nonep:'No activity yet.',
    notfound:'Profile not found.', loginprof:'Sign in to create your profile, comment on stories, post theories and climb the ranking.', delacc:'To delete your account and your data, reach us through the contact page.',
    rkempty:'The ranking is still empty. Comment, post theories and take the quiz to show up here!', quizsaved:'Score saved to your profile and the ranking.', quizlogin:'Join the community to save your score to the ranking.',
    seeprof:'See profile', tlogin:'Sign in', tsignup:'Create account', forgot:'I forgot my password', forgotsent:'If that email has an account, we sent a link to set a new password.', forgotneed:'Type your email in the field above.', magic:'Sign in without a password (email link)', magicsent:'If that email has an account, we sent a sign-in link.', newpwt:'Create your new password', newpwok:'New password saved! You are signed in.', signupok:'Account created! Welcome to the community.', signupmail:'Almost there: we sent a confirmation email to {e}. Click the link to activate your account.', exists:'That email already has an account. Use the Sign in tab.', already:'You are signed in as', goprof:'Go to my profile', goback:'Go back to where I was', nosb:'The community is offline right now. Try again later.',
  qqnext:'Next', qqsend:'See result', qqres:'You got {n} out of {t}', qqpts:'+{p} points for your ranking.', qqagain:'You had already taken this quiz. Only the first try earns points.', qqlogin:'Join the community so your right answers earn points.', qqback:'Back to the story', qqerr:'Could not check your answers right now. Try again in a moment.',
  ytt:'Support the channel and earn points', ytlike:'Like on YouTube', ytcom:'Comment on YouTube', ytdone:'Done', ytpts:'+5 points! Thanks for supporting the channel.', ytsub:'Subscribe to the channel', ytsubp:'+50 points, once', ytsubdone:'Subscribed', ytjoin:'Become a channel member', ytjoinp:'Members get the supporter badge and 200 points a month. After joining, send your nickname through the contact page so we can unlock the badge.', ytlogin:'Sign in to earn points for supporting the channel.', ythint:'Opens YouTube in another tab. Counts once per video.',
  pwtitle:'Sign in with a password', pw:'Password', pwlogin:'Sign in', pwbad:'Wrong email or password. If you have not created a password yet, sign in with the email link and set one on your profile.', pwset:'Password', pwhint:'Optional. With a password you can sign in on any device without waiting for the email. At least 8 characters.', pwnew:'New password', pwconf:'Repeat the password', pwsave:'Save password', pwshort:'The password needs at least 8 characters.', pwdiff:'The two passwords do not match.', pwok:'Password saved! You can now also sign in with email and password.', qrelsaved:'Score saved: {p} points for your ranking.', qrellogin:'Join the community so your right answers earn ranking points.', google:'Sign in with Google', or:'or', supporter:'Supporter', mission:'Weekly mission', mhint:'Finish everything by Sunday and earn 150 points.', mitems:['Post 3 comments', 'Post 1 theory', 'Take the quiz twice', 'Vote or like 5 times'], mclaim:'Claim 150 points', mdone:'This week\'s mission is complete!', mgot:'150 points claimed!', fanweek:'Fans of the week', toptheory:'Top theory of the month', likes:'likes', readit:'Read the theory', go:'to the next level', max:'Top level reached!', ago:['now', '{n} min ago', '{n} h ago', '{n} days ago'], th:'Theory', of:'of'
  };
  var LEVELS = [[0, 'Saibaman', 'Saibaman'], [500, 'Guerreiro Z', 'Z Fighter'], [2000, 'Super Saiyajin', 'Super Saiyan'], [6000, 'Super Saiyajin Deus', 'Super Saiyan God'], [12000, 'Super Saiyajin Blue', 'Super Saiyan Blue'], [25000, 'Instinto Superior', 'Ultra Instinct']];
  var COLORS = ['#ff6b00', '#5fb8ff', '#b46cff', '#7ee07a', '#ffb81c', '#ff5d8f', '#4dd6c4'];
  var BAD = /\b(porra|caralho|buceta|puta|puto|viad[oa]|fdp|arrombad[oa]|desgra[cç]ad[oa]|vagabund[oa]|cuz[aã]o|fuck|shit|bitch|cunt|nigg|fag|retard)/i;

  function esc(x){ return String(x == null ? '' : x).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function level(p){ var cur = LEVELS[0], nxt = null; for(var i = 0; i < LEVELS.length; i++){ if(p >= LEVELS[i][0]){ cur = LEVELS[i]; nxt = LEVELS[i + 1] || null; } } return {name: PT ? cur[1] : cur[2], min: cur[0], next: nxt ? nxt[0] : null}; }
  function num(n){ return Number(n || 0).toLocaleString(PT ? 'pt-BR' : 'en-US'); }
  function ago(d){ var s = (Date.now() - new Date(d).getTime()) / 1000; if(s < 60) return TX.ago[0]; if(s < 3600) return TX.ago[1].replace('{n}', Math.floor(s / 60)); if(s < 86400) return TX.ago[2].replace('{n}', Math.floor(s / 3600)); if(s < 86400 * 30) return TX.ago[3].replace('{n}', Math.floor(s / 86400)); return new Date(d).toLocaleDateString(PT ? 'pt-BR' : 'en-US'); }
  function avById(k){ var A = window.AVATARES || []; for(var i = 0; i < A.length; i++) if(A[i].k === k) return A[i]; return A[0] || null; }
  function colorOf(id){ var h = 0; String(id).split('').forEach(function(c){ h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return COLORS[h % COLORS.length]; }
  function avatar(p, cls){
    var a = avById(p && p.avatar), alt = p && p.avatar_desc ? esc(p.avatar_desc) : '';
    if(a) return '<span class="cav ' + (cls || '') + '"><img src="' + esc(a.img) + '" alt="' + alt + '" style="object-position:' + esc(a.pos) + '" loading="lazy"></span>';
    var n = (p && p.apelido) || '?';
    return '<span class="cav ' + (cls || '') + '" style="--c:' + colorOf(p && p.id) + '" aria-hidden="true">' + esc(n.slice(0, 2).toUpperCase()) + '</span>';
  }
  function apo(p){ return p && p.apoiador ? '<span class="capo">' + TX.supporter + '</span>' : ''; }
  function profUrl(id){ return ROOT + CFG.profile + '?u=' + encodeURIComponent(id); }
  function status(el, msg, kind){ if(!el) return; el.textContent = msg; el.className = 'cmsg' + (kind ? ' ' + kind : ''); }

  // carrega a biblioteca do Supabase só quando precisa
  var sb = null, me = null, myProf = null, ready = [], RECOVERY = location.hash.indexOf('type=recovery') >= 0;
  function loginUrl(){ return ROOT + CFG.login + '?volta=' + encodeURIComponent(location.pathname + location.search); }
  function goLogin(){ location.href = loginUrl(); }
  function onReady(f){ if(sb) f(); else ready.push(f); }
  var sc = document.createElement('script');
  sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
  sc.onload = function(){
    try{ sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_KEY, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, flowType:'implicit'}}); }catch(_){ return; }
    sb.auth.onAuthStateChange(function(ev, sess){ if(ev === 'PASSWORD_RECOVERY'){ RECOVERY = true; } var was = me && me.id; me = sess ? sess.user : null; if((me && me.id) !== was){ loadMe().then(refreshAll); } });
    sb.auth.getSession().then(function(r){ me = r.data && r.data.session ? r.data.session.user : null; return loadMe(); }).then(function(){
      if(location.hash.indexOf('access_token') >= 0 || location.hash.indexOf('error') >= 0) history.replaceState(null, '', location.pathname + location.search);
      ready.splice(0).forEach(function(f){ try{ f(); }catch(e){ console.error(e); } });
    });
  };
  document.head.appendChild(sc);
  function loadMe(){
    if(!me){ myProf = null; return Promise.resolve(); }
    var today = new Date().toISOString().slice(0, 10);
    var visit = Promise.resolve();
    try{ if(localStorage.getItem('pdh-visita-' + me.id) !== today){ visit = sb.rpc('marcar_visita').then(function(){ localStorage.setItem('pdh-visita-' + me.id, today); }, function(){}); } }catch(_){}
    return visit.then(function(){ return sb.from('profiles').select('*').eq('id', me.id).maybeSingle(); }).then(function(r){ myProf = r.data || {id: me.id, apelido: '', pontos: 0}; });
  }
  var refreshers = [];
  function refreshAll(){ header(); refreshers.forEach(function(f){ try{ f(); }catch(e){} }); }

  // botão de perfil no topo
  var hb = document.querySelector('[data-auth]'), menu = null;
  function header(){
    if(!hb) return;
    hb.hidden = false;
    if(myProf){
      var lv = level(myProf.pontos || 0);
      hb.innerHTML = avatar(myProf, 'sm') + '<span class="hauth-t"><b>' + esc(myProf.apelido || TX.myprofile) + '</b><small>' + esc(lv.name) + '</small></span>';
      hb.setAttribute('aria-label', TX.myprofile + ': ' + (myProf.apelido || ''));
      hb.classList.add('on');
    } else {
      hb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><span>' + TX.signin + '</span>';
      hb.removeAttribute('aria-label'); hb.classList.remove('on');
    }
  }
  function closeMenu(){ if(menu){ menu.remove(); menu = null; hb.setAttribute('aria-expanded', 'false'); } }
  if(hb){
    hb.addEventListener('click', function(e){
      e.stopPropagation();
      if(!sb) return;
      if(!myProf){ goLogin(); return; }
      if(menu){ closeMenu(); return; }
      menu = document.createElement('div'); menu.className = 'hmenu'; menu.setAttribute('role', 'menu');
      menu.innerHTML = '<a role="menuitem" href="' + ROOT + CFG.profile + '">' + TX.myprofile + '</a><a role="menuitem" href="' + ROOT + CFG.ranking + '">' + TX.ranking + '</a><button type="button" role="menuitem" data-out>' + TX.signout + '</button>';
      hb.parentNode.appendChild(menu); hb.setAttribute('aria-expanded', 'true');
      menu.querySelector('a').focus();
      menu.querySelector('[data-out]').addEventListener('click', function(){ closeMenu(); sb.auth.signOut(); });
    });
    document.addEventListener('click', function(e){ if(menu && !menu.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && menu){ closeMenu(); hb.focus(); } });
  }
  onReady(header);

  // botões "Entrar" espalhados pelo site levam à página de login
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-login]'); if(b){ e.preventDefault(); goLogin(); } });
  function openLogin(){ goLogin(); }

  // comentários e teorias nas matérias
  var box = document.querySelector('[data-community]');
  if(box){
    var PAGE = box.dataset.community, tab = 'comentario', order = 'top', posts = [], votes = {}, mine = {};
    box.hidden = false;
    box.insertAdjacentHTML('beforeend',
      '<div class="ctabs" role="tablist"><button type="button" role="tab" id="ct-c" aria-controls="cp" aria-selected="true" data-tab="comentario">' + TX.comments + ' <span data-n="comentario"></span></button>' +
      '<button type="button" role="tab" id="ct-t" aria-controls="cp" aria-selected="false" tabindex="-1" data-tab="teoria">' + TX.theories + ' <span data-n="teoria"></span></button></div>' +
      '<div id="cp" role="tabpanel" aria-labelledby="ct-c"><div class="ccomp"></div><div class="cbar"><label>' + TX.order + ' <select data-order><option value="top">' + TX.top + '</option><option value="new">' + TX.recent + '</option></select></label></div><div class="clist" aria-live="polite"></div></div>');
    var comp = box.querySelector('.ccomp'), list = box.querySelector('.clist');
    box.querySelectorAll('[role=tab]').forEach(function(t, i, all){
      t.addEventListener('click', function(){ all.forEach(function(x){ x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; }); box.querySelector('#cp').setAttribute('aria-labelledby', t.id); tab = t.dataset.tab; composer(); render(); });
      t.addEventListener('keydown', function(e){ if(e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); var n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; n.click(); n.focus(); });
    });
    box.querySelector('[data-order]').addEventListener('change', function(e){ order = e.target.value; render(); });
    function composer(){
      if(!myProf){ comp.innerHTML = '<p>' + TX.loginto + '</p><a class="cta" href="' + loginUrl() + '">' + TX.signin + ' / ' + TX.tsignup + '</a>'; return; }
      var th = tab === 'teoria';
      comp.innerHTML = '<form class="cform" novalidate><div class="cwho">' + avatar(myProf, 'sm') + '<b>' + esc(myProf.apelido) + '</b></div>' +
        (th ? '<label class="vh" for="cf-t">' + TX.thtitle + '</label><input id="cf-t" maxlength="120" placeholder="' + TX.thtitle + '">' : '') +
        '<label class="vh" for="cf-x">' + (th ? TX.writeth : TX.write) + '</label><textarea id="cf-x" rows="3" maxlength="2000" placeholder="' + (th ? TX.writeth : TX.write) + '"></textarea>' +
        '<div class="crow"><label class="ldchk"><input type="checkbox" data-sp> ' + TX.spoiler + '</label><button type="submit" class="cta">' + TX.post + '</button></div><p class="cmsg" role="status"></p></form>';
      comp.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); send(comp.querySelector('form'), null); });
    }
    function send(form, parent){
      var x = form.querySelector('textarea').value.trim(), t = form.querySelector('#cf-t'), title = t ? t.value.trim() : null, sp = form.querySelector('[data-sp]'), msg = form.querySelector('.cmsg'), b = form.querySelector('[type=submit]');
      if(x.length < 2){ status(msg, TX.tooshort, 'err'); return; }
      if(BAD.test(x) || (title && BAD.test(title))){ status(msg, TX.badword, 'err'); return; }
      b.disabled = true; b.textContent = TX.posting;
      sb.from('posts').insert({pagina: PAGE, lang: L, tipo: parent ? 'comentario' : tab, titulo: title || null, texto: x, spoiler: !!(sp && sp.checked), resposta_a: parent}).then(function(r){
        b.disabled = false; b.textContent = TX.post;
        if(r.error){ status(msg, TX.error, 'err'); return; }
        form.reset(); status(msg, ''); load(); loadMe().then(header);
      });
    }
    function load(){
      sb.from('posts').select('id,autor,tipo,titulo,texto,spoiler,resposta_a,criado_em,profiles!posts_autor_fkey(id,apelido,avatar,avatar_desc,pontos,apoiador)').eq('pagina', PAGE).eq('lang', L).order('criado_em', {ascending:false}).limit(300).then(function(r){
        posts = r.data || [];
        var ids = posts.map(function(p){ return p.id; });
        if(!ids.length){ votes = {}; render(); return; }
        sb.from('votos').select('post,usuario,valor').in('post', ids).then(function(v){
          votes = {}; mine = {};
          (v.data || []).forEach(function(x){ var o = votes[x.post] = votes[x.post] || {up:0, down:0}; if(x.valor > 0) o.up++; else o.down++; if(me && x.usuario === me.id) mine[x.post] = x.valor; });
          render();
        });
      });
    }
    function item(p, isReply){
      var pr = p.profiles || {id:p.autor, apelido:'?'}, v = votes[p.id] || {up:0, down:0}, lv = level(pr.pontos || 0), own = me && p.autor === me.id, th = p.tipo === 'teoria' && !isReply;
      var body = (th && p.titulo ? '<h4>' + esc(p.titulo) + '</h4>' : '') + '<p class="ctext">' + esc(p.texto).replace(/\n/g, '<br>') + '</p>';
      if(p.spoiler) body = '<div class="cspoil"><button type="button" class="cspbtn">' + TX.showsp + '</button><div hidden>' + body + '</div></div>';
      var acts = th ?
        '<span class="cvote" role="group" aria-label="' + esc(TX.th) + '"><button type="button" data-vote="1" aria-pressed="' + (mine[p.id] === 1) + '">' + TX.sense + '</button><button type="button" data-vote="-1" aria-pressed="' + (mine[p.id] === -1) + '">' + TX.far + '</button><span>' + (v.up + v.down ? Math.round(v.up / (v.up + v.down) * 100) + '% ' + TX.sense.toLowerCase() + ' · ' : '') + (v.up + v.down) + ' ' + TX.votes + '</span></span>' :
        '<button type="button" data-like aria-pressed="' + (mine[p.id] === 1) + '">▲ ' + (mine[p.id] === 1 ? TX.liked : TX.like) + ' <b>' + v.up + '</b></button>';
      var reps = isReply ? '' : posts.filter(function(x){ return x.resposta_a === p.id; }).sort(function(a, b){ return new Date(a.criado_em) - new Date(b.criado_em); }).map(function(x){ return item(x, true); }).join('');
      return '<article class="cmt" data-id="' + p.id + '"><a href="' + profUrl(pr.id) + '" class="cavlink" aria-label="' + TX.seeprof + ': ' + esc(pr.apelido) + '">' + avatar(pr) + '</a><div>' +
        '<p class="cmeta"><a href="' + profUrl(pr.id) + '"><b>' + esc(pr.apelido) + '</b></a>' + apo(pr) + '<span class="clvl">' + esc(lv.name) + '</span><time datetime="' + esc(p.criado_em) + '">' + ago(p.criado_em) + '</time></p>' + body +
        '<p class="cacts">' + acts + (isReply ? '' : '<button type="button" data-reply>' + TX.reply + '</button>') + (myProf && !own ? '<button type="button" data-report>' + TX.report + '</button>' : '') + (own ? '<button type="button" data-del>' + TX.del + '</button>' : '') + '</p>' +
        '<div class="creply"></div>' + (reps ? '<div class="creplies">' + reps + '</div>' : '') + '</div></article>';
    }
    function render(){
      ['comentario', 'teoria'].forEach(function(k){ var n = posts.filter(function(p){ return p.tipo === k && !p.resposta_a; }).length; var s = box.querySelector('[data-n=' + k + ']'); if(s) s.textContent = n ? '(' + n + ')' : ''; });
      var top = posts.filter(function(p){ return p.tipo === tab && !p.resposta_a; });
      if(order === 'top') top.sort(function(a, b){ var va = votes[a.id] || {up:0}, vb = votes[b.id] || {up:0}; return (vb.up - va.up) || ((b.profiles || {}).pontos || 0) - ((a.profiles || {}).pontos || 0) || new Date(b.criado_em) - new Date(a.criado_em); });
      list.innerHTML = top.length ? top.map(function(p){ return item(p, false); }).join('') : '<p class="count">' + (tab === 'teoria' ? TX.emptyth : TX.empty) + '</p>';
    }
    list.addEventListener('click', function(e){
      var art = e.target.closest('.cmt'); if(!art) return; var id = +art.dataset.id;
      if(e.target.closest('.cspbtn')){ var w = e.target.closest('.cspoil'); w.querySelector('div').hidden = false; e.target.closest('.cspbtn').remove(); return; }
      if(!myProf && e.target.closest('[data-like],[data-vote]')){ openLogin(); return; }
      var lk = e.target.closest('[data-like]');
      if(lk){ (mine[id] === 1 ? sb.from('votos').delete().eq('post', id).eq('usuario', me.id) : sb.from('votos').upsert({post:id, usuario:me.id, valor:1})).then(load); return; }
      var vt = e.target.closest('[data-vote]');
      if(vt){ var val = +vt.dataset.vote; (mine[id] === val ? sb.from('votos').delete().eq('post', id).eq('usuario', me.id) : sb.from('votos').upsert({post:id, usuario:me.id, valor:val})).then(load); return; }
      if(e.target.closest('[data-del]')){ if(confirm(TX.confirmdel)) sb.from('posts').delete().eq('id', id).then(load); return; }
      if(e.target.closest('[data-report]')){ if(confirm(TX.confirmrep)) sb.from('denuncias').insert({post:id}).then(function(){ alert(TX.reported); }); return; }
      if(e.target.closest('[data-reply]') && !myProf){ goLogin(); return; }
      if(e.target.closest('[data-reply]')){
        var slot = art.querySelector('.creply');
        if(slot.innerHTML){ slot.innerHTML = ''; return; }
        slot.innerHTML = '<form class="cform small" novalidate><label class="vh" for="cr-' + id + '">' + TX.reply + '</label><textarea id="cr-' + id + '" rows="2" maxlength="2000"></textarea><div class="crow"><button type="submit" class="cta">' + TX.post + '</button></div><p class="cmsg" role="status"></p></form>';
        var f = slot.querySelector('form'); f.querySelector('textarea').focus();
        f.addEventListener('submit', function(ev){ ev.preventDefault(); send(f, id); });
      }
    });
    onReady(function(){ composer(); load(); });
    refreshers.push(function(){ composer(); load(); });
  }

  // nota do teste de Dragon Ball no ranking
  document.addEventListener('pdh:quiz', function(e){
    var d = e.detail || {}, slot = document.querySelector('.qimg');
    onReady(function(){
      var p = document.createElement('p'); p.className = 'cmsg'; if(slot) slot.appendChild(p);
      if(!myProf){ p.innerHTML = esc(TX.quizlogin) + ' <button type="button" class="linkbtn" data-login>' + TX.signin + '</button>'; return; }
      if(d.total !== 10) return;
      sb.from('quiz').insert({acertos: d.ok, total: 10, lang: L}).then(function(r){ if(!r.error){ status(p, TX.quizsaved, 'ok'); loadMe().then(header); } });
    });
  });

  // página de perfil
  var pf = document.getElementById('perfil');
  if(pf){
    function showProfile(){
      var uid = new URLSearchParams(location.search).get('u') || (me && me.id);
      if(!uid){ pf.innerHTML = '<div class="cmlogin"><p>' + TX.loginprof + '</p><button type="button" class="cta" data-login>' + TX.signin + '</button></div>'; return; }
      Promise.all([sb.from('profiles').select('*').eq('id', uid).maybeSingle(), sb.rpc('resumo_perfil', {u: uid}), sb.from('posts').select('id,tipo,titulo,texto,pagina,criado_em').eq('autor', uid).order('criado_em', {ascending:false}).limit(8)]).then(function(R){
        var p = R[0].data; if(!p){ pf.innerHTML = '<p>' + TX.notfound + '</p>'; return; }
        var st = (R[1].data && R[1].data[0]) || {}, rec = R[2].data || [], lv = level(p.pontos || 0), own = me && me.id === uid;
        var prog = lv.next ? Math.round((p.pontos - lv.min) / (lv.next - lv.min) * 100) : 100;
        var fav = avById(p.favorito);
        var bd = [[1, PT ? 'Primeiro comentário' : 'First comment', st.comentarios >= 1], [2, PT ? 'Primeira teoria' : 'First theory', st.teorias >= 1], [3, PT ? '10 de 10 no teste' : '10 out of 10 on the quiz', st.melhor_quiz === 10], [4, PT ? 'Nível Super Saiyajin' : 'Super Saiyan level', p.pontos >= 2000], [5, PT ? '25 comentários' : '25 comments', st.comentarios >= 25], [6, PT ? '100 curtidas recebidas' : '100 likes received', st.curtidas >= 100], [7, PT ? 'Instinto Superior' : 'Ultra Instinct', p.pontos >= 25000]];
        pf.innerHTML = '<section class="cpanelx"><div class="cmprof">' + avatar(p, 'big') + '<div><h2>' + esc(p.apelido) + ' ' + apo(p) + '</h2><p class="clvl">' + TX.level + ' ' + esc(lv.name) + ' · ' + num(p.pontos) + ' ' + TX.points + '</p>' +
          '<div class="kimeter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + prog + '" aria-label="' + TX.level + '"><span style="width:' + prog + '%"></span></div><p class="count">' + (lv.next ? num(lv.next - p.pontos) + ' ' + TX.points + ' ' + TX.go : TX.max) + '</p>' +
          (p.bio ? '<p class="cbio">' + esc(p.bio) + '</p>' : '') + (fav ? '<p class="count">' + TX.fav + ': <b>' + esc(fav.n) + '</b></p>' : '') + '<p class="count">' + TX.joined + ' ' + new Date(p.criado_em).toLocaleDateString(PT ? 'pt-BR' : 'en-US') + '</p></div></div>' +
          '<dl class="cmstats">' + [st.comentarios, st.teorias, st.curtidas, st.melhor_quiz == null ? '–' : st.melhor_quiz + '/10'].map(function(v, i){ return '<div><dt>' + TX.stats[i] + '</dt><dd>' + (typeof v === 'string' ? v : num(v)) + '</dd></div>'; }).join('') + '</dl>' +
          '<h3 class="cmsub">' + TX.badges + '</h3><ul class="cmbadges">' + bd.map(function(b){ return '<li class="' + (b[2] ? 'got' : '') + '"><span class="bdot" aria-hidden="true">' + b[0] + '★</span><span>' + esc(b[1]) + (b[2] ? '' : ' <span class="vh">(' + (PT ? 'ainda não' : 'not yet') + ')</span>') + '</span></li>'; }).join('') + '</ul></section>' +
          '<section class="cmrecent"><h3 class="cmsub">' + TX.recentp + '</h3>' + (rec.length ? '<ul>' + rec.map(function(x){ return '<li><a href="' + ROOT + esc(x.pagina) + '.html">' + (x.tipo === 'teoria' ? '<b>' + TX.th + ':</b> ' + esc(x.titulo || '') + ' ' : '') + esc(x.texto.slice(0, 120)) + (x.texto.length > 120 ? '…' : '') + '</a> <time>' + ago(x.criado_em) + '</time></li>'; }).join('') + '</ul>' : '<p class="count">' + TX.nonep + '</p>') + '</section>' +
          (own ? '<section class="cmmission" data-mission></section><section class="cmmission ytcard" data-ytcard></section>' + editForm(p) : '');
        if(own){ bindEdit(p); mission(); pf.querySelectorAll('[data-ytcard]').forEach(channelCard); }
      });
    }
    function mission(){
      var box = pf.querySelector('[data-mission]'); if(!box) return;
      sb.rpc('missao_semana').then(function(r){
        var m = (r.data && r.data[0]) || {}; var goal = [[m.comentarios, 3], [m.teorias, 1], [m.testes, 2], [m.votos, 5]];
        var all = goal.every(function(g){ return (g[0] || 0) >= g[1]; });
        box.innerHTML = '<h3 class="cmsub">' + TX.mission + '</h3><p class="count">' + TX.mhint + '</p><ul class="mlist">' + goal.map(function(g, i){ var v = Math.min(g[0] || 0, g[1]); return '<li class="' + (v >= g[1] ? 'ok' : '') + '"><span>' + TX.mitems[i] + '</span><b>' + v + '/' + g[1] + '</b><span class="mbar" aria-hidden="true"><i style="width:' + (v / g[1] * 100) + '%"></i></span></li>'; }).join('') + '</ul>' +
          (m.concluida ? '<p class="cmsg ok">' + TX.mdone + '</p>' : '<button type="button" class="cta" data-claim' + (all ? '' : ' disabled') + '>' + TX.mclaim + '</button><p class="cmsg" role="status"></p>');
        var c = box.querySelector('[data-claim]');
        if(c) c.addEventListener('click', function(){ c.disabled = true; sb.rpc('completar_missao').then(function(x){ if(x.data){ status(box.querySelector('.cmsg'), TX.mgot, 'ok'); loadMe().then(function(){ header(); showProfile(); }); } else { c.disabled = false; status(box.querySelector('.cmsg'), TX.error, 'err'); } }); });
      });
    }
    function editForm(p){
      var A = window.AVATARES || [];
      return '<section class="cmedit"><h3 class="cmsub">' + TX.edit + '</h3><form novalidate>' +
        '<label for="pe-n">' + TX.nick + '</label><input id="pe-n" maxlength="24" value="' + esc(p.apelido) + '" aria-describedby="pe-nh"><p class="count" id="pe-nh">' + TX.nickhint + '</p>' +
        '<fieldset><legend>' + TX.avatar + '</legend><div class="avgrid">' + A.map(function(a){ return '<label class="avopt"><input type="radio" name="av" value="' + esc(a.k) + '"' + (p.avatar === a.k ? ' checked' : '') + '><span class="cav"><img src="' + esc(a.img) + '" alt="" style="object-position:' + esc(a.pos) + '"></span><span>' + esc(a.n) + '</span></label>'; }).join('') + '</div></fieldset>' +
        '<label for="pe-ad">' + TX.avdesc + '</label><input id="pe-ad" maxlength="140" value="' + esc(p.avatar_desc || '') + '" aria-describedby="pe-adh"><p class="count" id="pe-adh">' + TX.avdeschint + '</p>' +
        '<label for="pe-b">' + TX.bio + '</label><textarea id="pe-b" rows="3" maxlength="280">' + esc(p.bio || '') + '</textarea>' +
        '<label for="pe-f">' + TX.fav + '</label><select id="pe-f"><option value=""></option>' + A.map(function(a){ return '<option value="' + esc(a.k) + '"' + (p.favorito === a.k ? ' selected' : '') + '>' + esc(a.n) + '</option>'; }).join('') + '</select>' +
        '<label for="pe-l">' + TX.lang + '</label><select id="pe-l"><option value="pt"' + (p.lang === 'pt' ? ' selected' : '') + '>Português</option><option value="en"' + (p.lang === 'en' ? ' selected' : '') + '>English</option></select>' +
        '<div class="crow"><button type="submit" class="cta">' + TX.save + '</button><button type="button" class="cta ghost" data-out>' + TX.signout + '</button></div><p class="cmsg" role="status"></p><p class="count">' + TX.delacc + '</p></form></section>' +
        '<section class="cmedit cmpw"><h3 class="cmsub">' + TX.pwset + '</h3><p class="count">' + TX.pwhint + '</p><form novalidate><label for="pw-1">' + TX.pwnew + '</label><input id="pw-1" type="password" autocomplete="new-password" minlength="8"><label for="pw-2">' + TX.pwconf + '</label><input id="pw-2" type="password" autocomplete="new-password" minlength="8"><div class="crow"><button type="submit" class="cta">' + TX.pwsave + '</button></div><p class="cmsg" role="status"></p></form></section>';
    }
    function bindEdit(p){
      var pwf = pf.querySelector('.cmpw form');
      if(pwf) pwf.addEventListener('submit', function(e){
        e.preventDefault();
        var a1 = pwf.querySelector('#pw-1').value, a2 = pwf.querySelector('#pw-2').value, m2 = pwf.querySelector('.cmsg');
        if(a1.length < 8){ status(m2, TX.pwshort, 'err'); return; }
        if(a1 !== a2){ status(m2, TX.pwdiff, 'err'); return; }
        sb.auth.updateUser({password: a1}).then(function(r){ if(r.error){ status(m2, TX.error + ' (' + r.error.message + ')', 'err'); return; } pwf.reset(); status(m2, TX.pwok, 'ok'); });
      });
      var f = pf.querySelector('.cmedit form'), msg = f.querySelector('.cmsg');
      f.querySelector('[data-out]').addEventListener('click', function(){ sb.auth.signOut(); });
      f.addEventListener('submit', function(e){
        e.preventDefault();
        var n = f.querySelector('#pe-n').value.trim(), bio = f.querySelector('#pe-b').value.trim();
        if(n.length < 3){ status(msg, TX.nickhint, 'err'); return; }
        if(BAD.test(n) || BAD.test(bio)){ status(msg, TX.badword, 'err'); return; }
        var av = f.querySelector('[name=av]:checked');
        sb.from('profiles').update({apelido: n, avatar: av ? av.value : p.avatar, avatar_desc: f.querySelector('#pe-ad').value.trim() || null, bio: bio || null, favorito: f.querySelector('#pe-f').value || null, lang: f.querySelector('#pe-l').value}).eq('id', p.id).then(function(r){
          if(r.error){ status(msg, r.error.code === '23505' ? TX.nicktaken : TX.error, 'err'); return; }
          status(msg, TX.saved, 'ok'); loadMe().then(function(){ header(); });
        });
      });
    }
    onReady(showProfile);
    refreshers.push(showProfile);
  }

  // destaques da comunidade na página inicial (só aparece quando já tem gente participando)
  var hm = document.querySelector('[data-cm-home]');
  if(hm){
    onReady(function(){
      sb.rpc('destaques', {idioma: L}).then(function(r){
        var rows = r.data || [], fans = rows.filter(function(x){ return x.tipo === 'fa' && x.pontos > 0; }), th = rows.filter(function(x){ return x.tipo === 'teoria'; })[0];
        if(!fans.length && !th) return;
        var html = '';
        if(fans.length) html += '<div class="cmhcard"><h3>' + TX.fanweek + '</h3><ol class="rklist">' + fans.map(function(x, i){ return '<li><span class="rpos">' + (i + 1) + '</span>' + avatar(x, 'sm') + '<a href="' + profUrl(x.usuario) + '"><b>' + esc(x.apelido) + '</b></a><span class="rsc">' + num(x.pontos) + ' ' + TX.points + '</span></li>'; }).join('') + '</ol></div>';
        if(th) html += '<div class="cmhcard"><h3>' + TX.toptheory + '</h3><p class="cmeta">' + avatar({avatar: th.avatar, apelido: th.apelido, id: th.usuario}, 'sm') + '<a href="' + profUrl(th.usuario) + '"><b>' + esc(th.apelido) + '</b></a><span>' + num(th.votos) + ' ' + TX.likes + '</span></p><h4>' + esc(th.titulo || TX.th) + '</h4><p class="ctext">' + esc((th.texto || '').slice(0, 220)) + ((th.texto || '').length > 220 ? '…' : '') + '</p><a class="cta ghost" href="' + ROOT + esc(th.pagina) + '.html">' + TX.readit + '</a></div>';
        hm.querySelector('.cmhgrid').innerHTML = html; hm.hidden = false;
      });
    });
  }

  // página de ranking
  var rk = document.getElementById('rk-list');
  if(rk){
    var period = 'semana';
    function showRank(){
      sb.rpc('ranking', {periodo: period, idioma: L}).then(function(r){
        var rows = (r.data || []).filter(function(x){ return x.pontos > 0; });
        if(!rows.length){ rk.innerHTML = '<p class="count">' + TX.rkempty + '</p>'; return; }
        rk.innerHTML = '<ol class="rklist">' + rows.map(function(x, i){ var lv = level(period === 'geral' ? x.pontos : 0); return '<li' + (me && x.id === me.id ? ' class="me"' : '') + '><span class="rpos">' + (i + 1) + '</span>' + avatar(x, 'sm') + '<a href="' + profUrl(x.id) + '"><b>' + esc(x.apelido) + ' ' + apo(x) + '</b>' + (me && x.id === me.id ? ' <small>(' + TX.you + ')</small>' : '') + (period === 'geral' ? '<small>' + esc(lv.name) + '</small>' : '') + '</a><span class="rsc">' + num(x.pontos) + ' ' + TX.points + '</span></li>'; }).join('') + '</ol>';
      });
    }
    document.querySelectorAll('[data-period]').forEach(function(t, i, all){
      t.addEventListener('click', function(){ all.forEach(function(x){ x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; }); period = t.dataset.period; rk.setAttribute('aria-labelledby', t.id); onReady(showRank); });
    });
    onReady(showRank);
    refreshers.push(showRank);
  }

  // página de entrar e criar conta
  var au = document.getElementById('entrar');
  if(au){
    var volta = new URLSearchParams(location.search).get('volta');
    if(!volta || volta.charAt(0) !== '/' || volta.indexOf('//') === 0) volta = null;
    function after(){ location.href = volta || (ROOT + CFG.profile); }
    function back(){ return new URL(ROOT + CFG.login, location.href).href + (volta ? '?volta=' + encodeURIComponent(volta) : ''); }
    function field(id, label, type, ac, extra){ return '<label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + type + '" autocomplete="' + ac + '"' + (extra || '') + '>'; }
    function consent(id){ return '<label class="ldchk"><input type="checkbox" id="' + id + '"> <span>' + TX.consent + ' <a href="' + ROOT + CFG.terms + '" target="_blank">' + TX.terms + '</a> · <a href="' + ROOT + CFG.privacy + '" target="_blank">' + TX.privacy + '</a></span></label>'; }
    function google(){ return window.SUPABASE_GOOGLE ? '<button type="button" class="cta ghost ldg" data-google>' + TX.google + '</button><p class="ldor">' + TX.or + '</p>' : ''; }
    function showAuth(){
      if(RECOVERY && me){
        au.innerHTML = '<section class="authcard"><h1>' + TX.newpwt + '</h1><form novalidate>' + field('np-1', TX.pwnew, 'password', 'new-password') + field('np-2', TX.pwconf, 'password', 'new-password') + '<button type="submit" class="cta">' + TX.pwsave + '</button><p class="cmsg" role="status"></p></form></section>';
        var f = au.querySelector('form');
        f.addEventListener('submit', function(e){
          e.preventDefault(); var a1 = f.querySelector('#np-1').value, a2 = f.querySelector('#np-2').value, m = f.querySelector('.cmsg');
          if(a1.length < 8){ status(m, TX.pwshort, 'err'); return; } if(a1 !== a2){ status(m, TX.pwdiff, 'err'); return; }
          sb.auth.updateUser({password: a1}).then(function(r){ if(r.error){ status(m, TX.error + ' (' + r.error.message + ')', 'err'); return; } RECOVERY = false; status(m, TX.newpwok, 'ok'); setTimeout(after, 1200); });
        });
        return;
      }
      if(myProf){
        au.innerHTML = '<section class="authcard"><div class="cmprof">' + avatar(myProf, 'big') + '<div><p class="count">' + TX.already + '</p><h1>' + esc(myProf.apelido) + '</h1></div></div><div class="crow"><a class="cta" href="' + ROOT + CFG.profile + '">' + TX.goprof + '</a>' + (volta ? '<a class="cta ghost" href="' + esc(volta) + '">' + TX.goback + '</a>' : '') + '<button type="button" class="cta ghost" data-out>' + TX.signout + '</button></div></section>';
        au.querySelector('[data-out]').addEventListener('click', function(){ sb.auth.signOut(); });
        return;
      }
      au.innerHTML = '<section class="authcard"><div class="ctabs" role="tablist"><button type="button" role="tab" id="at-in" aria-controls="ap-in" aria-selected="true">' + TX.tlogin + '</button><button type="button" role="tab" id="at-up" aria-controls="ap-up" aria-selected="false" tabindex="-1">' + TX.tsignup + '</button></div>' +
        '<div id="ap-in" role="tabpanel" aria-labelledby="at-in"><form class="authform" novalidate data-in>' + google() + field('in-mail', TX.email, 'email', 'email') + field('in-pw', TX.pw, 'password', 'current-password') +
          '<button type="submit" class="cta">' + TX.tlogin + '</button><p class="cmsg" role="status"></p><div class="authlinks"><button type="button" class="linkbtn" data-forgot>' + TX.forgot + '</button><button type="button" class="linkbtn" data-magic>' + TX.magic + '</button></div></form></div>' +
        '<div id="ap-up" role="tabpanel" aria-labelledby="at-up" hidden><form class="authform" novalidate data-up>' + google() + field('up-nick', TX.nick, 'text', 'nickname', ' maxlength="24"') + '<p class="count">' + TX.nickhint + '</p>' + field('up-mail', TX.email, 'email', 'email') + field('up-pw', TX.pw, 'password', 'new-password') + '<p class="count">' + TX.pwshort + '</p>' + field('up-pw2', TX.pwconf, 'password', 'new-password') + consent('up-ok') +
          '<button type="submit" class="cta">' + TX.tsignup + '</button><p class="cmsg" role="status"></p></form></div></section>';
      var tabs = au.querySelectorAll('[role=tab]');
      tabs.forEach(function(t, i){
        t.addEventListener('click', function(){ tabs.forEach(function(x){ var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); });
        t.addEventListener('keydown', function(e){ if(e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); var n = tabs[(i + 1) % 2]; n.click(); n.focus(); });
      });
      if(location.hash === '#criar') tabs[1].click();
      au.querySelectorAll('[data-google]').forEach(function(g){ g.addEventListener('click', function(){ sb.auth.signInWithOAuth({provider:'google', options:{redirectTo: volta ? new URL(volta, location.href).href : new URL(ROOT + CFG.profile, location.href).href}}); }); });
      var fi = au.querySelector('[data-in]'), mi = fi.querySelector('.cmsg');
      fi.addEventListener('submit', function(e){
        e.preventDefault(); var b = fi.querySelector('[type=submit]'); b.disabled = true;
        sb.auth.signInWithPassword({email: fi.querySelector('#in-mail').value.trim(), password: fi.querySelector('#in-pw').value}).then(function(r){ b.disabled = false; if(r.error){ status(mi, TX.pwbad, 'err'); return; } after(); });
      });
      fi.querySelector('[data-forgot]').addEventListener('click', function(){
        var m = fi.querySelector('#in-mail').value.trim(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){ status(mi, TX.forgotneed, 'err'); fi.querySelector('#in-mail').focus(); return; }
        sb.auth.resetPasswordForEmail(m, {redirectTo: back()}).then(function(r){ status(mi, r.error ? TX.error + ' (' + r.error.message + ')' : TX.forgotsent, r.error ? 'err' : 'ok'); });
      });
      fi.querySelector('[data-magic]').addEventListener('click', function(){
        var m = fi.querySelector('#in-mail').value.trim(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){ status(mi, TX.forgotneed, 'err'); fi.querySelector('#in-mail').focus(); return; }
        sb.auth.signInWithOtp({email: m, options: {shouldCreateUser: false, emailRedirectTo: volta ? new URL(volta, location.href).href : new URL(ROOT + CFG.profile, location.href).href}}).then(function(r){ status(mi, r.error && !/not found|signups/i.test(r.error.message) ? TX.error + ' (' + r.error.message + ')' : TX.magicsent, r.error && !/not found|signups/i.test(r.error.message) ? 'err' : 'ok'); });
      });
      var fu = au.querySelector('[data-up]'), mu = fu.querySelector('.cmsg');
      fu.addEventListener('submit', function(e){
        e.preventDefault();
        var nick = fu.querySelector('#up-nick').value.trim(), mail = fu.querySelector('#up-mail').value.trim(), p1 = fu.querySelector('#up-pw').value, p2 = fu.querySelector('#up-pw2').value;
        if(nick.length < 3){ status(mu, TX.nickhint, 'err'); fu.querySelector('#up-nick').focus(); return; }
        if(BAD.test(nick)){ status(mu, TX.badword, 'err'); return; }
        if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)){ status(mu, TX.bademail, 'err'); fu.querySelector('#up-mail').focus(); return; }
        if(p1.length < 8){ status(mu, TX.pwshort, 'err'); fu.querySelector('#up-pw').focus(); return; }
        if(p1 !== p2){ status(mu, TX.pwdiff, 'err'); return; }
        if(!fu.querySelector('#up-ok').checked){ status(mu, TX.needconsent, 'err'); fu.querySelector('#up-ok').focus(); return; }
        var b = fu.querySelector('[type=submit]'); b.disabled = true;
        sb.auth.signUp({email: mail, password: p1, options: {data: {apelido: nick}, emailRedirectTo: new URL(ROOT + CFG.profile, location.href).href}}).then(function(r){
          b.disabled = false;
          if(r.error){ status(mu, /registered|exists/i.test(r.error.message) ? TX.exists : TX.error + ' (' + r.error.message + ')', 'err'); return; }
          if(r.data && r.data.user && r.data.user.identities && r.data.user.identities.length === 0){ status(mu, TX.exists, 'err'); return; }
          if(r.data && r.data.session){ status(mu, TX.signupok, 'ok'); setTimeout(after, 900); }
          else { fu.innerHTML = '<p class="cmsg ok">' + esc(TX.signupmail.replace('{e}', mail)) + '</p>'; }
        });
      });
    }
    onReady(showAuth);
    refreshers.push(showAuth);
    setTimeout(function(){ if(!sb) au.innerHTML = '<p class="cmsg err">' + TX.nosb + '</p>'; }, 12000);
  }

  // quiz relâmpago em página própria: o gabarito fica no banco
  var qq = document.getElementById('qquiz');
  if(qq){
    var QQ = []; try{ QQ = JSON.parse(qq.dataset.qq); }catch(_){}
    var QPAGE = qq.dataset.page, ans = [];
    function qstart(){ ans = []; qask(0); }
    function qask(i){
      if(i >= QQ.length){ return qfinish(); }
      var q = QQ[i], idx = shuffle([0, 1, 2, 3]);
      qq.innerHTML = '<div class="qprog"><span style="width:' + Math.round(i / QQ.length * 100) + '%"></span></div><p class="qcount">' + (i + 1) + ' ' + TX.of + ' ' + QQ.length + '</p><h2 class="qq" tabindex="-1">' + esc(q.q) + '</h2><div class="qopts">' + idx.map(function(k){ return '<button type="button" data-k="' + k + '" aria-pressed="false">' + esc(q.o[k]) + '</button>'; }).join('') + '</div><p><button type="button" class="cta" data-next disabled>' + (i + 1 < QQ.length ? TX.qqnext : TX.qqsend) + '</button></p>';
      if(i) qq.querySelector('.qq').focus();
      var pick = null;
      qq.querySelectorAll('[data-k]').forEach(function(b){ b.addEventListener('click', function(){ pick = +b.dataset.k; qq.querySelectorAll('[data-k]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); x.classList.toggle('chosen', x === b); }); qq.querySelector('[data-next]').disabled = false; }); });
      qq.querySelector('[data-next]').addEventListener('click', function(){ if(pick === null) return; ans[i] = pick; qask(i + 1); });
    }
    function qfinish(){
      qq.innerHTML = '<p class="count">…</p>';
      onReady(function(){
        var before = myProf ? sb.from('quiz_materia').select('pagina').eq('pagina', QPAGE).eq('usuario', me.id).maybeSingle() : Promise.resolve({data:null});
        before.then(function(b){
          var had = !!(b && b.data);
          sb.rpc('corrigir_quiz_materia', {pag: QPAGE, respostas: ans}).then(function(r){
            if(r.error || r.data === null || r.data === undefined){ qq.innerHTML = '<p class="cmsg err">' + TX.qqerr + '</p>'; return; }
            var n = r.data, pts = 5 * n + (n === QQ.length ? 10 : 0);
            var extra = myProf ? (had ? TX.qqagain : TX.qqpts.replace('{p}', pts)) : TX.qqlogin;
            qq.innerHTML = '<div class="qresult score"><span class="qball">' + n + '<small>/' + QQ.length + '</small></span><div><h2>' + TX.qqres.replace('{n}', n).replace('{t}', QQ.length) + '</h2><p class="cmsg ' + (myProf && !had ? 'ok' : '') + '">' + esc(extra) + '</p>' + (myProf ? '' : '<p><a class="cta" href="' + loginUrl() + '">' + TX.signin + ' / ' + TX.tsignup + '</a></p>') + '</div></div>';
            if(myProf && !had) loadMe().then(header);
          });
        });
      });
    }
    function shuffle(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    qstart();
  }

  // apoio ao canal no YouTube: curtir, comentar e se inscrever valem pontos
  var DONE = null;
  function myActs(){
    if(DONE) return DONE;
    DONE = myProf ? sb.from('acoes_yt').select('tipo,alvo').eq('usuario', me.id).then(function(r){ var o = {}; (r.data || []).forEach(function(x){ o[x.tipo + ':' + x.alvo] = 1; }); return o; }) : Promise.resolve({});
    return DONE;
  }
  function mark(tipo, alvo, btn, msgEl){
    if(!myProf){ goLogin(); return; }
    sb.from('acoes_yt').insert({tipo: tipo, alvo: alvo}).then(function(r){
      btn.classList.add('done'); btn.setAttribute('aria-pressed', 'true');
      if(!r.error){ if(msgEl) status(msgEl, tipo === 'inscricao' ? '+50 ' + TX.points + '!' : TX.ytpts, 'ok'); DONE = null; loadMe().then(header); }
    });
  }
  function ytRow(target, vid){
    if(!target || !vid) return;
    var old = target.parentNode.querySelector('.ytacts[data-for="' + vid + '"]'); if(old) return;
    var row = document.createElement('div'); row.className = 'ytacts'; row.dataset.for = vid;
    row.innerHTML = '<p class="yt-t">' + TX.ytt + '</p><div class="crow"><a class="ytb" href="https://www.youtube.com/watch?v=' + encodeURIComponent(vid) + '" target="_blank" rel="noopener" data-act="like">▲ ' + TX.ytlike + ' <b>+5</b></a><a class="ytb" href="https://www.youtube.com/watch?v=' + encodeURIComponent(vid) + '#comments" target="_blank" rel="noopener" data-act="comentario">✎ ' + TX.ytcom + ' <b>+5</b></a></div><p class="count">' + (myProf ? TX.ythint : TX.ytlogin) + '</p><p class="cmsg" role="status"></p>';
    target.insertAdjacentElement('afterend', row);
    myActs().then(function(o){ row.querySelectorAll('[data-act]').forEach(function(a){ if(o[a.dataset.act + ':' + vid]){ a.classList.add('done'); a.querySelector('b').textContent = '✓ ' + TX.ytdone; } }); });
    row.addEventListener('click', function(e){
      var a = e.target.closest('[data-act]'); if(!a || a.classList.contains('done')) return;
      if(!myProf){ e.preventDefault(); goLogin(); return; }
      mark(a.dataset.act, vid, a, row.querySelector('.cmsg')); a.querySelector('b').textContent = '✓ ' + TX.ytdone;
    });
  }
  document.addEventListener('pdh:video', function(e){ var d = e.detail || {}; onReady(function(){ var dlg = d.box && d.box.closest('dialog'); if(dlg) dlg.querySelectorAll('.ytacts').forEach(function(x){ x.remove(); }); ytRow(d.box, d.id); }); });
  onReady(function(){ document.querySelectorAll('.article .player[data-id]').forEach(function(pl){ ytRow(pl.closest('.vwrap') || pl, pl.dataset.id); }); });
  function channelCard(el){
    if(!el) return;
    var ch = CFG.yt || '@rafapro1';
    el.innerHTML = '<h3 class="cmsub">' + TX.ytt + '</h3><div class="crow"><a class="cta" href="https://www.youtube.com/' + ch + '?sub_confirmation=1" target="_blank" rel="noopener" data-sub>' + TX.ytsub + '</a><span class="count">' + TX.ytsubp + '</span></div><p class="cmsg" role="status"></p><div class="crow"><a class="cta ghost" href="https://www.youtube.com/' + ch + '/join" target="_blank" rel="noopener">' + TX.ytjoin + '</a></div><p class="count">' + TX.ytjoinp + '</p>';
    var sbt = el.querySelector('[data-sub]');
    myActs().then(function(o){ if(o['inscricao:' + ch]){ sbt.classList.add('done'); sbt.textContent = '✓ ' + TX.ytsubdone; } });
    sbt.addEventListener('click', function(e){ if(sbt.classList.contains('done')) return; if(!myProf){ e.preventDefault(); goLogin(); return; } mark('inscricao', ch, sbt, el.querySelector('.cmsg')); sbt.textContent = '✓ ' + TX.ytsubdone; });
  }
  onReady(function(){ document.querySelectorAll('[data-ytcard]').forEach(channelCard); });
})();
