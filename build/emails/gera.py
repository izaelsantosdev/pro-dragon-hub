# Gera os e-mails do site a partir de textos.py.
# uso: python3 gera.py dominio.com   ->  pronto/supabase (os automáticos, para colar em Authentication > Emails) e pronto/central.json (os que a equipe envia)
import sys, os, re, json, shutil
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import textos as T
DOM = sys.argv[1] if len(sys.argv) > 1 else ''
BASE = f'https://{DOM}/' if DOM else 'https://izaelsantosdev.github.io/pro-dragon-hub/'
F = "font-family:Outfit,'Segoe UI',Helvetica,Arial,sans-serif"
ABRE = '{{ $en := false }}{{ with .Data }}{{ if eq (printf "%v" .lang) "en" }}{{ $en = true }}{{ end }}{{ end }}'
def pagina(id, x, li):
    """li: 0 português, 1 inglês, None os dois com a escolha feita pelo Supabase"""
    def d(p): return p[li] if li is not None else (p[0] if p[0] == p[1] else '{{ if $en }}' + p[1] + '{{ else }}' + p[0] + '{{ end }}')
    P = ''.join(f'<p style="margin:0 0 14px;{F};font-size:17px;line-height:26px;color:#d5d9e8">{d(p)}</p>' for p in x['ps']); b = ''; alt = ''
    if x['botao']:
        t, u = x['botao']; u = d(u)
        b = f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:14px 0 24px"><tr><td align="center" bgcolor="#ff9a2e" style="border-radius:14px"><a href="{u}" style="display:inline-block;padding:16px 30px;{F};font-size:17px;line-height:20px;font-weight:700;color:#14100a;text-decoration:none;border-radius:14px">{d(t)}</a></td></tr></table>'
        if 'ConfirmationURL' in u: alt = f'<p style="margin:16px 0 0;{F};font-size:13px;line-height:20px;color:#a9aec1">{d(("O botão não abriu? Copie e cole este endereço no navegador:", "Button not working? Copy and paste this address into your browser:"))}<br><a href="{u}" style="color:#ffb52e;word-break:break-all">{u}</a></p>'
    if id == 'codigo': b = f'<p style="margin:8px 0 22px;{F};font-size:36px;line-height:44px;font-weight:700;letter-spacing:8px;color:#ffb52e">{{{{ .Token }}}}</p>'
    o = f'<p style="margin:{0 if b else 6}px 0 0;{F};font-size:14px;line-height:22px;color:#a9aec1">{d(x["obs"])}</p>' if x['obs'] else ''
    pre = d(x['ps'][0] if x['ps'][0] is not T.OI else x['titulo']); pre = d(x['titulo']) if '<' in pre.replace('{{', '') and '<b' in pre else pre
    return f'''<!doctype html>
<html lang="{d(('pt-BR', 'en'))}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>{d(x['assunto'])}</title>
<style>:root{{color-scheme:dark}}@media(max-width:620px){{.cx{{width:100%!important}}.pd{{padding-left:22px!important;padding-right:22px!important}}.tt{{font-size:27px!important;line-height:33px!important}}}}</style></head>
<body style="margin:0;padding:0;background:#07080c" bgcolor="#07080c">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#07080c" style="background:#07080c"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" class="cx" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#12141d" style="width:600px;max-width:600px;background:#12141d;border-radius:22px;overflow:hidden">
<tr><td><a href="{d(T.SITE)}" style="display:block"><img src="%%BASE%%assets/email/{x['img']}.jpg" width="600" alt="PRO Dragon Hub" style="display:block;width:100%;height:auto;border:0;border-radius:22px 22px 0 0;{F};font-size:24px;font-weight:700;color:#ffb52e"></a></td></tr>
<tr><td class="pd" style="padding:26px 40px 36px">
<h1 class="tt" style="margin:0 0 14px;{F};font-size:32px;line-height:38px;font-weight:700;color:#f4f5fa">{d(x['titulo'])}</h1>
{P}
{b}
{o}{alt}
</td></tr></table>
<table role="presentation" class="cx" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px"><tr><td class="pd" style="padding:20px 40px 8px;{F};font-size:12px;line-height:19px;color:#8f95a9">%%FALA{'' if li is None else li}%%{d(('Site feito por fãs, sem ligação oficial com Dragon Ball.', 'Made by fans, not officially affiliated with Dragon Ball.'))}</td></tr></table>
</td></tr></table></body></html>
'''
FALA = [f'Dúvidas? Escreva para <a href="mailto:%%CONTATO%%" style="color:#c9cee0">%%CONTATO%%</a>.<br>', f'Questions? Write to <a href="mailto:%%CONTATO%%" style="color:#c9cee0">%%CONTATO%%</a>.<br>']
def dominio(s):
    f = ['', ''] if not DOM else FALA
    return s.replace('%%FALA0%%', f[0]).replace('%%FALA1%%', f[1]).replace('%%FALA%%', '{{ if $en }}' + f[1] + '{{ else }}' + f[0] + '{{ end }}' if DOM else '').replace('%%BASE%%', BASE).replace('%%CONTATO%%', f'contato@{DOM}')
S = os.path.join(AQUI, 'pronto'); shutil.rmtree(S, ignore_errors=True); os.makedirs(S + '/supabase'); L = []; C = []
for id, x in T.E.items():
    if x['auto']:
        open(f'{S}/supabase/{id}.html', 'w', encoding='utf-8').write(ABRE + dominio(pagina(id, x, None)))
        L.append(f"{x['nome']} ({id}.html)\n{ABRE}{{{{ if $en }}}}{x['assunto'][1]}{{{{ else }}}}{x['assunto'][0]}{{{{ end }}}}\n")
    corpo = [pagina(id, x, 0), pagina(id, x, 1)]
    campos = [c for c in T.CAMPOS if '{{' + c + '}}' in corpo[0] + x['assunto'][0]]
    C.append(dict(id=id, g=x['grupo'], n=x['nome'], auto=x['auto'], a=list(x['assunto']), h=corpo, c=campos, img=x['img'], sb=(ABRE + pagina(id, x, None)) if x['auto'] else ''))
open(f'{S}/supabase/assuntos.txt', 'w', encoding='utf-8').write('\n'.join(L))
json.dump(dict(grupos=T.GRUPOS, campos=T.CAMPOS, longos=T.LONGOS, ex=T.EX, fala=FALA, abre=ABRE, e=C), open(f'{S}/central.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(L), 'automáticos e', len(C) - len(L), 'da equipe')
