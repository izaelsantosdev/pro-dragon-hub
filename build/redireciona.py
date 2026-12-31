# uso: redireciona.py https://dominio.com pasta_dist pasta_saida   ->  repositório público pequeno que manda cada página antiga para a mesma página no domínio novo
import sys,os,re,html
N,D,O=sys.argv[1].rstrip('/'),sys.argv[2],sys.argv[3]; n=0
def pag(u):
    a=html.escape(u,True); return f'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>PRO Dragon Hub</title><link rel="canonical" href="{a}"><meta name="viewport" content="width=device-width,initial-scale=1"><script>var u="{a}";location.replace(u+location.search+location.hash)</script><meta http-equiv="refresh" content="1;url={a}"><body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;text-align:center;background:#07070b;color:#f4f5fa;font:17px/1.5 Arial,sans-serif"><p style="margin:0">O site mudou de endereço. / We moved.</p><a style="color:#ffb52e" href="{a}">{html.escape(N[8:])}</a></body></html>'
def poe(p,c):
    global n; f=os.path.join(O,p); os.makedirs(os.path.dirname(f) or O,exist_ok=True); open(f,'w',encoding='utf-8').write(c); n+=1
for d,_,fs in os.walk(D):
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),D).replace(os.sep,'/')
        if f.endswith('.html') and f not in('404.html','sem-internet.html'): poe(p,pag(N+'/'+re.sub(r'(^|/)index$',r'\1',p[:-5])))
poe('404.html',f'<!doctype html><meta charset="utf-8"><title>PRO Dragon Hub</title><script>location.replace("{N}/"+location.pathname.replace(/^\\/[^\\/]+\\/?/,"").replace(/(index)?\\.html$/,"")+location.search+location.hash)</script><a href="{N}/">{N[8:]}</a>')
# quem instalou o site antigo: o guardião velho se desliga e apaga o que guardou
poe('sw.js',"self.addEventListener('install',function(){self.skipWaiting()});self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}).then(function(){return self.registration.unregister()}).then(function(){return self.clients.matchAll({type:'window'})}).then(function(l){l.forEach(function(c){c.navigate(c.url)})}))});")
poe('.nojekyll',''); print(n,'arquivos')
