// PRO Dragon Hub: comunidade (login, perfis, comentários, teorias, ranking) com Supabase.
// Só liga quando assets/config.js tem SUPABASE_URL e SUPABASE_KEY.
(function(){
  'use strict';
  var CFG = window.PDH || {}, L = CFG.lang === 'en' ? 'en' : 'pt', PT = L === 'pt', ROOT = CFG.root || '';
  // a configuração não chegou (hospedagem fora do ar por um instante): tenta de novo até duas vezes, em vez de ficar carregando para sempre
  if(window.SUPABASE_URL === undefined){
    var falta = 9; try{ falta = +(sessionStorage.getItem('pdh-cfg') || 0); sessionStorage.setItem('pdh-cfg', falta + 1); }catch(_){}
    if(falta < 2) setTimeout(function(){ location.reload(); }, 900 + falta * 2500);
    else document.querySelectorAll('.count').forEach(function(x){ if(/^(Carregando|Loading)/.test(x.textContent.trim())) x.textContent = PT ? 'Não deu para carregar agora. Atualize a página daqui a pouco.' : 'Could not load right now. Refresh the page in a moment.'; });
    return;
  }
  try{ sessionStorage.removeItem('pdh-cfg'); }catch(_){}
  if(!window.SUPABASE_URL || !window.SUPABASE_KEY) return;

  var TX = PT ? {
    signin:'Entrar', myprofile:'Meu perfil', ranking:'Ranking dos usuários', signout:'Sair',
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
  qqnext:'Próxima', qqsend:'Ver resultado', qqres:'Você acertou {n} de {t}', qqpts:'+{p} pontos no seu ranking.', qqagain:'Você já tinha feito esta fase. Só a primeira tentativa vale pontos, mas o seu melhor resultado fica salvo.', qqlogin:'Entre na comunidade para os seus acertos valerem pontos.', qqback:'Voltar para a matéria', qqerr:'Não deu para corrigir agora. Tente de novo em instantes.',
  ytt:'Curtiu? Apoie o canal', ytlike:'Curtir no YouTube', ytcom:'Comentar no YouTube', ytsub:'Inscrever-se no canal', ytjoin:'Seja membro do canal', ytjoinp:'Assinantes ganham moldura de fogo, cartão VIP, emblema, itens exclusivos do avatar e 200 pontos por mês. O selo cai pelo código do mês, aqui embaixo.',
  pwtitle:'Entrar com senha', pw:'Senha', pwlogin:'Entrar', pwbad:'E-mail ou senha incorretos. Se você ainda não criou uma senha, entre pelo link no e-mail e crie a senha no seu perfil.', pwset:'Senha de acesso', pwhint:'Opcional. Com uma senha você entra em qualquer aparelho sem esperar o e-mail. Mínimo de 8 caracteres.', pwnew:'Nova senha', pwconf:'Repita a senha', pwsave:'Salvar senha', pwshort:'A senha precisa ter pelo menos 8 caracteres.', pwdiff:'As duas senhas não são iguais.', pwok:'Senha salva! Agora você também pode entrar com e-mail e senha.', qrelsaved:'Acertos salvos: {p} pontos para o seu ranking.', qrellogin:'Entre na comunidade para os seus acertos valerem pontos no ranking.', google:'Entrar com Google', or:'ou', supporter:'Apoiador', mission:'Missão da semana', mhint:'Complete tudo até domingo e ganhe 150 pontos.', mitems:['Fazer 3 comentários', 'Publicar 1 teoria', 'Fazer o teste 2 vezes', 'Votar ou curtir 5 vezes'], mclaim:'Resgatar 150 pontos', mdone:'Missão desta semana concluída!', mgot:'150 pontos resgatados!', fanweek:'Fãs da semana', toptheory:'Teoria mais votada do mês', likes:'curtidas', readit:'Ler a teoria', go:'para o próximo nível', max:'Nível máximo alcançado!', ago:['agora', 'há {n} min', 'há {n} h', 'há {n} dias'], th:'Teoria', of:'de'
  } : {
    signin:'Sign in', myprofile:'My profile', ranking:'User ranking', signout:'Sign out',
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
  qqnext:'Next', qqsend:'See result', qqres:'You got {n} out of {t}', qqpts:'+{p} points for your ranking.', qqagain:'You had already played this stage. Only the first try earns points, but your best score is saved.', qqlogin:'Join the community so your right answers earn points.', qqback:'Back to the story', qqerr:'Could not check your answers right now. Try again in a moment.',
  ytt:'Liked it? Support the channel', ytlike:'Like on YouTube', ytcom:'Comment on YouTube', ytsub:'Subscribe to the channel', ytjoin:'Become a channel member', ytjoinp:'Members get a fire frame, a VIP card, an emblem, exclusive avatar items and 200 points a month. Unlock the badge with the code of the month, right below.',
  pwtitle:'Sign in with a password', pw:'Password', pwlogin:'Sign in', pwbad:'Wrong email or password. If you have not created a password yet, sign in with the email link and set one on your profile.', pwset:'Password', pwhint:'Optional. With a password you can sign in on any device without waiting for the email. At least 8 characters.', pwnew:'New password', pwconf:'Repeat the password', pwsave:'Save password', pwshort:'The password needs at least 8 characters.', pwdiff:'The two passwords do not match.', pwok:'Password saved! You can now also sign in with email and password.', qrelsaved:'Score saved: {p} points for your ranking.', qrellogin:'Join the community so your right answers earn ranking points.', google:'Sign in with Google', or:'or', supporter:'Supporter', mission:'Weekly mission', mhint:'Finish everything by Sunday and earn 150 points.', mitems:['Post 3 comments', 'Post 1 theory', 'Take the quiz twice', 'Vote or like 5 times'], mclaim:'Claim 150 points', mdone:'This week\'s mission is complete!', mgot:'150 points claimed!', fanweek:'Fans of the week', toptheory:'Top theory of the month', likes:'likes', readit:'Read the theory', go:'to the next level', max:'Top level reached!', ago:['now', '{n} min ago', '{n} h ago', '{n} days ago'], th:'Theory', of:'of'
  };

  var TX2 = PT ? {
    admin:'Admin do site', supporter:'Assinante do canal', top:'{n}º lugar no ranking geral', top10:'Top 10 do ranking geral', lvl:'Nível', builder:'Montar avatar',
    podium:'Pódio da semana', podiumg:'Pódio geral', map:'Mapa da jornada', mapme:'Você está aqui', mapnext:'Próxima parada', mapusers:'{n} usuários chegaram aqui', mapuser1:'1 usuário chegou aqui', mapnone:'Ninguém chegou aqui ainda', mapreach:'Alcançado',
    abTitle:'Monte o seu avatar', abSave:'Salvar no meu perfil', abSaved:'Avatar salvo! Ele já aparece nos seus comentários e no ranking.', abLogin:'Entre na sua conta para salvar o avatar no seu perfil.', abRandom:'Sortear', abReset:'Recomeçar', abDownload:'Baixar imagem',
    abLocked:'Exclusivo para apoiadores', abLockedHint:'Itens com cadeado são liberados para quem é membro do canal no YouTube. Depois de virar membro, mande seu apelido pela página de contato para liberar.', abBeMember:'Quero ser membro do canal', abNeedApo:'Este avatar tem itens exclusivos que ainda não são seus. Troque por itens livres para salvar.',
    abTabs:['Rosto', 'Cabelo', 'Roupa', 'Calçado', 'Acessórios', 'Aura e fundo'], abPreview:'Prévia do avatar', abUsePhoto:'Usar foto de personagem', abUseMine:'Meu avatar montado', abEditMine:'Montar ou editar meu avatar', abAlt:'Avatar de {n}', abErr:'Não deu para salvar agora. Tente de novo em instantes.', abUnsaved:'Você tem mudanças que ainda não foram salvas.'
  } : {
    admin:'Site admin', supporter:'Channel member', top:'#{n} in the all-time ranking', top10:'All-time top 10', lvl:'Level', builder:'Build avatar',
    podium:'This week\'s podium', podiumg:'All-time podium', map:'Journey map', mapme:'You are here', mapnext:'Next stop', mapusers:'{n} users reached this', mapuser1:'1 user reached this', mapnone:'Nobody got here yet', mapreach:'Reached',
    abTitle:'Build your avatar', abSave:'Save to my profile', abSaved:'Avatar saved! It now shows on your comments and in the ranking.', abLogin:'Sign in to save the avatar to your profile.', abRandom:'Shuffle', abReset:'Start over', abDownload:'Download image',
    abLocked:'Supporters only', abLockedHint:'Items with a lock are unlocked for channel members on YouTube. After you join, send your nickname through the contact page so we can unlock them.', abBeMember:'Become a channel member', abNeedApo:'This avatar has exclusive items you have not unlocked yet. Swap them for free items to save.',
    abTabs:['Face', 'Hair', 'Outfit', 'Shoes', 'Accessories', 'Aura and background'], abPreview:'Avatar preview', abUsePhoto:'Use a character photo', abUseMine:'My built avatar', abEditMine:'Build or edit my avatar', abAlt:'{n}\'s avatar', abErr:'Could not save right now. Try again in a moment.', abUnsaved:'You have changes that are not saved yet.'
  };
  var LEVELS = [[0, 'Saibaman', 'Saibaman'], [500, 'Guerreiro Z', 'Z Fighter'], [2000, 'Super Saiyajin', 'Super Saiyan'], [6000, 'Super Saiyajin Deus', 'Super Saiyan God'], [12000, 'Super Saiyajin Blue', 'Super Saiyan Blue'], [25000, 'Instinto Superior', 'Ultra Instinct']];
  var COLORS = ['#ff6b00', '#5fb8ff', '#b46cff', '#7ee07a', '#ffb81c', '#ff5d8f', '#4dd6c4'];
  var BAD = /\b(porra|caralho|buceta|puta|puto|viad[oa]|fdp|arrombad[oa]|desgra[cç]ad[oa]|vagabund[oa]|cuz[aã]o|fuck|shit|bitch|cunt|nigg|fag(?:s|got\w*)?\b|retardad|retards?\b)/i;

  function esc(x){ return String(x == null ? '' : x).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  // administrador: nível próprio, acima dos seis, sem depender de pontos. 1e9 é só a marca interna
  var ADM = 1e9, NV = LEVELS.concat([[ADM, 'Rei de Tudo', 'Omni-King']]);
  var MAXA = PT ? 'O nível mais alto. Só administradores chegam aqui.' : 'The highest level. Only admins get here.', INF = PT ? 'Poder infinito' : 'Infinite power';
  function poder(p){ return p && p.admin ? ADM : (p && p.pontos) || 0; }
  function level(p){ if(p >= ADM) return {name: PT ? NV[6][1] : NV[6][2], min: 0, next: null, adm: true}; var cur = LEVELS[0], nxt = null; for(var i = 0; i < LEVELS.length; i++){ if(p >= LEVELS[i][0]){ cur = LEVELS[i]; nxt = LEVELS[i + 1] || null; } } return {name: PT ? cur[1] : cur[2], min: cur[0], next: nxt ? nxt[0] : null}; }
  function num(n){ return Number(n || 0).toLocaleString(PT ? 'pt-BR' : 'en-US'); }
  function ago(d){ var t = ago_(d); return t.replace(/^há 1 dias$/, 'há 1 dia').replace(/^1 days ago$/, '1 day ago'); }
  function ago_(d){ var s = (Date.now() - new Date(d).getTime()) / 1000; if(s < 60) return TX.ago[0]; if(s < 3600) return TX.ago[1].replace('{n}', Math.floor(s / 60)); if(s < 86400) return TX.ago[2].replace('{n}', Math.floor(s / 3600)); if(s < 86400 * 30) return TX.ago[3].replace('{n}', Math.floor(s / 86400)); return new Date(d).toLocaleDateString(PT ? 'pt-BR' : 'en-US'); }
  function avById(k){ var A = window.AVATARES || []; for(var i = 0; i < A.length; i++) if(A[i].k === k) return A[i]; return A[0] || null; }
  function colorOf(id){ var h = 0; String(id).split('').forEach(function(c){ h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return COLORS[h % COLORS.length]; }
  function esfera(n){ return '<svg viewBox="-16 -16 32 32" class="e3"><image href="' + ROOT + 'assets/av/esfera' + n + '.webp" x="-15.2" y="-15.2" width="30.4" height="30.4"/></svg>'; }
  // papel da pessoa: manda na moldura do avatar, no cartão do perfil e no emblema
  function cats(p){ var pos = p && TOP[p.id], L = []; if(p && p.admin) L.push('adm'); if(pos && pos <= 3) L.push('t' + pos); if(p && p.apoiador) L.push('apo'); L.push('fan'); return L; }
  function escolha(p){ var q = p && p.avatar_cfg && p.avatar_cfg.emb; return q === 'sem' || cats(p).indexOf(q) >= 0 ? q : ''; }
  function papel(p){ return escolha(p) || cats(p)[0]; }
  // cor da aura: a que a pessoa escolheu, a do emblema que ela escolheu mostrar ou a do nível
  function aura(p){
    var li = lvIndex(poder(p)), q = /^n([0-6])$/.exec(p && p.avatar_cfg && p.avatar_cfg.aura || ''), k = papel(p);
    if(q && (p.admin || (+q[1] <= li && +q[1] < 6))) return +q[1];
    if(k === 'sem' || (k === 'fan' && escolha(p) !== 'fan')) return li;
    return {adm: 6, apo: 3, t1: 2, t2: 4, t3: 1, fan: 0}[k];
  }
  function papelC(p){ var k = papel(p); return k === 'sem' ? 'fan' : k; }   // cartão: sem emblema usa o modelo verde
  function quem(p){ return {admin: p.admin, apoiador: p.apoiador, pos: TOPOK ? TOP[p.id] || 0 : undefined, itens: p.itens}; }
  function cfgDe(p){ var A = window.PDHAV, k = p.avatar_cfg || A.seed(p.id); return A.strip ? A.strip(k, quem(p)) : k; }
  function emb(k){ return '<i class="emb e-' + k + '" aria-hidden="true"></i>'; }
  function moldura(k, html, u, cls){ return '<span class="mold m-' + k + '"' + (u ? ' data-u="' + esc(u) + '" data-c="' + (cls || '') + '"' : '') + '>' + html + '</span>'; }
  function avatar(p, cls){
    cls = cls || '';
    var nm = (p && p.apelido) || '?', alt = esc(TX2.abAlt.replace('{n}', nm)), k = papel(p);
    if(window.PDHAV && window.PDHAV.seed && p && (p.avatar_cfg || p.id)) return moldura(k, '<span class="cav pavw ' + cls + '" data-avcfg="' + esc(JSON.stringify(cfgDe(p))) + '" data-alt="' + alt + '" role="img" aria-label="' + alt + '"></span>', p.id, cls);
    return moldura(k, '<span class="cav ' + cls + '" style="--c:' + colorOf(p && p.id) + '" aria-hidden="true">' + esc(nm.slice(0, 2).toUpperCase()) + '</span>');
  }
  // selos ao lado do nome: admin, apoiador, posição no ranking geral e nível
  var ICON = {
    adm: '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5Z" fill="#7b4fd6" stroke="#10142a" stroke-width="1.6"/><path d="M7.5 9.5 10 12l2-4 2 4 2.5-2.5-1 6h-7Z" fill="#ffd23f" stroke="#10142a" stroke-width="1.1" stroke-linejoin="round"/></svg>',
    apo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#e0245e" stroke="#10142a" stroke-width="1.6"/><path d="M12 5.5l1.9 3.9 4.3.6-3.1 3 .7 4.2L12 15.2 8.2 17.2l.7-4.2-3.1-3 4.3-.6Z" fill="#fff"/></svg>',
    med: function(n){ var c = n === 1 ? ['#ffd23f', '#b8860b'] : n === 2 ? ['#dfe6f2', '#8a96ad'] : ['#e59a5c', '#8a4b1f']; return '<svg viewBox="0 0 24 24"><path d="M7 1h4l2 7H9Z M13 1h4l-2 7h-4Z" fill="#2f6fe0" stroke="#10142a" stroke-width="1.1"/><circle cx="12" cy="15" r="7.5" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2"/><text x="12" y="18.6" text-anchor="middle" font-size="10" font-weight="800" fill="#10142a" font-family="Arial,sans-serif">' + n + '</text></svg>'; },
    t10: ''
  };
  // emblema em 3D (assets/av/emb-*.webp); vai dentro de um svg para herdar os tamanhos que o site já usa
  function emb3(n){ return '<svg viewBox="0 0 24 24" class="e3"><image href="' + ROOT + 'assets/av/emb-' + n + '.webp" width="24" height="24"/></svg>'; }
  function lvIcon(i){ return emb3('n' + i); }
  function lvIndex(pts){ if(pts >= ADM) return 6; var k = 0; for(var i = 0; i < LEVELS.length; i++) if((pts || 0) >= LEVELS[i][0]) k = i; return k; }
  var TOP = {}, TOPOK = false, topReady = null;
  function loadTop(){ if(!topReady) topReady = sb.rpc('top_geral').then(function(r){ (r.data || []).forEach(function(x){ TOP[x.id] = x.pos; }); TOPOK = !r.error; }, function(){}); return topReady; }
  function selo(cls, icon, label, chip){ return chip ? '<span class="schip ' + cls + '" title="' + esc(label) + '"><span class="selo">' + icon + '</span><b>' + esc(chip) + '</b><span class="vh">' + esc(label) + '</span></span>' : '<span class="selo ' + cls + '" title="' + esc(label) + '">' + icon + '<span class="vh">' + esc(label) + '</span></span>'; }
  var TITULO = {
    'fd35529d-2e73-43b7-8df5-6969e7786f88': {k: 'dev', c: PT ? 'DESENVOLVEDOR' : 'DEVELOPER', n: PT ? 'Desenvolvedor do site' : 'Site developer', s: PT ? 'Criou o PRO Dragon Hub' : 'Built PRO Dragon Hub'},
    'd90804b0-e6ea-49fe-b839-9abf0167a2c3': {k: 'dono', c: PT ? 'DONO' : 'OWNER', g: PT ? 'DONO E CRIADOR DO CANAL' : 'OWNER AND CHANNEL CREATOR', n: PT ? 'Dono e criador do canal' : 'Owner and channel creator', s: PT ? 'Rafa PRO e PRO English' : 'Rafa PRO and PRO English',
      l: [['Rafa PRO', 'https://www.youtube.com/@rafapro1'], ['PRO English', 'https://www.youtube.com/@proenglish1']]}
  };
  function titulo(p){ return p && p.admin && TITULO[p.id] || null; }
  function selos(p, big){
    if(!p) return '';
    var h = '', li = lvIndex(p.admin ? ADM : p.total != null ? p.total : p.pontos), pos = TOP[p.id];
    var lvn = PT ? NV[li][1] : NV[li][2];
    var q = escolha(p), tem = function(k){ return !q || q === k; };
    var ti = titulo(p); if(ti) h += selo('s-' + ti.k, emb(ti.k), ti.n, big && ti.g || ti.c); else if(p.admin && tem('adm')) h += selo('s-adm', emb('adm'), TX2.admin, 'ADMIN');
    if(p.apoiador && tem('apo')) h += selo('s-apo', emb('apo'), TX2.supporter, PT ? 'ASSINANTE' : 'MEMBER');
    if(pos && pos <= 3){ if(tem('t' + pos)) h += selo('s-top s-t' + pos, emb('t' + pos), TX2.top.replace('{n}', pos), 'TOP ' + pos); }
    else if(pos && pos <= 10 && q !== 'sem') h += selo('s-top', emb3('t10'), TX2.top10, big ? 'TOP 10' : '');
    if(papel(p) === 'fan') h = selo('s-fan', emb('fan'), PT ? 'Guerreiro da comunidade' : 'Community fighter', big ? (PT ? 'GUERREIRO' : 'FIGHTER') : '') + h;
    if(p.equipe && window.PDHArena) h += window.PDHArena.equipe(p.equipe);
    h += selo('s-lv', lvIcon(li), TX2.lvl + ' ' + lvn, big ? lvn.toUpperCase() : '');
    return '<span class="selos' + (big ? ' big' : '') + '"' + (p.id ? ' data-su="' + esc(p.id) + '"' : '') + '>' + h + '</span>';
  }
  function apo(p){ return selos(p); }
  // mapa da jornada: seis paradas ilustradas. Passadas em cor, a atual com o avatar da pessoa, as próximas em silhueta
  var STOPS = [
    {bg: 2, cor: '#6fd04a', a: {sexo: 'M', pele: 'p7', cabelo: 'h0', rosto: 'r17', roupa: '', calca: 'c0'}},
    {bg: 0, cor: '#ff9a3a', a: {sexo: 'M', pele: 'p2', cabelo: 'h36', rosto: 'r18', roupa: 't2', calca: 'c2'}},
    {bg: 1, cor: '#ffd23f', a: {sexo: 'M', pele: 'p2', cabelo: 'h27', rosto: 'r0', roupa: 't19', calca: 'c12'}},
    {bg: 9, cor: '#ff4b3a', a: {sexo: 'M', pele: 'p2', cabelo: 'h22', rosto: 'r2', roupa: 't13', calca: 'c10'}},
    {bg: 11, cor: '#3fc4ff', a: {sexo: 'M', pele: 'p2', cabelo: 'h18', rosto: 'r1', roupa: 't8', calca: 'c13'}},
    {bg: 4, cor: '#e9eefc', a: {sexo: 'M', pele: 'p2', cabelo: 'h21', rosto: 'r4', roupa: 't6', calca: 'c6'}},
    {bg: 10, cor: '#a45cff'}   // administrador
  ];
  // estrada de cada formato (3 por linha, 2 por linha e tudo em uma linha), em trechos para pintar o progresso
  var ROADS = [
    ['jr3', '0 0 600 660', ['M100 118C165 70 235 166 300 118', 'M300 118C365 70 435 166 500 118', 'M500 118C625 150 625 410 500 448', 'M500 448C435 496 365 400 300 448', 'M300 448C235 496 165 400 100 448']],
    ['jr2', '0 0 600 930', ['M150 112C250 60 350 164 450 112', 'M450 112C600 150 600 380 450 422', 'M450 422C350 474 250 370 150 422', 'M150 422C0 460 0 690 150 732', 'M150 732C250 784 350 680 450 732']],
    ['jr6', '0 0 1200 360', ['M100 118C170 110 230 160 300 158', 'M300 158C370 160 430 110 500 118', 'M500 118C570 110 630 160 700 158', 'M700 158C770 160 830 110 900 118', 'M900 118C970 110 1030 160 1100 158']]
  ];
  function levelMap(box, pts, p){
    if(!box) return;
    var adm = !!(p && p.admin); if(adm) pts = 25000;
    var A = window.PDHAV, fora = pts == null, cur = fora ? -1 : lvIndex(pts), nx = LEVELS[cur + 1], falta = nx ? nx[0] - (pts || 0) : 0;
    var frac = fora || !nx ? 0 : (pts - LEVELS[cur][0]) / (nx[0] - LEVELS[cur][0]), nome = function(i){ return PT ? LEVELS[i][1] : LEVELS[i][2]; };
    var roads = ROADS.map(function(r){
      return '<svg class="jroad ' + r[0] + '" viewBox="' + r[1] + '" preserveAspectRatio="none" aria-hidden="true">' + r[2].map(function(d, i){
        var f = i < cur ? 1 : i === cur ? frac : 0;
        return '<path class="jb" d="' + d + '"/><path class="ja" d="' + d + '"/>' + (f > .01 ? '<path class="jp" d="' + d + '" pathLength="100" stroke-dasharray="' + (f * 100).toFixed(1) + ' 200"/>' : '') + '<path class="jd" d="' + d + '"/>';
      }).join('') + '</svg>';
    }).join('');
    var lis = LEVELS.map(function(l, i){
      var S = STOPS[i], st = fora ? 'show' : i < cur ? 'done' : i === cur ? 'now' : i === cur + 1 ? 'next' : 'lock', eu = st === 'now' && p, cfg;
      if(eu){ cfg = {}; var k = cfgDe(p); for(var q in k) cfg[q] = k[q]; cfg.fundo = ''; cfg.mascote = ''; } else { cfg = {v: 6}; for(var z in S.a) cfg[z] = S.a[z]; }
      return '<li class="jstop is-' + st + '" style="--c:' + S.cor + ';--bx:' + (S.bg % 4 * 100 / 3).toFixed(2) + '%;--by:' + (Math.floor(S.bg / 4) * 50) + '%;--f:' + (st === 'next' ? (frac * 100).toFixed(0) : 0) + '">' +
        '<span class="jport" aria-hidden="true"><span class="jbg"></span><span class="jchar">' + (A && A.svg ? A.svg(cfg, eu ? {big: true} : {mini: true}) : '') + '</span>' + (st === 'lock' ? '<svg class="jlock" viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10Zm2.4 0h5.2V7a2.6 2.6 0 0 0-5.2 0Z"/></svg>' : st === 'done' ? '<svg class="jok" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' : '') + '</span>' + (st === 'now' ? '<span class="jflag">' + TX2.mapme + '</span>' : st === 'next' ? '<span class="jflag nx">' + TX2.mapnext + '</span>' : '') +
        '<span class="jlab"><b><span class="jico" aria-hidden="true">' + lvIcon(i) + '</span>' + esc(nome(i)) + '</b><span class="jpts">' + num(l[0]) + ' ' + TX.points + '</span><small data-lvc="' + i + '"></small></span></li>';
    }).join('');
    var topo = fora ? '<p>' + (PT ? 'Entre, comente, jogue os quizzes e veja o seu guerreiro andar por este mapa.' : 'Sign in, comment, play the quizzes and watch your fighter move across this map.') + '</p><button type="button" class="cta" data-login>' + TX.signin + '</button>' :
      '<div class="jnow"><span>' + (PT ? 'Nível atual' : 'Current level') + '</span><b>' + esc(adm ? NV[6][PT ? 1 : 2] : nome(cur)) + '</b></div><div class="jgo"><div class="jgobar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(nx ? frac * 100 : 100) + '" aria-label="' + (PT ? 'Progresso até o próximo nível' : 'Progress to the next level') + '"><i style="width:' + (nx ? Math.max(3, frac * 100) : 100) + '%"></i></div><p>' + (nx ? (PT ? 'Faltam <b>' + num(falta) + ' pontos</b> para ' : '<b>' + num(falta) + ' points</b> to ') + esc(nome(cur + 1)) : adm ? MAXA : TX.max) + '</p></div>';
    box.classList.add('jbox');
    if('IntersectionObserver' in window) setTimeout(function(){ var jm = box.querySelector('.jmap'); if(jm) new IntersectionObserver(function(l){ jm.classList.toggle('vis', l[0].isIntersecting); }).observe(jm); }, 0);
    box.innerHTML = '<div class="jmap"><div class="jhead' + (fora ? ' fora' : '') + '"><h3>' + TX2.map + '</h3>' + topo + '</div><div class="jfield">' + roads + '<ol class="jstops">' + lis + '</ol></div></div>';
    sb.rpc('niveis').then(function(r){ (r.data || []).forEach(function(x){ var el = box.querySelector('[data-lvc="' + x.nivel + '"]'); if(el) el.textContent = x.total ? (x.total == 1 ? TX2.mapuser1 : TX2.mapusers.replace('{n}', num(x.total))) : TX2.mapnone; }); }, function(){});
  }
  function profUrl(id){ return ROOT + CFG.profile + '?u=' + encodeURIComponent(id); }
  function status(el, msg, kind){
    if(!el) return; el.textContent = msg; el.className = 'cmsg' + (kind ? ' ' + kind : ''); var fm = el.closest('form'); if(!fm) return;
    if(!el.casa){ el.casa = document.createComment(''); el.before(el.casa); } if(kind !== 'err'){ if(el.previousSibling !== el.casa) el.casa.after(el); return; }
    setTimeout(function(){ var f = document.activeElement; if(!f || !fm.contains(f) || !/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)){ if(el.previousSibling !== el.casa) el.casa.after(el); return; } var fs = f.type === 'radio' && f.closest('fieldset'), l = f.type === 'checkbox' && f.closest('label'); if(fs && fs.querySelector('legend')) fs.querySelector('legend').after(el); else (l || f).after(el); }, 0);
  }

  // carrega a biblioteca do Supabase só quando precisa
  var CONV = /[?&]convite=[0-9a-f]{8}/.test(location.search);   // chegou por convite: a janela sai com o nome de quem chamou
  var sb = null, me = null, myProf = null, ready = [], RECOVERY = location.hash.indexOf('type=recovery') >= 0;
  function loginUrl(){ return ROOT + CFG.login + '?volta=' + encodeURIComponent(location.pathname + location.search); }
  // texto de post: quebra de linha e @menção em destaque
  function txt(x){ return esc(x).replace(/\n/g, '<br>').replace(/(^|[\s(>])@([\wÀ-ÿ.\-]{3,24})/g, '$1<b class="arr">@$2</b>'); }
  // não sou robô: só entra quando a chave está em config.js. Quase nunca pede clique
  var ROBO = window.TURNSTILE_SITEKEY || '', roboP = null;
  function roboLib(){ return roboP = roboP || new Promise(function(ok, nao){ var x = document.createElement('script'); x.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; x.onload = ok; x.onerror = function(){ roboP = null; nao(Error('robo')); }; document.head.appendChild(x); }); }
  function robo(f){
    if(!ROBO) return Promise.resolve(undefined);
    return roboLib().then(function(){ return new Promise(function(ok, nao){ var k = f.querySelector('.robo'); if(!k){ k = document.createElement('div'); k.className = 'robo'; (f.querySelector('[type=submit]') || f.lastChild).before(k); } if(k.dataset.w) window.turnstile.remove(k.dataset.w); k.dataset.w = window.turnstile.render(k, {sitekey: ROBO, theme: 'dark', language: PT ? 'pt-br' : 'en', appearance: 'interaction-only', callback: ok, 'error-callback': function(){ nao(Error('robo')); return true; }}); }); });
  }
  if(ROBO) document.addEventListener('focusin', function(e){ if(e.target.closest('.authform')) roboLib().catch(function(){}); });
  var ROBOX = {error: {message: PT ? 'não deu para confirmar que você não é um robô; atualize a página' : 'could not confirm you are not a robot; refresh the page'}};
  // se a Cloudflare não responder, tenta entrar assim mesmo: quem decide é o Supabase, e ele recusa quando a proteção está ligada lá
  function autentica(f, faz){ return Promise.race([robo(f), new Promise(function(ok){ setTimeout(ok, 45000); })]).then(faz, function(){ return faz(undefined); }).then(function(r){ return r && r.error && /captcha/i.test(r.error.message || '') ? ROBOX : r; }); }
  // denúncia com motivo
  function denuncia(id, au, an, depois){
    if(!myProf){ goLogin(); return; }
    var M = PT ? ['Ofensa ou ataque', 'Nudez ou imagem imprópria', 'Violência ou ameaça', 'Golpe, spam ou link suspeito', 'Spoiler sem aviso', 'Outra coisa'] : ['Insult or attack', 'Nudity or improper image', 'Violence or threat', 'Scam, spam or shady link', 'Unmarked spoiler', 'Something else'];
    var d = document.body.appendChild(document.createElement('dialog')); d.className = 'denj'; d.setAttribute('aria-labelledby', 'denj-t');
    d.innerHTML = '<form method="dialog"><h2 id="denj-t">' + (PT ? 'Denunciar publicação' : 'Report this post') + '</h2><fieldset><legend>' + (PT ? 'O que tem de errado?' : 'What is wrong with it?') + '</legend>' + M.map(function(m, i){ return '<label><input type="radio" name="m" value="' + m + '"' + (i ? '' : ' checked') + '> <span>' + m + '</span></label>'; }).join('') + '</fieldset>' + (au && BLQ.ok ? '<label class="bqt"><input type="checkbox" name="b"> <span>' + (PT ? 'Bloquear também ' : 'Also block ') + esc(an || '') + '</span></label>' : '') + '<p>' + (PT ? 'Só a equipe do site vê quem denunciou.' : 'Only the site team can see who reported.') + '</p><div class="crow"><button type="button" class="cta ghost">' + (PT ? 'Cancelar' : 'Cancel') + '</button><button type="submit" class="cta">' + TX.report + '</button></div></form>';
    function fim(){ d.close(); d.remove(); } d.querySelector('.ghost').addEventListener('click', fim); d.addEventListener('cancel', function(){ setTimeout(function(){ d.remove(); }); }); d.addEventListener('click', function(e){ if(e.target === d) fim(); });
    d.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); var m = d.querySelector('[name=m]:checked').value, bq = d.querySelector('[name=b]'); if(bq && bq.checked) bloqueia(au, true).then(function(){ if(depois) depois(); }, function(){}); sb.from('denuncias').insert({post: +id, motivo: m}).then(function(r){ fim(); diz(r.error && r.error.code !== '23505' ? (PT ? 'Não deu para denunciar agora. Tente de novo.' : 'Could not send the report. Try again.') : r.error ? (PT ? 'Você já denunciou esta publicação.' : 'You already reported this post.') : TX.reported, r.error && r.error.code !== '23505'); }); });
    d.showModal();
  }
  function diz(t, ruim){ var x = document.querySelector('.toasts') || document.body.appendChild(Object.assign(document.createElement('div'), {className: 'toasts'})); x.setAttribute('role', 'status'); var d = document.createElement('div'); d.className = 'toast' + (ruim ? ' ruim' : ''); d.textContent = t; x.appendChild(d); setTimeout(function(){ d.remove(); }, 4600); }
  function sair(){
    var d = document.body.appendChild(document.createElement('dialog')); d.className = 'denj sairj'; d.setAttribute('aria-labelledby', 'sairj-t');
    d.innerHTML = '<form method="dialog">' + (myProf ? '<div class="sairj-f" aria-hidden="true">' + avatar(myProf, 'big') + '</div>' : '') + '<h2 id="sairj-t">' + (PT ? 'Quer mesmo sair?' : 'Sign out?') + '</h2><p>' + (PT ? 'Os seus pontos e o seu guerreiro ficam guardados. Para jogar e comentar, é só entrar de novo.' : 'Your points and your fighter stay saved. To play and comment, just sign in again.') + '</p><div class="crow"><button type="button" class="cta ghost" data-vai>' + (PT ? 'Sair da conta' : 'Sign out') + '</button><button type="submit" class="cta" autofocus>' + (PT ? 'Continuar aqui' : 'Stay here') + '</button></div></form>';
    function fim(){ d.close(); d.remove(); } d.addEventListener('cancel', function(){ setTimeout(function(){ d.remove(); }); }); d.addEventListener('click', function(e){ if(e.target === d) fim(); }); d.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); fim(); });
    d.querySelector('[data-vai]').addEventListener('click', function(){ fim(); sb.auth.signOut(); }); d.showModal();
  }
  // o banco explica por que recusou; aqui vira frase
  function espera(min){ var h = Math.floor(min / 60), n = min >= 60 ? (min % 60 ? h + 1 : h) : Math.max(1, min); return min >= 60 ? n + (PT ? (n === 1 ? ' hora' : ' horas') : (n === 1 ? ' hour' : ' hours')) : n + (PT ? (n === 1 ? ' minuto' : ' minutos') : (n === 1 ? ' minute' : ' minutes')); }
  function motivo(e){
    var m = (e && e.message) || '';
    if(/texto_proibido/.test(m)) return TX.badword;
    if(/sem_contato/.test(m)) return PT ? 'Não dá para responder a esta pessoa.' : 'You cannot reply to this person.';
    if(/muito_rapido/.test(m)) return PT ? 'Calma, guerreiro! Você publicou muita coisa em pouco tempo. Espere um minuto e tente de novo.' : 'Easy, fighter! That was a lot in a short time. Wait a minute and try again.';
    if(/post_repetido/.test(m)) return PT ? 'Você acabou de publicar esse mesmo texto aqui.' : 'You just posted that same text here.';
    var es = /apelido_espera (\d+)/.exec(m); if(es) return (PT ? 'Por segurança, dá para trocar o apelido uma vez a cada 24 horas. Tente de novo em ' : 'For safety, you can change your nickname once every 24 hours. Try again in ') + espera(+es[1]) + '.';
    if(/apelido_reservado/.test(m)) return PT ? 'Esse apelido é reservado para a equipe do site. Escolha outro.' : 'That nickname is reserved for the site team. Pick another one.';
    if(/apelido_simbolo/.test(m)) return PT ? 'Use só letras, números, espaço, ponto, traço e sublinhado no apelido.' : 'Use only letters, numbers, spaces, dots, dashes and underscores in your nickname.';
    if(e && e.code === '23505') return TX.nicktaken;
    return TX.error;
  }
  // o link que chega por e-mail precisa funcionar em outro aparelho; o login por Google, Discord e Facebook usa o fluxo com código, que não mostra a sessão no endereço
  var COLS = 'id,apelido,avatar,avatar_desc,bio,favorito,lang,pontos,criado_em,admin,avatar_cfg,apoiador,itens,equipe,ofensiva,ofensiva_max,vitrine,visitas,redes,numero,passe';
  function meuPerfil(){ return sb.rpc('meu_perfil').then(function(r){ return r.error ? sb.from('profiles').select('*').eq('id', me.id).maybeSingle() : r; }); }
  // votos: vem o total de cada publicação e o voto da própria pessoa, nunca quem votou
  function votosDe(ids){ return sb.rpc('placar_votos', {ids: ids}).then(function(r){ if(r.error) return sb.from('votos').select('post,usuario,valor').in('post', ids); var L = []; (r.data || []).forEach(function(x){ var m = x.meu || 0; L.push({post: x.post, usuario: null, valor: x.soma - m}); if(m) L.push({post: x.post, usuario: me && me.id, valor: m}); }); return {data: L}; }); }
  function porEmail(f){ var a = sb.auth, v = a.flowType; a.flowType = 'implicit'; return f().then(function(r){ a.flowType = v; return r; }, function(e){ a.flowType = v; throw e; }); }
  function goLogin(){ location.href = loginUrl(); }
  function onReady(f){ if(sb) f(); else ready.push(f); }
  var sc = document.createElement('script');
  function semBanco(){
    if(sb && ready.ok) return; sabe = true; header();
    document.querySelectorAll('.count').forEach(function(x){ if(!/^(Carregando|Loading)/.test(x.textContent.trim())) return;
      x.innerHTML = (PT ? 'Não deu para carregar agora. Pode ser a sua internet ou uma pausa no servidor. ' : 'Could not load right now. It may be your connection or a server break. ') + '<button type="button" class="linkbtn" data-denovo>' + (PT ? 'Tentar de novo' : 'Try again') + '</button>'; });
  }
  document.addEventListener('click', function(e){ if(e.target.closest('[data-denovo]')) location.reload(); });
  setTimeout(semBanco, 15000);
  sc.src = ROOT + 'assets/supabase.js?v=2.121.0';
  sc.onerror = function(){ var s2 = document.createElement('script'); s2.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js'; s2.onload = sc.onload; s2.onerror = semBanco; document.head.appendChild(s2); };
  sc.onload = function(){
    if(window.PDH_FORA) return;
    try{ sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_KEY, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, flowType: /access_token=|type=recovery/.test(location.hash) ? 'implicit' : 'pkce'}}); }catch(_){ return; }
    sb.auth.onAuthStateChange(function(ev, sess){ if(ev === 'PASSWORD_RECOVERY'){ RECOVERY = true; } if(ev === 'INITIAL_SESSION') return; if(ev === 'SIGNED_OUT') sabe = true; var was = me && me.id; me = sess ? sess.user : null; if((me && me.id) !== was){ loadMe().then(refreshAll); } });
    sb.auth.getSession().then(function(r){ me = r.data && r.data.session ? r.data.session.user : null; return Promise.all([loadMe(), loadTop()]); }).then(function(){ sabe = true;
      if(location.hash.indexOf('access_token') >= 0 || location.hash.indexOf('error') >= 0) sb.auth.flowType = 'pkce', history.replaceState(null, '', location.pathname + location.search);
      ready.ok = true; ready.splice(0).forEach(function(f){ try{ f(); }catch(e){ console.error(e); } });
    }).catch(semBanco);
  };
  document.head.appendChild(sc);
  var DIA1 = null;
  // pessoas bloqueadas: o banco já tira o que elas publicam; aqui fica a lista para os botões e para a fila ao vivo
  var BLQ = {g: [], f: [], ok: false};
  function leBloq(){ return !me ? Promise.resolve(BLQ = {g: [], f: [], ok: false}) : sb.rpc('meus_bloqueios').then(function(r){ if(!r.error && r.data) BLQ = {g: r.data.gente || [], f: r.data.fila || [], ok: true}; return BLQ; }, function(){ return BLQ; }); }
  function temBloq(id){ return BLQ.g.some(function(x){ return x.quem && x.quem.id === id; }); }
  function bloqueia(id, sim){ return sb.rpc('bloquear', {u: id, valor: sim}).then(function(r){ if(r.error){ diz(/muito_rapido/.test(r.error.message) ? (PT ? 'Foram muitos bloqueios seguidos. Espere um minuto.' : 'Too many blocks in a row. Wait a minute.') : (PT ? 'Não deu para fazer isso agora. Tente de novo.' : 'Could not do that right now. Try again.'), true); throw r.error; } return leBloq(); }); }
  function perguntaBloq(id, nome, depois){
    if(!myProf){ goLogin(); return; }
    var d = document.body.appendChild(document.createElement('dialog')); d.className = 'denj'; d.setAttribute('aria-labelledby', 'bqj-t');
    d.innerHTML = '<form method="dialog"><h2 id="bqj-t" tabindex="-1">' + (PT ? 'Bloquear ' : 'Block ') + esc(nome) + '?</h2><p>' + (PT ? 'Você não vê mais o que essa pessoa publica. Ela não consegue responder, desafiar nem pedir a sua amizade, e o ao vivo não junta vocês dois. Ela não é avisada.' : 'You will no longer see what this person posts. They cannot reply to you, challenge you or send friend requests, and live fights will not match you. They are not notified.') + '</p><div class="crow"><button type="button" class="cta ghost">' + (PT ? 'Cancelar' : 'Cancel') + '</button><button type="submit" class="cta">' + (PT ? 'Bloquear' : 'Block') + '</button></div></form>';
    function fim(){ d.close(); d.remove(); } d.querySelector('.ghost').addEventListener('click', fim); d.addEventListener('cancel', function(){ setTimeout(function(){ d.remove(); }); }); d.addEventListener('click', function(e){ if(e.target === d) fim(); });
    d.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); d.querySelector('[type=submit]').disabled = true; bloqueia(id, true).then(function(){ fim(); diz(PT ? nome + ' foi bloqueado.' : nome + ' is blocked.'); if(depois) depois(); }, fim); });
    d.showModal(); d.querySelector('h2').focus({preventScroll: true});
  }
  function denunciaPessoa(id, nome, depois){
    if(!myProf){ goLogin(); return; }
    var M = PT ? [['nome', 'Apelido ou bio ofensiva'], ['avatar', 'Guerreiro ou imagem imprópria'], ['assedio', 'Assédio ou perseguição'], ['preconceito', 'Preconceito ou ameaça'], ['golpe', 'Golpe, spam ou conta falsa'], ['outro', 'Outra coisa']] : [['nome', 'Offensive nickname or bio'], ['avatar', 'Improper fighter or image'], ['assedio', 'Harassment or stalking'], ['preconceito', 'Hate speech or threat'], ['golpe', 'Scam, spam or fake account'], ['outro', 'Something else']];
    var d = document.body.appendChild(document.createElement('dialog')); d.className = 'denj'; d.setAttribute('aria-labelledby', 'dpj-t');
    d.innerHTML = '<form method="dialog"><h2 id="dpj-t" tabindex="-1">' + (PT ? 'Denunciar ' : 'Report ') + esc(nome) + '</h2><fieldset><legend>' + (PT ? 'O que essa pessoa fez?' : 'What did this person do?') + '</legend>' + M.map(function(m, i){ return '<label><input type="radio" name="m" value="' + m[0] + '"' + (i ? '' : ' checked') + '> <span>' + m[1] + '</span></label>'; }).join('') + '</fieldset><label class="vh" for="dpj-x">' + (PT ? 'Detalhes, se quiser' : 'Details, if you want') + '</label><textarea id="dpj-x" maxlength="300" placeholder="' + (PT ? 'Detalhes, se quiser' : 'Details, if you want') + '"></textarea>' + (temBloq(id) ? '' : '<label class="bqt"><input type="checkbox" name="b" checked> <span>' + (PT ? 'Bloquear também' : 'Block too') + '</span></label>') + '<p>' + (PT ? 'Só a equipe do site vê quem denunciou.' : 'Only the site team can see who reported.') + '</p><div class="crow"><button type="button" class="cta ghost">' + (PT ? 'Cancelar' : 'Cancel') + '</button><button type="submit" class="cta">' + TX.report + '</button></div></form>';
    function fim(){ d.close(); d.remove(); } d.querySelector('.ghost').addEventListener('click', fim); d.addEventListener('cancel', function(){ setTimeout(function(){ d.remove(); }); }); d.addEventListener('click', function(e){ if(e.target === d) fim(); });
    d.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); var bt = d.querySelector('[type=submit]'), bq = d.querySelector('[name=b]'), quer = bq && bq.checked; bt.disabled = true;
      sb.rpc('denunciar_perfil', {u: id, motivo_: d.querySelector('[name=m]:checked').value, detalhe_: d.querySelector('textarea').value.trim() || null}).then(function(r){ if(r.error){ fim(); diz(/muito_rapido/.test(r.error.message) ? (PT ? 'Foram muitas denúncias seguidas. Espere um minuto.' : 'Too many reports in a row. Wait a minute.') : (PT ? 'Não deu para denunciar agora. Tente de novo.' : 'Could not send the report. Try again.'), true); return; }
        return (quer ? bloqueia(id, true).catch(function(){}) : Promise.resolve()).then(function(){ fim(); diz(TX.reported); if(quer && depois) depois(); }); }, function(){ fim(); }); });
    d.showModal(); d.querySelector('h2').focus({preventScroll: true});
  }
  function loadMe(){
    if(!me){ myProf = null; leBloq(); return Promise.resolve(); }
    leBloq();
    var today = new Date().toISOString().slice(0, 10);
    var visit = Promise.resolve(), antes = myProf;
    try{ if(localStorage.getItem('pdh-visita-' + me.id) !== today){ visit = sb.rpc('marcar_visita').then(function(){ localStorage.setItem('pdh-visita-' + me.id, today); }, function(){}); } }catch(_){}
    if(!ready.ok) DIA1 = visit.then(function(){ return sb.rpc('meu_dia'); }).then(function(r){ if(r.error) throw r.error; return r.data; }), DIA1.catch(function(){});
    return visit.then(function(){ return meuPerfil(); }).then(function(r){ myProf = r.data || {id: me.id, apelido: '', pontos: 0}; if(r.data) comemora(antes); situacao(); if(r.data && window.PDHAV && window.PDHAV.guarda) setTimeout(function(){ if(myProf) window.PDHAV.guarda(cfgDe(myProf)); }, 1800); });
  }
  function situacao(){
    var v = document.querySelector('.susp'); if(!me){ if(v) v.remove(); return; }
    var k = 'pdh-sit-' + me.id; try{ if(!v && Date.now() - (+sessionStorage.getItem(k) || 0) < 6e5) return; }catch(_){}
    sb.rpc('minha_situacao').then(function(r){
      if(r.error) return; if(v) v.remove();
      if(!r.data){ try{ sessionStorage.setItem(k, Date.now()); }catch(_){} return; }
      var s = r.data, d = document.createElement('div'); d.className = 'susp'; d.setAttribute('role', 'alert');
      d.innerHTML = '<div class="wrap"><b>' + (s.ate ? (PT ? 'Sua conta está suspensa até ' : 'Your account is suspended until ') + new Date(s.ate).toLocaleString(PT ? 'pt-BR' : 'en-US', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'}) + '.' : (PT ? 'Sua conta está bloqueada.' : 'Your account is blocked.')) + '</b> ' + (s.motivo ? (PT ? 'Motivo: ' : 'Reason: ') + esc(s.motivo) + '. ' : '') + (PT ? 'Você pode ler tudo, mas não comentar, votar nem jogar. ' : 'You can read everything, but not comment, vote or play. ') + '<a href="' + ROOT + (PT ? 'pt/contato.html' : 'en/contact.html') + '">' + (PT ? 'Falar com a equipe' : 'Contact the team') + '</a></div>';
      var l = document.querySelector('.layout'); if(l) l.before(d);
    }, function(){});
  }
  // ganhou ponto: o número sobe de onde a pessoa clicou. Passou de nível: o guerreiro aparece no palco com a cor nova
  var TOQUE = null; document.addEventListener('pointerdown', function(e){ TOQUE = {x: e.clientX, y: e.clientY, t: Date.now()}; }, {passive: true, capture: true});
  function calmo(){ return matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('a11y-motion'); }
  function ganho(n){
    if(n <= 0 || calmo()) return;
    var r = hb && !hb.hidden ? hb.getBoundingClientRect() : null, q = TOQUE && Date.now() - TOQUE.t < 9000 ? TOQUE : {x: innerWidth / 2, y: innerHeight / 2}, d = document.createElement('div');
    var x = Math.max(70, Math.min(innerWidth - 70, q.x)), y = Math.max(120, Math.min(innerHeight - 60, q.y));
    d.className = 'ganho'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'left:' + x + 'px;top:' + y + 'px';
    d.innerHTML = '<b>+' + num(n) + '</b>' + [0, 1, 2, 3, 4, 5].map(function(i){ return '<i style="--a:' + (i * 60 + 20) + 'deg"></i>'; }).join('');
    (document.querySelector('dialog[open]') || document.body).appendChild(d); setTimeout(function(){ d.remove(); }, 1500);
    if(r && r.bottom > 0) setTimeout(function(){ hb.classList.add('pulsa'); setTimeout(function(){ hb.classList.remove('pulsa'); }, 500); }, 850);
  }
  function subiu(i){
    var d = document.createElement('dialog'); d.className = 'subiu n' + i; d.style.setProperty('--cor', STOPS[i].cor); d.setAttribute('aria-labelledby', 'sub-t');
    d.innerHTML = '<div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div><div class="luta" aria-hidden="true"><span class="aura"></span><img class="chao" src="' + ROOT + 'assets/av/arena' + i + '.webp" alt="" width="1120" height="444"><span class="pfig">' + inteiro(myProf) + '</span></div><div class="sub-t"><p>' + (PT ? 'Você subiu de nível' : 'You leveled up') + '</p><h2 id="sub-t">' + lvIcon(i) + esc(PT ? LEVELS[i][1] : LEVELS[i][2]) + '</h2><div class="crow"><button type="button" class="cta">' + (PT ? 'Continuar' : 'Keep going') + '</button><a class="cta ghost" href="' + ROOT + CFG.profile + '">' + TX.myprofile + '</a></div></div>';
    document.body.appendChild(d); d.addEventListener('close', function(){ d.remove(); }); d.querySelector('button').addEventListener('click', function(){ d.close(); }); d.addEventListener('click', function(e){ if(e.target === d) d.close(); }); d.showModal();
  }
  function comemora(antes){
    if(!antes || !myProf || antes.id !== myProf.id) return; var n = (myProf.pontos || 0) - (antes.pontos || 0); if(n <= 0) return; ganho(n);
    var x = lvIndex(poder(antes)), y = lvIndex(poder(myProf)); if(y > x) setTimeout(function(){ if(!document.querySelector('dialog[open]')) subiu(y); }, calmo() ? 0 : 1300);
  }
  var refreshers = [];
  window.addEventListener('pageshow', function(e){ if(e.persisted && sb && me) loadMe().then(refreshAll); });
  function refreshAll(){ header(); refreshers.forEach(function(f){ try{ f(); }catch(e){} }); }

  // botão de perfil no topo
  var hb = document.querySelector('[data-auth]'), menu = null;
  // cápsula dos dias seguidos: dias seguidos com alguma atividade no site
  function fogoTopo(){ var o = window.PDHArena && window.PDHArena.of; return o ? '<span class="hfogo' + (o.hoje ? ' on' : '') + '" title="' + (PT ? 'Ofensiva: dias seguidos no site' : 'Streak: days in a row') + '"><img src="' + ROOT + 'assets/av/capsula-mini.webp" alt="" width="13" height="20"><b>' + o.n + '</b><span class="vh">' + (PT ? ' dias seguidos' : ' days in a row') + '</span></span>' : ''; }
  // a última versão do botão do topo fica guardada e aparece na hora; a de verdade entra por cima quando o servidor responde
  var sabe = false, TOPO = 'pdh-topo-' + (PT ? 'pt' : 'en');
  try{ if(hb && document.documentElement.classList.contains('conta')){ var tp = JSON.parse(localStorage.getItem(TOPO) || 'null'); if(tp && tp.r === ROOT){ hb.innerHTML = tp.h; hb.hidden = false; hb.classList.add('on'); } } }catch(_){}
  function esquece(){ try{ ['pdh-topo-pt', 'pdh-topo-en', 'pdh-cena'].forEach(function(k){ localStorage.removeItem(k); }); }catch(_){} }
  function header(){
    if(!hb) return;
    if(!myProf && !sabe) return;
    if(!myProf) esquece();
    document.documentElement.classList.toggle('conta', !!myProf); if(myProf) document.documentElement.classList.remove('abre-capa');
    hb.hidden = false;
    if(myProf){
      var lv = level(poder(myProf));
      var hh = avatar(myProf, 'big hav') + '<span class="hauth-t"><b>' + esc(myProf.apelido || TX.myprofile) + '</b> <small>' + esc(lv.name) + '</small></span>' + fogoTopo(); if(hb._h !== hh){ hb._h = hh; hb.innerHTML = hh; hb.setAttribute('aria-label', (myProf.apelido ? myProf.apelido + ', ' : '') + lv.name + ', ' + TX.myprofile); } try{ localStorage.setItem(TOPO, JSON.stringify({r: ROOT, h: hh})); }catch(_){}
      hb.setAttribute('aria-label', (myProf.apelido || '') + ' ' + lv.name + ((window.PDHArena && window.PDHArena.of) ? ' ' + window.PDHArena.of.n + (PT ? ' dias seguidos' : ' days in a row') : '') + ', ' + TX.myprofile);
      hb.classList.add('on');
    } else {
      hb._h = null; hb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><span>' + TX.signin + '</span>';
      hb.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Sign in' : 'Entrar'); hb.classList.remove('on');
    }
  }
  function closeMenu(){ if(menu){ menu.remove(); menu = null; hb.setAttribute('aria-expanded', 'false'); } }
  if(hb){
    hb.addEventListener('click', function(e){
      e.stopPropagation();
      if(!sb || !sabe) return;
      if(!myProf){ goLogin(); return; }
      if(menu){ closeMenu(); return; }
      menu = document.createElement('div'); menu.className = 'hmenu'; menu.setAttribute('role', 'menu');
      var mlv = level(poder(myProf)), mli = lvIndex(poder(myProf)), mof = window.PDHArena && window.PDHArena.of;
      menu.innerHTML = '<a role="menuitem" class="hm-p" style="--cor:' + STOPS[mli].cor + '" href="' + ROOT + CFG.profile + '"><span class="hm-f" aria-hidden="true">' + inteiro(myProf) + '</span><span class="hm-t"><b>' + esc(myProf.apelido) + '</b><span>' + lvIcon(mli) + esc(mlv.name) + '</span><i><s style="width:' + (mlv.next ? Math.max(4, Math.round((myProf.pontos - mlv.min) / (mlv.next - mlv.min) * 100)) : 100) + '%"></s></i><small>' + (myProf.admin ? INF : num(myProf.pontos) + ' ' + TX.points) + (mof && mof.n ? (PT ? ', ' + mof.n + (mof.n === 1 ? ' dia seguido' : ' dias seguidos') : ', ' + mof.n + '-day streak') : '') + '</small></span></a><a role="menuitem" href="' + ROOT + CFG.profile + '">' + TX.myprofile + '</a>' + (myProf.admin ? '<a role="menuitem" class="hm-adm" href="' + ROOT + CFG.painel + '">' + (PT ? 'Painel do administrador' : 'Admin panel') + '</a>' : '') + '<a role="menuitem" href="' + ROOT + CFG.arena + '">Arena</a><button type="button" role="menuitem" data-avisos>' + (PT ? 'Avisos' : 'Notifications') + ' <b class="avn" data-avn hidden></b></button><a role="menuitem" href="' + ROOT + CFG.avatar + '">' + TX2.builder + '</a><a role="menuitem" href="' + ROOT + CFG.ranking + '">' + TX.ranking + '</a><button type="button" role="menuitem" data-out>' + TX.signout + '</button>';
      hb.parentNode.appendChild(menu); if(window.PDHArena && window.PDHArena.avisos) window.PDHArena.avisos(); hb.setAttribute('aria-expanded', 'true');
      var bx = menu.offsetParent.getBoundingClientRect(), rb = hb.getBoundingClientRect(), dir = Math.min(bx.right - rb.right, bx.right - 8 - menu.offsetWidth);   // abre alinhado com o botão, sem sair da tela
      menu.style.right = Math.max(bx.right - innerWidth + 8, dir) + 'px'; menu.style.top = rb.bottom - bx.top + 10 + 'px';
      menu.querySelector('a').focus();
      menu.querySelector('[data-out]').addEventListener('click', function(){ closeMenu(); sair(); });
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
    var PAGE = box.dataset.community, PH = box.dataset.ph, tab = 'comentario', order = 'top', posts = [], votes = {}, mine = {};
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
        '<label class="vh" for="cf-x">' + (th ? TX.writeth : PH || TX.write) + '</label><textarea id="cf-x" rows="3" maxlength="2000" placeholder="' + (th ? TX.writeth : PH || TX.write) + '"></textarea>' +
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
        if(r.error){ status(msg, motivo(r.error), 'err'); return; }
        form.reset(); status(msg, ''); load(); loadMe().then(header);
      });
    }
    function load(){
      sb.from('posts').select('id,autor,tipo,titulo,texto,spoiler,resposta_a,criado_em,profiles!posts_autor_fkey(id,apelido,avatar,avatar_cfg,pontos,apoiador,admin)').eq('pagina', PAGE).eq('lang', L).order('criado_em', {ascending:false}).limit(300).then(function(r){
        posts = r.data || [];
        var ids = posts.map(function(p){ return p.id; });
        if(!ids.length){ votes = {}; render(); return; }
        votosDe(ids).then(function(v){
          votes = {}; mine = {};
          (v.data || []).forEach(function(x){ var o = votes[x.post] = votes[x.post] || {up:0, down:0}; if(x.valor > 0) o.up += x.valor; else o.down -= x.valor; if(me && x.usuario === me.id) mine[x.post] = x.valor; });
          render();
        });
      });
    }
    function item(p, isReply){
      var pr = p.profiles || {id:p.autor, apelido:'?'}, v = votes[p.id] || {up:0, down:0}, lv = level(poder(pr)), own = me && p.autor === me.id, th = p.tipo === 'teoria' && !isReply;
      var body = (th && p.titulo ? '<h4>' + esc(p.titulo) + '</h4>' : '') + '<p class="ctext">' + txt(p.texto) + '</p>';
      if(p.spoiler) body = '<div class="cspoil"><button type="button" class="cspbtn">' + TX.showsp + '</button><div hidden>' + body + '</div></div>';
      var acts = th ?
        '<span class="cvote" role="group" aria-label="' + esc(TX.th) + '"><button type="button" data-vote="1" aria-pressed="' + (mine[p.id] === 1) + '">' + TX.sense + '</button><button type="button" data-vote="-1" aria-pressed="' + (mine[p.id] === -1) + '">' + TX.far + '</button><span>' + (v.up + v.down ? Math.round(v.up / (v.up + v.down) * 100) + '% ' + TX.sense.toLowerCase() + ' · ' : '') + (v.up + v.down) + ' ' + TX.votes + '</span></span>' :
        '<button type="button" data-like aria-pressed="' + (mine[p.id] === 1) + '">▲ ' + (mine[p.id] === 1 ? TX.liked : TX.like) + ' <b>' + v.up + '</b></button>';
      var reps = isReply ? '' : posts.filter(function(x){ return x.resposta_a === p.id; }).sort(function(a, b){ return new Date(a.criado_em) - new Date(b.criado_em); }).map(function(x){ return item(x, true); }).join('');
      return '<article class="cmt" data-id="' + p.id + '"><a href="' + profUrl(pr.id) + '" class="cavlink" aria-label="' + TX.seeprof + ': ' + esc(pr.apelido) + '">' + avatar(pr) + '</a><div>' +
        '<p class="cmeta"><a href="' + profUrl(pr.id) + '"><b>' + esc(pr.apelido) + '</b></a>' + selos(pr) + '<time datetime="' + esc(p.criado_em) + '">' + ago(p.criado_em) + '</time></p>' + body +
        '<p class="cacts">' + acts + (isReply ? '' : '<button type="button" data-reply>' + TX.reply + '</button>') + (myProf && !own ? '<button type="button" data-report data-au="' + esc(p.autor) + '" data-an="' + esc(pr.apelido) + '">' + TX.report + '</button>' : '') + (own ? '<button type="button" data-del>' + TX.del + '</button>' : '') + '</p>' +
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
      var rp = e.target.closest('[data-report]'); if(rp){ denuncia(id, rp.dataset.au, rp.dataset.an, load); return; }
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
  if(pf && /^#(ava|meuavatar)$/.test(location.hash)) location.replace(ROOT + CFG.avatar);
  if(pf){
    function showProfile(){
      var uid = new URLSearchParams(location.search).get('u') || (me && me.id);
      if(!uid){ pf.innerHTML = '<div class="cmlogin"><p>' + TX.loginprof + '</p><button type="button" class="cta" data-login>' + TX.signin + '</button>' + (/[?&]error=/.test(location.search) ? '<p class="cmsg err" role="alert">' + (PT ? 'Não deu para entrar por essa rede agora. Tente de novo ou use o seu e-mail.' : 'We could not sign you in that way right now. Try again or use your email.') + '</p>' : '') + '</div>'; return; }
      (me && me.id !== uid && !BLQ.ok ? leBloq() : Promise.resolve()).then(function(){ return Promise.all([me && me.id === uid ? meuPerfil() : sb.from('profiles').select(COLS).eq('id', uid).maybeSingle(), sb.rpc('resumo_perfil', {u: uid}), sb.from('posts').select('id,tipo,titulo,texto,pagina,criado_em,resposta_a').eq('autor', uid).order('criado_em', {ascending:false}).limit(8), Promise.resolve(sb.rpc('passe_de', {u: uid})).catch(function(){ return {}; }), new Promise(function(ok){ (function t(n){ if(window.PDHArena) window.PDHArena.traz('passe').then(ok, ok); else if(n) setTimeout(t, 50, n - 1); else ok(); })(80); })]); }).then(function(R){
        var p = R[0].data; if(!p){ pf.innerHTML = '<p>' + TX.notfound + '</p>'; return; }
        var st = (R[1].data && R[1].data[0]) || {}, rec = R[2].data || [], lv = level(poder(p)), own = me && me.id === uid;
        var prog = lv.next ? Math.round((p.pontos - lv.min) / (lv.next - lv.min) * 100) : 100;
        var fav = avById(p.favorito);
        var bd = [[1, PT ? 'Primeiro comentário' : 'First comment', st.comentarios >= 1], [2, PT ? 'Primeira teoria' : 'First theory', st.teorias >= 1], [3, PT ? '10 de 10 no teste' : '10 out of 10 on the quiz', st.melhor_quiz === 10], [4, PT ? 'Nível Super Saiyajin' : 'Super Saiyan level', poder(p) >= 2000], [5, PT ? '25 comentários' : '25 comments', st.comentarios >= 25], [6, PT ? '100 curtidas recebidas' : '100 likes received', st.curtidas >= 100], [7, PT ? 'Instinto Superior' : 'Ultra Instinct', poder(p) >= 25000]];
        var PZ = window.PDHPasse, PD = PZ && R[3] && R[3].data, SR = PD && PD.series ? PD.series.filter(function(x){ return x.n > 0 && PZ.nome(x.k); }).sort(function(a, b){ return b.n - a.n; }) : [], EST = SR.reduce(function(a, x){ return a + x.n; }, 0), ptit = PZ && p.passe ? PZ.titulo(p.passe) : ''; if(PD && PD.series){ bd = []; if(window.PDHAV && PDHAV.passe) PDHAV.passe(); }
        var pos = TOP[p.id], li = lvIndex(poder(p)), A = window.PDHAV;
        var role = papel(p);
        var roleTxt = {adm: PT ? 'Administrador do PRO Dragon Hub' : 'PRO Dragon Hub administrator', apo: PT ? 'Assinante do canal' : 'Channel member', t1: PT ? 'Campeão do ranking geral' : 'All-time ranking champion', t2: PT ? 'Vice-campeão do ranking geral' : 'Runner-up in the all-time ranking', t3: PT ? 'Terceiro lugar no ranking geral' : 'Third place in the all-time ranking', fan: PT ? 'Guerreiro da comunidade' : 'Community fighter'}[role];
        var card = '', au = aura(p), S = STOPS[li], nx = li < 5 ? STOPS[li + 1] : null, nn = LEVELS[li + 1], AR = window.PDHArena || {};
        role = papelC(p);
        if(A && A.svg){
          var ac = cfgDe(p), al = TX2.abAlt.replace('{n}', p.apelido);
          card = '<div class="mcard mc-' + role + '"><div class="mwin">' + A.svg(ac, {bust: true, big: true, label: al}) + '</div><span class="mfr" aria-hidden="true"></span>' +
            '<p class="mname" style="--n:' + Math.max(6, p.apelido.length) + '" aria-hidden="true">' + esc(p.apelido) + '</p>' +
            '<div class="mpan" aria-hidden="true"><span class="mlv">' + lvIcon(li) + '<b>' + esc(lv.name) + '</b></span><span class="mpt">' + (p.admin ? INF : num(p.pontos) + ' ' + TX.points) + '</span><span class="mbar"><i style="width:' + prog + '%"></i></span></div></div>';
        }
        var stats = [[PT ? 'Posição' : 'Rank', pos ? (PT ? pos + '<small>º</small>' : '#' + pos) : '–'], [PT ? 'Maior sequência' : 'Best streak', num(p.ofensiva_max)], [TX.stats[0], num(st.comentarios)], [TX.stats[1], num(st.teorias)], [TX.stats[2], num(st.curtidas)], [TX.stats[3], st.melhor_quiz == null ? '–' : st.melhor_quiz + '/10']];
        var tabs = own ? [['vis', PT ? 'Visão geral' : 'Overview'], PD && PD.series ? ['passe', PT ? 'Passe' : 'Pass'] : null, ['mis', PT ? 'Missões' : 'Missions'], ['amigos', PT ? 'Amigos' : 'Friends'], ['cfg', PT ? 'Configurações' : 'Settings']].filter(Boolean) : null;
        // vitrine: a pessoa escolhe até 6 coisas entre tudo o que já conquistou. Só aparece o que ela tem de verdade
        var PEC = A && A.REQ ? Object.keys(A.REQ).filter(function(k){ return A.REQ[k] === 'c' || A.REQ[k] === 'e' || A.REQ[k] === 'd' || A.REQ[k] === 'p'; }).filter(function(k){ return p.admin || (p.itens || []).indexOf(k) >= 0; }) : [], favA = fav && fav.g && AR.foto ? fav : null, eqp = p.equipe && AR.eq ? AR.eq(p.equipe) : null, VT = [];
        function vit(k, ic, n, s, g){ VT.push({k: k, i: ic, n: n, s: s, g: g}); }
        var tit = titulo(p); if(tit) vit('cargo', emb(tit.k), tit.n, tit.s, 0); else if(role !== 'fan') vit('cargo', '<i class="emb e-' + role + '"></i>', {adm: 'Admin', apo: PT ? 'Assinante' : 'Member', t1: 'Top 1', t2: 'Top 2', t3: 'Top 3'}[role], {adm: PT ? 'Equipe do site' : 'Site team', apo: PT ? 'Membro do canal' : 'Channel member'}[role] || (PT ? 'Ranking geral' : 'All-time ranking'), 0);
        vit('nv', lvIcon(li), lv.name, PT ? 'Nível de poder' : 'Power level', 0);
        if(p.ofensiva_max >= 2) vit('of', '<svg viewBox="0 0 48 48"><path d="M25 3c3 8-2 11 3 16 2-2 3-4 3-7 7 6 11 13 9 21-2 8-8 12-16 12S10 41 8 33c-2-9 5-14 8-19 1 4 2 6 4 7 0-7 1-13 5-18Z" fill="#ff7a1a" stroke="#030717" stroke-width="2.500"/><path d="M24 24c4 5 7 8 6 13-1 3-3 5-6 5s-6-2-6-6 3-6 6-12Z" fill="#ffd23f"/></svg>', num(p.ofensiva_max) + (PT ? ' dias seguidos' : '-day streak'), PT ? 'Maior sequência' : 'Best streak', 0);
        bd.forEach(function(x, i){ if(x[2]) vit('b' + (i + 1), esfera(i + 1), x[1], PT ? 'Conquista' : 'Achievement', 0); });
        SR.forEach(function(x){ vit('cq:' + x.k, PZ.medalha(x.k, x.n), PZ.nome(x.k), (PT ? 'Nível ' : 'Level ') + x.n, 0); });
        if(st.curtidas >= 10) vit('curt', '<svg viewBox="0 0 48 48"><path d="M24 6 42 27H31v15H17V27H6Z" fill="#ffb81c" stroke="#030717" stroke-width="2.500" stroke-linejoin="round"/></svg>', num(st.curtidas) + (PT ? ' curtidas' : ' likes'), PT ? 'Recebidas da galera' : 'From the community', 0);
        PEC.forEach(function(k){ vit('p:' + k, AR.peca ? AR.peca(k) : '', AR.nome ? AR.nome(k) : '', PT ? 'Peça rara' : 'Rare item', 1); });
        if(eqp) vit('eq', emb3('e-' + p.equipe), eqp.n, PT ? 'Equipe' : 'Team', 2);
        if(favA) vit('fav', AR.foto(favA), favA.n, PT ? 'Personagem favorito' : 'Favorite character', 2);
        function vitrine(){ var q = (p.vitrine || []).map(function(k){ return VT.filter(function(x){ return x.k === k; })[0]; }).filter(Boolean); return q.length ? q : ['cargo', 'nv', 'eq', 'fav'].concat(SR.map(function(x){ return 'cq:' + x.k; }), ['of', 'curt', 'b7', 'b4', 'b6', 'b5', 'b3', 'b2', 'b1']).map(function(k){ return VT.filter(function(x){ return x.k === k; })[0]; }).concat(VT.filter(function(x){ return x.g === 1; })).filter(Boolean).slice(0, 6); }
        function vitHtml(){ var q = vitrine(), v = own ? Math.max(0, Math.min(6, Math.ceil(q.length / 3) * 3) - q.length) : 0; return q.map(function(x){ return '<li' + (x.k === 'fav' ? ' class="ft"' : '') + '><span class="vt-i" aria-hidden="true">' + x.i + '</span><b>' + esc(x.n) + '</b><small>' + esc(x.s) + '</small></li>'; }).join('') + new Array(v + 1).join('<li class="vago"><span class="vt-i" aria-hidden="true"></span><small>' + (PT ? 'Espaço livre' : 'Free spot') + '</small></li>'); }
        var botoes = (own ? '' : '<button type="button" class="cta ghost" data-amizade hidden></button><a class="cta" href="' + ROOT + (window.PDH || {}).arena + '#duelo=' + esc(p.id) + '">' + (PT ? 'Desafiar para um duelo' : 'Challenge to a duel') + '</a>') + '<button type="button" class="cta ghost" data-share>' + (PT ? 'Compartilhar perfil' : 'Share profile') + '</button>', segur = own || me && !BLQ.ok ? '' : '<p class="pseg"><button type="button" data-dpes>' + (PT ? 'Denunciar' : 'Report') + '</button>' + (p.admin ? '' : '<button type="button" data-bpes>' + (PT ? 'Bloquear' : 'Block') + '</button>') + '</p>';
        if(!own && temBloq(p.id)){ pf.innerHTML = '<section class="cmedit bq-t"><h2>' + (PT ? 'Você bloqueou ' : 'You blocked ') + esc(p.apelido) + '</h2><p>' + (PT ? 'O perfil e as publicações dessa pessoa ficam escondidos só para você.' : 'This profile and its posts are hidden from you only.') + '</p><button type="button" class="cta" data-desb>' + (PT ? 'Desbloquear' : 'Unblock') + '</button><p class="pseg"><button type="button" data-dpes>' + (PT ? 'Denunciar' : 'Report') + '</button></p></section>'; pf.querySelector('[data-desb]').addEventListener('click', function(){ this.disabled = true; bloqueia(p.id, false).then(function(){ diz(PT ? p.apelido + ' foi desbloqueado.' : p.apelido + ' is unblocked.'); showProfile(); }, function(){}); }); pf.querySelector('[data-dpes]').addEventListener('click', function(){ denunciaPessoa(p.id, p.apelido); }); return; }
        var fk = /^f(\d+)$/.exec(cfgDe(p).fundo || ''), fi = fk ? +fk[1] : -1;
        pf.innerHTML = '<section class="cena n' + au + (fk ? ' cf' : '') + '" style="--cor:' + STOPS[au].cor + (nx ? ';--prox:' + nx.cor : '') + '">' + (fk ? '<div class="pfu" aria-hidden="true" style="--fp:' + (fi % 4 * 100 / 3).toFixed(2) + '% ' + Math.floor(fi / 4) * 50 + '%"><i></i><i></i></div>' : '') + '<div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div>' +
          '<div class="luta" role="img" aria-label="' + esc(TX2.abAlt.replace('{n}', p.apelido)) + '"><span class="aura"></span><img class="chao" src="' + ROOT + 'assets/av/arena' + au + '.webp" alt="" width="1120" height="444"><span class="pfig" data-u="' + esc(p.id) + '" aria-hidden="true">' + inteiro(p) + '</span></div>' +
          '<div class="ficha"><h2 style="--n:' + p.apelido.length + '">' + esc(p.apelido) + '</h2>' + (ptit ? '<p class="ptit">' + esc(ptit) + '</p>' : '') + selos(p, true) + rsPub(p) + (tit && tit.l ? '<p class="tcan">' + tit.l.map(function(x){ return '<a href="' + x[1] + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7Z" fill="currentColor"/></svg>' + x[0] + '</a>'; }).join('') + '</p>' : tit ? '<p class="tcan so">' + tit.s + '</p>' : '') + (p.bio ? '<p class="cbio">' + esc(p.bio) + '</p>' : '') + (p.visitas ? '<p class="pvis"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.200" fill="currentColor"/></svg>' + num(p.visitas) + (p.visitas === 1 ? (PT ? ' visita ao perfil' : ' profile visit') : (PT ? ' visitas ao perfil' : ' profile visits')) + '</p>' : '') +
          '<div class="ki"><p class="ki-n"><b' + (p.admin ? ' class="inf" aria-label="' + INF + '">∞' : ' data-conta="' + (p.pontos || 0) + '">' + num(p.pontos)) + '</b><span>' + (PT ? 'de poder' : 'power level') + '</span></p><div class="feixe" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + prog + '" aria-label="' + TX.level + '"><span style="--w:' + Math.max(4, prog) + '%"></span></div><p class="ki-f">' + (nn ? (PT ? 'Faltam <b>' + num(lv.next - p.pontos) + ' pontos</b> para virar ' : '<b>' + num(lv.next - p.pontos) + ' points</b> to become ') + esc(PT ? nn[1] : nn[2]) : p.admin ? MAXA : TX.max) + '</p></div>' +
          '<p class="crow">' + (own ? '<a class="cta" href="' + ROOT + CFG.avatar + '">' + TX2.abEditMine + '</a>' : '') + botoes + '</p>' + segur + '</div>' +
          (nx && A ? '<div class="forma" aria-hidden="true"><span>' + A.svg(Object.assign({v: 6}, nx.a), {mini: true}) + '</span><b>' + esc(PT ? nn[1] : nn[2]) + '</b><small>' + (PT ? 'Próxima forma' : 'Next form') + '</small></div>' : '') +
          '<dl class="pstats">' + stats.map(function(x){ return '<div><dt>' + esc(x[0]) + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>' +
          '</section>' + (own && !p.admin ? '<section data-a-inicio hidden></section>' : '') + (myProf && myProf.admin && !own ? '<section class="admbox"><h3>' + emb('adm') + (PT ? 'Painel do administrador' : 'Admin panel') + '</h3><p>' + (p.apoiador ? (PT ? 'Esta pessoa está marcada como assinante do canal: moldura, cartão, emblema e itens de assinante liberados.' : 'This person is marked as a channel member: frame, card, emblem and member items are unlocked.') : (PT ? 'Confirmou que esta pessoa é membro do canal no YouTube? Marque aqui para liberar a moldura, o cartão, o emblema e os itens de assinante.' : 'Confirmed this person is a YouTube channel member? Mark them here to unlock the member frame, card, emblem and items.')) + '</p><p class="crow"><button type="button" class="cta' + (p.apoiador ? ' ghost' : '') + '" data-membro>' + (p.apoiador ? (PT ? 'Tirar de assinante' : 'Remove membership') : (PT ? 'Marcar como assinante' : 'Mark as member')) + '</button></p><p class="cmsg" role="status"></p></section>' : '') +
          (tabs ? '<div class="ctabs ptabs" role="tablist">' + tabs.map(function(t, i){ return '<button type="button" role="tab" id="pt-' + t[0] + '" aria-controls="pp-' + t[0] + '" aria-selected="' + (i === 0) + '"' + (i ? ' tabindex="-1"' : '') + ' data-ptab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' : '') +
          '<div class="ppanel" id="pp-vis" role="tabpanel" aria-labelledby="pt-vis">' +
          (own && !p.admin ? '<section class="psec"><div class="sectiontitle"><h2>' + (PT ? 'O seu dia' : 'Your day') + '</h2><span class="rule" aria-hidden="true"></span></div><div data-a-capsula><div class="panel caps"><div class="caso"></div></div></div></section>' : '') +
          (card ? '<section class="psec"><div class="sectiontitle"><h2>' + (PT ? 'Vitrine' : 'Showcase') + '</h2><span class="rule" aria-hidden="true"></span>' + (own ? '<button type="button" class="vt-b" data-vit>' + (PT ? 'Escolher o que mostrar' : 'Choose what to show') + '</button>' : '') + '</div><div class="vitr panel"><div class="es-c">' + card + '<button type="button" class="cta ghost" data-cartao>' + (PT ? 'Baixar cartão' : 'Download card') + '</button></div><ul class="vt">' + vitHtml() + '</ul></div></section>' : '') +
          (PD && PD.series ? '<section class="psec"><div class="sectiontitle"><h2>' + TX.badges + '</h2><span class="rule" aria-hidden="true"></span>' + (own ? '<button type="button" class="vt-b" data-ptab="passe">' + (PT ? 'Abrir o meu passe' : 'Open my pass') + '</button>' : '<span class="pq">' + num(EST) + (PT ? (EST === 1 ? ' nível' : ' níveis') : (EST === 1 ? ' level' : ' levels')) + '</span>') + '</div><div class="panel" data-cqv></div></section>' : '<section class="psec"><div class="sectiontitle"><h2>' + TX.badges + '</h2><span class="rule" aria-hidden="true"></span><span class="pq">' + bd.filter(function(b){ return b[2]; }).length + (PT ? ' de 7' : ' of 7') + '</span></div><ul class="conq panel">' + bd.map(function(b, i){ return '<li class="' + (b[2] ? 'got' : '') + '"><span aria-hidden="true">' + esfera(i + 1) + '</span><b>' + esc(b[1]) + '</b>' + (b[2] ? '' : '<span class="vh">' + (PT ? 'ainda não' : 'not yet') + '</span>') + '</li>'; }).join('') + '</ul></section>') +
          '<section class="psec"><div class="sectiontitle"><h2>' + TX.recentp + '</h2><span class="rule" aria-hidden="true"></span></div>' + (rec.length ? '<ul class="partic panel">' + rec.map(function(x){ var forum = x.pagina.indexOf('comunidade/') === 0, href = forum ? ROOT + CFG.community + '#' + (x.pagina.indexOf('comunidade/video/') === 0 ? 'v=' + x.pagina.split('/').pop() : 'p=' + (x.tipo === 'topico' ? x.id : x.resposta_a || x.id)) : ROOT + x.pagina + '.html'; return '<li><span class="tag' + (x.tipo === 'topico' ? '' : x.tipo === 'teoria' ? ' t-teoria' : ' t-serie') + '">' + (x.tipo === 'topico' ? (PT ? 'Post' : 'Post') : x.tipo === 'teoria' ? TX.th : (PT ? 'Comentário' : 'Comment')) + '</span><a href="' + esc(href) + '">' + (x.titulo ? '<b>' + esc(x.titulo) + '</b> ' : '') + esc(x.texto.slice(0, 140)) + (x.texto.length > 140 ? '…' : '') + '</a><time>' + ago(x.criado_em) + '</time></li>'; }).join('') + '</ul>' : '<p class="count">' + TX.nonep + '</p>') + '</section>' +
          '<section class="cmmission" data-lmap></section></div>' +
          (own ? '<div class="ppanel" id="pp-passe" role="tabpanel" aria-labelledby="pt-passe" hidden><p class="count">' + (PT ? 'Carregando...' : 'Loading...') + '</p></div><div class="ppanel" id="pp-mis" role="tabpanel" aria-labelledby="pt-mis" hidden><section class="cmmission" data-mission></section><section class="cmmission" data-a-convite hidden></section><section class="cmmission ytcard" data-ytcard></section></div><div class="ppanel" id="pp-amigos" role="tabpanel" aria-labelledby="pt-amigos" hidden><div data-a-amigos><p class="count">' + (PT ? 'Carregando...' : 'Loading...') + '</p></div></div><div class="ppanel" id="pp-cfg" role="tabpanel" aria-labelledby="pt-cfg" hidden>' + editForm(p) + '</div>' : '');
        conta(pf.querySelector('[data-conta]'));
        if(!own && myProf){ var kv = 'pdh-vis-' + p.id + '-' + new Date().toISOString().slice(0, 10); try{ if(!sessionStorage.getItem(kv)){ sessionStorage.setItem(kv, 1); sb.rpc('visitar_perfil', {u: p.id}).then(function(){}, function(){}); } }catch(_){} }
        var am0 = pf.querySelector('[data-amizade]'); if(am0 && myProf && AR.traz) AR.traz('social').then(function(){ window.PDHSocial.botao(am0, p.id, p.apelido); }, function(){});
        var vb0 = pf.querySelector('[data-vit]');
        if(vb0) vb0.addEventListener('click', function(){
          var sel = vitrine().map(function(x){ return x.k; }), G = [PT ? 'Conquistas' : 'Achievements', PT ? 'Peças raras' : 'Rare items', PT ? 'Equipe e personagem' : 'Team and character'], d = document.body.appendChild(document.createElement('dialog')); d.className = 'denj vitj'; d.setAttribute('aria-labelledby', 'vitj-t');
          d.innerHTML = '<form method="dialog"><h2 id="vitj-t">' + (PT ? 'O que aparece na sua vitrine' : 'What goes in your showcase') + '</h2><p>' + (PT ? 'Escolha até 6. A ordem é a que você marcar.' : 'Pick up to 6. They show in the order you pick them.') + ' <b data-q role="status"></b></p><div class="vitj-r">' + G.map(function(g, i){ var l = VT.filter(function(x){ return x.g === i; }); return l.length ? '<fieldset><legend>' + g + '</legend><div class="vitj-g">' + l.map(function(x){ return '<label><input type="checkbox" value="' + esc(x.k) + '"' + (sel.indexOf(x.k) >= 0 ? ' checked' : '') + '><span class="vt-i" aria-hidden="true">' + x.i + '</span><b>' + esc(x.n) + '</b><em aria-hidden="true"></em></label>'; }).join('') + '</div></fieldset>' : ''; }).join('') + '</div><p class="cmsg" role="status"></p><div class="crow"><button type="button" class="cta ghost" data-nao>' + (PT ? 'Cancelar' : 'Cancel') + '</button><button type="submit" class="cta">' + (PT ? 'Salvar vitrine' : 'Save showcase') + '</button></div></form>';
          function pinta(){ d.querySelector('[data-q]').textContent = sel.length + (PT ? ' de 6' : ' of 6'); d.querySelectorAll('.vitj-g input').forEach(function(i){ var n = sel.indexOf(i.value); i.checked = n >= 0; i.disabled = n < 0 && sel.length >= 6; i.parentNode.querySelector('em').textContent = n >= 0 ? n + 1 : ''; }); }
          function fim(){ d.close(); d.remove(); vb0.focus(); } d.querySelector('[data-nao]').addEventListener('click', fim); d.addEventListener('cancel', function(){ setTimeout(function(){ d.remove(); }); }); d.addEventListener('click', function(e){ if(e.target === d) fim(); });
          d.addEventListener('change', function(e){ var k = e.target.value, n = sel.indexOf(k); if(n >= 0) sel.splice(n, 1); else if(sel.length < 6) sel.push(k); pinta(); });
          d.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); sb.from('profiles').update({vitrine: sel}).eq('id', p.id).then(function(r){ if(r.error){ status(d.querySelector('.cmsg'), TX.error, 'err'); return; } p.vitrine = sel.slice(); pf.querySelector('.vt').innerHTML = vitHtml(); fim(); diz(PT ? 'Vitrine salva' : 'Showcase saved'); }); });
          pinta(); d.showModal();
        });
        var cqe = pf.querySelector('[data-cqv]'); if(cqe) PZ.mural(cqe, PD, own);
        function ptab(k){
          if(k === 'passe' && !(PD && PD.series)) k = 'vis';
          var pze = k === 'passe' && document.getElementById('pp-passe'); if(pze && !pze.dataset.on && PZ){ pze.dataset.on = 1; PZ.abre(pze); }
          pf.querySelectorAll('[role=tab][data-ptab]').forEach(function(t){ var on = t.dataset.ptab === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
          pf.querySelectorAll('.ppanel').forEach(function(x){ x.hidden = x.id !== 'pp-' + k; });
          if(history.replaceState) history.replaceState(null, '', k === 'vis' ? location.pathname + location.search : '#' + k);
        }
        pf.querySelectorAll('[data-ptab]').forEach(function(t){ t.addEventListener('click', function(){ ptab(t.dataset.ptab); if(!t.matches('[role=tab]')) pf.querySelector('.ptabs').scrollIntoView({behavior: 'smooth', block: 'start'}); }); });
        var tl = pf.querySelectorAll('.ptabs [role=tab]');
        tl.forEach(function(t, i){ t.addEventListener('keydown', function(e){ var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if(!d) return; e.preventDefault(); var n = tl[(i + d + tl.length) % tl.length]; n.focus(); n.click(); }); });
        var ct = pf.querySelector('[data-corpo]');
        if(ct) ct.addEventListener('click', function(){ var on = ct.getAttribute('aria-pressed') !== 'true'; ct.setAttribute('aria-pressed', on); pf.querySelector('.mcard').hidden = on; pf.querySelector('.mfull').hidden = !on; ct.textContent = on ? (PT ? 'Ver cartão' : 'See card') : (PT ? 'Ver corpo inteiro' : 'See full body'); });
        var mb1 = pf.querySelector('[data-membro]');
        if(mb1) mb1.addEventListener('click', function(){
          mb1.disabled = true;
          sb.rpc('admin_membro', {u: p.id, valor: !p.apoiador}).then(function(r){ if(r.error){ mb1.disabled = false; status(pf.querySelector('.admbox .cmsg'), TX.error, 'err'); return; } showProfile(); });
        });
        var bc = pf.querySelector('[data-cartao]'); if(bc) bc.addEventListener('click', function(){ if(window.PDHArena) window.PDHArena.cartao(p, cfgDe(p), role, lv.name, bc); });
        var dps = pf.querySelector('[data-dpes]'), bps = pf.querySelector('[data-bpes]'); if(dps) dps.addEventListener('click', function(){ denunciaPessoa(p.id, p.apelido, showProfile); }); if(bps) bps.addEventListener('click', function(){ perguntaBloq(p.id, p.apelido, showProfile); });
        var sh = pf.querySelector('[data-share]');
        if(sh) sh.addEventListener('click', function(){ var u = location.origin + location.pathname + '?u=' + encodeURIComponent(p.id); if(navigator.share) navigator.share({title: p.apelido + ' · PRO Dragon Hub', url: u}).catch(function(){}); else { try{ navigator.clipboard.writeText(u); }catch(_){} sh.textContent = PT ? 'Link copiado!' : 'Link copied!'; } });
        if(own && /^#(mis|cfg|amigos|passe)$/.test(location.hash)) ptab(location.hash.slice(1));
        if(own) (window.onhashchange = function(){ if(!/^#(bloqueados|apagar)$/.test(location.hash) || !pf.querySelector('.ptabs')) return; ptab('cfg'); setTimeout(function(){ var z = document.getElementById(location.hash.slice(1)); if(z) z.scrollIntoView({block: 'center'}); }, 350); })();
        levelMap(pf.querySelector('[data-lmap]'), p.pontos || 0, p); if(own){ bindEdit(p); mission(); pf.querySelectorAll('[data-ytcard]').forEach(channelCard); }
        if(own && AR.desenha) AR.desenha();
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
    function falta(p){ return p.admin || !p.apelido_em ? 0 : Math.max(0, Math.ceil((new Date(p.apelido_em).getTime() + 864e5 - Date.now()) / 6e4)); }
    function editForm(p){
      var A = window.AVATARES || [];
      return '<section class="cmedit"><h3 class="cmsub">' + TX.edit + '</h3><form novalidate>' +
        '<label for="pe-n">' + TX.nick + '</label><input id="pe-n" maxlength="24" value="' + esc(p.apelido) + '" aria-describedby="pe-nh"' + (falta(p) ? ' readonly' : '') + '><p class="count" id="pe-nh">' + (falta(p) ? (PT ? 'Você trocou o apelido há pouco. Por segurança, a próxima troca libera em ' : 'You changed your nickname recently. For safety, the next change opens in ') + espera(falta(p)) + '.' : TX.nickhint + (PT ? ' Dá para trocar uma vez a cada 24 horas.' : ' You can change it once every 24 hours.')) + '</p>' +
        
        
        '<label for="pe-b">' + TX.bio + '</label><textarea id="pe-b" rows="3" maxlength="280">' + esc(p.bio || '') + '</textarea>' +
        '<label for="pe-f">' + TX.fav + '</label><select id="pe-f"><option value=""></option>' + A.map(function(a){ return '<option value="' + esc(a.k) + '"' + (p.favorito === a.k ? ' selected' : '') + '>' + esc(a.n) + '</option>'; }).join('') + '</select>' +
        '<label for="pe-l">' + TX.lang + '</label><select id="pe-l"><option value="pt"' + (p.lang === 'pt' ? ' selected' : '') + '>Português</option><option value="en"' + (p.lang === 'en' ? ' selected' : '') + '>English</option></select>' +
        '<div class="crow"><button type="submit" class="cta">' + TX.save + '</button><button type="button" class="cta ghost" data-out>' + TX.signout + '</button></div><p class="cmsg" role="status"></p></form></section>' +
        '<section class="cmedit cmpw"><h3 class="cmsub">' + TX.pwset + '</h3><p class="count">' + TX.pwhint + '</p><form novalidate><label for="pw-1">' + TX.pwnew + '</label><input id="pw-1" type="password" autocomplete="new-password" minlength="8"><label for="pw-2">' + TX.pwconf + '</label><input id="pw-2" type="password" autocomplete="new-password" minlength="8"><div class="crow"><button type="submit" class="cta">' + TX.pwsave + '</button></div><p class="cmsg" role="status"></p></form></section>' +
        (window.SUPABASE_GOOGLE || window.SUPABASE_DISCORD ? '<section class="cmedit cmredes" id="redes"><h3 class="cmsub">' + (PT ? 'Vincular contas' : 'Linked accounts') + '</h3><p class="count">' + (PT ? 'Vincule outras contas e entre por qualquer uma delas, com os mesmos pontos, avatar e selos.' : 'Link your accounts here and sign in with any of them, keeping the same points, avatar and badges.') + '</p><ul class="redes"></ul><p class="cmsg" role="status"></p>' + rsForm(p) + '</section>' : '') +
        (!BLQ.ok ? '' : '<section class="cmedit" id="bloqueados"><h3 class="cmsub">' + (PT ? 'Pessoas bloqueadas' : 'Blocked people') + '</h3><p class="count">' + (PT ? 'Quem você bloqueia não vê aviso nenhum e não consegue responder, desafiar nem pedir a sua amizade.' : 'People you block are not notified and cannot reply to you, challenge you or send friend requests.') + '</p><ul class="bq-l"></ul></section>') +
        (p.dono ? '' : '<section class="cmedit apag" id="apagar"><h3 class="cmsub">' + (PT ? 'Apagar minha conta' : 'Delete my account') + '</h3><p>' + (PT ? 'Some tudo na hora: e-mail, guerreiro, pontos, conquistas e o que você publicou, junto com as respostas. Não tem como desfazer.' : 'Everything is gone right away: email, fighter, points, achievements and what you posted, along with the replies. It cannot be undone.') + '</p><button type="button" class="cta ghost" data-apaga>' + (PT ? 'Quero apagar a conta' : 'I want to delete my account') + '</button></section>');
    }
    /* v65: redes que a pessoa mostra no perfil. Guarda só o nome de usuário; o endereço é sempre montado aqui */
    var RS = {
      instagram: ['Instagram', 'https://www.instagram.com/', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="16.800" cy="7.200" r=".7" fill="currentColor"/></svg>'],
      x: ['X', 'https://x.com/', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M4.500 4.500l15 15M19 5L5 19"/></svg>'],
      tiktok: ['TikTok', 'https://www.tiktok.com/@', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.500 4v11.500a3.700 3.700 0 1 1-3.700-3.700M13.500 4c.4 2.900 2.300 4.600 5 4.800"/></svg>'],
      youtube: ['YouTube', 'https://www.youtube.com/@', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2.500" y="5.500" width="19" height="13" rx="4"/><path d="M10.200 9.300v5.400l4.600-2.700z" fill="currentColor"/></svg>'],
      twitch: ['Twitch', 'https://www.twitch.tv/', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 4h15v10l-4 4h-4l-3 3v-3H5z"/><path d="M11 8.500v4M15.500 8.500v4"/></svg>']
    };
    function rsLimpa(v){ v = String(v || '').trim(); if(/^https?:|\.com\/|\.tv\//i.test(v)) v = v.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop(); return v.replace(/^@+/, ''); }
    function rsPub(p){ var r = p.redes || {}, l = Object.keys(RS).filter(function(k){ return /^[A-Za-z0-9._-]{1,40}$/.test(r[k] || ''); }); return l.length ? '<ul class="rpub" aria-label="' + (PT ? 'Redes sociais' : 'Social media') + '">' + l.map(function(k){ return '<li><a href="' + RS[k][1] + encodeURIComponent(r[k]) + '" target="_blank" rel="noopener nofollow ugc" title="' + RS[k][0] + '">' + RS[k][2] + '<span class="vh">' + RS[k][0] + ': </span>' + esc(r[k]) + '</a></li>'; }).join('') + '</ul>' : ''; }
    function rsForm(p){ return p.redes === undefined ? '' : '<h4 class="redes-t">' + (PT ? 'Mostrar no meu perfil' : 'Show on my profile') + '</h4><p class="count">' + (PT ? 'Escreva o seu nome de usuário. Todo mundo que abrir o seu perfil vai ver.' : 'Type your username. Anyone who opens your profile will see it.') + '</p><form class="redes-f" novalidate>' + Object.keys(RS).map(function(k){ return '<label>' + RS[k][2] + '<span class="vh">' + RS[k][0] + '</span><input name="' + k + '" maxlength="120" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="' + RS[k][0] + '" value="' + esc((p.redes || {})[k] || '') + '"></label>'; }).join('') + '<button type="submit" class="cta">' + (PT ? 'Salvar redes' : 'Save') + '</button></form><p class="cmsg" data-rsm role="status"></p>'; }
    function rsLiga(p){
      var f = pf.querySelector('.redes-f'); if(!f) return;
      f.addEventListener('submit', function(e){
        e.preventDefault(); var o = {}, ruim = '', m = pf.querySelector('[data-rsm]'), b = f.querySelector('button');
        Object.keys(RS).forEach(function(k){ var v = rsLimpa(f.elements[k].value); if(!v) return; if(!/^[A-Za-z0-9._-]{1,40}$/.test(v)) ruim = ruim || k; else o[k] = v; });
        if(ruim){ status(m, (PT ? 'Confira o nome de usuário do ' : 'Check your username on ') + RS[ruim][0] + '.', 'err'); f.elements[ruim].focus(); return; }
        b.disabled = true; sb.from('profiles').update({redes: o}).eq('id', me.id).then(function(r){ b.disabled = false; if(r.error){ status(m, TX.error, 'err'); return; } p.redes = o; Object.keys(RS).forEach(function(k){ f.elements[k].value = o[k] || ''; }); var v = pf.querySelector('.rpub'), h = rsPub(p); if(v) v.outerHTML = h; else { var s = pf.querySelector('.ficha .selos'); if(s) s.insertAdjacentHTML('afterend', h); } status(m, PT ? 'Pronto, as redes já aparecem no seu perfil.' : 'Done, they are on your profile now.', 'ok'); });
      });
    }
    /* v62: ligar Google e Discord na mesma conta */
    var REDE = {
      email: ['E-mail', '<svg viewBox="0 0 24 24" fill="none" stroke="#ffb52e" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/></svg>'],
      google: ['Google', '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20H24v8h11.300A12 12 0 1 1 32 15l5.700-5.700A20 20 0 1 0 43.600 20z"/><path fill="#FF3D00" d="M6.300 14.700l6.600 4.800A12 12 0 0 1 32 15l5.700-5.700A20 20 0 0 0 6.300 14.700z"/><path fill="#4CAF50" d="M24 44c5.200 0 9.900-2 13.400-5.200l-6.200-5.200A12 12 0 0 1 12.700 28l-6.500 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.600 20H24v8h11.300a12 12 0 0 1-4.100 5.600l6.200 5.200C37 39.200 44 34 44 24c0-1.300-.1-2.700-.4-4z"/></svg>'],
      discord: ['Discord', '<svg viewBox="0 0 24 24" fill="#7d8bff" aria-hidden="true"><path d="M19.600 5.300A17 17 0 0 0 15.400 4l-.6 1.200a15.600 15.600 0 0 0-5.600 0L8.600 4a17 17 0 0 0-4.200 1.300C1.700 9.300 1 13.200 1.300 17a17 17 0 0 0 5.200 2.600l1.100-1.800-1.700-.8.400-.3a12 12 0 0 0 11.400 0l.4.300-1.700.8 1.100 1.800a17 17 0 0 0 5.200-2.600c.4-4.400-.8-8.300-3.100-11.700zM8.700 14.700c-1 0-1.900-1-1.900-2.100s.8-2.100 1.900-2.100 1.900 1 1.900 2.100-.8 2.100-1.900 2.100zm6.600 0c-1 0-1.900-1-1.900-2.100s.8-2.100 1.900-2.100 1.900 1 1.900 2.100-.8 2.100-1.900 2.100z"/></svg>']
    };
    REDE.facebook = ['Facebook', '<svg viewBox="0 0 24 24" fill="#4c94ff" aria-hidden="true"><path d="M13.700 21v-8h2.700l.4-3.200h-3.100V7.800c0-.9.3-1.600 1.600-1.600H17V3.300A22 22 0 0 0 14.600 3.200c-2.400 0-4 1.500-4 4.100v2.500H7.900V13h2.700v8z"/></svg>']; REDE.apple = ['Apple', '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M16.400 12.600c0-2.200 1.800-3.300 1.900-3.400-1-1.500-2.600-1.700-3.200-1.700-1.400-.1-2.700.8-3.300.8-.7 0-1.700-.8-2.900-.8-1.500 0-2.800.9-3.600 2.200-1.500 2.600-.4 6.500 1.100 8.700.7 1 1.600 2.200 2.700 2.200 1.100 0 1.500-.7 2.800-.7s1.700.7 2.900.7c1.200 0 1.900-1.100 2.600-2.100.8-1.200 1.200-2.400 1.200-2.400s-2.200-.9-2.200-3.500zM14.300 6.100c.6-.7 1-1.700.9-2.700-.9 0-1.900.6-2.500 1.300-.6.600-1.100 1.600-.9 2.600 1 .1 1.900-.5 2.500-1.200z"/></svg>'];
    var REDV = (function(){ var u = new URLSearchParams(location.search), v = u.get('error_code') || u.get('redes') ? {erro: u.get('error_code')} : null; if(v && u.get('redes')) history.replaceState(null, '', location.pathname + location.hash); return v; })();
    // desvincular pede confirmação. A última forma de entrar não sai, senão a pessoa perde o acesso ao perfil
    function solta(id, nome, unica, b, erro, feito){
      var d = document.body.appendChild(document.createElement('dialog')); d.className = 'denj'; d.setAttribute('aria-labelledby', 'slt-t');
      d.innerHTML = '<form method="dialog"><h2 id="slt-t">' + (unica ? (PT ? 'Vincule outra conta antes' : 'Link another account first') : (PT ? 'Desvincular ' : 'Unlink ') + nome + '?') + '</h2><p>' + (unica ? (PT ? 'O ' + nome + ' é a sua única forma de entrar neste perfil. Vincule outra conta aqui e depois volte para desvincular esta. Assim você não perde os seus pontos nem o seu guerreiro.' : nome + ' is your only way into this profile. Link another account here, then come back to unlink this one, so you keep your points and your fighter.') : (PT ? 'Você não vai mais entrar neste perfil com o ' + nome + '. Os seus pontos, avatar e selos continuam aqui.' : 'You will no longer sign in to this profile with ' + nome + '. Your points, avatar and badges stay here.')) + '</p><div class="crow">' + (unica ? '<button type="submit" class="cta">' + (PT ? 'Entendi' : 'Got it') + '</button>' : '<button type="submit" class="cta ghost">' + (PT ? 'Manter' : 'Keep it') + '</button><button type="button" class="cta perigo" data-confirma>' + (PT ? 'Desvincular' : 'Unlink') + '</button>') + '</div></form>';
      d.addEventListener('close', function(){ d.remove(); b.disabled = false; b.focus(); });
      var s = d.querySelector('[data-confirma]'); if(s) s.addEventListener('click', function(){ s.disabled = true; sb.auth.unlinkIdentity(id).then(function(x){ d.close(); if(x.error) erro(); else feito(); }, function(){ d.close(); erro(); }); });
      d.showModal();
    }
    function redes(){
      var s = pf.querySelector('.cmredes'); if(!s || !sb.auth.getUserIdentities) return;
      var ul = s.querySelector('ul'), m = s.querySelector('.cmsg'), falhou = REDV && REDV.erro;
      if(REDV){
        var ab = pf.querySelector('[data-ptab=cfg]'); if(ab) ab.click(); setTimeout(function(){ if(s.isConnected) s.scrollIntoView({block: 'center'}); }, 300);
        if(!falhou) status(m, PT ? 'Pronto, conta vinculada.' : 'Done, account linked.', 'ok');
        setTimeout(function(){ REDV = null; }, 6000);
      }
      if(falhou){
        status(m, falhou === 'identity_already_exists' ? (PT ? 'Essa conta já está ligada a outro perfil do site. Entre nele ou use outra conta.' : 'That account is already linked to another profile here. Sign in to it or use another account.') : (PT ? 'Não deu para conectar agora. Tente de novo.' : 'We could not connect it right now. Try again.'), 'err');
      }
      sb.auth.getUserIdentities().then(function(r){
        var ids = (r.data && r.data.identities) || [], tem = {}; ids.forEach(function(i){ tem[i.provider] = i; });
        var ks = ['email'].concat(window.SUPABASE_GOOGLE ? ['google'] : [], window.SUPABASE_DISCORD ? ['discord'] : [], window.SUPABASE_FACEBOOK ? ['facebook'] : [], window.SUPABASE_APPLE ? ['apple'] : []);
        ul.innerHTML = ks.filter(function(k){ return k !== 'email' || tem.email; }).map(function(k){
          var i = tem[k], d = i && i.identity_data || {}, q = i ? (k === 'discord' ? d.full_name || d.name || d.email : d.email) || '' : '';
          return '<li>' + REDE[k][1] + '<div><b>' + REDE[k][0] + '</b><span>' + (i ? (PT ? 'Vinculado' : 'Linked') + (q ? ': ' + esc(q) : '') : (PT ? 'Não vinculado' : 'Not linked')) + '</span></div>' +
            (k === 'email' ? '' : '<button type="button" class="cta' + (i ? ' ghost' : '') + '" ' + (i ? 'data-solta' : 'data-liga') + '="' + k + '" aria-label="' + (i ? (PT ? 'Desvincular ' : 'Unlink ') : (PT ? 'Vincular ' : 'Link ')) + REDE[k][0] + '">' + (i ? (PT ? 'Desvincular' : 'Unlink') : (PT ? 'Vincular' : 'Link')) + '</button>') + '</li>';
        }).join('');
        ul.onclick = function(e){
          var b = e.target.closest('button'); if(!b) return; b.disabled = true;
          var erro = function(){ b.disabled = false; status(m, PT ? 'Não deu certo agora. Tente de novo.' : 'That did not work. Try again.', 'err'); };
          if(b.dataset.liga) sb.auth.linkIdentity({provider: b.dataset.liga, options: {redirectTo: new URL(ROOT + CFG.profile + '?redes=1', location.href).href}}).then(function(x){ if(x.error) erro(); }, erro);
          else if(tem[b.dataset.solta]) solta(tem[b.dataset.solta], REDE[b.dataset.solta][0], ids.length < 2, b, erro, function(){ status(m, PT ? 'Pronto, conta desvinculada.' : 'Done, account unlinked.', 'ok'); redes(); });
        };
      });
    }
    function listaBloq(){ var u = pf.querySelector('.bq-l'); if(!u) return; leBloq().then(function(){ u.innerHTML = BLQ.g.length ? BLQ.g.map(function(x){ var q = x.quem; return '<li>' + avatar(q, 'sm') + '<b>' + esc(q.apelido) + '</b><button type="button" class="cta ghost" data-ds="' + esc(q.id) + '">' + (PT ? 'Desbloquear' : 'Unblock') + '</button></li>'; }).join('') : '<li class="count">' + (PT ? 'Ninguém bloqueado.' : 'Nobody blocked.') + '</li>'; });
      if(!u.dataset.ok){ u.dataset.ok = 1; u.addEventListener('click', function(e){ var b = e.target.closest('[data-ds]'); if(!b) return; b.disabled = true; bloqueia(b.dataset.ds, false).then(listaBloq, function(){ b.disabled = false; }); }); } }
    function bindEdit(p){
      redes(); rsLiga(p); listaBloq();
      var ap = pf.querySelector('[data-apaga]');
      if(ap) ap.addEventListener('click', function(){
        var d = document.body.appendChild(document.createElement('dialog')); d.className = 'denj'; d.setAttribute('aria-labelledby', 'apj-t');
        d.innerHTML = '<form method="dialog" novalidate><h2 id="apj-t">' + (PT ? 'Apagar a conta de vez?' : 'Delete your account for good?') + '</h2><p>' + (PT ? 'Para confirmar, escreva o seu apelido: ' : 'To confirm, type your nickname: ') + '<b>' + esc(p.apelido) + '</b></p><label class="vh" for="apj-n">' + TX.nick + '</label><input id="apj-n" type="text" autocomplete="off"><p class="cmsg" role="status"></p><div class="crow"><button type="button" class="cta" data-nao>' + (PT ? 'Ficar com a conta' : 'Keep my account') + '</button><button type="submit" class="cta perigo">' + (PT ? 'Apagar tudo' : 'Delete everything') + '</button></div></form>';
        function fim(){ d.close(); d.remove(); } d.querySelector('[data-nao]').addEventListener('click', fim); d.addEventListener('cancel', function(){ setTimeout(function(){ d.remove(); }); });
        d.querySelector('form').addEventListener('submit', function(e){
          e.preventDefault(); var m = d.querySelector('.cmsg'), bt = d.querySelector('[type=submit]'); if(d.querySelector('input').value.trim() !== p.apelido){ status(m, PT ? 'O apelido não confere.' : 'The nickname does not match.', 'err'); return; } bt.disabled = true;
          var arq = sb.storage ? sb.storage.from('posts') : null;
          sb.rpc('entrou_agora').then(function(z){ if(!z.error && z.data === false) throw 'velho'; }).then(function(){ return (arq ? arq.list(p.id, {limit: 1000}).then(function(r){ var l = (r.data || []).map(function(x){ return p.id + '/' + x.name; }); return l.length ? arq.remove(l) : null; }, function(){}) : Promise.resolve()); }).then(function(){ return sb.rpc('apagar_minha_conta'); }).then(function(r){
            if(r.error){ bt.disabled = false; status(m, TX.error, 'err'); return; }
            try{ Object.keys(localStorage).forEach(function(k){ if(/^pdh-(fig|vis|ap|visita|sit|avatar)/.test(k)) localStorage.removeItem(k); }); }catch(_){}
            d.querySelector('form').innerHTML = '<h2>' + (PT ? 'Conta apagada' : 'Account deleted') + '</h2><p>' + (PT ? 'Obrigado por ter lutado com a gente. A porta fica aberta.' : 'Thanks for fighting alongside us. The door stays open.') + '</p>'; setTimeout(function(){ sb.auth.signOut().then(function(){ location.href = ROOT + (PT ? 'pt/index.html' : 'en/index.html'); }, function(){ location.href = ROOT + (PT ? 'pt/index.html' : 'en/index.html'); }); }, 2200);
          }).catch(function(x){ bt.disabled = false; if(x !== 'velho'){ status(m, TX.error, 'err'); return; } status(m, PT ? 'Por segurança, entre de novo na conta e apague em até 15 minutos.' : 'For your safety, sign in again and delete within 15 minutes.', 'err'); bt.textContent = PT ? 'Entrar de novo' : 'Sign in again'; bt.type = 'button'; bt.onclick = function(){ sb.auth.signOut().then(goLogin, goLogin); }; });
        }); d.showModal(); d.querySelector('input').focus();
      });
      var pwf = pf.querySelector('.cmpw form');
      if(pwf) pwf.addEventListener('submit', function(e){
        e.preventDefault();
        var a1 = pwf.querySelector('#pw-1').value, a2 = pwf.querySelector('#pw-2').value, m2 = pwf.querySelector('.cmsg');
        if(a1.length < 8){ status(m2, TX.pwshort, 'err'); return; }
        if(a1 !== a2){ status(m2, TX.pwdiff, 'err'); return; }
        sb.auth.updateUser({password: a1}).then(function(r){ if(r.error){ status(m2, r.error.code === 'reauthentication_needed' || /reauthenticat/i.test(r.error.message) ? (PT ? 'Por segurança, saia da conta, entre de novo e troque a senha em seguida.' : 'For your security, sign out, sign in again and then change your password.') : TX.error + ' (' + r.error.message + ')', 'err'); return; } pwf.reset(); status(m2, TX.pwok, 'ok'); });
      });
      var f = pf.querySelector('.cmedit form'), msg = f.querySelector('.cmsg');
      f.querySelector('[data-out]').addEventListener('click', function(){ sair(); });
      f.addEventListener('submit', function(e){
        e.preventDefault();
        var n = f.querySelector('#pe-n').value.trim(), bio = f.querySelector('#pe-b').value.trim();
        if(n.length < 3){ status(msg, TX.nickhint, 'err'); return; }
        if(BAD.test(n) || BAD.test(bio)){ status(msg, TX.badword, 'err'); return; }
        var upd = {apelido: n};
        sb.from('profiles').update(Object.assign(upd, {bio: bio || null, favorito: f.querySelector('#pe-f').value || null, lang: f.querySelector('#pe-l').value})).eq('id', p.id).then(function(r){
          if(r.error){ status(msg, motivo(r.error), 'err'); return; }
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
    var perto = function(el, f){ if(!el || !('IntersectionObserver' in window)) return f(); var o = new IntersectionObserver(function(l){ if(l.some(function(x){ return x.isIntersecting; })){ o.disconnect(); f(); } }, {rootMargin: '900px 0px'}); o.observe(el); };
    perto(hm.previousElementSibling, function(){ onReady(function(){
      function semana(){
        return sb.rpc('semana_comunidade', {idioma: L}).then(function(r){
          if(r.error || !r.data) return false; var w = r.data, gu = w.guerreiro, v = w.vencedora, cs = w.candidatas || [];
          function onde(x){ return x.tipo === 'topico' ? ROOT + CFG.community + '#p=' + x.post : ROOT + esc(x.pagina) + '.html'; }
          function quem(x){ return '<p class="cmeta">' + avatar(x, 'sm') + '<a href="' + profUrl(x.id) + '"><b>' + esc(x.apelido) + '</b></a>' + selos(x) + '</p>'; }
          var ga = gu ? aura(gu) : 1, vt = function(n){ return num(n) + ' ' + (+n === 1 ? (PT ? 'voto' : 'vote') : TX.votes); };
          var h = '<article class="gsem n' + ga + '" style="--cor:' + STOPS[ga].cor + '"><div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div><div class="gs-t"><h3>' + (PT ? 'Guerreiro da semana' : 'Fighter of the week') + '</h3>' +
            (gu ? '<p class="gs-n"><a href="' + profUrl(gu.id) + '">' + esc(gu.apelido) + '</a></p><p class="selos big">' + selos(gu, true) + '</p><ul><li><b>' + num(gu.ganhos) + '</b> ' + (PT ? 'pontos na semana' : 'points in the week') + '</li>' + (gu.licoes ? '<li><b>' + gu.licoes + '</b> ' + (gu.licoes === 1 ? (PT ? 'lição' : 'lesson') : (PT ? 'lições' : 'lessons')) + '</li>' : '') + (gu.publicacoes ? '<li><b>' + gu.publicacoes + '</b> ' + (gu.publicacoes === 1 ? (PT ? 'publicação' : 'post') : (PT ? 'publicações' : 'posts')) + '</li>' : '') + '</ul><p class="gs-d">' + (gu.parcial ? (PT ? 'Está na frente agora. Fecha no domingo.' : 'In the lead right now. Closes on Sunday.') : (PT ? 'Foi quem mais participou na semana passada. A próxima fecha no domingo.' : 'Took part more than anyone last week. The next one closes on Sunday.')) + '</p>' : '<p class="gs-n">' + (PT ? 'O palco está livre' : 'The stage is open') + '</p><p class="gs-d">' + (PT ? 'Quem mais participar até domingo aparece aqui na capa.' : 'Whoever takes part the most by Sunday shows up here on the home page.') + '</p><p class="crow"><a class="cta" href="' + ROOT + CFG.arena + '">' + (PT ? 'Quero o palco' : 'I want the stage') + '</a></p>') +
            '</div><div class="luta" aria-hidden="true">' + (gu ? '<span class="aura"></span>' : '') + '<img class="chao" src="' + ROOT + 'assets/av/arena' + ga + '.webp" alt="" width="1120" height="444" loading="lazy">' + (gu ? '<span class="pfig">' + inteiro(gu) + '</span>' : '') + '</div></article>';
          h += '<article class="tsem panel"><h3>' + (PT ? 'Teoria da semana' : 'Theory of the week') + '</h3>' +
            (v ? '<div class="ts-v">' + quem(v) + '<h4><a href="' + onde(v) + '">' + esc(v.titulo || v.texto.slice(0, 80)) + '</a></h4><p class="ctext">' + esc(v.texto.slice(0, 180)) + (v.texto.length > 180 ? '…' : '') + '</p><p class="ts-p"><b>' + vt(v.votos) + '</b> ' + (PT ? 'na semana passada' : 'last week') + (v.video ? '<a class="cta" href="' + esc(v.video) + '" target="_blank" rel="noopener">' + (PT ? 'Ver o Rafa comentando' : 'Watch the video about it') + '</a>' : '') + '</p></div>' : '') +
            (cs.length ? '<h4 class="ts-s">' + (PT ? 'Vote na desta semana' : 'Vote for this week\'s') + '</h4><ol class="ts-c">' + cs.map(function(x){ return '<li><div><a href="' + onde(x) + '"><b>' + esc(x.titulo || x.texto.slice(0, 70)) + '</b></a><small>' + esc(x.apelido) + ', ' + vt(x.votos) + '</small></div>' + (me && x.id === me.id ? '<span class="count">' + (PT ? 'É a sua' : 'Yours') + '</span>' : '<button type="button" class="tsb" data-tv="' + x.post + '" aria-pressed="' + (x.meu === 1) + '" aria-label="' + (PT ? 'Votar em ' : 'Vote for ') + esc(x.titulo || x.apelido) + '">▲ ' + (x.meu === 1 ? (PT ? 'Votado' : 'Voted') : (PT ? 'Votar' : 'Vote')) + '</button>') + '</li>'; }).join('') + '</ol>' : '') +
            (v || cs.length ? '' : '<p>' + (PT ? 'Poste a sua teoria na comunidade. A mais votada até domingo fica aqui na capa, e o Rafa pode comentar num vídeo.' : 'Post your theory in the community. The most voted by Sunday stays here on the home page, and it may be featured in a video.') + '</p>') +
            '<p class="crow"><a class="cta ghost" href="' + ROOT + CFG.community + '#teoria">' + (PT ? 'Postar a minha teoria' : 'Post my theory') + '</a></p></article>';
          var gr = hm.querySelector('.cmhgrid'); gr.className = 'cmhgrid sems'; gr.innerHTML = h; hm.hidden = false; return true;
        }, function(){ return false; });
      }
      hm.addEventListener('click', function(e){ var x = e.target.closest('[data-tv]'); if(!x) return; if(!myProf){ goLogin(); return; } x.disabled = true; (x.getAttribute('aria-pressed') === 'true' ? sb.from('votos').delete().eq('post', +x.dataset.tv).eq('usuario', me.id) : sb.from('votos').upsert({post: +x.dataset.tv, usuario: me.id, valor: 1})).then(function(r){ if(r.error) diz(TX.error, true); semana(); }); });
      refreshers.push(function(){ semana(); });
      semana().then(function(deu){ if(deu) return;
      sb.rpc('destaques', {idioma: L}).then(function(r){
        var rows = (r.data || []).map(function(x){ x.id = x.usuario; return x; }), fans = rows.filter(function(x){ return x.tipo === 'fa' && x.pontos > 0; }), th = rows.filter(function(x){ return x.tipo === 'teoria'; })[0];
        if(!fans.length && !th) return;
        var html = '';
        if(fans.length) html += '<div class="cmhcard"><h3>' + TX.fanweek + '</h3><ol class="rklist">' + fans.map(function(x, i){ return '<li><span class="rpos">' + (i + 1) + '</span>' + avatar(x, 'sm') + '<a href="' + profUrl(x.usuario) + '"><b>' + esc(x.apelido) + '</b></a>' + selos(x) + '<span class="rsc">' + num(x.pontos) + ' ' + TX.points + '</span></li>'; }).join('') + '</ol></div>';
        if(th) html += '<div class="cmhcard"><h3>' + TX.toptheory + '</h3><p class="cmeta">' + avatar(th, 'sm') + '<a href="' + profUrl(th.usuario) + '"><b>' + esc(th.apelido) + '</b></a>' + selos(th) + '<span>' + num(th.votos) + ' ' + TX.likes + '</span></p><h4>' + esc(th.titulo || TX.th) + '</h4><p class="ctext">' + esc((th.texto || '').slice(0, 220)) + ((th.texto || '').length > 220 ? '…' : '') + '</p><a class="cta ghost" href="' + ROOT + esc(th.pagina) + '.html">' + TX.readit + '</a></div>';
        hm.querySelector('.cmhgrid').innerHTML = html; hm.hidden = false;
      }); });
    }); });
  }

  // capa: as três conversas mais quentes da comunidade
  var CH = document.querySelector('[data-comh]');
  if(CH) onReady(function(){
    var ur = ROOT + CFG.community, pinta = function(l){
      CH.querySelector('ul').innerHTML = l.map(function(p){ var pr = {id: p.autor, apelido: p.apelido, avatar_cfg: p.avatar_cfg, pontos: p.pontos, apoiador: p.apoiador, admin: p.admin}; return '<li><a href="' + ur + '#p=' + p.id + '">' + avatar(pr, 'sm') + '<span><b>' + esc(p.titulo || String(p.texto || '').slice(0, 80)) + '</b><small>' + esc(p.apelido) + ', ' + ago(p.criado_em) + '</small></span><em>' + num(p.respostas) + '<i>' + (PT ? (p.respostas === 1 ? 'resposta' : 'respostas') : (p.respostas === 1 ? 'reply' : 'replies')) + '</i></em></a></li>'; }).join('') + (l.length < 3 ? '<li class="comh-v"><a href="' + ur + '"><span><b>' + (PT ? 'Comece a próxima conversa' : 'Start the next conversation') + '</b><small>' + (PT ? 'Criar um post vale 20 pontos' : 'A post is worth 20 points') + '</small></span></a></li>' : '');
    }, vai = function(){ if(!sb) return pinta([]); sb.rpc('feed_comunidade', {idioma: L, sala: null, ordem: 'alta', lim: 3}).then(function(r){ pinta((r.data || []).slice(0, 3)); }, function(){ pinta([]); }); };
    if('IntersectionObserver' in window){ var ob = new IntersectionObserver(function(x){ if(x.some(function(y){ return y.isIntersecting; })){ ob.disconnect(); vai(); } }, {rootMargin: '500px'}); ob.observe(CH); } else vai();
  });

  // ao vivo: confere de tempos em tempos (e sempre que a pessoa volta para a aba) quem aparece na página e troca só o que mudou
  var vivoEm = 0, vivoOn = false;
  function vivo(){
    if(!sb || vivoOn || document.hidden) return;
    var ids = {}; document.querySelectorAll('[data-u],[data-su]').forEach(function(el){ ids[el.dataset.u || el.dataset.su] = 1; }); ids = Object.keys(ids).filter(function(x){ return !/[\/.]/.test(x); }).slice(0, 120); if(!ids.length) return;
    vivoOn = true; vivoEm = Date.now();
    Promise.all([sb.rpc('top_geral'), sb.from('profiles').select(COLS).in('id', ids)]).then(function(R){
      if(!R[0].error && R[0].data){ TOP = {}; R[0].data.forEach(function(x){ TOP[x.id] = x.pos; }); }
      var Q = {}; (R[1].data || []).forEach(function(x){ Q[x.id] = x; }); var meu = myProf && Q[myProf.id], novo = function(h){ var t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; };
      document.querySelectorAll('.mold[data-u]').forEach(function(el){
        var x = Q[el.dataset.u], cv = el.querySelector('[data-avcfg]'); if(!x || !cv) return; var n = novo(avatar(x, el.dataset.c)), nc = n.querySelector('[data-avcfg]');
        if(!nc || (nc.dataset.avcfg === cv.dataset.avcfg && n.className === el.className)) return;
        el.replaceWith(n);
      });
      document.querySelectorAll('.pfig[data-u]').forEach(function(el){ var x = Q[el.dataset.u], h = x && inteiro(x); if(h && novo(h).innerHTML !== (el.firstChild || {}).innerHTML) el.innerHTML = h; });
      document.querySelectorAll('.selos[data-su]').forEach(function(el){ var x = Q[el.dataset.su]; if(!x) return; var h = selos(Object.assign({}, x, {total: null}), el.classList.contains('big')), n = novo(h); if(n.textContent !== el.textContent || n.querySelectorAll('.selo,.eqi').length !== el.querySelectorAll('.selo,.eqi').length) el.replaceWith(n); });
      ids.forEach(function(id){ var x = Q[id]; if(x) document.querySelectorAll('a[href$="?u=' + encodeURIComponent(id) + '"]>b').forEach(function(b){ if(b.textContent !== x.apelido) b.textContent = x.apelido; }); });
      if(meu){ var mudou = JSON.stringify(meu.avatar_cfg) !== JSON.stringify(myProf.avatar_cfg) || meu.apoiador !== myProf.apoiador || meu.admin !== myProf.admin; Object.assign(myProf, meu); if(mudou) header(); }
    }).catch(function(){}).then(function(){ vivoOn = false; });
  }
  onReady(function(){ setTimeout(vivo, 2500); }); setInterval(vivo, 45000);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden && Date.now() - vivoEm > 3000) vivo(); });
  window.addEventListener('storage', function(e){ if(e.key === 'pdh-mudei') vivo(); });
  refreshers.push(function(){ setTimeout(vivo, 400); });

  // o número do poder sobe até o valor, como no medidor
  function conta(el){
    if(!el || matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('a11y-motion')) return;
    var fim = +el.dataset.conta, t0 = 0; if(!fim) return; el.textContent = '0';
    function passo(t){ t0 = t0 || t; var x = Math.min(1, (t - t0) / 900); el.textContent = num(Math.round(fim * (1 - Math.pow(1 - x, 4)))); if(x < 1) requestAnimationFrame(passo); }
    requestAnimationFrame(passo);
  }
  // guerreiro de corpo inteiro, sem fundo, para ficar em cima do pódio
  function inteiro(x){ var A = window.PDHAV, k = cfgDe(x), g = {}; for(var q in k) g[q] = k[q]; g.fundo = ''; return A && A.svg ? A.svg(g, {big: true}) : avatar(x, 'big'); }

  // página de ranking
  var rk = document.getElementById('rk-list');
  if(rk){
    var period = 'semana';
    function showRank(){
      var AR = window.PDHArena; if(period === 'amigos'){ if(!AR || !AR.traz){ setTimeout(showRank, 300); return; } AR.traz('social').then(function(){ if(period === 'amigos') window.PDHSocial.ranking(rk); }, function(){}); return; }
      var per0 = period; sb.rpc('ranking', {periodo: period, idioma: L}).then(function(r){
        if(per0 !== period) return; var rows = (r.data || []).filter(function(x){ return x.pontos > 0; });
        if(!rows.length){ rk.innerHTML = '<p class="count">' + TX.rkempty + '</p>'; return; }
        var podium = rows.slice(0, 3), others = rows.slice(3);
        var order = [1, 0, 2];
        var ph = '<h2 class="vh">' + (period === 'geral' ? TX2.podiumg : period === 'mes' ? (PT ? 'Pódio do mês' : 'This month\'s podium') : TX2.podium) + '</h2><ol class="palco n3">' + order.map(function(i){ var x = podium[i], eu = me && x && x.id === me.id;
          if(!x) return '<li class="l' + (i + 1) + ' vaga"><div><span class="pbl"><img src="' + ROOT + 'assets/av/podio' + (i + 1) + '.webp" alt="" width="430" height="' + [539, 440, 369][i] + '"><span class="pfr"><i aria-hidden="true">' + (i + 1) + '</i><b style="--n:10">' + (PT ? 'Vaga aberta' : 'Open spot') + '</b></span></span><span class="vh">' + (i + 1) + (PT ? 'º lugar' : ' place') + '</span></div><p class="selos">' + (PT ? 'Participe e suba aqui' : 'Take part and claim it') + '</p></li>';
          return '<li class="l' + (i + 1) + (eu ? ' me' : '') + '"><a href="' + profUrl(x.id) + '"><span class="pfig" data-u="' + esc(x.id) + '" aria-hidden="true">' + inteiro(x) + '</span><span class="pbl"><img src="' + ROOT + 'assets/av/podio' + (i + 1) + '.webp" alt="" width="430" height="' + [539, 440, 369][i] + '"><span class="pfr"><i aria-hidden="true">' + (i + 1) + '</i><b style="--n:' + Math.max(7, x.apelido.length) + '">' + esc(x.apelido) + '</b><small>' + num(x.pontos) + '<span> ' + TX.points + '</span></small></span></span><span class="vh">' + (i + 1) + (PT ? 'º lugar' : ' place') + '</span></a>' + selos(x) + '</li>'; }).join('') + '</ol>';
        var mi = me ? rows.map(function(x){ return x.id; }).indexOf(me.id) : -1, mbox = document.querySelector('[data-rkme]');
        if(mbox){ mbox.hidden = !myProf; if(myProf) mbox.innerHTML = '<div class="fmehead">' + avatar(myProf, 'big') + '<div><b>' + esc(myProf.apelido) + '</b>' + selos(myProf) + '<p class="rkmepos">' + (mi >= 0 ? (PT ? (mi + 1) + '<small>º</small> lugar ' : 'No. ' + (mi + 1) + ' ') + (period === 'geral' ? (PT ? 'no geral' : 'all time') : period === 'mes' ? (PT ? 'no mês' : 'this month') : (PT ? 'na semana' : 'this week')) : (PT ? 'Ainda fora do ranking ' + (period === 'geral' ? 'geral' : 'da semana') : 'Not ranked yet')) + '</p><p class="count">' + num(mi >= 0 ? rows[mi].pontos : 0) + ' ' + TX.points + '</p></div></div>'; }
        rk.innerHTML = ph + (others.length ? '<ol class="rklist panel" start="4">' + others.map(function(x, i){ return '<li' + (me && x.id === me.id ? ' class="me"' : '') + '><span class="rpos">' + (i + 4) + '</span>' + avatar(x, 'sm') + '<a href="' + profUrl(x.id) + '"><b>' + esc(x.apelido) + '</b>' + (me && x.id === me.id ? ' <small>(' + TX.you + ')</small>' : '') + '</a>' + selos(x) + '<span class="rsc">' + num(x.pontos) + ' ' + TX.points + '</span></li>'; }).join('') + '</ol>' : '');
      });
    }
    document.querySelectorAll('[data-period]').forEach(function(t, i, all){
      t.addEventListener('click', function(){ all.forEach(function(x){ x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; }); period = t.dataset.period; rk.setAttribute('aria-labelledby', t.id); onReady(showRank); });
    });
    onReady(showRank);
    refreshers.push(showRank);
    function rkMap(){ levelMap(document.querySelector('[data-rkmap]'), myProf ? myProf.pontos || 0 : null, myProf); }
    onReady(rkMap); refreshers.push(rkMap);
  }

  // formulário de criar conta: serve para a página Entrar e para a janela da chegada
    function field(id, label, type, ac, extra){ return '<label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + type + '" autocomplete="' + ac + '"' + (extra || '') + '>'; }
    function consent(id){ return '<label class="ldchk"><input type="checkbox" id="' + id + '"> <span>' + TX.consent + ' <a href="' + ROOT + CFG.terms + '" target="_blank">' + TX.terms + '</a> · <a href="' + ROOT + CFG.privacy + '" target="_blank">' + TX.privacy + '</a></span></label>'; }
    function google(){
      var l = [['GOOGLE', 'data-google', 'Google', '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20H24v8h11.300A12 12 0 1 1 32 15l5.700-5.700A20 20 0 1 0 43.600 20z"/><path fill="#FF3D00" d="M6.300 14.700l6.600 4.800A12 12 0 0 1 32 15l5.700-5.700A20 20 0 0 0 6.300 14.700z"/><path fill="#4CAF50" d="M24 44c5.200 0 9.900-2 13.400-5.200l-6.200-5.200A12 12 0 0 1 12.700 28l-6.500 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.600 20H24v8h11.300a12 12 0 0 1-4.100 5.600l6.200 5.200C37 39.200 44 34 44 24c0-1.300-.1-2.700-.4-4z"/></svg>'], ['DISCORD', 'data-discord', 'Discord', '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M19.600 5.300A17 17 0 0 0 15.400 4l-.6 1.200a15.600 15.600 0 0 0-5.600 0L8.600 4a17 17 0 0 0-4.200 1.300C1.700 9.300 1 13.200 1.300 17a17 17 0 0 0 5.200 2.600l1.100-1.800-1.700-.8.400-.3a12 12 0 0 0 11.400 0l.4.300-1.700.8 1.100 1.800a17 17 0 0 0 5.200-2.600c.4-4.400-.8-8.300-3.100-11.700zM8.700 14.700c-1 0-1.900-1-1.900-2.100s.8-2.100 1.900-2.100 1.900 1 1.900 2.100-.8 2.100-1.900 2.100zm6.600 0c-1 0-1.900-1-1.900-2.100s.8-2.100 1.900-2.100 1.900 1 1.900 2.100-.8 2.100-1.900 2.100z"/></svg>'], ['FACEBOOK', 'data-rede="facebook"', 'Facebook', '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M13.700 21v-8h2.700l.4-3.200h-3.100V7.800c0-.9.3-1.600 1.600-1.600H17V3.300A22 22 0 0 0 14.600 3.200c-2.400 0-4 1.500-4 4.100v2.500H7.900V13h2.700v8z"/></svg>'], ['APPLE', 'data-rede="apple"', 'Apple', '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M16.400 12.600c0-2.200 1.800-3.300 1.900-3.400-1-1.500-2.600-1.700-3.200-1.700-1.400-.1-2.700.8-3.300.8-.7 0-1.700-.8-2.900-.8-1.500 0-2.800.9-3.600 2.200-1.500 2.600-.4 6.500 1.100 8.700.7 1 1.600 2.200 2.700 2.200 1.100 0 1.500-.7 2.800-.7s1.700.7 2.900.7c1.200 0 1.900-1.100 2.600-2.100.8-1.200 1.200-2.400 1.200-2.400s-2.200-.9-2.200-3.500zM14.300 6.100c.6-.7 1-1.700.9-2.700-.9 0-1.900.6-2.500 1.300-.6.600-1.100 1.600-.9 2.600 1 .1 1.900-.5 2.500-1.200z"/></svg>']].filter(function(x){ return window['SUPABASE_' + x[0]]; });
      return l.length ? '<div class="ldgs">' + l.map(function(x){ return '<button type="button" class="cta ghost ldg" ' + x[1] + ' aria-label="' + (PT ? 'Entrar com ' : 'Sign in with ') + x[2] + '">' + x[3] + x[2] + '</button>'; }).join('') + '</div><p class="ldtm">' + (PT ? 'Ao continuar, você confirma ter 13 anos ou mais e aceita os ' : 'By continuing, you confirm you are 13 or older and accept the ') + '<a href="' + ROOT + CFG.terms + '" target="_blank">' + (PT ? 'termos' : 'terms') + '</a>' + (PT ? ' e a ' : ' and the ') + '<a href="' + ROOT + CFG.privacy + '" target="_blank">' + (PT ? 'privacidade' : 'privacy policy') + '</a>.</p><p class="ldor">' + (PT ? 'ou com o seu e-mail' : 'or with your email') + '</p>' : '';
    }
    document.addEventListener('click', function(e){ var b = e.target.closest('[data-discord],.ldg[data-rede]'); if(!b || !sb) return; sb.auth.signInWithOAuth({provider: b.dataset.rede || 'discord', options: {redirectTo: new URL(ROOT + CFG.profile, location.href).href}}); });
    // quem já montou o guerreiro sem conta vê o próprio guerreiro no palco
    (function(){
      var pq = document.querySelector('[data-guerreiro]'); if(!pq || !window.PDHAV) return; var ra = null; try{ ra = JSON.parse(localStorage.getItem('pdh-avatar-rascunho7') || 'null'); }catch(_){}
      if(!ra || !ra.c || Date.now() - ra.t > 7 * 864e5) return; var g0 = {}; for(var k0 in ra.c) g0[k0] = ra.c[k0]; g0.fundo = '';
      pq.innerHTML = '<span class="pq-m"><img class="chao" src="' + ROOT + 'assets/av/arena1.webp" alt="" width="1120" height="444"><span class="pfig">' + window.PDHAV.svg(g0, {big: true}) + '</span></span>';
      document.querySelector('[data-antes]').textContent = PT ? 'Mudar o meu guerreiro' : 'Change my fighter'; document.querySelector('.pq-t p').textContent = PT ? 'O seu guerreiro já está pronto. Crie a conta e ele vai junto.' : 'Your fighter is ready. Create your account and it comes along.';
    })();
  function cadastro(fu, depois){
      var mu = fu.querySelector('.cmsg');
      fu.addEventListener('submit', function(e){
        e.preventDefault();
        var nick = fu.querySelector('#up-nick').value.trim(), mail = fu.querySelector('#up-mail').value.trim(), p1 = fu.querySelector('#up-pw').value, r2 = fu.querySelector('#up-pw2'), p2 = r2 ? r2.value : p1;
        if(nick.length < 3){ status(mu, TX.nickhint, 'err'); fu.querySelector('#up-nick').focus(); return; }
        if(BAD.test(nick)){ status(mu, TX.badword, 'err'); return; }
        if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)){ status(mu, TX.bademail, 'err'); fu.querySelector('#up-mail').focus(); return; }
        if(p1.length < 8){ status(mu, TX.pwshort, 'err'); fu.querySelector('#up-pw').focus(); return; }
        if(p1 !== p2){ status(mu, TX.pwdiff, 'err'); return; }
        if(!fu.querySelector('#up-ok').checked){ status(mu, TX.needconsent, 'err'); fu.querySelector('#up-ok').focus(); return; }
        var b = fu.querySelector('[type=submit]'); b.disabled = true;
        autentica(fu, function(tk){ return porEmail(function(){ return sb.auth.signUp({email: mail, password: p1, options: {captchaToken: tk, data: {apelido: nick, lang: PT ? 'pt' : 'en'}, emailRedirectTo: new URL(ROOT + CFG.profile, location.href).href}}); }); }).then(function(r){
          b.disabled = false;
          if(r.error){ status(mu, /registered|exists/i.test(r.error.message) ? TX.exists : TX.error + ' (' + r.error.message + ')', 'err'); return; }
          if(r.data && r.data.user && r.data.user.identities && r.data.user.identities.length === 0){ status(mu, TX.exists, 'err'); return; }
          if(r.data && r.data.session){ status(mu, TX.signupok, 'ok'); setTimeout(depois, 900); }
          else { fu.innerHTML = '<p class="cmsg ok">' + esc(TX.signupmail.replace('{e}', mail)) + '</p>'; }
        });
      });
  }

  // um guerreiro só no palco, que vai trocando de visual (assets/av/ab-*.webp)
  function troca(){ return '<span class="troca">' + ['noticias', 'comunidade', 'sagas', 'anime'].map(function(k){ return '<img src="' + ROOT + 'assets/av/ab-' + k + '.webp" alt="" width="500" height="558">'; }).join('') + '</span>'; }
  // janela da chegada: só para quem nunca entrou neste aparelho; fechou, só volta depois de 3 dias
  function chegada(quem){
    if(!sb || me || document.querySelector('.cheg,dialog[open]') || document.getElementById('entrar') || /(privacidade|privacy|termos|terms|contato|contact|direitos-autorais|copyright)/.test(location.pathname)) return;
    if(!quem) try{
      if(Date.now() - (+localStorage.getItem('pdh-chegada') || 0) < 3 * 864e5) return;
      for(var i = 0; i < localStorage.length; i++) if(/^pdh-(visita|ap)-/.test(localStorage.key(i))) return;
    }catch(_){}
    var H = document.documentElement; if(/(^| )(carrega|fecha|abre|indo)( |$)/.test(H.className)){ setTimeout(function(){ chegada(quem); }, 350); return; }
    var cel = matchMedia('(max-width:760px)').matches, d = document.createElement('dialog'); d.className = 'cheg' + (cel ? ' folha' : ''); d.setAttribute('aria-labelledby', 'cheg-t');
    d.innerHTML = '<button type="button" class="fx" aria-label="' + (PT ? 'Fechar' : 'Close') + '">×</button><div class="cheg-a" aria-hidden="true"><i></i><i></i>' + troca() + '</div>' +
      '<div class="cheg-f"><h2 id="cheg-t" tabindex="-1">' + (quem ? (PT ? esc(quem) + ' chamou você para a luta' : esc(quem) + ' called you to the fight') : (PT ? 'Crie o seu guerreiro' : 'Create your fighter')) + '</h2><p>' + (quem ? (PT ? 'Crie a conta, faça a lição em 3 dias diferentes e ganhe 30 pontos.' : 'Sign up, do the lesson on 3 different days and get 30 points.') : (PT ? 'A conta é grátis. Monte o seu avatar, faça a lição do dia e abra uma cápsula com prêmio.' : 'It is free. Build your avatar, do the daily lesson and open a capsule with a prize.')) + '</p>' +
      '<button type="button" class="cta cheg-b">' + (PT ? 'Criar conta grátis' : 'Create a free account') + '</button><form class="authform" novalidate data-up>' + google() + field('up-nick', TX.nick, 'text', 'nickname', ' maxlength="24"') + field('up-mail', TX.email, 'email', 'email') + field('up-pw', TX.pw + (PT ? ' (8 caracteres ou mais)' : ' (8 characters or more)'), 'password', 'new-password') + consent('up-ok') + '<button type="submit" class="cta">' + TX.tsignup + '</button><p class="cmsg" role="status"></p></form>' +
      '<p class="cheg-l">' + (PT ? 'Já tem conta?' : 'Already have an account?') + ' <a href="' + loginUrl() + '">' + TX.tlogin + '</a></p><p class="cheg-l"><a href="' + ROOT + window.PDH.start + '">' + (PT ? 'Quero conhecer o site primeiro' : 'Show me around first') + '</a></p></div>';
    document.body.appendChild(d); bonecos(d);
    function fecha(){ try{ localStorage.setItem('pdh-chegada', Date.now()); }catch(_){} if(d.open) d.close(); d.remove(); }
    var abrindo = false; d.addEventListener('close', function(){ if(abrindo){ abrindo = false; return; } fecha(); }); d.querySelector('.fx').addEventListener('click', fecha); d.addEventListener('click', function(e){ if(e.target === d && !cel) fecha(); });
    d.querySelector('.cheg-b').addEventListener('click', function(){ abrindo = true; d.close(); d.classList.add('aberta'); d.showModal(); d.querySelector('#up-nick').focus(); });
    var g = d.querySelector('[data-google]'); if(g) g.addEventListener('click', function(){ sb.auth.signInWithOAuth({provider: 'google', options: {redirectTo: new URL(ROOT + CFG.profile, location.href).href}}); });
    cadastro(d.querySelector('[data-up]'), function(){ location.href = ROOT + CFG.avatar; });
    if(cel) d.show(); else d.showModal(); d.querySelector('#cheg-t').focus({preventScroll: true});
  }
  onReady(function(){ if(!/[?&]convite=/.test(location.search) && !CONV) setTimeout(chegada, 500); });

  // página de entrar e criar conta
  var au = document.getElementById('entrar');
  if(au){
    var volta = new URLSearchParams(location.search).get('volta');
    try{ var vu = new URL(volta || 'x:', location.origin); volta = volta && volta.charAt(0) === '/' && vu.origin === location.origin ? vu.pathname + vu.search + vu.hash : null; }catch(_){ volta = null; }
    function after(){ location.href = volta || (ROOT + CFG.arena); }
    function back(){ return new URL(ROOT + CFG.login, location.href).href + (volta ? '?volta=' + encodeURIComponent(volta) : ''); }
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
        au.querySelector('[data-out]').addEventListener('click', function(){ sair(); });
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
        e.preventDefault(); var b = fi.querySelector('[type=submit]'), im = fi.querySelector('#in-mail'), ip = fi.querySelector('#in-pw'); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(im.value.trim())){ im.focus(); status(mi, TX.bademail, 'err'); return; } if(!ip.value){ ip.focus(); status(mi, PT ? 'Digite a sua senha.' : 'Type your password.', 'err'); return; } b.disabled = true;
        autentica(fi, function(tk){ return sb.auth.signInWithPassword({email: fi.querySelector('#in-mail').value.trim(), password: fi.querySelector('#in-pw').value, options: {captchaToken: tk}}); }).then(function(r){ b.disabled = false; if(r.error){ status(mi, r === ROBOX ? TX.error + ' (' + r.error.message + ')' : TX.pwbad, 'err'); return; } after(); });
      });
      fi.querySelector('[data-forgot]').addEventListener('click', function(){
        var m = fi.querySelector('#in-mail').value.trim(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){ status(mi, TX.forgotneed, 'err'); fi.querySelector('#in-mail').focus(); return; }
        autentica(fi, function(tk){ return porEmail(function(){ return sb.auth.resetPasswordForEmail(m, {redirectTo: back(), captchaToken: tk}); }); }).then(function(r){ status(mi, r.error ? TX.error + ' (' + r.error.message + ')' : TX.forgotsent, r.error ? 'err' : 'ok'); });
      });
      fi.querySelector('[data-magic]').addEventListener('click', function(){
        var m = fi.querySelector('#in-mail').value.trim(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){ status(mi, TX.forgotneed, 'err'); fi.querySelector('#in-mail').focus(); return; }
        autentica(fi, function(tk){ return porEmail(function(){ return sb.auth.signInWithOtp({email: m, options: {captchaToken: tk, shouldCreateUser: false, emailRedirectTo: volta ? new URL(volta, location.href).href : new URL(ROOT + CFG.profile, location.href).href}}); }); }).then(function(r){ status(mi, r.error && !/not found|signups/i.test(r.error.message) ? TX.error + ' (' + r.error.message + ')' : TX.magicsent, r.error && !/not found|signups/i.test(r.error.message) ? 'err' : 'ok'); });
      });
      cadastro(au.querySelector('[data-up]'), after);
    }
    onReady(showAuth);
    refreshers.push(showAuth);
    setTimeout(function(){ if(!sb) au.innerHTML = '<p class="cmsg err">' + TX.nosb + '</p>'; }, 12000);
  }

  // trilha do guerreiro (estilo Duolingo): sequência de dias e estado de cada lição
  function today(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function trailDay(){
    try{
      var t = JSON.parse(localStorage.getItem('pdh-trail') || '{}'), td = today(), y = new Date(Date.now() - 864e5), yd = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
      if(t.last !== td){ t.streak = t.last === yd ? (t.streak || 0) + 1 : 1; t.last = td; localStorage.setItem('pdh-trail', JSON.stringify(t)); }
    }catch(_){}
  }
  // Trilha do Guerreiro: página própria e faixa da capa
  var TRD = {}, FIGP = function(){ var A = window.PDHAV; return myProf ? inteiro(myProf) : A && A.svg ? A.svg(A.clean(Object.assign({}, A.DEF)), {big: true}) : ''; };
  function trLe(){ try{ JSON.parse(localStorage.getItem('pdh-trilha-ok') || '[]').forEach(function(x){ TRD[x] = 1; }); }catch(_){} }
  function trSeq(){ var sk = 0; try{ var t = JSON.parse(localStorage.getItem('pdh-trail') || '{}'), y = new Date(Date.now() - 864e5); if(t.last === today() || t.last === y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate()) sk = t.streak || 0; }catch(_){} return Math.max(sk, (myProf && myProf.ofensiva) || 0); }
  function trPagina(tr){
    var nodes = [].slice.call(tr.querySelectorAll('.tnode')), cur = -1, n = 0;
    nodes.forEach(function(a, i){
      var ok = !!TRD[a.dataset.qq]; if(ok) n++; if(!ok && cur < 0) cur = i; var st = ok ? 'done' : i === cur ? 'now' : 'lock', li = a.parentNode, pd = a.querySelector('.pd');
      li.className = 'tn is-' + st; pd.src = pd.src.replace(/pad-\w+/, 'pad-' + (st === 'done' ? 'ok' : st)); var u = a.querySelector('.tg-u'); if(u) u.remove();
      if(st === 'now') a.querySelector('.tg-o').insertAdjacentHTML('beforeend', '<span class="tg-u">' + FIGP() + '</span>');
      a.querySelector('[data-tstate]').textContent = st === 'done' ? (PT ? 'Concluída, pode refazer' : 'Cleared, you can replay it') : st === 'now' ? (PT ? 'Jogar agora, vale até 60 pontos' : 'Play now, worth up to 60 points') : (PT ? 'Libera quando passar a anterior' : 'Unlocks after the previous one');
      if(st === 'lock'){ a.setAttribute('aria-disabled', 'true'); a.tabIndex = -1; } else { a.removeAttribute('aria-disabled'); a.removeAttribute('tabindex'); }
    });
    var base = 0; tr.querySelectorAll('[data-cap]').forEach(function(s){ var t = +s.dataset.n, k = s.querySelectorAll('.is-done').length; s.querySelector('[data-tc]').textContent = k + '/' + t; s.querySelector('.tg-p>i>i').style.width = k / t * 100 + '%'; var pb = s.querySelector('.b'), G_ = (pb.dataset.d = pb.dataset.d || pb.getAttribute('d')).match(/M[^LC]*L[^LC]*|C[^LC]*|L[^LC]*/g), q = cur < 0 || cur >= base + t ? G_.length : cur < base ? 0 : 1 + cur - base; pb.setAttribute('d', G_.slice(0, q).join('')); base += t; });
    tr.querySelector('[data-tr=done]').textContent = n + '/' + nodes.length; tr.querySelector('[data-tr=streak]').textContent = trSeq(); tr.querySelector('[data-tgfig]').innerHTML = FIGP();
    var go = tr.querySelector('[data-trgo]'); go.hidden = cur < 0; if(cur >= 0){ go.href = nodes[cur].getAttribute('href'); go.textContent = (n ? (PT ? 'Jogar a fase ' : 'Play stage ') : (PT ? 'Começar pela fase ' : 'Start at stage ')) + (cur + 1); }
  }
  function trFaixa(el){
    var DS = [], L_ = JSON.parse(el.dataset.fases), K = JSON.parse(el.dataset.caps), cur = -1, n = 0; L_.forEach(function(x, i){ if(TRD[x[0]]) n++; else if(cur < 0) cur = i; }); var fim = cur < 0; if(fim) cur = L_.length - 1;
    var c = Math.floor(cur / 5), g = L_.slice(c * 5, c * 5 + 5), k = K[c % K.length], X = [9, 29.5, 50, 70.5, 91], Y = [22, 52, 26, 52, 22], R_ = ROOT + 'assets/av/', d = ''; el.style.setProperty('--c', k[2]);
    g.forEach(function(_, i){ var x = X[i], y = 100 - Y[i]; var sg = i ? 'C' + (X[i - 1] + 11) + ' ' + (100 - Y[i - 1]) + ',' + (x - 11) + ' ' + y + ',' + x + ' ' + y : 'M' + x + ' ' + y; DS.push(sg); d += sg; });
    var at = fim ? g.length - 1 : cur - c * 5, h = el.clientWidth < 700 ? 130 : 170;
    el.querySelector('.tgh-c').innerHTML = '<img class="il" src="' + R_ + 'ilha-' + k[0] + '.webp" alt="" width="860" height="756"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="a" d="' + d + '"/><path class="b" d="' + DS.slice(0, at + 1).join('') + '"/></svg>' +
      g.map(function(x, i){ var st = TRD[x[0]] ? 'ok' : i === at ? 'now' : 'lock'; return '<span class="tgh-n ' + st + '" style="--x:' + X[i] + '%;--y:' + Y[i] / 100 * h + 'px"><img class="pd" src="' + R_ + 'pad-' + st + '.webp" alt="" width="300" height="119">' + (st === 'now' ? '<span class="tg-u">' + FIGP() + '</span>' : '<img class="ob" src="' + R_ + 'esfera' + (i + 1) + '.webp" alt="" width="70" height="70">') + '</span>'; }).join('');
    var p0 = el.querySelector('.tgh-k'); if(!p0){ p0 = document.createElement('p'); p0.className = 'tgh-k'; el.querySelector('h2').insertAdjacentElement('afterend', p0); }
    p0.textContent = (PT ? 'Capítulo ' : 'Chapter ') + (c + 1) + ': ' + k[1] + (n ? (PT ? '. ' + n + ' de ' + L_.length + ' fases' : '. ' + n + ' of ' + L_.length + ' stages') : '');
    var b = el.querySelector('[data-go]'); if(!fim){ b.href = ROOT + L_[cur][1]; b.textContent = (PT ? 'Jogar a fase ' : 'Play stage ') + (cur + 1); } else b.textContent = PT ? 'Revisar uma fase' : 'Review a stage';
  }
  var tr = document.querySelector('.tg'), trH = document.querySelector('[data-tgh]');
  function trPinta(){ trLe(); if(tr) trPagina(tr); if(trH) trFaixa(trH); }
  if(tr || trH){
    if(tr) tr.addEventListener('click', function(e){ var a = e.target.closest('.tnode'); if(a && a.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
    window.addEventListener('storage', function(e){ if(e.key === 'pdh-trilha-ok' || e.key === 'pdh-trail') trPinta(); }); window.addEventListener('pageshow', function(e){ if(e.persisted) trPinta(); });
    trPinta(); document.addEventListener('DOMContentLoaded', trPinta);
    onReady(function(){ if(!myProf) return; trPinta(); sb.from('quiz_materia').select('pagina,acertos').eq('usuario', me.id).then(function(r){ (r.data || []).forEach(function(x){ if(x.acertos >= 7) TRD[String(x.pagina).split('/').pop()] = 1; }); trPinta(); }); });
  }

  // lição da trilha em página própria: o gabarito fica no banco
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
            var n = r.data, PASS = Math.ceil(QQ.length * .7), ok = n >= PASS, pts = 4 * n + (n === QQ.length ? 20 : ok ? 10 : 0);
            if(ok) try{ var dn = JSON.parse(localStorage.getItem('pdh-trilha-ok') || '[]'); var sl = QPAGE.split('/').pop(); if(dn.indexOf(sl) < 0){ dn.push(sl); localStorage.setItem('pdh-trilha-ok', JSON.stringify(dn)); } }catch(_){}
            if(ok && !myProf) trailDay();
            var extra = myProf ? (had ? TX.qqagain : pts ? TX.qqpts.replace('{p}', pts) : (PT ? 'Desta vez não rendeu pontos. Na próxima tentativa o seu melhor resultado fica salvo.' : 'No points this time. Your best score is saved on the next try.')) : TX.qqlogin;
            var verdict = ok ? (PT ? 'Fase concluída! A próxima fase está liberada.' : 'Stage cleared! The next stage is unlocked.') : (PT ? (n >= PASS - 2 ? 'Faltou pouco. ' : 'Ainda não foi dessa vez. ') + 'Você precisa de ' + PASS + ' acertos para passar de fase. Releia a matéria e tente outra vez.' : (n >= PASS - 2 ? 'So close. ' : 'Not this time. ') + 'You need ' + PASS + ' right answers to clear the stage. Read the story again and try once more.');
            qq.innerHTML = '<div class="qresult score"><span class="qball">' + n + '<small>/' + QQ.length + '</small></span><div><h2>' + TX.qqres.replace('{n}', n).replace('{t}', QQ.length) + '</h2><p class="qverd ' + (ok ? 'ok' : 'no') + '">' + esc(verdict) + '</p><p class="cmsg ' + (myProf && !had ? 'ok' : '') + '">' + esc(extra) + '</p>' + (myProf ? '' : '<p><a class="cta" href="' + loginUrl() + '">' + TX.signin + ' / ' + TX.tsignup + '</a></p>') + '<p class="crow">' + (ok ? (qq.dataset.next ? '<a class="cta" href="' + esc(qq.dataset.next) + '">' + (PT ? 'Próxima fase' : 'Next stage') + '</a>' : '') : '<a class="cta" href="' + esc(location.pathname) + '">' + (PT ? 'Tentar de novo' : 'Try again') + '</a>') + '<a class="cta ghost" href="' + esc(qq.dataset.trail) + '">' + (PT ? 'Ver a trilha' : 'See the path') + '</a></p></div></div>';
            if(myProf) loadMe().then(refreshAll);
            if(myProf && ok) sb.rpc('meu_dia').then(function(d){ d = d.data; if(!d || !d.licao || d.capsula) return; qq.querySelector('.qresult>div').insertAdjacentHTML('beforeend', '<div class="qlic"><img src="' + ROOT + 'assets/av/capsula' + (d.ofensiva % 7 ? 1 : 2) + '.webp" alt="" width="192" height="400"><p><b>' + (PT ? 'Lição de hoje feita' : 'Today\'s lesson is done') + '</b>' + (PT ? 'A sua cápsula do dia ' + d.ofensiva + ' está liberada.' : 'Your day ' + d.ofensiva + ' capsule is unlocked.') + '</p><a class="cta" href="' + ROOT + CFG.arena + '#capsula">' + (PT ? 'Abrir a cápsula' : 'Open the capsule') + '</a></div>'); }, function(){});
          });
        });
      });
    }
    function shuffle(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    qstart();
  }

  // comunidade estilo fórum: salas, votos, respostas e uma conversa para cada vídeo do canal
  var fw = document.getElementById('forum');
  if(fw){
    var SALAS = JSON.parse(fw.dataset.salas || '[]'), VIDS = JSON.parse(fw.dataset.vids || '[]'), fmain = fw.querySelector('.fmain');
    var FT = PT ? {all:'Todas', hot:'Em alta', fresh:'Novos', top:'Mais votados', create:'Criar post', title:'Título do post', text:'Escreva aqui. Conte sua teoria, faça uma pergunta ou puxe assunto.', room:'Sala', publish:'Publicar', cancel:'Cancelar', replies:'respostas', reply1:'resposta', open:'Abrir conversa', back:'Voltar para a comunidade', empty:'Nenhum post nesta sala ainda. Que tal começar?', newvid:'Vídeo novo do canal', vidtext:'Assistiu? Conta aqui o que achou do vídeo.', watch:'Assistir aqui', comments:'comentários', comment1:'comentário', writereply:'Escreva uma resposta', up:'Voto positivo', down:'Voto negativo', score:'pontos', chat:'Conversa', nochat:'Ninguém comentou ainda. Comece a conversa!', short:'O título precisa de pelo menos 5 letras e o texto de 2.'}
                : {all:'All', hot:'Hot', fresh:'New', top:'Top', create:'Create post', title:'Post title', text:'Write here. Share a theory, ask a question or start a chat.', room:'Room', publish:'Publish', cancel:'Cancel', replies:'replies', reply1:'reply', open:'Open thread', back:'Back to the community', empty:'No posts in this room yet. Why not start one?', newvid:'New channel video', vidtext:'Watched it? Tell us what you thought.', watch:'Watch here', comments:'comments', comment1:'comment', writereply:'Write a reply', up:'Upvote', down:'Downvote', score:'points', chat:'Chat', nochat:'No comments yet. Start the conversation!', short:'The title needs at least 5 letters and the text at least 2.'};
    var fs = {sala: '', ordem: 'alta'}, vidCount = {}, EX = {}, EXOK = false, PERG = JSON.parse(fw.dataset.perg || '[]');
    var REAC = [['kame', 'Kamehameha', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h9" stroke="#7fd4ff" stroke-width="5" stroke-linecap="round"/><circle cx="15.500" cy="12" r="7" fill="#2f9dff"/><circle cx="15.500" cy="12" r="4" fill="#dff4ff"/></svg>'], ['folego', PT ? 'Sem fôlego' : 'Breathless', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="9" fill="#ffc93a"/><circle cx="8.600" cy="11" r="1.700" fill="#2a1a00"/><circle cx="15.400" cy="11" r="1.700" fill="#2a1a00"/><ellipse cx="12" cy="17" rx="2.300" ry="2.900" fill="#2a1a00"/><path d="M20 2c2 2.600 2.800 4 2.800 5.200a2.800 2.800 0 0 1-5.600 0C17.200 6 18 4.600 20 2Z" fill="#6cc6ff"/></svg>'], ['risada', PT ? 'Risada do Mestre' : 'Master\'s laugh', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc93a"/><path d="M5.500 9.500c1-1.600 3-1.600 4 0M14.500 9.500c1-1.600 3-1.600 4 0" fill="none" stroke="#2a1a00" stroke-width="1.800" stroke-linecap="round"/><path d="M5.500 13h13a6.500 6.500 0 0 1-13 0Z" fill="#7a1420"/><path d="M8 17.300a6.500 6.500 0 0 0 8 0c-2.200-1.500-5.800-1.500-8 0Z" fill="#fff"/></svg>']];
    function extras(ids){ return sb.rpc('extras_posts', {ids: ids}).then(function(r){ if(r.error) return; EXOK = true; for(var k in r.data || {}) EX[k] = r.data[k]; }, function(){}); }
    function extra(id, quem, sp){
      var x = EX[id]; if(!x) return ''; var h = '';
      if(x.i && /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg)$/.test(x.i) && !sp) h += '<button type="button" class="pim" data-pim aria-label="' + (PT ? 'Ampliar a imagem de ' : 'Enlarge the image by ') + esc(quem || '') + '"><img loading="lazy" src="' + window.SUPABASE_URL + '/storage/v1/object/public/posts/' + x.i + '" alt="' + (PT ? 'Imagem postada por ' : 'Image posted by ') + esc(quem || '') + '"></button>';
      if(x.e){ var v = x.v || {}, tot = 0; for(var q in v) tot += v[q]; var ja = x.me != null; h += '<div class="enq" role="group" aria-label="' + (PT ? 'Enquete' : 'Poll') + '">' + x.e.map(function(o, i){ var pc = tot ? Math.round((v[i] || 0) / tot * 100) : 0; return '<button type="button" class="bop' + (x.me === i ? ' mine' : '') + '" data-enq="' + i + '"' + (ja ? ' disabled' : '') + '><span class="bbar" style="width:' + (ja ? pc : 0) + '%"></span><span class="bt">' + esc(o) + '</span>' + (ja ? '<b>' + pc + '%</b>' : '') + '</button>'; }).join('') + '<p class="count">' + num(tot) + (tot === 1 ? (PT ? ' voto' : ' vote') : (PT ? ' votos' : ' votes')) + (ja ? '' : PT ? '. Vote para ver o resultado' : '. Vote to see the result') + '</p></div>'; }
      return h + '<div class="reac" role="group" aria-label="' + (PT ? 'Reações' : 'Reactions') + '">' + REAC.map(function(t){ var n = (x.r || {})[t[0]] || 0; return '<button type="button" data-reac="' + t[0] + '" aria-pressed="' + (x.mr === t[0]) + '" aria-label="' + t[1] + ', ' + n + '" title="' + t[1] + '">' + t[2] + '<b>' + (n || '') + '</b></button>'; }).join('') + '</div>';
    }
    function repinta(id){ fmain.querySelectorAll('[data-ext="' + id + '"]').forEach(function(d){ d.innerHTML = extra(id, d.dataset.q, d.dataset.sp); }); }
    fmain.addEventListener('click', function(e){
      var pi = e.target.closest('[data-pim]'); if(pi){ var d = document.body.appendChild(document.createElement('dialog')); d.className = 'pimg'; d.setAttribute('aria-label', PT ? 'Imagem' : 'Image'); d.innerHTML = pi.innerHTML + '<button type="button" class="fx" aria-label="' + (PT ? 'Fechar' : 'Close') + '">×</button>'; d.addEventListener('click', function(){ d.close(); }); d.addEventListener('close', function(){ d.remove(); }); d.showModal(); return; }
      var dn = e.target.closest('[data-fden]'); if(dn){ denuncia(dn.dataset.fden, dn.dataset.au, dn.dataset.an, function(){ if(fmain.querySelector('.flist')){ feed(); pergunta(); } }); return; }
      var x = e.target.closest('[data-reac],[data-enq]'); if(!x) return; if(!myProf){ goLogin(); return; }
      var id = +x.closest('[data-ext]').dataset.ext, z = EX[id], v = z.v = z.v || {}, rr = z.r = z.r || {}, q;
      if(x.dataset.enq){ var o = +x.dataset.enq; if(z.me != null) return; z.me = o; v[o] = (v[o] || 0) + 1; q = sb.from('enquete_votos').insert({post: id, usuario: me.id, opcao: o}); }
      else { var t = x.dataset.reac, era = z.mr; if(era) rr[era]--; if(era === t){ z.mr = null; q = sb.from('reacoes').delete().eq('post', id).eq('usuario', me.id); } else { z.mr = t; rr[t] = (rr[t] || 0) + 1; q = sb.from('reacoes').upsert({post: id, usuario: me.id, tipo: t}); } }
      repinta(id); var fo = fmain.querySelector('[data-ext="' + id + '"] [data-' + (x.dataset.reac ? 'reac="' + x.dataset.reac : 'enq="' + x.dataset.enq) + '"]'); if(fo){ fo.focus({preventScroll: true}); if(x.dataset.reac && z.mr) fo.classList.add('pop'); }
      q.then(function(r){ if(r.error){ diz(PT ? 'Não deu para registrar agora.' : 'Could not save that.', true); extras([id]).then(function(){ repinta(id); }); } });
    });
    // pergunta do dia: a mesma para todo mundo, troca à meia-noite de Brasília
    var HOJE = new Date().toLocaleDateString('sv-SE', {timeZone: 'America/Sao_Paulo'}), PKEY = 'comunidade/pergunta/' + HOJE, PQ = PERG.length ? PERG[Math.floor(Date.parse(HOJE + 'T00:00:00Z') / 864e5) % PERG.length] : null, pAberta = false;
    function pergunta(){
      var bx = fmain.querySelector('.perg'); if(!bx || !PQ) return;
      sb.from('posts').select('id,autor,texto,criado_em,profiles!posts_autor_fkey(id,apelido,avatar,avatar_cfg,pontos,apoiador,admin)').eq('pagina', PKEY).eq('lang', L).order('criado_em', {ascending: false}).limit(60).then(function(r){
        var l = r.data || [], meu = me && l.some(function(x){ return x.autor === me.id; }), vis = pAberta ? l : l.slice(0, 2), ras = (bx.querySelector('textarea') || {}).value || '';
        bx.innerHTML = '<h2>' + (PT ? 'Pergunta do dia' : 'Question of the day') + '</h2><p class="pg-q">' + esc(PQ) + '</p>' + (meu ? '<p class="pg-ok">' + (PT ? 'Você já respondeu hoje. Amanhã tem outra.' : 'You already answered today. A new one comes tomorrow.') + '</p>' : myProf ? '<form novalidate><label class="vh" for="pg-x">' + (PT ? 'A sua resposta' : 'Your answer') + '</label><textarea id="pg-x" rows="2" maxlength="500" placeholder="' + (PT ? 'A sua resposta vale 15 pontos' : 'Your answer is worth 15 points') + '">' + esc(ras) + '</textarea><button type="submit" class="cta">' + (PT ? 'Responder' : 'Answer') + '</button><p class="cmsg" role="status"></p></form>' : '<p class="crow"><button type="button" class="cta" data-login>' + (PT ? 'Entrar para responder' : 'Sign in to answer') + '</button></p>') +
          (vis.length ? '<ul>' + vis.map(function(x){ var q = x.profiles || {id: x.autor, apelido: '?'}; return '<li>' + avatar(q, 'sm') + '<div><p><a href="' + profUrl(q.id) + '"><b>' + esc(q.apelido) + '</b></a> <time datetime="' + esc(x.criado_em) + '">' + ago(x.criado_em) + '</time></p><p class="ctext">' + txt(x.texto) + '</p></div>' + (me && x.autor !== me.id ? '<button type="button" class="pg-d" data-fden="' + x.id + '" data-au="' + esc(x.autor) + '" data-an="' + esc(q.apelido) + '">' + TX.report + '</button>' : '') + '</li>'; }).join('') + '</ul>' : '') + (l.length > 2 ? '<button type="button" class="pg-m" aria-expanded="' + pAberta + '">' + (pAberta ? (PT ? 'Mostrar menos' : 'Show less') : (PT ? 'Ver as ' + l.length + ' respostas' : 'See all ' + l.length + ' answers')) + '</button>' : ''); bx.hidden = false;
        var f = bx.querySelector('form'), mm = bx.querySelector('.pg-m'); if(mm) mm.addEventListener('click', function(){ pAberta = !pAberta; pergunta(); });
        if(f) f.addEventListener('submit', function(e){ e.preventDefault(); var x = f.querySelector('textarea').value.trim(), m = f.querySelector('.cmsg'), bt = f.querySelector('button'); if(x.length < 2){ status(m, TX.tooshort, 'err'); return; } if(BAD.test(x)){ status(m, TX.badword, 'err'); return; } bt.disabled = true; sb.from('posts').insert({pagina: PKEY, lang: L, tipo: 'comentario', texto: x}).then(function(q){ bt.disabled = false; if(q.error){ status(m, motivo(q.error), 'err'); return; } f.querySelector('textarea').value = ''; loadMe().then(header); pergunta(); }); });
      });
    }
    function ic(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
    var ROOMI = {
      geral: ic('M4 5h16v10H9l-5 4z M8 9h8 M8 12h5'), teorias: ic('M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z'),
      anime: ic('M3 6h18v12H3z M10 9.5v5l4.5-2.5z'), manga: ic('M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5z M12 6v13'),
      jogos: ic('M6 8h12a3 3 0 0 1 3 3v3a3 3 0 0 1-5.2 2L14 14h-4l-1.8 2A3 3 0 0 1 3 14v-3a3 3 0 0 1 3-3z M7.5 11v3 M6 12.5h3 M15.5 12h.01 M17.5 13.5h.01'), duvidas: ic('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6 M12 17h.01'),
      parceiros: ic('M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6 M18.500 8v6 M15.500 11h6'), estante: ic('M4 3v18 M20 3v18 M4 11h16 M4 19h16 M8 11V6h3v5 M14 11V8h3v3 M8 19v-4h3v4 M14 19v-5h3v5'),
      hot: ic('M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5.5 1-8.5z'), fresh: ic('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2'), top: ic('M12 4l7 8h-4v8H9v-8H5z')
    };
    var ROOMD = PT ? {geral: 'Papo livre sobre tudo de Dragon Ball', teorias: 'Suas ideias sobre o que vem por aí', anime: 'Episódios, filmes e animação', manga: 'Capítulos e vazamentos (marque spoiler)', jogos: 'Sparking Zero, Dokkan, FighterZ e mais', duvidas: 'Pergunte e a comunidade responde', parceiros: 'Chame alguém para jogar junto', estante: 'Fotos da sua coleção'}
                   : {geral: 'Open chat about all things Dragon Ball', teorias: 'Your ideas about what comes next', anime: 'Episodes, movies and animation', manga: 'Chapters and leaks (mark spoilers)', jogos: 'Sparking Zero, Dokkan, FighterZ and more', duvidas: 'Ask and the community answers', parceiros: 'Find someone to play with', estante: 'Photos of your collection'};
    function salaName(k){ for(var i = 0; i < SALAS.length; i++) if(SALAS[i].k === k) return SALAS[i].n; return k === 'pergunta' ? (PT ? 'Pergunta do dia' : 'Question of the day') : k; }
    function vidUrl(id){ return 'https://www.youtube.com/watch?v=' + encodeURIComponent(id); }
    function shell(){
      fmain.innerHTML = '<section class="perg panel" hidden></section><div class="fbar"><div class="fchips" role="group" aria-label="' + FT.room + '"><button type="button" class="fchip" data-sala="" aria-pressed="' + (!fs.sala) + '">' + FT.all + '</button>' + SALAS.map(function(x){ return '<button type="button" class="fchip" data-sala="' + x.k + '" aria-pressed="' + (fs.sala === x.k) + '">' + esc(x.n) + '</button>'; }).join('') + '</div>' +
        '<div class="crow"><div class="fsort" role="group" aria-label="' + TX.order + '"><span class="fsortl">' + TX.order + '</span>' + [['alta', FT.hot, ROOMI.hot], ['novos', FT.fresh, ROOMI.fresh], ['top', FT.top, ROOMI.top]].map(function(o){ return '<button type="button" data-ford="' + o[0] + '" aria-pressed="' + (fs.ordem === o[0]) + '">' + o[2] + '<span>' + o[1] + '</span></button>'; }).join('') + '</div><button type="button" class="cta" data-fnew>' + FT.create + '</button></div></div>' +
        '<button type="button" class="fprompt" data-fnew>' + (myProf ? avatar(myProf, 'sm') + '<span>' + esc((PT ? 'No que você está pensando, ' : 'What is on your mind, ') + myProf.apelido + '?') + '</span>' : '<span>' + (PT ? 'Entre para criar posts, votar e responder' : 'Sign in to post, vote and reply') + '</span>') + '<b>' + FT.create + '</b></button><div class="fcomp"></div><div class="flist"></div>'; pergunta();
    }
    function composerF(){
      var c = fmain.querySelector('.fcomp');
      if(!myProf){ goLogin(); return; }
      if(c.innerHTML){ c.innerHTML = ''; return; }
      c.innerHTML = '<form class="cform fnew" novalidate><div class="fnhead"><div class="cwho">' + avatar(myProf, 'sm') + '<b>' + esc(myProf.apelido) + '</b></div><h3>' + FT.create + '</h3></div><fieldset class="frooms"><legend>' + (PT ? 'Em qual sala vai o seu post?' : 'Which room is your post for?') + '</legend><div class="froomgrid">' + SALAS.filter(function(x){ return x.k !== 'videos'; }).map(function(x, i){ var on = fs.sala && fs.sala !== 'videos' ? fs.sala === x.k : i === 0; return '<label class="froomc r-' + x.k + '"><input type="radio" name="fn-s" value="' + x.k + '"' + (on ? ' checked' : '') + '><span class="fri">' + (ROOMI[x.k] || '') + '</span><b>' + esc(x.n) + '</b><small>' + esc(ROOMD[x.k] || '') + '</small></label>'; }).join('') + '</div></fieldset>' +
        '<label for="fn-t">' + FT.title + '</label><input id="fn-t" maxlength="120" placeholder="' + (PT ? 'Ex.: O Gohan Besta passa o Goku?' : 'E.g.: Is Beast Gohan stronger than Goku?') + '"><label for="fn-x" class="vh">' + FT.text + '</label><textarea id="fn-x" rows="5" maxlength="2000" placeholder="' + FT.text + '"></textarea>' + (EXOK ? '<div class="fmais"><label class="fmb' + (myProf.admin || myProf.pontos >= 50 ? '' : ' nao') + '"><input type="file" accept="image/*" data-img' + (myProf.admin || myProf.pontos >= 50 ? '' : ' disabled') + '><span>' + (myProf.admin || myProf.pontos >= 50 ? (PT ? 'Colocar imagem' : 'Add image') : (PT ? 'Imagem: a partir de 50 pontos' : 'Images: from 50 points')) + '</span></label><button type="button" class="fmb" data-fenq aria-expanded="false">' + (PT ? 'Fazer enquete' : 'Add poll') + '</button></div><div class="fprev" hidden></div><fieldset class="fenq" hidden><legend>' + (PT ? 'Opções da enquete' : 'Poll options') + '</legend></fieldset>' : '') +
        '<div class="crow"><label class="fspsw"><input type="checkbox" data-sp><span class="fsw" aria-hidden="true"></span>' + TX.spoiler + '</label><span class="fcount" data-fcount>0/2000</span><button type="submit" class="cta">' + FT.publish + '</button><button type="button" class="cta ghost" data-fcancel>' + FT.cancel + '</button></div><p class="cmsg" role="status"></p></form>';
      var f = c.querySelector('form'); f.querySelector('#fn-t').focus();
      f.querySelector('#fn-x').addEventListener('input', function(){ f.querySelector('[data-fcount]').textContent = this.value.length + '/2000'; });
      f.querySelector('[data-fcancel]').addEventListener('click', function(){ c.innerHTML = ''; });
      var foto = null, fe = f.querySelector('.fenq'), fi = f.querySelector('[data-img]'), pv = f.querySelector('.fprev');
      function opc(n){ fe.querySelectorAll('[data-mais]').forEach(function(x){ x.remove(); }); while(fe.querySelectorAll('input').length < n){ var k = fe.querySelectorAll('input').length + 1; fe.insertAdjacentHTML('beforeend', '<input maxlength="60" aria-label="' + (PT ? 'Opção ' : 'Option ') + k + '" placeholder="' + (PT ? 'Opção ' : 'Option ') + k + '">'); } if(n < 4) fe.insertAdjacentHTML('beforeend', '<button type="button" class="fmb" data-mais>' + (PT ? 'Mais uma opção' : 'One more option') + '</button>'); }
      if(fe){ f.querySelector('[data-fenq]').addEventListener('click', function(){ fe.hidden = !fe.hidden; this.setAttribute('aria-expanded', !fe.hidden); this.textContent = fe.hidden ? (PT ? 'Fazer enquete' : 'Add poll') : (PT ? 'Tirar enquete' : 'Remove poll'); if(!fe.hidden){ if(!fe.querySelector('input')) opc(2); fe.querySelector('input').focus(); } }); fe.addEventListener('click', function(e){ if(e.target.closest('[data-mais]')){ opc(fe.querySelectorAll('input').length + 1); var q = fe.querySelectorAll('input'); q[q.length - 1].focus(); } });
        fi.addEventListener('change', function(){ if(!fi.files[0]) return; encolhe(fi.files[0], 1400, 560000).then(function(o){ foto = o; pv.hidden = false; pv.innerHTML = '<img src="' + o.url + '" alt="' + (PT ? 'Prévia da sua imagem' : 'Preview of your image') + '"><div><p>' + (PT ? 'Só imagem sua ou que você pode usar. Nada de nudez, violência ou dado pessoal: some na primeira denúncia.' : 'Only images that are yours or that you may use. No nudity, violence or personal data: it is hidden after the first report.') + '</p><button type="button" class="fmb">' + (PT ? 'Tirar imagem' : 'Remove image') + '</button></div>'; pv.querySelector('button').addEventListener('click', function(){ foto = null; fi.value = ''; pv.hidden = true; pv.innerHTML = ''; }); }, function(){ fi.value = ''; status(f.querySelector('.cmsg'), PT ? 'Não consegui abrir essa imagem. Tente outra.' : 'Could not open that image. Try another one.', 'err'); }); }); }
      f.addEventListener('submit', function(e){
        e.preventDefault();
        var t = f.querySelector('#fn-t').value.trim(), x = f.querySelector('#fn-x').value.trim(), m = f.querySelector('.cmsg'), b = f.querySelector('[type=submit]');
        if(t.length < 5 || x.length < 2){ status(m, FT.short, 'err'); return; }
        if(BAD.test(t) || BAD.test(x)){ status(m, TX.badword, 'err'); return; }
        var ops = fe && !fe.hidden ? [].map.call(fe.querySelectorAll('input'), function(i){ return i.value.trim(); }).filter(Boolean) : null;
        if(ops && ops.length < 2){ status(m, PT ? 'A enquete precisa de pelo menos duas opções.' : 'The poll needs at least two options.', 'err'); return; } if(ops && ops.some(function(o){ return BAD.test(o); })){ status(m, TX.badword, 'err'); return; }
        b.disabled = true; var linha = {pagina: 'comunidade/' + ((f.querySelector('[name=fn-s]:checked') || {}).value || 'geral'), lang: L, tipo: 'topico', titulo: t, texto: x, spoiler: !!f.querySelector('[data-sp]').checked}, cam = null;
        if(foto){ status(m, PT ? 'Enviando a imagem...' : 'Uploading the image...'); cam = me.id + '/' + crypto.randomUUID() + '.' + foto.ext; }
        (cam ? sb.storage.from('posts').upload(cam, foto.blob, {contentType: foto.blob.type, cacheControl: '31536000'}) : Promise.resolve({})).then(function(u){
          if(u.error) return {error: u.error, foto: true}; if(cam) linha.imagem = cam;
          return sb.from('posts').insert(linha).select('id').then(function(r){ if(r.error && cam) sb.storage.from('posts').remove([cam]); if(r.error || !ops || !r.data || !r.data[0]) return r; return sb.from('enquetes').insert({post: r.data[0].id, opcoes: ops}).then(function(){ return r; }); });
        }).then(function(r){
          b.disabled = false;
          if(r.error){ status(m, r.foto ? (PT ? 'A imagem não subiu. São até 8 por dia. Tente de novo ou poste sem ela.' : 'The image did not upload. You can post up to 8 a day. Try again or post without it.') : motivo(r.error), 'err'); return; }
          c.innerHTML = ''; loadMe().then(header);
          if(r.data && r.data[0]) location.hash = 'p=' + r.data[0].id; else feed();
        });
      });
    }
    function voteBox(id, score, mineV){
      return '<div class="fvote" role="group" aria-label="' + esc(FT.score) + '"><button type="button" data-fv="1" aria-pressed="' + (mineV === 1) + '" aria-label="' + FT.up + '">▲</button><b>' + num(score) + '</b><button type="button" data-fv="-1" aria-pressed="' + (mineV === -1) + '" aria-label="' + FT.down + '">▼</button></div>';
    }
    function vidCard(v){
      var n = vidCount['comunidade/video/' + v.id] || 0;
      return '<article class="fpost fvid"><div class="fvthumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + esc(v.id) + '/mqdefault.jpg" alt=""></div><div class="fbody"><p class="fmeta"><span class="froom">' + esc(salaName('videos')) + '</span><b>' + esc(FT.newvid) + '</b></p><h3><a href="#v=' + esc(v.id) + '">' + esc(v.t) + '</a></h3><p class="ffoot"><a href="#v=' + esc(v.id) + '">' + n + ' ' + (n === 1 ? FT.comment1 : FT.comments) + '</a></p></div></article>';
    }
    var myVotes = {};
    function feed(){
      if(!fmain.querySelector('.flist')) shell();
      var list = fmain.querySelector('.flist');
      if(fs.sala === 'videos'){ list.innerHTML = VIDS.map(vidCard).join(''); return; }
      list.innerHTML = '<p class="count">…</p>';
      sb.rpc('feed_comunidade', {idioma: L, sala: fs.sala || null, ordem: fs.ordem, lim: 60}).then(function(r){
        var rows = r.data || [], ids = rows.map(function(x){ return x.id; });
        var mv = myProf && ids.length ? sb.from('votos').select('post,valor').in('post', ids).eq('usuario', me.id) : Promise.resolve({data: []});
        Promise.all([mv, extras(ids)]).then(function(v){ v = v[0];
          (v.data || []).forEach(function(x){ myVotes[x.post] = x.valor; });
          var html = rows.map(function(p){
            var pr = {id: p.autor, apelido: p.apelido, avatar_cfg: p.avatar_cfg, pontos: p.pontos, apoiador: p.apoiador, admin: p.admin};
            var sn = esc(p.texto).replace(/\n/g, ' '); if(sn.length > 220) sn = sn.slice(0, 220) + '…';
            return '<article class="fpost" data-id="' + p.id + '">' + voteBox(p.id, p.score, myVotes[p.id]) + '<div class="fbody"><p class="fmeta"><span class="froom r-' + esc(p.pagina.split('/')[1]) + '">' + esc(salaName(p.pagina.split('/')[1])) + '</span>' + avatar(pr, 'sm') + '<a href="' + profUrl(p.autor) + '"><b>' + esc(p.apelido) + '</b></a>' + selos(pr) + '<time datetime="' + esc(p.criado_em) + '">' + ago(p.criado_em) + '</time></p><h3><a href="#p=' + p.id + '">' + esc(p.titulo || '') + '</a></h3>' +
              (p.spoiler ? '<p class="count">' + TX.showsp + '</p>' : '<p class="fsnip">' + sn + '</p>') + '<div data-ext="' + p.id + '" data-q="' + esc(p.apelido) + '"' + (p.spoiler ? ' data-sp="1"' : '') + '>' + extra(p.id, p.apelido, p.spoiler) + '</div><p class="ffoot"><a href="#p=' + p.id + '">' + p.respostas + ' ' + (p.respostas === 1 ? FT.reply1 : FT.replies) + '</a><button type="button" data-fshare="' + p.id + '">' + (PT ? 'Compartilhar' : 'Share') + '</button>' + (me && p.autor === me.id ? '' : '<button type="button" data-fden="' + p.id + '" data-au="' + esc(p.autor) + '" data-an="' + esc(p.apelido) + '">' + TX.report + '</button>') + '</p></div></article>';
          });
          if(!fs.sala){ var vc = VIDS.slice(0, 2).map(vidCard); html.splice(Math.min(2, html.length), 0, vc[0] || ''); html.splice(Math.min(6, html.length), 0, vc[1] || ''); }
          list.innerHTML = html.join('') || '<p class="count">' + FT.empty + '</p>';
        });
      });
    }
    function thread(kind, id){
      fmain.innerHTML = '<p class="fcab-v"><a class="cta ghost" href="#">' + FT.back + '</a></p><div class="fthread" aria-live="polite"><p class="count">…</p></div>';
      var box = fmain.querySelector('.fthread'), PAGE = kind === 'v' ? 'comunidade/video/' + id : null;
      function draw(root, reps, votes, mineV){
        var head = '';
        if(kind === 'v'){
          var v = VIDS.filter(function(x){ return x.id === id; })[0] || {id: id, t: ''};
          head = '<article class="fpost big"><div class="fbody"><p class="fmeta"><span class="froom">' + esc(salaName('videos')) + '</span><b>' + esc(FT.newvid) + '</b></p><h2>' + esc(v.t) + '</h2><div class="fplayer"><button type="button" class="facade" data-play="' + esc(id) + '" aria-label="' + FT.watch + '"><img src="https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg" alt=""><span><i></i></span></button></div><p>' + esc(FT.vidtext) + ' <a href="' + vidUrl(id) + '" target="_blank" rel="noopener">YouTube</a></p></div></article>';
        } else {
          var pr = root.profiles || {id: root.autor, apelido: '?'}, sv = votes[root.id] || 0, own = me && root.autor === me.id;
          head = '<article class="fpost big" data-id="' + root.id + '">' + voteBox(root.id, sv, mineV[root.id]) + '<div class="fbody"><p class="fmeta"><span class="froom">' + esc(salaName(root.pagina.split('/')[1])) + '</span>' + avatar(pr, 'sm') + '<a href="' + profUrl(pr.id) + '"><b>' + esc(pr.apelido) + '</b></a>' + selos(pr) + '<time datetime="' + esc(root.criado_em) + '">' + ago(root.criado_em) + '</time></p><h2>' + esc(root.titulo || '') + '</h2>' +
            (root.spoiler ? '<div class="cspoil"><button type="button" class="cspbtn">' + TX.showsp + '</button><div hidden><p class="ctext">' + txt(root.texto) + '</p></div></div>' : '<p class="ctext">' + txt(root.texto) + '</p>') + '<div data-ext="' + root.id + '" data-q="' + esc(pr.apelido) + '">' + extra(root.id, pr.apelido) + '</div>' +
            '<p class="cacts">' + (myProf && !own ? '<button type="button" data-report="' + root.id + '" data-au="' + esc(root.autor) + '" data-an="' + esc(pr.apelido) + '">' + TX.report + '</button>' : '') + (own ? '<button type="button" data-del="' + root.id + '">' + TX.del + '</button>' : '') + '</p></div></article>';
        }
        var form = myProf ? '<form class="cform small" novalidate><div class="cwho">' + avatar(myProf, 'sm') + '<b>' + esc(myProf.apelido) + '</b></div><label class="vh" for="fr-x">' + FT.writereply + '</label><textarea id="fr-x" rows="3" maxlength="2000" placeholder="' + FT.writereply + '"></textarea><div class="crow"><button type="submit" class="cta">' + TX.post + '</button></div><p class="cmsg" role="status"></p></form>' : '<p><a class="cta" href="' + loginUrl() + '">' + TX.signin + ' / ' + TX.tsignup + '</a></p>';
        var rl = reps.map(function(x){
          var p2 = x.profiles || {id: x.autor, apelido: '?'}, own2 = me && x.autor === me.id;
          return '<article class="cmt" data-id="' + x.id + '"><a href="' + profUrl(p2.id) + '" class="cavlink">' + avatar(p2) + '</a><div><p class="cmeta"><a href="' + profUrl(p2.id) + '"><b>' + esc(p2.apelido) + '</b></a>' + selos(p2) + '<time datetime="' + esc(x.criado_em) + '">' + ago(x.criado_em) + '</time></p><p class="ctext">' + txt(x.texto) + '</p><p class="cacts"><button type="button" data-like="' + x.id + '" aria-pressed="' + (mineV[x.id] === 1) + '">▲ <b>' + (votes[x.id] || 0) + '</b></button><button type="button" data-at="' + esc(p2.apelido) + '">' + TX.reply + '</button>' + (myProf && !own2 ? '<button type="button" data-report="' + x.id + '" data-au="' + esc(x.autor) + '" data-an="' + esc(p2.apelido) + '">' + TX.report + '</button>' : '') + (own2 ? '<button type="button" data-del="' + x.id + '">' + TX.del + '</button>' : '') + '</p></div></article>';
        }).join('');
        box.innerHTML = head + '<section class="fchat"><h3 class="cmsub">' + FT.chat + ' (' + reps.length + ')</h3>' + form + (rl || '<p class="count">' + FT.nochat + '</p>') + '</section>';
        var fm = box.querySelector('form');
        if(fm) fm.addEventListener('submit', function(e){
          e.preventDefault();
          var x = fm.querySelector('textarea').value.trim(), m = fm.querySelector('.cmsg');
          if(x.length < 2){ status(m, TX.tooshort, 'err'); return; }
          if(BAD.test(x)){ status(m, TX.badword, 'err'); return; }
          sb.from('posts').insert({pagina: kind === 'v' ? PAGE : root.pagina, lang: L, tipo: 'comentario', texto: x, resposta_a: kind === 'v' ? null : root.id}).then(function(r){ if(r.error){ status(m, motivo(r.error), 'err'); return; } loadMe().then(header); load(); });
        });
      }
      function load(){
        var q = kind === 'v' ? sb.from('posts').select('id,autor,texto,criado_em,resposta_a,profiles!posts_autor_fkey(id,apelido,avatar,avatar_cfg,pontos,apoiador,admin)').eq('pagina', PAGE).order('criado_em', {ascending: true}).limit(300)
          : sb.from('posts').select('id,autor,pagina,tipo,titulo,texto,spoiler,criado_em,resposta_a,profiles!posts_autor_fkey(id,apelido,avatar,avatar_cfg,pontos,apoiador,admin)').or('id.eq.' + (+id) + ',resposta_a.eq.' + (+id)).order('criado_em', {ascending: true}).limit(300);
        q.then(function(r){
          var rows = r.data || [], root = kind === 'v' ? null : rows.filter(function(x){ return x.id === +id; })[0];
          if(kind !== 'v' && !root){ box.innerHTML = '<p class="count">' + FT.empty + '</p>'; return; }
          var reps = rows.filter(function(x){ return !root || x.id !== root.id; }), ids = rows.map(function(x){ return x.id; });
          if(!ids.length){ draw(root, reps, {}, {}); return; }
          Promise.all([votosDe(ids), root && root.tipo === 'topico' ? extras([root.id]) : null]).then(function(v){ v = v[0];
            var votes = {}, mineV = {};
            (v.data || []).forEach(function(x){ votes[x.post] = (votes[x.post] || 0) + x.valor; if(me && x.usuario === me.id) mineV[x.post] = x.valor; });
            draw(root, reps, votes, mineV);
          });
        });
      }
      box.addEventListener('click', function(e){
        var pl = e.target.closest('[data-play]');
        if(pl){ pl.parentNode.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(pl.dataset.play) + '?autoplay=1&rel=0&hl=' + L + '" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'; return; }
        if(e.target.closest('.cspbtn')){ var w = e.target.closest('.cspoil'); w.querySelector('div').hidden = false; e.target.closest('.cspbtn').remove(); return; }
        var vb = e.target.closest('[data-fv],[data-like]');
        if(vb){
          if(!myProf){ goLogin(); return; }
          var pid = vb.dataset.like ? +vb.dataset.like : +vb.closest('[data-id]').dataset.id, val = vb.dataset.like ? 1 : +vb.dataset.fv;
          (vb.getAttribute('aria-pressed') === 'true' ? sb.from('votos').delete().eq('post', pid).eq('usuario', me.id) : sb.from('votos').upsert({post: pid, usuario: me.id, valor: val})).then(load); return;
        }
        var at = e.target.closest('[data-at]');
        if(at){ var ta = box.querySelector('form textarea'); if(!ta){ goLogin(); return; } ta.value = '@' + at.dataset.at.replace(/ /g, '_') + ' ' + ta.value; ta.focus(); return; }
        var dl = e.target.closest('[data-del]');
        if(dl){ if(confirm(TX.confirmdel)) sb.from('posts').delete().eq('id', +dl.dataset.del).then(function(){ var im = (EX[dl.dataset.del] || {}).i; if(im) sb.storage.from('posts').remove([im]); if(kind !== 'v' && +dl.dataset.del === +id) location.hash = ''; else load(); }); return; }
        var rp = e.target.closest('[data-report]');
        if(rp) denuncia(rp.dataset.report, rp.dataset.au, rp.dataset.an, function(){ location.hash = ''; });
      });
      load();
    }
    fmain.addEventListener('click', function(e){
      var shb = e.target.closest('[data-fshare]');
      if(shb){ var u = location.origin + location.pathname + '#p=' + shb.dataset.fshare; if(navigator.share) navigator.share({url: u}).catch(function(){}); else { try{ navigator.clipboard.writeText(u); }catch(_){} shb.textContent = PT ? 'Link copiado!' : 'Link copied!'; } return; }
      var ch = e.target.closest('[data-sala]');
      if(ch){ fs.sala = ch.dataset.sala; fmain.querySelectorAll('[data-sala]').forEach(function(x){ x.setAttribute('aria-pressed', x === ch); }); feed(); return; }
      if(e.target.closest('[data-fnew]')){ composerF(); return; }
      var vb = e.target.closest('.flist [data-fv]');
      if(vb){
        if(!myProf){ goLogin(); return; }
        var pid = +vb.closest('[data-id]').dataset.id, val = +vb.dataset.fv;
        (myVotes[pid] === val ? sb.from('votos').delete().eq('post', pid).eq('usuario', me.id) : sb.from('votos').upsert({post: pid, usuario: me.id, valor: val})).then(function(){ if(myVotes[pid] === val) delete myVotes[pid]; feed(); });
      }
    });
    fmain.addEventListener('click', function(e){ var b = e.target.closest('[data-ford]'); if(!b || b.getAttribute('aria-pressed') === 'true') return; fs.ordem = b.dataset.ford; fmain.querySelectorAll('[data-ford]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); feed(); });
    function route(){
      var h = location.hash.replace(/^#/, ''), m = h.match(/^(p|v)=([\w-]+)$/), cr = h.match(/^criar=([a-z]+)(?:&t=(.*))?$/);
      if(cr && SALAS.some(function(x){ return x.k === cr[1]; })){ history.replaceState(null, '', location.pathname); fs.sala = cr[1]; shell(); feed(); if(myProf){ composerF(); var ti = ''; try{ ti = decodeURIComponent(cr[2] || ''); }catch(_){} var f0 = fmain.querySelector('#fn-t'); if(f0 && ti){ f0.value = ti.slice(0, 120); fmain.querySelector('#fn-x').focus(); } fmain.querySelector('.fcomp').scrollIntoView({block: 'center'}); } else goLogin(); return; }
      if(m){ thread(m[1], m[2]); window.scrollTo(0, fmain.getBoundingClientRect().top + scrollY - (innerWidth < 841 ? 76 : 96)); return; }
      shell(); feed();
      if(h === 'teoria'){ history.replaceState(null, '', location.pathname); fs.sala = 'teorias'; shell(); feed(); if(myProf) composerF(); else fmain.scrollIntoView(); }
    }
    window.addEventListener('hashchange', function(){ onReady(route); });
    onReady(function(){
      sb.rpc('contar_conversas', {paginas: VIDS.map(function(v){ return 'comunidade/video/' + v.id; })}).then(function(r){ (r.data || []).forEach(function(x){ vidCount[x.pagina] = x.n; }); route(); });
    });
    refreshers.push(function(){ route(); });

    // bolão do episódio
    var bb = fw.querySelector('[data-bolao]'), bAdm = false;
    function bolao(){
      sb.from('bolao').select('*').order('fecha_em', {ascending: false}).limit(8).then(function(r){
        var rows = r.data || [], ids = rows.map(function(x){ return x.id; });
        Promise.all([
          ids.length ? sb.rpc('bolao_contagem', {rodadas: ids}) : Promise.resolve({data: []}),
          myProf && ids.length ? sb.from('palpites').select('rodada,opcao').eq('usuario', me.id) : Promise.resolve({data: []})
        ]).then(function(res){
          var cnt = {}, mine = {};
          (res[0].data || []).forEach(function(x){ (cnt[x.rodada] = cnt[x.rodada] || {})[x.opcao] = x.n; });
          (res[1].data || []).forEach(function(x){ mine[x.rodada] = x.opcao; });
          var now = Date.now(), adm = myProf && myProf.admin && bAdm;
          var html = rows.map(function(b){
            var ops = PT ? b.opcoes_pt : b.opcoes_en, open = b.resposta == null && new Date(b.fecha_em).getTime() > now, c = cnt[b.id] || {}, tot = 0, my = mine[b.id], show = !open || my != null;
            for(var k in c) tot += c[k];
            var when = new Date(b.fecha_em).toLocaleString(PT ? 'pt-BR' : 'en-US', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});
            var stt = b.resposta != null ? (my == null ? (PT ? 'Resultado' : 'Result') : my === b.resposta ? (PT ? 'Você acertou! +50 pontos' : 'You got it! +50 points') : (PT ? 'Não foi dessa vez' : 'Not this time')) : open ? (PT ? 'Palpites até ' : 'Open until ') + when : (PT ? 'Fechado, esperando o resultado' : 'Closed, waiting for the result');
            return '<div class="bround' + (open ? ' open' : '') + '" data-r="' + b.id + '"><p class="bq">' + esc(PT ? b.pergunta_pt : b.pergunta_en) + '</p><div class="bops">' + ops.map(function(o, i){
              var pc = tot ? Math.round((c[i] || 0) / tot * 100) : 0;
              return '<button type="button" class="bop' + (my === i ? ' mine' : '') + (b.resposta === i ? ' right' : '') + '" data-op="' + i + '"' + (open && my == null ? '' : ' disabled') + '><span class="bbar" style="width:' + (show ? pc : 0) + '%"></span><span class="bt">' + esc(o) + (b.resposta === i ? ' ✓' : '') + '</span>' + (show ? '<b>' + pc + '%</b>' : '') + '</button>' + (adm && b.resposta == null ? '<button type="button" class="badm" data-res="' + i + '">' + (PT ? 'Lançar como certa' : 'Set as correct') + '</button>' : '');
            }).join('') + '</div><p class="count">' + esc(stt) + (show ? ' · ' + tot + (PT ? ' palpites' : ' picks') : '') + '</p></div>';
          }).join('') || '<p class="count">' + (PT ? 'Nenhuma rodada aberta agora. Volte antes do próximo episódio.' : 'No open round right now. Come back before the next episode.') + '</p>';
          if(myProf && myProf.admin) html = '<button type="button" class="badmtog" data-badm aria-pressed="' + bAdm + '">' + (PT ? 'Modo admin do bolão' : 'Prediction admin mode') + '</button>' + html;
          if(adm) html += '<details class="badmin"><summary>' + (PT ? 'Admin: criar rodada' : 'Admin: new round') + '</summary><form novalidate><label>Pergunta (PT)<input data-b="qpt" maxlength="200"></label><label>Question (EN)<input data-b="qen" maxlength="200"></label><label>' + (PT ? 'Opções em português, uma por linha (2 a 4)' : 'Portuguese options, one per line (2 to 4)') + '<textarea data-b="opt" rows="4"></textarea></label><label>' + (PT ? 'Opções em inglês, uma por linha' : 'English options, one per line') + '<textarea data-b="oen" rows="4"></textarea></label><label>' + (PT ? 'Fecha em' : 'Closes at') + '<input type="datetime-local" data-b="fim"></label><button type="submit" class="cta">' + (PT ? 'Criar rodada' : 'Create round') + '</button><p class="cmsg" role="status"></p></form></details>';
          bb.innerHTML = html;
          var fm = bb.querySelector('.badmin form');
          if(fm) fm.addEventListener('submit', function(e){
            e.preventDefault();
            var g = function(k){ return fm.querySelector('[data-b=' + k + ']').value.trim(); }, lines = function(k){ return g(k).split('\n').map(function(x){ return x.trim(); }).filter(Boolean); };
            var op = lines('opt'), oe = lines('oen'), m = fm.querySelector('.cmsg');
            if(g('qpt').length < 5 || g('qen').length < 5 || op.length < 2 || op.length > 4 || oe.length !== op.length || !g('fim')){ status(m, PT ? 'Preencha as duas perguntas, de 2 a 4 opções iguais nos dois idiomas e a data.' : 'Fill both questions, 2 to 4 matching options and the date.', 'err'); return; }
            sb.from('bolao').insert({pergunta_pt: g('qpt'), pergunta_en: g('qen'), opcoes_pt: op, opcoes_en: oe, fecha_em: new Date(g('fim')).toISOString()}).then(function(x){ if(x.error){ status(m, TX.error, 'err'); return; } bolao(); });
          });
        });
      });
    }
    bb.addEventListener('click', function(e){
      if(e.target.closest('[data-badm]')){ bAdm = !bAdm; bolao(); return; }
      var rd = e.target.closest('[data-r]'); if(!rd) return;
      var op = e.target.closest('[data-op]'), rs = e.target.closest('[data-res]');
      if(op && !op.disabled){ if(!myProf){ goLogin(); return; } sb.from('palpites').insert({rodada: +rd.dataset.r, usuario: me.id, opcao: +op.dataset.op}).then(function(x){ if(!x.error) bolao(); }); return; }
      if(rs && confirm(PT ? 'Lançar esta opção como a certa? Quem acertou ganha os pontos na hora.' : 'Set this option as correct? Winners get their points right away.')){ sb.from('bolao').update({resposta: +rs.dataset.res}).eq('id', +rd.dataset.r).then(bolao); }
    });
    onReady(bolao);
    refreshers.push(bolao);
    function side(){
      sb.rpc('resumo_comunidade', {idioma: L}).then(function(r){ var d = (r.data && r.data[0]) || {}; ['membros', 'semana', 'bolao'].forEach(function(k){ var el = document.querySelector('[data-st=' + k + ']'); if(el) el.textContent = num(d[k] || 0); }); });
      var mb = fw.querySelector('[data-fme]');
      if(mb){
        if(myProf){
          var lv = level(poder(myProf)), pg = lv.next ? Math.round(((myProf.pontos || 0) - lv.min) / (lv.next - lv.min) * 100) : 100;
          mb.innerHTML = '<div class="fmehead">' + avatar(myProf, 'big') + '<div><a href="' + profUrl(myProf.id) + '"><b>' + esc(myProf.apelido) + '</b></a>' + selos(myProf) + '<p class="count">' + esc(lv.name) + ' · ' + num(myProf.pontos) + ' ' + TX.points + '</p></div></div><div class="kimeter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pg + '" aria-label="' + TX.level + '"><span style="width:' + pg + '%"></span></div><p class="crow"><a class="cta" href="' + profUrl(myProf.id) + '">' + (PT ? 'Meu perfil' : 'My profile') + '</a><a class="cta ghost" href="' + ROOT + CFG.profile + '#ava">' + (PT ? 'Montar avatar' : 'Build avatar') + '</a></p>';
        } else {
          mb.innerHTML = '<h2>' + (PT ? 'Faça parte' : 'Join in') + '</h2><p class="count">' + (PT ? 'Crie sua conta grátis para postar, votar, palpitar e montar o seu guerreiro.' : 'Create a free account to post, vote, predict and build your fighter.') + '</p><p><a class="cta" href="' + loginUrl() + '">' + TX.signin + ' / ' + TX.tsignup + '</a></p>';
        }
      }
      var tb = fw.querySelector('[data-ftop] .ftop');
      if(tb) sb.rpc('ranking', {periodo: 'semana', idioma: L}).then(function(r){
        var rows = (r.data || []).filter(function(x){ return x.pontos > 0; }).slice(0, 5);
        tb.innerHTML = rows.length ? rows.map(function(x, i){ return '<li><span class="rpos">' + (i + 1) + '</span>' + avatar(x, 'sm') + '<a href="' + profUrl(x.id) + '"><b>' + esc(x.apelido) + '</b></a><span class="rsc">' + num(x.pontos) + '</span></li>'; }).join('') : '<li class="count">' + TX.rkempty + '</li>';
      });
    }
    onReady(side); refreshers.push(side);
  }

  var DONE = null;
  // botões do canal: só atalhos. Curtir, comentar, se inscrever ou assistir não vale ponto (regra de engajamento do YouTube)
  function ytRow(target, vid){
    if(!target || !vid || target.parentNode.querySelector('.ytacts[data-for="' + vid + '"]')) return;
    var row = document.createElement('div'), u = 'https://www.youtube.com/watch?v=' + encodeURIComponent(vid); row.className = 'ytacts'; row.dataset.for = vid;
    row.innerHTML = '<p class="yt-t">' + TX.ytt + '</p><div class="crow"><a class="ytb" href="' + u + '" target="_blank" rel="noopener">▲ ' + TX.ytlike + '</a><a class="ytb" href="' + u + '#comments" target="_blank" rel="noopener">✎ ' + TX.ytcom + '</a></div>';
    target.insertAdjacentElement('afterend', row);
  }
  document.addEventListener('pdh:video', function(e){ var d = e.detail || {}, dlg = d.box && d.box.closest('dialog'); if(dlg) dlg.querySelectorAll('.ytacts').forEach(function(x){ x.remove(); }); ytRow(d.box, d.id); });
  document.querySelectorAll('.article .player[data-id]').forEach(function(pl){ ytRow(pl.closest('.vwrap') || pl, pl.dataset.id); });
  function channelCard(el){
    if(!el) return;
    var ch = CFG.yt || '@rafapro1';
    el.innerHTML = '<h3 class="cmsub">' + (PT ? 'Apoie o canal' : 'Support the channel') + '</h3><div class="crow"><a class="cta" href="https://www.youtube.com/' + ch + '" target="_blank" rel="noopener">' + TX.ytsub + '</a><a class="cta ghost" href="https://www.youtube.com/' + ch + '/join" target="_blank" rel="noopener">' + TX.ytjoin + '</a></div><p class="count">' + TX.ytjoinp + '</p>';
    if(myProf && !myProf.admin && pf) provaMembro(el);
  }
  // selo de assinante: pelo código do mês (cai na hora) ou mandando o canal e um print (a equipe confere)
  function provaMembro(el){
    Promise.all([sb.rpc('meu_pedido_membro')]).then(function(R){
      if(R[0].error) return; var q = R[0].data, x = document.createElement('div'); x.className = 'pmem';
      var ate = myProf.apoiador_ate ? new Date(myProf.apoiador_ate).toLocaleDateString(PT ? 'pt-BR' : 'en-US', {day: 'numeric', month: 'long'}) : '';
      if(myProf.apoiador && !ate) x.innerHTML = '<h4>' + (PT ? 'O seu selo de assinante está ativo' : 'Your member badge is active') + '</h4>';
      else x.innerHTML = '<h4>' + (myProf.apoiador ? (PT ? 'Selo de assinante ativo até ' + ate : 'Member badge active until ' + ate) : (PT ? 'Já é membro do canal? Pegue o seu selo' : 'Already a channel member? Get your badge')) + '</h4><p>' + (PT ? 'Todo mês o canal posta um código na aba Comunidade, só para membros. Digite aqui e o selo cai na hora.' : 'Every month the channel posts a code in the Community tab for members only. Type it here and the badge is yours right away.') + '</p><form class="pmem-c" novalidate><label class="vh" for="pmc">' + (PT ? 'Código do mês' : 'Code of the month') + '</label><input id="pmc" maxlength="24" autocomplete="off" autocapitalize="characters" placeholder="' + (PT ? 'Código do mês' : 'Code of the month') + '"><button type="submit" class="cta">' + (PT ? 'Usar código' : 'Use code') + '</button><p class="cmsg" role="status"></p></form>' +
        (q && q.situacao === 'pendente' ? '<p class="pmem-s">' + (PT ? 'O seu print do canal ' : 'Your screenshot for ') + '<b>' + esc(q.canal) + '</b>' + (PT ? ' está na fila. A equipe confere e o selo aparece no seu perfil.' : ' is in the queue. The team checks it and the badge shows up on your profile.') + '</p>' : (q && q.situacao === 'negado' && !myProf.apoiador ? '<p class="pmem-s no">' + (PT ? 'O último pedido não foi aprovado. ' : 'Your last request was not approved. ') + esc(q.resposta || '') + '</p>' : '') +
        '<details><summary>' + (PT ? 'Não achei o código, quero mandar um print' : 'I cannot find the code, I want to send a screenshot') + '</summary><form class="pmem-p" novalidate><label for="pmk">' + (PT ? 'O seu canal no YouTube' : 'Your YouTube channel') + '</label><input id="pmk" maxlength="31" autocomplete="off" placeholder="@seucanal" value="' + esc(q ? q.canal : '') + '"><label for="pmf">' + (PT ? 'Print da tela de membro, com o seu nome aparecendo' : 'Screenshot of the membership screen with your name showing') + '</label><input id="pmf" type="file" accept="image/*"><p class="count">' + (PT ? 'Só a equipe vê o print, e ele é apagado depois da conferência. Esconda dados de pagamento.' : 'Only the team sees it, and it is deleted after the check. Hide any payment details.') + '</p><button type="submit" class="cta ghost">' + (PT ? 'Mandar para conferir' : 'Send for review') + '</button><p class="cmsg" role="status"></p></form></details>');
      el.appendChild(x);
      var f1 = x.querySelector('.pmem-c'), f2 = x.querySelector('.pmem-p');
      if(f1) f1.addEventListener('submit', function(e){ e.preventDefault(); var m = f1.querySelector('.cmsg'), k = f1.querySelector('input').value.trim(), bt = f1.querySelector('button'); if(k.length < 5){ status(m, PT ? 'Digite o código inteiro.' : 'Type the whole code.', 'err'); return; } bt.disabled = true; sb.rpc('usar_codigo', {codigo_: k}).then(function(r){ bt.disabled = false; var d = r.data || {}; if(d.ok){ diz(d.canal === 'dc' ? (PT ? 'Fundo Explosão de cores liberado!' : 'Color burst background unlocked!') : PT ? 'Selo de assinante liberado!' : 'Member badge unlocked!'); loadMe().then(refreshAll); return; } status(m, d.erro === 'muitas' ? (PT ? 'Muitas tentativas hoje. Tente amanhã.' : 'Too many tries today. Try again tomorrow.') : d.erro === 'usado' ? (PT ? 'Você já usou este código. O próximo sai no mês que vem.' : 'You already used this code. The next one comes out next month.') : d.erro ? (PT ? 'Este código não vale. Confira na aba de membros do canal.' : 'That code is not valid. Check the members tab on the channel.') : TX.error, 'err'); }); });
      if(f2) f2.addEventListener('submit', function(e){ e.preventDefault(); var m = f2.querySelector('.cmsg'), k = f2.querySelector('#pmk').value.trim().replace(/^.*youtube\.com\//, '').replace(/^@?/, '@'), fl = f2.querySelector('#pmf').files[0], bt = f2.querySelector('button'); if(!/^@[A-Za-z0-9._-]{3,30}$/.test(k)){ status(m, PT ? 'Escreva o canal como aparece no YouTube, com arroba.' : 'Type your channel as shown on YouTube, with the @.', 'err'); return; } if(!fl){ status(m, PT ? 'Escolha o print.' : 'Pick the screenshot.', 'err'); return; } bt.disabled = true; status(m, PT ? 'Enviando...' : 'Sending...');
        encolhe(fl, 1200, 300000).then(function(o){ return sb.rpc('pedir_membro', {canal_: k, prova_: o.url}); }).then(function(r){ if(r.error) throw r.error; diz(PT ? 'Pedido enviado para a equipe' : 'Request sent to the team'); channelCard(el); }).catch(function(er){ bt.disabled = false; status(m, PT && /canal|horas|selo/.test(er.message || '') ? er.message : (PT ? 'Não deu para enviar. Tente com outra imagem.' : 'Could not send it. Try another image.'), 'err'); }); });
    }, function(){});
  }
  onReady(function(){ document.querySelectorAll('[data-ytcard]').forEach(channelCard); });

  // montador de avatar v4: manequim desenhado + cabelo, tudo em imagem
  var ab = document.getElementById('avbuilder');
  if(ab && window.PDHAV && window.PDHAV.V === 6){
    var A = window.PDHAV, DKEY = 'pdh-avatar-rascunho7', cfg = null, dirty = false, tabI = 0, fromDraft = false, view = 'full';
    try{ localStorage.removeItem('pdh-avatar-rascunho6'); var dr = JSON.parse(localStorage.getItem(DKEY) || 'null'); if(dr && dr.c && dr.c.v === 6 && Date.now() - dr.t < 7 * 864e5){ cfg = A.clean(dr.c); fromDraft = true; dirty = true; } }catch(_){}
    if(!cfg) cfg = A.clean(A.DEF);
    var SEC = (location.search.match(/[?&]secao=([a-z]+)/) || [])[1], BN = null, DOIS = null, LADO = /[?&]lado=d/.test(location.search) ? 'd' : 'e'; if(SEC){ fromDraft = false; dirty = false; }
    var TABS4 = [PT ? 'Corpo e pele' : 'Body and skin', PT ? 'Cabelo' : 'Hair', PT ? 'Rosto' : 'Face', PT ? 'Olhos' : 'Eyes', PT ? 'Nariz' : 'Nose', PT ? 'Boca' : 'Mouth', PT ? 'Barba' : 'Beard', PT ? 'Roupa' : 'Top', PT ? 'Calças' : 'Pants', PT ? 'Acessórios' : 'Headwear', PT ? 'Fundo' : 'Background', PT ? 'Mascote' : 'Mascot', PT ? 'Emblema e aura' : 'Emblem and aura', PT ? 'Conjuntos' : 'Full sets'], TABK = [null, 'cabelo', 'rosto', 'olhos', 'nariz', 'boca', 'barba', 'roupa', 'calca', 'acessorio', 'fundo', 'mascote', 'emb', 'conj'];
    ab.innerHTML = '<div class="abwrap v4 palc"><div class="abstage"><div class="abview" role="group" aria-label="' + (PT ? 'Visualização' : 'View') + '"><button type="button" data-view="full" aria-pressed="true">' + (PT ? 'Corpo inteiro' : 'Full body') + '</button><button type="button" data-view="head" aria-pressed="false">' + (PT ? 'Foto de perfil' : 'Profile picture') + '</button></div><div class="abprev v4"></div><div class="abmini">' + ['big" data-mini', '" data-mini2', 'sm" data-mini3'].map(function(x){ return '<span class="mold m-fan"><span class="cav pavw ' + x + '></span></span>'; }).join('') + '</div><div class="ablist" data-trava hidden></div>' +
      '<div class="abacts"><button type="button" class="cta" data-save>' + TX2.abSave + '</button><button type="button" class="cta ghost" data-rand>' + TX2.abRandom + '</button><button type="button" class="cta ghost" data-reset>' + TX2.abReset + '</button><button type="button" class="cta ghost" data-dl>' + TX2.abDownload + '</button></div><p class="cmsg" role="status"></p></div>' +
      '<div class="abpanel"><div class="ctabs abtabs" role="tablist">' + TABS4.map(function(t, i){ return '<button type="button" role="tab" id="abt' + i + '" aria-controls="abp" aria-selected="' + (i === 0) + '"' + (i ? ' tabindex="-1"' : '') + '><span class="abi" aria-hidden="true"></span><b>' + esc(t) + '</b></button>'; }).join('') + '</div><div id="abp" role="tabpanel" aria-labelledby="abt0"></div></div></div>';
    var prev = ab.querySelector('.abprev'), pnl = ab.querySelector('#abp'), msg = ab.querySelector('.cmsg');
    // o guerreiro em pé no palco 3D; o fundo escolhido vira o cenário. A aura e o anel seguem o nível da pessoa
    function setView(v){
      view = v; prev.classList.toggle('head', v === 'head'); ab.querySelectorAll('[data-view]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.view === v); });
      if(v === 'head'){ prev.innerHTML = A.svg(cfg, {label: TX2.abPreview, bust: true, big: true}); return; }
      var li = myProf ? aura(euCom()) : 1, g = {}, f = cfg.fundo ? +cfg.fundo.slice(1) : -1; for(var q in cfg) g[q] = cfg[q]; g.fundo = '';
      prev.style.setProperty('--cor', STOPS[li].cor); prev.className = prev.className.replace(/ n\d/, '') + ' n' + li;
      if(!prev.querySelector('.luta')) prev.innerHTML = '<div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div><div class="abf" aria-hidden="true"></div><div class="luta"><span class="aura" aria-hidden="true"></span><img class="chao" alt="" width="1120" height="444"><span class="pfig"></span></div>';
      var im = prev.querySelector('.chao'), u = ROOT + 'assets/av/arena' + li + '.webp', bf = prev.querySelector('.abf'); if(im.getAttribute('src') !== u) im.src = u;
      bf.hidden = f < 0; if(f >= 0) bf.style.backgroundPosition = (f % 4 * 100 / 3) + '% ' + (Math.floor(f / 4) * 50) + '%';
      prev.querySelector('.pfig').innerHTML = A.svg(g, {label: TX2.abPreview, big: true});
    }
    // cada categoria mostra a peça que a pessoa está usando agora
    function icones(){
      var t = ab.querySelectorAll('.abi'), sem = {}; for(var q in cfg) sem[q] = cfg[q]; sem.fundo = ''; sem.mascote = '';
      t.forEach(function(el, i){
        var k = TABK[i], h = '';
        if(k === 'emb'){ var e = papel(euCom()); h = e === 'sem' ? '<i class="emb e-sem"></i>' : emb(e); }
        else if(k === 'conj') h = ['t1', 'adm'].map(function(s){ return A.svg(Object.assign(A.vestir(s, cfg), {fundo: '', mascote: ''}), {mini: true}); }).join('');
        else if(k === 'fundo') h = cfg.fundo ? '<i class="abfi" style="background-position:' + (+cfg.fundo.slice(1) % 4 * 100 / 3) + '% ' + (Math.floor(+cfg.fundo.slice(1) / 4) * 50) + '%"></i>' : '<i class="abfi vazio"></i>';
        else if(k === 'mascote') h = A.svg(Object.assign({}, sem, {mascote: cfg.mascote || 'm0'}), {mini: true});
        else if(/^(rosto|olhos|nariz|boca|barba)$/.test(k)) h = A.svg(Object.assign({}, sem, {cabelo: 'h0', acessorio: ''}), {bust: true, rosto: true});
        else if(/^(cabelo|acessorio)$/.test(k)) h = A.svg(k === 'cabelo' ? Object.assign({}, sem, {acessorio: ''}) : sem, {bust: true});
        else h = A.svg(k ? sem : Object.assign({}, sem, {cabelo: 'h0', acessorio: '', roupa: '', calca: 'c0'}), {mini: true});
        el.className = 'abi i-' + (k || 'corpo') + (k === 'mascote' && !cfg.mascote ? ' vazio' : ''); if(el.dataset.h !== h){ el.dataset.h = h; el.innerHTML = h; }
      });
    }
    ab.querySelectorAll('[data-view]').forEach(function(b){ b.addEventListener('click', function(){ setView(b.dataset.view); }); });
    var LOCKS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10Zm2.4 0h5.2V7a2.6 2.6 0 0 0-5.2 0Z"/></svg>';
    var EU = {admin: false, apoiador: false, pos: 0, itens: []};
    function euCom(){ var o = {}; for(var q in myProf || {}) o[q] = myProf[q]; o.avatar_cfg = cfg; return o; }
    function trava(){
      var L = A.locked(cfg, EU), el = ab.querySelector('[data-trava]'); el.hidden = !L.length;
      if(L.length) el.innerHTML = '<p><b>' + (PT ? 'Você está experimentando itens exclusivos:' : 'You are trying exclusive items:') + '</b></p><ul>' + L.map(function(x){ return '<li>' + emb(x.req === 'a' ? 'apo' : x.req) + '<span>' + esc(x.n) + ' <small>' + esc(A.reqLabel(x.req)) + '</small></span></li>'; }).join('') + '</ul><p class="crow"><button type="button" class="cta ghost" data-livre>' + (PT ? 'Trocar por itens livres' : 'Swap for free items') + '</button>' + (L.some(function(x){ return x.req === 'a'; }) ? '<a class="cta ghost" href="https://www.youtube.com/' + (CFG.yt || '@rafapro1') + '/join" target="_blank" rel="noopener">' + TX2.abBeMember + '</a>' : '') + (L.some(function(x){ return x.req === 'd'; }) ? '<a class="cta ghost" href="#discord">' + (PT ? 'Liberar com o Discord' : 'Unlock with Discord') + '</a>' : '') + '</p>';
      return L;
    }
    pnl.addEventListener('click', function(e){ var b = e.target.closest('[data-conj]'); if(!b) return; cfg = A.vestir(b.dataset.conj, cfg); dirty = true; draw(); });
    ab.addEventListener('click', function(e){ if(e.target.closest('[data-livre]')){ cfg = A.strip(cfg, EU); dirty = true; draw(); panel(); } });
    function draw(){
      setView(view); icones(); trava(); if(myProf) ab.querySelectorAll('.abmini .mold').forEach(function(m){ m.className = 'mold m-' + papel(euCom()); });
      ['[data-mini]', '[data-mini2]', '[data-mini3]'].forEach(function(q, i){ ab.querySelector(q).innerHTML = A.svg(cfg, {bust: true, big: !i}); });
      try{ if(dirty && !SEC) localStorage.setItem(DKEY, JSON.stringify({c: cfg, u: myProf ? myProf.id : dr && dr.u || null, t: Date.now()})); }catch(_){}
    }
    function opt(cat, id, look, label){
      var rq = A.req(cat, id, cfg.sexo), ok = A.canUse(rq, EU, cat + ':' + id);
      if(rq) look += '<span class="ablock">' + emb(rq === 'a' ? 'apo' : rq) + '</span>';
      return '<label class="abopt' + (rq ? ' excl x-' + rq : '') + (ok ? '' : ' locked') + '"><input type="radio" name="ab-' + cat + '" value="' + esc(id) + '"' + (cfg[cat] === id ? ' checked' : '') + '>' + look + '<span class="abn">' + esc(label) + (rq ? '<small>' + (ok ? '' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10Zm2.4 0h5.2V7a2.6 2.6 0 0 0-5.2 0Z"/></svg>') + esc(A.reqLabel(rq)) + '</small>' : '') + '</span></label>';
    }
    function panel(){
      pnl.setAttribute('aria-labelledby', 'abt' + tabI);
      var html = '';
      if(tabI === 0){
        html += '<fieldset class="abset"><legend>' + esc(A.CAT.sexo.n) + '</legend><div class="abopts">' + A.CAT.sexo.o.map(function(o){ var t = {v: 6, sexo: o.id, pele: cfg.pele, cabelo: 'h0'}; return opt('sexo', o.id, '<span class="abthumb tall">' + A.svg(t, {mini: true}) + '</span>', o.n); }).join('') + '</div></fieldset>';
        html += '<fieldset class="abset colors"><legend>' + esc(A.CAT.pele.n) + '</legend><div class="abopts">' + A.CAT.pele.o.map(function(o){ return opt('pele', o.id, '<span class="abswatch" style="background:' + A.CAT.pele.color[o.id] + '"></span>', o.n); }).join('') + '</div></fieldset>';
      } else if(TABK[tabI] === 'emb'){
        var eu = euCom(), meus = cats(eu), qual = papel(eu), NE = {sem: [PT ? 'Sem emblema' : 'No emblem', PT ? 'Só o seu guerreiro, sem moldura' : 'Just your fighter, no frame'], fan: [PT ? 'Guerreiro' : 'Fighter', PT ? 'Livre para todos' : 'Free for everyone'], t3: ['Top 3', PT ? 'Terceiro do ranking geral' : 'Third in the all-time ranking'], t2: ['Top 2', PT ? 'Segundo do ranking geral' : 'Second in the all-time ranking'], t1: ['Top 1', PT ? 'Primeiro do ranking geral' : 'First in the all-time ranking'], apo: [PT ? 'Assinante' : 'Member', PT ? 'Membros do canal' : 'Channel members'], adm: ['Admin', PT ? 'Só administradores' : 'Admins only']};
        html += '<p class="abnote">' + (PT ? 'O emblema aparece ao lado do seu nome e a moldura fica em volta da sua foto. Escolha qual mostrar entre os que você tem, ou não mostre nenhum. A aura acompanha a sua escolha.' : 'The emblem shows next to your name and the frame goes around your picture. Pick which one to show from those you have, or show none. Your aura follows your choice.') + '</p>' + (myProf ? '<div class="embv">' + avatar(eu, 'big') + '<div><b>' + esc(myProf.apelido) + '</b>' + selos(eu, true) + '</div></div>' : '') +
          '<fieldset class="abset"><legend>' + (PT ? 'Emblema e moldura' : 'Emblem and frame') + '</legend><div class="embs">' + ['sem', 'fan', 't3', 't2', 't1', 'apo', 'adm'].map(function(k){ var pode = k === 'sem' || meus.indexOf(k) >= 0; return '<label class="embo c-' + k + (pode ? '' : ' nao') + '"><input type="radio" name="ab-emb" value="' + k + '"' + (qual === k ? ' checked' : '') + (pode ? '' : ' disabled') + '>' + (k === 'sem' ? '<i class="emb e-sem" aria-hidden="true"></i>' : emb(k)) + '<span><b>' + NE[k][0] + '</b><small>' + (pode ? '' : LOCKS) + NE[k][1] + '</small></span></label>'; }).join('') + '</div></fieldset>';
        if(myProf){ var LI = lvIndex(poder(myProf)), qa = cfg.aura || ''; html += '<fieldset class="abset"><legend>' + (PT ? 'Cor da aura' : 'Aura color') + '</legend><div class="aurs"><label class="auo auto"><input type="radio" name="ab-aura" value=""' + (qa ? '' : ' checked') + '><i aria-hidden="true"></i><span>' + (PT ? 'Combinar com o emblema' : 'Match the emblem') + '</span></label>' +
          STOPS.map(function(s, n){ if(n === 6 && !myProf.admin) return ''; var ok = myProf.admin || n <= LI; return '<label class="auo' + (ok ? '' : ' nao') + '" style="--c:' + s.cor + '"><input type="radio" name="ab-aura" value="n' + n + '"' + (qa === 'n' + n ? ' checked' : '') + (ok ? '' : ' disabled') + '><i aria-hidden="true"></i><span>' + (PT ? ['Verde', 'Laranja', 'Dourada', 'Vermelha', 'Azul', 'Prateada', 'Roxa'] : ['Green', 'Orange', 'Golden', 'Red', 'Blue', 'Silver', 'Purple'])[n] + (ok ? '' : '<small>' + LOCKS + (PT ? LEVELS[n][1] : LEVELS[n][2]) + '</small>') + '</span></label>'; }).join('') + '</div></fieldset>'; }
      } else if(TABK[tabI] === 'conj'){
        html += '<p class="abnote abexcl">' + (PT ? 'Cada conjunto combina com a moldura, o cartão do perfil e o emblema da categoria. Clique para vestir inteiro; depois dá para trocar peça por peça.' : 'Each set matches the frame, profile card and emblem of its category. Click to wear it all; you can still swap pieces after.') + '</p><div class="conjs">' + A.SETS.map(function(s){
          var rq = {fan: null, apo: 'a'}[s.k]; if(rq === undefined) rq = s.k; var ok = A.canUse(rq, EU);
          return '<button type="button" class="conj c-' + s.k + '" data-conj="' + s.k + '"><span class="cjv">' + A.svg(A.vestir(s.k, cfg), {mini: true}) + '</span><span class="cjt">' + emb(s.k) + '<b>' + esc(s[cfg.sexo].nome || s.n) + '</b><small>' + (rq ? (ok ? '' : LOCKS) + esc(A.reqLabel(rq)) : (PT ? 'Livre para todos' : 'Free for everyone')) + '</small></span></button>';
        }).join('') + '</div>';
      } else {
        var k = TABK[tabI], C = A.CAT[k];
        if(k === 'barba' && cfg.sexo === 'F') html += '<p class="abnote">' + (PT ? 'As barbas e bigodes são do corpo masculino. Troque em "Corpo e pele" para usar.' : 'Beards and mustaches are for the male body. Switch it under "Body and skin" to use them.') + '</p>';
        else {
          if(k === 'rosto') html += '<p class="abnote">' + (PT ? 'Rosto pronto já vem completo. Para criar uma expressão só sua, escolha olhos, nariz e boca nas próximas abas; eles encaixam em qualquer combinação.' : 'A ready face is complete. To make your own expression, pick eyes, nose and mouth in the next tabs; any mix fits together.') + '</p>';
          if(k === 'acessorio') html += '<p class="abnote">' + (PT ? 'O cabelo se adapta ao acessório: com boné e chapéu aparecem a franja e as laterais, com capacete aparece só o comprimento.' : 'Your hair adapts to the headwear: caps and hats show your bangs and sides, helmets show only the length.') + '</p>';
          if(C.byGender[cfg.sexo].some(function(o){ return A.req(k, o.id, cfg.sexo); })) html += '<p class="abnote abexcl">' + (EU.admin ? (PT ? 'Você é administrador: todos os itens estão liberados.' : 'You are an admin: every item is unlocked.') : (PT ? 'Itens com emblema se conquistam: Passe do Guerreiro, cápsula diária, Torneio do Poder, Top 1, 2 e 3 do ranking geral ou assinatura do canal. Dá para experimentar todos; para salvar, é preciso ter conquistado.' : 'Items with an emblem are earned: daily capsule, Tournament of Power, all-time Top 1, 2 and 3, or a channel membership. Try any of them on; to save, you need to have earned it.')) + '</p>';
          html += '<fieldset class="abset"><legend>' + esc(C.n) + '</legend><div class="abopts hairs">' + C.byGender[cfg.sexo].map(function(o){ var t = {}; for(var q in cfg) t[q] = cfg[q]; t[k] = o.id; var perto = /^(rosto|olhos|nariz|boca|barba)$/.test(k); if(perto){ t.cabelo = 'h0'; t.acessorio = ''; } if(k === 'cabelo') t.acessorio = ''; if(k !== 'fundo') t.fundo = ''; if(k !== 'mascote') t.mascote = ''; if(/^(olhos|nariz|boca)$/.test(k)) t.rosto = ''; if(k === 'rosto'){ t.olhos = ''; t.nariz = ''; t.boca = ''; t.barba = ''; } return opt(k, o.id, /^(roupa|calca|fundo|mascote)$/.test(k) ? '<span class="abthumb tall">' + A.svg(t, {mini: true}) + '</span>' : '<span class="abthumb">' + A.svg(t, {bust: true, rosto: perto}) + '</span>', o.n); }).join('') + '</div></fieldset>';
        }
      }
      pnl.innerHTML = html;
    }
    pnl.addEventListener('change', function(e){
      var i = e.target; if(!i.name || i.name.indexOf('ab-') !== 0) return;
      var cat = i.name.slice(3); cfg[cat] = i.value; if(cat === 'emb') cfg.aura = ''; if(/^(emb|aura)$/.test(cat)) view = 'full'; if(cat === 'rosto' && i.value){ cfg.olhos = ''; cfg.boca = ''; cfg.nariz = ''; } if(/^(olhos|boca|nariz)$/.test(cat) && i.value && cfg.rosto){ cfg.rosto = ''; if(!cfg.olhos) cfg.olhos = 'e10'; if(!cfg.nariz) cfg.nariz = 'n0'; if(!cfg.boca) cfg.boca = cfg.sexo === 'M' ? 'k2' : 'k2'; } cfg = A.clean(cfg); dirty = true;
      draw(); var y = pnl.scrollTop; panel(); pnl.scrollTop = y;
      var el = pnl.querySelector('[name="ab-' + cat + '"][value="' + i.value + '"]'); if(el) el.focus({preventScroll: true});
    });
    var tabs = ab.querySelectorAll('[role=tab]');
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ tabI = i; tabs.forEach(function(x, j){ x.setAttribute('aria-selected', j === i); x.tabIndex = j === i ? 0 : -1; }); panel(); pnl.scrollTop = 0; });
      t.addEventListener('keydown', function(e){ var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if(!d) return; e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); });
    });
    ab.querySelector('[data-rand]').addEventListener('click', function(){ var em0 = cfg.emb, au0 = cfg.aura; cfg = A.random(); if(em0) cfg.emb = em0; if(au0) cfg.aura = au0; dirty = true; draw(); panel(); });
    ab.querySelector('[data-reset]').addEventListener('click', function(){ if(SEC && BN){ cfg = A.clean(Object.assign({v: 6}, (DOIS && LADO === 'd' ? BN[SEC].d : BN[SEC]).c)); dirty = true; draw(); panel(); return; } cfg = A.clean(myProf && myProf.avatar_cfg && myProf.avatar_cfg.v >= 4 ? myProf.avatar_cfg : A.DEF); dirty = false; try{ localStorage.removeItem(DKEY); }catch(_){} status(msg, ''); draw(); panel(); });
    ab.querySelector('[data-dl]').addEventListener('click', function(){
      A.render(cfg, {size: 1200, bust: view === 'head'}).then(function(cv){ cv.toBlob(function(b){ var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'meu-avatar-pro-dragon-hub.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500); }, 'image/png'); });
    });
    ab.querySelector('[data-save]').addEventListener('click', function(){
      if(!sb) return;
      if(!myProf){ status(msg, TX2.abLogin, 'err'); setTimeout(goLogin, 1400); return; }
      if(trava().length){ status(msg, TX2.abNeedApo, 'err'); return; }
      var b = this; b.disabled = true;
      if(SEC && BN && myProf.admin){ status(msg, PT ? 'Montando a imagem...' : 'Building the image...');
        if(DOIS) DOIS[LADO] = A.clean(cfg); var g1 = DOIS ? DOIS.e : A.clean(cfg);
        monta(SEC, g1, DOIS && DOIS.d).then(function(im){ return sb.from('secoes').upsert({secao: SEC, cfg: DOIS ? Object.assign({}, g1, {dir: DOIS.d}) : g1, img: im, em: new Date().toISOString()}); }).then(function(r){ if(r.error) throw r.error; b.disabled = false; dirty = false; window.PDHC.limpaBonecos(); status(msg, PT ? 'Pronto! O boneco novo já está no site.' : 'Done! The new fighter is live.', 'ok'); msg.insertAdjacentHTML('beforeend', ' <a class="cta" href="' + ROOT + CFG.painel + '#bonecos">' + (PT ? 'Voltar ao painel' : 'Back to the panel') + '</a>'); }).catch(function(){ b.disabled = false; status(msg, TX2.abErr, 'err'); }); return; }
      sb.from('profiles').update({avatar_cfg: A.clean(cfg)}).eq('id', myProf.id).then(function(r){
        b.disabled = false;
        if(r.error){ status(msg, TX2.abErr, 'err'); return; }
        dirty = false; try{ localStorage.removeItem(DKEY); localStorage.setItem('pdh-mudei', Date.now()); }catch(_){}
        status(msg, TX2.abSaved, 'ok'); msg.insertAdjacentHTML('beforeend', ' <a class="cta" href="' + ROOT + CFG.profile + '">' + (PT ? 'Ver meu perfil' : 'See my profile') + '</a>'); loadMe().then(refreshAll);
      });
    });
    window.addEventListener('beforeunload', function(e){ if(dirty && myProf){ e.preventDefault(); e.returnValue = TX2.abUnsaved; } });
    draw(); panel();
    onReady(function(){ if(myProf){ EU = {admin: !!myProf.admin, apoiador: !!myProf.apoiador, pos: TOPOK ? TOP[myProf.id] || 0 : undefined, itens: myProf.itens || []}; } if(fromDraft && myProf && ((dr.u && dr.u !== myProf.id) || JSON.stringify(A.clean(myProf.avatar_cfg || {})) === JSON.stringify(cfg))){ fromDraft = false; dirty = false; try{ localStorage.removeItem(DKEY); }catch(_){} } if(fromDraft) status(msg, PT ? 'Continuando de onde você parou. Este avatar ainda não foi salvo; clique em Recomeçar para voltar ao que está no seu perfil.' : 'Picking up where you left off. This avatar is not saved yet; click Start over to go back to the one on your profile.'); if(myProf && !fromDraft) cfg = A.clean(myProf.avatar_cfg && myProf.avatar_cfg.v >= 4 ? myProf.avatar_cfg : (myProf.avatar_cfg || A.seed(myProf.id))); draw(); panel(); });
    if(SEC) onReady(function(){
      if(!myProf || !myProf.admin){ SEC = null; return; }
      Promise.all([fetch(ROOT + 'assets/bonecos.json?v=' + CFG.v).then(function(r){ return r.json(); }), sb.from('secoes').select('cfg').eq('secao', SEC).maybeSingle()]).then(function(r){
        BN = r[0]; if(!BN[SEC]){ SEC = null; return; } var gv = r[1].data && r[1].data.cfg; cfg = A.clean(Object.assign({v: 6}, gv || BN[SEC].c)); dirty = false; view = 'full';
        if(BN[SEC].d){   // seção com dois guerreiros: um botão para cada lado, e salvar grava os dois
          DOIS = {e: cfg, d: A.clean(Object.assign({v: 6}, (gv && gv.dir) || BN[SEC].d.c))}; cfg = DOIS[LADO];
          var ld = document.createElement('div'); ld.className = 'abview ablado'; ld.setAttribute('role', 'group'); ld.setAttribute('aria-label', PT ? 'Qual guerreiro' : 'Which fighter');
          ld.innerHTML = [['e', PT ? 'Guerreiro da esquerda' : 'Left fighter'], ['d', PT ? 'Guerreiro da direita' : 'Right fighter']].map(function(x){ return '<button type="button" data-lado="' + x[0] + '" aria-pressed="' + (LADO === x[0]) + '">' + x[1] + '</button>'; }).join(''); ab.parentNode.insertBefore(ld, ab);
          ld.addEventListener('click', function(ev){ var b = ev.target.closest('[data-lado]'); if(!b || b.dataset.lado === LADO) return; DOIS[LADO] = A.clean(cfg); LADO = b.dataset.lado; cfg = DOIS[LADO]; ld.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); draw(); panel(); });
        } ab.querySelector('[data-save]').textContent = PT ? 'Salvar no site' : 'Save to the site'; ab.querySelector('[data-reset]').textContent = PT ? 'Voltar ao original' : 'Back to the original'; ab.classList.add('dasec');
        var h = document.querySelector('.pagehead h1,.pagehead h2'); if(h) h.textContent = (PT ? 'Boneco da seção: ' : 'Section fighter: ') + SEC.charAt(0).toUpperCase() + SEC.slice(1); draw(); panel();
      });
    });
  }
  // palco da seção (assets/av/pb-*.webp) com o boneco novo em cima, no mesmo tamanho e lugar do original
  function monta(k, cfg, dir){
    var S = BN[k], T = S.p, A = window.PDHAV, L = [[cfg, S.p, false]]; if(S.d && dir) L.push([dir, S.d.p, true]);
    return Promise.all([new Promise(function(ok, nao){ var i = new Image(); i.onload = function(){ ok(i); }; i.onerror = nao; i.src = ROOT + 'assets/av/pb-' + (S.palco || k) + '.webp'; })].concat(L.map(function(x){ var g = A.clean(x[0]); g.fundo = ''; return A.render(g, {size: 900, noBg: true}); }))).then(function(r){
      var cv = document.createElement('canvas'), q; cv.width = T[3]; cv.height = T[4]; q = cv.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(r[0], 0, 0, T[3], T[4]);
      L.forEach(function(it, n){
        var B = it[1], f = r[n + 1], d = f.getContext('2d').getImageData(0, 0, f.width, f.height).data, x0 = f.width, y0 = f.height, x1 = 0, y1 = 0; for(var y = 0; y < f.height; y += 2) for(var x = 0; x < f.width; x += 2) if(d[(y * f.width + x) * 4 + 3] > 16){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
        var w = x1 - x0 + 2, h = y1 - y0 + 2, a = Math.min(B[2], B[1]), l = w * a / h; q.save(); q.translate(B[0], B[1] - a); if(it[2]) q.scale(-1, 1); q.drawImage(f, x0, y0, w, h, -l / 2, 0, l, a); q.restore();   // o da direita olha para o da esquerda
      });
      for(var z = .88; z > .3; z -= .12){ var u = cv.toDataURL('image/webp', z); if(u.length < 290000) return u; } throw Error('grande');
    });
  }
  // capa: palpite do próximo episódio ao lado da contagem. Sem rodada aberta, o espaço some
  var ec = document.querySelector('[data-palpite]');
  if(ec){
    var palpite = function(){
      sb.from('bolao').select('*').order('fecha_em', {ascending: false}).limit(8).then(function(r){
        var ab1 = (r.data || []).filter(function(x){ return x.resposta == null && new Date(x.fecha_em).getTime() > Date.now(); }), x = ab1[ab1.length - 1]; ec.hidden = !x; var eb = document.querySelector('[data-palpite-b]'); if(eb) eb.hidden = !x; if(!x) return;
        Promise.all([sb.rpc('bolao_contagem', {rodadas: [x.id]}), myProf ? sb.from('palpites').select('rodada,opcao').eq('usuario', me.id) : Promise.resolve({data: []})]).then(function(q){
          var n = {}, tot = 0, my = null; (q[0].data || []).forEach(function(z){ if(z.rodada === x.id){ n[z.opcao] = +z.n; tot += +z.n; } }); (q[1].data || []).forEach(function(z){ if(z.rodada === x.id) my = z.opcao; });
          ec.innerHTML = '<h3>' + esc(PT ? x.pergunta_pt : x.pergunta_en) + '</h3><div class="bops">' + (PT ? x.opcoes_pt : x.opcoes_en).map(function(o, i){ var pc = tot ? Math.round((n[i] || 0) / tot * 100) : 0; return '<button type="button" class="bop' + (my === i ? ' mine' : '') + '" data-op="' + i + '"' + (my == null ? '' : ' disabled') + '><span class="bbar" style="width:' + (my == null ? 0 : pc) + '%"></span><span class="bt">' + esc(o) + '</span>' + (my == null ? '' : '<b>' + pc + '%</b>') + '</button>'; }).join('') + '</div><p>' + (my == null ? (PT ? 'Quem acertar ganha <b>50 pontos</b>.' : 'Get it right and win <b>50 points</b>.') : (PT ? 'Palpite registrado. O resultado sai depois do episódio.' : 'Your pick is in. The result comes after the episode.')) + '</p>';
          ec.querySelectorAll('[data-op]').forEach(function(b){ b.addEventListener('click', function(){ if(!myProf){ goLogin(); return; } b.disabled = true; sb.from('palpites').insert({rodada: x.id, usuario: me.id, opcao: +b.dataset.op}).then(palpite); }); });
        });
      });
    };
    onReady(palpite); refreshers.push(palpite);
  }
  // foto menor antes de mandar: desenha de novo num quadro, o que também tira a localização e outros dados do arquivo
  function encolhe(f, lado, bytes){
    return new Promise(function(ok, nao){ var i = new Image(), u = URL.createObjectURL(f); i.onload = function(){ URL.revokeObjectURL(u); ok(i); }; i.onerror = function(){ nao(Error('imagem')); }; i.src = u; }).then(function(i){
      var k = Math.min(1, lado / Math.max(i.naturalWidth, i.naturalHeight)), cv = document.createElement('canvas'), q = .82, url;
      function pinta(){ cv.width = Math.max(1, Math.round(i.naturalWidth * k)); cv.height = Math.max(1, Math.round(i.naturalHeight * k)); var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(i, 0, 0, cv.width, cv.height); }
      pinta();
      for(var n = 0; n < 12; n++){ url = cv.toDataURL('image/webp', q); if(url.indexOf('data:image/webp') !== 0) url = cv.toDataURL('image/jpeg', q); if(url.length * .75 <= bytes) break; if(q > .5) q -= .12; else { k *= .8; pinta(); } }
      if(url.length * .75 > bytes) throw Error('imagem'); var by = atob(url.split(',')[1]), ar = new Uint8Array(by.length); for(n = 0; n < by.length; n++) ar[n] = by.charCodeAt(n); var tp = url.slice(5, url.indexOf(';'));
      return {url: url, blob: new Blob([ar], {type: tp}), ext: tp === 'image/webp' ? 'webp' : 'jpg', w: cv.width, h: cv.height};
    });
  }

  // @menção: ao digitar arroba e duas letras, sugere quem existe
  var arT = null, arB = null; function arFecha(){ if(arB){ arB.remove(); arB = null; } }
  document.addEventListener('input', function(e){
    var ta = e.target; if(!ta.matches || !ta.matches('.cform textarea, .perg textarea') || !sb || !myProf) return;
    clearTimeout(arT); var m = ta.value.slice(0, ta.selectionStart).match(/(^|\s)@([\wÀ-ÿ.\-]{2,24})$/); if(!m){ arFecha(); return; }
    arT = setTimeout(function(){ gente(m[2].replace(/_/g, ' '), 6).then(function(r){
      arFecha(); var l = r.filter(function(x){ return x.id !== me.id; }); if(!l.length || !ta.isConnected) return;
      arB = document.createElement('div'); arB.className = 'arrl'; arB.setAttribute('role', 'group'); arB.setAttribute('aria-label', PT ? 'Mencionar' : 'Mention');
      arB.innerHTML = l.map(function(x){ return '<button type="button" data-n="' + esc(x.apelido.replace(/ /g, '_')) + '">' + avatar(x, 'sm') + '<span>' + esc(x.apelido) + '</span></button>'; }).join(''); ta.after(arB);
      arB.addEventListener('click', function(ev){ var bt = ev.target.closest('button'); if(!bt) return; var p = ta.selectionStart, an = ta.value.slice(0, p).replace(/@[\wÀ-ÿ.\-]*$/, '@' + bt.dataset.n + ' '); ta.value = an + ta.value.slice(p); arFecha(); ta.focus(); ta.selectionStart = ta.selectionEnd = an.length; });
    }); }, 260);
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') arFecha(); });

  // boneco da abertura de cada seção: o painel troca, a imagem pronta vem do banco e fica guardada no aparelho
  function bonecos(raiz){
    (raiz || document).querySelectorAll('img[src*="av/ab-"],img[data-ab]').forEach(function(im){ var k = im.dataset.ab || im.src.match(/ab-([a-z]+)\.webp/)[1], g = null; try{ g = JSON.parse(localStorage.getItem('pdh-sec-' + k) || 'null'); }catch(_){} if(!im.dataset.ab){ im.dataset.ab = k; im.dataset.or = im.getAttribute('src'); } var q = g && g.e > '2026-12-28T05' && /^data:image\/(webp|png);base64,/.test(g.i) ? g.i : im.dataset.or; if(im.getAttribute('src') !== q) im.src = q; });
  }
  bonecos();
  onReady(function(){
    var ks = {}; document.querySelectorAll('img[data-ab]').forEach(function(x){ ks[x.dataset.ab] = 1; }); if(!Object.keys(ks).length) return;
    try{ if(Date.now() - (+sessionStorage.getItem('pdh-secs') || 0) < 3e5) return; }catch(_){}
    sb.from('secoes').select('secao,em').then(function(r){
      if(r.error) return; var tem = {}, quer = []; (r.data || []).forEach(function(x){ tem[x.secao] = x.em; });
      Object.keys(ks).forEach(function(k){ var g = null; try{ g = JSON.parse(localStorage.getItem('pdh-sec-' + k) || 'null'); }catch(_){} if(!tem[k]){ if(g) localStorage.removeItem('pdh-sec-' + k); } else if(!g || g.e !== tem[k]) quer.push(k); });
      (quer.length ? sb.from('secoes').select('secao,em,img').in('secao', quer) : Promise.resolve({data: []})).then(function(q){ (q.data || []).forEach(function(x){ try{ localStorage.setItem('pdh-sec-' + x.secao, JSON.stringify({e: x.em, i: x.img})); }catch(_){} }); try{ sessionStorage.setItem('pdh-secs', Date.now()); }catch(_){} bonecos(); });
    }, function(){});
  });

  // retorno para o YouTube: conta cliques e plays por dia, sem guardar quem foi. Administrador não conta
  function clique(tipo, alvo){
    if(!window.SUPABASE_URL || (myProf && myProf.admin)) return; var p = location.pathname, k = 'pdh-cl-' + tipo + '-' + (alvo || ''); try{ if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k, 1); }catch(_){}
    var o = /\/(index\.html)?$/.test(p) ? 'capa' : /\/(noticias|news)\/./.test(p) ? 'materia' : /videos/.test(p) ? 'videos' : /comunidade|forum/.test(p) ? 'comunidade' : /perfil|profile/.test(p) ? 'perfil' : /beerus/.test(p) ? 'beerus' : /quiz/.test(p) ? 'quiz' : /(noticias|news|anime|manga|jogos|games|teorias|theories|guias|guides|sagas|enciclopedia|encyclopedia|personagens|characters)/.test(p) ? 'secoes' : 'outras';
    try{ fetch(window.SUPABASE_URL + '/rest/v1/rpc/contar_clique', {method: 'POST', keepalive: true, headers: {apikey: window.SUPABASE_KEY, 'Content-Type': 'application/json'}, body: JSON.stringify({tipo_: tipo, origem_: o, idioma: L})}).catch(function(){}); }catch(_){}
  }
  document.addEventListener('click', function(e){
    var x = e.target.closest('a[href*="youtube.com/"],a[href*="youtu.be/"]'); if(x){ var h = x.href; clique(/sub_confirmation/.test(h) ? 'inscrever' : /\/join/.test(h) ? 'membro' : /watch\?|\/shorts\/|youtu\.be\//.test(h) ? 'video' : 'canal', h.slice(-24)); return; }
    var y = e.target.closest('[data-play]'); if(y) clique('play', y.dataset.play);
  }, true);
  document.addEventListener('pdh-play', function(e){ clique('play', e.detail); });
  // o player do cartão do canal é do YouTube: o clique dentro dele tira o foco da página
  window.addEventListener('blur', function(){ setTimeout(function(){ var f = document.activeElement; if(f && f.tagName === 'IFRAME' && f.closest('.cvid')) clique('play', f.closest('.cvid').dataset.yt); }); });

  var fco = document.querySelector('[data-cont]');
  if(fco){
    var as0 = (location.search.match(/[?&]assunto=([a-z]+)/) || [])[1], ra = as0 && fco.querySelector('[name=as][value="' + as0 + '"]'); if(ra) ra.checked = true;
    try{ var sp = JSON.parse(sessionStorage.getItem('pdh-suporte') || 'null'); if(sp){ sessionStorage.removeItem('pdh-suporte'); var rb = /^[a-z]+$/.test(sp.as) && fco.querySelector('[name=as][value="' + sp.as + '"]'); if(rb) rb.checked = true; fco.querySelector('#co-x').value = String(sp.x || '').slice(0, 600); fco.scrollIntoView({block: 'start'}); } }catch(_){}
    if(document.referrer.indexOf(location.origin) === 0 && as0 === 'erro' && !/contato|contact/.test(document.referrer)) fco.querySelector('#co-p').value = document.referrer;
    fco.addEventListener('submit', function(e){
      e.preventDefault(); var v = function(k){ return fco.querySelector(k).value.trim(); }, m = fco.querySelector('.cmsg'), a = fco.querySelector('[name=as]:checked'), k = v('#co-c'), x = v('#co-x'), bt = fco.querySelector('[type=submit]');
      function erra(s, t){ status(m, t, 'err'); fco.querySelector(s).focus(); }
      if(!a) return erra('[name=as]', PT ? 'Escolha o assunto.' : 'Pick a subject.'); if(!/@.+\..+/.test(k) && k.replace(/\D/g, '').length < 8) return erra('#co-c', PT ? 'Deixe um e-mail ou WhatsApp para a gente responder.' : 'Leave an email or WhatsApp so we can reply.'); if(x.length < 10) return erra('#co-x', PT ? 'Conte um pouco mais.' : 'Tell us a bit more.');
      if(v('[data-mel]')){ status(m, 'OK', 'ok'); return; } if(!sb){ status(m, TX.nosb, 'err'); return; } bt.disabled = true;
      sb.rpc('enviar_contato', {assunto_: a.value, contato_: k, pagina_: v('#co-p') || null, mensagem_: x, idioma: L}).then(function(r){ bt.disabled = false; if(r.error || !r.data){ status(m, r.error ? TX.error : (PT ? 'Já recebemos as suas mensagens de hoje. A equipe vai responder.' : 'We already got your messages today. The team will reply.'), 'err'); return; } fco.innerHTML = '<p class="cmsg ok">' + (PT ? 'Mensagem recebida. A equipe responde pelo contato que você deixou.' : 'Message received. The team will reply to the contact you left.') + '</p>'; });
    });
  }
  var nmb = document.querySelector('[data-membros]');
  if(nmb) onReady(function(){ sb.rpc('resumo_comunidade', {idioma: null}).then(function(r){ var x = r.data && r.data[0]; if(x && x.membros){ nmb.textContent = num(x.membros); nmb.closest('div').hidden = false; } }, function(){}); });
  var fpa = document.querySelector('[data-parc]');
  if(fpa) fpa.addEventListener('submit', function(e){
    e.preventDefault(); var v = function(k){ return fpa.querySelector(k).value.trim(); }, m = fpa.querySelector('.cmsg'), n = v('#pa-n'), q = v('#pa-m'), k = v('#pa-c'), x = v('#pa-x'), bt = fpa.querySelector('[type=submit]');
    function erra(s, t){ status(m, t, 'err'); fpa.querySelector(s).focus(); }
    if(n.length < 2) return erra('#pa-n', PT ? 'Escreva o seu nome.' : 'Type your name.'); if(q.length < 2) return erra('#pa-m', PT ? 'Escreva o nome da marca.' : 'Type the brand name.');
    if(!/@.+\..+/.test(k) && k.replace(/\D/g, '').length < 8) return erra('#pa-c', PT ? 'Deixe um e-mail ou WhatsApp para a gente responder.' : 'Leave an email or WhatsApp so we can reply.'); if(x.length < 10) return erra('#pa-x', PT ? 'Conte um pouco da ideia.' : 'Tell us a bit about the idea.');
    if(v('[data-mel]')){ status(m, 'OK', 'ok'); return; } if(!sb){ status(m, TX.nosb, 'err'); return; } bt.disabled = true;
    sb.rpc('pedir_parceria', {nome_: n, marca_: q, contato_: k, formatos_: [].map.call(fpa.querySelectorAll('fieldset :checked'), function(i){ return i.value; }), mensagem_: x, idioma: L}).then(function(r){ bt.disabled = false; if(r.error || !r.data){ status(m, r.error ? TX.error : (PT ? 'Já recebemos a sua mensagem hoje. A equipe vai responder.' : 'We already got your message today. The team will reply.'), 'err'); return; } fpa.innerHTML = '<p class="cmsg ok">' + (PT ? 'Recebemos a sua proposta. A equipe responde pelo contato que você deixou.' : 'We got your proposal. The team will reply to the contact you left.') + '</p>'; });
  });

  // prêmio do Discord: fundo de avatar liberado com o código que fica no servidor. Só aparece quando existe um código valendo
  var DCP = {tem: false}, DCF = 'fundo:f5';
  function guardaDc(dias){ try{ localStorage.setItem('pdh-dc', Date.now() + dias * 864e5); }catch(_){} }
  function temDc(){ return !!(myProf && (myProf.itens || []).indexOf(DCF) >= 0); }
  function figDc(){ var A = window.PDHAV, c0 = {}, m = A && myProf && myProf.avatar_cfg ? A.clean(myProf.avatar_cfg) : A && A.clean({v: 6, sexo: 'M', pele: 'p2', cabelo: 'h24', rosto: 'r3', roupa: 't2', calca: 'c2'}); for(var k in m || {}) c0[k] = m[k]; c0.fundo = ''; return '<div class="dcf" aria-hidden="true">' + (A ? A.svg(c0, {vivo: true, mini: true}) : '') + '</div>'; }
  function premioDc(){
    document.querySelectorAll('[data-premio-l]').forEach(function(x){ x.hidden = !DCP.tem || temDc(); });
    var el = document.querySelector('[data-premio-dc]'); if(!el) return; el.hidden = !DCP.tem; if(el.hidden) return;
    var ja = temDc();
    el.innerHTML = figDc() + '<div><h2>' + (ja ? (PT ? 'O fundo do Discord é seu' : 'The Discord background is yours') : (PT ? 'Ganhe um fundo no Discord' : 'Get a background on Discord')) + '</h2><p>' + (ja ? (PT ? 'Escolha Explosão de cores na aba Fundo e salve o seu avatar.' : 'Pick Color burst in the Background tab and save your avatar.') : (PT ? 'O fundo Explosão de cores é só de quem está no nosso Discord. Entre, pegue o código no canal de avatares e digite aqui.' : 'The Color burst background is only for people in our Discord. Join, grab the code in the avatars channel and type it here.')) + '</p>' +
      (ja ? '' : '<p class="crow"><a class="cta" href="' + CFG.dc + '" target="_blank" rel="noopener">' + (PT ? 'Entrar no Discord' : 'Join the Discord') + '</a>' + (myProf ? '' : '<a class="cta ghost" href="' + loginUrl() + '">' + (PT ? 'Entrar para usar o código' : 'Sign in to use the code') + '</a>') + '</p>' + (myProf ? '<form class="pmem-c" novalidate><label class="vh" for="dcc">' + (PT ? 'Código do Discord' : 'Discord code') + '</label><input id="dcc" maxlength="24" autocomplete="off" autocapitalize="characters" placeholder="' + (PT ? 'Código do Discord' : 'Discord code') + '"><button type="submit" class="cta">' + (PT ? 'Liberar' : 'Unlock') + '</button><p class="cmsg" role="status"></p></form>' : '')) + '</div>';
    var f = el.querySelector('form'); if(!f) return;
    f.addEventListener('submit', function(e){
      e.preventDefault(); var m = f.querySelector('.cmsg'), k = f.querySelector('input').value.trim(), bt = f.querySelector('button');
      if(k.length < 5){ status(m, PT ? 'Digite o código inteiro.' : 'Type the whole code.', 'err'); return; } bt.disabled = true;
      sb.rpc('usar_codigo', {codigo_: k}).then(function(r){ bt.disabled = false; var d = r.data || {};
        if(d.ok){ guardaDc(3650); diz(d.canal === 'dc' ? (PT ? 'Fundo Explosão de cores liberado!' : 'Color burst background unlocked!') : (PT ? 'Selo de assinante liberado!' : 'Member badge unlocked!')); loadMe().then(refreshAll); return; }
        status(m, d.erro === 'muitas' ? (PT ? 'Muitas tentativas hoje. Tente amanhã.' : 'Too many tries today. Try again tomorrow.') : d.erro ? (PT ? 'Este código não vale. Confira no canal de avatares do Discord.' : 'That code is not valid. Check the avatars channel on Discord.') : TX.error, 'err'); });
    });
  }
  // pop-up do Discord: num canto, sem travar a leitura. Volta só depois de 14 dias, ou de 60 para quem já clicou
  function popDc(vez){
    if(document.querySelector('.dcp')) return;
    if(document.hidden || document.querySelector('dialog[open],.cheg,.ckb,.a11y:not([hidden]),.reader:not([hidden])') || /(^| )(carrega|fecha|abre|indo)( |$)/.test(document.documentElement.className) || /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test((document.activeElement || {}).tagName || '')){ if(vez < 8) setTimeout(function(){ popDc(vez + 1); }, 15000); return; }
    var d = document.createElement('section'); d.className = 'dcp'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-labelledby', 'dcp-t');
    d.innerHTML = '<button type="button" class="fx" aria-label="' + (PT ? 'Fechar' : 'Close') + '">×</button>' + figDc() + '<div class="dcp-c"><h2 id="dcp-t">' + (DCP.tem ? (PT ? 'Este fundo está esperando por você' : 'This background is waiting for you') : (PT ? 'Jogue com a galera no Discord' : 'Play with everyone on Discord')) + '</h2><p>' + (DCP.tem ? (PT ? 'Entre no nosso Discord, pegue o código e use o fundo Explosão de cores no seu guerreiro. Lá você também acha gente para batalhar.' : 'Join our Discord, grab the code and put the Color burst background on your fighter. You will also find people to battle there.') : (PT ? 'Ache adversários para a Arena, desafie no quiz e veja os episódios com quem também é fã.' : 'Find Arena opponents, set quiz challenges and watch episodes with other fans.')) + '</p><p class="dcp-b"><a class="cta" href="' + CFG.dc + '" target="_blank" rel="noopener">' + (PT ? 'Entrar no Discord' : 'Join the Discord') + '</a>' + (DCP.tem ? '<a class="dcp-l" href="' + ROOT + CFG.avatar + '#discord">' + (PT ? 'Já tenho o código' : 'I have the code') + '</a>' : '') + '</p></div>';
    document.body.appendChild(d); requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add('on'); }); });
    function tira(dias){ guardaDc(dias); d.remove(); document.removeEventListener('keydown', esc_); }
    function esc_(e){ if(e.key === 'Escape') tira(14); }
    document.addEventListener('keydown', esc_); d.querySelector('.fx').addEventListener('click', function(){ tira(14); });
    d.querySelectorAll('a').forEach(function(x){ x.addEventListener('click', function(){ setTimeout(function(){ tira(60); }, 50); }); });
    guardaDc(14);
  }
  document.addEventListener('click', function(e){ var x = e.target.closest && e.target.closest('a[href*="discord.gg"]'); if(x) guardaDc(60); });
  refreshers.push(premioDc);
  onReady(function(){
    sb.rpc('premio_discord').then(function(r){ DCP.tem = r.data === true; premioDc(); if(DCP.tem && location.hash === '#discord'){ var x = document.querySelector('[data-premio-dc]'); if(x) x.scrollIntoView({block: 'center'}); }
      if(!CFG.dc || temDc() || document.querySelector('[data-premio-dc],[data-a-duelo],#entrar,.quizbox,.admroot') || /(privacidade|privacy|termos|terms|contato|contact|direitos-autorais|copyright|painel|admin|entrar|login|sign-in|anuncie|advertise|quiz|arena)/.test(location.pathname)) return;
      var v = 1, ate = 0, cg = 0; try{ ate = +localStorage.getItem('pdh-dc') || 0; cg = +localStorage.getItem('pdh-chegada') || 0; v = (+sessionStorage.getItem('pdh-pag') || 0) + 1; sessionStorage.setItem('pdh-pag', v); }catch(_){}
      if(ate > Date.now() || Date.now() - cg < 6e5 && cg <= Date.now() && v < 3) return;
      setTimeout(function(){ if(!temDc()) popDc(0); }, v > 1 ? 15000 : 45000);
    }, function(){});
  });

  // porta de entrada para o arena.js
  var trocas = []; refreshers.push(function(){ trocas.forEach(function(f){ f(); }); });
  // acha pessoas por qualquer parte do apelido, sem ligar para acento, maiúscula ou espaço
  function semAc(x){ return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function gente(q, n){
    var t = semAc(q).replace(/^@/, '').replace(/[%_\\*(),."']/g, ' ').trim().split(/[^a-z0-9]+/).filter(Boolean), j = t.join(''); if(!sb || j.length < 2) return Promise.resolve([]);
    var cru = String(q).trim().replace(/^@/, '').replace(/[%_\\*(),."']/g, '').replace(/\s+/g, '%'), solto = t.map(function(x){ return x.replace(/[aeioucny]/g, '_'); }).join('%'), CP = 'id,apelido,avatar,avatar_cfg,pontos,apoiador,admin,itens,equipe', vai = function(p, l){ return sb.from('profiles').select(CP).ilike('apelido', '%' + p + '%').order('pontos', {ascending: false}).limit(l).then(function(r){ return r.data || []; }, function(){ return []; }); };
    return Promise.all([vai(cru, 40), vai(solto, 120)]).then(function(R){ var M = {}, L = []; R[0].concat(R[1]).forEach(function(x){ if(M[x.id] || !x.apelido) return; M[x.id] = 1; var a = semAc(x.apelido), k = a.replace(/[^a-z0-9]/g, ''), ok = k.indexOf(j) >= 0 || t.every(function(w){ return a.indexOf(w) >= 0; }); if(!ok) return; L.push([k === j ? 0 : k.indexOf(j) === 0 ? 1 : a.split(/[^a-z0-9]+/).some(function(w){ return w.indexOf(t[0]) === 0; }) ? 2 : 3, -(x.pontos || 0), x]); }); L.sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; }); return L.slice(0, n || 8).map(function(x){ return x[2]; }); }); }
  window.PDHC = {gente: gente, semAc: semAc, titulo: titulo, ago: ago, niveis: LEVELS.map(function(x){ return PT ? x[1] : x[2]; }), limpaBonecos: function(){ try{ sessionStorage.removeItem('pdh-secs'); }catch(_){} }, faixa: function(p){ var pts = poder(p), i = lvIndex(pts), lv = level(pts), n = LEVELS[i + 1]; return {fig: inteiro(p), selos: selos(p, true), cor: STOPS[aura(p)].cor, i: aura(p), pct: lv.next ? Math.max(4, Math.round((pts - lv.min) / (lv.next - lv.min) * 100)) : 100, falta: n ? (PT ? 'Faltam <b>' + num(lv.next - pts) + ' pontos</b> para virar ' + esc(n[1]) : '<b>' + num(lv.next - pts) + ' points</b> to become ' + esc(n[2])) : p.admin ? MAXA : TX.max}; }, chegada: chegada, motivo: motivo, emb3: emb3, PT: PT, esc: esc, num: num, avatar: avatar, esfera: esfera, login: goLogin, onReady: onReady, topo: header, perfil: profUrl,
    fila: function(){ return BLQ.f; }, sb: function(){ return sb; }, prof: function(){ return myProf; }, dia1: function(){ var d = DIA1; DIA1 = null; return d; }, atualiza: function(){ return loadMe().then(header); }, aoTrocar: function(f){ trocas.push(f); }};
})();
