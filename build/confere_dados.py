"""Confere o que veio da etapa que fala com o YouTube antes de guardar no repositório e usar no site.
Só entra texto simples nos formatos esperados; qualquer coisa fora disso fica com o valor que já estava."""
import json, os, re, sys

AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data'); DE = sys.argv[1]
ID = re.compile(r'[\w-]{11}'); DATA = re.compile(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+\-Z][\d:]*')
ler = lambda p: json.load(open(p, encoding='utf-8'))
antigo = ler(os.path.join(AQUI, 'catalogo.json'))
limpo = lambda t: isinstance(t, str) and 0 < len(t) <= 300 and not re.search(r'[<>\x00-\x08\x0b-\x1f]', t)

try:
    novo = ler(os.path.join(DE, 'catalogo.json')); velhos = {v['youtube_id']: v for v in antigo['videos']}; lista = []; fora = 0
    for v in novo['videos']:
        ok = isinstance(v, dict) and ID.fullmatch(str(v.get('youtube_id', ''))) and v.get('canal') in ('Rafa PRO', 'PRO English') and v.get('formato') in ('video', 'short')
        if ok and v['youtube_id'] in velhos and v == velhos[v['youtube_id']]: lista.append(v); continue   # não mudou
        if ok and limpo(v.get('titulo_no_youtube')) and set(v) <= {'canal', 'youtube_id', 'titulo_no_youtube', 'formato', 'tipo_sugerido', 'serie', 'personagens', 'materia_pronta', 'par_no_outro_canal'} | set(velhos.get(v['youtube_id'], {})) and all(isinstance(x, str) and re.fullmatch(r'[\w-]{1,30}', x) for x in v.get('personagens', [])) and re.fullmatch(r'\w{1,30}', str(v.get('tipo_sugerido'))) and re.fullmatch(r'[\w ]{1,30}', str(v.get('serie'))): lista.append(v)
        elif ok and v['youtube_id'] in velhos: lista.append(velhos[v['youtube_id']]); fora += 1
        else: fora += 1
    if len(lista) < len(antigo['videos']) * .9: raise ValueError(f'lista encolheu demais: {len(lista)} de {len(antigo["videos"])}')
    antigo['videos'] = lista; antigo.setdefault('datas', {}).update({k: d for k, d in novo.get('datas', {}).items() if ID.fullmatch(k) and DATA.fullmatch(str(d))})
    json.dump(antigo, open(os.path.join(AQUI, 'catalogo.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('catálogo conferido:', len(lista), 'vídeos,', fora, 'fora do formato')
except Exception as ex: print('catálogo recusado, fica o anterior:', ex)

try:
    c = ler(os.path.join(DE, 'canais.json')); s = {}
    for L in ('pt', 'en'):
        x = c.get(L) or {}; o = {}
        if re.fullmatch(r'[\d.,]{1,9}( mil| mi|K|M)?', str(x.get('subs', ''))): o['subs'] = x['subs']
        if re.fullmatch(r'https://yt3\.googleusercontent\.com/[\w-]+', str(x.get('banner', ''))): o['banner'] = x['banner']
        u = x.get('ultimo') or {}
        if ID.fullmatch(str(u.get('id', ''))) and limpo(u.get('t')): o['ultimo'] = {'id': u['id'], 't': u['t']}
        s[L] = o
    json.dump(s, open(os.path.join(AQUI, 'canais.json'), 'w', encoding='utf-8'), ensure_ascii=False); print('canais conferidos:', {k: list(v) for k, v in s.items()})
except Exception as ex: print('dados dos canais recusados:', ex)
