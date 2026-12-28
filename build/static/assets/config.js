// CONFIGURAÇÃO DO PRO DRAGON HUB
// Quando o Google AdSense aprovar o site, cole aqui o seu código de editor (começa com ca-pub-)
// e salve. Os espaços "Publicidade" do site viram anúncios sozinhos.
window.ADSENSE_CLIENT = '';   // exemplo: 'ca-pub-1234567890123456'

// Blocos de anúncio criados no AdSense (só o número de cada um). Vazio = o Google escolhe o lugar com os anúncios automáticos.
window.ADSENSE_SLOTS = {materia: '', lista: '', lateral: '', video: '', geral: ''};

// Anúncios vendidos direto por você. Enquanto houver algum aqui, ele aparece antes das chamadas do site.
// Exemplo: {titulo: 'Loja X', texto: '10% de desconto para fã', imagem: 'https://...', link: 'https://...', botao: 'Ver oferta', cor: '#ff8a2a', idioma: 'pt', ate: '2027-01-31'}
window.PARCEIROS = [];

// Quantos conteúdos por dia quem não tem conta pode abrir. 0 = sem limite.
window.LIVRE_POR_DIA = 3;

// Afiliado da Amazon: cada país tem a sua conta e o seu ID. O ID do Brasil não paga nas vendas da Amazon americana.
// AMAZON_TAG vale na parte em português (amazon.com.br) e AMAZON_TAG_EN na parte em inglês (amazon.com). Exemplo: 'prodragonhub-20'
window.AMAZON_TAG = '';
window.AMAZON_TAG_EN = '';

// COMENTÁRIOS
// Opção 1 (recomendada): Disqus. O fã comenta entrando com Google, Facebook ou X, ou como visitante.
// Crie o site em https://disqus.com/admin/create/ e cole aqui o "shortname" (ex.: 'prodragonhub').
window.DISQUS_SHORTNAME = '';

// Opção 2: giscus (usa as Discussions do GitHub; quem comenta precisa de conta no GitHub).
window.GISCUS = { repo: '', repoId: '', category: '', categoryId: '' };   // exemplo: repo: 'izaelsantosdev/pro-dragon-hub'

// COMUNIDADE (Supabase): login, perfis, comentários, teorias e ranking.
// Só os dados públicos do projeto. A chave secreta (service_role / secret) NUNCA vai aqui.
window.SUPABASE_URL = 'https://vjtgrtnifmpqxedkkfsk.supabase.co';
window.SUPABASE_KEY = 'sb_publishable_2es80JQ4-o56IzmUOXghwA_CEiVBi93';
// Login com Google: troque para true depois de ligar o Google em Authentication > Sign In / Providers no Supabase.
window.SUPABASE_GOOGLE = true;
// Login com Discord: troque para true depois de ligar o Discord no mesmo lugar do Supabase.
window.SUPABASE_DISCORD = true;
// Login com Facebook e Apple: só troque para true depois de ligar cada um no Supabase e testar.
window.SUPABASE_FACEBOOK = false;
window.SUPABASE_APPLE = false;

// NÃO SOU ROBÔ (Cloudflare Turnstile, grátis). Primeiro cole aqui a "Site Key" e publique o site.
// Só depois ligue a proteção no Supabase (Authentication > Attack Protection), com a "Secret Key" colada lá, nunca aqui.
window.TURNSTILE_SITEKEY = '0x4AAAAAAG9VulgJvwtQj5KA';

// Links que pagam comissão nas páginas de jogos por plataforma, um grupo para cada público. Cole o link que o programa de afiliados gerar para você.
// Jogos: sparking-zero, xenoverse-2, xenoverse-3, fighterz, kakarot, the-breakers. Plataformas: ps, xbox, switch, pc
// Em português: Mercado Livre (físico) e Nuuvem (PC). Em inglês: Humble, Green Man Gaming ou Fanatical (PC) e Microsoft (Xbox)
// Exemplo: {pt: {'sparking-zero': {ps: 'https://mercadolivre.com/sec/...', pc: 'https://...nuuvem...'}}, en: {'sparking-zero': {pc: 'https://...humble...'}}}
window.LINKS_COMISSAO = {pt: {}, en: {}};
