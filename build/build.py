import collections, json, os, re, shutil, html, datetime, sys
from extra_content import EN, PT_FIX, NEWS
from scenes import SCENES
from sections import SAGAS, SHOP
from enciclopedia import WIKI
from chars_bio import BIO
from series import SERIES
import quiz_data, hashlib
from quiz_materias import QM
import fas as FAS
try:
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'privado'))
    from quiz_fonte import QM as QM_GABARITO   # só existe no computador de quem monta o site
except Exception:
    QM_GABARITO = {}
from calendario import EVENTOS, CATS
from pergunta import PERGUNTAS
from parceria import FORMATOS
import lojas as LJ
import trilha as TRL
import institucional as INS
from chars_extra import FOTO_DBS, EXTRA, FANDOM, FANDOM_SLUG, EXTRA_FOTO, CATEGORIAS

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, '..', 'dist')
DOMAIN = os.environ.get('SITE_DOMAIN', '').rstrip('/')   # ex.: https://prodragonhub.com
# endereços em que o site pode rodar. Com o domínio no arquivo CNAME ele entra aqui sozinho, e o antigo continua valendo durante a troca
def casas():
    h = DOMAIN.split('//')[-1].split('/')[0].lower()
    return ' '.join(dict.fromkeys(x for x in (h, 'www.' + h if h and 'github.io' not in h else '', h[4:] if h.startswith('www.') else '', 'izaelsantosdev.github.io') if x)) if h else ''
BASE_PATH = os.environ.get('BASE_PATH', '/')
NA_CF = os.environ.get('CF_PAGES') == '1'
CORREIO = (lambda h: h[4:] if h.startswith('www.') else h)(DOMAIN.split('//')[-1].split('/')[0]) if DOMAIN and os.environ.get('SITE_EMAILS') == '1' else ''
def correios(pt):
    if not CORREIO: return ''
    L = (('contato', 'Assuntos gerais', 'General questions'), ('suporte', 'Conta e problemas no site', 'Account and site problems'), ('parcerias', 'Marcas e criadores', 'Brands and creators'))
    return '<div class="cor panel"><h2>' + ('Prefere e-mail?' if pt else 'Prefer email?') + '</h2><ul>' + ''.join(f'<li><span>{a_ if pt else b_}</span><a href="mailto:{n_}@{CORREIO}">{n_}@{CORREIO}</a></li>' for n_, a_, b_ in L) + '</ul></div>'
if NA_CF and not DOMAIN: DOMAIN = 'https://' + os.environ.get('CF_PAGES_URL', '').split('//')[-1].split('.', 1)[-1].strip('/')
if not DOMAIN and os.environ.get('GITHUB_REPOSITORY_OWNER') and BASE_PATH != '/':   # site no GitHub Pages, sem domínio próprio
    DOMAIN = f"https://{os.environ['GITHUB_REPOSITORY_OWNER'].lower()}.github.io{BASE_PATH.rstrip('/')}"
AGORA = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)   # as datas dos episódios ficam nessa hora
TODAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).date()   # hoje em Brasília
e = html.escape
EQUIPE = json.load(open(os.path.join(ROOT, 'data', 'equipe.json'), encoding='utf-8'))['pessoas']
DISCORD = 'https://discord.gg/Ts6YqhWeEM'  # convite do servidor, não expira
VER = hashlib.md5(b''.join(open(os.path.join(ROOT, 'static', 'assets', f), 'rb').read() for f in ('site.css', 'site.js', 'config.js', 'loja.js', 'avatar.js', 'comunidade.js', 'arena.js', 'admin.js', 'admin.css', 'bonecos.json', 'supabase.js', 'duelo.js', 'duelo.css', 'batalha.js', 'batalha.css', 'social.js', 'social.css', 'relogio.js', 'relogio.css', 'fas.js', 'fas.css', 'boas.js', 'boas.css', 'guiado.js', 'guiado.css', 'passe.js', 'passe.css', 'novo.js', 'vivo.js', 'suporte.js'))).hexdigest()[:8]
POSTS = json.load(open(os.path.join(ROOT, 'data', 'posts.json'), encoding='utf-8'))
try: GV = json.load(open(os.path.join(ROOT, 'google.json'), encoding='utf-8'))
except Exception: GV = {}
GA = ''
if GV.get('google_analytics_id'):
    _g = html.escape(GV['google_analytics_id'])
    GA = f'<script async src="https://www.googletagmanager.com/gtag/js?id={_g}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());gtag("config","{_g}");</script>'
VERIFY = (f'<meta name="google-site-verification" content="{html.escape(GV["google_site_verification"])}">' if GV.get('google_site_verification') else '') + \
         (f'<meta name="msvalidate.01" content="{html.escape(GV["bing_site_verification"])}">' if GV.get('bing_site_verification') else '')

# ---------------------------------------------------------------- dados
PROPER = ['Dragon Ball Super','Dragon Ball Daima','Dragon Ball Heroes','Super Dragon Ball Heroes','Dragon Ball','DBGT','DBS','DBSUPER','Goku','Vegeta','Vegetto','Vegito','Gogeta','Beerus','Bills','Whis','Zeno','Zen\'Oh','Freeza','Frieza','Black','Daishinkan','Shenlong','Shenron','Gohan','Bardock','Broly','Piccolo','Zarama','Zalama','Arinsu','Caulifla','Hakaishin','Makaioshins','Oozaru','Baby','Boo','Gotenks','Hatsu','Aios','Kakarotto','Chris WoW','Universo','Universe','SSJ4','SSJ3','SSJ','UI','HD','PT/BR','God','Grand Priest','Omni King','Super Shenron','Super Saiyan','Super Sayajin','Instinto Superior','Ultra Instinct']
import seo_textos as SEO, base64, hashlib
# de onde o navegador pode carregar código. Com AdSense, Disqus ou giscus ligados, os endereços deles entram sozinhos
def _cfg(n_):
    m_ = re.search(r"^window\." + n_ + r"\s*=\s*'([^']*)'", open(os.path.join(ROOT, 'static', 'assets', 'config.js'), encoding='utf-8').read(), re.M); return m_[1] if m_ else ''
def csp():
    if _cfg('ADSENSE_CLIENT'): js, fr = "https:", "https:"   # o anúncio do Google usa dezenas de endereços que mudam
    else:
        js = "'wasm-unsafe-eval' https://vlibras.gov.br https://*.vlibras.gov.br https://cdn.jsdelivr.net/gh/spbgovbr-vlibras/ https://challenges.cloudflare.com https://www.youtube.com https://s.ytimg.com" + (" https://*.disqus.com https://*.disquscdn.com" if _cfg('DISQUS_SHORTNAME') else '') + (" https://giscus.app" if GA else '')
        fr = "https://www.youtube.com https://www.youtube-nocookie.com https://challenges.cloudflare.com https://vlibras.gov.br https://*.vlibras.gov.br https://disqus.com https://giscus.app"
        if GA: js += " https://www.googletagmanager.com"
    # para onde a página pode mandar dados: banco do site, VLibras e a prova do antirrobô. Código estranho não consegue enviar nada para fora
    sb = _cfg('SUPABASE_URL').split('//')[-1].strip('/')
    cn = 'https: wss:' if _cfg('ADSENSE_CLIENT') or _cfg('DISQUS_SHORTNAME') or GA else f"https://{sb} wss://{sb} https://vlibras.gov.br https://*.vlibras.gov.br https://cdn.jsdelivr.net/gh/spbgovbr-vlibras/ https://challenges.cloudflare.com"
    return f"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: {js}; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' data: blob: {cn}; frame-src {fr}; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'"

# cabeçalhos que só a Cloudflare consegue mandar
CABECALHOS = '''/*
  Content-Security-Policy: frame-ancestors 'none'
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Strict-Transport-Security: max-age=31536000
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups

https://:projeto.pages.dev/*
  X-Robots-Tag: noindex

https://:versao.:projeto.pages.dev/*
  X-Robots-Tag: noindex
'''
def enxuga():
    """Tira do que vai ao ar os comentários internos e os espaços à toa dos arquivos JS e CSS. O original fica só no projeto."""
    import rjsmin
    for d_ in (OUT, os.path.join(OUT, 'assets')):
        for f_ in sorted(os.listdir(d_)):
            if f_ == 'supabase.js' or not f_.endswith(('.js', '.css')): continue
            c_ = os.path.join(d_, f_); t_ = open(c_, encoding='utf-8').read()
            t_ = rjsmin._make_jsmin(python_only=True)(t_) if f_.endswith('.js') else re.sub(r'/\*.*?\*/', '', t_, flags=re.S)
            open(c_, 'w', encoding='utf-8').write(t_)

def PLATS_BUSCA(L):
    f = 'pt/jogos/' if L == 'pt' else 'en/games/'
    return [(f + a + '.html', n) for a, n in ((('playstation', 'PlayStation'), ('xbox', 'Xbox'), ('nintendo-switch', 'Nintendo Switch'), ('pc-steam', 'PC e Steam' if L == 'pt' else 'PC and Steam'), ('celular' if L == 'pt' else 'mobile', 'Jogos de celular' if L == 'pt' else 'Mobile games')))]


def FAIXA_ARENA(L, r, p):
    T = lambda a, b: a if L == 'pt' else b
    return f'''<section class="arh" data-arh><div class="arh-v" aria-hidden="true"><img src="{r}assets/luta/arena.webp" alt="" width="1120" height="600" loading="lazy" decoding="async"><video muted loop playsinline preload="none" tabindex="-1" data-src="{r}assets/luta/arena.mp4"></video></div><div class="arh-t"><h2>{T("Lute ao vivo na Arena", "Fight live in the Arena")}</h2><p>{T("Você contra outra pessoa, ao mesmo tempo, em melhor de 3 rounds. Clique em procurar e lute com quem estiver na arena.", "You against someone else, at the same time, best of 3 rounds. Press search and fight whoever is in the arena.")}</p><p class="crow"><a class="cta" href="{r}{p["arena"]}#duelo">{T("Lutar agora", "Fight now")}</a><a class="cta ghost" href="{r}{p["ranking"]}">{T("Ver o ranking", "See the ranking")}</a></p><p class="arh-h" hidden><i aria-hidden="true"></i><span></span></p></div></section>'''

def fixcase(t):
    letters = [c for c in t if c.isalpha()]
    if not letters or sum(c.isupper() for c in letters) / len(letters) < 0.6:
        return t
    low = t.lower()
    for w in sorted(PROPER, key=len, reverse=True):
        low = re.sub(r'(?<![\w])' + re.escape(w.lower()) + r'(?![\w])', w, low)
    low = re.sub(r'(^|[.!?]\s+|"\s*|-\s+|\|\s+)([a-zà-ú])', lambda m: m.group(1) + m.group(2).upper(), low)
    return low[0].upper() + low[1:]

cat = json.load(open(os.path.join(ROOT, 'data', 'catalogo.json'), encoding='utf-8'))['videos']
CANAL_DE = {v['youtube_id']: v['canal'] for v in cat}
VIDEOS = {'pt': [], 'en': []}
DATAS_YT = json.load(open(os.path.join(ROOT, 'data', 'catalogo.json'), encoding='utf-8')).get('datas', {})
SHORTS = {'pt': [], 'en': []}
SKIP = re.compile(r'penetrat', re.I)   # títulos que não entram no portal
TITULO_NO_SITE = {'CzcP3L9acWE': 'Goku vai ser mais maduro em Dragon Ball Super!!'}   # id do vídeo: título que aparece aqui
def notags(t): return re.sub(r'\s*#\S+', '', t).strip()
for v in cat:
    lang = 'pt' if v['canal'] == 'Rafa PRO' else 'en'
    t = notags(TITULO_NO_SITE.get(v['youtube_id'], v['titulo_no_youtube']).replace("''", '"'))
    if not t or SKIP.search(t): continue
    if v.get('formato') == 'short':
        if v['tipo_sugerido'] == 'short':
            SHORTS[lang].append(dict(id=v['youtube_id'], t=fixcase(t), s=v['serie'], k='historia_de_fa', c=v['personagens'], f='short'))
        continue
    if v['tipo_sugerido'] not in ('analise_ou_noticia', 'historia_de_fa'):
        continue
    VIDEOS[lang].append(dict(id=v['youtube_id'], t=re.sub(r'\s*[-|]\s*(Dragon Ball Super|DBSUPER|DBS 2|Dragon Ball Daima|Super Dragon Ball Heroes|Naruto Shippuden)\s*$', '', fixcase(t.strip()), flags=re.I), s=v['serie'], k=v['tipo_sugerido'], c=v['personagens']))

ART = []
j = json.load(open(os.path.join(ROOT, 'data', 'materias-canal.json'), encoding='utf-8'))['itens']
jdates = {'RA3k_YNeXjQ': '2026-11-19', 'wNY8aWgJMBw': '2026-10-16', 'CzcP3L9acWE': '2026-09-25', 'NEppB3ia4Ys': '2026-07-12'}
ANN = 'https://www.animenewsnetwork.com/news/2026-01-25/dragon-ball-super-beerus-tv-anime-announced-for-this-fall/.233451'
fixsrc = lambda L: [ANN if s.endswith('/.233451') else s for s in L if 'youtube.com/watch' not in s]
for it in j:
    ART.append(dict(slug=it['chave'], tipo=it['tipo'], cat=it['categoria'], serie=it['serie'], chars=it['personagens'],
        yt=it['youtube_id'], yt_en=None, date=jdates[it['youtube_id']], fontes=fixsrc(it['fontes']),
        moments=[dict(s=m['inicio_segundos'], t=m['inicio'], pt=m['legenda_pt'], en=m['legenda_en']) for m in it['trechos']],
        pt=dict(titulo=it['pt']['titulo'], resumo=it['pt']['resumo'], corpo=it['pt']['corpo']),
        en=dict(titulo=it['en']['titulo'], resumo=it['en']['resumo'], corpo=it['en']['corpo'])))
for it in json.load(open(os.path.join(ROOT, 'data', 'materias_md.json'), encoding='utf-8')):
    en = EN[it['slug']]
    corpo = it['corpo']
    if it['slug'] in PT_FIX:
        a, b = PT_FIX[it['slug']]; assert a in corpo, it['slug']; corpo = corpo.replace(a, b)
    d, m, y = it['publicado'].split('/')
    def secs(t): mm, ss = t.split(':'); return int(mm) * 60 + int(ss)
    ART.append(dict(slug=it['slug'], tipo=it['tipo'], cat=it['categoria'], serie=it['serie'], chars=it['personagens'],
        yt=it['youtube_id'], yt_en=it['youtube_en'], date=f'{y}-{m}-{d}', fontes=fixsrc(it['fontes']),
        moments=[dict(s=secs(x['t']), t=x['t'], pt=x['pt'], en=en['trechos'][k]) for k, x in enumerate(it['trechos'])],
        pt=dict(titulo=it['titulo'], resumo=it['resumo'], corpo=corpo),
        en=dict(titulo=en['titulo'], resumo=en['resumo'], corpo=en['corpo'])))
for n in NEWS:
    ART.append(dict(slug=n['slug'], tipo=n['tipo'], cat=n['categoria'], serie=n['serie'], chars=n['personagens'],
        yt=n['youtube_id'], yt_en=n['youtube_en'], date=n['data'], fontes=n['fontes'], moments=[], oficial=n.get('oficial', False), img=n.get('img'), noticia=True,
        pt=n['pt'], en=n['en']))
# imagens sem legenda escrita, que servem para os dois idiomas
IMG_OVERRIDE = {'beerus-ep6-fim-batalha-dos-deuses': 'baYYuep7_Vc', 'dragon-ball-fora-jump-festa-2027': 'wsWMBFaieTg', 'legends-festival-2026-gohan-beast-piccolo': 'cZIgIVmL5ik',
    'dbs-beerus-sucesso-streaming': 'Z6w7MLeiMrs', 'xenoverse-2-ps-plus-dezembro': 'unSSHh-Xup0', 'guia-ordem-para-assistir-dragon-ball': 'GI6Ytom7JqU', 'trailer-beerus-anime-x-manga': 'iay4AGcv5WI'}
for a in ART: a['img'] = IMG_OVERRIDE.get(a['slug']) or (None if a['yt'] else a.get('img'))
import guia_ordem
for a in ART:
    if a['slug'] == guia_ordem.SLUG:
        for L_, src in (('pt', guia_ordem.PT), ('en', guia_ordem.EN)):
            a[L_] = dict(titulo=src['titulo'], resumo=src['resumo'], corpo=src['corpo'], tabela=src['tabela'], faq=src['faq'])
ART.sort(key=lambda a: a['date'], reverse=True)
for a in ART:
    a['chars'] = ['freeza' if c == 'black-freeza' else c for c in a['chars']]
# cada idioma só recebe matérias feitas de vídeos do próprio canal; notícias de fonte oficial valem para os dois
def has_lang(a, L):
    if not a['yt'] or a.get('oficial') or a.get('noticia'): return True   # notícia de fonte oficial vale para os dois idiomas
    ch = CANAL_DE.get(a['yt'])
    if L == 'pt': return ch != 'PRO English'
    return bool(a['yt_en']) or ch == 'PRO English'
ART_L = {L: [a for a in ART if has_lang(a, L)] for L in ('pt', 'en')}

CHARS = [
 ('goku', 'Goku', 'CzcP3L9acWE', 'Saiyajin criado na Terra, protagonista de Dragon Ball.', 'Saiyan raised on Earth and the hero of Dragon Ball.', [('Raça', 'Race', 'Saiyajin', 'Saiyan'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'Dragon Ball, capítulo 1 (1984)', 'Dragon Ball, chapter 1 (1984)')]),
 ('vegeta', 'Vegeta', 'BRt9s9DHZu4', 'Príncipe dos Saiyajins e o maior rival de Goku.', 'Prince of the Saiyans and Goku\'s greatest rival.', [('Raça', 'Race', 'Saiyajin', 'Saiyan'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'Saga dos Saiyajins', 'Saiyan Saga')]),
 ('beerus', 'Beerus', 'B_RRW81Bja4', 'Deus da Destruição do Universo 7.', 'God of Destruction of Universe 7.', [('Cargo', 'Role', 'Deus da Destruição', 'God of Destruction'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'A Batalha dos Deuses (2013)', 'Battle of Gods (2013)')]),
 ('whis', 'Whis', 'KNP1akZoEBQ', 'Anjo do Universo 7, mestre e assistente de Beerus.', 'Angel of Universe 7, Beerus\'s attendant and teacher.', [('Cargo', 'Role', 'Anjo', 'Angel'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'A Batalha dos Deuses (2013)', 'Battle of Gods (2013)')]),
 ('freeza', 'Freeza', 'YuUjJ-GzWRM', 'Imperador do universo e inimigo clássico de Goku. No mangá de Super, chegou à forma Black.', 'Galactic emperor and Goku\'s classic enemy. In the Super manga he reached his Black form.', [('Raça', 'Race', 'Raça de Freeza', 'Frieza Race'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'Saga de Freeza', 'Frieza Saga')]),
 ('zeno', 'Zeno', 'Xc9MdwObwDY', 'O Rei de Tudo, acima de deuses e anjos dos 12 universos.', 'The King of All, above the gods and angels of all 12 universes.', [('Cargo', 'Role', 'Rei de Tudo', 'Omni-King'), ('Universo', 'Universe', 'Todos', 'All'), ('Estreia', 'Debut', 'Dragon Ball Super', 'Dragon Ball Super')]),
 ('daishinkan', 'Daishinkan', 'xFymEKnKtPE', 'O Grande Sacerdote, pai dos anjos e braço direito de Zeno.', 'The Grand Priest, father of the angels and Zeno\'s right hand.', [('Cargo', 'Role', 'Grande Sacerdote', 'Grand Priest'), ('Universo', 'Universe', 'Todos', 'All'), ('Estreia', 'Debut', 'Dragon Ball Super', 'Dragon Ball Super')]),
 ('gohan', 'Gohan', 'cZIgIVmL5ik', 'Filho mais velho de Goku e um dos guerreiros mais fortes da Terra.', 'Goku\'s eldest son and one of Earth\'s strongest fighters.', [('Raça', 'Race', 'Meio Saiyajin', 'Half Saiyan'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'Saga dos Saiyajins', 'Saiyan Saga')]),
 ('gogeta', 'Gogeta', 'Ld8twYy9HnY', 'A fusão de Goku e Vegeta pela Dança da Fusão.', 'The fusion of Goku and Vegeta through the Fusion Dance.', [('Tipo', 'Type', 'Fusão', 'Fusion'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'O Renascimento da Fusão (1995)', 'Fusion Reborn (1995)')]),
 ('caulifla', 'Caulifla', 'kfUm3h_lcxM', 'Saiyajin do Universo 6 que aprendeu o Super Saiyajin com Cabba.', 'Universe 6 Saiyan who learned Super Saiyan from Cabba.', [('Raça', 'Race', 'Saiyajin', 'Saiyan'), ('Universo', 'Universe', '6', '6'), ('Estreia', 'Debut', 'Dragon Ball Super', 'Dragon Ball Super')]),
 ('vegetto', 'Vegetto', 'eXoKRe2l3L0', 'A fusão de Goku e Vegeta com os brincos Potara.', 'The fusion of Goku and Vegeta through the Potara earrings.', [('Tipo', 'Type', 'Fusão Potara', 'Potara fusion'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'Saga Majin Boo', 'Buu saga')]),
 ('broly', 'Broly', 'NwHQnljCfRM', 'O Saiyajin lendário, exilado ainda bebê no planeta Vampa.', 'The legendary Saiyan, exiled as a baby to planet Vampa.', [('Raça', 'Race', 'Saiyajin', 'Saiyan'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'Broly: O Lendário Super Saiyajin (1993)', 'Broly: The Legendary Super Saiyan (1993)')]),
 ('majin-boo', 'Majin Boo', 'REO74gELu68', 'O monstro criado pelo mago Bibidi, que virou amigo de Mr. Satan.', 'The monster created by the wizard Bibidi, who became Mr. Satan\'s friend.', [('Raça', 'Race', 'Majin', 'Majin'), ('Universo', 'Universe', '7', '7'), ('Estreia', 'Debut', 'Saga Majin Boo', 'Buu saga')]),
 ('gomah', 'Gomah', 'dmC864HfbY4', 'O Rei Demônio Supremo e grande vilão de Dragon Ball Daima.', 'The Supreme Demon King and main villain of Dragon Ball Daima.', [('Cargo', 'Role', 'Rei Demônio Supremo', 'Supreme Demon King'), ('Mundo', 'World', 'Reino Demoníaco', 'Demon Realm'), ('Estreia', 'Debut', 'Dragon Ball Daima (2024)', 'Dragon Ball Daima (2024)')]),
 ('shenlong', 'Shenlong', 'ruEeizVtMt8', 'O Dragão Eterno que aparece quando as sete esferas se juntam.', 'The Eternal Dragon who appears when the seven balls are gathered.', [('Tipo', 'Type', 'Dragão Eterno', 'Eternal Dragon'), ('Criador', 'Creator', 'Kami, depois Dende', 'Kami, later Dende'), ('Estreia', 'Debut', 'Saga do Imperador Pilaf', 'Emperor Pilaf saga')]),
]

CHARS = [(k_, n_, FOTO_DBS[k_][0] if k_ in FOTO_DBS else v_, *z_) for k_, n_, v_, *z_ in CHARS]
CRED_ARTE = {'pt': 'Arte de fã da equipe do canal.', 'en': 'Fan art by the channel team.'}
def cred_fa(vid, L): return f'<p class="cred-fa">{CRED_ARTE[L]}</p>' if str(vid).startswith('dbs_') else ''
def figb(sec, L, r):
    if len(sec) < 6: return ''
    return f'<figure class="figb"><img loading="lazy" src="{r}assets/pers/{sec[4]}.webp" srcset="{r}assets/pers/{sec[4]}-s.webp 640w, {r}assets/pers/{sec[4]}.webp 1280w" sizes="(max-width:840px) 92vw, 780px" width="1280" height="720" alt="{e(sec[5] if L == "pt" else sec[6])}"><figcaption>{CRED_ARTE[L]}</figcaption></figure>'
def arte_dbs(path, c):
    """As artes próprias usam um código no lugar do vídeo (dbs_goku___). Aqui o código vira o arquivo do site."""
    if 'vi/dbs_' not in c: return c
    base = (DOMAIN or 'https://izaelsantosdev.github.io/pro-dragon-hub') + '/'
    c = re.sub(r'content="https://i\.ytimg\.com/vi/dbs_([a-z]+)_*/\w+\.jpg"', lambda m: f'content="{base}assets/pers/{m[1]}.jpg"', c)
    raiz = '../' * path.count('/') if path.endswith('.html') else '@@'
    return re.sub(r'https://i\.ytimg\.com/vi/dbs_([a-z]+)_*/(\w+)\.jpg', lambda m: f'{raiz}assets/pers/{m[1]}{"" if m[2] == "maxresdefault" else "-s"}.webp', c)
def fotos_leves(h):
    k_ = h.find('</head>'); t_ = re.search(r'<img[^>]*fetchpriority="high"[^>]*>', h[k_:]); t_ = t_ and re.search(r' src="([^"]+)', t_[0])   # a figura do topo é avisada ao navegador antes de tudo
    if t_ and 'as="image"' not in h[:k_]: h = h.replace('as="font" type="font/woff2" crossorigin>', f'as="font" type="font/woff2" crossorigin><link rel="preload" as="image" href="{t_[1]}" fetchpriority="high">', 1)
    return re.sub(r'<img\b(?![^>]*srcset)([^>]*?) src="([^"]*assets/pers/[a-z0-9]+)\.webp"', r'<img\1 src="\2.webp" srcset="\2-s.webp 640w, \2.webp 1280w" sizes="(max-width:840px) 320px, 460px"', h)

EP_START = datetime.datetime(2026, 10, 11, 16, 0)   # 13h de Brasília (16h UTC)
EPS = []
for n in range(1, 20):
    if n <= 12: dt = EP_START + datetime.timedelta(days=7 * (n - 1))
    elif n == 13: dt = datetime.datetime(2027, 1, 9, 16, 0)
    else: dt = None
    EPS.append((n, dt))
def next_ep():
    for n, dt in EPS:
        if dt and dt > AGORA: return n, dt
    for n, dt in EPS:
        if not dt: return n, None
    return EPS[-1][0], None
def iso(dt): return dt.strftime('%Y-%m-%dT%H:%M:00Z') if dt else ''

# ---------------------------------------------------------------- textos
S = {
 'pt': dict(nav=dict(news='Notícias', anime='Anime', manga='Mangá', games='Jogos', shop='Colecionáveis', theories='Teorias', guides='Guias', chars='Personagens', sagas='Sagas', wiki='Enciclopédia', quiz='Quiz', arena='Arena', community='Comunidade'), home='Início', news='Notícias', videos='Vídeos', chars='Personagens', beerus='DBS: Beerus', theories='Teorias', about='Sobre',
   latest='Últimas', featured='Destaque do dia', latestnews='Últimas notícias', more_news='Todas as notícias', newvideos='Novo no canal', fanvids='Histórias de fãs',
   allvideos='Todos os vídeos', read='Ler matéria', watch='Assistir', nextep='Próximo episódio', epguide='Guia de episódios', channels='Os canais', subscribe='Inscrever',
   by='Por', fan='História criada por fãs. Não é conteúdo oficial de Dragon Ball.', theory='Teoria de fã: não é informação oficial. É a leitura do canal para os fãs debaterem.',
   moments='Momentos do vídeo', fullyt='Ver completo no YouTube', sources='Fontes', related='Continua a leitura', morescenes='Mais cenas do canal', scenebyscene='Cena a cena', gallery='Galeria', credit_ch='Imagem: vídeo do canal Rafa PRO', credit_of='Imagem: trailer oficial da Bandai Namco',
   copy='Copiar link', ad='Publicidade', tipo={'análise': 'Análise', 'teoria': 'Teoria', 'notícia': 'Notícia', 'guia': 'Guia'}, min='min de leitura',
   d='dias', h='horas', m='min', s='seg', scenes='Cenas do canal', all_types='Tudo', series='Série', kind='Tipo', who='Personagem', search='Buscar vídeo', any='Todos',
   k_an='Análises e notícias', k_fa='Histórias de fãs', loadmore='Ver mais vídeos', back='Voltar ao início', videos_of='Vídeos com', news_of='Matérias com', seeall='Ver todos os vídeos',
   footer_who='Quem faz o portal', footer_txt='O PRO Dragon Hub é o portal de Dragon Ball do canal <a href="https://www.youtube.com/@rafapro1" target="_blank" rel="noopener">Rafa PRO</a>, com notícias, análises e teorias feitas a partir dos vídeos.',
   legal='Portal independente de fãs, sem ligação com a Toei Animation, a Shueisha, a Bird Studio ou a Bandai Namco. Dragon Ball e seus personagens pertencem aos seus donos.',
   site_desc='Notícias, análises e teorias de Dragon Ball feitas pelo canal Rafa PRO.',
   shorts='Shorts do canal', shorts_note='Cortes curtos com histórias criadas por fãs. Não é conteúdo oficial de Dragon Ball.', tab_videos='Vídeos', tab_shorts='Shorts',
   prev='Destaque anterior', next='Próximo destaque', searchbtn='Buscar no site', searchtitle='Buscar', searchph='Goku, um jogo, uma pessoa...', comments='Comentários',
   wiki_intro='Sete verbetes, um para cada esfera: transformações, esferas do dragão, deuses, técnicas e a história por trás da série.', wiki_videos='Vídeos do canal sobre o tema', wiki_more='Outros verbetes'),
 'en': dict(nav=dict(news='News', anime='Anime', manga='Manga', games='Games', shop='Collectibles', theories='Theories', guides='Guides', chars='Characters', sagas='Sagas', wiki='Encyclopedia', quiz='Quiz', arena='Arena', community='Community'), home='Home', news='News', videos='Videos', chars='Characters', beerus='DBS: Beerus', theories='Theories', about='About',
   latest='Latest', featured='Top story', latestnews='Latest news', more_news='All news', newvideos='New on the channel', fanvids='Fan stories',
   allvideos='All videos', read='Read story', watch='Watch', nextep='Next episode', epguide='Episode guide', channels='The channels', subscribe='Subscribe',
   by='By', fan='Fan-made story. Not official Dragon Ball content.', theory='Fan theory: not official information. It is the channel\'s take for fans to debate.',
   moments='Moments in the video', fullyt='Watch the full video on YouTube', sources='Sources', related='Keep reading', morescenes='More from the channel', scenebyscene='Scene by scene', gallery='Gallery', credit_ch='Image: video from the PRO English channel', credit_of='Image: official Bandai Namco trailer',
   copy='Copy link', ad='Advertisement', tipo={'análise': 'Analysis', 'teoria': 'Theory', 'notícia': 'News', 'guia': 'Guide'}, min='min read',
   d='days', h='hours', m='min', s='sec', scenes='Channel scenes', all_types='All', series='Series', kind='Type', who='Character', search='Search videos', any='All',
   k_an='Analysis and news', k_fa='Fan stories', loadmore='Load more videos', back='Back to home', videos_of='Videos featuring', news_of='Stories featuring', seeall='See all videos',
   footer_who='Who makes this site', footer_txt='PRO Dragon Hub is the Dragon Ball portal of the <a href="https://www.youtube.com/@proenglish1" target="_blank" rel="noopener">PRO English</a> channel, with news, analysis and theories built from the videos.',
   legal='Independent fan site, not affiliated with Toei Animation, Shueisha, Bird Studio or Bandai Namco. Dragon Ball and its characters belong to their owners.',
   site_desc='Dragon Ball news, analysis and theories from the PRO English channel.',
   shorts='Channel shorts', shorts_note='Short clips with fan-made stories. Not official Dragon Ball content.', tab_videos='Videos', tab_shorts='Shorts',
   prev='Previous story', next='Next story', searchbtn='Search the site', searchtitle='Search', searchph='Goku, a game, a person...', comments='Comments',
   wiki_intro='Seven entries, one for each Dragon Ball: transformations, the balls themselves, the gods, the techniques and the story behind the series.', wiki_videos='Channel videos on this topic', wiki_more='More entries'),
}
P = {  # caminhos por idioma
 'pt': dict(trail='pt/trilha.html', start='pt/comece.html', anime='pt/anime.html', manga='pt/manga.html', games='pt/jogos.html', shop='pt/colecionaveis.html', theories='pt/teorias.html', guides='pt/guias.html', sagas='pt/sagas.html', wiki='pt/enciclopedia.html', wikient='pt/enciclopedia/{}.html', search='pt/busca.html', serie='pt/anime/{}.html', editorial='pt/politica-editorial.html', posts='pt/mural.html', quiz='pt/quiz.html', arena='pt/arena.html', tier='pt/tier-list.html', cal='pt/calendario.html', profile='pt/perfil.html', community='pt/comunidade.html', ranking='pt/ranking.html', avatar='pt/avatar.html', login='pt/entrar.html', painel='pt/painel.html', qquiz='pt/quiz-relampago/{}.html', quizp='pt/quiz/qual-guerreiro-voce-seria.html', quizt='pt/quiz/teste-dragon-ball.html', author='pt/autor/rafa-pro.html', home='pt/index.html', news='pt/noticias.html', art='pt/noticias/{}.html', videos='pt/videos.html', chars='pt/personagens.html', char='pt/personagens/{}.html',
            beerus='pt/dragon-ball-super-beerus.html', about='pt/sobre.html', privacy='pt/privacidade.html', contact='pt/contato.html', ads='pt/anuncie.html', terms='pt/termos.html', copyright='pt/direitos-autorais.html', delconta='pt/excluir-conta.html'),
 'en': dict(trail='en/path.html', start='en/start.html', anime='en/anime.html', manga='en/manga.html', games='en/games.html', shop='en/collectibles.html', theories='en/theories.html', guides='en/guides.html', sagas='en/sagas.html', wiki='en/encyclopedia.html', wikient='en/encyclopedia/{}.html', search='en/search.html', serie='en/anime/{}.html', editorial='en/editorial-policy.html', posts='en/community.html', quiz='en/quiz.html', arena='en/arena.html', tier='en/tier-list.html', cal='en/calendar.html', profile='en/profile.html', community='en/forum.html', ranking='en/ranking.html', avatar='en/avatar.html', login='en/sign-in.html', painel='en/panel.html', qquiz='en/quick-quiz/{}.html', quizp='en/quiz/which-fighter-are-you.html', quizt='en/quiz/dragon-ball-trivia.html', author='en/author/pro-english.html', home='en/index.html', news='en/news.html', art='en/news/{}.html', videos='en/videos.html', chars='en/characters.html', char='en/characters/{}.html',
            beerus='en/dragon-ball-super-beerus.html', about='en/about.html', privacy='en/privacy.html', contact='en/contact.html', ads='en/advertise.html', terms='en/terms.html', copyright='en/copyright.html', delconta='en/delete-account.html'),
}
MONTHS = {'pt': 'jan fev mar abr mai jun jul ago set out nov dez'.split(), 'en': 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()}
def fdate(iso, L):
    y, m, d = map(int, iso.split('-')); mo = MONTHS[L][m - 1]
    return f'{d} {mo} {y}' if L == 'pt' else f'{mo} {d}, {y}'
TKC = {'análise': 'analise', 'teoria': 'teoria', 'notícia': 'noticia', 'guia': 'guia'}
def ytid(a, L): return (a['yt_en'] or a['yt']) if L == 'en' else a['yt']
def imgid(a, L): return (CAPA_EN.get(a['slug']) if L == 'en' else None) or a.get('img') or ytid(a, L)
QUAL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'qualidade.json'), encoding='utf-8'))
def best(i): return {'s': 'sddefault', 'h': 'hqdefault'}.get(QUAL.get(i), 'maxresdefault')
def hqcls(i): return ' hq43' if QUAL.get(i) == 'h' else ''
def thumb(i, q='hqdefault'):
    if q in ('maxresdefault', 'sddefault') and QUAL.get(i) == 'h': q = 'hqdefault'
    if q == 'maxresdefault' and QUAL.get(i) == 's': q = 'sddefault'
    return f'https://i.ytimg.com/vi/{i}/{q}.jpg'
def img_max(i, cls='', alt=''): return f'<img class="{cls}{hqcls(i)}" src="{thumb(i, "maxresdefault")}" data-hq="{thumb(i, "hqdefault")}" alt="{e(alt)}">'
def img_sd(i, alt='', sz='(max-width:840px) 92vw, 320px'):
    ss = f' srcset="{thumb(i, "sddefault")} 640w, {thumb(i, "maxresdefault")} 1280w" sizes="{sz}"' if i not in QUAL else ''
    return f'<img loading="lazy" class="{hqcls(i).strip()}"{ss} src="{thumb(i, "sddefault")}" data-hq="{thumb(i, "hqdefault")}" alt="{e(alt)}">'
def readmin(a, L): return max(2, round(len(a[L]['corpo'].split()) / 200))
def vdata(v): return e(json.dumps(v, ensure_ascii=False))

BALLS = None
def balls():
    pos = {1: [(16, 16)], 2: [(11, 16), (21, 16)], 3: [(16, 10), (10, 20), (22, 20)], 4: [(11, 11), (21, 11), (11, 21), (21, 21)],
           5: [(16, 16), (9, 9), (23, 9), (9, 23), (23, 23)], 6: [(10, 9), (22, 9), (10, 16), (22, 16), (10, 23), (22, 23)],
           7: [(16, 16), (16, 7), (16, 25), (8, 11), (24, 11), (8, 21), (24, 21)]}
    star = 'M0-16 4.7-5.2 16-4.9 7.3 2.3 10 13.5 0 7.3-10 13.5-7.3 2.3-16-4.9-4.7-5.2Z'
    out = []
    for n in range(1, 8):
        stars = ''.join(f'<path transform="translate({x} {y}) scale(.17)" d="{star}" fill="#d62828"/>' for x, y in pos[n])
        out.append(f'<svg viewBox="0 0 32 32" style="--i:{n}"><circle cx="16" cy="16" r="14.5" fill="url(#gb)" stroke="#030717" stroke-width="1.4"/><ellipse cx="11" cy="8.5" rx="5" ry="2.2" fill="#fff8" transform="rotate(-25 11 8.5)"/>{stars}</svg>')
    return '<span class="balls" aria-hidden="true">' + ''.join(out) + '</span>'
BALLS = balls()
BALL4 = '''<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="url(#gb)" stroke="#030717" stroke-width="1.2"/><ellipse cx="11" cy="8.5" rx="5" ry="2.2" fill="#fff8" transform="rotate(-25 11 8.5)"/><path transform="translate(11 11) scale(.17)" d="M0-16 4.7-5.2 16-4.9 7.3 2.3 10 13.5 0 7.3-10 13.5-7.3 2.3-16-4.9-4.7-5.2Z" fill="#d62828"/><path transform="translate(21 11) scale(.17)" d="M0-16 4.7-5.2 16-4.9 7.3 2.3 10 13.5 0 7.3-10 13.5-7.3 2.3-16-4.9-4.7-5.2Z" fill="#d62828"/><path transform="translate(11 21) scale(.17)" d="M0-16 4.7-5.2 16-4.9 7.3 2.3 10 13.5 0 7.3-10 13.5-7.3 2.3-16-4.9-4.7-5.2Z" fill="#d62828"/><path transform="translate(21 21) scale(.17)" d="M0-16 4.7-5.2 16-4.9 7.3 2.3 10 13.5 0 7.3-10 13.5-7.3 2.3-16-4.9-4.7-5.2Z" fill="#d62828"/></svg>'''
GLOSS = '<circle cx="16" cy="16" r="14.5" fill="none" stroke="#030717" stroke-width="1.6"/><path d="M16 1.5v29" stroke="#030717" stroke-width=".9" opacity=".55"/><ellipse cx="11" cy="8.6" rx="4.6" ry="1.9" fill="#fff9" transform="rotate(-25 11 8.6)"/>'
FLAG_BR = '<svg class="flag" viewBox="0 0 32 32" aria-hidden="true"><path fill="#009739" d="M0 0h32v32H0z"/><path d="M16 5.200 29.600 16 16 26.800 2.400 16Z" fill="#fedd00"/><circle cx="16" cy="16" r="5.900" fill="#012169"/><path d="M10.300 14.900c4.100-.9 8.300.2 11.200 3.200" fill="none" stroke="#fff" stroke-width="1.300"/><path fill="#fff" d="M13.20 17.50 13.34 17.91 13.77 17.91 13.43 18.17 13.55 18.59 13.20 18.34 12.85 18.59 12.97 18.17 12.63 17.91 13.06 17.91ZM15.40 18.90 15.56 19.37 16.07 19.38 15.67 19.69 15.81 20.17 15.40 19.88 14.99 20.17 15.13 19.69 14.73 19.38 15.24 19.37ZM17.70 19.35 17.83 19.72 18.22 19.73 17.91 19.97 18.02 20.34 17.70 20.12 17.38 20.34 17.49 19.97 17.18 19.73 17.57 19.72ZM17.90 12.60 18.04 13.01 18.47 13.01 18.13 13.27 18.25 13.69 17.90 13.44 17.55 13.69 17.67 13.27 17.33 13.01 17.76 13.01ZM15.60 17.15 15.71 17.45 16.03 17.46 15.77 17.66 15.86 17.96 15.60 17.78 15.34 17.96 15.43 17.66 15.17 17.46 15.49 17.45Z"/><path d="M3 11C5 4.500 10.500 1.500 16 1.500S27 4.500 29 11C25 7.800 21 6.600 16 6.600S7 7.800 3 11Z" fill="#fff" opacity=".2"/></svg>'
FLAG_US = '<svg class="flag" viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M0 0h32v32H0z"/><path fill="#b31942" d="M0 0.00h32v2.46H0zM0 4.92h32v2.46H0zM0 9.85h32v2.46H0zM0 14.77h32v2.46H0zM0 19.69h32v2.46H0zM0 24.62h32v2.46H0zM0 29.54h32v2.46H0z"/><path fill="#0a3161" d="M0 0h18v17.230H0z"/><path fill="#fff" d="M2.60 1.60 2.84 2.28 3.55 2.29 2.98 2.72 3.19 3.41 2.60 3.00 2.01 3.41 2.22 2.72 1.65 2.29 2.36 2.28ZM5.90 1.60 6.14 2.28 6.85 2.29 6.28 2.72 6.49 3.41 5.90 3.00 5.31 3.41 5.52 2.72 4.95 2.29 5.66 2.28ZM9.20 1.60 9.44 2.28 10.15 2.29 9.58 2.72 9.79 3.41 9.20 3.00 8.61 3.41 8.82 2.72 8.25 2.29 8.96 2.28ZM12.50 1.60 12.74 2.28 13.45 2.29 12.88 2.72 13.09 3.41 12.50 3.00 11.91 3.41 12.12 2.72 11.55 2.29 12.26 2.28ZM15.80 1.60 16.04 2.28 16.75 2.29 16.18 2.72 16.39 3.41 15.80 3.00 15.21 3.41 15.42 2.72 14.85 2.29 15.56 2.28ZM4.25 4.60 4.49 5.28 5.20 5.29 4.63 5.72 4.84 6.41 4.25 6.00 3.66 6.41 3.87 5.72 3.30 5.29 4.01 5.28ZM7.55 4.60 7.79 5.28 8.50 5.29 7.93 5.72 8.14 6.41 7.55 6.00 6.96 6.41 7.17 5.72 6.60 5.29 7.31 5.28ZM10.85 4.60 11.09 5.28 11.80 5.29 11.23 5.72 11.44 6.41 10.85 6.00 10.26 6.41 10.47 5.72 9.90 5.29 10.61 5.28ZM14.15 4.60 14.39 5.28 15.10 5.29 14.53 5.72 14.74 6.41 14.15 6.00 13.56 6.41 13.77 5.72 13.20 5.29 13.91 5.28ZM2.60 7.60 2.84 8.28 3.55 8.29 2.98 8.72 3.19 9.41 2.60 9.00 2.01 9.41 2.22 8.72 1.65 8.29 2.36 8.28ZM5.90 7.60 6.14 8.28 6.85 8.29 6.28 8.72 6.49 9.41 5.90 9.00 5.31 9.41 5.52 8.72 4.95 8.29 5.66 8.28ZM9.20 7.60 9.44 8.28 10.15 8.29 9.58 8.72 9.79 9.41 9.20 9.00 8.61 9.41 8.82 8.72 8.25 8.29 8.96 8.28ZM12.50 7.60 12.74 8.28 13.45 8.29 12.88 8.72 13.09 9.41 12.50 9.00 11.91 9.41 12.12 8.72 11.55 8.29 12.26 8.28ZM15.80 7.60 16.04 8.28 16.75 8.29 16.18 8.72 16.39 9.41 15.80 9.00 15.21 9.41 15.42 8.72 14.85 8.29 15.56 8.28ZM4.25 10.60 4.49 11.28 5.20 11.29 4.63 11.72 4.84 12.41 4.25 12.00 3.66 12.41 3.87 11.72 3.30 11.29 4.01 11.28ZM7.55 10.60 7.79 11.28 8.50 11.29 7.93 11.72 8.14 12.41 7.55 12.00 6.96 12.41 7.17 11.72 6.60 11.29 7.31 11.28ZM10.85 10.60 11.09 11.28 11.80 11.29 11.23 11.72 11.44 12.41 10.85 12.00 10.26 12.41 10.47 11.72 9.90 11.29 10.61 11.28ZM14.15 10.60 14.39 11.28 15.10 11.29 14.53 11.72 14.74 12.41 14.15 12.00 13.56 12.41 13.77 11.72 13.20 11.29 13.91 11.28ZM2.60 13.60 2.84 14.28 3.55 14.29 2.98 14.72 3.19 15.41 2.60 15.00 2.01 15.41 2.22 14.72 1.65 14.29 2.36 14.28ZM5.90 13.60 6.14 14.28 6.85 14.29 6.28 14.72 6.49 15.41 5.90 15.00 5.31 15.41 5.52 14.72 4.95 14.29 5.66 14.28ZM9.20 13.60 9.44 14.28 10.15 14.29 9.58 14.72 9.79 15.41 9.20 15.00 8.61 15.41 8.82 14.72 8.25 14.29 8.96 14.28ZM12.50 13.60 12.74 14.28 13.45 14.29 12.88 14.72 13.09 15.41 12.50 15.00 11.91 15.41 12.12 14.72 11.55 14.29 12.26 14.28ZM15.80 13.60 16.04 14.28 16.75 14.29 16.18 14.72 16.39 15.41 15.80 15.00 15.21 15.41 15.42 14.72 14.85 14.29 15.56 14.28Z"/><path d="M3 11C5 4.500 10.500 1.500 16 1.500S27 4.500 29 11C25 7.800 21 6.600 16 6.600S7 7.800 3 11Z" fill="#fff" opacity=".2"/></svg>'
# tela de carregamento (desenho próprio: cânion em camadas e a esfera voando) e a esfera que fecha e abre as páginas
FLAG_UK = '<svg class="flag" viewBox="0 0 32 32" aria-hidden="true"><path fill="#012169" d="M0 0h32v32H0z"/><path d="M0 0 32 32M32 0 0 32" stroke="#fff" stroke-width="6.4"/><path d="M-1.100 1.100 14.900 17.100M33.100 30.900 17.100 14.900M30.900-1.100 14.900 14.900M1.100 33.100 17.100 17.100" stroke="#c8102e" stroke-width="2.2"/><path d="M16 0v32M0 16h32" stroke="#fff" stroke-width="10.6"/><path d="M16 0v32M0 16h32" stroke="#c8102e" stroke-width="6.4"/></svg>'
FLAG_PTG = '<svg class="flag" viewBox="0 0 32 32" aria-hidden="true"><path fill="#da291c" d="M0 0h32v32H0z"/><path fill="#046a38" d="M0 0h12.800v32H0z"/><circle cx="12.800" cy="16" r="6.200" fill="none" stroke="#ffe900" stroke-width="1.500"/><path d="M6.600 16h12.400M12.800 9.800v12.400M8 12.200c3 2.200 6.600 2.200 9.600 0M8 19.800c3-2.200 6.600-2.200 9.600 0" fill="none" stroke="#ffe900" stroke-width=".9"/><path d="M9.300 11.800h7v5.200a3.500 3.500 0 0 1-7 0z" fill="#da291c" stroke="#fff" stroke-width=".7"/><path d="M10.800 13.300h4v3.700a2 2 0 0 1-4 0z" fill="#fff"/><path d="M12.200 13.900h1.200v1.100h-1.200zM12.200 15.500h1.200v1.100h-1.200zM12.200 17.100h1.200v1.100h-1.200zM11 15.500h.900v1.100h-.900zM13.700 15.500h.900v1.100h-.900z" fill="#003399"/></svg>'
FLAG_PT, FLAG_EUA = f'<span class="bd duo">{FLAG_BR}{FLAG_PTG}</span>', f'<span class="bd duo">{FLAG_US}{FLAG_UK}</span>'
def WLANG(L):
    eu, ou = (FLAG_PT, FLAG_EUA) if L == 'pt' else (FLAG_EUA, FLAG_PT); nm = ('Português', 'English') if L == 'pt' else ('English', 'Português')
    return f'<span class="w-lang"><i></i><i></i><span class="moeda">{eu}{ou}</span><b>{nm[0]}</b><b>{nm[1]}</b></span>'
def WARP(L): return f'<div class="carga" aria-hidden="true"><i class="c0"></i><i class="c1"></i><span class="c-voo"><b></b>{BALL4}</span><i class="c2"></i><p>{"Carregando" if L == "pt" else "Loading"}</p></div><div class="warp" aria-hidden="true"><span class="disc"></span>{BALL4}{WLANG(L)}</div>'

SVGDEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="gb" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffb81c"/><stop offset="1" stop-color="#e06a00"/></radialGradient></defs></svg>'
ARROW = '<svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
BOLT = '<svg class="ico" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>'

def sectitle(text, more=None, ballz=True):
    m = f'<a class="more" href="{more[1]}">{e(more[0])}</a>' if more else ''
    return f'<div class="sectiontitle"><h2>{e(text)}</h2><span class="rule" aria-hidden="true"></span>{BALLS if ballz and not more else ""}{m}</div>'

# abertura em cena das seções: chave da página -> (imagem do palco, cor do cenário). As imagens ab-*.webp são desenho próprio
CENAS = dict(start=('guias', '#ff8a2a'), news=('noticias', '#ffa51c'), anime=('anime', '#2f9dff'), manga=('manga', '#aab4dd'), games=('jogos', '#ff5fa8'), shop=('colecionaveis', '#ffb81c'), theories=('teorias', '#a45cff'), guides=('guias', '#5fc84a'), sagas=('sagas', '#ff4a30'), wiki=('enciclopedia', '#2fd6c0'), videos=('videos', '#ff5a3a'), cal=('calendario', '#ff8a2a'), quiz=('quiz', '#ff8a2a'), arena=('arena', '#a45cff'), ranking=('ranking', '#ffc93a'), chars=('personagens', '#ff7a2a'), community=('comunidade', '#3f7dff'))
def cena(L, path, body, r):
    k = next((k for k in CENAS if P[L][k] == path), None)
    m = k and re.match(r'\s*<div class="pagehead">\s*<div class="sectiontitle"><h[12]>(.*?)</h[12]>.*?</div>(?:<p>(.*?)</p>)?\s*</div>', body, re.S)
    if not m: return '', body
    img, cor = CENAS[k]; t, tx, ex, resto = m[1], m[2] or '', '', body[m.end():]
    f = re.match(r'\s*<section class="fhero".*?<p>(.*?)</p></div>(<dl.*?</dl>)</section>', resto, re.S)
    if f: tx, ex, resto = f[1], f[2], resto[f.end():]
    w, h = (640, 550) if img == 'arena' else (560, 517) if img == 'colecionaveis' else (500, 530) if img == 'quiz' else (500, 558) if img else (1157, 558)
    src = f'assets/av/ab-{img}.webp' if img else 'assets/comunidade.webp'
    return (f'<section class="cab{"" if img else " turma"}" aria-labelledby="cab-t" style="--cor:{cor};--n:{max(map(len, t.split()))};--vai:-{list(CENAS).index(k) * 173}px"><div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div>'
      f'<div class="cab-t"><h1 id="cab-t">{t}</h1>{f"<p>{tx}</p>" if tx else ""}{ex}</div><img src="{r}{src}" alt="" width="{w}" height="{h}" fetchpriority="high"></section>'), resto

# mural vivo atrás do título: cenas dos canais sem texto e artes da equipe, embaralhadas por seção
MURO_V = "FO1Cz3AN3Uw 9ZC-SbDR6Z8 8QIQBB9j60M BRt9s9DHZu4 6mYcQ0WfivI RA3k_YNeXjQ N5Yc4ZRDVwg YuUjJ-GzWRM cHBEHEy--Bo cZIgIVmL5ik eXoKRe2l3L0 hIEsEgJBY3Y iP348J-n6Jw kHNFHvAI9x0 pA8-urgh1UA rbeGMeGhWEA t8F4t-PHLeY tgI2Dl66kUA unSSHh-Xup0 vpCEEwyZ5bo wWDojX2YKTs TMNOZJ_z3vs Fe81sGwV0hc B_RRW81Bja4 dmC864HfbY4 REO74gELu68".split()
MURO_P = "goku vegeta2 gohan2 broly2 jiren zamasu freeza vegetto caulif bardock piccolo beerus2 shenron2 booevil champa vados merus bookid whis2 zeno2 goku2 boo broly bulma2".split()
def mural(key, r, cls=''):
    import random as _r
    g = _r.Random('v63' + str(key)); V, Q = MURO_V[:], MURO_P[:]; g.shuffle(V); g.shuffle(Q)
    L_ = Q[:20] + V[:4] if key in ('chars', 'games', 'manga', 'wiki') else [x for a in zip(V[:16], Q[:8] + V[16:24]) for x in a][:24]
    im = [f'<i><img loading="lazy" src="{r + "assets/pers/" + x + "-m.webp" if x in MURO_P else thumb(x, "mqdefault")}" alt="" width="320" height="180"></i>' for x in L_]
    return f'<div class="mfd{cls}" aria-hidden="true"><div class="muro"><div>' + ''.join('<span class="col">' + ''.join(im[c::6]) * 3 + '</span>' for c in range(6)) + '</div></div></div>'

IC3 = dict(news='noticias', videos='videos', anime='anime', manga='manga', games='jogos', theories='teorias', chars='personagens', sagas='sagas', wiki='enciclopedia', guides='guias', shop='colecionaveis', arena='batalha', quiz='quem', avatar='avatar', ranking='torneio', start='mapa')
# menu Universo: página, vídeo da miniatura e a linha de apoio
UNIVERSO = [('chars', 'Klso8yrGq1w', ('Fichas e formas', 'Profiles and forms')), ('sagas', 'tgI2Dl66kUA', ('Marque o que já viu', 'Track what you watched')), ('wiki', 'vpCEEwyZ5bo', ('Esferas, deuses e técnicas', 'Dragon Balls, gods, moves')),
            ('guides', '2BJ_rGBrWXs', ('Por onde começar', 'Where to start')), ('shop', 'pA8-urgh1UA', ('Figuras e a sua estante', 'Figures and your shelf'))]
# ---------------------------------------------------------------- moldura
def page(L, key, path, title, desc, body, alt_path, aside=None, og_img=None, extra_head='', scripts='', alt_ok=True):
    fim = ''
    if 'data-fim' in scripts: fim, scripts = '\n' + scripts, ''   # depende do comunidade.js, entra por último
    depth = path.count('/'); r = '../' * depth
    s = S[L]; p = P[L]
    full_title = f'{title} | PRO Dragon Hub' if title else 'PRO Dragon Hub | ' + ('Notícias de Dragon Ball' if L == 'pt' else 'Dragon Ball News')
    nav = [(k, s['nav'][k], p[k]) for k in ('news', 'anime', 'manga', 'games', 'shop', 'theories', 'quiz', 'arena', 'community')]
    t2_ = lambda a_, b_: a_ if L == 'pt' else b_
    GR = [(t2_('Notícias', 'News'), [('news', 'FO1Cz3AN3Uw', t2_('Últimas', 'Latest')), ('videos', 'RA3k_YNeXjQ', s['videos']), ('anime', 'pA8-urgh1UA', 'Anime'), ('manga', 'dbs_freeza_', s['nav']['manga']), ('games', 'dbs_vegeta_', s['nav']['games']), ('theories', '9ZC-SbDR6Z8', s['nav']['theories'])]),
          (t2_('Universo', 'Universe'), [(k_, v_, s['nav'][k_]) for k_, v_, _ in UNIVERSO]),
          (t2_('Jogar', 'Play'), [('arena', 'dbs_broly__', 'Arena'), ('quiz', 'dbs_shenron', 'Quiz'), ('avatar', 'dbs_vegetto', t2_('Seu avatar', 'Your avatar')), ('ranking', 'dbs_jiren__', 'Ranking'), ('start', 'dbs_whis___', t2_('Guia do site', 'Site guide'))])]
    na = []
    for g_, (t_, l_) in enumerate(GR):
        cols = 3 if len(l_) == 6 else len(l_); aq_ = path in [p[k_] for k_, *_ in l_ if k_ != 'arena'] or key in [k_ for k_, *_ in l_ if k_ != 'arena']
        ti_ = ''.join(f'<a href="{r}{p[k_]}"{" aria-current=page" if path == p[k_] else ""}><img loading="lazy" src="{r}assets/av/ic-{IC3[k_]}.webp" alt="" width="320" height="320"><b>{e(n_)}</b></a>' for k_, v_, n_ in l_)
        na.append(f'<div class="uni"><button type="button" class="uni-t{" on" if aq_ else ""}" aria-expanded="false" aria-controls="uni-p{g_}">{e(t_)}</button><div class="uni-p" id="uni-p{g_}" data-t="{e(t_)}" style="--c:{cols}" hidden>{ti_}</div></div>')
    gm_ = f'<button type="button" class="gvm" data-guiado>{t2_("Guia desta página", "Guide to this page")}</button>' if path in [p[k_] for k_ in ("home", "quiz", "arena", "community", "news", "ranking", "avatar", "profile")] else ''
    na.append(f'<a class="trn" href="{r}{p["trail"]}"{" aria-current=page" if key == "trail" else ""}><img src="{r}assets/av/esfera4.webp" alt="" width="28" height="28">{t2_("Trilha", "Path")}</a>')
    na.append(f'<a class="trn tra" href="{r}{p["arena"]}"{" aria-current=page" if key == "arena" else ""}><img src="{r}assets/av/ic-batalha.webp" alt="" width="30" height="30">Arena</a>')
    na.append(f'<a href="{r}{p["community"]}"{" aria-current=page" if key == "community" else ""}>{t2_("Comunidade", "Community")}</a>')
    na.append(gm_)
    navh = ''.join(na)
    pt_ = L == 'pt'
    so_m = f'<button type="button" class="nm-ac" data-abre-ac><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.500" r="2"/><path d="M4 8.500l8 1.500 8-1.500M12 10v5l-3.500 6M12 15l3.500 6"/></svg>{"Acessibilidade" if L == "pt" else "Accessibility"}</button><button type="button" class="nm-ac nm-sp" data-suporte><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.500h16v10.500H10.500L6 20v-4H4z"/><path d="M8.500 10.700h.01M12 10.700h.01M15.500 10.700h.01"/></svg>{"Falar com o suporte" if L == "pt" else "Get support"}</button>'
    IB = dict(home='<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', news='<path d="M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3v10a1.5 1.5 0 0 1-3 0M8 9h5M8 13h5M8 17h3"/>', arena='<path d="M4 4l10 10M20 4L10 14M6 14l4 4M18 14l-4 4M5 19l2-2M19 19l-2-2"/>', community='<path d="M4 5h16v11H9l-5 4z"/><path d="M8.500 9.500h7M8.500 12.500h4"/>', menu='<path d="M4 7h16M4 12h16M4 17h16"/>')
    ibx = lambda k_: f'<svg viewBox="0 0 24 24" aria-hidden="true">{IB[k_]}</svg>'
    baixo = ''.join(f'<a href="{r}{p[k_]}"{" aria-current=\"page\"" if k_ == key else ""}>{ibx(k_)}{t_}</a>' if k_ != 'trail' else f'<a class="trb" href="{r}{p[k_]}"{" aria-current=\"page\"" if k_ == key else ""}><img src="{r}assets/av/esfera4.webp" alt="" width="46" height="46">{t_}</a>' for k_, t_ in (('home', 'Início' if pt_ else 'Home'), ('news', 'Notícias' if pt_ else 'News'), ('trail', 'Trilha' if pt_ else 'Path'), ('community', 'Comunidade' if pt_ else 'Community'))) + f'<button type="button" data-menu aria-expanded="false" aria-controls="menu">{ibx("menu")}Menu</button>'
    luz = {'home': '#ff7a1a', 'news': '#ff7a1a', 'anime': '#2f7bff', 'beerus': '#2f7bff', 'manga': '#aab4dd', 'games': '#8b5cff', 'theories': '#b04bff', 'chars': '#ffb020', 'sagas': '#ff4a30', 'wiki': '#2fd6c0', 'guides': '#5fc84a', 'shop': '#ffb020', 'quiz': '#22c55e', 'arena': '#ff3d3d', 'community': '#19b8ff', 'videos': '#ff5a3a'}.get(key, '#ff7a1a')
    tick = [(a[L]['titulo'], r + p['art'].format(a['slug'])) for a in ART_L[L][:8]]
    tickhtml = ''.join(f'<a href="{u}"><i aria-hidden="true"></i>{e(t)}</a>' for t, u in tick)
    today = (f'{TODAY.day} de ' + ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][TODAY.month-1] + f' de {TODAY.year}') if L == 'pt' else TODAY.strftime('%B %-d, %Y')
    canon = ''
    if DOMAIN:
        canon = f'<link rel="canonical" href="{DOMAIN}/{path}">'
        if alt_ok: canon += f'<link rel="alternate" hreflang="{"pt-BR" if L=="pt" else "en"}" href="{DOMAIN}/{path}"><link rel="alternate" hreflang="{"en" if L=="pt" else "pt-BR"}" href="{DOMAIN}/{alt_path}"><link rel="alternate" hreflang="x-default" href="{DOMAIN}/{path if L == "pt" else alt_path}">'
    if title and desc == s['site_desc']:   # cada página com a sua descrição no Google
        desc = {'pt': {p['news']: 'Todas as notícias, análises e teorias de Dragon Ball do canal Rafa PRO, da mais nova para a mais antiga.', p['chars']: 'Personagens de Dragon Ball com ficha, história, transformações e vídeos: saiyajins, deuses, vilões e aliados.', p['videos']: 'Todos os vídeos do canal Rafa PRO sobre Dragon Ball, com filtro por tema e busca.', p['search']: 'Busque notícias, personagens, vídeos e verbetes de Dragon Ball no PRO Dragon Hub.'},
                'en': {p['news']: 'Every Dragon Ball story, analysis and theory from the PRO English channel, newest first.', p['chars']: 'Dragon Ball characters with profiles, story, transformations and videos: Saiyans, gods, villains and allies.', p['videos']: 'Every PRO English video about Dragon Ball, with topic filters and search.', p['search']: 'Search Dragon Ball news, characters, videos and encyclopedia entries on PRO Dragon Hub.'}}[L].get(path, f'{title}: {desc}')
    desc = SEO.resumo(path, title, desc, L); full_title = SEO.titulo(path, title, full_title)
    og_img = og_img or (f'{DOMAIN}/assets/compartilhar-{L}.jpg' if DOMAIN else '')
    og = f'<meta property="og:image" content="{og_img}">' if og_img else ''
    if DOMAIN: og += f'<meta property="og:url" content="{DOMAIN}/{path}">'
    crumbs_ld = ''
    if DOMAIN and key and path != p['home']:
        items = [(s['home'], p['home'])]
        if key in s['nav'] and path != p.get(key): items.append((s['nav'][key], p[key]))
        items.append((title or s['home'], path))
        crumbs_ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": nm, "item": f"{DOMAIN}/{u}"} for i, (nm, u) in enumerate(items)]}, ensure_ascii=False) + '</script>'
    if DOMAIN and path == p['home']:
        crumbs_ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "WebSite", "name": "PRO Dragon Hub", "url": f"{DOMAIN}/{path}", "inLanguage": 'pt-BR' if L == 'pt' else 'en',
            "potentialAction": {"@type": "SearchAction", "target": f"{DOMAIN}/{p['search']}?q={{search_term_string}}", "query-input": "required name=search_term_string"},
            "publisher": {"@type": "Organization", "name": "PRO Dragon Hub", "logo": f"{DOMAIN}/assets/logo.png", "sameAs": ["https://www.youtube.com/@rafapro1", "https://www.youtube.com/@proenglish1"]}}, ensure_ascii=False) + '</script>'
    cab, body = cena(L, path, body, r)
    if aside and not re.match(r'(pt/noticias|en/news)/.', path): aside = None
    INTRO = "else if(!l.getItem('pdh-capa')&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!JSON.parse(l.getItem('pdh-a11y')||'{}').motion){c.add('abre-capa');sessionStorage.setItem('pdh-on',1)}" if path == p['home'] else ''
    layout = f'<div class="layout wrap">{cab}<main id="conteudo">{body}</main><aside>{aside}</aside></div>' if aside else f'<div class="layout single wrap">{cab}<main id="conteudo">{body}</main></div>'
    modal = f'''<dialog id="videoModal" aria-label="{e(s['watch'])}"><div class="dhead"><span>PRO Dragon Hub</span><button class="close" type="button" aria-label="Fechar">×</button></div><div class="player"></div><div class="dfoot"><h3></h3><span class="fanflag" hidden>{e(s['fan'])}</span><div class="dbtns"><a class="cta dread" href="#" hidden></a><a class="cta ghost" target="_blank" rel="noopener" href="#">{e(s['fullyt'])}</a></div></div><div class="ad dad" data-lazy-ad role="complementary" aria-label="{e(s['ad'])}">{e(s['ad'])}</div></dialog>'''
    return f'''<!doctype html>
<html lang="{'pt-BR' if L == 'pt' else 'en'}" data-casa="{casas()}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp()}">
<script>if(self!==top){{try{{top.location=self.location}}catch(e){{}}document.documentElement.style.display="none"}}window.__er=[];addEventListener("error",function(e){{var t=e.target;if(t&&t.tagName==="IMG"){{var l=t.dataset.cai;if(l===undefined){{if("mq" in t.dataset&&t.srcset)t.removeAttribute("srcset");return}}if(!l){{t.remove();return}}l=l.split(" ");t.removeAttribute("srcset");t.className=t.className.replace("hq43","");t.src=l.shift();if(l.length)t.dataset.cai=l.join(" ");else t.removeAttribute("data-cai");return}}__er.push(e)}},true);addEventListener("load",function(e){{var t=e.target;if(t&&t.tagName==="IMG"&&"mq" in t.dataset&&t.srcset&&t.naturalWidth<=120)t.removeAttribute("srcset")}},true);addEventListener("submit",function(e){{if(e.target.className==="searchbox")e.preventDefault()}});addEventListener("unhandledrejection",function(e){{__er.push(e)}})</script>
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>html{{background:#050507;color-scheme:dark}}</style><title>{e(full_title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title or 'PRO Dragon Hub')}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="website">{og}
<meta name="twitter:card" content="summary_large_image">
{canon}{VERIFY}
<link rel="icon" href="{r}assets/favicon.png?v=dh1"><link rel="apple-touch-icon" href="{r}assets/apple-touch-icon.png?v=dh1"><link rel="manifest" href="{r}manifest.webmanifest"><meta name="theme-color" content="#050507">
<link rel="preconnect" href="https://i.ytimg.com"><link rel="preload" href="{r}assets/fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>{f'<link rel="preload" as="image" href="{r}assets/capa/sala-m.webp" media="(max-width:760px)" fetchpriority="high"><link rel="preload" as="image" href="{r}assets/capa/sala.webp" media="(min-width:761px)">' if path in (p["home"], p["trail"]) else ""}
<link rel="stylesheet" href="{r}assets/site.css?v={VER}">{'<link rel="stylesheet" href="' + r + 'assets/fas.css?v=' + VER + '">' if "data-a-fas" in body or key in ("games", "manga") else ""}
{extra_head}{crumbs_ld}{GA}
<script>try{{(function(){{var c=document.documentElement.classList,l=localStorage;if(Object.keys(l).some(function(k){{return/^sb-.+-auth-token$/.test(k)}})){{c.add('conta');var p=document.createElement('link');p.rel='preload';p.as='script';p.href='{r}assets/supabase.js?v=2.121.0';document.head.appendChild(p)}}{INTRO}}})()}}catch(e){{}}</script>
<script>try{{(function(){{var d=document.documentElement,c=d.classList,S=sessionStorage,q=(S.getItem('pdh-vt')||'').split('|'),v=+q[0],n=!S.getItem('pdh-on'),i=Date.now(),x;S.removeItem('pdh-vt');S.setItem('pdh-on',1);if(matchMedia('(prefers-reduced-motion:reduce)').matches||JSON.parse(localStorage.getItem('pdh-a11y')||'{{}}').motion)return;function cobre(){{var f=0;c.add('cobre');if(q[1])c.add('t-'+q[1]);function vai(){{if(f)return;f=1;requestAnimationFrame(function(){{requestAnimationFrame(function(){{c.remove('cobre');abre()}})}})}}document.addEventListener('DOMContentLoaded',vai);setTimeout(vai,900)}}function abre(){{c.add('abre');requestAnimationFrame(function(){{setTimeout(function(){{c.remove('abre','t-com','t-lang')}},850)}})}}if(v&&i-v<15000)return cobre();if(!n)return;c.add('carrega');for(var k=0;k<3;k++)new Image().src='{r}assets/av/canion'+k+'.webp';function fim(){{if(x)return;x=1;setTimeout(function(){{c.add('fecha');setTimeout(function(){{c.remove('carrega','fecha');abre()}},380)}},Math.max(0,{1500 if path == p['home'] else 1000}-(Date.now()-i)))}}document.addEventListener('readystatechange',fim);setTimeout(fim,2300)}})()}}catch(e){{}}</script>
</head>
<body class="k-{'login' if path == p['login'] else key or 'geral'}" style="--luz:{luz}">
<a class="skip" href="#conteudo">{'Pular para o conteúdo' if L == 'pt' else 'Skip to content'}</a>
{SVGDEFS}
{WARP(L)}
<div class="luz" aria-hidden="true"></div>{"" if path == p["home"] else mural(key, r, " cheio" if path == p["login"] else "" if cab else " curto")}
<header class="topo"><div class="tw"><a class="logo" href="{r}{p['home']}"><img src="{r}assets/capa/logo3d-p.webp" width="400" height="106" alt="PRO Dragon Hub"></a>
<nav class="mainnav" id="menu" aria-label="Menu"><div class="navlinks">{navh}{so_m}</div></nav>
<div class="hright"><button type="button" class="hauth" data-auth hidden aria-label="{'Entrar' if L == 'pt' else 'Sign in'}" aria-haspopup="true" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><span>{'Entrar' if L == 'pt' else 'Sign in'}</span></button>{f'<button type="button" class="gvq" data-guiado aria-label="{"Guia desta página" if L == "pt" else "Guide to this page"}" title="{"Guia desta página" if L == "pt" else "Guide to this page"}">?</button>' if path in [p[k_] for k_ in ("home", "quiz", "arena", "community", "news", "ranking", "avatar", "profile")] else ""}<a class="hsearch" href="{r}{p['search']}" aria-label="{e(s['searchbtn'])}" title="{e(s['searchbtn'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></a>
  <nav class="lang" aria-label="Idioma / Language"><a href="{r}{path if L == 'pt' else alt_path}" hreflang="pt-BR" title="Português"{' aria-current="true"' if L == 'pt' else ''}>{FLAG_PT}<span class="sg">PT</span></a><a href="{r}{alt_path if L == 'pt' else path}" hreflang="en" title="English"{' aria-current="true"' if L == 'en' else ''}>{FLAG_EUA}<span class="sg">EN</span></a></nav></div></div></header>
<nav class="baixo" aria-label="{'Atalhos' if L == 'pt' else 'Shortcuts'}">{baixo}</nav>
<div class="ticker" role="region" aria-label="{e(s['latest'])}"><div class="wrap"><strong>{BOLT}{e(s['latest'])}</strong><div class="tickwin"><div class="ticktrack">{tickhtml}{tickhtml}</div></div></div></div>
{layout}
<footer><div class="wrap foot">
<div><b>{e(s['footer_who'])}</b><p>{s['footer_txt']}</p><p class="legal">{e(s['legal'])}</p><p class="legal">© {TODAY.year} PRO Dragon Hub. {'Proibido copiar o site, os guerreiros, os jogos e os textos sem autorização.' if L == 'pt' else 'Copying the site, fighters, games or texts without permission is not allowed.'}</p></div>
<nav aria-label="{e(s['news'])}"><b>{'Seções' if L=='pt' else 'Sections'}</b><a href="{r}{p['news']}">{e(s['news'])}</a><a href="{r}{p['videos']}">{e(s['videos'])}</a><a href="{r}{p['chars']}">{e(s['chars'])}</a><a href="{r}{p['wiki']}">{e(s['nav']['wiki'])}</a><a href="{r}{p['posts']}">{'Mural do canal' if L=='pt' else 'Channel posts'}</a><a href="{r}{p['cal']}">{'Calendário' if L=='pt' else 'Calendar'}</a><a href="{r}{p['beerus']}">Dragon Ball Super: Beerus</a></nav>
<nav aria-label="{'Participe' if L=='pt' else 'Join in'}"><b>{'Participe' if L=='pt' else 'Join in'}</b><a href="{r}{p['start']}">{'Guia do site' if L=='pt' else 'Site guide'}</a><a href="{r}{p['community']}">{'Comunidade' if L=='pt' else 'Community'}</a><a href="{r}{p['arena']}">Arena</a><a href="{r}{p['quiz']}">Quiz</a><a href="{r}{p['ranking']}">{'Ranking dos usuários' if L=='pt' else 'User ranking'}</a><a href="{r}{p['avatar']}">{'Monte seu avatar' if L=='pt' else 'Build your avatar'}</a><a href="{DISCORD}" target="_blank" rel="noopener">Discord</a></nav>
<nav aria-label="YouTube"><b>{'Canal' if L=='pt' else 'Channel'}</b>{'<a href="https://www.youtube.com/@rafapro1" target="_blank" rel="noopener">Rafa PRO no YouTube</a><a href="https://www.youtube.com/@rafapro1/shorts" target="_blank" rel="noopener">Shorts</a><a href="https://www.youtube.com/@rafapro1/posts" target="_blank" rel="noopener">Posts</a>' if L=='pt' else '<a href="https://www.youtube.com/@proenglish1" target="_blank" rel="noopener">PRO English on YouTube</a><a href="https://www.youtube.com/@proenglish1/shorts" target="_blank" rel="noopener">Shorts</a><a href="https://www.youtube.com/@proenglish1/posts" target="_blank" rel="noopener">Posts</a>'}</nav>
<nav aria-label="{e(s['about'])}"><b>{'Institucional' if L=='pt' else 'Company'}</b><a href="{r}{p['about']}">{e(s['about'])}</a><a href="{r}{p['contact']}">{'Contato' if L=='pt' else 'Contact'}</a><a href="{r}{p['contact']}" data-suporte>{'Suporte' if L=='pt' else 'Support'}</a><a href="{r}{p['ads']}">{'Parcerias' if L=='pt' else 'Partnerships'}</a><a href="{r}{p['editorial']}">{'Política editorial' if L=='pt' else 'Editorial policy'}</a><a href="{r}{p['privacy']}">{'Privacidade' if L=='pt' else 'Privacy'}</a><a href="{r}{p['terms']}">{'Termos' if L=='pt' else 'Terms'}</a><a href="{r}{p['copyright']}">{'Direitos autorais' if L=='pt' else 'Copyright'}</a><a href="{r}{p['delconta']}">{'Excluir conta' if L=='pt' else 'Delete account'}</a></nav>
</div></footer>
<a class="totop" href="#conteudo" aria-label="{'Voltar ao topo' if L=='pt' else 'Back to top'}"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5" fill="url(#gb)" stroke="#030717" stroke-width="1.4"/><path d="M10 18l6-6 6 6" fill="none" stroke="#7a1d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
<div class="kibar" aria-hidden="true"></div>
{a11y_panel(L, r)}
{modal}
{scripts}
<script src="{r}assets/config.js"></script>
<script src="{r}assets/site.js" defer></script>
<script src="{r}assets/novo.js" defer></script><script src="{r}assets/vivo.js" defer></script>
<script>window.PDH={{v:"{VER}",root:"{r}",lang:"{L}",profile:"{p['profile']}",ranking:"{p['ranking']}",community:"{p['community']}",avatar:"{p['avatar']}",start:"{p['start']}",arena:"{p['arena']}",quiz:"{p['quiz']}",login:"{p['login']}",shop:"{p['shop']}",trail:"{p['trail']}",home:"{p['home']}",news:"{p['news']}",ads:"{p['ads']}",painel:"{p['painel']}",dc:"{DISCORD}",terms:"{p['terms']}",privacy:"{p['privacy']}",yt:"{'@rafapro1' if L == 'pt' else '@proenglish1'}"}};</script>
<script src="{r}assets/avatares.js" defer></script>
<script src="{r}assets/avatar.js" defer></script>
<script src="{r}assets/comunidade.js" defer></script>
<script src="{r}assets/arena.js" defer></script>{fim}
</body>
</html>'''

A11Y_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2.2"/><path d="M4 7.5c2.6.9 5.3 1.3 8 1.3s5.4-.4 8-1.3M12 8.8V14m0 0-3.2 7M12 14l3.2 7"/></svg>'
SPK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'
HANDS_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10m0-.5V4a1.5 1.5 0 0 1 3 0v6m0-4.5a1.5 1.5 0 0 1 3 0V11m0-3.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.3 16a1.6 1.6 0 0 1 2.5-2L7 15.5"/></svg>'
def _sw(key, label, hint):
    return f'<button type="button" class="a11y-sw" role="switch" aria-checked="false" data-a11y="{key}"><span><b>{label}</b><small>{hint}</small></span><i aria-hidden="true"></i></button>'
def a11y_panel(L, r):
    t = dict(pt=dict(title='Acessibilidade', intro='Ajuste o site do seu jeito. As escolhas ficam salvas neste aparelho.', listen='Ouvir esta página', listen_s='Narração com pausa, velocidade e tempo', libras='Traduzir em Libras', libras_s='O intérprete do VLibras sinaliza o texto inteiro', g_read='Leitura', size='Tamanho do texto', smaller='Diminuir texto', normal='Tamanho normal', bigger='Aumentar texto',
                     spacing=('Texto espaçado', 'Mais espaço entre linhas e letras'), font=('Fonte de leitura fácil', 'Letras mais simples e largas'), links=('Destacar links', 'Sublinha tudo que é clicável'),
                     g_view='Visual e vídeos', contrast=('Alto contraste', 'Fundo preto, texto branco e amarelo'), motion=('Pausar animações', 'Para movimentos e trocas automáticas'), cc=('Legendas nos vídeos', 'Abre os vídeos com legenda ligada'),
                     reset='Restaurar padrão', more='Como o site é acessível', close='Fechar'),
             en=dict(title='Accessibility', intro='Adjust the site your way. Your choices are saved on this device.', listen='Listen to this page', listen_s='Narration with pause, speed and time', libras='', libras_s='', g_read='Reading', size='Text size', smaller='Smaller text', normal='Normal size', bigger='Bigger text',
                     spacing=('Wider spacing', 'More room between lines and letters'), font=('Easy-read font', 'Simpler, wider letters'), links=('Highlight links', 'Underlines everything clickable'),
                     g_view='Display and videos', contrast=('High contrast', 'Black background, white and yellow text'), motion=('Pause animations', 'Stops motion and auto-rotating slides'), cc=('Captions on videos', 'Opens videos with captions turned on'),
                     reset='Reset to default', more='How this site is accessible', close='Close'))[L]
    libras_btn = f'<button type="button" class="a11y-big" data-a11y="libras">{HANDS_ICON}<span><b>{t["libras"]}</b><small>{t["libras_s"]}</small></span></button>' if L == 'pt' else ''
    vl = '' if L != 'pt' else '<script>window.VLibrasWidget={path:"https://vlibras.gov.br/app"};</script>'
    return f'''<button class="sp-btn" type="button" data-suporte aria-expanded="false" aria-label="{'Suporte' if L == 'pt' else 'Support'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.500h16v10.500H10.500L6 20v-4H4z"/><path d="M8.500 10.700h.01M12 10.700h.01M15.500 10.700h.01"/></svg><span>{'Suporte' if L == 'pt' else 'Support'}</span></button>
<button class="a11y-btn" type="button" aria-label="{t['title']}" aria-expanded="false" aria-controls="a11y">{A11Y_ICON}<span class="a11y-btn-t">{t['title']}</span></button>
<div class="a11y" id="a11y" role="dialog" aria-modal="false" aria-labelledby="a11y-t" hidden>
<div class="a11y-head"><div><b id="a11y-t">{t['title']}</b><p>{t['intro']}</p></div><button type="button" class="a11y-x" data-a11y="close" aria-label="{t['close']}">×</button></div>
<div class="a11y-body">
<button type="button" class="a11y-big" data-a11y="listen">{SPK_ICON}<span><b>{t['listen']}</b><small>{t['listen_s']}</small></span></button>
{libras_btn}
<h3>{t['g_read']}</h3>
<div class="a11y-size"><span id="a11y-sz">{t['size']}</span><div role="group" aria-labelledby="a11y-sz"><button type="button" data-a11y="font-" aria-label="{t['smaller']}">A−</button><output data-a11y-size>100%</output><button type="button" data-a11y="font+" aria-label="{t['bigger']}">A+</button></div></div>
{_sw('spacing', *t['spacing'])}{_sw('font', *t['font'])}{_sw('links', *t['links'])}
<h3>{t['g_view']}</h3>
{_sw('contrast', *t['contrast'])}{_sw('motion', *t['motion'])}{_sw('cc', *t['cc'])}
</div>
<div class="a11y-foot"><button type="button" class="a11y-reset" data-a11y="reset">{t['reset']}</button><a href="{r}{P[L]['about']}#acessibilidade">{t['more']}</a></div>
</div>{vl}'''

def ad(L, cls=''):
    return f'<div class="ad {cls}" role="complementary" aria-label="{S[L]["ad"]}">{S[L]["ad"]}</div>'

# cartão do canal. Os números, a foto, o banner e o último vídeo vêm do YouTube a cada 3 horas (data/canais.json, criado pelo fetch_videos.py); sem ele valem estes
CANAIS = {'pt': dict(n='Rafa PRO', h='@rafapro1', subs='471 mil', banner='https://yt3.googleusercontent.com/YrkumBKiiHMXU4Z9mSXAhY2dovJzGKr1UfdRyHR7w-D_8_t4zC0EHIaEs790s-sudZrb-YCKVw'),
          'en': dict(n='PRO English', h='@proenglish1', subs='172K', banner='https://yt3.googleusercontent.com/wM_yuyM3W6YWhPe1HA0h-siybIb4aBOswPGppAFZZ9EawnvVemXj09n-nYJefHbBBNZ1p2zL')}
try:
    for k_, v_ in json.load(open(os.path.join(ROOT, 'data', 'canais.json'), encoding='utf-8')).items():
        if k_ in CANAIS: CANAIS[k_].update({a: x for a, x in v_.items() if x})
except Exception: pass
YTI = '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#fff"/><path d="M11 5.500v9l8-4.500Z" fill="#d61f1f"/></svg>'
def canal_card(L, r, vids=None):
    c = CANAIS[L]; pt = L == 'pt'; yt = f'https://www.youtube.com/{c["h"]}'
    bn = lambda w: f'{c["banner"]}=w{w}-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj'
    sub = f'<a class="inscr" data-inscreve href="{yt}?sub_confirmation=1" target="_blank" rel="noopener">{YTI}<span>{"Inscrever-se" if pt else "Subscribe"}</span></a>'
    foto = f'<span class="cfoto">{canal_img(L, r, 96, "", True)}</span>'
    num = f'<p class="csubs"><b>{e(c["subs"])}</b> {"inscritos" if pt else "subscribers"}</p>'
    if vids is None:
        return f'<section class="panel canal mini"><span class="cban"><img loading="lazy" src="{bn(1060)}" alt="" data-cai=""></span><div class="cinfo">{foto}<h2>{e(c["n"])}</h2>{num}{sub}</div></section>'
    ult = c.get('ultimo') or (dict(id=vids[0]['id'], t=vids[0]['t']) if vids else None)
    vd = f'<div class="cvidbox"><h3>{"Último vídeo" if pt else "Latest video"}</h3><div class="cvid" data-yt="{e(ult["id"])}" data-t="{e(ult["t"])}"><button type="button" aria-label="{"Assistir: " if pt else "Watch: "}{e(ult["t"])}"><img loading="lazy" src="https://i.ytimg.com/vi/{e(ult["id"])}/hqdefault.jpg" alt=""><i></i></button></div><p>{e(ult["t"])}</p></div>' if ult else ''
    perks = ['Moldura de fogo e cartão VIP no perfil', 'Roupas e itens de avatar só de membro', '200 pontos por mês no ranking'] if pt else ['Fire frame and VIP card on your profile', 'Avatar outfits and items just for members', '200 ranking points every month']
    return f"""<section class="canal" aria-labelledby="canal-t"><span class="cban"><img loading="lazy" src="{bn(1707)}" alt="" data-cai=""></span><div class="cgrid"><div class="cinfo">{foto}<div><h2 id="canal-t">{e(c["n"])}</h2><p class="chand">{e(c["h"])}</p></div><ul class="cnum"><li><b>{e(c["subs"])}</b>{"inscritos" if pt else "subscribers"}</li><li><b>{len(VIDEOS[L])}</b>{"vídeos aqui no site" if pt else "videos on this site"}</li></ul><p class="cfrase">{"Teorias, notícias e análises de Dragon Ball em vídeo, direto no YouTube." if pt else "Dragon Ball theories, news and analysis on video, right on YouTube."}</p><div class="cbts">{sub}<a class="cta ghost" href="{yt}" target="_blank" rel="noopener">{"Ver o canal" if pt else "Visit the channel"}</a></div></div>{vd}</div>
<div class="cmemb"><span class="cvip" aria-hidden="true"></span><div><h3>{"Membro do canal ganha aqui no site" if pt else "Channel members get this on the site"}</h3><ul>{"".join(f"<li>{e(x)}</li>" for x in perks)}</ul></div><div class="cmb"><a class="cta ghost" href="{yt}/join" target="_blank" rel="noopener">{"Seja membro" if pt else "Become a member"}</a><a class="cja" href="{r}{P[L]['profile']}#mis">{"Já sou membro" if pt else "Already a member"}</a></div></div></section>"""

def slide_ep(L, r):
    # primeiro quadro da capa: contagem do próximo episódio, no centro
    s = S[L]; pt = L == 'pt'; nxt = next_ep()
    sched = [[f'{"Episódio" if pt else "Episode"} {n}', dt.strftime('%Y-%m-%dT%H:%M:00Z')] for n, dt in EPS if dt]
    clock = f'<div class="clock" data-countdown="{iso(nxt[1])}" data-schedule="{e(json.dumps(sched))}">' + ''.join(f'<div><b>00</b><small>{s[k]}</small></div>' for k in 'dhms') + '</div>'
    sala = ('pt/episodios/beerus-ep-%d.html' if pt else 'en/episodes/beerus-ep-%d.html') % nxt[0]
    return f'''<div class="slide on s-ep" data-i="0">{img_max('BRt9s9DHZu4', 'art')}<div class="lead"><div class="tagrow"><span class="tag">{'Próximo episódio' if pt else 'Next episode'}</span><span>{'Crunchyroll, 13h de Brasília' if pt else 'Crunchyroll, same day as Japan'}</span></div><h2 class="big"><span data-epnum>{'Episódio' if pt else 'Episode'} {nxt[0]}</span> {'de' if pt else 'of'} Dragon Ball Super: Beerus</h2>{clock}<p class="s-ep-b"><a class="cta" href="{r}{sala}">{'Entrar na sala do episódio' if pt else 'Enter the episode room'}</a><a class="cta ghost" href="#palpite" data-palpite-b hidden>{'Dar meu palpite' if pt else 'Make my pick'}</a></p></div></div>'''

def aside_html(L, r, canal=True):
    s = S[L]; p = P[L]
    sched = [[f'{"Episódio" if L=="pt" else "Episode"} {n}', dt.strftime('%Y-%m-%dT%H:%M:00Z')] for n, dt in EPS if dt]
    nxt = next_ep()
    clock = f'<div class="clock" data-countdown="{iso(nxt[1])}" data-schedule="{e(json.dumps(sched))}"><div><b>00</b><small>{s["d"]}</small></div><div><b>00</b><small>{s["h"]}</small></div><div><b>00</b><small>{s["m"]}</small></div><div><b>00</b><small>{s["s"]}</small></div></div>'
    cd = f'''<section class="panel"><h2 class="asidehead">{e(s['nextep'])}</h2><div class="countdown"><p class="label" data-epnum>{"Episódio" if L=="pt" else "Episode"} {nxt[0]}</p><h3>Dragon Ball Super: Beerus</h3>{clock}<p>{'Crunchyroll, 13h no horário de Brasília.' if L=='pt' else 'Crunchyroll, same day as Japan.'}</p><a href="{r}{p['beerus']}">{e(s['epguide'])}</a></div></section>'''
    chars = ''.join(f'<a class="entry" href="{r}{p["char"].format(k)}"><img loading="lazy" src="{thumb(vid, "mqdefault")}" alt="" style="object-position:{POS.get(k)}"><span><b>{e(name)}</b><small>{e(dpt if L=="pt" else den)}</small></span>{ARROW}</a>' for k, name, vid, dpt, den, _ in CHARS[:6])
    ch = f'<section class="panel"><h2 class="asidehead">{e(s["chars"])}</h2>{chars}<a class="entry" href="{r}{p["chars"]}"><span><b>{"Ver todos" if L=="pt" else "See all"}</b></span>{ARROW}</a></section>'
    chans = canal_card(L, r) if canal else ''
    ev = upcoming(L)[:3]
    evh = ''.join(f'<li title="{e(x["quando"])}: {e(x["t"])}"><span class="evd">{e(x["qc"])}</span><b>{e(x["ts"])}</b></li>' for x in ev)
    calp = f'<section class="panel"><h2 class="asidehead">{"Próximas datas" if L == "pt" else "Coming up"}</h2><ul class="evmini">{evh}</ul><a class="entry" href="{r}{p["cal"]}"><span><b>{"Calendário completo" if L == "pt" else "Full calendar"}</b></span>{ARROW}</a></section>' if ev else ''
    if not canal: cd = ''   # na capa a contagem fica na faixa do episódio
    return cd + calp + ch + chans + ad(L, 'tall')

MES_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
def shortdate(dt, L):
    return f'{dt.day} {MES_PT[dt.month - 1]}' if L == 'pt' else dt.strftime('%b ') + str(dt.day)

def upcoming(L):
    out = []
    for n, dt in EPS:
        if dt and dt.date() >= TODAY:
            out.append(dict(d=dt.strftime('%Y-%m-%d'), cat='anime', quando=fdate(dt.strftime('%Y-%m-%d'), L), qc=shortdate(dt, L), ts=(f'Super: Beerus, ep. {n}'), t=(f'Dragon Ball Super: Beerus, episódio {n}' if L == 'pt' else f'Dragon Ball Super: Beerus, episode {n}'),
                            x=('Na Crunchyroll às 13h, horário de Brasília.' if L == 'pt' else 'On Crunchyroll at 11 a.m. ET, 4 p.m. in the UK.'), src=None, art=None, ep=True))
    for ev in EVENTOS:
        if ev.get('pt_only') and L == 'en': continue
        if (ev.get('fim') or ev['d']) < TODAY.isoformat(): continue
        out.append(dict(d=ev['d'], cat=ev['cat'], quando=ev['quando'][0 if L == 'pt' else 1], qc=ev['qc'][0 if L == 'pt' else 1], ts=ev['ts'][0 if L == 'pt' else 1], t=ev['t'][0 if L == 'pt' else 1], x=ev['x'][0 if L == 'pt' else 1], src=ev.get('src'), art=ev.get('art')))
    out.sort(key=lambda x: x['d'])
    return out

def art_card(a, L, r, wide=False):
    s = S[L]; i = imgid(a, L)
    tk = 't-' + TKC[a['tipo']]
    return f'''<article class="post{' wide' if wide else ''}"><div class="thumb">{img_sd(i)}</div><div class="copy"><div class="tagrow"><span class="tag {tk}">{e(s['tipo'][a['tipo']])}</span><span>{e(a['serie'])}</span></div><h3><a href="{r}{P[L]['art'].format(a['slug'])}">{e(a[L]['titulo'])}</a></h3><small><span>{fdate(a['date'], L)}</span><span>{readmin(a, L)} {s['min']}</span></small></div></article>'''

# objeto 3D de cada categoria da loja, escolhido pela busca
def loja3d(q, r):
    q = q.lower(); k = next((v for ks, v in ((('artbook', 'manga', 'mangá'), 'manga'), (('blu-ray',), 'disco'), (('camiseta', 'shirt', 'hoodie'), 'camiseta'), (('poster',), 'poster'), (('chaveiro', 'keychain', 'pelucia', 'plush'), 'chaveiro'), (('card game',), 'pergunta'), (('esferas do', 'replica'), 'estojo'), (('banpresto', 'estatua'), 'colecionaveis'), (('figure', 'figuarts', 'funko', 'figura'), 'figura')) if any(x in q for x in ks)), 'jogos')
    return f'<img src="{r}assets/av/ic-{k}.webp" alt="" loading="lazy" width="320" height="320">'
SECSHOP = {
 'manga': [('Mangá Dragon Ball Super', 'Dragon Ball Super manga', 'Volumes do mangá de Toyotarou', 'Toyotarou\'s manga volumes', 'dragon ball super manga'),
           ('Dragon Ball clássico', 'Classic Dragon Ball manga', 'Edições do mangá de Toriyama', 'Toriyama\'s original manga', 'dragon ball manga toriyama'),
           ('Edições especiais e boxes', 'Box sets', 'Coleções completas e edições de luxo', 'Complete collections and deluxe editions', 'dragon ball box manga'),
           ('Guias e artbooks', 'Guides and artbooks', 'Livros oficiais sobre a série', 'Official books about the series', 'dragon ball artbook guia')],
 'games': [('Sparking! ZERO', 'Sparking! ZERO', 'Para PS5, Xbox, PC e Switch', 'For PS5, Xbox, PC and Switch', 'dragon ball sparking zero'),
           ('Xenoverse 2', 'Xenoverse 2', 'O RPG de luta com criação de personagem', 'The fighting RPG with your own character', 'dragon ball xenoverse 2'),
           ('FighterZ', 'FighterZ', 'Luta 2D da Arc System Works', 'Arc System Works 2D fighter', 'dragon ball fighterz'),
           ('Kakarot', 'Kakarot', 'Reviva a história de Z em mundo aberto', 'Relive Z\'s story in an open world', 'dragon ball z kakarot')],
 'anime': [('Dragon Ball Z em Blu-ray e DVD', 'Dragon Ball Z on Blu-ray and DVD', 'Para ter a série na estante', 'Keep the series on your shelf', 'dragon ball z blu-ray'),
           ('Dragon Ball Super em Blu-ray e DVD', 'Dragon Ball Super on Blu-ray and DVD', 'Temporadas e filmes', 'Seasons and movies', 'dragon ball super blu-ray'),
           ('Camisetas e moletons', 'Shirts and hoodies', 'Roupas oficiais da série', 'Official apparel', 'camiseta dragon ball'),
           ('Pôsteres e decoração', 'Posters and decor', 'Para o quarto de fã', 'For your fan room', 'poster dragon ball')],
 'chars': [('Figures do Goku', 'Goku figures', 'Do Super Saiyajin ao Instinto Superior', 'From Super Saiyan to Ultra Instinct', 'figure goku dragon ball'),
           ('Figures do Vegeta', 'Vegeta figures', 'O príncipe em várias formas', 'The prince in many forms', 'figure vegeta dragon ball'),
           ('S.H.Figuarts', 'S.H.Figuarts', 'Bonecos articulados da Bandai', 'Bandai\'s articulated figures', 's.h.figuarts dragon ball'),
           ('Banpresto e Ichiban Kuji', 'Banpresto and Ichiban Kuji', 'Estátuas para colecionar', 'Collectible statues', 'banpresto dragon ball')],
}
def shop_strip(L, key, r):
    base = 'https://www.amazon.com.br/s?k=' if L == 'pt' else 'https://www.amazon.com/s?k='
    tiles = ''.join(f'<a class="shoptile aff com3d" href="{base}{q.replace(" ", "+")}" target="_blank" rel="sponsored nofollow noopener">{loja3d(q, r)}<b>{e(tp if L == "pt" else te)}</b><small>{e(dp if L == "pt" else de)}</small><em>{"Ver ofertas" if L == "pt" else "See deals"}</em></a>' for tp, te, dp, de, q in SECSHOP[key])
    note = 'Links de afiliado da Amazon: o portal pode ganhar uma comissão, sem custo extra para você.' if L == 'pt' else 'Amazon affiliate links: the site may earn a commission at no extra cost to you.'
    return f'<section style="margin-top:38px">{sectitle(("Colecionáveis" if L == "pt" else "Collectibles"), (("Ver a loja" if L == "pt" else "See the shop"), r + P[L]["shop"]))}<p class="count">{e(note)}</p><div class="shopgrid">{tiles}</div></section>'

def char_shop(L, k, n, r):
    base = 'https://www.amazon.com.br/s?k=' if L == 'pt' else 'https://www.amazon.com/s?k='
    q = n.replace('Número', 'Android').replace('Majin ', '')
    items = [('Action figures e estátuas', 'Action figures and statues', f'Bonecos de {n} para a estante', f'{n} figures for your shelf', f'{q} dragon ball figure'),
             ('Funko Pop', 'Funko Pop', f'A versão Funko de {n}', f'The Funko version of {n}', f'funko pop {q} dragon ball'),
             ('Camisetas e moletons', 'T-shirts and hoodies', f'Roupas com estampa de {n}', f'Apparel featuring {n}', (f'camiseta {q} dragon ball' if L == 'pt' else f'{q} dragon ball t-shirt')),
             ('Chaveiros, cards e pôsteres', 'Keychains, cards and posters', f'Lembranças menores de {n}', f'Smaller {n} keepsakes', f'{q} dragon ball chaveiro' if L == 'pt' else f'{q} dragon ball keychain')]
    tiles = ''.join(f'<a class="shoptile aff com3d" href="{base}{qq.replace(" ", "+")}" target="_blank" rel="sponsored nofollow noopener">{loja3d(qq, r)}<b>{e(tp if L == "pt" else te)}</b><small>{e(dp if L == "pt" else de)}</small><em>{"Ver ofertas" if L == "pt" else "See deals"}</em></a>' for tp, te, dp, de, qq in items)
    note = 'Links de afiliado da Amazon: o portal pode ganhar uma comissão, sem custo extra para você.' if L == 'pt' else 'Amazon affiliate links: the site may earn a commission at no extra cost to you.'
    return f'<section style="margin-top:38px" id="colecionaveis">{sectitle((f"Colecionáveis de {n}" if L == "pt" else f"{n} collectibles"), (("Ver a loja" if L == "pt" else "See the shop"), r + P[L]["shop"]))}<p class="count">{e(note)}</p><div class="shopgrid">{tiles}</div></section>'

def char_nav(L, has_bio, has_arts, has_vids):
    it = []
    if has_bio: it.append(('bio', 'Biografia' if L == 'pt' else 'Biography'))
    if has_arts: it.append(('materias', 'Matérias' if L == 'pt' else 'Articles'))
    if has_vids: it.append(('videos', 'Vídeos' if L == 'pt' else 'Videos'))
    it.append(('colecionaveis', 'Colecionáveis' if L == 'pt' else 'Collectibles'))
    return '<nav class="charnav" aria-label="' + ('Nesta página' if L == 'pt' else 'On this page') + '">' + ''.join(f'<a href="#{a}">{e(b)}</a>' for a, b in it) + '</nav>'

def convite_dc(L, a_, b_):
    return f'<p class="dsc-l">{e(a_)} <a href="{DISCORD}" target="_blank" rel="noopener">{e(b_)}</a></p>'
def qrel_html(a, L, path):
    if a['slug'] not in QM: return ''
    r = '../' * path.count('/'); u = r + P[L]['qquiz'].format(a['slug'])
    t = ('Teste o que você aprendeu', 'Dez perguntas sobre esta matéria. Acerte 7 e a lição de hoje está feita.', 'Fazer o teste', 'Até 60 pontos', 'Abre a cápsula do dia') if L == 'pt' else ('Test what you learned', 'Ten questions about this story. Get 7 right and today\'s lesson is done.', 'Take the test', 'Up to 60 points', 'Opens the daily capsule')
    return f'<section class="qrel" aria-labelledby="qrel-t"><div class="cena-f" aria-hidden="true"><i></i><i></i><i></i></div><div class="qr-t"><h2 id="qrel-t">{t[0]}</h2><p>{e(t[1])}</p><ul><li>{t[3]}</li><li>{t[4]}</li></ul><a class="cta" href="{u}" target="_blank" rel="noopener">{t[2]} <span class="vh">{"(abre em nova aba)" if L == "pt" else "(opens in a new tab)"}</span></a></div><img src="{r}assets/av/ab-quiz.webp" alt="" width="500" height="530" loading="lazy"></section>'

def vid_card(v, L):
    s = S[L]
    fan = f'<span class="fanflag">{e(s["k_fa"][:-1] if L=="pt" else "Fan story")}</span>' if v['k'] == 'historia_de_fa' else ''
    return f'''<article class="post"><div class="thumb">{img_sd(v['id'])}<span class="play">▶</span></div><div class="copy"><div class="tagrow"><span class="tag t-serie">{e(v['s'])}</span>{fan}</div><h3><button type="button" data-video="{vdata(v)}">{e(v['t'])}</button></h3></div></article>'''

def post_card(x, L):
    return f'<a class="postcard" href="https://www.youtube.com/post/{x["id"]}" target="_blank" rel="noopener"><img loading="lazy" src="{x["img"]}=s720" alt=""><span class="ptxt">{e(x["t"])}</span><small><span>{e(x["quando"])}</span><span>{e(x["likes"])} {"curtidas" if L == "pt" else "likes"}</span></small></a>'

def fandom_box(k, n, L):
    if k not in FANDOM_SLUG: return ''
    return f'<p class="notice fan" style="margin-top:30px">{"Quer ainda mais detalhes sobre " + e(n) + "? Veja a ficha completa na" if L == "pt" else "Want even more about " + e(n) + "? See the full entry on the"} <a href="{FANDOM}{FANDOM_SLUG[k]}" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:underline">Dragon Ball Wiki Brasil (Fandom)</a>.</p>'

def foto_extra(k, alt='', lazy=True):
    vid, pos, *z = EXTRA_FOTO[k]; z = z[0].split() if z else None
    st = f'object-position:{pos};--px:{pos.split()[0]}' + (f';--z:{z[0]};transform-origin:{z[1]} {z[2]}' if z else '')
    return f'<img {"loading=lazy " if lazy else ""}class="{"zf" if z else ""}{hqcls(vid)}" src="{thumb(vid, "maxresdefault")}" data-hq="{thumb(vid, "hqdefault")}" alt="{e(alt)}" style="{st}">'

# arte dos cartões de navegação (capas dos vídeos do canal, sem texto): chave -> (vídeo, posição)
ARTE = {'ordem': ('dbs_trunks_', '26% 30%'), 'formas': ('pA8-urgh1UA', '22% 40%'), 'chars': ('dbs_sabios_', '36% 30%'), 'series': ('tgI2Dl66kUA', '70% 40%'), 'wiki': ('dbs_dragao_', '50% 40%'), 'quem': ('dbs_duelo__', '50% 40%'), 'tier': ('TMNOZJ_z3vs', '50% 40%'), 'teste': ('GI6Ytom7JqU', '50% 40%'),
        'transformacoes': ('pA8-urgh1UA', '22% 40%'), 'esferas': ('dbs_dragao_', '50% 40%'), 'toriyama': ('tgI2Dl66kUA', '70% 40%'), 'anime-manga': ('dH7WgB5q2QE', '62% 40%'), 'dublagem': ('GaxaTdLWkJ8', '50% 40%'), 'deuses': ('TMNOZJ_z3vs', '50% 40%'), 'tecnicas': ('iP348J-n6Jw', '50% 40%'),
        'dragon-ball': ('tgI2Dl66kUA', '70% 40%'), 'dragon-ball-z': ('kHNFHvAI9x0', '50% 40%'), 'dragon-ball-gt': ('8epGMrH5lKQ', '50% 40%'), 'dragon-ball-super': ('Fe81sGwV0hc', '50% 40%'), 'dragon-ball-daima': ('GaxaTdLWkJ8', '20% 40%'), 'beerus': ('BRt9s9DHZu4', '60% 40%')}
def arte(k):
    vid, pos = ARTE[k]
    return f'<img loading="lazy" class="{hqcls(vid).strip()}" src="{thumb(vid, "maxresdefault")}" data-hq="{thumb(vid, "hqdefault")}" alt="" style="object-position:{pos};--px:{pos.split()[0]}">'

def mono(n, color, cls='mono'):
    dig = re.findall(r'\d+', n)
    ini = dig[0] if dig else ''.join(w[0] for w in n.split()[:2]).upper()
    return f'<div class="{cls}" style="--c:{color}" aria-hidden="true"><span>{e(ini)}</span>{BALL4}</div>'

def short_card(v, L):
    return f'<button type="button" class="short" data-video="{vdata(v)}"><span class="sthumb"><img loading="lazy" src="https://i.ytimg.com/vi/{v["id"]}/oardefault.jpg" data-hq="{thumb(v["id"])}" alt=""><span class="play">▶</span></span><span class="stitle">{e(v["t"])}</span></button>'

CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>'
def ball_svg(n, cls=''):
    pos = {1: [(16, 16)], 2: [(11, 16), (21, 16)], 3: [(16, 10), (10, 20), (22, 20)], 4: [(11, 11), (21, 11), (11, 21), (21, 21)],
           5: [(16, 16), (9, 9), (23, 9), (9, 23), (23, 23)], 6: [(10, 9), (22, 9), (10, 16), (22, 16), (10, 23), (22, 23)],
           7: [(16, 16), (16, 7), (16, 25), (8, 11), (24, 11), (8, 21), (24, 21)]}
    star = 'M0-16 4.7-5.2 16-4.9 7.3 2.3 10 13.5 0 7.3-10 13.5-7.3 2.3-16-4.9-4.7-5.2Z'
    stars = ''.join(f'<path transform="translate({x} {y}) scale(.17)" d="{star}" fill="#d62828"/>' for x, y in pos[n])
    return f'<svg class="{cls}" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="url(#gb)" stroke="#030717" stroke-width="1.2"/><ellipse cx="11" cy="8.5" rx="5" ry="2.2" fill="#fff8" transform="rotate(-25 11 8.5)"/>{stars}</svg>'

def md(text, L):
    blocks = []
    for x in [x.strip() for x in text.split('\n\n') if x.strip()]:
        if x.startswith('## '):
            head, _, rest = x.partition('\n')
            blocks.append(('h', head[3:].strip()))
            if rest.strip(): blocks.append(('p', rest.strip()))
        else:
            blocks.append(('p', x))
    out = []; np_ = 0; total_p = sum(1 for k_, _ in blocks if k_ == 'p')
    for kind, x in blocks:
        out.append(f'<h2>{e(x)}</h2>' if kind == 'h' else f'<p>{e(x)}</p>')
        if kind == 'p':
            np_ += 1
            if np_ in (2, 5, 8) and total_p >= np_ + 2: out.append(ad(L, 'wide'))
    return ''.join(out)

CARD_RX = re.compile(r'<article class="(?:post|row)[^"]*"[^>]*>.*?</article>', re.S)
GRUPO = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'grupos_visuais.json'), encoding='utf-8'))
def gid(i): return GRUPO.get(i, i)
IMG_RX = re.compile(r'vi/([A-Za-z0-9_-]{11})/')
def dedupe_cards(html_):
    """Na mesma página nenhuma foto se repete: o card de vídeo some quando a mesma imagem (ou uma quase igual) já apareceu."""
    if '<main' not in html_: return html_
    mu_ = re.search(r'<div class="muro".*?</div></div>', html_, re.S)   # o mural de fundo da capa não conta como foto repetida
    if mu_: return dedupe_cards(html_.replace(mu_[0], '<!--muro-->', 1)).replace('<!--muro-->', mu_[0], 1)
    a = html_.index('<main'); b = html_.index('</main>')
    mid = html_[a:b]
    seen = set()
    # fotos fixas (topo, matérias, fichas) contam primeiro
    for m in CARD_RX.finditer(mid):
        if 'data-video' not in m.group(0):
            for i in IMG_RX.findall(m.group(0)): seen.add(gid(i))
    rest = CARD_RX.sub('', mid)
    for i in IMG_RX.findall(rest): seen.add(gid(i))
    def fix(m):
        c = m.group(0); i = IMG_RX.search(c)
        if not i or 'data-video' not in c: return c
        g = gid(i.group(1))
        if g in seen: return ''
        seen.add(g); return c
    mid = CARD_RX.sub(fix, mid)
    def trim(m):
        cards = CARD_RX.findall(m.group(2)); n = len(cards)
        k = min(8, n - n % 4) if n >= 4 else n
        return m.group(1) + ''.join(cards[:k]) + '</div>'
    mid = re.sub(r'(<div class="cards four">)((?:\s*<article class="post.*?</article>)*)\s*</div>', trim, mid, flags=re.S)
    mid = re.sub(r'<section[^>]*>(?:(?!</?section).)*?<div class="cards[^"]*">\s*</div>\s*</section>', '', mid, flags=re.S)
    return html_[:a] + mid + html_[b:]

def arruma(h):
    # toda página com um título principal, sem link para seção que não existe
    if '<h1' not in h: h = re.sub(r'(<div class="sectiontitle">)<h2>(.*?)</h2>', r'\1<h1>\2</h1>', h, count=1, flags=re.S)
    if 'id="videos"' not in h: h = re.sub(r'<a\b[^>]*href="#videos"[^>]*>.*?</a>', '', h, flags=re.S)
    return h

# página "Comece aqui" e o bloco de cartas para quem ainda não tem conta
# depois da terceira visita as notícias passam na frente das cartas
GV = "<script>try{var n=(+localStorage.getItem('pdh-gv')||0)+1;localStorage.setItem('pdh-gv',n);if(n>3)document.getElementById('comece').classList.add('dep')}catch(e){}</script>"
def GUIA_BLOCO(L, r, p, sempre=False):
    T_ = lambda a_, b_: a_ if L == 'pt' else b_
    P4 = [(T_('Monte o seu guerreiro', 'Build your fighter'), T_('Dá para montar agora, sem conta. Depois ele vai junto com você.', 'You can build it now, no account needed. It comes along later.'), T_('Montar agora', 'Build it now'), p['avatar'], 'personagens', '#ff8a2a'),
          (T_('Crie a sua conta', 'Create your account'), T_('É de graça e leva um minuto. Ela guarda os seus pontos e prêmios.', 'It is free and takes a minute. It keeps your points and prizes.'), T_('Criar conta grátis', 'Create a free account'), p['login'], 'noticias', '#ffd23f'),
          (T_('Passe a fase 1 do quiz', 'Clear quiz stage 1'), T_('Acertou 7 de 10, abriu a cápsula do dia.', 'Get 7 of 10 right and open the daily capsule.'), T_('Ver as fases', 'See the stages'), p['trail'], 'quiz', '#ffb020'),
          (T_('Entre numa equipe', 'Join a team'), T_('Saiyajins, Namekuseijins, Deuses ou Androides: cada ponto seu ajuda.', 'Saiyans, Namekians, Gods or Androids: every point you earn helps.'), T_('Conhecer as equipes', 'Meet the teams'), p['arena'] + '#equipes', 'arena', '#a45cff')]
    BR = [T_('Sem conta, na hora', 'No account needed'), T_('Leva um minuto', 'Takes a minute'), T_('Até 60 pontos', 'Up to 60 points'), T_('Vale para o mês todo', 'Counts all month')]
    CT = [T_('Guerreiro', 'Fighter'), T_('Conta', 'Account'), T_('Quiz', 'Quiz'), T_('Equipe', 'Team')]
    li = ''.join(f'<li class="ms-c{"" if i_ else " on"}" style="--c:{c_}"><button type="button" class="ms-b" aria-expanded="{"false" if i_ else "true"}"><i><img src="{r}assets/av/esfera{i_ + 1}.webp" alt="" width="58" height="58" loading="lazy"></i><span><span class="vh">{T_("Passo", "Step")} {i_ + 1}: </span>{CT[i_]}</span></button><div class="ms-x"><img class="ms-i" src="{r}assets/av/ab-{g_}.webp" alt="" width="500" height="558" loading="lazy"><div class="ms-t"><span class="ms-g">{BR[i_]}</span><h3>{t_}</h3><p>{x_}</p><a class="cta" href="{r}{u_}">{b_}</a></div></div></li>' for i_, (t_, x_, b_, u_, g_, c_) in enumerate(P4))
    pe = '' if sempre else f'<p class="gui-f">{T_("Quer ver tudo o que tem no site?", "Want to see everything on the site?")} <a href="{r}{p["home"]}?guia">{T_("Fazer o guia ao vivo", "Take the live tour")}</a></p>'
    return f'<section class="gui vis" id="comece" data-a-inicio data-visita{" data-sempre" if sempre else ""}><div class="ms" style="--mc:{P4[0][5]};--pg:0%"><div class="ms-f" aria-hidden="true"></div><div class="ms-h"><div><h2>{T_("Comece por aqui", "Start here")}</h2><p>{T_("Quatro passos para começar a sua saga.", "Four steps to begin your saga.")}</p></div></div><ol class="ms-l">{li}</ol></div>{pe}</section>' + ('' if sempre else GV)
# ---- v67: guia do site, com passo a passo ilustrado, primeiros passos, rotina de pontos e dúvidas ----
TOUR = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'tour.json'), encoding='utf-8'))
# textos do guia: (chave, cor, nome curto, título, frase, 3 pontos na ordem dos números da foto, dica, botão, página)
def PASSOS(T, p):
    return [
 ('inicio', '#ff8a2a', T('Início', 'Home'), T('A capa mostra o que fazer hoje', 'The home page shows what to do today'), T('Entrou no site, olhe aqui primeiro. O seu guerreiro, a sua sequência e o próximo jogo ficam juntos.', 'Look here first. Your fighter, your streak and the next game sit together.'),
  [(T('Menu', 'Menu'), T('Notícias, Universo, Jogar e Comunidade. Tudo do site está dentro desses quatro.', 'News, Universe, Play and Community. Everything lives inside these four.')), (T('Barra de poder', 'Power bar'), T('Quanto falta para você mudar de nível.', 'How far you are from the next level.')), (T('Fase do dia', 'Stage of the day'), T('Um toque e você já está jogando.', 'One tap and you are playing.'))],
  T('Só abrir o site com a sua conta já dá 5 pontos por dia.', 'Just opening the site signed in earns 5 points a day.'), T('Ir para o início', 'Go to the home page'), p['home']),
 ('avatar', '#ffb45c', T('Avatar', 'Avatar'), T('Monte o seu guerreiro', 'Build your fighter'), T('Ele aparece no perfil, nos comentários, no ranking e luta por você na Arena.', 'It shows on your profile, comments and ranking, and it fights for you in the Arena.'),
  [(T('Prévia', 'Preview'), T('Veja de corpo inteiro ou como foto de perfil.', 'See the full body or the profile picture.')), (T('Peças', 'Pieces'), T('Cabelo, rosto, roupa, fundo, mascote, emblema e aura.', 'Hair, face, outfit, background, mascot, emblem and aura.')), (T('Salvar', 'Save'), T('Salve para o site inteiro mostrar o visual novo.', 'Save so the whole site shows the new look.'))],
  T('Na aba Emblema dá para trocar a cor da aura. Cada nível novo libera mais uma.', 'You can change your aura color in the Emblem tab. Each new level unlocks another one.'), T('Montar avatar', 'Build my avatar'), p['avatar']),
 ('noticias', '#ff6a3a', T('Notícias', 'News'), T('Fique por dentro sem perder tempo', 'Keep up without wasting time'), T('Notícias, análises e teorias, sempre com a fonte no fim da página.', 'News, analysis and theories, always with the source at the end.'),
  [(T('Filtros', 'Filters'), T('Escolha só notícia, análise, teoria ou guia.', 'Pick only news, analysis, theories or guides.')), (T('Destaque', 'Top story'), T('A matéria mais nova fica sempre no alto.', 'The newest story is always on top.')), (T('Mais matérias', 'More stories'), T('Cada uma tem resumo de 30 segundos e áudio.', 'Each has a 30 second summary and audio.'))],
  T('Comentar numa matéria vale 10 pontos, até 10 vezes por dia.', 'A comment on a story earns 10 points, up to 10 times a day.'), T('Ver as notícias', 'See the news'), p['news']),
 ('episodio', '#2f9dff', T('Episódios', 'Episodes'), T('Assista e comente junto com a galera', 'Watch and talk along with everyone'), T('Cada episódio de Dragon Ball Super: Beerus tem uma sala própria.', 'Every episode of Dragon Ball Super: Beerus has its own room.'),
  [(T('Data e onde ver', 'Date and where to watch'), T('Quando sai e o link oficial para assistir.', 'When it airs and the official link to watch.')), (T('Nota', 'Rating'), T('Dê a sua nota e veja a média dos fãs.', 'Give your rating and see the fan average.')), (T('Conversa', 'Talk'), T('Conte o melhor momento. Spoiler fica escondido até a pessoa tocar.', 'Share the best moment. Spoilers stay hidden until tapped.'))],
  T('Na comunidade tem o bolão do episódio. Cada palpite certo vale 50 pontos.', 'The community has the episode predictions. Each correct one earns 50 points.'), T('Ver os episódios', 'See the episodes'), p['beerus']),
 ('universo', '#a45cff', T('Universo', 'Universe'), T('Descubra tudo sobre Dragon Ball', 'Find out everything about Dragon Ball'), T('Personagens, sagas, enciclopédia, guias e colecionáveis.', 'Characters, sagas, wiki, guides and collectibles.'),
  [(T('Grupos', 'Groups'), T('Pule direto para Saiyajins, deuses ou vilões.', 'Jump straight to Saiyans, gods or villains.')), (T('Ficha', 'Profile'), T('História, transformações e vídeos de cada um.', 'Story, transformations and videos for each one.')), (T('Seguir', 'Follow'), T('Abra a ficha e siga para receber aviso de novidade.', 'Open the profile and follow to get news about them.'))],
  T('Nunca viu Dragon Ball? O guia de ordem para assistir diz por onde começar.', 'New to Dragon Ball? The watch order guide tells you where to start.'), T('Ver os personagens', 'See the characters'), p['chars']),
 ('quiz', '#ffb020', T('Quiz', 'Quiz'), T('Passe uma fase por dia', 'Clear one stage a day'), T('São 10 perguntas por fase. Com 7 certas você passa e abre a cápsula do dia.', 'Each stage has 10 questions. Get 7 right to clear it and open the daily capsule.'),
  [(T('Outros jogos', 'Other games'), T('Pergunta do dia, contra o relógio e desafio de amigo.', 'Question of the day, against the clock and friend challenges.')), (T('Sua sequência', 'Your streak'), T('Sete dias seguidos dão 100 pontos e uma peça de avatar.', 'Seven days in a row earn 100 points and an avatar piece.')), (T('Jogar', 'Play'), T('Começa a próxima fase na hora.', 'Starts the next stage right away.'))],
  T('Fase perfeita, com 10 de 10, vale 60 pontos.', 'A perfect stage, 10 out of 10, earns 60 points.'), T('Jogar o quiz', 'Play the quiz'), p['quiz']),
 ('arena', '#ff4a30', T('Arena', 'Arena'), T('Lute e jogue todo dia', 'Fight and play every day'), T('Duelo, batalha do dia, Quem é esse guerreiro, esferas, torneio e equipes.', 'Duels, battle of the day, Who is that fighter, dragon balls, tournament and teams.'),
  [(T('Jogos', 'Games'), T('Cada aba é um jogo diferente.', 'Each tab is a different game.')), (T('Tipo de duelo', 'Duel type'), T('Treine contra bot, desafie alguém ou lute em equipe.', 'Train against a bot, challenge someone or fight as a team.')), (T('Sortear rival', 'Random rival'), T('Você luta contra a última luta gravada da pessoa. Ela não precisa estar online.', 'You fight that person’s last recorded match, so they do not need to be online.'))],
  T('Ache a esfera escondida do dia. Com sete, você faz um pedido ao dragão.', 'Find the hidden ball of the day. With seven, you make a wish to the dragon.'), T('Entrar na Arena', 'Enter the Arena'), p['arena']),
 ('comunidade', '#19b8ff', T('Comunidade', 'Community'), T('Converse com outros fãs', 'Talk to other fans'), T('Poste, vote nas enquetes e defenda a sua teoria.', 'Post, vote in polls and defend your theory.'),
  [(T('Pergunta do dia', 'Question of the day'), T('Uma resposta rápida que vale 15 pontos.', 'A quick answer worth 15 points.')), (T('Salas', 'Rooms'), T('Escolha o assunto para ver só o que interessa.', 'Pick a topic to see only what you like.')), (T('Criar post', 'Create post'), T('Texto, imagem ou enquete.', 'Text, image or poll.'))],
  T('Teoria vale 30 pontos. A mais votada da semana ganha mais 100.', 'A theory earns 30 points. The most voted of the week gets 100 more.'), T('Ir para a comunidade', 'Go to the community'), p['community']),
 ('ranking', '#ffd23f', T('Ranking', 'Ranking'), T('Veja quem está no topo', 'See who is on top'), T('Vale por semana, por mês, no geral e só entre os seus amigos.', 'By week, by month, all time and just among your friends.'),
  [(T('Período', 'Period'), T('Toda semana começa do zero, então dá para vencer mesmo sendo novo.', 'Every week starts from zero, so new people can win.')), (T('Pódio', 'Podium'), T('Os três primeiros do geral ganham emblema e moldura só deles.', 'The all time top three get their own emblem and frame.')), (T('Você', 'You'), T('A sua posição aparece sempre aqui.', 'Your position is always here.'))],
  T('A lista com tudo que dá ponto fica nesta página.', 'The list of everything that earns points is on this page.'), T('Ver o ranking', 'See the ranking'), p['ranking']),
 ('perfil', '#3ddc84', T('Perfil', 'Profile'), T('Mostre quem você é', 'Show who you are'), T('Conquistas, vitrine, amigos, missões e as suas redes sociais.', 'Badges, showcase, friends, missions and your social networks.'),
  [(T('Nome e emblemas', 'Name and emblems'), T('O que os outros veem ao lado do seu nome.', 'What others see next to your name.')), (T('Seu poder', 'Your power'), T('Pontos de sempre e o que falta para a próxima forma.', 'All time points and what is left for the next form.')), (T('Mudar o visual', 'Change your look'), T('Volta para o montador com tudo salvo.', 'Goes back to the builder with everything saved.'))],
  T('Em Configurações, vincule Google e Discord para nunca perder a conta.', 'In Settings, link Google and Discord so you never lose your account.'), T('Abrir meu perfil', 'Open my profile'), p['profile'])]
def GUIA_TOUR(L, r, p):
    T_ = lambda a_, b_: a_ if L == 'pt' else b_; P_ = PASSOS(T_, p); n_ = len(P_)
    def pic(k_, i_):
        d_ = lambda t_: ''.join(f'<i class="tr-p {t_}" style="left:{x_[0]}%;top:{x_[1]}%">{q_ + 1}</i>' for q_, x_ in enumerate(TOUR[f'{k_}-{L}-{t_}']) if x_)
        b_ = f'{r}assets/guia/{k_}-{L}-'
        lz = '' if not i_ else ' loading="lazy"'
        return f'<figure><div class="tr-f"><picture><source media="(max-width:760px)" srcset="{b_}m.webp" width="624" height="1024"><img src="{b_}d.webp" width="1500" height="938" alt="{T_("Tela de exemplo da área", "Example screen of the area")} {e(P_[i_][2])}"{lz}></picture>{d_("d")}{d_("m")}</div><figcaption>{T_("Imagem de exemplo", "Example image")}</figcaption></figure>'
    li = ''.join(f'''<li class="tr-s{"" if i_ else " on"}" id="passo-{k_}" style="--c:{c_}">{pic(k_, i_)}<div class="tr-t"><p class="tr-c">{T_("Passo", "Step")} {i_ + 1} {T_("de", "of")} {n_}</p><h3 tabindex="-1">{e(t_)}</h3><p class="tr-d">{e(d_)}</p><ol>{"".join(f"<li><b>{e(a_)}</b> {e(b_)}</li>" for a_, b_ in l_)}</ol><p class="tr-i">{e(dica_)}</p><a class="cta ghost" href="{r}{u_}">{e(bt_)}</a></div></li>''' for i_, (k_, c_, nm_, t_, d_, l_, dica_, bt_, u_) in enumerate(P_))
    ab = ''.join(f'<button type="button" data-i="{i_}" aria-label="{e(x_[2])}"{" aria-current=step" if not i_ else ""}><i aria-hidden="true"></i><span>{e(x_[2])}</span></button>' for i_, x_ in enumerate(P_))
    return f'''<section class="tour" id="tour" data-tour aria-label="{T_("Passo a passo pelo site", "Step by step around the site")}"><div class="tr-n" hidden>{ab}</div><ol class="tr-l">{li}</ol><div class="tr-b" hidden><button type="button" class="cta ghost" data-ant>{T_("Anterior", "Back")}</button><button type="button" class="cta" data-prox data-fim="{T_("Ver como virar o número 1", "See how to become number 1")}">{T_("Próximo passo", "Next step")}</button></div></section>'''
def GUIA_TOPO(L, r, p):
    T_ = lambda a_, b_: a_ if L == 'pt' else b_
    G_ = [(5, T_('Abrir o site', 'Open the site'), ''), (15, T_('Responder à pergunta do dia', 'Answer the question of the day'), p['community']), (38, T_('Passar uma fase do quiz', 'Clear a quiz stage'), p['quiz']), (10, T_('Abrir a cápsula', 'Open the capsule'), p['arena'] + '#capsula'), (5, T_('Votar na batalha do dia', 'Vote in the battle of the day'), p['arena'] + '#batalha'), (5, T_('Descobrir quem é esse guerreiro', 'Guess who that fighter is'), p['arena'] + '#guerreiro'), (5, T_('Achar a esfera escondida', 'Find the hidden ball'), p['arena'] + '#esferas'),
          (30, T_('Comentar em 3 matérias', 'Comment on 3 stories'), p['news']), (20, T_('Fazer um post na comunidade', 'Post in the community'), p['community']), (30, T_('Escrever uma teoria', 'Write a theory'), p['theories']), (10, T_('Vencer um duelo contra alguém', 'Win a duel against someone'), p['arena'] + '#duelo')]
    li = ''.join(f'<li><label><input type="checkbox" value="{n_}"{" checked" if i_ < 7 else ""}><span>{e(t_)}</span><b>+{n_}</b></label></li>' for i_, (n_, t_, u_) in enumerate(G_))
    NV = [(500, 'Guerreiro Z', 'Z Fighter'), (2000, 'Super Saiyajin', 'Super Saiyan'), (6000, 'Super Saiyajin Deus', 'Super Saiyan God'), (12000, 'Super Saiyajin Blue', 'Super Saiyan Blue'), (25000, 'Instinto Superior', 'Ultra Instinct')]
    tot = sum(n_ for i_, (n_, *_) in enumerate(G_) if i_ < 7); num = lambda v_: f'{v_:,}'.replace(',', '.') if L == 'pt' else f'{v_:,}'
    nv = ''.join(f'<li data-min="{m_}"><img src="{r}assets/av/emb-n{i_ + 1}.webp" alt="" width="64" height="64" loading="lazy"><div><b>{T_(a_, b_)}</b><small>{num(m_)} {T_("pontos", "points")}</small></div><strong>{-(-m_ // tot)} {T_("dias", "days")}</strong></li>' for i_, (m_, a_, b_) in enumerate(NV))
    EX = [('100', T_('Passe uma fase por 7 dias seguidos. Vem uma peça de avatar junto.', 'Clear a stage 7 days in a row. An avatar piece comes along.'), p['quiz'], T_('Manter a sequência', 'Keep the streak')),
          ('50', T_('Acerte um palpite do episódio. Vale por pergunta.', 'Get an episode prediction right. It counts per question.'), p['community'], T_('Dar meu palpite', 'Make a prediction')),
          ('200', T_('Complete o Torneio do Poder, nos últimos 7 dias do mês. Ganha roupa exclusiva.', 'Complete the Tournament of Power, in the last 7 days of the month. You win an exclusive outfit.'), p['arena'] + '#torneio', T_('Ver o torneio', 'See the tournament')),
          ('100', T_('Tenha a teoria mais votada da semana.', 'Have the most voted theory of the week.'), p['theories'], T_('Escrever teoria', 'Write a theory')),
          ('50', T_('Convide um amigo. Conta quando ele faz a lição em 3 dias diferentes.', 'Invite a friend. It counts once they do the lesson on 3 different days.'), p['profile'], T_('Pegar meu convite', 'Get my invite'))]
    ex = ''.join(f'<li><b>+{n_}</b><p>{e(t_)}</p><a href="{r}{u_}">{e(b_)}</a></li>' for n_, t_, u_, b_ in EX)
    return f'''<section class="tp" id="numero-1" data-rotina><div class="tp-h"><h2>{T_("Vire o número 1 do site", "Become number 1 on the site")}</h2><p>{T_("Ninguém compra posição aqui. Sobe quem aparece todo dia. Marque o que você consegue fazer e veja em quanto tempo muda de nível.", "Nobody buys a position here. Showing up every day is what takes you up. Tick what you can do and see how long each level takes.")}</p></div>
<div class="tp-g"><div class="tp-r"><h3>{T_("Sua rotina do dia", "Your daily routine")}</h3><ul>{li}</ul><p class="tp-o">{T_("A conta usa o menor valor de cada item. Quase sempre dá mais.", "The math uses the lowest value of each item. You usually get more.")}</p></div>
<div class="tp-n"><p class="tp-s"><output>{tot}</output> {T_("pontos por dia", "points a day")}</p><ol>{nv}</ol></div></div></section>
<section class="tp-x"><h2>{T_("O que faz você passar na frente", "What puts you ahead")}</h2><ul>{ex}</ul><p>{T_("Só participação dá ponto. Curtir, comentar ou se inscrever no YouTube não conta para o ranking.", "Only taking part earns points. Liking, commenting or subscribing on YouTube does not count for the ranking.")} <a href="{r}{p["ranking"]}#como">{T_("Ver a lista completa de pontos", "See the full list of points")}</a></p></section>'''
def GUIA_PAGINA(L, r, p):
    T_ = lambda a_, b_: a_ if L == 'pt' else b_; N = S[L]['nav']
    Q = [('noticias', '#ff8a2a', T_('Ficar por dentro das novidades', 'Keep up with the news'), T_('Notícia de anime, mangá e jogos, sempre com fonte.', 'Anime, manga and game news, always sourced.'), [(N['news'], p['news']), (S[L]['videos'], p['videos']), (T_('Calendário', 'Calendar'), p['cal'])]),
         ('anime', '#2f9dff', T_('Acompanhar o episódio da semana', 'Follow the weekly episode'), T_('Contagem, palpite e conversa sobre cada episódio.', 'Countdown, predictions and talk about each episode.'), [('Dragon Ball Super: Beerus', p['beerus']), (T_('Dar meu palpite', 'Make a prediction'), p['home'] + '#palpite')]),
         ('quiz', '#ffb020', T_('Jogar e ganhar pontos', 'Play and earn points'), T_('Tem fase nova por dia, duelo e desafio contra outros fãs.', 'A new stage every day, duels and challenges against other fans.'), [('Quiz', p['quiz']), ('Arena', p['arena']), (T_('Duelo de energia', 'Energy duel'), p['arena'] + '#duelo'), ('Ranking', p['ranking'])]),
         ('comunidade', '#19b8ff', T_('Conversar com outros fãs', 'Talk to other fans'), T_('Poste, vote nas enquetes e defenda a sua teoria.', 'Post, vote in polls and defend your theory.'), [(N['community'], p['community']), (N['theories'], p['theories']), ('Discord', DISCORD)]),
         ('sagas', '#ff4a30', T_('Entender a história', 'Understand the story'), T_('Saiba por onde começar e marque o que já assistiu.', 'Find where to start and track what you have watched.'), [(T_('Por onde começar', 'Where to start'), p['guides']), (N['sagas'], p['sagas']), (N['chars'], p['chars']), (N['wiki'], p['wiki'])]),
         ('ranking', '#ffd23f', T_('Mostrar quem você é', 'Show who you are'), T_('Monte o guerreiro, junte peças e exiba a sua coleção.', 'Build your fighter, collect pieces and show your shelf.'), [(T_('Monte seu avatar', 'Build your avatar'), p['avatar']), (T_('Meu perfil', 'My profile'), p['profile']), (N['shop'], p['shop'])])]
    q = ''.join(f'<li style="--c:{c_}"><img src="{r}assets/av/ab-{g_}.webp" alt="" width="500" height="558" loading="lazy"><div><h3>{t_}</h3><p>{x_}</p></div><nav aria-label="{e(t_)}">' + ''.join(f'<a href="{u_ if u_.startswith("http") else r + u_}"{" target=_blank rel=noopener" if u_.startswith("http") else ""}>{e(n_)}</a>' for n_, u_ in l_) + '</nav></li>' for g_, c_, t_, x_, l_ in Q)
    F = [(T_('Preciso pagar alguma coisa?', 'Do I have to pay for anything?'), T_('Não. A conta, os jogos e a comunidade são de graça. Assinantes do canal ganham alguns itens a mais, mas isso é opcional.', 'No. The account, the games and the community are free. Channel members get a few extra items, but that is optional.')),
         (T_('Dá para ler tudo sem conta?', 'Can I read everything without an account?'), T_('Sem conta você abre 3 matérias ou fichas por dia, e a capa, os vídeos e a comunidade ficam sempre abertos. Com a conta grátis, o site inteiro fica sem limite.', 'Without an account you open 3 stories or profiles a day, while the home page, videos and community stay open. With a free account the whole site has no limit.')),
         (T_('Como eu ganho pontos?', 'How do I earn points?'), T_('Jogando, comentando, postando e participando todo dia. ', 'By playing, commenting, posting and joining in every day. ') + f'<a href="{r}{p["ranking"]}#como">{T_("Veja a lista completa", "See the full list")}</a>.'),
         (T_('O que é a trilha de sete dias?', 'What is the seven day path?'), T_('Cada dia em que você passa uma fase conta para a sua sequência. No sétimo dia seguido a cápsula é dourada, com 100 pontos e uma peça de avatar.', 'Every day you clear a stage counts towards your streak. On the seventh day in a row the capsule is golden, with 100 points and an avatar piece.')),
         (T_('E se eu escolher a equipe errada?', 'What if I pick the wrong team?'), T_('Sem problema, dá para trocar no mês seguinte.', 'No problem, you can switch the following month.')),
         (T_('Como mudo o site para o inglês?', 'How do I switch the site to Portuguese?'), T_('Use o botão PT e EN no alto da página. Vale também para as matérias.', 'Use the PT and EN button at the top of the page. It works for stories too.'))]
    f = ''.join(f'<details><summary>{a_}</summary><p>{b_}</p></details>' for a_, b_ in F)
    return f'''<div class="pagehead">{sectitle(T_("Guia do site", "Site guide"))}<p>{T_("Conheça cada área em poucos minutos e descubra como chegar ao topo do ranking.", "Get to know every area in a few minutes and learn how to reach the top of the ranking.")}</p><p class="gv-ini"><a class="cta" href="{r}{p["home"]}?guia">{T_("Começar o guia ao vivo", "Start the live tour")}</a></p></div>
<nav class="inst atalhos" aria-label="{T_("Partes do guia", "Guide sections")}"><a href="#tour">{T_("Passo a passo", "Step by step")}</a><a href="#comece">{T_("Primeiros passos", "First steps")}</a><a href="#numero-1">{T_("Vire o número 1", "Become number 1")}</a><a href="#duvidas">{T_("Dúvidas", "Questions")}</a></nav>
{GUIA_TOUR(L, r, p)}
{GUIA_BLOCO(L, r, p, True)}
<section>{sectitle(T_("O que você quer fazer?", "What do you want to do?"))}<ul class="gq">{q}</ul></section>
{GUIA_TOPO(L, r, p)}
<section class="gfaq" id="duvidas">{sectitle(T_("Dúvidas de quem está chegando", "Questions from newcomers"), ballz=False)}<div class="faq">{f}</div></section>'''

def COMH(L, r, p):
    T_ = lambda a_, b_: a_ if L == 'pt' else b_
    return f'''<section class="comh" aria-labelledby="comh-t"><div class="comh-a"><img src="{r}assets/capa/turma.webp" width="1400" height="560" loading="lazy" alt=""><div><h2 id="comh-t">{T_('A comunidade é sua', 'The community is yours')}</h2><p>{T_('Poste a sua teoria, responda a pergunta do dia, vote nas enquetes e ache alguém para jogar. Tudo vale ponto no ranking.', 'Post your theory, answer the question of the day, vote in polls and find someone to play with. It all earns ranking points.')}</p><p class="crow"><a class="cta" href="{r}{p['community']}">{T_('Entrar na conversa', 'Join the conversation')}</a><a class="cta ghost" href="{DISCORD}" target="_blank" rel="noopener">{T_('Abrir o Discord', 'Open Discord')}</a></p></div></div><div class="comh-l" data-comh><h3>{T_('Conversas de agora', 'Talking right now')}</h3><ul></ul></div></section>'''
def TRILHA(L, al):
    # fases da trilha, na ordem: [slug, página da fase, título, imagem]
    return e(json.dumps([[a['slug'], P[L]['qquiz'].format(a['slug']), a[L]['titulo'], thumb(imgid(a, L), 'maxresdefault')] for a in sorted([a for a in al if a['slug'] in QM], key=lambda a: a['date'])], ensure_ascii=False))

def ORBES():
    # páginas onde a esfera do dia pode se esconder: [caminho PT, caminho EN, onde fica PT, onde fica EN]
    a, b = P['pt'], P['en']; na, nb = S['pt']['nav'], S['en']['nav']
    l = [[a[k], b[k], na[k], nb[k]] for k in ('news', 'anime', 'manga', 'games', 'shop', 'theories', 'guides', 'chars', 'sagas', 'wiki', 'quiz')]
    l += [[a['videos'], b['videos'], 'Vídeos', 'Videos'], [a['cal'], b['cal'], 'Calendário', 'Calendar'], [a['ranking'], b['ranking'], 'Ranking', 'Ranking'], [a['tier'], b['tier'], 'Tier list', 'Tier list']]
    return l + [[a['char'].format(k), b['char'].format(k), 'Personagens, ficha de ' + n, 'Characters, profile of ' + n] for k, n, *_ in CHARS]

# desenho de perfil de cada canal no YouTube; se um dia sair do ar, entra o emblema do site
CANAL = {'pt': 'https://yt3.googleusercontent.com/G9LhBlpbr_N1ws-408u8dSFXd3Zta1xg4IEnfHEknWVcH9C_KEsnYz14LzBiWTjW2-_P1ov-95Y', 'en': 'https://yt3.googleusercontent.com/8HAG6QNa8LN5X6cL-gIJOAHzXPPi0rsnGbhjYNZQKy2ubRja4DwO-3zhooTh87baL-InKcDO'}
def canal_img(L, r, px, alt='', vivo=False):
    # vivo: busca a foto atual do canal (muda sozinha quando o canal troca); se falhar, usa a última conhecida e depois o emblema
    f = [f'{CANAL[L]}=s{px * 2}-c-k-c0x00ffffff-no-rj', r + 'assets/avatar.png']
    f.insert(0, f'{r}assets/capa/canal-{L}.webp'); viva = ' data-viva="https://unavatar.io/youtube/' + ('rafapro1' if L == 'pt' else 'proenglish1') + '?fallback=false"' if vivo else ''
    return f'<img{viva} src="{f[0]}" alt="{e(alt)}" width="{px}" height="{px}" referrerpolicy="no-referrer" data-cai="{e(" ".join(f[1:]))}">'
GABARITO = []
# ---- conteúdo do próprio canal em cada idioma
# cada versão do site com o conteúdo do próprio canal: Rafa PRO em português, PRO English em inglês
# imagem do outro canal -> (imagem do próprio canal, enquadramento)
IMG_EN = {
 'Klso8yrGq1w': ('79H2jnwUEsc', '50% 40%'),
 '2BJ_rGBrWXs': ('TdVLnJqOsK4', '50% 40%'),
 'pA8-urgh1UA': ('rDiUyyvnzh8', '28% 40%'),
 'tgI2Dl66kUA': ('qvI5KaxzOeI', '24% 40%'),
 'Xc9MdwObwDY': ('dRhDn0qeYjU', '78% 30%'),
 'CzcP3L9acWE': ('7WIhorhNTxM', '20% 40%'),
 'B_RRW81Bja4': ('f5K72SOE8NI', '74% 30%'),
 'BRt9s9DHZu4': ('XTUOw_NrJgk', '36% 40%'),
 'KNP1akZoEBQ': ('vwA7TVE33b8', '66% 40%'),
 'YuUjJ-GzWRM': ('CnZkFN5RCRM', '22% 40%'),
 'sLbx8h48nr4': ('baYYuep7_Vc', '60% 40%'),
 't8F4t-PHLeY': ('3egeGRt3axk', '50% 40%'),
 'iay4AGcv5WI': ('Ax-M6PXJMxk', '62% 40%'),
 '8QIQBB9j60M': ('lJfdK4dfkrk', '45% 40%'),
 'TMNOZJ_z3vs': ('-s5uNxRKzJw', '50% 40%'),
 'GaxaTdLWkJ8': ('QNBvaB79q7w', '22% 40%'),
 'kfUm3h_lcxM': ('lsCMH6ZfoZk', '82% 40%'),
 'rbeGMeGhWEA': ('ZmpziLMqfk0', '25% 40%'),
 'xFymEKnKtPE': ('WLmTTAPcCTM', '50% 40%'),
 'unSSHh-Xup0': ('mHlR8xuuBMc', '30% 40%'),
 'dH7WgB5q2QE': ('7SNnY9sXI68', '60% 40%'),
 'iP348J-n6Jw': ('4zXl3oPn-_Y', '30% 40%'),
 'Ld8twYy9HnY': ('3vXGyMHnn5s', '28% 40%'),
 'OExslYY7RXo': ('6pfZxt3wEL0', '88% 40%'),
 'REO74gELu68': ('NBhocff36Ss', '42% 20%'),
 'VqrT51FV-r8': ('swBg1bj8NwA', '50% 40%'),
 '5LsYrIXE-3Q': ('2LrpWm3lBwg', '25% 40%'),
 'dmC864HfbY4': ('Aqc8h_g-wWY', '68% 30%'),
 '6mYcQ0WfivI': ('kuVf5Xb2CFM', '50% 40%'),
 'RA3k_YNeXjQ': ('_hpb7ckBZRY', '28% 40%'),
 'YyAEGDHBPdA': ('o38UCN1M8SU', '66% 40%'),
 'YaXBiG0w6Yk': ('9h2szCmagtg', '55% 40%'),
 '8epGMrH5lKQ': ('4hNiAcHh1wI', '50% 40%'),
 'Fe81sGwV0hc': ('mA-hFXcnfpo', '40% 40%'),
 'wWDojX2YKTs': ('8K4aWpZ5A04', '50% 40%'),
 'hIEsEgJBY3Y': ('wkFf8mh_tLE', '50% 40%'),
 'GI6Ytom7JqU': ('7_Ybnb96bzs', '50% 40%'),
 'gEOu25cF6yI': ('lJfdK4dfkrk', '45% 40%'),
 'HM7h4DpxE6Y': ('BfK0ir7zl4k', '50% 40%'),
 'xyBc_5-HmpM': ('j8_BwIocyNQ', '50% 40%'),
 'vWiH5MEYIZs': ('WMeReNnj3_w', '50% 40%'),
 'bAQnsnYfzCU': ('YFWaw8yJXeM', '50% 40%'),
 'Rw7F9pBPlck': ('ZdYSsRkpWfg', '50% 40%'),
}
IMG_PT = {'cZIgIVmL5ik': ('wWDojX2YKTs', '16% 40%'), 'vpCEEwyZ5bo': ('cHBEHEy--Bo', '50% 40%'), 'eXoKRe2l3L0': ('I8iynnrz72M', '8% 40%'), 'ruEeizVtMt8': ('ON1iWwkkRFM', '96% 30%'), 'kHNFHvAI9x0': ('REO74gELu68', '80% 40%'), 'KODTBOdzTHs': ('ON1iWwkkRFM', '70% 40%')}
# matérias em inglês: capa de um vídeo do PRO English
CAPA_EN = {'dragon-ball-fora-jump-festa-2027': '3egeGRt3axk'}   # a do português tem legenda escrita
def _img(m, M):
    t = m[0]; ids = [x for x in dict.fromkeys(re.findall(r'/vi/([\w-]{11})/', t)) if x in M]
    for v in ids:
        n, pos = M[v]; q = QUAL.get(n)
        t = re.sub(r'/vi/' + re.escape(v) + r'/maxresdefault', f'/vi/{n}/' + {'h': 'hqdefault', 's': 'sddefault'}.get(q, 'maxresdefault'), t)
        if q: t = re.sub(r' srcset="[^"]*"', '', t)
        if 'hq43' in t and q != 'h': t = t.replace(' hq43', '').replace('hq43', ''); t = re.sub(r'src="([^"]*/vi/)' + re.escape(v) + r'/hqdefault', lambda k: f'src="{k[1]}{v}/' + ('sddefault' if q == 's' else 'maxresdefault'), t, count=1)
        elif q == 'h' and '/hqdefault' in t.split('data-hq')[0] and 'hq43' not in t: t = re.sub(r'class="', 'class="hq43 ', t, count=1) if 'class="' in t else t.replace('<img', '<img class="hq43"', 1)
        t = t.replace(f'/vi/{v}/', f'/vi/{n}/')
        t = re.sub(r'object-position:[^;"]*', 'object-position:' + pos, t); t = re.sub(r'--px:[^;"]*', '--px:' + pos.split()[0], t); t = re.sub(r';?--z:[^;"]*', '', t); t = re.sub(r';?transform-origin:[^;"]*', '', t)
    return t
def avatares(js, M):
    l, fim = json.JSONDecoder().raw_decode(js[len('window.AVATARES='):]); resto = js[len('window.AVATARES=') + fim:]
    for x in l:
        v = re.search(r'/vi/([\w-]{11})/', x.get('img') or ''); v = v and v[1]
        if v in M:
            n, x['pos'] = M[v]; x['img'] = thumb(n, 'mqdefault'); x['g'] = thumb(n, 'maxresdefault')
            for k in ('z', 'o'): x.pop(k, None)
    return 'window.AVATARES=' + json.dumps(l, ensure_ascii=False, separators=(',', ':')) + re.sub(r'/vi/([\w-]{11})/(\w+)', lambda k: thumb(M[k[1]][0], k[2]).replace('https://i.ytimg.com', '') [:-4] if k[1] in M else k[0], resto)
def do_canal(path, c):
    L = 'en' if path.startswith('en/') or path.endswith('-en.js') else 'pt' if path.startswith('pt/') or path.endswith('-pt.js') else None
    if not L or 'videos-' in path: return c
    M = IMG_EN if L == 'en' else IMG_PT
    if path.endswith('.js'):
        for v, (n, _) in M.items(): c = c.replace(f'"i":"{v}"', f'"i":"{n}"').replace(f'"i": "{v}"', f'"i": "{n}"')
        return c
    c = re.sub(r'<img\b[^>]*>', lambda m: _img(m, M), c)
    for v, (n, _) in M.items():
        q = {'h': 'hqdefault', 's': 'sddefault'}.get(QUAL.get(n), 'maxresdefault')
        c = c.replace(f'/vi/{v}/maxresdefault', f'/vi/{n}/{q}').replace(f'/vi/{v}/', f'/vi/{n}/')
    return c.replace('assets/avatares.js', 'assets/avatares-en.js') if L == 'en' else c
def write(path, content):
    content = arte_dbs(path, do_canal(path, content))
    fp = os.path.join(OUT, path); os.makedirs(os.path.dirname(fp), exist_ok=True)
    if path.endswith('.html'): content = fotos_leves(arruma(dedupe_cards(content)))
    if path.endswith('.html'):   # força o navegador a pegar a versão nova de CSS e JS
        content = re.sub(r'(assets/[\w.-]+\.(?:css|js))"', lambda m: m.group(1) + '?v=' + VER + '"', content)
        if 'http-equiv="Content-Security-Policy"' in content:
            hs = sorted({"'sha256-" + base64.b64encode(hashlib.sha256(x_.encode('utf-8')).digest()).decode() + "'" for x_ in re.findall(r'<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>(.*?)</script>', content, re.S)})
            content = content.replace("'unsafe-inline' 'unsafe-eval' blob:", ' '.join(hs) + ' blob:', 1)
    open(fp, 'w', encoding='utf-8').write(content)

# ---------------------------------------------------------------- páginas
def link_videos(L, AL):
    """Liga cada vídeo à página de texto mais próxima: a matéria do próprio vídeo, a ficha do personagem ou a página da série."""
    p = P[L]
    by_yt = {}
    for a in AL:
        for y in (ytid(a, L), a['yt']):
            if y and y not in by_yt: by_yt[y] = a
    names = {k: n for k, n, *_ in CHARS}
    names.update({k: n for k, n, *_ in EXTRA})
    rx_extra = [(k, n, re.compile(rx, re.I)) for k, n, dp, de, facts, rx, col, secs in EXTRA]
    allv = VIDEOS[L] + SHORTS[L]
    freq = collections.Counter(c for v in allv for c in v['c'])
    ser = {x['vids'].get('serie'): x for x in SERIES if x['vids'].get('serie')}
    for v in allv:
        a = by_yt.get(v['id'])
        if a:
            v['m'] = p['art'].format(a['slug']); v['ml'] = 'Ver matéria' if L == 'pt' else 'Read the article'; continue
        cs = sorted([c if c != 'black-freeza' else 'freeza' for c in v['c']], key=lambda c: freq.get(c, 0))
        k = next((c for c in cs if c in names), None)
        if not k:
            k = next((kk for kk, nn, rx in rx_extra if rx.search(v['t'])), None)
        if k:
            v['m'] = p['char'].format(k); v['ml'] = (f'Ver matéria sobre {names[k]}' if L == 'pt' else f'Read about {names[k]}'); continue
        x = ser.get(v['s'])
        if x:
            v['m'] = p['serie'].format(x['slug']); v['ml'] = (f'Ver matéria sobre {x["nome"]}' if L == 'pt' else f'Read about {x["nome"]}')

def build_lang(L):
    s = S[L]; p = P[L]; O = 'en' if L == 'pt' else 'pt'; po = P[O]; AL = ART_L[L]
    def r_of(path): return '../' * path.count('/')
    vids = VIDEOS[L]
    link_videos(L, AL)
    an = [v for v in vids if v['k'] == 'analise_ou_noticia']
    fa = [v for v in vids if v['k'] == 'historia_de_fa']

    scenes_src = sorted(vids[:60], key=lambda v: 0 if ('goku' in v['c'] or 'vegeta' in v['c']) else 1)[:24]
    # ===== capa v61: notícia em primeiro lugar =====
    pt = L == 'pt'; T_ = lambda a_, b_: a_ if pt else b_
    path = p['home']; r = r_of(path)
    noti = [a for a in AL if a['tipo'] != 'guia']
    own = [a for a in noti if not a.get('noticia') and a['yt']]
    novas = noti[:2]; tops = (novas + [a for a in own if a not in novas])[:4]
    resto = [a for a in noti if a not in tops]; medias, lado, mais = resto[:2], resto[2:5], resto[5:11]
    if len(mais) < 6: mais += [a for a in AL if a not in tops + medias + lado + mais][:6 - len(mais)]
    slides = ''.join(f'''<div class="slide{' on' if not k else ''}" data-i="{k}">{img_max(imgid(t, L), 'art') if not k else img_max(imgid(t, L), 'art').replace(' src="', ' data-src="')}<div class="lead"><div class="tagrow"><span class="tag t-{TKC[t['tipo']]}">{e(s['tipo'][t['tipo']])}</span><span>{e(t['serie'])}</span><span>{fdate(t['date'], L)}</span></div><h3 class="big"><a href="{r}{p['art'].format(t['slug'])}">{e(t[L]['titulo'])}</a></h3><p>{e(t[L]['resumo'])}</p></div></div>''' for k, t in enumerate(tops))
    dots = ''.join(f'<button type="button" class="{"on" if k == 0 else ""}" data-go="{k}" aria-label="{e(t[L]["titulo"])}"></button>' for k, t in enumerate(tops))
    arrows = f'<div class="sarrows"><button type="button" class="sprev" data-step="-1" aria-label="{e(s["prev"])}">{CHEV}</button><button type="button" class="snext" data-step="1" aria-label="{e(s["next"])}">{CHEV}</button></div>'
    hero = f'''<div class="mpr"><div class="feature slider" role="region" aria-roledescription="carrossel" aria-label="{e(s['featured'])}">{slides}{arrows}<span class="bar" aria-hidden="true"></span></div><div class="slidenav">{dots}</div></div>'''
    linha = lambda a: f'''<article class="nlin" data-hy="{a['slug']}">{img_sd(imgid(a, L))}<div><div class="tagrow"><span class="tag t-{TKC[a['tipo']]}">{e(s['tipo'][a['tipo']])}</span><span>{fdate(a['date'], L)}</span></div><h3><a href="{r}{p['art'].format(a['slug'])}">{e(a[L]['titulo'])}</a></h3></div></article>'''
    media = lambda a: f'''<article class="nmed" data-hy="{a['slug']}">{img_sd(imgid(a, L), sz='(max-width:840px) 92vw, 640px')}<div><div class="tagrow"><span class="tag t-{TKC[a['tipo']]}">{e(s['tipo'][a['tipo']])}</span><span>{fdate(a['date'], L)}</span></div><h3><a href="{r}{p['art'].format(a['slug'])}">{e(a[L]['titulo'])}</a></h3></div></article>'''
    ex_items = [(p['art'].format('guia-ordem-para-assistir-dragon-ball'), T_('Ordem para assistir', 'Watch order'), T_('Séries, filmes e cronologia completa', 'Series, movies and full timeline')),
                (p['wikient'].format(WIKI[0][L + '_slug']), WIKI[0][L]['titulo'], T_('Todas as formas, do Oozaru ao Ultra Ego', 'Every form, from Great Ape to Ultra Ego')),
                (p['chars'], s['chars'], T_('Fichas com história, poderes e transformações', 'Profiles with story, powers and transformations')),
                (p['anime'], T_('Séries', 'Series'), 'Dragon Ball, Z, GT, Super, Daima'),
                (p['wiki'], s['nav']['wiki'], T_('Esferas, deuses, técnicas e Toriyama', 'Dragon Balls, gods, techniques and Toriyama')),
                (p['quizp'], T_('Qual guerreiro você seria?', 'Which fighter are you?'), T_('Responda 8 perguntas e descubra', 'Answer 8 questions and find out')),
                (p['tier'], T_('Monte sua tier list', 'Make your tier list'), T_('Ranqueie os personagens e salve a imagem', 'Rank the characters and save the image'))]
    explore_home = ''.join(f'<a class="wikitile arte" href="{r}{u}">{arte(("ordem", "formas", "chars", "series", "wiki", "quem", "tier")[n])}<b>{e(t)}</b><small>{e(d)}</small></a>' for n, (u, t, d) in enumerate(ex_items) if n in (0, 2, 4, 5))
    theories = [a for a in AL if a['tipo'] == 'teoria' and a not in tops + medias + lado + mais][:2]
    if len(theories) < 2: theories = [a for a in AL if a['tipo'] == 'teoria' and a not in tops][:2]
    _w = [f'<i><img loading="lazy" src="{thumb(v["id"], "mqdefault")}" alt=""></i>' for v in scenes_src[:24]]   # seis colunas que correm sem fim, uma para cada lado
    muro = ''.join('<span class="col">' + ''.join(_w[c_::6]) * 3 + '</span>' for c_ in range(6))
    pers = ''.join(f'<a class="rosto" href="{r}{p["char"].format(k)}"><img loading="lazy" src="{thumb(vid, "mqdefault")}" alt="" style="object-position:{POS.get(k)}"><b>{e(name)}</b></a>' for k, name, vid, dpt, den, _ in CHARS[:10])
    # próximo episódio com as próximas datas
    nxt = next_ep(); sched = [[f'{T_("Episódio", "Episode")} {n}', dt.strftime('%Y-%m-%dT%H:%M:00Z')] for n, dt in EPS if dt]
    clock = f'<div class="clock" data-countdown="{iso(nxt[1])}" data-schedule="{e(json.dumps(sched))}">' + ''.join(f'<div><b>00</b><small>{s[k]}</small></div>' for k in 'dhms') + '</div>'
    sala = T_('pt/episodios/beerus-ep-%d.html', 'en/episodes/beerus-ep-%d.html') % nxt[0]
    datas = ''.join(f'<li title="{e(x["quando"])}: {e(x["t"])}"><span class="evd">{e(x["qc"])}</span><b>{e(x["ts"])}</b></li>' for x in upcoming(L)[:3])
    epx = f'''<section class="epx" aria-labelledby="epx-t"><div class="panel epx-p">{img_max('BRt9s9DHZu4', 'epx-i').replace('<img ', '<img loading="lazy" decoding="async" ')}<div class="epx-t"><span class="olho">{T_('Próximo episódio, 13h de Brasília', 'Next episode, 11 a.m. ET and 4 p.m. UK')}</span><h2 id="epx-t"><span data-epnum>{T_('Episódio', 'Episode')} {nxt[0]}</span> {T_('de', 'of')} Dragon&nbsp;Ball&nbsp;Super: Beerus</h2><p class="crow"><a class="cta" href="{r}{sala}">{T_('Entrar na sala do episódio', 'Enter the episode room')}</a><a class="cta ghost" href="#palpite" data-palpite-b hidden>{T_('Dar meu palpite', 'Make my pick')}</a></p></div>{clock}</div><div class="panel epx-d"><h3>{T_('Próximas datas', 'Coming up')}</h3><ul class="evmini">{datas}</ul><a class="more" href="{r}{p['cal']}">{T_('Calendário completo', 'Full calendar')}</a></div></section>'''
    abas = [(T_('Do canal', 'From the channel'), f'<div class="cards four">{"".join(vid_card(v, L) for v in an[:40])}</div>')]
    if SHORTS[L]: abas.append(('Shorts', f'<p class="notice fan">{e(s["shorts_note"])}</p><div class="shorts">{"".join(short_card(v, L) for v in SHORTS[L][:6])}</div>'))
    if fa: abas.append((T_('Histórias de fã', 'Fan stories'), f'<p class="notice fan">{e(s["fan"])}</p><div class="cards four">{"".join(vid_card(v, L) for v in fa[:14])}</div>'))
    videos_ = f'<section>{sectitle(s["newvideos"], (s["allvideos"], r + p["videos"]))}<div data-abas><div class="chips" role="tablist">' + ''.join(f'<button type="button" role="tab" id="vt{i_}" aria-controls="vp{i_}" aria-selected="{"false" if i_ else "true"}"{" tabindex=-1" if i_ else ""}>{e(a_)}</button>' for i_, (a_, _) in enumerate(abas)) + '</div>' + ''.join(f'<div role="tabpanel" id="vp{i_}" aria-labelledby="vt{i_}"{" hidden" if i_ else ""}>{b_}</div>' for i_, (_, b_) in enumerate(abas)) + '</div></section>'
    body = f'''<section class="capa" data-abre="{r}assets/capa/abertura.webp" data-bola="{r}assets/capa/bola.webp"><div class="muro" aria-hidden="true"><div>{muro}</div></div><div class="veu"></div><div class="capa-t"><h1 class="marca"><img src="{r}assets/capa/logo3d.webp" width="1120" height="296" alt="PRO Dragon Hub" fetchpriority="high"><canvas width="576" height="256" aria-hidden="true"></canvas><span class="bo" aria-hidden="true"></span></h1><p class="lema">{T_('Notícias, teorias e tudo de <b>Dragon Ball</b> num lugar só', 'News, theories and everything <b>Dragon Ball</b> in one place')}</p><p class="crow"><a class="cta" href="#noticias">{T_('Ler as últimas', 'Read the latest')}</a><a class="cta ghost" href="{r}{p['avatar']}">{T_('Monte o seu guerreiro', 'Build your fighter')}</a></p></div></section>
{GUIA_BLOCO(L, r, p)}
{TRL.faixa(L, r, p, TRILHA(L, AL), e)}
{FAIXA_ARENA(L, r, p)}
<section class="dia" id="dia">{sectitle(T_('Jogue e ganhe pontos', 'Play and earn points'), (T_('Abrir a Arena', 'Open the Arena'), r + p['arena']))}<div class="sag"><div class="sag-f" aria-hidden="true"><i></i><i></i><i></i></div><div data-a-eu hidden></div><div data-a-capsula><div class="caps"><div class="caso"></div></div></div></div><h2 class="dia-h">{T_('Ainda dá para ganhar hoje', 'Still up for grabs today')}</h2><div class="dia-g" data-a-jogos="{TRILHA(L, AL)}">{''.join(f'<a class="wikitile arte jg" href="{r}{u}"><b>{e(t)}</b></a>' for u, t in ((p['quiz'], T_('Quiz de Dragon Ball', 'Dragon Ball quiz')), (p['arena'] + '#batalha', T_('Batalha do dia', 'Battle of the day')), (p['arena'] + '#guerreiro', T_('Quem é esse guerreiro?', 'Who is this fighter?'))))}</div><p class="dia-n">{T_('Comentar, postar e publicar teorias na comunidade também vale ponto.', 'Comments, posts and theories in the community earn points too.')} <a href="{r}{p['ranking']}#como">{T_('Veja como ganhar', 'See how to earn')}</a></p></section>
<section class="manchete" id="noticias">{sectitle(T_('As últimas de Dragon Ball', 'Latest in Dragon Ball'), (s['more_news'], r + p['news']))}<div class="mg">{hero}<div class="mm">{''.join(media(a) for a in medias)}</div></div><div class="ml">{''.join(linha(a) for a in lado)}</div></section>
{epx}
<section class="epi-b" id="palpite" data-palpite hidden></section>
{COMH(L, r, p)}
<section class="cont-b" hidden>{sectitle(T_('Continue de onde parou', 'Pick up where you left off'))}<div data-a-fas="continuar"></div></section>
{videos_}
{canal_card(L, r, an)}
'''
    body += f'''<section>{sectitle(T_('Explore o universo Dragon Ball', 'Explore the Dragon Ball universe'))}<div class="wikigrid small explore3">{explore_home}</div></section>''' + ad(L, 'wide')
    write(path, page(L, 'home', path, '', s['site_desc'], body, po['home'], None))

    # lista de notícias
    LEAD = next(y for y in AL if y['tipo'] != 'guia')
    path = p['news']; r = r_of(path)
    kinds = [('', s['all_types'])] + [(k, s['tipo'][k]) for k in ('notícia', 'análise', 'teoria')]
    chips = '<div class="chips" role="group">' + ''.join(f'<button type="button" data-kind="{k}" aria-pressed="{"true" if not k else "false"}">{e(t)}</button>' for k, t in kinds) + '<span data-a-fas="quente"></span></div>'
    rows = ''.join(f'''<article class="row" data-kind="{a['tipo']}" data-hy="{a['slug']}">{img_sd(imgid(a, L), sz='(max-width:840px) 92vw, 900px' if a is LEAD else '(max-width:840px) 92vw, 480px')}<div class="copy"><div class="tagrow"><span class="tag t-{ TKC[a['tipo']] }">{e(s['tipo'][a['tipo']])}</span><span>{e(a['serie'])}</span><span>{fdate(a['date'], L)}</span></div><h3><a href="{r}{p['art'].format(a['slug'])}">{e(a[L]['titulo'])}</a></h3><p>{e(a[L]['resumo'])}</p></div></article>''' for a in sorted(AL, key=lambda x: x is not next(y for y in AL if y['tipo'] != 'guia')))
    rows = re.sub(r'((?:<article class="row".*?</article>){5})', lambda m: m.group(1) + ad(L, 'wide listad'), rows)
    body = f'<div class="pagehead">{sectitle(s["news"])}<p>{e(s["site_desc"])}</p></div>{chips}<div class="rows">{rows}</div>'
    write(path, page(L, 'news', path, s['news'], s['site_desc'], body, po['news'], aside_html(L, r)))

    # matérias
    for a in AL:
        path = p['art'].format(a['slug']); r = r_of(path); i = ytid(a, L)
        # na versão em inglês, só entra vídeo em inglês (PRO English) ou trailer oficial
        pt_only = L == 'en' and a['yt'] and not a['yt_en'] and not a.get('oficial')
        if pt_only: i = None
        tk = TKC[a['tipo']]
        notice = f'<p class="notice">{e(s["theory"])}</p>' if a['tipo'] == 'teoria' else ''
        extra_art = ''; faq_ld = None
        if a[L].get('tabela'):
            tb = a[L]['tabela']
            extra_art += f'<h2>{"Resumo em tabela" if L == "pt" else "Quick table"}</h2><div class="tablewrap"><table class="eps"><thead><tr>{"".join(f"<th>{e(h)}</th>" for h in tb["head"])}</tr></thead><tbody>{"".join("<tr>" + "".join(f"<td>{e(c)}</td>" for c in row) + "</tr>" for row in tb["rows"])}</tbody></table></div>'
        if a[L].get('faq'):
            extra_art += f'<h2>{"Perguntas frequentes" if L == "pt" else "FAQ"}</h2><div class="faq">' + ''.join(f'<details><summary>{e(q)}</summary><p>{e(ans)}</p></details>' for q, ans in a[L]['faq']) + '</div>'
            faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in a[L]['faq']]}
        show_moments = a['moments'] and i and not (L == 'en' and a['yt_en'])
        moments = ''
        sc = SCENES.get(a['slug'])
        if sc:
            items = ''
            for k, m in enumerate(a['moments']):
                desc = sc[k][0 if L == 'pt' else 1]
                t = f'<button type="button" data-t="{m["s"]}" aria-label="{e(s["watch"])} {m["t"]}"><time>{m["t"]}</time>▶</button>' if show_moments else f'<span class="n">{k + 1}</span>'
                items += f'<li>{t}<div><h3>{e(m[L])}</h3><p>{e(desc)}</p></div></li>'
            moments = f'<section class="scenelist">{sectitle(s["scenebyscene"], ballz=False)}<ol>{items}</ol></section>'
        img_ch = CANAL_DE.get(imgid(a, L))
        credit = s['credit_of'] if a.get('oficial') else (s['credit_ch'] if L == 'pt' or img_ch != 'Rafa PRO' else 'Image: video from the Rafa PRO channel')
        player_html = ''
        if pt_only and a.get('noticia'):
            player_html = moments
        elif pt_only:
            player_html = f'{moments}<p class="notice fan" style="margin-top:22px">This story is based on an analysis from Rafa PRO, our Portuguese-language channel. For videos in English, follow <a href="https://www.youtube.com/@proenglish1?sub_confirmation=1" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:underline">PRO English on YouTube</a>.</p>'
        if i:
            note = '<p class="credit" style="margin:10px 0 0">Video in Portuguese, from the Rafa PRO channel. YouTube auto-translated captions are available.</p>' if (L == 'en' and not a['yt_en'] and not a.get('oficial')) else ''
            player_html = f'<section><h2 class="vh">{e(s["watch"])}</h2><div class="player" data-id="{i}"><button class="facade" type="button" aria-label="{e(s["watch"])}"><img loading="lazy" src="{thumb(i, "hq2")}" alt=""><span><i></i></span></button></div>{moments}{note}<a class="cta watchyt" href="https://www.youtube.com/watch?v={i}" target="_blank" rel="noopener">{e(s["fullyt"])}{ARROW}</a></section>'
        ex = [(n, r + p['char'].format(c)) for c, n, *_ in CHARS if c in a['chars']][:3]
        txt = (a[L]['titulo'] + ' ' + a[L]['corpo']).lower()
        ex += [(x['nome'], r + p['serie'].format(x['slug'])) for x in SERIES if x['slug'] != 'dragon-ball' and x['nome'].lower() in txt][:2]
        ex += [(w[L]['titulo'], r + p['wikient'].format(w[L + '_slug'])) for w in WIKI if re.search(w['kw'], txt, re.I)][:2]
        if 'beerus' in txt: ex.append(('Dragon Ball Super: Beerus', r + p['beerus']))
        ex.append((('Ordem para assistir Dragon Ball' if L == 'pt' else 'Dragon Ball watch order'), r + p['art'].format('guia-ordem-para-assistir-dragon-ball')))
        seen_u = set(); explore = ''
        for nm, u in ex:
            if u in seen_u or u.endswith(p['art'].format(a['slug'])): continue
            seen_u.add(u); explore += f'<a href="{u}">{BALL4}<span>{e(nm)}</span></a>'
        rel = [x for x in AL if x is not a and set(x['chars']) & set(a['chars'])][:3]
        if len(rel) < 3: rel += [x for x in AL if x is not a and x not in rel][:3 - len(rel)]
        src = ''.join(f'<li><a href="{e(u)}" target="_blank" rel="noopener">{e(u)}</a></li>' for u in ([f'https://www.youtube.com/watch?v={a["yt"]}'] if pt_only and not a.get('noticia') else []) + ([f'https://www.youtube.com/watch?v={i}'] if i else []) + a['fontes'])
        charlinks = ', '.join(f'<a href="{r}{p["char"].format(c)}">{e(n)}</a>' for c, n, *_ in CHARS if c in a['chars'])
        used = {a['yt'], a['yt_en'], a.get('img')}
        pool = [v for v in vids if v['id'] not in used and v['k'] == 'analise_ou_noticia' and set(v['c']) & set(a['chars'])]
        pool += [v for v in vids if v['id'] not in used and v not in pool and set(v['c']) & set(a['chars'])]
        scenes_html = f'<section style="margin-top:40px">{sectitle(s["morescenes"])}<div class="cards four">{"".join(vid_card(v, L) for v in pool[:4])}</div></section>' if len(pool) >= 4 else ''
        body = f'''<article class="article">
<p class="crumbs"><a href="{r}{p['home']}">{e(s['home'])}</a> / <a href="{r}{p['news']}">{e(s['news'])}</a></p>
<div class="tagrow"><span class="tag t-{tk}">{e(s['tipo'][a['tipo']])}</span><span>{e(a['serie'])}</span></div>
<h1>{e(a[L]['titulo'])}</h1>
<p class="dek">{e(a[L]['resumo'])}</p>
<div class="byline">{canal_img(L, r, 40)}<span>{s['by']} <a href="{r}{p['author']}"><b>{'Rafa PRO' if L=='pt' else 'PRO English'}</b></a></span><time datetime="{a['date']}">{fdate(a['date'], L)}</time><span>{readmin(a, L)} {s['min']}</span><span class="a11yacts"><button type="button" class="listenbtn" data-listen>{SPK_ICON}<span>{'Ouvir matéria' if L == 'pt' else 'Listen'}</span></button>{f'<button type="button" class="listenbtn" data-libras>{HANDS_ICON}<span>Ver em Libras</span></button>' if L == 'pt' else ''}</span></div>
<figure class="hero">{img_max(imgid(a, L), '', a[L]['titulo'])}</figure><p class="credit">{e(credit)}</p>
{notice}
{(lambda f_: f'<aside class="r30" aria-labelledby="r30-t"><h2 id="r30-t">{"Resumo em 30 segundos" if L == "pt" else "The 30-second version"}</h2><ul>' + ''.join(f'<li>{e(x_)}</li>' for x_ in f_) + '</ul></aside>' if f_ and a['tipo'] != 'guia' else '')(FAS.frases(a[L]['corpo']))}
{'<div data-a-fas="comecar"></div>' if a['slug'] == 'guia-ordem-para-assistir-dragon-ball' else ''}
<div class="body">{md(a[L]['corpo'], L)}{extra_art}</div>
<div hidden data-a-fas="leitura" data-u="{e(path)}" data-t="{e(a[L]['titulo'])}" data-i="{thumb(imgid(a, L), 'mqdefault')}"></div>
{f'<section class="panel tm" data-a-fas="termo" data-alvo="{a["slug"]}" hidden></section>' if a['tipo'] == 'teoria' else ''}
{f'<div class="hyb" data-a-fas="hype" data-alvo="{a["slug"]}"></div>' if a['tipo'] != 'guia' else ''}
{player_html}
{qrel_html(a, L, path)}
{f'<p class="crumbs" style="margin-top:20px">{s["chars"]}: {charlinks}</p>' if charlinks else ''}
<div class="share"><a href="https://wa.me/?text={e(a[L]['titulo'])}" target="_blank" rel="noopener">WhatsApp</a><a href="https://twitter.com/intent/tweet?text={e(a[L]['titulo'])}" target="_blank" rel="noopener">X</a><button type="button" data-copy>{e(s['copy'])}</button></div>
<div class="sources"><b>{e(s['sources'])}</b><ul>{src}</ul></div>
{convite_dc(L, 'Quer continuar o assunto?', 'Converse no nosso Discord') if L == 'pt' else convite_dc(L, 'Want to keep talking?', 'Join our Discord')}
<section class="comments" data-comments>{sectitle(s['comments'], ballz=False)}</section>
<section class="cbox" data-community="{e(path[:-5])}" hidden>{sectitle(('Comunidade' if L == 'pt' else 'Community'), ballz=False)}</section>
</article>
<section class="explore">{sectitle("Continue explorando" if L == "pt" else "Keep exploring", ballz=False)}<div class="explinks">{explore}</div></section>
{ad(L, 'wide')}
{scenes_html}
<section style="margin-top:40px">{sectitle(s['related'])}<div class="cards">{''.join(art_card(x, L, r) for x in rel)}</div></section>'''
        ld = {"@context": "https://schema.org", "@type": "Article" if a['tipo'] == 'guia' else "NewsArticle", "headline": a[L]['titulo'], "description": a[L]['resumo'], "datePublished": a['date'], "dateModified": TODAY.isoformat() if a['tipo'] == 'guia' else a['date'],
              "image": [thumb(imgid(a, L), 'maxresdefault')], "inLanguage": 'pt-BR' if L == 'pt' else 'en', "author": {"@type": "Organization", "name": 'Rafa PRO' if L == 'pt' else 'PRO English', "url": (DOMAIN + '/' + p['author']) if DOMAIN else None, "sameAs": ['https://www.youtube.com/@rafapro1' if L == 'pt' else 'https://www.youtube.com/@proenglish1']},
              "publisher": {"@type": "Organization", "name": "PRO Dragon Hub"}}
        dt_v = DATAS_YT.get(i) if i else None
        if dt_v: ld['video'] = {"@type": "VideoObject", "name": a[L]['titulo'], "description": a[L]['resumo'], "thumbnailUrl": [thumb(i, 'maxresdefault'), thumb(i, 'hqdefault')], "uploadDate": dt_v, "embedUrl": f"https://www.youtube.com/embed/{i}"}
        head = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'
        if faq_ld: head += f'<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>'
        both = has_lang(a, O)
        write(path, page(L, 'news', path, a[L]['titulo'], a[L]['resumo'], body, po['art'].format(a['slug']) if both else po['news'], aside_html(L, r), alt_ok=both, extra_head=head, og_img=thumb(imgid(a, L), 'maxresdefault')))

    # vídeos
    path = p['videos']; r = r_of(path)
    series = sorted({v['s'] for v in vids})
    opts = lambda L2: ''.join(f'<option value="{c}">{e(n)}</option>' for c, n, *_ in CHARS)
    body = f'''<div class="pagehead">{sectitle(s['videos'])}<p>{'Todos os vídeos e Shorts de Dragon Ball do canal Rafa PRO, com as análises e as histórias de fãs separadas.' if L=='pt' else 'Every Dragon Ball video and Short from the PRO English channel, with analysis and fan stories kept apart.'}</p></div>
<div class="chips fmt" role="group"><button type="button" data-fmt="video" aria-pressed="true">{e(s['tab_videos'])} <small>{len(vids)}</small></button><button type="button" data-fmt="short" aria-pressed="false">{e(s['tab_shorts'])} <small>{len(SHORTS[L])}</small></button></div>
<div class="filters">
<label>{e(s['search'])}<input type="search" data-filter="q" placeholder="Goku, Zeno, Black..."></label>
<label>{e(s['series'])}<select data-filter="s"><option value="">{e(s['any'])}</option>{''.join(f'<option>{x}</option>' for x in series)}</select></label>
<label class="kindf">{e(s['kind'])}<select data-filter="k"><option value="">{e(s['any'])}</option><option value="analise_ou_noticia">{e(s['k_an'])}</option><option value="historia_de_fa">{e(s['k_fa'])}</option></select></label>
<label>{e(s['who'])}<select data-filter="c"><option value="">{e(s['any'])}</option>{opts(L)}</select></label>
</div>
{ad(L, 'wide')}<p class="count" id="videoCount"></p><div class="cards four" id="videoGrid"></div><div class="loadmore"><button class="cta ghost" type="button" id="videoMore">{e(s['loadmore'])}</button></div>'''
    vjs = f'videos-{L}.js'
    write('assets/' + vjs, 'window.VIDEOS=' + json.dumps(vids + SHORTS[L], ensure_ascii=False, separators=(',', ':')) + ';')
    html_ = page(L, 'videos', path, s['videos'], s['site_desc'], body, po['videos'], None, scripts=f'<script src="{r}assets/{vjs}"></script><script>if(location.search.indexOf("tipo=fa")>0)document.addEventListener("DOMContentLoaded",function(){{var k=document.querySelector("[data-filter=k]");k.value="historia_de_fa";k.dispatchEvent(new Event("change"))}});</script>')
    write(path, html_)

    # personagens
    nov_ = {}
    for k, n, *_ in CHARS: nov_[k] = [[a['date'], a[L]['titulo'], p['art'].format(a['slug'])] for a in AL if k in a['chars'] and a['tipo'] != 'guia'][:3]
    for x in EXTRA: rx_ = re.compile(x[5], re.I); nov_[x[0]] = [[a['date'], a[L]['titulo'], p['art'].format(a['slug'])] for a in AL if rx_.search(a[L]['titulo']) and a['tipo'] != 'guia'][:3]
    write('assets/novidades-' + L + '.json', json.dumps({'n': {**{c_[0]: c_[1] for c_ in CHARS}, **{x[0]: x[1] for x in EXTRA}}, 'v': {k: v for k, v in nov_.items() if v}}, ensure_ascii=False, separators=(',', ':')))
    path = p['chars']; r = r_of(path)
    card = {}
    for k, n, vid, dp, de, _ in CHARS:
        card[k] = f'<a class="charcard" href="{r}{p["char"].format(k)}"><img loading="lazy" class="{hqcls(vid).strip()}" src="{thumb(vid, "maxresdefault")}" data-hq="{thumb(vid, "hqdefault")}" alt="" style="object-position:{POS.get(k, "50% 50%")}"><div><b>{e(n)}</b><small>{e(dp if L=="pt" else de)}</small></div></a>'
    for k, n, dp, de, facts, rx, col, secs in EXTRA:
        if k in EXTRA_FOTO:
            card[k] = f'<a class="charcard" href="{r}{p["char"].format(k)}">{foto_extra(k)}<div><b>{e(n)}</b><small>{e(dp if L=="pt" else de)}</small></div></a>'
        else:
            card[k] = f'<a class="charcard nophoto" href="{r}{p["char"].format(k)}">{mono(n, col)}<div><b>{e(n)}</b><small>{e(dp if L=="pt" else de)}</small></div></a>'
    chips = ''.join(f'<a href="#{c}">{e(cp if L == "pt" else ce)} <span>{len([k for k in ks if k in card])}</span></a>' for c, cp, ce, ks in CATEGORIAS)
    body = f'<div class="pagehead">{sectitle(s["chars"])}<p>{"Todos os personagens que aparecem nos vídeos dos canais, separados como na série. Clique para ver a ficha, as transformações e todos os vídeos de cada um." if L=="pt" else "Every character who shows up in the channel videos, grouped the way the series does. Click one to see their profile, transformations and every video about them."}</p></div><nav class="charcats" aria-label="{"Categorias" if L == "pt" else "Categories"}">{chips}</nav>'
    for c, cp, ce, ks in CATEGORIAS:
        body += f'<section class="charcat" id="{c}">{sectitle(cp if L == "pt" else ce)}<div class="chargrid">{"".join(card[k] for k in ks if k in card)}</div></section>'
    ext_ = {'r': (['Transformações', 'Vídeos no portal'] if L == 'pt' else ['Transformations', 'Videos on the site'])}
    for k, n, *_ in CHARS: ext_[k] = [len((BIO.get(k) or {}).get('tf') or []) or None, len([v for v in vids if k in v['c']]) or None]
    for x in EXTRA: rx_ = re.compile(x[5], re.I); ext_[x[0]] = [None, len([v for v in vids if rx_.search(v['t']) or x[0] in v['c']]) or None]
    body += f'<section id="comparar" class="charcat">{sectitle("Compare dois personagens" if L == "pt" else "Compare two characters")}<div data-a-fas="comparar" data-extra="{e(json.dumps(ext_, ensure_ascii=False))}"></div></section>'
    body += shop_strip(L, 'chars', r)
    write(path, page(L, 'chars', path, s['chars'], s['site_desc'], body, po['chars']))
    for k, n, dp, de, facts, rx, col, secs in EXTRA:
        path = p['char'].format(k); r = r_of(path)
        rxc = re.compile(rx, re.I)
        mine = [v for v in vids if rxc.search(v['t']) or k in v['c']]
        m_an = [v for v in mine if v['k'] == 'analise_ou_noticia']; m_fa = [v for v in mine if v['k'] == 'historia_de_fa']
        m_sh = [v for v in SHORTS[L] if rxc.search(v['t'])]
        fl = ''.join(f'<dt>{e(f[0] if L=="pt" else f[1])}</dt><dd>{e(f[2] if L=="pt" else f[3])}</dd>' for f in facts)
        bioh = ''.join(f'<h2>{e(sec[0] if L == "pt" else sec[1])}</h2>' + ''.join(f'<p>{e(x)}</p>' for x in (sec[2] if L == 'pt' else sec[3]).split('\n\n')) + figb(sec, L, r) for sec in secs)
        blk = ''
        if m_an: blk += f'<section style="margin-top:38px" id="videos">{sectitle(("Análises e notícias com " if L == "pt" else "Analysis and news featuring ") + n)}<div class="cards four">{"".join(vid_card(v, L) for v in m_an[:12])}</div></section>'
        if m_fa: blk += f'<section style="margin-top:38px"{"" if m_an else " id=videos"}>{sectitle(("Histórias de fãs com " if L == "pt" else "Fan stories featuring ") + n)}<p class="notice fan">{e(s["fan"])}</p><div class="cards four">{"".join(vid_card(v, L) for v in m_fa[:12])}</div></section>'
        if len(m_sh) >= 2: blk += f'<section style="margin-top:38px">{sectitle(s["shorts"])}<div class="shorts">{"".join(short_card(v, L) for v in m_sh[:6])}</div></section>'
        body = f'''<p class="crumbs"><a href="{r}{p['home']}">{e(s['home'])}</a> / <a href="{r}{p['chars']}">{e(s['chars'])}</a></p>
<div class="charhead">{('<div class="ff">' + foto_extra(k, n, False) + '</div>' if k in EXTRA_FOTO else mono(n, col, 'mono big'))}<div><h1>{e(n)}</h1><p class="dek" style="font:400 20px/1.5 var(--head);color:#dce4f6">{e(dp if L=="pt" else de)}</p><dl class="facts">{fl}</dl>{cred_fa(EXTRA_FOTO.get(k, [''])[0], L)}<div class="sgx" data-a-fas="seguir" data-alvo="{k}" data-nome="{e(n)}"></div></div></div>
{char_nav(L, True, False, bool(m_an or m_fa))}
<div class="prose charbio" id="bio">{bioh}</div><div data-a-fas="carta" data-alvo="{k}" data-album="{p['wiki']}"></div>{ad(L, 'wide')}
{blk}
{char_shop(L, k, n, r)}
{fandom_box(k, n, L)}'''
        write(path, page(L, 'chars', path, (f'Quem é {n}' if L == 'pt' else f'Who is {n}'), dp if L == 'pt' else de, body, po['char'].format(k), None, og_img=thumb(EXTRA_FOTO[k][0], 'maxresdefault') if EXTRA_FOTO.get(k, [''])[0].startswith('dbs_') else None))
    for k, n, vid, dp, de, facts in CHARS:
        path = p['char'].format(k); r = r_of(path)
        mine = [v for v in vids if k in v['c'] or (k == 'freeza' and 'black-freeza' in v['c'])]
        arts = [a for a in AL if k in a['chars']]
        fl = ''.join(f'<dt>{e(f[0] if L=="pt" else f[1])}</dt><dd>{e(f[2] if L=="pt" else f[3])}</dd>' for f in facts)
        bio = BIO.get(k, {})
        biohtml = ''
        for sec in bio.get('sec', []):
            biohtml += f'<h2>{e(sec[0] if L == "pt" else sec[1])}</h2>' + ''.join(f'<p>{e(x)}</p>' for x in (sec[2] if L == 'pt' else sec[3]).split('\n\n')) + figb(sec, L, r)
        if bio.get('tf'):
            rows_tf = ''.join(f'<tr><td>{e(t[0] if L == "pt" else t[1])}</td><td>{e(t[2] if L == "pt" else t[3])}</td></tr>' for t in bio['tf'])
            biohtml += f'<h2>{"Transformações" if L == "pt" else "Transformations"}</h2><table class="eps tftable"><thead><tr><th>{"Forma" if L == "pt" else "Form"}</th><th>{"Primeira aparição" if L == "pt" else "First appearance"}</th></tr></thead><tbody>{rows_tf}</tbody></table>'
            biohtml += f'<p><a href="{r}{p["wikient"].format(WIKI[0][L + "_slug"])}">{"Como funciona cada transformação" if L == "pt" else "How each transformation works"}</a></p>'
        has_bio = bool(biohtml)
        if len(bio.get('tf') or []) > 1: tfv_ = f'<section class="panel tfv" data-a-fas="transf" data-alvo="{k}" data-ops="{e(json.dumps([t[0 if L == "pt" else 1] for t in bio["tf"]], ensure_ascii=False))}"><h2>{"Qual é a melhor transformação?" if L == "pt" else "Which is the best transformation?"}</h2><div class="vb"></div></section>'
        else: tfv_ = ''
        tfv_ += f'<div data-a-fas="carta" data-alvo="{k}" data-album="{p["wiki"]}"></div>'
        biohtml = (f'<div class="prose charbio" id="bio">{biohtml}</div>' if biohtml else '') + tfv_ + ad(L, 'wide')
        mine_an = [v for v in mine if v['k'] == 'analise_ou_noticia']
        mine_fa = [v for v in mine if v['k'] == 'historia_de_fa']
        fanblk = ''
        if mine_an: fanblk += f'<section style="margin-top:38px" id="videos">{sectitle(("Análises e notícias com " if L == "pt" else "Analysis and news featuring ") + n)}<div class="cards four">{"".join(vid_card(v, L) for v in mine_an[:12])}</div></section>'
        if mine_fa: fanblk += f'<section style="margin-top:38px"{"" if mine_an else " id=videos"}>{sectitle(("Histórias de fãs com " if L == "pt" else "Fan stories featuring ") + n, ((s["seeall"]), r + p["videos"] + "?personagem=" + k))}<p class="notice fan">{e(s["fan"])}</p><div class="cards four">{"".join(vid_card(v, L) for v in mine_fa[:12])}</div></section>'
        body = f'''<p class="crumbs"><a href="{r}{p['home']}">{e(s['home'])}</a> / <a href="{r}{p['chars']}">{e(s['chars'])}</a></p>
<div class="charhead"><img class="{hqcls(vid).strip()}" src="{thumb(vid, 'maxresdefault')}" data-hq="{thumb(vid, 'hqdefault')}" alt="{e(n)}" style="object-position:{POS.get(k, '50% 50%')}"><div><h1>{e(n)}</h1><p class="dek" style="font:400 20px/1.5 var(--head);color:#dce4f6">{e(dp if L=="pt" else de)}</p><dl class="facts">{fl}</dl><a class="cta" href="{r}{p['videos']}?personagem={k}">{e(s['seeall'])}{ARROW}</a><div class="sgx" data-a-fas="seguir" data-alvo="{k}" data-nome="{e(n)}"></div>{cred_fa(vid, L)}</div></div>
{char_nav(L, has_bio, bool(arts), bool(mine))}
{biohtml}
{f'<section id="materias">{sectitle(s["news_of"] + " " + n)}<div class="cards">{"".join(art_card(a, L, r) for a in arts[:6])}</div></section>' if arts else ''}
{fanblk}
{char_shop(L, k, n, r)}
{fandom_box(k, n, L)}'''
        ctitle = (f'{n}: história, poderes e transformações' if L == 'pt' else f'{n}: story, powers and transformations') if bio.get('tf') else (f'Quem é {n}' if L == 'pt' else f'Who is {n}')
        write(path, page(L, 'chars', path, ctitle, dp if L == 'pt' else de, body, po['char'].format(k), None, og_img=thumb(vid, 'maxresdefault')))

    # central DBS Beerus
    path = p['beerus']; r = r_of(path)
    nxt = next_ep()
    sched = [[f'{"Episódio" if L=="pt" else "Episode"} {n}', dt.strftime('%Y-%m-%dT%H:%M:00Z')] for n, dt in EPS if dt]
    def epdate(dt):
        if not dt: return 'a confirmar' if L == 'pt' else 'TBA'
        return fdate(dt.strftime('%Y-%m-%d'), L)
    rows = ''
    for n, dt in EPS:
        if dt and dt <= AGORA: st, cl = ('Exibido' if L=='pt' else 'Aired'), 'aired'
        elif n == nxt[0] and dt: st, cl = ('Próximo' if L=='pt' else 'Next'), 'next'
        elif dt: st, cl = ('Previsto' if L=='pt' else 'Scheduled'), 'tbc'
        else: st, cl = ('A confirmar' if L=='pt' else 'TBA'), 'tbc'
        link = ''
        if n == 7 and any(x['slug'] == 'beerus-ep6-fim-batalha-dos-deuses' for x in AL): link = f' <a style="color:var(--gold)" href="{r}{p["art"].format("beerus-ep6-fim-batalha-dos-deuses")}">{"análise do canal" if L=="pt" else "channel analysis"}</a>'
        if n == 10 and any(x['slug'] == 'dbs-beerus-calendario-dezembro' for x in AL): link = f' <a style="color:var(--gold)" href="{r}{p["art"].format("dbs-beerus-calendario-dezembro")}">{"notícia" if L=="pt" else "news"}</a>'
        cr = 'https://www.crunchyroll.com/search?q=' + 'Dragon%20Ball%20Super%20Beerus'
        watch = f' <a class="watchep" href="{cr}" target="_blank" rel="noopener">{"Assistir" if L=="pt" else "Watch"}</a>' if cl == 'aired' else ''
        if dt: link = f' <a class="eproom" href="{r}{("pt/episodios/beerus-ep-%d.html" if L == "pt" else "en/episodes/beerus-ep-%d.html") % n}">{"sala do episódio" if L=="pt" else "episode room"}</a>' + link
        rows += f'<tr class="{cl if cl=="next" else ""}"><td>{"Episódio" if L=="pt" else "Episode"} {n}{link}</td><td>{epdate(dt)}</td><td><span class="st {cl}">{st}</span>{watch}</td></tr>'
    beerus_arts = [a for a in AL if 'beerus' in a['slug'] or 'Beerus' in a[L]['titulo']][:6]
    clock = f'<div class="clock" data-countdown="{iso(nxt[1])}" data-schedule="{e(json.dumps(sched))}"><div><b>00</b><small>{s["d"]}</small></div><div><b>00</b><small>{s["h"]}</small></div><div><b>00</b><small>{s["m"]}</small></div><div><b>00</b><small>{s["s"]}</small></div></div>'
    intro = ('A versão aprimorada do começo de Dragon Ball Super, com animação refeita, cenas novas e a história reconstruída. Estreou em 11 de outubro de 2026 na Fuji TV e sai todo domingo.' if L == 'pt'
             else 'The enhanced remake of the start of Dragon Ball Super, with redone animation, new scenes and a rebuilt story. It premiered on October 11, 2026 on Fuji TV and airs every Sunday.')
    body = f'''<div class="pagehead">{sectitle('Dragon Ball Super: Beerus')}<p>{e(intro)}</p></div>
<div class="bigclock"><div><p class="label" style="color:var(--gold);font:400 22px var(--disp);letter-spacing:.05em;text-transform:uppercase" data-epnum>{"Episódio" if L=="pt" else "Episode"} {nxt[0]}</p><h2 style="font-size:32px;margin:4px 0">{e(s['nextep'])}</h2><p style="color:var(--sub);font-size:14px">{'Na Crunchyroll às 13h, horário de Brasília.' if L=='pt' else 'On Crunchyroll the same day as Japan.'}</p>
<div class="watch"><a class="cta" href="https://www.crunchyroll.com/search?q=Dragon%20Ball%20Super%20Beerus" target="_blank" rel="noopener">Crunchyroll{ARROW}</a><a class="cta ghost" href="https://www.netflix.com/" target="_blank" rel="noopener">Netflix</a></div></div>{clock}</div>
{ad(L, 'wide')}
<section>{sectitle(s['epguide'])}<table class="eps"><thead><tr><th>{"Episódio" if L=="pt" else "Episode"}</th><th>{"Data no Japão" if L=="pt" else "Japan air date"}</th><th>Status</th></tr></thead><tbody>{rows}</tbody></table>
<p class="count" style="margin-top:12px">{'A pausa de fim de ano da Fuji TV empurrou o episódio 13 para 9 de janeiro de 2027. A imprensa especializada fala em 19 episódios no total, ainda sem confirmação oficial. Só indicamos onde assistir de forma oficial.' if L=='pt' else 'Fuji TV’s year-end break pushed episode 13 to January 9, 2027. Press reports point to 19 episodes in total, not yet officially confirmed. We only link to official ways to watch.'}</p></section>
<section style="margin-top:38px">{sectitle('Matérias sobre Beerus' if L == 'pt' else 'Beerus stories')}<div class="cards">{''.join(art_card(a, L, r) for a in beerus_arts)}</div></section>'''
    write(path, page(L, 'beerus', path, 'Dragon Ball Super: Beerus', intro, body, po['beerus'], aside_html(L, r)))

    eps_ = [(n, dt) for n, dt in EPS if dt]
    for k_, (n, dt) in enumerate(eps_):
        pt = L == 'pt'; ep_ = ('pt/episodios/beerus-ep-%d.html' if pt else 'en/episodes/beerus-ep-%d.html'); epo_ = ('en/episodes/beerus-ep-%d.html' if pt else 'pt/episodios/beerus-ep-%d.html')
        path = ep_ % n; r = r_of(path); foi = dt <= AGORA; tit = ('Episódio ' if pt else 'Episode ') + str(n)
        rx_ = re.compile(r'\b(?:ep|epis[oó]dio|episode)\.?\s*0*%d\b' % n, re.I); vs_ = [v for v in vids if rx_.search(v['t']) and re.search('beerus', v['t'], re.I) and not re.search('heroes', v['t'], re.I) and v['k'] == 'analise_ou_noticia'][:4]
        dt_ = fdate(dt.strftime('%Y-%m-%d'), L)
        topo_ = (f'<div class="panel epn"><h2>{"Que nota você dá?" if pt else "How do you rate it?"}</h2><div data-a-fas="nota" data-alvo="beerus-ep-{n}" data-nome="{tit}"></div></div>' if foi else
                 f'<div class="bigclock"><div><h2 style="font-size:32px;margin:4px 0">{"Falta pouco" if pt else "Coming soon"}</h2><p style="color:var(--sub)">{dt_}</p><p><a class="cta" href="{r}{p["community"]}#bolao">{"Dar o meu palpite" if pt else "Make my prediction"}</a></p></div><div class="clock" data-countdown="{iso(dt)}"><div><b>00</b><small>{s["d"]}</small></div><div><b>00</b><small>{s["h"]}</small></div><div><b>00</b><small>{s["m"]}</small></div><div><b>00</b><small>{s["s"]}</small></div></div></div>')
        nv_ = lambda d_: (f'<a class="cta ghost" href="{r}{ep_ % eps_[k_ + d_][0]}">{"Episódio" if pt else "Episode"} {eps_[k_ + d_][0]}</a>' if 0 <= k_ + d_ < len(eps_) else '<span></span>')
        body = f'''<p class="crumbs"><a href="{r}{p['home']}">{e(s['home'])}</a> / <a href="{r}{p['beerus']}">Dragon Ball Super: Beerus</a></p><div class="pagehead">{sectitle(tit)}<p>{("Exibido em " if pt else "Aired on ") + dt_ if foi else ("Previsto para " if pt else "Scheduled for ") + dt_}. {"Assista de forma oficial na" if pt else "Watch it officially on"} <a href="https://www.crunchyroll.com/search?q=Dragon%20Ball%20Super%20Beerus" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:underline">Crunchyroll</a>.</p></div>{topo_}
{f'<section style="margin-top:34px">{sectitle("O canal sobre este episódio" if pt else "The channel on this episode")}<div class="cards{" four" if len(vs_) > 2 else ""}">{"".join(vid_card(v, L) for v in vs_)}</div></section>' if vs_ else ''}{ad(L, 'wide')}
<section class="cbox" data-community="{path[:-5]}" data-ph="{("Conte o que mais marcou" if pt else "Tell us what stood out") if foi else ("Conte o que você espera deste episódio" if pt else "Tell us what you expect from this episode")}" hidden>{sectitle(("Qual foi o melhor momento?" if pt else "What was the best moment?") if foi else ("O que você espera?" if pt else "What do you expect?"), ballz=False)}</section><p class="crow" style="margin-top:26px">{nv_(-1)}{nv_(1)}</p>{convite_dc(L, 'Assistindo com a galera?', 'Comente ao vivo no Discord') if pt else convite_dc(L, 'Watching with friends?', 'Chat live on Discord')}'''
        write(path, page(L, 'anime', path, f'Dragon Ball Super: Beerus, {tit.lower()}', (f'Sala do episódio {n} de Dragon Ball Super: Beerus: nota dos fãs, melhor momento, conversa e vídeos do canal.' if pt else f'Episode {n} room for Dragon Ball Super: Beerus: fan rating, best moment, chat and channel videos.'), body, epo_ % n, aside_html(L, r)))

    # páginas de seção
    def listpage(key, title, intro, arts, extra_top='', extra_bottom='', aside=True):
        path = p[key]; r = r_of(path)
        if arts:
            rows = ''.join(f"""<article class="row" data-kind="{a['tipo']}">{img_sd(imgid(a, L))}<div class="copy"><div class="tagrow"><span class="tag t-{TKC[a['tipo']]}">{e(s['tipo'][a['tipo']])}</span><span>{e(a['serie'])}</span><span>{fdate(a['date'], L)}</span></div><h3><a href="{r}{p['art'].format(a['slug'])}">{e(a[L]['titulo'])}</a></h3><p>{e(a[L]['resumo'])}</p></div></article>""" for a in arts)
            lst = f'<div class="rows">{rows}</div>'
        else:
            lst = ''
        body = f'<div class="pagehead">{sectitle(title)}<p>{e(intro)}</p></div>{extra_top}{lst}{extra_bottom}'
        write(path, page(L, key, path, title, intro, body, po[key], aside_html(L, r) if aside else None))
    def vidgrid(vs, r): return f'<div class="cards four">{"".join(vid_card(v, L) for v in vs)}</div>'

    # Anime
    def mxa(r_):
        i_ = 0 if L == 'pt' else 1; bt = lambda v_: f'<button type="button" class="cta" data-v="{v_}" hidden></button>'
        return f'<section id="mxa" style="margin-top:38px">{sectitle("Mangá contra anime" if L == "pt" else "Manga versus anime")}<ul class="mx" data-a-fas="mxa">' + ''.join(f'<li class="panel" data-mxa="{k_}"><h3>{e(t_[i_])}</h3><div class="mx-d"><div><b>Anime</b><p>{e(a_[i_])}</p>{bt(1)}</div><div><b>{"Mangá" if L == "pt" else "Manga"}</b><p>{e(m_[i_])}</p>{bt(2)}</div></div><div class="mx-b" aria-hidden="true"><i></i></div></li>' for k_, t_, a_, m_ in FAS.MXA) + f'</ul><p style="margin-top:16px"><a class="cta ghost" href="{r_}{p["wikient"].format([w for w in WIKI if w["key"] == "mangaxanime" or "anime-x-manga" in w["pt_slug"]][0][L + "_slug"])}">{"Todas as diferenças" if L == "pt" else "Every difference"}</a></p></section>'
    r = r_of(p['anime'])
    nxt = next_ep()
    banner = f"""<a class="promo" href="{r}{p['beerus']}"><img src="{thumb('YaXBiG0w6Yk', 'maxresdefault')}" data-hq="{thumb('YaXBiG0w6Yk', 'hqdefault')}" alt=""><span><small>{'Central do episódio' if L=='pt' else 'Episode hub'}</small><b>Dragon Ball Super: Beerus</b><em>{('Próximo: episódio ' if L=='pt' else 'Next: episode ') + str(nxt[0])}, {fdate(nxt[1].strftime('%Y-%m-%d'), L) if nxt[1] else ('data a confirmar' if L == 'pt' else 'date TBA')}</em></span></a>"""
    anime = [a for a in AL if a['cat'] in ('Anime', 'Notícias')]
    stiles = '<div class="wikigrid small seriesgrid">' + ''.join(f'<a class="wikitile arte" href="{r}{p["serie"].format(x["slug"])}">{arte(x["slug"])}<b>{e(x["nome"])}</b><small>{e(x[L]["dek"])}</small></a>' for k, x in enumerate(SERIES)) + f'<a class="wikitile arte" href="{r}{p["beerus"]}">{arte("beerus")}<b>Dragon Ball Super: Beerus</b><small>{e("O remake de 2026: guia de episódios e contagem." if L == "pt" else "The 2026 remake: episode guide and countdown.")}</small></a></div>'
    banner += f'<section style="margin:6px 0 30px">{sectitle("Séries" if L == "pt" else "Series")}{stiles}</section>'
    for x in SERIES:
        path = p['serie'].format(x['slug']); r2 = r_of(path); X = x[L]
        fatos = ''.join(f'<div><dt>{e(f[0])}</dt><dd>{e(f[1])}</dd></div>' for f in X['fatos'])
        if x.get('saga_idx') is not None:
            sg = SAGAS[x['saga_idx']][1]; sagas_l = [(it[0] if L == 'pt' else it[1], it[2] if L == 'pt' else it[3]) for it in sg]
        else:
            sagas_l = [(it[0] if L == 'pt' else it[1], it[2] if L == 'pt' else it[3]) for it in x.get('sagas_extra', [])]
        sagas_h = '<ol class="sagas">' + ''.join(f'<li><b>{e(a1)}</b><p>{e(b1)}</p></li>' for a1, b1 in sagas_l) + '</ol>'
        texto = ''.join(f'<p>{e(t)}</p>' for t in X['texto'].split('\n\n'))
        chips = ''.join(f'<a class="charchip" href="{r2}{p["char"].format(c)}"><img loading="lazy" src="{thumb(vid, "mqdefault")}" alt="" style="object-position:{POS.get(c, "50% 50%")}"><span>{e(n)}</span></a>' for c, n, vid, *_ in CHARS if c in x['chars'])
        vd = x['vids']
        if 'serie' in vd: rv = [v for v in vids if v['s'] == vd['serie'] and v['k'] == 'analise_ou_noticia'] + [v for v in vids if v['s'] == vd['serie'] and v['k'] != 'analise_ou_noticia']
        else: rv = [v for v in vids if re.search(vd['rx'], v['t'], re.I)]
        vsec = f'<section style="margin-top:38px">{sectitle(("Vídeos do canal sobre " if L == "pt" else "Channel videos about ") + x["nome"])}<div class="cards four">{"".join(vid_card(v, L) for v in rv[:12])}</div></section>' if len(rv) >= 2 else ''
        arts = [a for a in AL if x['nome'].lower() in (a[L]['titulo'] + ' ' + a['serie']).lower()][:3]
        asec = f'<section style="margin-top:38px">{sectitle("Matérias" if L == "pt" else "Stories")}<div class="cards">{"".join(art_card(a, L, r2) for a in arts)}</div></section>' if arts else ''
        faq = '<div class="faq">' + ''.join(f'<details><summary>{e(q)}</summary><p>{e(an_)}</p></details>' for q, an_ in X['faq']) + '</div>'
        photo = f'<img class="whphoto" src="{thumb(x["foto"][0], "maxresdefault")}" data-hq="{thumb(x["foto"][0], "sddefault")}" data-hq2="{thumb(x["foto"][0], "mqdefault")}" alt="" style="object-position:{x["foto"][1]}">' if x.get('foto') else ''
        body = f'''<article class="wiki">
<p class="crumbs"><a href="{r2}{p['home']}">{e(s['home'])}</a> / <a href="{r2}{p['anime']}">Anime</a></p>
<header class="wikihero{' hasphoto' if photo else ''}">{photo}<span class="aura" aria-hidden="true"></span>{ball_svg(SERIES.index(x) + 1, 'whball')}<div><h1>{e(x['nome'])}</h1><p class="dek">{e(X['dek'])}</p></div></header>
<dl class="facts seriesfacts">{fatos}</dl>
<div class="prose wikibody"><h2>{"O que é" if L == "pt" else "What it is"}</h2>{texto}</div>{ad(L, 'wide')}<div class="prose wikibody"><h2>{"Sagas" if L == "pt" else "Arcs"}</h2></div>{sagas_h}
{f'<div class="charchips"><b>{e(s["chars"])}</b>{chips}</div>' if chips else ''}
<div class="prose wikibody"><h2>{"Perguntas frequentes" if L == "pt" else "FAQ"}</h2></div>{faq}
<p style="margin-top:18px"><a class="cta" href="{r2}{p['art'].format('guia-ordem-para-assistir-dragon-ball')}">{"Ordem para assistir" if L == "pt" else "Watch order"}{ARROW}</a></p>
</article>{asec}{vsec}'''
        fld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": an_}} for q, an_ in X['faq']]}
        tv = {"@context": "https://schema.org", "@type": "TVSeries", "name": x['nome'], "description": X['dek'], "inLanguage": "ja", "author": {"@type": "Person", "name": "Akira Toriyama"}}
        write(path, page(L, 'anime', path, x['nome'] + (': história, sagas e episódios' if L == 'pt' else ': story, arcs and episodes'), X['dek'], body, po['serie'].format(x['slug']), aside_html(L, r2),
              extra_head=f'<script type="application/ld+json">{json.dumps(fld, ensure_ascii=False)}</script><script type="application/ld+json">{json.dumps(tv, ensure_ascii=False)}</script>', og_img=thumb(x['foto'][0], 'maxresdefault') if x.get('foto') else None))
    listpage('anime', 'Anime', 'Dragon Ball Super: Beerus, Daima, GT e tudo o que sai no anime.' if L == 'pt' else 'Dragon Ball Super: Beerus, Daima, GT and everything from the anime.',
             anime, extra_top=banner, extra_bottom=mxa(r_of(p['anime'])) + f'<section style="margin-top:38px">{sectitle(s["newvideos"], (s["allvideos"], r_of(p["anime"]) + p["videos"]))}{vidgrid(an[:8], r_of(p["anime"]))}</section>' + shop_strip(L, 'anime', r_of(p['anime'])))
    ART_ARCO = {'batalha-dos-deuses': 'beerus2', 'universo-6': 'champa', 'trunks-do-futuro': 'trunks', 'torneio-do-poder': 'jiren', 'prisioneiro-da-patrulha': 'merus', 'granola': 'freeza', 'super-hero': 'piccolo', 'capitulo-104': 'gohan2'}
    ART_JOGO = {'sparking-zero': ('goku', '50% 25%'), 'xenoverse-2': ('vegetto', '50% 25%'), 'gekishin-squadra': ('vegeta2', '50% 25%'), 'fighterz': ('broly2', '50% 25%'), 'the-breakers': ('booevil', '50% 25%'), 'legends': ('caulif', '50% 30%'), 'kakarot': ('bookid', '50% 50%'), 'dokkan-battle': ('shenron2', '50% 50%'), 'xenoverse-3': ('bulma2', '50% 30%')}
    # Mangá
    arcp = lambda x_, l_: ('pt/manga/' + x_[0] if l_ == 'pt' else 'en/manga/' + x_[1]) + '.html'
    r_mg = r_of(p['manga'])
    arcos_h = '<ol class="arc">' + ''.join(f'<li><a class="panel" href="{r_mg}{arcp(x_, L)}"><img loading="lazy" src="{r_mg}assets/pers/{ART_ARCO[x_[0]]}-s.webp" width="640" height="360" alt=""><small>{(("Capítulo " if L == "pt" else "Chapter ") + x_[3]) if x_[3] == x_[4] else (("Capítulos " if L == "pt" else "Chapters ") + x_[3] + (" a " if L == "pt" else " to ") + x_[4])}</small><b>{e(x_[2][0 if L == "pt" else 1])}</b><span>{e(x_[6][0 if L == "pt" else 1])}</span></a></li>' for x_ in FAS.ARCOS) + f'</ol><p class="cred-arte">{CRED_ARTE[L]}</p>'
    manga_top = f'<nav class="inst atalhos" aria-label="{"Nesta página" if L == "pt" else "On this page"}"><a href="#arcos">{"Capítulos por arco" if L == "pt" else "Chapters by arc"}</a><a href="#mxa">{"Mangá contra anime" if L == "pt" else "Manga versus anime"}</a><a href="#materias">{"Matérias" if L == "pt" else "Stories"}</a></nav><section id="situacao" class="panel sit"><div><b>104</b><span>{"capítulos publicados" if L == "pt" else "chapters published"}</span></div><p>{"O mangá está em pausa desde março de 2024. Depois disso saiu só o capítulo especial 104, em fevereiro de 2025. Em agosto de 2026 a V Jump disse que a série continua, mas ainda não deu a data do capítulo 105." if L == "pt" else "The manga has been on break since March 2024. Only special chapter 104 has come out since, in February 2025. In August 2026 V Jump said the series is still going, but it has not given a date for chapter 105."} <a href="https://www.cbr.com/dragon-ball-super-manga-comeback-v-jump-confirm/" target="_blank" rel="noopener">{"Fonte" if L == "pt" else "Source"}</a></p></section><section id="arcos" style="margin-top:34px">{sectitle("Capítulos por arco" if L == "pt" else "Chapters by arc")}<p class="count">{"Cada arco tem a sua conversa. Comentário com spoiler fica escondido até a pessoa tocar." if L == "pt" else "Every arc has its own thread. Spoiler comments stay hidden until you tap them."}</p>{arcos_h}</section>{mxa(r_mg)}'
    def conversa(path_): return f'<section class="cbox" data-community="{e(path_[:-5])}" data-ph="{"O que você achou deste arco?" if L == "pt" else "What did you think of this arc?"}" hidden>{sectitle("Conversa" if L == "pt" else "Talk", ballz=False)}</section>'
    for n_, x_ in enumerate(FAS.ARCOS):
        i_ = 0 if L == 'pt' else 1; path = arcp(x_, L); r = r_of(path); t_ = x_[2][i_]
        cap_ = ('Capítulo ' if L == 'pt' else 'Chapter ') + x_[3] if x_[3] == x_[4] else ('Capítulos ' if L == 'pt' else 'Chapters ') + x_[3] + (' a ' if L == 'pt' else ' to ') + x_[4]
        am_ = [a for a in AL if any(w_ in (a[L]['titulo'] + ' ' + a[L]['corpo']).lower() for w_ in {'granola': ['granola', 'black freeza', 'black frieza'], 'prisioneiro-da-patrulha': ['moro'], 'torneio-do-poder': ['torneio do poder', 'tournament of power'], 'batalha-dos-deuses': ['batalha dos deuses', 'battle of gods']}.get(x_[0], ['\x00']))][:3]
        ch_ = ''.join(f'<a class="charchip" href="{r}{p["char"].format(k_)}"><img loading="lazy" src="{next((thumb(vid_, "mqdefault") for c_, n2_, vid_, *_ in CHARS if c_ == k_), thumb(EXTRA_FOTO[k_][0], "mqdefault") if k_ in EXTRA_FOTO else "")}" alt="" style="object-position:{POS.get(k_) or EXTRA_FOTO.get(k_, ("", "50% 50%"))[1]}"><span>{e(next(n3_ for c3_, n3_ in [(c_, n2_) for c_, n2_, *_ in CHARS] + [(y_[0], y_[1]) for y_ in EXTRA] if c3_ == k_))}</span></a>' for k_ in x_[7])
        nv_ = lambda d_: (f'<a class="cta ghost" href="{r}{arcp(FAS.ARCOS[n_ + d_], L)}">{e(FAS.ARCOS[n_ + d_][2][i_])}</a>' if 0 <= n_ + d_ < len(FAS.ARCOS) else '<span></span>')
        body = f'''<p class="crumbs"><a href="{r}{p['home']}">{e(s['home'])}</a> / <a href="{r}{p['manga']}">{e(S[L]['nav']['manga'])}</a></p><div class="pagehead">{sectitle(t_)}<p>{e(x_[6][i_])}</p></div><figure class="arco-f"><img src="{r}assets/pers/{ART_ARCO[x_[0]]}.webp" width="1280" height="720" alt=""><figcaption>{CRED_ARTE[L]}</figcaption></figure><dl class="facts seriesfacts"><div><dt>{"Capítulos" if L == "pt" else "Chapters"}</dt><dd>{x_[3] if x_[3] == x_[4] else x_[3] + (" a " if L == "pt" else " to ") + x_[4]}</dd></div><div><dt>{"Começou em" if L == "pt" else "Started in"}</dt><dd>{x_[5]}</dd></div><div><dt>{"Onde ler" if L == "pt" else "Where to read"}</dt><dd><a href="https://www.viz.com/shonenjump/chapters/dragon-ball-super" target="_blank" rel="noopener">{"VIZ, em inglês" if L == "pt" else "VIZ"}</a></dd></div></dl>
<div class="charchips"><b>{e(s["chars"])}</b>{ch_}</div>{ad(L, 'wide')}{f'<section style="margin-top:34px">{sectitle("Matérias sobre o arco" if L == "pt" else "Stories about this arc")}<div class="cards">{"".join(art_card(a, L, r) for a in am_)}</div></section>' if am_ else ''}{conversa(path)}<p class="crow" style="margin-top:26px">{nv_(-1)}{nv_(1)}</p>{convite_dc(L, 'Já leu este arco?', 'Conte no canal de mangá do Discord') if pt else convite_dc(L, 'Read this arc already?', 'Share it in our Discord manga channel')}'''
        write(path, page(L, 'manga', path, t_ + (': o arco no mangá de Dragon Ball Super' if L == 'pt' else ': the arc in the Dragon Ball Super manga'), x_[6][i_], body, arcp(x_, O), aside_html(L, r), og_img=thumb('dbs_' + ART_ARCO[x_[0]].rstrip('2'), 'maxresdefault')))
    manga = [a for a in AL if a['cat'] == 'Mangá' or 'mangá' in a['pt']['corpo'].lower()]
    listpage('manga', S[L]['nav']['manga'], 'O mangá de Dragon Ball Super: capítulos, arcos e o que pode virar anime.' if L == 'pt' else 'The Dragon Ball Super manga: chapters, arcs and what could become anime.', [], extra_top=manga_top + '<div id="materias">' + ''.join(f'<section style="margin-top:38px">{sectitle(tt_)}<div class="cards">{"".join(art_card(a, L, r_mg) for a in ll_)}</div></section>' for tt_, ll_ in ((('Guias' if L == 'pt' else 'Guides'), [a for a in manga if a['tipo'] == 'guia']), (('Teorias' if L == 'pt' else 'Theories'), [a for a in manga if a['tipo'] == 'teoria']), (('Análises' if L == 'pt' else 'Analysis'), [a for a in manga if a['tipo'] == 'análise']), (('Notícias' if L == 'pt' else 'News'), [a for a in manga if a['tipo'] == 'notícia'])) if ll_) + '</div>', extra_bottom=shop_strip(L, 'manga', r_of(p['manga'])))
    # Jogos
    PLT_ = [[k_, n_ if isinstance(n_, str) else n_[0 if L == 'pt' else 1]] for k_, n_ in FAS.PLAT]
    def plp(k_, l_): return ('pt/jogos/' if l_ == 'pt' else 'en/games/') + LJ.PAG[k_]['a'][0 if l_ == 'pt' else 1] + '.html'
    def jogos_top():
        pt = L == 'pt'; i_ = 0 if pt else 1; nm = dict(map(tuple, PLT_)); r_ = r_of(p['games'])
        fl = ''.join(f'<a href="{r_}{plp(k_, L)}" style="--c:{x_["cor"]}"><img src="{r_}assets/av/{x_["art"]}.webp" alt="" loading="lazy" width="420" height="380"><b>{e(x_["n"][i_])}</b><small>{(lambda q_: str(q_) + ((" jogos" if pt else " games") if q_ > 1 else (" jogo" if pt else " game")))(sum(1 for g in FAS.JOGOS if k_ in g["p"]))}</small></a>' for k_, x_ in LJ.PAG.items())
        gs = ''.join(f'<article class="jo" data-ps="{" ".join(g["p"])}"><img class="jo-i" loading="lazy" src="{r_}assets/pers/{ART_JOGO[g["k"]][0]}-s.webp" width="640" height="360" alt="" style="object-position:{ART_JOGO[g["k"]][1]}"><h3>{e(g["n"])}</h3><p>{e(g["d"][i_])}</p><ul aria-label="{"Plataformas" if pt else "Platforms"}">' + ''.join(f'<li><a href="{r_}{plp(x_, L)}#{g["k"]}">{e(nm[x_])}</a></li>' for x_ in g['p']) + '</ul>' + (f'<a class="jo-p" href="#parceiro" data-parc="{g["k"]}">{"Procurar parceiro" if pt else "Find a partner"}</a>' if g['mp'] else '') + '</article>' for g in FAS.JOGOS)
        ev = ''.join(f'<li data-ps="{"cel" if "Legends" in x_["t"][0] or "Dokkan" in x_["t"][0] else "switch" if "Switch" in x_["t"][0] else "ps" if "PlayStation" in x_["t"][0] else "ps xbox pc"}"><time>{e(x_["qc"][i_])}</time><div><b>{e(x_["t"][i_])}</b><span>{e(x_["x"][i_])}</span></div></li>' for x_ in EVENTOS if x_['cat'] == 'jogo' and (pt or not x_.get('pt_only')) and x_['d'] >= TODAY.isoformat())
        return f'<nav class="inst atalhos" aria-label="{"Nesta página" if pt else "On this page"}"><a href="#jogos">{"Jogos" if pt else "Games"}</a><a href="#datas">{"Datas" if pt else "Dates"}</a><a href="#parceiro">{"Procuro parceiro" if pt else "Find a partner"}</a><a href="#noticias">{"Notícias" if pt else "News"}</a></nav><section id="jogos">{sectitle("Jogos por plataforma" if pt else "Games by platform")}<div class="plg">{fl}</div><div class="jo-g">{gs}</div><p class="cred-arte">{CRED_ARTE[L]} {"Não são imagens oficiais dos jogos." if pt else "These are not official game images."}</p></section><section id="datas" style="margin-top:38px">{sectitle("Calendário de jogos" if pt else "Game calendar", (("Calendário completo" if pt else "Full calendar"), r_ + p["cal"]))}<ul class="jo-c panel">{ev}</ul></section><section id="noticias" style="margin-top:38px">{sectitle("Notícias de jogos" if pt else "Game news")}</section>'
    games = [a for a in AL if a['cat'] == 'Jogos']
    listpage('games', S[L]['nav']['games'], 'Sparking! ZERO, Xenoverse, Legends, Dokkan e os próximos lançamentos.' if L == 'pt' else 'Sparking! ZERO, Xenoverse, Legends, Dokkan and upcoming releases.', games, extra_top=jogos_top(), extra_bottom=f'<section id="parceiro" style="margin-top:38px">{sectitle("Procuro parceiro" if L == "pt" else "Find a partner")}<div data-a-fas="parceiros" data-plats="{e(json.dumps(PLT_, ensure_ascii=False))}" data-jogos="{e(json.dumps([[g["k"], g["n"], g["p"]] for g in FAS.JOGOS if g["mp"]], ensure_ascii=False))}"></div></section>' + shop_strip(L, 'games', r_of(p['games'])))
    # uma página para cada plataforma, com a loja oficial e o físico
    for k_, x_ in LJ.PAG.items():
        pt = L == 'pt'; i_ = 0 if pt else 1; path = plp(k_, L); r = r_of(path); amz = 'https://www.amazon.com.br/s?k=' if pt else 'https://www.amazon.com/s?k='; its = ''
        for g in sorted((g for g in FAS.JOGOS if k_ in g['p']), key=lambda g: (LJ.LOJA[g['k']][k_][i_] == '', 'breve' in LJ.LOJA[g['k']])):
            q = LJ.LOJA[g['k']]; bt = ''; u = q[k_][i_]; loja = x_['loja'][i_]
            if u: bt += f'<a class="cta" href="{u}" target="_blank" rel="noopener">' + e((('Pôr na lista de desejos: ' if pt else 'Add to wishlist: ') if 'breve' in q else (('Baixar grátis: ' if pt else 'Free download: ') if 'gratis' in q else ('Comprar digital: ' if pt else 'Buy digital: '))) + loja) + '</a>'
            if k_ == 'switch' and 'switch2' in q: bt += f'<a class="cta" href="{q["switch2"][i_]}" target="_blank" rel="noopener">{"Versão Switch 2" if pt else "Switch 2 version"}</a>'
            if k_ == 'cel' and q['apple'][i_]: bt += f'<a class="cta" href="{q["apple"][i_]}" target="_blank" rel="noopener">{"Baixar grátis: App Store" if pt else "Free download: App Store"}</a>'
            if 'fis' in q: bt += ''.join(f'<a class="cta fis aff" href="{amz}{(q["fis"] + " " + (q.get("fisps", s_) if k_ == "ps" else s_)).replace(" ", "+")}" target="_blank" rel="sponsored nofollow noopener">{e(("Físico na Amazon" if pt else "Physical on Amazon") + (" (" + n_ + ")" if len(x_["fis"]) > 1 else ""))}</a>' for n_, s_ in x_['fis'])
            nt = q.get('nota', {}).get(k_, ('', ''))[i_]
            an = (('Chega em ' if pt else 'Out in ') if 'breve' in q else ('Lançado em ' if pt else 'Released in ')) + g['ano'] + (('. <b>Grátis</b>' if pt else '. <b>Free to play</b>') if 'gratis' in q else '')
            its += f'<li id="{g["k"]}"><div class="im"><img loading="lazy" src="{r}assets/pers/{ART_JOGO[g["k"]][0]}-s.webp" alt="" style="object-position:{ART_JOGO[g["k"]][1]}"></div><div class="pl-c"><h2>{e(g["n"])}</h2><p class="an">{an}</p><p>{e(g["d"][i_])}</p>' + (f'<p class="pl-x">{e(nt)}</p>' if nt else '') + (f'<div class="pl-b">{bt}</div>' if bt else '') + (f'<a class="jo-p" href="{r}{p["games"]}#parceiro">{"Procurar parceiro para jogar" if pt else "Find someone to play with"}</a>' if g['mp'] else '') + '</div></li>'
        nav = ''.join(f'<a href="{r}{plp(z_, L)}"{" aria-current=page" if z_ == k_ else ""}>{e(y_["n"][i_])}</a>' for z_, y_ in LJ.PAG.items()) + f'<a href="{r}{p["games"]}">{"Todos os jogos" if pt else "All games"}</a>'
        ac = ''.join(f'<a class="aff" href="{amz}{(a_[1] if pt else a_[2]).replace(" ", "+")}" target="_blank" rel="sponsored nofollow noopener"><b>{e(a_[0][i_])}</b><em>{"Ver ofertas" if pt else "See deals"}</em></a>' for a_ in x_['ac'])
        pe = lambda t_: 'cel' if 'Legends' in t_ or 'Dokkan' in t_ else 'switch' if 'Switch' in t_ else 'ps' if 'PlayStation' in t_ else 'ps xbox pc'
        ev = ''.join(f'<li><time>{e(z_["qc"][i_])}</time><div><b>{e(z_["t"][i_])}</b><span>{e(z_["x"][i_])}</span></div></li>' for z_ in EVENTOS if z_['cat'] == 'jogo' and (pt or not z_.get('pt_only')) and z_['d'] >= TODAY.isoformat() and k_ in pe(z_['t'][0]).split())
        body = f'<div style="--c:{x_["cor"]}"><section class="pl-h"><div><h1>{e(("Dragon Ball no " if pt else "Dragon Ball on ") + (x_["n"][i_].lower() if k_ == "cel" else x_["n"][i_]))}</h1><p>{e(x_["d"][i_])}</p></div><img src="{r}assets/av/{x_["art"]}.webp" alt="" width="420" height="380"></section><nav class="pl-n" aria-label="{"Plataformas" if pt else "Platforms"}">{nav}</nav><ol class="pl-l" data-pl="{k_}">{its}</ol>' + (f'<section class="pl-d"><h2>{"O que vem por aí" if pt else "Coming up"}</h2><ul>{ev}</ul></section>' if ev else '') + f'<section class="pl-a"><h2>{"Para jogar melhor" if pt else "Play better"}</h2><div>{ac}</div></section><p class="pl-r">' + e((('Os botões digitais abrem a loja oficial, e nela aparecem o preço e as promoções do dia. Os botões da Amazon e de outras lojas parceiras são de afiliado: o portal pode ganhar uma comissão, sem custo extra para você. Links conferidos em ') if pt else 'Digital buttons open the official store, where you see the current price and deals. Amazon and other partner store buttons are affiliate links: the site may earn a commission at no extra cost to you. Links checked on ') + LJ.CONFERIDO[i_]) + f'. {CRED_ARTE[L]} {"Não são imagens oficiais dos jogos." if pt else "These are not official game images."}</p></div>'
        write(path, page(L, 'games', path, ('Jogos de Dragon Ball para ' if pt else 'Dragon Ball games for ') + (x_['n'][i_].lower() if k_ == 'cel' else x_['n'][i_]), x_['d'][i_], body, plp(k_, 'en' if pt else 'pt'), None))
    # Teorias
    theo = [a for a in AL if a['tipo'] == 'teoria']
    listpage('theories', S[L]['nav']['theories'], 'As teorias do canal, sempre marcadas como teoria, para os fãs debaterem.' if L == 'pt' else 'The channel’s theories, always labeled as theories, for fans to debate.', theo,
             extra_top=f'<p class="notice">{e(s["theory"])}</p>',
             extra_bottom=f'<section style="margin-top:38px">{sectitle("O que os fãs acham" if L == "pt" else "What fans think")}<div data-a-fas="termolista" data-itens="{e(json.dumps([[a["slug"], a[L]["titulo"], p["art"].format(a["slug"])] for a in theo], ensure_ascii=False))}"></div></section>'
             + f'<section id="historia" style="margin-top:38px" class="hsec">{sectitle("Continue a história" if L == "pt" else "Continue the story")}<div class="panel hst"><p class="hst-a"></p><p>{"Toda segunda tem um começo novo. Escreva a próxima parte nos comentários, e a galera vota na melhor continuação." if L == "pt" else "A new opening line every Monday. Write what happens next in the comments, and everyone votes on the best continuation."}</p></div><section class="cbox" data-community="comunidade/historia" data-ph="{"E então..." if L == "pt" else "And then..."}" hidden><h2>{"As continuações" if L == "pt" else "What happens next"}</h2></section></section><script>(function(){{var H={json.dumps([h_[0 if L == "pt" else 1] for h_ in FAS.HISTORIA], ensure_ascii=False)},n=Math.floor((Date.now()-108e5-3456e5)/6048e5),s=document.getElementById("historia");s.querySelector(".hst-a").textContent=H[n%H.length];s.querySelector("[data-community]").dataset.community="comunidade/historia-{L}-"+n}})()</script>')
    # Guias
    r = r_of(p['guides'])
    gl = [a for a in AL if a['tipo'] == 'guia']
    tiles = [(p['beerus'], 'Guia de episódios de DBS: Beerus' if L == 'pt' else 'DBS: Beerus episode guide', 'Datas, contagem e onde assistir.' if L == 'pt' else 'Dates, countdown and where to watch.', 'RA3k_YNeXjQ'),
             (p['sagas'], 'Todas as sagas' if L == 'pt' else 'Every saga', 'Da busca pelas esferas até Black Freeza.' if L == 'pt' else 'From the first Dragon Ball hunt to Black Frieza.', 'hIEsEgJBY3Y'),
             (p['chars'], 'Fichas dos personagens' if L == 'pt' else 'Character profiles', 'Goku, Vegeta, Beerus, Whis, Zeno e mais.' if L == 'pt' else 'Goku, Vegeta, Beerus, Whis, Zeno and more.', 'KNP1akZoEBQ'),
             (p['wikient'].format(WIKI[0][L + '_slug']), WIKI[0][L]['titulo'], WIKI[0][L]['dek'], 'wWDojX2YKTs'),
             (p['wikient'].format(WIKI[5][L + '_slug']), WIKI[5][L]['titulo'], WIKI[5][L]['dek'], 'Xc9MdwObwDY'),
             (p['wiki'], S[L]['nav']['wiki'], S[L]['wiki_intro'], 'xFymEKnKtPE'),
             (p['cal'], ('Calendário de lançamentos' if L == 'pt' else 'Release calendar'), ('Episódios, jogos e mangás que vêm por aí' if L == 'pt' else 'Episodes, games and manga coming up'), 'rbeGMeGhWEA')]
    tl = '<div class="cards">' + ''.join(f'<article class="post"><div class="thumb"><img loading="lazy" src="{thumb(v)}" alt=""></div><div class="copy"><div class="tagrow"><span class="tag t-guia">{e(s["tipo"]["guia"])}</span></div><h3><a href="{r}{u}">{e(t)}</a></h3><small><span>{e(d)}</span></small></div></article>' for u, t, d, v in tiles) + '</div>'
    listpage('guides', S[L]['nav']['guides'], 'Por onde começar, ordem para assistir e referências rápidas.' if L == 'pt' else 'Where to start, watch order and quick references.', gl,
             extra_bottom=f'<section style="margin-top:38px">{sectitle("Mais guias" if L == "pt" else "More guides")}{tl}</section>')
    # Sagas
    path = p['sagas']; r = r_of(path)
    tlh = ''
    for serie, items in SAGAS:
        tlh += f'<section class="sagagroup">{sectitle(serie)}<ol class="sagas">' + ''.join(f'<li id="s-{FAS.slug(en)}" data-saga="{FAS.slug(en)}" data-nome="{e(pt if L == "pt" else en)}"><b>{e(pt if L == "pt" else en)}</b><p>{e(dpt if L == "pt" else den)}</p><div class="sg-a"></div></li>' for pt, en, dpt, den in items) + '</ol></section>'
    intro = 'Todas as fases de Dragon Ball, na ordem da história.' if L == 'pt' else 'Every Dragon Ball arc, in story order.'
    body = f'<div class="pagehead">{sectitle(S[L]["nav"]["sagas"])}<p>{e(intro)}</p></div><div data-a-fas="sagas"></div>{tlh}<p style="margin-top:26px"><a class="cta" href="{r}{p["art"].format("guia-ordem-para-assistir-dragon-ball")}">{"Ordem para assistir" if L == "pt" else "Watch order"}{ARROW}</a></p>'
    write(path, page(L, 'sagas', path, S[L]['nav']['sagas'], intro, body, po['sagas'], aside_html(L, r)))
    # Colecionáveis
    path = p['shop']; r = r_of(path)
    base = 'https://www.amazon.com.br/s?k=' if L == 'pt' else 'https://www.amazon.com/s?k='
    SHOPCAT = ['fig', 'fig', 'ler', 'jogo', 'roupa', 'jogo', 'casa', 'casa']
    tiles = ''.join(f'<a class="shoptile aff com3d" data-cat="{SHOPCAT[i_]}" href="{base}{q.replace(" ", "+")}" target="_blank" rel="sponsored nofollow noopener">{loja3d(q, r)}<b>{e(tp if L == "pt" else te)}</b><small>{e(dp if L == "pt" else de)}</small><em>{"Ver ofertas" if L == "pt" else "See deals"}</em></a>' for i_, (tp, te, dp, de, q) in enumerate(SHOP))
    intro = 'Figuras, mangás, jogos e presentes de Dragon Ball para a sua coleção.' if L == 'pt' else 'Dragon Ball figures, manga, games and gifts for your collection.'
    disc = 'Links de afiliado: o PRO Dragon Hub pode ganhar uma comissão quando você compra, sem custo extra para você.' if L == 'pt' else 'Affiliate links: PRO Dragon Hub may earn a commission when you buy, at no extra cost to you.'
    pt = L == 'pt'
    scat = [('', 'Tudo', 'All'), ('fig', 'Figuras', 'Figures'), ('ler', 'Mangás', 'Manga'), ('jogo', 'Jogos e cards', 'Games and cards'), ('roupa', 'Roupas', 'Apparel'), ('casa', 'Decoração e presentes', 'Decor and gifts')]
    schips = ''.join(f'<button type="button" class="fchip" data-f="{k_}" aria-pressed="{"true" if not k_ else "false"}">{e(a_ if pt else b_)}</button>' for k_, a_, b_ in scat)
    allc = [(k, n) for k, n, *_ in CHARS] + [(x[0], x[1]) for x in EXTRA]
    copts = ''.join(f'<option value="{e(n)}">{e(n)}</option>' for k, n in sorted(allc, key=lambda x: x[1]))
    kinds = [('figura', 'Figura', 'figure'), ('camiseta', 'Camiseta', 't-shirt'), ('funko', 'Boneco colecionável', 'collectible vinyl figure'), ('caneca', 'Caneca', 'mug'), ('chaveiro', 'Chaveiro', 'keychain'), ('poster', 'Pôster', 'poster')]
    kbtns = ''.join(f'<a class="cpick" data-kind="{e(kp if pt else ke)}" target="_blank" rel="sponsored nofollow noopener" href="#">{e(a_ if pt else ke.capitalize())}</a>' for k_, a_, ke in kinds for kp in [k_])
    guide = ([("Confira se é original", "Figuras oficiais vêm com selo do fabricante e caixa com o logo de licença. Preço muito abaixo do normal costuma ser réplica."), ("Escolha pelo tipo", "Figuras articuladas mexem braços e pernas e vêm com mãos e efeitos extras. Estátuas e figuras de prêmio ficam paradas, mas costumam ser mais baratas."), ("Veja a altura", "A maioria das figuras de prateleira tem entre 12 e 25 cm. Meça o espaço da estante antes de comprar."), ("Compre de vendedor confiável", "Prefira lojas oficiais ou vendidas e entregues pela própria loja. Leia as avaliações e veja as fotos dos compradores.")] if pt else
             [("Check it is genuine", "Official figures come with the maker's seal and a box with the license logo. A price far below normal usually means a knock-off."), ("Pick the type", "Poseable figures move their arms and legs and come with extra hands and effects. Statues and prize figures stay still but are usually cheaper."), ("Check the height", "Most shelf figures are between 12 and 25 cm tall. Measure your shelf before buying."), ("Buy from a trusted seller", "Prefer official stores or items sold and shipped by the store itself. Read reviews and look at buyers' photos.")])
    gh = ''.join(f'<li><b>{e(a_)}</b><p>{e(b_)}</p></li>' for a_, b_ in guide)
    body = f'<div class="pagehead">{sectitle(S[L]["nav"]["shop"])}<p>{e(intro)}</p></div><p class="notice fan">{e(disc)}</p>' + \
      f'<section class="cfind" data-cfind="{e(base)}"><h2>{"Ache produtos do seu personagem" if pt else "Find gear for your character"}</h2><div class="cfrow"><label><span>{"Personagem" if pt else "Character"}</span><select data-cfchar>{copts}</select></label><div class="cpicks" role="group" aria-label="{"Tipo de produto" if pt else "Product type"}">{kbtns}</div></div><p class="count">{"Abre a busca da Amazon em outra aba." if pt else "Opens an Amazon search in another tab."}</p></section>' + \
      f'<section id="colecao" style="margin-top:34px">{sectitle("Minha coleção" if pt else "My collection")}<div data-a-fas="colecao" data-tipos="{e(json.dumps([["figura", "Figura" if pt else "Figure"], ["estatua", "Estátua" if pt else "Statue"], ["funko", "Funko"], ["manga", "Mangá" if pt else "Manga"], ["camiseta", "Camiseta" if pt else "T-shirt"], ["caneca", "Caneca" if pt else "Mug"], ["card", "Card" if pt else "Trading card"], ["poster", "Pôster" if pt else "Poster"]], ensure_ascii=False))}"></div></section>' + \
      f'<section id="picks" hidden>{sectitle("Escolhas da redação" if pt else "Editor picks")}<div class="cards four" id="pickGrid"></div></section>' + \
      f'<section style="margin-top:30px" data-filterbox>{sectitle("Categorias" if pt else "Categories")}<div class="fchips" role="group" aria-label="{"Filtrar" if pt else "Filter"}">{schips}</div><div class="shopgrid" data-items>{tiles}</div></section>' + \
      f'<section style="margin-top:34px">{sectitle("Guia rápido de compra" if pt else "Quick buying guide")}<ol class="bguide">{gh}</ol></section>'
    write(path, page(L, 'shop', path, S[L]['nav']['shop'], intro, body, po['shop'], aside_html(L, r), scripts=f'<script src="{r}assets/loja.js"></script>'))

    # enciclopédia
    def wiki_tile(w, r):
        return f'<a class="wikitile arte" href="{r}{p["wikient"].format(w[L + "_slug"])}">{arte(w["key"])}<b>{e(w[L]["titulo"])}</b><small>{e(w[L]["dek"])}</small></a>'
    path = p['wiki']; r = r_of(path)
    pt = L == 'pt'
    facts = []
    for w in WIKI:
        for sec in w['secoes']:
            par = (sec[2] if pt else sec[3]).split('\n\n')[0].strip()
            first = re.split(r'(?<=[.!?])\s', par)[0]
            if 50 <= len(first) <= 230: facts.append(dict(t=first, w=w[L]['titulo'], u=p['wikient'].format(w[L + '_slug'])))
    def wiki_tile2(w):
        n_sec = len(w['secoes']); mins = max(2, round(sum(len((x[2] if pt else x[3]).split()) for x in w['secoes']) / 200))
        return f'<a class="wikitile arte" data-cat="wiki" href="{r}{p["wikient"].format(w[L + "_slug"])}">{arte(w["key"])}{ball_svg(w["stars"])}<b>{e(w[L]["titulo"])}</b><small>{e(w[L]["dek"])}</small><span class="wmeta">{n_sec} {"seções" if pt else "sections"} · {mins} min</span></a>'
    ser_tl = ''.join(f'<li><a href="{r}{p["serie"].format(x["slug"])}"><b>{e(x["nome"])}</b><span>{e(dict(x[L]["fatos"]).get("Exibição" if pt else "Aired", ""))}</span><small>{e(dict(x[L]["fatos"]).get("Episódios" if pt else "Episodes", ""))} {"episódios" if pt else "episodes"}</small></a></li>' for x in SERIES)
    cat_links = ''.join(f'<a class="fchip" href="{r}{p["chars"]}#{c}">{e(cp if pt else ce)}</a>' for c, cp, ce, ks in CATEGORIAS)
    body = f'''<div class="pagehead">{sectitle(s["nav"]["wiki"])}<p>{e(s["wiki_intro"])}</p></div>
<div class="wikitools" data-filterbox><label class="wsearch"><span class="vh">{"Buscar na enciclopédia" if pt else "Search the encyclopedia"}</span><input type="search" data-search placeholder="{"Buscar: Ultra Instinto, esferas, Zeno..." if pt else "Search: Ultra Instinct, Dragon Balls, Zeno..."}"></label>
<div class="wikigrid explore3 wk" data-items>{"".join(wiki_tile2(w) for w in WIKI)}</div><p class="count" data-empty hidden>{"Nada encontrado. Tente outra palavra." if pt else "Nothing found. Try another word."}</p></div>
<section class="dyk" data-facts="{e(json.dumps(facts, ensure_ascii=False, separators=(',', ':')))}" aria-live="polite"><h2>{"Você sabia?" if pt else "Did you know?"}</h2><p data-fact-t></p><p class="count"><a data-fact-u href="#"></a></p><button type="button" class="cta ghost" data-fact-next>{"Outra curiosidade" if pt else "Another fact"}</button></section>
<section id="album" style="margin-top:34px">{sectitle("Álbum de cartas" if pt else "Card album")}<div data-a-fas="album" data-grupos="{e(json.dumps([[cp if pt else ce, ks] for c, cp, ce, ks in CATEGORIAS], ensure_ascii=False))}"></div></section>
<section style="margin-top:34px">{sectitle("Linha do tempo das séries" if pt else "Series timeline")}<ol class="stl">{ser_tl}</ol></section>
<section style="margin-top:34px">{sectitle("Personagens por grupo" if pt else "Characters by group")}<div class="fchips">{cat_links}</div></section>'''
    write(path, page(L, 'wiki', path, s['nav']['wiki'], s['wiki_intro'], body, po['wiki'], aside_html(L, r)))
    for w in WIKI:
        path = p['wikient'].format(w[L + '_slug']); r = r_of(path)
        rx = re.compile(w['kw'], re.I)
        rv = [v for v in vids if rx.search(v['t']) and v['k'] == 'analise_ou_noticia'] + [v for v in vids if rx.search(v['t']) and v['k'] != 'analise_ou_noticia']
        rs = [v for v in SHORTS[L] if rx.search(v['t'])]
        toc = ''.join(f'<li><a href="#s{k + 1}">{e(sec[0] if L == "pt" else sec[1])}</a></li>' for k, sec in enumerate(w['secoes']))
        secs = ''
        for k, sec in enumerate(w['secoes']):
            paras = ''.join(f'<p>{e(x.strip())}</p>' for x in (sec[2] if L == 'pt' else sec[3]).split('\n\n'))
            secs += f'<h2 id="s{k + 1}">{e(sec[0] if L == "pt" else sec[1])}</h2>{paras}'
            if k == 1: secs += ad(L, 'wide')
        photo = ''
        if w['foto']:
            photo = f'<img class="whphoto" src="{thumb(w["foto"][0], "maxresdefault")}" data-hq="{thumb(w["foto"][0], "sddefault")}" data-hq2="{thumb(w["foto"][0], "mqdefault")}" alt="" style="object-position:{w["foto"][1]}">'
        chips = ''.join(f'<a class="charchip" href="{r}{p["char"].format(c)}"><img loading="lazy" src="{thumb(vid, "mqdefault")}" alt="" style="object-position:{POS.get(c, "50% 50%")}"><span>{e(n)}</span></a>' for c, n, vid, *_ in CHARS if c in w['chars'])
        vsec = f'<section style="margin-top:38px">{sectitle(s["wiki_videos"])}<div class="cards four">{"".join(vid_card(v, L) for v in rv[:12])}</div></section>' if len(rv) >= 2 else ''
        ssec = f'<section style="margin-top:38px">{sectitle(s["shorts"])}<p class="notice fan">{e(s["shorts_note"])}</p><div class="shorts">{"".join(short_card(v, L) for v in rs[:6])}</div></section>' if len(rs) >= 3 else ''
        others = [x for x in WIKI if x is not w]
        body = f"""<article class="wiki">
<p class="crumbs"><a href="{r}{p['home']}">{e(s['home'])}</a> / <a href="{r}{p['wiki']}">{e(s['nav']['wiki'])}</a></p>
<header class="wikihero{' hasphoto' if photo else ''}">{photo}<span class="aura" aria-hidden="true"></span>{ball_svg(w['stars'], 'whball')}<div><h1>{e(w[L]['titulo'])}</h1><p class="dek">{e(w[L]['dek'])}</p></div></header>
<nav class="toc" aria-label="{'Neste verbete' if L == 'pt' else 'On this page'}"><b>{'Neste verbete' if L == 'pt' else 'On this page'}</b><ol>{toc}</ol></nav>
<div class="prose wikibody">{secs}</div>
{f'<div class="charchips"><b>{e(s["chars"])}</b>{chips}</div>' if chips else ''}
<div class="share"><a href="https://wa.me/?text={e(w[L]['titulo'])}" target="_blank" rel="noopener">WhatsApp</a><a href="https://twitter.com/intent/tweet?text={e(w[L]['titulo'])}" target="_blank" rel="noopener">X</a><button type="button" data-copy>{e(s['copy'])}</button></div>
<section class="comments" data-comments>{sectitle(s['comments'], ballz=False)}</section>
<section class="cbox" data-community="{e(path[:-5])}" hidden>{sectitle(('Comunidade' if L == 'pt' else 'Community'), ballz=False)}</section>
</article>
{ad(L, 'wide')}{vsec}{ssec}
<section style="margin-top:38px">{sectitle(s['wiki_more'])}<div class="wikigrid small">{''.join(wiki_tile(x, r) for x in others)}</div></section>"""
        ld = {"@context": "https://schema.org", "@type": "Article", "headline": w[L]['titulo'], "description": w[L]['dek'], "inLanguage": 'pt-BR' if L == 'pt' else 'en',
              "publisher": {"@type": "Organization", "name": "PRO Dragon Hub"}}
        write(path, page(L, 'wiki', path, w[L]['titulo'], w[L]['dek'], body, po['wikient'].format(w[O + '_slug']), aside_html(L, r),
                         extra_head=f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>', og_img=thumb(w['foto'][0], 'maxresdefault') if w['foto'] else None))

    # busca
    path = p['search']; r = r_of(path)
    idx = [dict(y='a', n=a[L]['titulo'], d=a[L]['resumo'], u=r + p['art'].format(a['slug']), i=imgid(a, L), g=s['tipo'][a['tipo']]) for a in AL]
    idx += [dict(y='w', n=w[L]['titulo'], d=w[L]['dek'], u=r + p['wikient'].format(w[L + '_slug']), b=w['stars'],
                 x=' '.join((sec[0] + ' ' + sec[2]) if L == 'pt' else (sec[1] + ' ' + sec[3]) for sec in w['secoes'])) for w in WIKI]
    idx += [dict(y='w', n=x['nome'], d=x[L]['dek'], u=r + p['serie'].format(x['slug']), b=k + 1, x=x[L]['texto']) for k, x in enumerate(SERIES)]
    idx += [dict(y='c', n=n, d=(dp if L == 'pt' else de), u=r + p['char'].format(k), i=vid) for k, n, vid, dp, de, _ in CHARS]
    idx += [dict(y='c', n=n, d=(dp if L == 'pt' else de), u=r + p['char'].format(k), **({'i': EXTRA_FOTO[k][0]} if EXTRA_FOTO.get(k, [''])[0].startswith('dbs_') else {}), x=' '.join(sec[2] if L == 'pt' else sec[3] for sec in secs)) for k, n, dp, de, facts, rx, col, secs in EXTRA]
    idx += [dict(y='s', n=('Calendário de lançamentos' if L == 'pt' else 'Release calendar'), d=('Próximas datas de Dragon Ball' if L == 'pt' else 'Upcoming Dragon Ball dates'), u=r + p['cal'])]
    idx += [dict(y='s', n=s['nav'][k], d='', u=r + p[k]) for k in ('news', 'anime', 'manga', 'games', 'shop', 'theories', 'guides', 'chars', 'sagas', 'wiki', 'videos', 'beerus') if k in s['nav']]
    idx += [dict(y='s', n='Dragon Ball Super: Beerus', d=s['epguide'], u=r + p['beerus'])]
    idx += [dict(y='s', n=('Quiz: qual guerreiro você seria?' if L == 'pt' else 'Quiz: which fighter are you?'), d='Quiz', u=r + p['quizp']), dict(y='s', n=('Teste: quanto você sabe de Dragon Ball?' if L == 'pt' else 'Dragon Ball trivia quiz'), d='Quiz', u=r + p['quizt']), dict(y='s', n=('Mural do canal' if L == 'pt' else 'Channel community'), d='', u=r + p['posts']), dict(y='s', n='Tier list', d=('Monte e compartilhe' if L == 'pt' else 'Make and share'), u=r + p['tier'])]
    idx += [dict(y='s', n=s['videos'], d=('Vídeos e Shorts do canal' if L == 'pt' else 'Channel videos and Shorts'), u=r + p['videos'])]
    pt = L == 'pt'
    idx += [dict(y='s', n=('Mangá: ' if pt else 'Manga: ') + x_[2][0 if pt else 1], d=x_[6][0 if pt else 1], u=r + arcp(x_, L)) for x_ in FAS.ARCOS]
    idx += [dict(y='s', n=('Sala do episódio %d de Beerus' if pt else 'Beerus episode %d room') % n_, d=('Nota, conversa e melhor momento do episódio' if pt else 'Score, chat and best moment of the episode'), u=r + ('pt/episodios' if pt else 'en/episodes') + '/beerus-ep-%d.html' % n_) for n_, dt_ in EPS if dt_]
    RECS = [('Comunidade', 'Community', 'Posts, enquetes, teorias e bolão do episódio', 'Posts, polls, theories and episode predictions', p['community'], 'fórum postar conversa', 'forum post chat'),
            ('Discord', 'Discord', 'Converse e jogue junto com a comunidade', 'Chat and play with the community', p['community'] + '#discord', 'servidor voz bate-papo', 'server voice chat'),
            ('Arena', 'Arena', 'Lição do dia, cápsula, batalha, esferas e torneio', 'Daily lesson, capsule, battle, balls and tournament', p['arena'], 'pontos ofensiva equipe', 'points streak team'),
            ('Duelo', 'Duel', 'Lute contra bots, outra pessoa ou em equipe', 'Fight bots, another person or as a team', p['arena'] + '#duelo', 'luta bot energia', 'fight bot energy'),
            ('Quiz contra o relógio', 'Quiz against the clock', 'Quantas perguntas você acerta em um minuto?', 'How many can you get right in a minute?', p['quiz'] + '#relogio', '60 segundos desafio amigo', '60 seconds challenge friend'),
            ('Trilha do Guerreiro', 'Fighter Path', 'Fases do quiz com 10 perguntas cada', 'Quiz stages with 10 questions each', p['trail'], 'lição fase', 'lesson stage'),
            ('Comparar personagens', 'Compare characters', 'Coloque dois personagens lado a lado', 'Put two characters side by side', p['chars'] + '#comparar', 'comparador versus', 'comparison versus'),
            ('Álbum de cartas', 'Card album', 'Junte uma carta de cada personagem', 'Collect one card of each character', p['wiki'] + '#album', 'figurinhas', 'stickers'),
            ('Minha coleção', 'My collection', 'Marque o que você tem e o que quer ter', 'Track what you own and what you want', p['shop'] + '#colecao', 'estante lista de desejos', 'shelf wishlist'),
            ('Procuro parceiro', 'Find a partner', 'Ache alguém para jogar com você', 'Find someone to play with', p['games'] + '#parceiro', 'jogar junto online', 'play together online'),
            ('Mangá contra anime', 'Manga versus anime', 'Vote na melhor versão de cada arco', 'Vote for the best version of each arc', p['manga'] + '#mxa', 'diferenças', 'differences'),
            ('Continue a história', 'Continue the story', 'Escreva o próximo trecho com outros fãs', 'Write the next part with other fans', p['theories'] + '#historia', 'fanfic', 'fanfic'),
            ('Ranking dos usuários', 'User ranking', 'Os guerreiros com mais pontos', 'The fighters with the most points', p['ranking'], 'top pódio amigos', 'top podium friends'),
            ('Monte seu avatar', 'Build your avatar', 'Crie o seu guerreiro', 'Create your fighter', p['avatar'], 'roupa cabelo boneco', 'outfit hair'),
            ('Sobre', 'About', 'Quem faz o portal', 'Who runs the site', p['about'], 'rafa izael equipe', 'rafa izael team'),
            ('Contato', 'Contact', 'Fale com a gente', 'Talk to us', p['contact'], 'mensagem', 'message'),
            ('Parcerias', 'Partnerships', 'Para marcas e criadores', 'For brands and creators', p['ads'], 'anuncie mídia kit', 'advertise media kit')]
    PG_ = lambda x: x if x.startswith(('pt/', 'en/')) else x
    RECS += [('Adicionar amigos', 'Add friends', 'Procure pessoas pelo nome', 'Search people by name', p['profile'] + '#amigos', 'amizade amigo pessoa usuário convidar', 'friendship friend person user invite'),
            ('Meu perfil', 'My profile', 'Avatar, medalhas e configurações', 'Avatar, medals and settings', p['profile'], 'conta minha conta configurações apelido', 'account settings nickname'),
            ('Conquistas e passe', 'Achievements and pass', 'Medalhas em níveis e prêmios', 'Tiered medals and rewards', p['profile'] + '#passe', 'medalha prêmio emblema nível', 'medal reward badge level'),
            ('Missões', 'Missions', 'O que fazer hoje para ganhar pontos', 'What to do today to earn points', p['profile'] + '#mis', 'pontos tarefas', 'points tasks'),
            ('Luta ao vivo', 'Live fight', 'Você contra outra pessoa, ao mesmo tempo', 'You against another person, in real time', p['arena'] + '#duelo', 'online multiplayer pvp batalha', 'online multiplayer pvp battle'),
            ('Equipes', 'Teams', 'Escolha a sua e some pontos', 'Pick yours and add points', p['arena'] + '#equipes', 'saiyajins namek deuses androides', 'saiyans namek gods androids'),
            ('Guia do site', 'Site guide', 'Cada área explicada, passo a passo', 'Every area explained, step by step', p['start'], 'ajuda tutorial como funciona começar', 'help tutorial how it works start'),
            ('Entrar ou criar conta', 'Sign in or create an account', 'Google, Discord ou e-mail', 'Google, Discord or email', p['login'], 'login senha cadastro registrar', 'login password register sign up'),
            ('Política editorial', 'Editorial policy', 'Como as matérias são feitas', 'How stories are made', p['editorial'], 'fontes correção', 'sources corrections'),
            ('Privacidade', 'Privacy', 'Dados, cookies e como apagar a conta', 'Data, cookies and how to delete your account', p['privacy'], 'cookies lgpd apagar conta', 'cookies gdpr delete account'),
            ('Termos de uso', 'Terms of use', 'As regras do portal', 'The rules of the site', p['terms'], 'regras', 'rules')]
    for a_, b_ in PLATS_BUSCA(L): RECS.append((b_, b_, 'Jogos de Dragon Ball para esta plataforma', 'Dragon Ball games for this platform', a_, 'jogos comprar', 'games buy'))
    idx += [dict(y='s', n=x_[0 if pt else 1], d=x_[2 if pt else 3], u=r + x_[4], x=x_[5 if pt else 6]) for x_ in RECS]
    idx += [dict(y='v', **v) for v in vids + SHORTS[L]]
    write(f'assets/busca-{L}.js', 'window.SEARCH=' + json.dumps(idx, ensure_ascii=False, separators=(',', ':')) + ';')
    lab = dict(a=('Matérias' if L == 'pt' else 'Stories'), w=s['nav']['wiki'], c=s['chars'], s=('Seções' if L == 'pt' else 'Sections'), v=s['videos'])
    body = f"""<div class="pagehead">{sectitle(s['searchtitle'])}</div>
<form class="searchbox" role="search"><label class="vh" for="q">{e(s['searchbtn'])}</label><input id="q" type="search" autocomplete="off" placeholder="{e(s['searchph'])}"></form>
<div class="fchips busca-f" id="searchFil" hidden></div><p class="count" id="searchCount"></p><div id="searchResults" data-labels="{e(json.dumps(lab, ensure_ascii=False))}"></div>"""
    write(path, page(L, '', path, s['searchtitle'], s['site_desc'], body, po['search'], None, scripts=f'<script src="{r}assets/busca-{L}.js"></script>', extra_head='<meta name="robots" content="noindex">'))

    # mural do canal
    if POSTS[L]:
        path = p['posts']; r = r_of(path)
        intro = ('Memes, artes e recados que o Rafa PRO publicou no mural do canal no YouTube.' if L == 'pt' else 'Memes, art and messages PRO English shared on the channel\'s YouTube community tab.')
        body = f'<div class="pagehead">{sectitle("Mural do canal" if L == "pt" else "Channel community")}<p>{e(intro)}</p></div><div class="posts big">{"".join(post_card(x, L) for x in POSTS[L])}</div>{ad(L, "wide")}'
        write(path, page(L, '', path, ('Mural do canal' if L == 'pt' else 'Channel community'), intro, body, po['posts'], aside_html(L, r)))

    # comunidade: perfil e ranking (o conteúdo vem do Supabase, montado por assets/comunidade.js)
    pt = L == 'pt'
    path = p['profile']; r = r_of(path)
    body = f"""<h1 class="vh">{"Perfil" if pt else "Profile"}</h1>
<div id="perfil" class="cmroot" data-fases="{TRILHA(L, AL)}"><p class="count">{"Carregando o perfil..." if pt else "Loading profile..."}</p></div>
<noscript><p>{"Ative o JavaScript para ver os perfis da comunidade." if pt else "Turn on JavaScript to see community profiles."}</p></noscript>"""
    write(path, page(L, '', path, ("Perfil do usuário" if pt else "User profile"), ("Seu perfil na comunidade do PRO Dragon Hub." if pt else "Your profile in the PRO Dragon Hub community."), body, po['profile'], None, extra_head='<meta name="robots" content="noindex">'))
    # painel do administrador: a página não traz nada sigiloso, só a casca. Tudo vem do banco, que confere a permissão
    path = p['painel']; r = r_of(path)
    datas = [dict(d=x['d'], q=x['quando'], t=x['t'], c=CATS[x['cat']][0 if pt else 1], w=x['x'] if x.get('ep') else '') for x in upcoming(L)]
    fila = [v for v in cat if v['canal'] == ('Rafa PRO' if pt else 'PRO English') and not v['materia_pronta'] and v.get('formato') == 'video' and v['youtube_id'] in {x_['id'] for x_ in VIDEOS[L]}]
    trava = not json.load(open(os.path.join(ROOT, 'data', 'publicacao.json'), encoding='utf-8')).get('novos_videos')
    auto = ([('s', 'Episódios e calendário', 'As datas passadas saem e a contagem do próximo episódio troca sozinha.'), ('s', 'Lição, batalha, pergunta e guerreiro da semana', 'Mudam todo dia ou toda semana, sem ninguém mexer.'),
             ('t' if trava else 's', 'Vídeos novos do canal', 'Estão segurados até o site ter domínio próprio. Depois entram sozinhos a cada 3 horas.' if trava else 'Entram sozinhos a cada 3 horas.'), ('v', 'Bolão do episódio', 'Crie a rodada antes do episódio e lance o resultado depois, na Comunidade.'),
             ('v', 'Matérias, notícias e datas novas', 'Precisam ser escritas e publicadas. Marque aqui na agenda o que você quer que saia.'), ('v', 'Código de assinante', 'Troque todo mês na aba Assinantes e poste no canal, só para membros.')] if pt else
            [('s', 'Episodes and calendar', 'Past dates drop off and the next episode countdown changes by itself.'), ('s', 'Lesson, battle, question and fighter of the week', 'They change every day or week on their own.'),
             ('t' if trava else 's', 'New channel videos', 'On hold until the site has its own domain. After that they come in every 3 hours.' if trava else 'They come in every 3 hours.'), ('v', 'Episode predictions', 'Create the round before the episode and set the result after, in the Community.'),
             ('v', 'Stories, news and new dates', 'They have to be written and published. Use this schedule to plan them.'), ('v', 'Member code', 'Change it every month in the Members tab and post it on the channel for members only.')])
    dados = json.dumps(dict(datas=datas, fila=[[v['youtube_id'], v['titulo_no_youtube']] for v in fila[:10]], fila_n=len(fila), auto=auto), ensure_ascii=False)
    body = f"""<h1 class="vh">{"Painel do administrador" if pt else "Admin panel"}</h1><div id="painel" data-p="{e(dados)}"><p class="count">{"Carregando o painel..." if pt else "Loading the panel..."}</p></div><noscript><p>{"Ative o JavaScript para usar o painel." if pt else "Turn on JavaScript to use the panel."}</p></noscript>"""
    write(path, page(L, '', path, ("Painel do administrador" if pt else "Admin panel"), ("Área da equipe do PRO Dragon Hub." if pt else "PRO Dragon Hub team area."), body, po['painel'], None, extra_head=f'<meta name="robots" content="noindex"><link rel="stylesheet" href="{r}assets/admin.css?v={VER}">', scripts=f'<script src="{r}assets/admin.js?v={VER}" defer data-fim></script>'))
    path = p['ranking']; r = r_of(path)
    lv = [("Saibaman", "Saibaman", 0), ("Guerreiro Z", "Z Fighter", 500), ("Super Saiyajin", "Super Saiyan", 2000), ("Super Saiyajin Deus", "Super Saiyan God", 6000), ("Super Saiyajin Blue", "Super Saiyan Blue", 12000), ("Instinto Superior", "Ultra Instinct", 25000)]
    lvh = ''.join(f'<li><b>{e(a_ if pt else b_)}</b><span>{n:,} {"pontos" if pt else "points"}</span></li>'.replace(',', '.' if pt else ',') for a_, b_, n in lv)
    how = ([("Comentar numa matéria", "10 pontos, até 10 por dia"), ("Criar um post na comunidade", "20 pontos, até 3 por dia"), ("Acertar o bolão do episódio", "50 pontos por acerto"), ("Publicar uma teoria", "30 pontos, até 2 por dia"), ("Receber uma curtida", "2 pontos"), ("Fase da Trilha do Guerreiro", "4 por acerto, 10 de bônus ao passar de fase (7 acertos) e 20 se acertar as 10, até 6 por dia"), ("Fazer o teste de Dragon Ball", "10 pontos, uma vez por dia"), ("Ser membro do canal", "200 pontos por mês, moldura, emblema e itens de assinante"), ("Cápsula da lição do dia", "10 a 80 pontos; no sétimo dia seguido vêm 100 e uma peça de avatar"), ("Vencer um bot no duelo", "5 a 35 pontos, uma vez por nível"), ("Vencer outra pessoa no duelo", "10 pontos, até 3 por dia"), ("Vencer o duelo em equipe", "10 pontos"), ("Quiz contra o relógio", "1 ponto por acerto, até 20, na primeira partida do dia"), ("Vencer um amigo no quiz", "10 pontos, até 3 por dia"), ("Ofensiva em dupla", "20 pontos para cada um a cada 7 dias"), ("Votar na batalha do dia", "5 pontos"), ("Quem é esse guerreiro?", "5 a 20 pontos por dia"), ("Achar a esfera do dia", "5 pontos"), ("Pedido ao dragão", "150 pontos ou uma peça, com as 7 esferas da semana"), ("Torneio do Poder", "200 pontos e uma roupa, no fim do mês"), ("Primeiros passos", "100 pontos, uma vez"), ("Entrar no site", "5 pontos por dia"), ("Missão da semana", "150 pontos"), ("Chamar um amigo", "50 pontos quando ele fizer a lição em 3 dias")] if pt else
           [("Comment on a story", "10 points, up to 10 a day"), ("Create a community post", "20 points, up to 3 a day"), ("Get an episode prediction right", "50 points per correct pick"), ("Post a theory", "30 points, up to 2 a day"), ("Get a like", "2 points"), ("Fighter Path stage", "4 per right answer, a 10 bonus for clearing the stage (7 right) and 20 for a perfect 10, up to 6 a day"), ("Take the Dragon Ball quiz", "10 points, once a day"), ("Be a channel member", "200 points a month plus the member frame, emblem and items"), ("Daily lesson capsule", "10 to 80 points; on the seventh day in a row you get 100 and an avatar item"), ("Beat a bot in a duel", "5 to 35 points, once per level"), ("Beat another fan in a duel", "10 points, up to 3 a day"), ("Win the team duel", "10 points"), ("Quiz against the clock", "1 point per right answer, up to 20, on the first game of the day"), ("Beat a friend at the quiz", "10 points, up to 3 a day"), ("Joint streak", "20 points each every 7 days"), ("Vote in the battle of the day", "5 points"), ("Who is this fighter?", "5 to 20 points a day"), ("Find the ball of the day", "5 points"), ("Wish to the dragon", "150 points or an item, with all 7 balls of the week"), ("Tournament of Power", "200 points and an outfit, at the end of the month"), ("First steps", "100 points, once"), ("Visit the site", "5 points a day"), ("Weekly mission", "150 points"), ("Bring a friend", "50 points once they do the lesson on 3 days")])
    def howli(a_, b_):
        m = re.match(r'(\d+(?: (?:a|to) \d+)?)\s*(?:pontos|points)?[,;]?\s*(.*)', b_); return f'<li><i>{m[1]}</i><b>{e(a_)}</b><span>{e(m[2])}</span></li>'
    howh = ''.join(f'<h3>{e(t_)}</h3><ul class="rkhow2">{"".join(howli(*how[k]) for k in ks)}</ul>' for t_, ks in ((('Participando', 'Taking part')[not pt], (0, 1, 3, 4, 2, 5, 6)), (('Todo dia', 'Every day')[not pt], (8, 9, 10, 11, 15)), (('De vez em quando', 'Now and then')[not pt], (16, 17, 12, 13, 14, 7))))
    body = f"""<div class="pagehead">{sectitle("Ranking dos usuários" if pt else "User ranking")}<p>{"Quem mais participa da comunidade sobe no ranking. O ranking da semana zera toda segunda-feira." if pt else "The fans who take part the most climb the ranking. The weekly ranking resets every Monday."}</p>{convite_dc(L, 'Quer subir mais rápido?', 'Ache adversários no Discord') if pt else convite_dc(L, 'Want to climb faster?', 'Find opponents on Discord')}</div>
<div class="rkwrap"><div><div class="ctabs" role="tablist"><button type="button" role="tab" id="rk-s" aria-controls="rk-list" aria-selected="true" data-period="semana">{"Esta semana" if pt else "This week"}</button><button type="button" role="tab" id="rk-m" aria-controls="rk-list" aria-selected="false" tabindex="-1" data-period="mes">{"Este mês" if pt else "This month"}</button><button type="button" role="tab" id="rk-g" aria-controls="rk-list" aria-selected="false" tabindex="-1" data-period="geral">{"Geral" if pt else "All time"}</button><button type="button" role="tab" id="rk-a" aria-controls="rk-list" aria-selected="false" tabindex="-1" data-period="amigos">{"Entre amigos" if L == "pt" else "Friends"}</button></div>
<div id="rk-list" role="tabpanel" aria-live="polite"><p class="count">{"Carregando o ranking..." if pt else "Loading the ranking..."}</p></div><section class="rkx">{sectitle("Equipes do mês" if pt else "Teams this month")}<div data-a-equipes></div></section><section class="rkx">{sectitle("Campeões do mês" if pt else "Monthly champions")}<div data-a-campeoes></div></section><section class="cmmission" data-rkmap></section></div>
<aside class="rkside"><section class="rkme" data-rkme hidden></section><section class="ytcard" data-ytcard></section><section id="como"><h2>{"Como ganhar pontos" if pt else "How to earn points"}</h2>{howh}</section><section><h2>{"Molduras e emblemas" if pt else "Frames and emblems"}</h2><ul class="rkhow selohow"><li><span class="mold m-adm"><span class="cav"><i class="emb e-adm"></i></span></span><b>{"Administrador" if pt else "Admin"}</b><span>{"Quem cuida do site" if pt else "The people who run the site"}</span></li><li><span class="mold m-t1"><span class="cav"><i class="emb e-t1"></i></span></span><b>{"Top 1"}</b><span>{"1º lugar do ranking geral" if pt else "#1 in the all-time ranking"}</span></li><li><span class="mold m-t2"><span class="cav"><i class="emb e-t2"></i></span></span><b>{"Top 2"}</b><span>{"2º lugar do ranking geral" if pt else "#2 in the all-time ranking"}</span></li><li><span class="mold m-t3"><span class="cav"><i class="emb e-t3"></i></span></span><b>{"Top 3"}</b><span>{"3º lugar do ranking geral" if pt else "#3 in the all-time ranking"}</span></li><li><span class="mold m-apo"><span class="cav"><i class="emb e-apo"></i></span></span><b>{"Assinante" if pt else "Member"}</b><span>{"Membro do canal no YouTube" if pt else "YouTube channel member"}</span></li><li><span class="mold m-fan"><span class="cav"><i class="emb e-fan"></i></span></span><b>{"Guerreiro" if pt else "Fighter"}</b><span>{"Todo mundo que participa da comunidade" if pt else "Everyone who joins the community"}</span></li></ul></section></aside></div>{ad(L, "wide")}"""
    write(path, page(L, '', path, ("Ranking dos usuários" if pt else "User ranking"), ("Os usuários que mais participam da comunidade do PRO Dragon Hub, com pódio e mapa de níveis." if pt else "The most active users in the PRO Dragon Hub community, with a podium and level map."), body, po['ranking'], None))

    # comunidade estilo fórum + bolão do episódio
    path = p['community']; r = r_of(path)
    SALAS = [('geral', 'Bate-papo', 'General chat'), ('teorias', 'Teorias', 'Theories'), ('anime', 'Anime', 'Anime'), ('manga', 'Mangá', 'Manga'), ('jogos', 'Jogos', 'Games'), ('duvidas', 'Dúvidas', 'Questions'), ('parceiros', 'Procuro parceiro', 'Find a partner'), ('estante', 'Mostre sua estante', 'Show your shelf'), ('videos', 'Vídeos dos canais', 'Channel videos')]
    salas_json = json.dumps([dict(k=k_, n=(a_ if pt else b_)) for k_, a_, b_ in SALAS], ensure_ascii=False)
    vids_json = json.dumps([dict(id=v['id'], t=v['t']) for v in (VIDEOS[L] + SHORTS[L])[:24]], ensure_ascii=False)
    body = f"""<div class="pagehead">{sectitle("Comunidade" if pt else "Community")}</div>
<section class="fhero" aria-label="{"Números da comunidade" if pt else "Community numbers"}"><div><h2>{"Feito por fãs, para fãs" if pt else "Made by fans, for fans"}</h2><p>{"O lugar dos fãs de Dragon Ball: poste, vote, responda, palpite no próximo episódio e comente cada vídeo novo do Rafa PRO. Cada participação vale pontos no ranking." if pt else "The place for Dragon Ball fans: post, vote, reply, predict the next episode and talk about every new PRO English video. Every action earns ranking points."}</p></div><dl class="fstats" data-fstats><div><dt>{"Membros" if pt else "Members"}</dt><dd data-st="membros">–</dd></div><div><dt>{"Posts na semana" if pt else "Posts this week"}</dt><dd data-st="semana">–</dd></div><div><dt>{"Palpites abertos" if pt else "Open predictions"}</dt><dd data-st="bolao">–</dd></div></dl></section>
<section class="dsc" id="discord" aria-labelledby="dsc-t"><div class="dsc-e" aria-hidden="true"><img src="{r}assets/capa/turma.webp" width="1400" height="560" loading="lazy" alt=""></div><div><h2 id="dsc-t">{"Entre no nosso Discord" if pt else "Join our Discord"}</h2><p>{"Marque uma batalha, desafie alguém no quiz e jogue com a galera na sala de voz. Tem canais em português e em inglês." if pt else "Set up a battle, challenge someone to a quiz and play together in the voice room. Channels in English and Portuguese."}</p><p class="dsc-p" data-premio-l hidden>{"Quem entra ganha um fundo exclusivo para o avatar." if pt else "Everyone who joins gets an exclusive avatar background."} <a href="{r}{p['avatar']}#discord">{"Já tenho o código" if pt else "I have the code"}</a></p></div><a class="cta" href="{DISCORD}" target="_blank" rel="noopener">{"Entrar no Discord" if pt else "Join the Discord"}</a></section>
<div class="fwrap" id="forum" data-salas="{e(salas_json)}" data-vids="{e(vids_json)}" data-yt="{'@rafapro1' if pt else '@proenglish1'}" data-perg="{e(json.dumps([q_[0 if pt else 1] for q_ in PERGUNTAS], ensure_ascii=False))}">
<div class="fmain"><p class="count">{"Carregando a comunidade..." if pt else "Loading the community..."}</p></div>
<aside class="fside"><section class="fbox fme" data-fme></section><section class="fbox" id="bolao" aria-labelledby="bolao-t"><h2 id="bolao-t">{"Bolão do episódio" if pt else "Episode predictions"}</h2><p class="count">{"Palpite antes do episódio sair. Quem acertar ganha 50 pontos no ranking." if pt else "Make your call before the episode airs. Get it right for 50 ranking points."}</p><div data-bolao aria-live="polite"></div></section>
<section class="fbox" data-ftop><h2>{"Top da semana" if pt else "Top this week"}</h2><ol class="ftop"></ol><p><a class="flink" href="{r}{p['ranking']}">{"Ver o ranking completo" if pt else "See the full ranking"}</a></p></section>
<section class="fbox"><h2>{"Regras da comunidade" if pt else "Community rules"}</h2><ul class="frules"><li>{"Respeito com todo mundo. Sem xingamento nem ataque pessoal." if pt else "Respect everyone. No insults or personal attacks."}</li><li>{"Marque spoiler quando falar de episódio ou capítulo novo." if pt else "Mark spoilers when talking about new episodes or chapters."}</li><li>{"Nada de link pirata. Indique só onde assistir oficialmente." if pt else "No pirate links. Only point to official places to watch."}</li><li>{"Use Denunciar se ver algo errado." if pt else "Use Report if you see something wrong."}</li></ul></section>
<section class="fbox"><h2>{"Suba no ranking" if pt else "Climb the ranking"}</h2><p class="count">{"Post novo vale 20 pontos, resposta vale 10 e cada voto que você recebe conta. Monte o seu avatar e mostre os seus selos." if pt else "A new post is worth 20 points, a reply 10, and every upvote counts. Build your avatar and show off your badges."}</p><p class="crow"><a class="cta" href="{r}{p['ranking']}">{"Ver ranking" if pt else "See ranking"}</a><a class="cta ghost" href="{r}{p['avatar']}">{"Meu avatar" if pt else "My avatar"}</a></p></section></aside></div>
<noscript><p>{"Ative o JavaScript para usar a comunidade." if pt else "Turn on JavaScript to use the community."}</p></noscript>"""
    write(path, page(L, 'community', path, ("Comunidade" if pt else "Community"), ("Comunidade de fãs de Dragon Ball: posts, teorias, votos, bolão do episódio e conversa sobre os vídeos do canal." if pt else "Dragon Ball fan community: posts, theories, votes, episode predictions and chats about the channel videos."), body, po['community'], None))

    path = p['start']; r = r_of(path)
    write(path, page(L, '', path, 'Guia do site' if pt else 'Site guide', 'Passo a passo com cada área do PRO Dragon Hub, os primeiros passos e como chegar ao topo do ranking.' if pt else 'A step by step tour of every area of PRO Dragon Hub, your first steps and how to reach the top of the ranking.', GUIA_PAGINA(L, r, p), po['start'], None))
    path = p['arena']; r = r_of(path)
    body = f"""<div class="pagehead"><div class="sectiontitle"><h1>Arena</h1><span class="rule" aria-hidden="true"></span>{BALLS}</div><p>{"Jogos rápidos que mudam todo dia. Faça a lição do dia para abrir a cápsula e manter a sua sequência." if pt else "Quick games that change every day. Do the daily lesson to open your capsule and keep your streak alive."}</p></div>
<div class="instala" data-instala hidden><span>{"Coloque o PRO Dragon Hub na tela inicial e abra como aplicativo." if pt else "Add PRO Dragon Hub to your home screen and open it like an app."}</span><button type="button" class="cta">{"Instalar" if pt else "Install"}</button></div>
<nav class="inst atalhos abas hub3" style="--n:7" aria-label="{"Jogos da Arena" if pt else "Arena games"}">{"".join(f'<a href="#{k}"><img src="{r}assets/av/ic-{im}.webp" alt="" width="272" height="272">{n if pt else en}</a>' for k, im, n, en in (("capsula", "trilha", "Trilha do dia", "Daily path"), ("duelo", "duelo", "Duelo", "Duel"), ("batalha", "batalha", "Batalha do dia", "Battle of the day"), ("guerreiro", "quem", "Quem é?", "Who is it?"), ("esferas", "esferas", "Esferas", "Dragon Balls"), ("torneio", "torneio", "Torneio", "Tournament"), ("equipes", "equipes", "Equipes", "Teams")))}</nav>
<section id="capsula" class="acx">{sectitle("Trilha e ofensiva" if pt else "Path and streak", ("Ver a trilha inteira" if pt else "See the whole path", r + p["trail"]))}<div data-a-capsula><div class="panel caps"><div class="caso"></div></div></div></section>
<section id="duelo" class="acx">{sectitle("Duelo de guerreiros" if pt else "Warrior duel")}<div data-a-duelo><div class="panel dl-esp"></div></div><p class="dsc-l">{"Procurando adversário?" if pt else "Looking for an opponent?"} <a href="{DISCORD}" target="_blank" rel="noopener">{"Chame alguém no Discord" if pt else "Call someone out on Discord"}</a></p></section>
<section id="batalha" class="acx">{sectitle("Batalha do dia" if pt else "Battle of the day")}<div data-a-batalha><div class="panel btl-e"></div></div></section>
<div class="agrid"><section id="guerreiro" class="acx">{sectitle("Quem é esse guerreiro?" if pt else "Who is this fighter?", ballz=False)}<div data-a-guerreiro></div></section>
<section id="fase" class="acx">{sectitle("Trilha do Guerreiro" if pt else "Fighter Path", ("Ver a trilha" if pt else "See the path", r + p["trail"]))}<article class="post" data-a-trilha="{TRILHA(L, AL)}"></article><div class="panel prox" hidden></div></section></div>
<section id="esferas" class="acx">{sectitle("Esferas da semana" if pt else "Balls of the week")}<div data-a-esferas></div></section>
<section id="torneio" class="acx">{sectitle("Torneio do Poder" if pt else "Tournament of Power")}<div data-a-torneio></div></section>
<section id="equipes" class="acx">{sectitle("Equipes" if pt else "Teams")}<div data-a-equipes></div></section>
<section id="convite" class="acx" data-a-convite hidden></section>
{ad(L, "wide")}
<section class="community" data-community="{e(path[:-5])}" hidden><h2>{"Defenda o seu voto" if pt else "Defend your vote"}</h2></section>
<noscript><p>{"Ative o JavaScript para jogar na Arena." if pt else "Turn on JavaScript to play in the Arena."}</p></noscript>"""
    write(path, page(L, 'arena', path, 'Arena', ("Jogos diários de Dragon Ball: cápsula, batalha do dia, adivinhe o guerreiro, esferas da semana, equipes e Torneio do Poder." if pt else "Daily Dragon Ball games: capsule, battle of the day, guess the fighter, balls of the week, teams and the Tournament of Power."), body, po['arena'], None))

    path = p['avatar']; r = r_of(path)
    body = f"""<div class="pagehead">{sectitle("Monte seu avatar" if pt else "Build your avatar")}<p>{"Crie o seu guerreiro: escolha o corpo, a cor da pele, o cabelo, o rosto, os olhos, a boca, a barba, a roupa e acessórios de cabeça. Ele aparece ao lado do seu nome nos comentários, no perfil e no ranking. Mais roupas chegam em breve." if pt else "Create your own fighter: pick the body, skin color, hair, face, eyes, mouth, beard, top and headwear. It shows next to your name on comments, your profile and the ranking. More outfits are coming soon."}</p></div>
<div id="avbuilder" class="cmroot"><p class="count">{"Carregando o montador..." if pt else "Loading the builder..."}</p></div>
<section class="pdc panel" id="discord" data-premio-dc hidden></section>
<noscript><p>{"Ative o JavaScript para montar seu avatar." if pt else "Turn on JavaScript to build your avatar."}</p></noscript>{ad(L, "wide")}"""
    write(path, page(L, '', path, ("Monte seu avatar" if pt else "Build your avatar"), ("Monte seu avatar de guerreiro com roupas, cabelos, calçados e auras no PRO Dragon Hub." if pt else "Build your fighter avatar with outfits, hairstyles, shoes and auras on PRO Dragon Hub."), body, po['avatar'], None))

    AVJS = 'window.AVATARES=' + json.dumps([dict(k=k, n=n, img=thumb(vid, 'mqdefault'), g=thumb(vid, 'maxresdefault'), pos=POS.get(k, '50% 50%'), d=[dp, de], f=[list(x) for x in facts], u=[P['pt']['char'].format(k), P['en']['char'].format(k)]) for k, n, vid, dp, de, facts in CHARS], ensure_ascii=False) + ';\nwindow.PDH_ORB=' + json.dumps(ORBES(), ensure_ascii=False) + ';\nAVATARES.forEach(function(x){ var r = (window.PDH || {}).root || ""; x.img = x.img.replace("@@", r); x.g = x.g.replace("@@", r); });'
    write('assets/avatares.js', avatares(AVJS, IMG_PT))
    write('assets/avatares-en.js', avatares(AVJS, IMG_EN))
    def ext_g(x):
        k, f_ = x[0], EXTRA_FOTO.get(x[0]); z_ = f_[2].split() if f_ and len(f_) > 2 else None
        return dict(k=k, n=x[1], img=thumb(f_[0], 'mqdefault') if f_ else '', g=thumb(f_[0], 'maxresdefault') if f_ else '', pos=f_[1] if f_ else '50% 50%', z=z_, f=[list(y) for y in x[4]], u=[P['pt']['char'].format(k), P['en']['char'].format(k)])
    write('assets/personagens-extra.json', json.dumps([ext_g(x) for x in EXTRA], ensure_ascii=False, separators=(',', ':')))
    # trilha do guerreiro: cada lição é um trecho de vídeo + 10 perguntas (o gabarito fica no Supabase)
    pt = L == 'pt'; i = 0 if pt else 1
    LESSONS = sorted([a for a in AL if a['slug'] in QM], key=lambda a: a['date'])
    write('assets/perguntas-' + L + '.json', json.dumps({a['slug']: [[x[i], [o[i] for o in x[2]]] for x in QM[a['slug']]] for a in LESSONS}, ensure_ascii=False, separators=(',', ':')))
    for n_, a in enumerate(LESSONS):
        qs = QM.get(a['slug'])
        nxt = LESSONS[n_ + 1] if n_ + 1 < len(LESSONS) else None
        vid_ = None if L == 'en' and not a['yt_en'] and not a.get('oficial') else ytid(a, L)
        path = p['qquiz'].format(a['slug']); r = r_of(path); art = p['art'].format(a['slug'])
        GABARITO.extend((art[:-5], k, x[3]) for k, x in enumerate(QM_GABARITO.get(a['slug'], [])))
        data = [dict(q=x[i], o=[o[i] for o in x[2]]) for x in qs]
        watch_ = f"""<section class="lwatch"><h2>{"Vídeo da fase" if pt else "Stage video"}</h2><p class="count">{"Assista se quiser relembrar o assunto. As perguntas já estão liberadas logo abaixo." if pt else "Watch it if you want a refresher. The questions are open right below."}</p><div class="player" data-id="{vid_}"><button class="facade" type="button" aria-label="{"Assistir" if pt else "Watch"}"><img loading="lazy" src="{thumb(vid_, "hqdefault")}" alt=""><span><i></i></span></button></div><p class="count"><a href="{r}{art}">{"Ler a matéria" if pt else "Read the story"}</a></p></section>""" if vid_ else ''
        body = f"""<div class="qqwrap"><p class="qkicker">{("Trilha do Guerreiro, fase " if pt else "Fighter Path, stage ") + str(n_ + 1)}</p><h1>{e(a[L]['titulo'])}</h1>
{watch_}
<div class="quizbox" id="qquiz" data-qq="{e(json.dumps(data, ensure_ascii=False))}" data-page="{e(art[:-5])}" data-slug="{a['slug']}" data-next="{(r + p['qquiz'].format(nxt['slug'])) if nxt else ''}" data-trail="{r}{p['trail']}" aria-live="polite"></div>
<p class="count"><a href="{r}{p['trail']}">{"Voltar para a trilha" if pt else "Back to the path"}</a></p></div>"""
        write(path, page(L, 'quiz', path, ("Fase da trilha: " if pt else "Path stage: ") + a[L]['titulo'], ((f"Fase {n_ + 1} da Trilha do Guerreiro: 10 perguntas sobre " if pt else f"Fighter Path stage {n_ + 1}: 10 questions about ") + a[L]["titulo"]), body, (po['qquiz'].format(a['slug']) if a['slug'] in {x['slug'] for x in ART_L[O]} else po['quiz']), None, extra_head='<meta name="robots" content="noindex">', alt_ok=False))
    # entrar e criar conta
    path = p['login']; r = r_of(path)
    perks = [("Suba no ranking", "Comente, poste teorias e responda a trilha para ganhar pontos e selos."), ("Monte seu avatar", "Seu guerreiro aparece ao lado do seu nome em todo o site."), ("Palpite nos episódios", "Acerte o bolão do domingo e leve 50 pontos."), ("Peças exclusivas", "Membros do canal e o pódio liberam itens que mais ninguém tem.")] if pt else [("Climb the ranking", "Comment, post theories and play the path to earn points and badges."), ("Build your avatar", "Your fighter shows next to your name across the site."), ("Predict episodes", "Get the Sunday prediction right for 50 points."), ("Exclusive items", "Channel members and the podium unlock items nobody else has.")]
    body = f"""<div class="authgrid"><aside class="authside palq"><div class="pq-c"><i></i><i></i><i></i><div class="pq-g" data-guerreiro><span class="troca">{"".join(f'<img src="{r}assets/av/ab-{k_}.webp" alt="" width="500" height="558">' for k_ in ("noticias", "comunidade", "sagas", "anime"))}</span></div></div><div class="pq-t"><h1>{"Entre para a luta" if pt else "Join the fight"}</h1><p>{"Grátis e sem senha obrigatória: dá para entrar só com o link no e-mail." if pt else "Free, and no password required: you can sign in with just an email link."}</p><a class="cta ghost" href="{r}{p["avatar"]}" data-antes>{"Montar o guerreiro antes" if pt else "Build your fighter first"}</a></div><ul>{"".join(f'<li><b>{e(a_)}</b><span>{e(b_)}</span></li>' for a_, b_ in perks)}</ul></aside>
<div class="authwrap" id="entrar" aria-live="polite"><p class="count">{"Carregando..." if pt else "Loading..."}</p></div></div>
<noscript><p>{"Ative o JavaScript para entrar na comunidade." if pt else "Turn on JavaScript to join the community."}</p></noscript>"""
    write(path, page(L, '', path, ("Entrar ou criar conta" if pt else "Sign in or create an account"), ("Entre na comunidade do PRO Dragon Hub." if pt else "Join the PRO Dragon Hub community."), body, po['login'], None, extra_head='<meta name="robots" content="noindex">'))

    # quiz
    QZ = dict(
        pers=dict(qs=[dict(id=i, q=q[0 if L == 'pt' else 1], o=[dict(t=o[0][0 if L == 'pt' else 1], c=o[1]) for o in opts]) for i, (q, opts) in enumerate(quiz_data.PERS)],
                  res={k: dict(n=n, d=quiz_data.RES[k][0 if L == 'pt' else 1], img=thumb(vid, 'sddefault'), big=thumb(vid, 'maxresdefault'), pos=POS.get(k, '50% 50%'), u=p['char'].format(k)) for k, n, vid, *_ in CHARS if k in quiz_data.RES}),
        triv=[dict(id=i, q=q[0 if L == 'pt' else 1], o=[o[0 if L == 'pt' else 1] for o in opts], a=ans, x=ex[0 if L == 'pt' else 1]) for i, (q, opts, ans, ex) in enumerate(quiz_data.TRIVIA)])
    qtxt = dict(pt=dict(start='Começar', next='Próxima', again='Fazer de novo', share='Compartilhar resultado', of='de', you='Seu resultado', score='Você acertou', seeprof='Ver a ficha', right='Certo!', wrong='Errou!', saveimg='Baixar imagem', shareimg='Compartilhar imagem', imghint='Baixe a imagem e poste no Instagram, no X, no TikTok ou no status do WhatsApp.', making='Gerando imagem...', kpers='Qual guerreiro de Dragon Ball você seria?', ktriv='Teste: quanto você sabe de Dragon Ball?', ctapers='Descubra o seu guerreiro em', ctatriv='Faça o teste e tente me superar em', lvlname=['Saibaman', 'Guerreiro Z', 'Super Saiyajin', 'Instinto Superior'], lvl=['Ainda é um Saibaman. Bora estudar na Enciclopédia!', 'Nível Guerreiro Z. Mandou bem!', 'Nível Super Saiyajin. Você manja muito!', 'Nível Instinto Superior. Perfeito!']),
                en=dict(start='Start', next='Next', again='Try again', share='Share result', of='of', you='Your result', score='You got', seeprof='See profile', right='Correct!', wrong='Wrong!', saveimg='Download image', shareimg='Share image', imghint='Download the image and post it on Instagram, X, TikTok or your WhatsApp status.', making='Creating image...', kpers='Which Dragon Ball fighter are you?', ktriv='Quiz: how much do you know about Dragon Ball?', ctapers='Find your fighter at', ctatriv='Take the quiz and try to beat me at', lvlname=['Saibaman', 'Z Fighter', 'Super Saiyan', 'Ultra Instinct'], lvl=['Still a Saibaman. Time to hit the Encyclopedia!', 'Z Fighter level. Nice job!', 'Super Saiyan level. You really know your stuff!', 'Ultra Instinct level. Perfect!']))[L]
    qjs = f'<script>window.QUIZ={json.dumps(QZ, ensure_ascii=False)};window.QTXT={json.dumps(qtxt, ensure_ascii=False)};</script>'
    pages_q = [('quizp', 'pers', ('Qual guerreiro de Dragon Ball você seria?' if L == 'pt' else 'Which Dragon Ball fighter are you?'), ('Responda 8 perguntas rápidas e descubra qual personagem tem mais a ver com você. As perguntas mudam a cada vez que você joga, e no fim dá para baixar a imagem do resultado.' if L == 'pt' else 'Answer 8 quick questions and find out which character matches you best. The questions change every time you play, and you can download an image of your result at the end.')),
               ('quizt', 'triv', ('Teste: quanto você sabe de Dragon Ball?' if L == 'pt' else 'Quiz: how much do you know about Dragon Ball?'), (f'10 perguntas sorteadas de um banco com {len(quiz_data.TRIVIA)}, do clássico a Daima. Cada partida é diferente, e no fim dá para baixar a imagem com a sua nota.' if L == 'pt' else f'10 questions drawn from a bank of {len(quiz_data.TRIVIA)}, from the classic to Daima. Every round is different, and you can download an image of your score at the end.'))]
    for key_, kind, title_, intro_ in pages_q:
        path = p[key_]; r = r_of(path)
        body = f'''<p class="crumbs"><a href="{r}{p['home']}">{e(s['home'])}</a> / <a href="{r}{p['quiz']}">Quiz</a></p><div class="pagehead">{sectitle(title_)}<p>{e(intro_)}</p></div>
<div class="quizbox" id="quiz" data-kind="{kind}" data-r="{r}"></div>{ad(L, 'wide')}'''
        write(path, page(L, 'quiz', path, title_, intro_, body, po[key_], aside_html(L, r), scripts=qjs))
    path = p['quiz']; r = r_of(path)
    tiles = ''.join(f'<a class="wikitile arte" href="{r}{p[k_]}">{arte(("", "quem", "teste")[n_])}<b>{e(t_)}</b><small>{e(i_)}</small></a>' for (k_, _, t_, i_), n_ in zip(pages_q, (1, 2)))
    tiles += f'<a class="wikitile arte" href="{r}{p["tier"]}">{arte("tier")}<b>{"Monte sua tier list" if L == "pt" else "Make your tier list"}</b><small>{"Arraste os personagens, salve a imagem e compartilhe" if L == "pt" else "Drag the characters, save the image and share it"}</small></a>'
    pt = L == 'pt'
    dq = [dict(q=q[0 if pt else 1], o=[o[0 if pt else 1] for o in opts], a=ans, x=ex[0 if pt else 1]) for (q, opts, ans, ex) in quiz_data.TRIVIA]
    body_q = f"""<div class="pagehead">{sectitle("Quiz")}<p>{e("Teste o quanto você sabe de Dragon Ball, descubra seu guerreiro, monte sua tier list e ganhe pontos no ranking." if pt else "Test how much you know about Dragon Ball, find your fighter, build your tier list and earn ranking points.")}</p></div>
<nav class="inst atalhos abas hub3" style="--n:4" aria-label="{"Nesta página" if pt else "On this page"}">{"".join(f'<a href="#{k}"><img src="{r}assets/av/ic-{im}.webp" alt="" width="272" height="272">{n if pt else en}</a>' for k, im, n, en in (("hoje", "trilha", "Trilha de hoje", "Path today"), ("pergunta", "pergunta", "Pergunta do dia", "Question of the day"), ("relogio", "relogio", "Contra o relógio", "Against the clock"), ("jogos", "tier", "Outros jogos", "More games")))}</nav>
<section id="hoje" class="hoje">{sectitle("Sua trilha de hoje" if pt else "Your path today", ("Ver a trilha inteira" if pt else "See the whole path", r + p["trail"]))}<div data-a-capsula data-fases="{TRILHA(L, AL)}"><div class="panel caps"><div class="caso tri"></div></div></div></section>
<div class="quizhub solo" id="pergunta">
<section class="dq" data-dq="{e(json.dumps(dq, ensure_ascii=False, separators=(',', ':')))}" aria-labelledby="dq-t"><div class="dqhead"><span class="dqball" aria-hidden="true">{ball_svg(4)}</span><div><h2 id="dq-t">{"Pergunta do dia" if pt else "Question of the day"}</h2><p class="count" data-dq-date></p></div><p class="dqstreak" data-dq-streak></p></div><p class="dqq" data-dq-q></p><div class="dqopts" data-dq-o></div><p class="dqx" data-dq-x role="status" aria-live="polite"></p><p class="count">{"Uma pergunta nova todo dia. Volte amanhã para manter a sequência." if pt else "A new question every day. Come back tomorrow to keep your streak."}</p></section>

</div>
<section id="relogio" style="margin-top:34px">{sectitle("Contra o relógio" if pt else "Against the clock")}<div data-a-relogio><div class="panel rl-esp"></div></div></section>
<section id="jogos" style="margin-top:34px">{sectitle("Jogos" if pt else "Games")}<div class="wikigrid small jogos">{tiles}<a class="wikitile arte meu" href="{r}{p['avatar']}"><b>{"Monte seu avatar" if pt else "Build your avatar"}</b><small>{"Crie seu guerreiro e use no perfil" if pt else "Create your fighter and use it on your profile"}</small></a></div></section>
{ad(L, "wide")}
{TRL.faixa(L, r, p, TRILHA(L, AL), e)}<script>if(location.hash==="#trilha")location.replace("{r}{p['trail']}")</script>"""
    pt_h = p['trail']; r_h = r_of(pt_h)
    write(pt_h, page(L, 'trail', pt_h, 'Trilha do Guerreiro' if pt else 'Fighter Path', 'Passe uma fase por dia, mantenha a sua sequência e suba de capítulo em capítulo na Trilha do Guerreiro.' if pt else 'Clear one stage a day, keep your streak and climb chapter by chapter on the Fighter Path.', TRL.pagina(L, r_h, p, LESSONS, e, None, ad(L, 'wide')), po['trail'], None))
    write(path, page(L, 'quiz', path, 'Quiz', ('Quizzes de Dragon Ball: pergunta do dia, teste, qual guerreiro você seria, tier list e trilha do guerreiro com vídeos e perguntas.' if pt else 'Dragon Ball quizzes: question of the day, trivia, which fighter are you, tier list and the Fighter Path with videos and questions.'), body_q, po['quiz'], aside_html(L, r)))

    # tier list
    path = p['tier']; r = r_of(path)
    titem = [dict(id=k, n=n, img=thumb(vid, 'sddefault'), img2=thumb(vid, 'mqdefault'), pos=POS.get(k, '50% 50%')) for k, n, vid, *_ in CHARS]
    ttxt = dict(pt=dict(title='Minha tier list de Dragon Ball', pool='Personagens', save='Salvar imagem', share='Compartilhar', reset='Recomeçar', hint='Arraste os personagens para as faixas. No celular, toque no personagem e depois na faixa.', saving='Gerando imagem...', made='Feita em', cta='Monte a sua tier list em'),
                en=dict(title='My Dragon Ball tier list', pool='Characters', save='Save image', share='Share', reset='Start over', hint='Drag the characters into the tiers. On a phone, tap a character, then tap a tier.', saving='Creating image...', made='Made at', cta='Make your own tier list at'))[L]
    intro = ('Monte o ranking dos personagens de Dragon Ball, do S ao D, e salve a imagem para postar.' if L == 'pt' else 'Rank the Dragon Ball characters from S to D and save the image to post it.')
    rows_t = ''.join(f'<div class="trow" data-tier="{t}"><span class="tlabel" style="--c:{c}">{t}</span><div class="tzone" data-zone="{t}"></div></div>' for t, c in (('S', '#ff5a5a'), ('A', '#ff9d2e'), ('B', '#ffd23f'), ('C', '#7ddc6f'), ('D', '#5ab4ff')))
    body = f'''<p class="crumbs"><a href="{r}{p['home']}">{e(s['home'])}</a> / <a href="{r}{p['quiz']}">Quiz</a></p><div class="pagehead">{sectitle('Tier list')}<p>{e(intro)}</p></div>
<div class="tierapp" id="tierapp" data-logo="{r}assets/logo.png"><p class="count">{e(ttxt['hint'])}</p><div class="tiers">{rows_t}</div>
<div class="tpoolwrap"><b>{e(ttxt['pool'])}</b><div class="tzone tpool" data-zone="pool"></div></div>
<div class="tactions"><button type="button" class="cta" data-tsave>{e(ttxt['save'])}</button><button type="button" class="cta ghost" data-tshare hidden>{e(ttxt['share'])}</button><button type="button" class="cta ghost" data-treset>{e(ttxt['reset'])}</button></div></div>{ad(L, 'wide')}'''
    tjs = f'<script>window.TIER={json.dumps(titem, ensure_ascii=False)};window.TTXT={json.dumps(ttxt, ensure_ascii=False)};</script>'
    write(path, page(L, 'quiz', path, ('Tier list de Dragon Ball: monte e compartilhe' if L == 'pt' else 'Dragon Ball tier list maker'), intro, body, po['tier'], None, scripts=tjs))

    # calendário
    path = p['cal']; r = r_of(path)
    MES = {'pt': 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(), 'en': 'January February March April May June July August September October November December'.split()}
    groups = {}
    for x in upcoming(L):
        if x['d'].startswith('2099'): g = 'Sem data' if L == 'pt' else 'No date yet'
        elif x['d'].endswith('-12-31'): g = ('Em ' if L == 'pt' else 'In ') + x['d'][:4]
        else:
            y_, m_ = x['d'][:4], int(x['d'][5:7]); g = (f'{MES[L][m_ - 1].capitalize()} de {y_}' if L == 'pt' else f'{MES[L][m_ - 1]} {y_}')
        groups.setdefault(g, []).append(x)
    calh = ''
    for g, items in groups.items():
        lis = ''
        for x in items:
            links = ''
            if x.get('art') and any(a['slug'] == x['art'] for a in AL): links += f'<a href="{r}{p["art"].format(x["art"])}">{"Ler matéria" if L == "pt" else "Read story"}</a>'
            if x.get('ep'): links += f'<a href="{r}{p["beerus"]}">{s["epguide"]}</a>'
            if x.get('src'): links += f'<a href="{e(x["src"])}" target="_blank" rel="noopener">{"Fonte" if L == "pt" else "Source"}</a>'
            lis += f'<li class="ev"><span class="evdate">{e(x["quando"])}</span><div><span class="tag t-{"noticia" if x["cat"] in ("anime", "evento") else "analise" if x["cat"] == "jogo" else "teoria"}">{e(CATS[x["cat"]][0 if L == "pt" else 1])}</span><h3>{e(x["t"])}</h3><p>{e(x["x"])}</p><p class="evlinks">{links}</p></div></li>'
        calh += f'<section class="evgroup">{sectitle(g, ballz=False)}<ol class="evlist">{lis}</ol></section>'
    intro = ('Episódios, jogos, mangás e eventos de Dragon Ball que vêm por aí, com a fonte de cada data. Datas que já passaram saem sozinhas.' if L == 'pt' else 'Upcoming Dragon Ball episodes, games, manga and events, each with its source. Past dates drop off automatically.')
    body = f'<div class="pagehead">{sectitle("Calendário de lançamentos" if L == "pt" else "Release calendar")}<p>{e(intro)}</p></div>{calh}{ad(L, "wide")}'
    write(path, page(L, '', path, ('Calendário de lançamentos de Dragon Ball' if L == 'pt' else 'Dragon Ball release calendar'), intro, body, po['cal'], aside_html(L, r)))

    # página do autor
    path = p['author']; r = r_of(path)
    if L == 'pt':
        nome, yt, sub = 'Rafa PRO', 'https://www.youtube.com/@rafapro1', 'Cerca de 470 mil inscritos'
        bio = '<p>O Rafa PRO é um canal brasileiro dedicado a Dragon Ball, com análises de episódios, teorias, notícias do anime e do mangá e histórias criadas por fãs. Todas as matérias do PRO Dragon Hub em português nascem dos vídeos do canal e passam pela mesma regra: o que é oficial aparece como oficial, e o que é teoria aparece como teoria.</p><p>No site, cada matéria traz o vídeo completo, os momentos principais e as fontes usadas.</p>'
    else:
        nome, yt, sub = 'PRO English', 'https://www.youtube.com/@proenglish1', 'About 171K subscribers'
        bio = '<p>PRO English is a Dragon Ball channel in English, with analysis, theories, anime and manga news and fan-made stories. Every English story on PRO Dragon Hub comes from the channel\'s videos and follows the same rule: official is labeled official, and theory is labeled theory.</p><p>On the site, each story includes the full video, the key moments and the sources used.</p>'
    mine = [a for a in AL if not a.get('noticia')]
    body = f'''<div class="authorhead">{canal_img(L, r, 120, nome, True)}<div><h1>{e(nome)}</h1><p class="dek">{e(sub)}</p><a class="cta" href="{yt}?sub_confirmation=1" target="_blank" rel="noopener">{e(s['subscribe'])}{ARROW}</a></div></div>
<div class="prose">{bio}<p><a href="{r}{p['editorial']}">{'Leia a política editorial' if L == 'pt' else 'Read the editorial policy'}</a></p></div>
<section style="margin-top:34px">{sectitle(('Matérias de ' if L == 'pt' else 'Stories by ') + nome)}<div class="cards">{''.join(art_card(a, L, r) for a in mine[:12])}</div></section>'''
    pld = {"@context": "https://schema.org", "@type": "ProfilePage", "mainEntity": {"@type": "Organization", "name": nome, "url": yt, "sameAs": [yt]}}
    write(path, page(L, '', path, nome, sub, body, po['author'], aside_html(L, r), alt_ok=False, extra_head=f'<script type="application/ld+json">{json.dumps(pld, ensure_ascii=False)}</script>'))

    # páginas institucionais
    for key, title, content in INFO[L]:
        path = p[key]; r = r_of(path)
        extra = ''
        li = 0 if L == 'pt' else 1; ctt = r + p['contact']
        abas = [('about', ('Sobre', 'About')), ('contact', ('Contato', 'Contact')), ('ads', ('Parcerias', 'Partnerships')), ('editorial', ('Política editorial', 'Editorial policy')), ('privacy', ('Privacidade', 'Privacy')), ('terms', ('Termos de uso', 'Terms of use')), ('copyright', ('Direitos autorais', 'Copyright'))]
        inav = f'<nav class="inst" aria-label="{"Páginas institucionais" if pt else "Company pages"}">' + ''.join(f'<a href="{r}{p[k_]}"{" aria-current=" + chr(34) + "page" + chr(34) if k_ == key else ""}>{e(t_[li])}</a>' for k_, t_ in abas) + '</nav>'
        content = {'privacy': INS.PRIVACIDADE, 'editorial': INS.EDITORIAL, 'terms': INS.TERMOS, 'copyright': INS.DIREITOS}.get(key, (content, content))[li].replace('{contato}', ctt).replace('{perfil}', r + p['profile']).replace('{privacidade}', r + p['privacy']).replace('{excluir}', r + p['delconta'])
        rev = f'<p class="count">{"Última revisão: " if pt else "Last updated: "}{e(INS.REVISAO[li])}</p>' if key in ('privacy', 'editorial', 'terms', 'copyright') else ''
        if key == 'privacy':
            sim, nao = INS.GUARDA[li]; ics = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; icn = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
            extra = f'<section class="dado" aria-labelledby="dado-t"><div class="dado-t"><h2 id="dado-t">{"Seus dados em 30 segundos" if pt else "Your data in 30 seconds"}</h2><div class="dado-c"><div><h3>{"Na sua conta, o site guarda" if pt else "In your account, the site keeps"}</h3><ul class="sim">' + ''.join(f'<li>{ics}{e(x)}</li>' for x in sim) + f'</ul></div><div><h3>{"E não guarda" if pt else "And does not keep"}</h3><ul class="nao">' + ''.join(f'<li>{icn}{e(x)}</li>' for x in nao) + f'</ul></div></div></div><div class="dado-f" aria-hidden="true"><img src="{r}assets/av/ab-guias.webp" alt="" width="500" height="558"><svg viewBox="0 0 100 116"><path d="M50 3 94 17v38c0 28-18 46-44 58C24 101 6 83 6 55V17Z" fill="#ffb81c" stroke="#030717" stroke-width="5"/><path d="M50 15 84 26v29c0 22-13 36-34 46-21-10-34-24-34-46V26Z" fill="#1b3fa0" stroke="#030717" stroke-width="3"/><path d="m32 57 13 13 24-27" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div></section>'
            body = f'<div class="pagehead">{sectitle(title, ballz=False)}</div>{inav}{extra}<div class="prose">{content}{rev}</div>'
            write(path, page(L, '', path, title, ("O que o PRO Dragon Hub guarda, o que não guarda e como apagar a sua conta." if pt else "What PRO Dragon Hub keeps, what it does not and how to delete your account."), body, po[key], None)); continue
        if key in ('editorial', 'terms', 'copyright'):
            ds = {'editorial': ('Como o PRO Dragon Hub escolhe, confere e corrige o que publica.', 'How PRO Dragon Hub chooses, checks and corrects what it publishes.'), 'terms': ('Regras de uso do site e da comunidade do PRO Dragon Hub.', 'Rules for using the PRO Dragon Hub site and community.'), 'copyright': ('De quem são as imagens e como pedir a remoção de um conteúdo.', 'Who owns the images and how to ask for content to be removed.')}[key][li]
            write(path, page(L, '', path, title, ds, f'<div class="pagehead">{sectitle(title, ballz=False)}</div>{inav}<div class="prose">{content}{rev}</div>', po[key], None)); continue
        if key == 'contact':
            body = (f'<div class="pagehead">{sectitle(title, ballz=False)}</div>{inav}<div class="sp-ja panel"><p><b>{"Quer uma resposta agora?" if L == "pt" else "Want an answer right now?"}</b> {"O assistente resolve dúvidas de conta, pontos, quiz e Arena." if L == "pt" else "The assistant answers questions about accounts, points, quizzes and the Arena."}</p><button type="button" class="cta" data-suporte>{"Abrir o suporte" if L == "pt" else "Open support"}</button></div>{correios(L == "pt")}<form class="authform cont panel" data-cont novalidate><fieldset><legend>{"Sobre o que é a mensagem?" if pt else "What is your message about?"}</legend><div class="cont-a">' + ''.join(f'<label><input type="radio" name="as" value="{k_}"><span><b>{e(t_[li])}</b><small>{e(d_[li])}</small></span></label>' for k_, t_, d_ in INS.ASSUNTOS)
              + f'<a href="{r}{p["ads"]}#contato"><b>{"Parceria" if pt else "Partnership"}</b><small>{"Vai para a página de Parcerias" if pt else "Goes to the Partnerships page"}</small></a></div></fieldset><label for="co-c">{"E-mail ou WhatsApp para a resposta" if pt else "Email or WhatsApp for the reply"}</label><input id="co-c" type="text" maxlength="120" autocomplete="email"><label for="co-p">{"Página (se for sobre uma)" if pt else "Page (if it is about one)"}</label><input id="co-p" type="text" maxlength="300" placeholder="{"Cole o link aqui" if pt else "Paste the link here"}"><label for="co-x">{"Mensagem" if pt else "Message"}</label><textarea id="co-x" rows="6" maxlength="2000"></textarea><div class="vh" aria-hidden="true"><label>Site<input type="text" tabindex="-1" autocomplete="off" data-mel></label></div><button type="submit" class="cta">{"Enviar mensagem" if pt else "Send message"}</button><p class="cmsg" role="status"></p></form>')
            write(path, page(L, '', path, title, ("Fale com a equipe do PRO Dragon Hub: sugestão, correção, conta ou pedido de remoção." if pt else "Contact the PRO Dragon Hub team: suggestions, corrections, account or removal requests."), body, po[key], None)); continue
        if key == 'about':
            title_ = title
            sobre = (f'<dl class="snum panel">' + ''.join(f'<div><dt>{e(x["n"])}</dt><dd>{e(x["subs"])}</dd><dd class="s">{"inscritos no YouTube" if pt else "YouTube subscribers"}</dd></div>' for x in (CANAIS['pt'], CANAIS['en'])) + f'<div hidden><dt>{"Comunidade" if pt else "Community"}</dt><dd data-membros></dd><dd class="s">{"contas criadas no site" if pt else "accounts on the site"}</dd></div></dl>')
            hist = f'<section class="hist">{sectitle("A história até aqui" if pt else "The story so far", ballz=False)}<ol>' + ''.join(f'<li><span>{e(a_)}</span><h3>{e(b_)}</h3><p>{e(c_)}</p></li>' for a_, b_, c_ in INS.HISTORIA[li]) + '</ol></section>'
        if key == 'ads':
            cn = [CANAIS['pt'], CANAIS['en']]; li = 0 if pt else 1
            body = (f'<div class="pagehead">{sectitle(title, ballz=False)}</div>{inav}<section class="parh"><div><h2>{"A sua marca na frente de quem vive Dragon Ball" if pt else "Your brand in front of Dragon Ball fans"}</h2><p>{"São dois canais no YouTube e um portal com notícias, quizzes, jogos e comunidade, em português e inglês." if pt else "Two YouTube channels and a portal with news, quizzes, games and a community, in Portuguese and English."}</p></div><dl>' + ''.join(f'<div><dt>{e(x["n"])}</dt><dd>{e(x["subs"])}</dd><dd class="s">{"inscritos no YouTube" if pt else "YouTube subscribers"}</dd></div>' for x in cn) + f'</dl><p class="crow parh-k"><a class="cta" href="{r}assets/{"midia-kit-pro-dragon-hub.pdf" if pt else "media-kit-pro-dragon-hub.pdf"}" target="_blank" rel="noopener" type="application/pdf">{"Baixar o mídia kit (PDF)" if pt else "Download the media kit (PDF)"}</a></p></section>'
              + f'<section>{sectitle("O que dá para fazer juntos" if pt else "What we can do together", ballz=False)}<ul class="parf">' + ''.join(f'<li class="panel"><h3>{e(t_[li])}</h3><p>{e(d_[li])}</p></li>' for _, t_, d_ in FORMATOS) + '</ul></section>'
              + f'<section class="parp panel" id="contato"><div><h2>{"Conte a sua ideia" if pt else "Tell us your idea"}</h2><p>{"A equipe lê e responde no contato que você deixar. Preço e prazo dependem do formato." if pt else "The team reads it and replies to the contact you leave. Price and timing depend on the format."}</p><p>{"Todo conteúdo pago sai marcado como publicidade. Não divulgamos apostas, pirataria nem produto falsificado." if pt else "All paid content is labelled as advertising. We do not promote gambling, piracy or counterfeit products."}</p></div><form class="authform" data-parc novalidate><label for="pa-n">{"Seu nome" if pt else "Your name"}</label><input id="pa-n" type="text" maxlength="80" autocomplete="name"><label for="pa-m">{"Marca ou empresa" if pt else "Brand or company"}</label><input id="pa-m" type="text" maxlength="80" autocomplete="organization"><label for="pa-c">{"E-mail ou WhatsApp" if pt else "Email or WhatsApp"}</label><input id="pa-c" type="text" maxlength="120" autocomplete="email"><fieldset><legend>{"O que interessa" if pt else "What you are interested in"}</legend>' + ''.join(f'<label class="ldchk"><input type="checkbox" value="{k_}"> <span>{e(t_[li])}</span></label>' for k_, t_, _ in FORMATOS) + f'</fieldset><label for="pa-x">{"Mensagem" if pt else "Message"}</label><textarea id="pa-x" rows="4" maxlength="1500"></textarea><div class="vh" aria-hidden="true"><label>Site<input type="text" tabindex="-1" autocomplete="off" data-mel></label></div><button type="submit" class="cta">{"Enviar proposta" if pt else "Send proposal"}</button><p class="cmsg" role="status"></p></form></section>')
            write(path, page(L, '', path, title, ("Anuncie e faça parcerias com o PRO Dragon Hub e os canais Rafa PRO e PRO English." if pt else "Advertise and partner with PRO Dragon Hub and the PRO English and Rafa PRO channels."), body, po[key], None)); continue
        if key == 'about':
            li = 0 if L == 'pt' else 1
            def pessoa(x):
                img = canal_img(L, r, 96, '', True) if x.get('foto') == 'avatar' else f'<img src="{x["foto"]}" alt="" width="96" height="96">' if x.get('foto') else f'<span class="mono small" aria-hidden="true" style="--c:#1b3fa0"><span>{e(x["iniciais"])}</span></span>'
                nome = e(x['nome'] if L == 'pt' else x['nome'].replace('Rafa PRO', 'PRO English')); perf = f"{r}{p['profile']}?u={x['perfil']}" if x.get('perfil') else ''
                if x.get('cargo'): img = f'<span class="mold m-{x["cargo"]} pmold">{img}</span>'
                if perf: img = f'<a class="pfoto" href="{perf}" tabindex="-1" aria-hidden="true">{img}</a>'; nome = f'<a class="pnome" href="{perf}">{nome}</a>'
                links = ([(('Perfil no PRO Dragon Hub' if L == 'pt' else 'PRO Dragon Hub profile'), perf, '')] if perf else []) + [(t_, u, ' target="_blank" rel="noopener"') for t_, u in x.get('links', [])]
                return f'<article class="person{" com" if x.get("cargo") else ""}">{img}<div><h3>{nome}</h3><p class="role">{e(x["papel"][li])}</p><p>{e(x["bio"][li])}</p>' + ''.join(f'<a href="{e(u)}"{ex_}>{e(t_)}</a>' for t_, u, ex_ in links) + '</div></article>'
            team = ''.join(pessoa(x) for x in EQUIPE)
            extra = f'<section class="team"><h2>{"Quem faz o PRO Dragon Hub" if L == "pt" else "Who makes PRO Dragon Hub"}</h2>{team}</section>'
            extra += ('<section class="prose" id="acessibilidade"><h2>Acessibilidade</h2><p>Queremos que todo fã consiga usar o site, inclusive quem é cego, surdo, tem baixa visão ou dificuldade de leitura. Por isso:</p><ul><li>Toda página pode ser <b>ouvida</b>. O player mostra o tempo, deixa pausar e continuar de onde parou, voltar ou avançar um trecho e mudar a velocidade. Também dá para tocar em qualquer parágrafo para ouvir a partir dele. O trecho lido fica destacado no texto.</li><li>As páginas em português podem ser <b>traduzidas para Libras</b> pelo VLibras, o tradutor do governo federal. O botão "Ver em Libras" faz o intérprete sinalizar a matéria inteira, parágrafo por parágrafo.</li><li>No painel de acessibilidade dá para ligar <b>legendas</b> em todos os vídeos, quando o YouTube tem legenda.</li><li>Também dá para <b>aumentar o texto</b>, usar uma <b>fonte de leitura fácil</b>, deixar o texto mais <b>espaçado</b>, <b>destacar os links</b>, ligar o <b>alto contraste</b> e <b>pausar as animações</b>. O site lembra a sua escolha neste aparelho.</li><li>O site funciona com leitores de tela e só com o teclado, e respeita a configuração de reduzir movimento do seu aparelho.</li></ul><p>Encontrou alguma barreira? Fale com a gente pela página de contato.</p></section>'
                      if L == 'pt' else '<section class="prose" id="acessibilidade"><h2>Accessibility</h2><p>We want every fan to be able to use this site, including people who are blind, deaf, have low vision or find reading hard. That is why:</p><ul><li>Every page can be <b>listened to</b>. The player shows the time, lets you pause and pick up where you stopped, go back or forward one passage and change the speed. You can also tap any paragraph to listen from there. The passage being read is highlighted in the text.</li><li>In the accessibility panel you can turn on <b>captions</b> for every video, when YouTube has them.</li><li>You can also <b>enlarge text</b>, use an <b>easy-read font</b>, add <b>wider spacing</b>, <b>highlight links</b>, switch on <b>high contrast</b> and <b>pause animations</b>. The site remembers your choice on this device.</li><li>The site works with screen readers and the keyboard alone, and respects your device\'s reduced motion setting.</li></ul><p>Found a barrier? Tell us through the contact page.</p></section>')
        if key == 'delconta': sobre = hist = ''
        write(path, page(L, 'about' if key == 'about' else '', path, title, title, f'<div class="pagehead">{sectitle(title, ballz=False)}</div>{inav}{sobre}<div class="prose">{content}</div>{hist}{extra}', po[key]))

POS = {'goku': '74% 40%', 'vegeta': '80% 40%', 'beerus': '88% 45%', 'whis': '52% 40%', 'freeza': '55% 40%', 'zeno': '68% 40%', 'daishinkan': '30% 40%', 'gohan': '40% 30%', 'gogeta': '38% 30%', 'caulifla': '35% 40%', 'vegetto': '22% 45%', 'broly': '18% 40%', 'majin-boo': '42% 30%', 'gomah': '62% 30%', 'shenlong': '82% 40%'}
POS.update({k_: v_[1] for k_, v_ in FOTO_DBS.items()})

INFO = {
 'pt': [
  ('about', 'Sobre o PRO Dragon Hub', '<p>O PRO Dragon Hub é o portal de fãs dos canais <a href="https://www.youtube.com/@rafapro1">Rafa PRO</a> e <a href="https://www.youtube.com/@proenglish1">PRO English</a>, que somam mais de 640 mil inscritos falando de Dragon Ball todos os dias.</p><p>Aqui cada vídeo vira uma matéria escrita, com resumo, os momentos principais e o vídeo completo para assistir. Notícias de anime, mangá e jogos entram com fonte. Teorias aparecem sempre marcadas como teoria, e histórias criadas por fãs, sempre marcadas como história de fã.</p><h2>Independente</h2><p>Não temos ligação com a Toei Animation, a Shueisha, a Bird Studio ou a Bandai Namco. Dragon Ball e seus personagens pertencem aos seus donos.</p>'),
  ('privacy', 'Política de privacidade', '<p>Esta política explica como o PRO Dragon Hub trata dados de quem visita o site.</p><h2>Cookies e anúncios</h2><p>O site pode exibir anúncios do Google AdSense. O Google e seus parceiros usam cookies para mostrar anúncios com base em visitas anteriores a este e a outros sites. Você pode desativar a publicidade personalizada em <a href="https://adssettings.google.com">adssettings.google.com</a>. Mais detalhes em <a href="https://policies.google.com/technologies/ads">policies.google.com/technologies/ads</a>.</p><h2>Vídeos do YouTube</h2><p>Os vídeos usam o modo de privacidade aprimorada do YouTube (youtube-nocookie.com) e só carregam quando você clica para assistir.</p><h2>Medição de audiência</h2><p>Podemos usar ferramentas de estatística para contar visitas de forma agregada, sem identificar pessoas. Contamos também quantos cliques e plays vão para o YouTube por dia, sem guardar quem clicou.</p><h2>Imagens, prints e propostas</h2><p>Imagem postada na comunidade é pública e pode ser apagada por você. O print enviado para pedir o selo de assinante só é visto pela equipe e é apagado depois da conferência. O que você escreve no formulário de parcerias só é lido pela equipe. Quando uma conta é suspensa, guardamos o motivo e o prazo.</p><h2>Comunidade, comentários e perfis</h2><p>Para comentar, publicar teorias e entrar no ranking, você cria uma conta com o seu e-mail (ou com o Google, quando estiver disponível). Guardamos o e-mail para o login e o que você publica: apelido, avatar, bio, comentários, teorias, votos, notas do teste e pontos. Apelido, avatar, bio, publicações e pontos ficam visíveis para outros fãs. O e-mail nunca aparece no site.</p><p>Esses dados ficam no Supabase, serviço de banco de dados usado pelo site, em servidores em São Paulo. Não vendemos nem repassamos seus dados. Quem tem menos de 13 anos só pode participar com a autorização dos responsáveis.</p><p>Para o convite de amigos valer só uma vez, guardamos no navegador um número aleatório que identifica o aparelho, sem ligação com o modelo, o endereço de internet ou a sua localização. Ele fica no banco junto com a conta e ninguém vê.</p><p>Para corrigir ou apagar sua conta e tudo o que você publicou, fale com a gente pela página de contato.</p><h2>Seus direitos</h2><p>Pela LGPD, você pode pedir informações sobre dados ou a exclusão deles pela página de contato.</p>'),
  ('contact', 'Contato', '<p>Para sugestão de pauta, correção de matéria ou parceria, use o e-mail comercial que está na aba <b>Sobre</b> do canal <a href="https://www.youtube.com/@rafapro1/about">Rafa PRO no YouTube</a>.</p><p>Encontrou um erro numa matéria? Diga qual é a página e o que está errado que a gente corrige.</p>'),
  ('ads', 'Parcerias', '<p>O PRO Dragon Hub fala com o público dos canais Rafa PRO (cerca de 470 mil inscritos, em português) e PRO English (cerca de 171 mil, em inglês): fãs de Dragon Ball, anime, mangá e games.</p><h2>Formatos</h2><ul><li>Matéria patrocinada, sempre com o selo "Publi"</li><li>Banner no portal</li><li>Menção em vídeo dos canais</li><li>Pacotes que juntam site e vídeo</li></ul><p>Fale com a gente pelo e-mail comercial na aba Sobre do <a href="https://www.youtube.com/@rafapro1/about">canal Rafa PRO</a>.</p>'),
  ('editorial', 'Política editorial', '<p>O PRO Dragon Hub é feito pela equipe dos canais Rafa PRO e PRO English, que falam de Dragon Ball todos os dias no YouTube. Esta página explica como escolhemos, checamos e corrigimos o que publicamos.</p><h2>De onde vêm as notícias</h2><p>Notícias saem de fontes oficiais, como a Toei Animation, a Shueisha, a V Jump, a Bandai Namco e o site oficial de Dragon Ball, ou de veículos especializados que citam essas fontes. Toda notícia traz os links das fontes no fim da matéria.</p><h2>Confirmado, vazamento e teoria</h2><p>Separamos sempre o que é oficial do que não é. Vazamentos aparecem como vazamento, teorias aparecem com o selo de teoria e histórias criadas por fãs aparecem com o aviso de história de fã. Nada disso é apresentado como fato.</p><h2>Matérias feitas a partir dos vídeos</h2><p>Muitas matérias resumem análises dos nossos vídeos. Elas mostram o vídeo completo, os momentos principais e o que é opinião do canal.</p><h2>Correções</h2><p>Se encontrarmos um erro, corrigimos a matéria e, quando a correção muda o sentido do texto, avisamos no próprio texto. Viu algo errado? Use a página de contato.</p><h2>Publicidade e afiliados</h2><p>O site pode exibir anúncios e links de afiliado, sempre identificados. Anunciantes não decidem o que publicamos.</p>'),
  ('terms', 'Termos de uso', '<p>O conteúdo do PRO Dragon Hub é informativo e feito por fãs. Opiniões e teorias são dos canais e aparecem marcadas como tal.</p><p>Os textos do portal podem ser citados com link para a matéria original. Vídeos são exibidos pelo player oficial do YouTube.</p><p>Podemos atualizar estes termos a qualquer momento. A versão em vigor é sempre a publicada nesta página.</p>'),
  ('delconta', 'Excluir a minha conta', '<div class="exc"><div><h2>Com a sua conta aberta</h2><p>Entre no site, abra as Configurações do seu perfil e toque em <b>Quero apagar a conta</b>. Some na hora.</p><p><a class="cta" href="{perfil}#apagar">Ir para o meu perfil</a></p></div><div><h2>Sem conseguir entrar</h2><p>Mande o pedido por aqui, com o e-mail da conta e o seu apelido. A equipe confere que a conta é sua e apaga.</p><p><a class="cta ghost" href="{contato}?assunto=conta">Pedir a exclusão</a></p></div></div><h2>O que é apagado</h2><p>O e-mail, o login, o guerreiro, os pontos, as conquistas, os amigos, as lutas, os comentários, as teorias, os posts com as respostas e as imagens que você publicou. Não tem como desfazer.</p><h2>O que pode continuar guardado</h2><p>As mensagens que você mandou pelo formulário de contato, sem ligação com a conta. E, se um aparelho foi bloqueado por abuso, só o número aleatório dele.</p><p>Vale para a conta do PRO Dragon Hub no site e no aplicativo. Os detalhes estão na <a href="{privacidade}">política de privacidade</a>.</p>'),
  ('copyright', 'Direitos autorais', '<p>Dragon Ball, Dragon Ball Z, GT, Super, Daima e todos os personagens pertencem a Bird Studio/Shueisha e Toei Animation. Os jogos pertencem à Bandai Namco.</p><p>As imagens das matérias são as capas dos vídeos dos próprios canais ou material oficial de divulgação, sempre com crédito. Algumas fichas de personagem usam artes de fã da equipe do canal, e isso aparece escrito na página. Se você é dono de algum conteúdo e quer que ele seja removido, escreva pelo e-mail da página de contato que retiramos rapidamente.</p>'),
 ],
 'en': [
  ('about', 'About PRO Dragon Hub', '<p>PRO Dragon Hub is the fan site of the <a href="https://www.youtube.com/@proenglish1">PRO English</a> and <a href="https://www.youtube.com/@rafapro1">Rafa PRO</a> channels, with over 640K subscribers combined talking Dragon Ball every day.</p><p>Every video becomes a written story here, with a summary, the key moments and the full video to watch. Anime, manga and game news always come with a source. Theories are always labeled as theories, and fan-made stories are always labeled as fan stories.</p><h2>Independent</h2><p>We are not affiliated with Toei Animation, Shueisha, Bird Studio or Bandai Namco. Dragon Ball and its characters belong to their owners.</p>'),
  ('privacy', 'Privacy policy', '<p>This policy explains how PRO Dragon Hub handles visitor data.</p><h2>Cookies and ads</h2><p>The site may show Google AdSense ads. Google and its partners use cookies to serve ads based on previous visits to this and other sites. You can turn off personalized ads at <a href="https://adssettings.google.com">adssettings.google.com</a>. More at <a href="https://policies.google.com/technologies/ads">policies.google.com/technologies/ads</a>.</p><h2>YouTube videos</h2><p>Videos use YouTube’s privacy-enhanced mode (youtube-nocookie.com) and only load when you click to watch.</p><h2>Audience measurement</h2><p>We may use analytics tools to count visits in aggregate, without identifying anyone.</p><h2>Community, comments and profiles</h2><p>To comment, post theories and join the ranking, you create an account with your email (or with Google, when available). We keep the email for sign-in and what you post: nickname, avatar, bio, comments, theories, votes, quiz scores and points. Nickname, avatar, bio, posts and points are visible to other fans. Your email never shows on the site.</p><p>This data is stored on Supabase, the database service the site uses, on servers in São Paulo, Brazil. We do not sell or share your data. Anyone under 13 may only take part with permission from a parent.</p><p>So that friend invites count only once, we keep a random number in your browser that identifies the device, with no link to its model, internet address or your location. It is stored with the account and nobody sees it.</p><p>To fix or delete your account and everything you posted, reach us through the contact page.</p><h2>Images, screenshots and proposals</h2><p>Images posted in the community are public and you can delete them. The screenshot sent to request the member badge is seen only by the team and deleted after the check. What you write in the partnership form is read only by the team. We count how many clicks and plays go to YouTube each day without storing who clicked. When an account is suspended, we keep the reason and the length.</p><h2>Your rights</h2><p>You can ask about your data or request its deletion through the contact page.</p>'),
  ('contact', 'Contact', '<p>For story tips, corrections or partnerships, use the business email listed on the <b>About</b> tab of the <a href="https://www.youtube.com/@proenglish1/about">PRO English YouTube channel</a>.</p><p>Spotted a mistake in a story? Tell us the page and what’s wrong and we’ll fix it.</p>'),
  ('ads', 'Partnerships', '<p>PRO Dragon Hub reaches the audience of PRO English (about 171K subscribers, in English) and Rafa PRO (about 470K, in Portuguese): fans of Dragon Ball, anime, manga and games.</p><h2>Formats</h2><ul><li>Sponsored stories, always labeled "Sponsored"</li><li>Site banners</li><li>Mentions in channel videos</li><li>Packages that combine site and video</li></ul><p>Reach us through the business email on the About tab of the <a href="https://www.youtube.com/@proenglish1/about">PRO English channel</a>.</p>'),
  ('editorial', 'Editorial policy', '<p>PRO Dragon Hub is made by the team behind the PRO English and Rafa PRO channels, who talk Dragon Ball every day on YouTube. This page explains how we choose, check and correct what we publish.</p><h2>Where the news comes from</h2><p>News comes from official sources such as Toei Animation, Shueisha, V Jump, Bandai Namco and the official Dragon Ball site, or from specialist outlets that cite those sources. Every news story lists its sources at the end.</p><h2>Confirmed, leak or theory</h2><p>We always separate what is official from what is not. Leaks are labeled as leaks, theories carry the theory label and fan-made stories carry the fan story notice. None of it is presented as fact.</p><h2>Stories based on our videos</h2><p>Many stories summarize analyses from our videos. They show the full video when it is in English, the key moments and what is the channel\'s opinion.</p><h2>Corrections</h2><p>If we find a mistake, we fix the story and, when the fix changes the meaning, we say so in the text. Spotted something wrong? Use the contact page.</p><h2>Ads and affiliates</h2><p>The site may show ads and affiliate links, always labeled. Advertisers do not decide what we publish.</p>'),
  ('terms', 'Terms of use', '<p>PRO Dragon Hub content is informational and fan-made. Opinions and theories belong to the channels and are labeled as such.</p><p>Our texts can be quoted with a link to the original story. Videos are shown through the official YouTube player.</p><p>We may update these terms at any time. The version in force is always the one on this page.</p>'),
  ('delconta', 'Delete my account', '<div class="exc"><div><h2>If you can sign in</h2><p>Sign in, open your profile Settings and tap <b>I want to delete my account</b>. It is gone right away.</p><p><a class="cta" href="{perfil}#apagar">Go to my profile</a></p></div><div><h2>If you cannot sign in</h2><p>Send the request here with your account email and nickname. The team checks that the account is yours and deletes it.</p><p><a class="cta ghost" href="{contato}?assunto=conta">Request deletion</a></p></div></div><h2>What is deleted</h2><p>Your email, sign-in, fighter, points, achievements, friends, fights, comments, theories, posts with their replies and the images you published. It cannot be undone.</p><h2>What may be kept</h2><p>Messages you sent through the contact form, no longer linked to the account. And, if a device was blocked for abuse, only its random number.</p><p>This covers your PRO Dragon Hub account on the website and in the app. Details are in the <a href="{privacidade}">privacy policy</a>.</p>'),
  ('copyright', 'Copyright', '<p>Dragon Ball, Dragon Ball Z, GT, Super, Daima and all characters belong to Bird Studio/Shueisha and Toei Animation. The games belong to Bandai Namco.</p><p>Story images are thumbnails from the channels’ own videos or official promotional material, always credited. Some character pages use fan art by the channel team, and the page says so. If you own any content and want it removed, write to the email on the contact page and we’ll take it down quickly.</p>'),
 ],
}

if __name__ == '__main__':
    if os.path.exists(OUT): shutil.rmtree(OUT)
    shutil.copytree(os.path.join(ROOT, 'static'), OUT)
    for L in ('pt', 'en'): build_lang(L)
    write('index.html', '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>PRO Dragon Hub: notícias, teorias e jogos de Dragon Ball</title><meta name="description" content="O portal de Dragon Ball dos canais Rafa PRO e PRO English: notícias, teorias, quiz, comunidade e a Arena, em português e inglês.">' + (f'<link rel="canonical" href="{DOMAIN}/pt/index.html"><link rel="alternate" hreflang="pt-BR" href="{DOMAIN}/pt/index.html"><link rel="alternate" hreflang="en" href="{DOMAIN}/en/index.html"><link rel="alternate" hreflang="x-default" href="{DOMAIN}/pt/index.html"><meta property="og:title" content="PRO Dragon Hub"><meta property="og:description" content="Notícias, teorias, quiz, comunidade e a Arena de Dragon Ball, em português e inglês."><meta property="og:type" content="website"><meta property="og:image" content="{DOMAIN}/assets/compartilhar-pt.jpg"><meta name="twitter:card" content="summary_large_image">' if DOMAIN else '') + VERIFY + '<meta http-equiv="refresh" content="0; url=pt/index.html"><script>location.replace((navigator.language||"").toLowerCase().indexOf("pt")===0?"pt/index.html":"en/index.html")</script></head><body><a href="pt/index.html">Português</a> · <a href="en/index.html">English</a></body></html>')
    write('404.html', page('pt', '', '404.html', 'Página não encontrada', 'Página não encontrada', f'<div class="pagehead">{sectitle("Essa página foi apagada pelo Zeno", ballz=False)}<p>O endereço não existe mais ou foi digitado errado. / This page doesn\'t exist.</p></div><p><a class="cta" href="pt/index.html">Voltar ao início{ARROW}</a> <a class="cta ghost" href="en/index.html">English</a></p><section style="margin-top:38px">{sectitle(S["pt"]["latestnews"])}<div class="cards">{"".join(art_card(a, "pt", "") for a in ART_L['pt'][:3])}</div></section>', 'en/index.html').replace('href="../','href="' + BASE_PATH).replace('src="../','src="' + BASE_PATH).replace('href="pt/','href="' + BASE_PATH + 'pt/').replace('href="en/','href="' + BASE_PATH + 'en/').replace('href="assets/','href="' + BASE_PATH + 'assets/').replace('src="assets/','src="' + BASE_PATH + 'assets/').replace('root:""','root:"' + BASE_PATH + '"').replace('srcset="assets/','srcset="' + BASE_PATH + 'assets/').replace("'assets/av/canion'","'" + BASE_PATH + "assets/av/canion'").replace('href="manifest','href="' + BASE_PATH + 'manifest'))
    write('ads.txt', '# Cole aqui a linha do AdSense: google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\n')
    urls = sorted(os.path.relpath(os.path.join(dp, f), OUT).replace(os.sep, '/') for dp, _, fs in os.walk(OUT) for f in fs
                  if f.endswith('.html') and f not in ('404.html', 'busca.html', 'search.html', 'perfil.html', 'profile.html', 'entrar.html', 'sign-in.html', 'painel.html', 'panel.html') and dp != OUT and 'quiz-relampago' not in dp and 'quick-quiz' not in dp)
    base = DOMAIN or 'https://SEU-DOMINIO.com'
    # data de verdade: a matéria usa a data dela; as outras páginas só entram com data quando mudam todo dia
    DT = {}
    for a_ in ART:
        for l_ in ('pt', 'en'): DT[P[l_]['art'].format(a_['slug'])] = (a_['date'], a_, l_)
    def url_(u):
        d_ = DT.get(u); dt_ = d_[0] if d_ else (TODAY.isoformat() if u in ('pt/index.html', 'en/index.html') else '')
        im_ = f'<image:image><image:loc>{e(thumb(imgid(d_[1], d_[2]), "maxresdefault"))}</image:loc></image:image>' if d_ else ''
        return f'<url><loc>{base}/{u}</loc>' + (f'<lastmod>{dt_[:10]}</lastmod>' if dt_ else '') + im_ + '</url>'
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' + ''.join(url_(u) for u in urls) + '</urlset>')
    # mapa de notícias do Google: só vale para matéria dos últimos 2 dias; se não houver nenhuma, ele não é criado
    rec_ = [(u, *DT[u]) for u in urls if u in DT and DT[u][1]['tipo'] != 'guia' and 0 <= (TODAY - datetime.date.fromisoformat(DT[u][0][:10])).days <= 2]
    if rec_:
        write('sitemap-noticias.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' + ''.join(f'<url><loc>{base}/{u}</loc><news:news><news:publication><news:name>PRO Dragon Hub</news:name><news:language>{l_}</news:language></news:publication><news:publication_date>{d_[:10]}</news:publication_date><news:title>{e(a_[l_]["titulo"])}</news:title></news:news></url>' for u, d_, a_, l_ in rec_) + '</urlset>')
    write('robots.txt', ''.join(f'User-agent: {b_}\n' for b_ in ('GPTBot', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'ClaudeBot', 'anthropic-ai', 'Bytespider', 'meta-externalagent', 'Diffbot', 'omgili', 'ImagesiftBot', 'DataForSeoBot', 'HTTrack', 'WebCopier', 'WebZIP', 'WebReaper', 'SiteSnagger', 'TeleportPro', 'Offline Explorer', 'Wget')) + f'Disallow: /\n\nUser-agent: *\nAllow: /\nSitemap: {base}/sitemap.xml\n' + (f'Sitemap: {base}/sitemap-noticias.xml\n' if rec_ else ''))
    # pergunta do dia em RSS, a mesma da comunidade. O bot do Discord lê e posta depois das 9h de Brasília
    ag_ = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))); u_ = ag_.date() if ag_.hour >= 9 else ag_.date() - datetime.timedelta(days=1)
    for l_ in ('pt', 'en'):
        it_ = []
        for k_ in range(3):
            d_ = u_ - datetime.timedelta(days=k_); q_ = PERGUNTAS[(d_ - datetime.date(1970, 1, 1)).days % len(PERGUNTAS)][0 if l_ == 'pt' else 1]
            lk_ = f'{base}/{P[l_]["community"]}?utm_source=discord&amp;dia={d_.isoformat()}#pergunta'
            it_.append(f'<item><title>{e(q_)}</title><link>{lk_}</link><guid isPermaLink="false">pergunta-{l_}-{d_.isoformat()}</guid><pubDate>{d_.strftime("%a, %d %b %Y")} 12:00:00 GMT</pubDate><description>{"Responda aqui no canal. No site a resposta vale pontos no ranking." if l_ == "pt" else "Answer here in the channel. On the site your answer earns ranking points."}</description></item>')
        write(f'pergunta-{l_}.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>{"Pergunta do dia" if l_ == "pt" else "Question of the day"}</title><link>{base}/{P[l_]["community"]}</link><description>PRO Dragon Hub</description><language>{"pt-br" if l_ == "pt" else "en"}</language>' + ''.join(it_) + '</channel></rss>')
    # gabarito da trilha para colar no SQL Editor do Supabase
    if GABARITO:
      with open(os.path.join(ROOT, '..', 'privado', 'quiz-gabarito.sql'), 'w', encoding='utf-8') as fh:
        fh.write('-- Gabarito da Trilha do Guerreiro. Gerado pelo build: rode no SQL Editor do Supabase sempre que entrar matéria nova.\n')
        fh.write('insert into public.quiz_gabarito (pagina, idx, correta) values\n' + ',\n'.join(f"  ('{pg}', {k}, {c})" for pg, k, c in GABARITO) + '\non conflict (pagina, idx) do update set correta = excluded.correta;\n')
    n = sum(len(f) for _, _, f in os.walk(OUT))
    # conferência: nenhuma foto repetida na mesma página
    rep = []
    for root_, _, fs in os.walk(OUT):
        for fn in fs:
            if not fn.endswith('.html'): continue
            h = open(os.path.join(root_, fn), encoding='utf-8').read()
            if '<main' not in h: continue
            m = h[h.index('<main'):h.index('</main>')]
            m = re.sub(r'data-(?:video|hq2?)="[^"]*"', '', m)
            ids = [gid(i) for i in re.findall(r'vi/([A-Za-z0-9_-]{11})/(?!hq[123])', m)]
            if len(ids) != len(set(ids)): rep.append(fn)
    if rep: print('AVISO: foto repetida em', rep)
    # aplicativo instalável: manifesto e página para quando faltar internet (nada do site fica guardado, para nunca mostrar versão velha)
    open(os.path.join(OUT, 'manifest.webmanifest'), 'w', encoding='utf-8').write(json.dumps(dict(name='PRO Dragon Hub', short_name='Dragon Hub', description='Notícias, quizzes e comunidade de Dragon Ball', id='pro-dragon-hub', lang='pt-BR', categories=['entertainment', 'games', 'news'], start_url='./', scope='./', display='standalone', background_color='#07070b', theme_color='#07070b', icons=[dict(src='assets/' + a_ + '?v=dh1', sizes=t_, type='image/png', purpose=u_) for a_, t_, u_ in (('icone-192.png', '192x192', 'any'), ('icone-512.png', '512x512', 'any'), ('icone-mascara-512.png', '512x512', 'maskable'))]), ensure_ascii=False))
    open(os.path.join(OUT, 'sem-internet.html'), 'w', encoding='utf-8').write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem internet | PRO Dragon Hub</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:14px;padding:24px;background:#0B1026;color:#f5f8ff;font:17px/1.5 Arial,sans-serif;text-align:center}h1{margin:0;color:#FFB81C}button{justify-self:center;padding:12px 22px;border:0;background:#FF6B00;color:#030717;font:700 17px Arial;cursor:pointer}</style><h1>Sem internet</h1><p>Confira a conexão e tente de novo.<br>You are offline. Check your connection and try again.</p><button onclick="location.reload()">Tentar de novo / Retry</button></html>')
    shutil.copy(os.path.join(ROOT, 'static', 'sw.js'), os.path.join(OUT, 'sw.js'))
    if NA_CF:
        open(os.path.join(OUT, '_headers'), 'w').write(CABECALHOS)
        os.makedirs(os.path.join(OUT, '.well-known'), exist_ok=True)
        vence = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=330)).strftime('%Y-%m-%dT00:00:00Z')
        open(os.path.join(OUT, '.well-known', 'security.txt'), 'w').write((f'Contact: mailto:contato@{CORREIO}\n' if CORREIO else '') + f'Contact: {DOMAIN}/{P["pt"]["contact"]}\nExpires: {vence}\nPreferred-Languages: pt, en\nCanonical: {DOMAIN}/.well-known/security.txt\n')
    if NA_CF:   # a hospedagem serve /pt/arena no lugar de /pt/arena.html: o endereço oficial já sai no formato final, sem redirecionar
        limpo = re.compile(re.escape(DOMAIN) + r'/([\w/-]*?)(index)?\.html(?=[#?"\'<&\s]|$)')
        for d_, _, fs_ in os.walk(OUT):
            for f_ in fs_:
                if not f_.endswith(('.html', '.xml', '.txt')): continue
                c_ = os.path.join(d_, f_); a_ = open(c_, encoding='utf-8').read(); b_ = limpo.sub(lambda m: DOMAIN + '/' + m.group(1), a_)
                if a_ != b_: open(c_, 'w', encoding='utf-8').write(b_)
    enxuga()
    open(os.path.join(OUT, 'assets', 'versao.json'), 'w').write(json.dumps({'v': VER}))
    print('ok', n, 'arquivos;', len(ART), 'matérias;', len(VIDEOS['pt']), 'vídeos PT;', len(VIDEOS['en']), 'vídeos EN;', len(SHORTS['pt']), 'shorts PT;', len(SHORTS['en']), 'shorts EN;', len(urls), 'no sitemap;', DOMAIN or 'sem domínio')
