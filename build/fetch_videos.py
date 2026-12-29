"""Atualiza data/catalogo.json com os vídeos e os Shorts dos canais Rafa PRO e PRO English.

1. Tenta listar TODOS os vídeos de cada canal com o yt-dlp (sem chave de API).
2. Se o yt-dlp falhar, usa o feed RSS público do YouTube (traz os 15 mais recentes).
Vídeos que já estão no catálogo mantêm o tipo que tinham (inclusive correções feitas à mão).
"""
import json, os, re, subprocess, sys, urllib.request, xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.abspath(__file__))
CAT = os.path.join(ROOT, 'data', 'catalogo.json')
CHANNELS = [('Rafa PRO', '@rafapro1', 'UC7kgzE1jGr4htFEOuzeCQ1g'), ('PRO English', '@proenglish1', 'UC0CTzgFIVI_UQ2A6HstWJXQ')]
LANG = {'Rafa PRO': 'pt-BR', 'PRO English': 'en'}   # título no idioma do canal, não a tradução automática do YouTube

FORA = re.compile(r'naruto|itachi|kakashi|hinata|boruto|luffy|nami\b|robin|zoro|monkey d|sasuke|jiraiya|squid game|one piece|bleach|jujutsu|demon slayer', re.I)
EP = re.compile(r'(daima|heroes)\s+(episódio|episodio|episode)|episodio final|episode \d|opening|official trailer', re.I)
ANALISE = re.compile(r'explica|análise|analise|analysis|vazou|leak|#teorias|theory|teoria|trailer|bomba|next saga|notícia|news|cap[ií]tulo|chapter|remake|ep \d|epis[oó]dio \d+ ', re.I)
DB = re.compile(r'dragon ?ball|goku|vegeta|beerus|bills|whis|zeno|freeza|frieza|gohan|piccolo|daishinkan|shenlong|shenron|saiyajin|sayajin|saiyan|gogeta|vegetto|vegito|broly|cell|majin|buu|boo|trunks|bardock|kakarot|oozaru|hakaishin|zarama|zalama|arinsu|caulifla|daima|heroes', re.I)
CHARS = {'goku': r'goku|kakarot', 'vegeta': r'vegeta', 'beerus': r'beerus|bills', 'whis': r'whis', 'zeno': r'zeno|zen.oh|omni king',
         'daishinkan': r'daishinkan|grand priest|great priest|high priest', 'freeza': r'freeza|frieza', 'black-freeza': r'black fr',
         'gohan': r'gohan', 'zalama': r'zarama|zalama', 'arinsu': r'arinsu', 'caulifla': r'caulifla', 'shenlong': r'shenlong|shenron',
         'gogeta': r'gogeta', 'vegetto': r'vegetto|vegito', 'broly': r'broly', 'piccolo': r'piccolo', 'bardock': r'bardock', 'champa': r'champa',
         'gomah': r'gomah', 'majin-boo': r'\bboo\b|buu'}

def serie(t):
    tl = t.lower()
    if 'daima' in tl: return 'Daima'
    if 'heroes' in tl: return 'Heroes'
    if re.search(r'\bgt\b|dbgt', tl): return 'GT'
    return 'Super'

def tipo(t, formato='video'):
    if FORA.search(t) or not DB.search(t): return 'fora_do_tema'
    if formato == 'short': return 'short'
    if ANALISE.search(t): return 'analise_ou_noticia'
    if EP.search(t): return 'video_de_episodio'
    return 'historia_de_fa'

def by_ytdlp(handle, tab='videos', lang='en'):
    out = subprocess.run(['yt-dlp', '--flat-playlist', '--ignore-errors', '--extractor-args', f'youtube:lang={lang[:2]}',
                          '--add-header', f'Accept-Language:{lang}', '--print', '%(id)s\t%(title)s',
                          f'https://www.youtube.com/{handle}/{tab}'], capture_output=True, text=True, timeout=900)
    if not out.stdout.strip(): print(handle, tab, 'yt-dlp não trouxe nada:', out.stderr.strip()[-300:])
    rows = [l.split('\t', 1) for l in out.stdout.splitlines() if '\t' in l]
    return [(i, t) for i, t in rows if re.fullmatch(r'[\w-]{11}', i)]

def by_rss(cid):
    url = f'https://www.youtube.com/feeds/videos.xml?channel_id={cid}'
    xml = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()
    ns = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}
    return [(e.find('yt:videoId', ns).text, e.find('a:title', ns).text) for e in ET.fromstring(xml).findall('a:entry', ns)]

def canais():
    """Dados do cartão do canal: inscritos, banner e último vídeo de Dragon Ball. Se o YouTube não responder, o build usa os valores fixos."""
    out = {}
    for (canal, handle, cid), L in zip(CHANNELS, ('pt', 'en')):
        c = {}
        try:
            q = urllib.request.Request(f'https://www.youtube.com/{handle}?hl={"pt-BR" if L == "pt" else "en"}', headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': LANG[canal], 'Cookie': 'SOCS=CAI'})
            t = urllib.request.urlopen(q, timeout=30).read().decode('utf-8', 'ignore')
            m = re.search(r'"([\d.,]+)\s?(mil|mi|K|M|thousand|million)?(?: de)? (?:inscritos|subscribers)[",]', t)
            if m:
                u = {'mil': 'k', 'k': 'k', 'thousand': 'k', 'mi': 'm', 'm': 'm', 'million': 'm'}.get((m.group(2) or '').lower(), '')
                c['subs'] = (m.group(1).replace('.', ',') if u and L == 'pt' else m.group(1).replace(',', '.') if u else m.group(1)) + {'k': ' mil' if L == 'pt' else 'K', 'm': ' mi' if L == 'pt' else 'M', '': ''}[u]
            m = re.search(r'"(?:imageBannerViewModel|banner)":\{"(?:image|thumbnails)":.{0,300}?(https://yt3\.googleusercontent\.com/[^"=]+)=', t, re.S)
            if m: c['banner'] = m.group(1)
        except Exception as ex:
            print(canal, 'dados do canal falharam:', ex)
        try:
            xml = urllib.request.urlopen(urllib.request.Request(f'https://www.youtube.com/feeds/videos.xml?channel_id={cid}', headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()
            ns = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}
            for x in ET.fromstring(xml).findall('a:entry', ns):
                t = x.find('a:title', ns).text or ''; ln = x.find('a:link', ns)
                if '/shorts/' in (ln.get('href') if ln is not None else '') or '#short' in t.lower() or tipo(t) == 'fora_do_tema': continue
                c['ultimo'] = {'id': x.find('yt:videoId', ns).text, 't': t}; break
        except Exception as ex:
            print(canal, 'último vídeo falhou:', ex)
        out[L] = c; print(canal, c)
    json.dump(out, open(os.path.join(ROOT, 'data', 'canais.json'), 'w', encoding='utf-8'), ensure_ascii=False)

def datas():
    """Data de publicação dos vídeos que têm matéria, para o Google mostrar o vídeo na busca. Sem resposta do YouTube, tenta de novo na próxima vez."""
    d = json.load(open(CAT, encoding='utf-8')); q = d.setdefault('datas', {}); novos = 0
    ids = [v['youtube_id'] for v in d['videos'] if v.get('materia_pronta') and v['youtube_id'] not in q][:12]
    for i in ids:
        try:
            h = urllib.request.urlopen(urllib.request.Request(f'https://www.youtube.com/watch?v={i}', headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en', 'Cookie': 'SOCS=CAI'}), timeout=30).read().decode('utf-8', 'ignore')
            m = re.search(r'"(?:uploadDate|publishDate)":"(\d{4}-\d\d-\d\d[^"]*)"', h) or re.search(r'itemprop="(?:uploadDate|datePublished)" content="(\d{4}-\d\d-\d\d[^"]*)"', h)
            if m: q[i] = m.group(1); novos += 1
        except Exception as ex: print('data do vídeo', i, 'falhou:', ex)
    print('datas de vídeos:', len(q), 'guardadas,', novos, 'novas')
    if novos: json.dump(d, open(CAT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

def main():
    try: datas()
    except Exception as ex: print('datas:', ex)
    try: canais()
    except Exception as ex: print('cartão do canal:', ex)
    try:
        pub = json.load(open(os.path.join(ROOT, 'data', 'publicacao.json'), encoding='utf-8'))
    except Exception:
        pub = {}
    if not pub.get('novos_videos', True):
        print('Publicação de vídeos novos pausada (data/publicacao.json). Catálogo mantido como está.')
        return
    data = json.load(open(CAT, encoding='utf-8'))
    old = {v['youtube_id']: v for v in data['videos']}
    merged, added = [], 0
    for canal, handle, cid in CHANNELS:
        listing, shorts = [], []
        try:
            listing = by_ytdlp(handle, 'videos', LANG[canal])
            print(canal, 'yt-dlp vídeos:', len(listing))
        except Exception as ex:
            print(canal, 'yt-dlp falhou:', ex)
        try:
            shorts = by_ytdlp(handle, 'shorts', LANG[canal])
            print(canal, 'yt-dlp shorts:', len(shorts))
        except Exception as ex:
            print(canal, 'yt-dlp shorts falhou:', ex)
        if len(listing) < 10:
            try:
                listing = by_rss(cid); print(canal, 'rss:', len(listing))
            except Exception as ex:
                print(canal, 'rss falhou:', ex)
        seen = set()
        for formato, rows in (('video', listing), ('short', shorts)):
            for vid, title in rows:
                if vid in seen: continue
                seen.add(vid)
                if vid in old:
                    v = old[vid]   # mantém o título salvo (o YouTube pode devolver tradução automática)
                    if formato == 'short' and v.get('formato') != 'short':
                        v['formato'] = 'short'; v['tipo_sugerido'] = tipo(v['titulo_no_youtube'], 'short')
                else:
                    v = {'canal': canal, 'youtube_id': vid, 'titulo_no_youtube': title, 'formato': formato, 'tipo_sugerido': tipo(title, formato), 'serie': serie(title),
                         'personagens': [k for k, rx in CHARS.items() if re.search(rx, title, re.I)], 'materia_pronta': False, 'par_no_outro_canal': None}
                    added += 1
                v.setdefault('formato', 'video')
                merged.append(v)
        # mantém vídeos antigos que a listagem não trouxe (ex.: só veio o RSS)
        merged += [v for v in data['videos'] if v['canal'] == canal and v['youtube_id'] not in seen]
    data['videos'] = merged
    json.dump(data, open(CAT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('novos vídeos:', added, 'total:', len(merged))

if __name__ == '__main__':
    main()
