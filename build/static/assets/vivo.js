// A arte do cartão ganha vida quando o mouse passa: cabelo e capa no vento, céu andando, aura e luzes.
// Um só quadro de desenho para o site inteiro; cada arte tem um mapa pequeno (R balanço, G fundo ou personagem, B energia).
(function(){
  'use strict';
  var calma = matchMedia('(prefers-reduced-motion:reduce)'), mouse = matchMedia('(hover:hover) and (pointer:fine)');
  var eu = document.currentScript, BASE = eu.src.replace(/vivo\.js.*$/, 'vivo/'), VER = (eu.src.split('?')[1] || '');
  var F = {"bardock":[0,1,0,1.0,0.77,0.48],"beerus":[0,1,0,1.0,0.65,0.66],"beerus2":[0,1,0,1.0,0.57,0.7],"boo":[1,1,0,1.0,0.75,0.47],"booevil":[0,1,0,1.0,0.75,0.47],"bookid":[0,1,0,1.0,0.39,0.74],"broly":[0,1.1,0,0.29,1.0,0.41],"broly2":[0,1.1,0,0.48,1.0,0.64],"bulma":[0,1,0,0.48,1.0,0.89],"bulma2":[0,1,0,0.67,1.0,0.71],"caulif":[0,1.1,1,1.0,0.94,0.25],"champa":[0,1,0,1.0,0.68,0.36],"daishin":[0,1,0,0.51,0.58,1.0],"daishin2":[0,1,0,0.6,0.63,1.0],"desset":[0,1,0,0.52,1.0,0.47],"dragao":[0,1,1,1.0,0.73,0.28],"duelo":[0,1.1,0.7,0.68,0.59,1.0],"freeza":[0,1,0,1.0,0.75,0.47],"gohan":[0,1,1,0.83,0.63,1.0],"gohan2":[0,1,1,0.85,0.67,1.0],"goku":[0,1,0,0.66,0.68,1.0],"goku2":[0,1,0,0.74,0.76,1.0],"gomah":[0,1,0,1.0,0.23,0.08],"guarda":[0,1,0,0.7,0.69,1.0],"jiren":[0,1,0,1.0,0.24,0.39],"marca":[0,1,0,0.74,0.92,1.0],"merus":[0,1,0,0.67,0.93,1.0],"pan":[1.5,1,0,1.0,0.75,0.47],"piccolo":[0,1,0,1.0,0.76,0.4],"sabios":[0,1,0,0.84,1.0,0.98],"shenron":[0,1,1,1.0,0.82,0.62],"shenron2":[0,1,1,1.0,0.84,0.69],"sorbet":[0,1,0,0.8,1.0,0.99],"trunks":[0,1,0,0.65,0.84,1.0],"vados":[0,1,0,0.68,0.92,1.0],"vegeta":[0,1,0,0.85,0.45,1.0],"vegeta2":[0,1,0,0.88,0.45,1.0],"vegetto":[0,1,0,0.19,0.83,1.0],"whis":[0,1,0,0.68,0.86,1.0],"whis2":[1,1,0,0.76,0.85,1.0],"zalama":[0,1,0,1.0,0.64,0.18],"zamasu":[0,1,0,1.0,0.75,0.47],"zeno":[1.6,1,0,0.6,0.57,1.0],"zeno2":[1.6,1,0,0.71,0.65,1.0]};
  var CARTAO = 'a,article,button,[data-vivo]', FORA = 'header,footer,dialog,.muro69,.lgp,[data-parado]';
  var gl, tela, pr, U, morto, atual, quadro, guarda = {}, ordem = [], alvoT;
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = ['precision highp float;varying vec2 v;uniform sampler2D A,M;uniform vec4 C,Q;uniform vec3 E;uniform vec2 P;uniform float t,k,N;',
  'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
  'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
  'vec3 T(vec2 u){return texture2D(A,clamp(u,.002,.998)).rgb;}',
  // o céu que anda não pode arrastar pedaço do personagem
  'vec3 L(vec2 u,vec3 z){return mix(T(u),z,smoothstep(.52,.72,texture2D(M,u).g));}',
  // brasas subindo, em duas camadas
  'float br(vec2 u,float e,float s){vec2 p=vec2(u.x*1.78,u.y)*e;p.y+=t*s;p.x+=sin(t*.7+floor(p.y)*2.)*.15;vec2 i=floor(p),f=fract(p)-.5;float r=h(i);vec2 o=(vec2(h(i+3.1),h(i+7.7))-.5)*.6;float d=length(f-o);return step(.72,r)*smoothstep(.12,.0,d)*(.5+.5*sin(t*(2.+r*4.)+r*30.));}',
  'void main(){vec2 u=C.xy+v*C.zw;vec3 m=texture2D(M,u).rgb;vec3 c;',
  'if(N>.5){',   // capa de vídeo: o texto não pode entortar, então só profundidade, brilho e brasas
  ' vec2 q=(u-.5)*(1.-.035*k)+.5-P*.010*k*(1.2-length(u-.5));c=T(q);float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b));float e=smoothstep(.5,.95,(a-b)*a*1.25);',
  ' c+=c*e*(n(q*vec2(9.,6.)+vec2(0.,t*1.6))-.35)*.75*k;float l=v.x*.9+v.y*.35-fract(t*.2)*2.4+.5;c+=vec3(1.,.93,.8)*exp(-l*l*90.)*.14*k;',
  '}else{',
  ' u=(u-.5)*(1.-.045*k*(.8+.2*sin(t*.8)))+.5;m=texture2D(M,u).rgb;',
  ' float ch=smoothstep(.6,.95,m.g),ceu=1.-smoothstep(.05,.3,m.g),ag=clamp(1.-abs(m.g-.25)/.09,0.,1.)*(1.-ch),g=m.b,en=g*(1.-ch);vec2 d=vec2(0.);',
  ' d+=P*(m.g-.45)*.030;d.y+=ch*(sin(t*1.7)*Q.x*.017+(sin(t*2.1)*.0080)*(1.1-u.y));',
  ' float w=sin(t*3.3-(u.x*9.+u.y*7.))+.45*sin(t*5.9-u.x*16.+u.y*4.);d+=m.r*vec2(w*.9,sin(t*3.-u.x*12.-u.y*5.)*1.5)*.0265*Q.y;',
  ' d+=en*(vec2(n(u*vec2(16.,9.)+vec2(0.,t*2.6)),n(u*vec2(13.,8.)+vec2(5.,t*2.2)))-.5)*vec2(.024,.044);',
  ' d.x+=ag*sin(u.y*120.+t*2.4)*.0055;',
  ' vec2 V=vec2(-.085,0.)*ceu*(1.-.7*en)+vec2(0.,.085)*en;float a=fract(t*.17),b=fract(a+.5),x=abs(1.-2.*a);',
  ' vec2 q=u-d*k;vec3 z0=T(q);c=mix(L(q+V*(a-.5)*k,z0),L(q+V*(b-.5)*k,z0),x);if(dot(V,V)<1e-7)c=T(q);',
  ' float f=n(u*vec2(8.,5.)+vec2(0.,t*3.)),p=.5+.5*sin(t*3.4);c+=(c*.9+E*.28)*g*mix(f*1.05-.12,p*.75,ch)*k*(1.-.88*smoothstep(.45,1.,dot(c,vec3(.35,.45,.2))));',
  ' float r=pow(max(0.,sin(t*1.7)*sin(t*6.1+1.)),5.)*Q.z*k;c+=r*(en*(1.-min(1.,dot(c,vec3(.4))))*1.5+ceu*.26+.06)*mix(vec3(1.),E,.45);',
  ' float z=(br(u,9.,1.1)+br(u+4.3,15.,1.7)*.7)*(1.-ch*.8);c+=mix(E,vec3(1.),.35)*z*.95*k;',
  '}',
  ' if(N>.5){float z=br(u,9.,1.);c+=vec3(1.,.72,.3)*z*.7*k;}gl_FragColor=vec4(c,1.);}'].join('\n');
  function monta(){
    tela = document.createElement('canvas'); tela.className = 'vivo'; tela.setAttribute('aria-hidden', 'true');
    gl = tela.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'low-power'});
    if(!gl){ morto = true; return; }
    tela.addEventListener('webglcontextlost', function(e){ e.preventDefault(); morto = true; solta(true); });
    function s(tp, tx){ var o = gl.createShader(tp); gl.shaderSource(o, tx); gl.compileShader(o); return o; }
    pr = gl.createProgram(); gl.attachShader(pr, s(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr, gl.LINK_STATUS)){ morto = true; return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = {}; ['A','M','C','Q','E','P','t','k','N'].forEach(function(x){ U[x] = gl.getUniformLocation(pr, x); }); gl.uniform1i(U.A, 0); gl.uniform1i(U.M, 1);
  }
  function textura(im){
    var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function(p){ gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    return x;
  }
  function pega(u, fora){
    if(guarda[u]) return guarda[u];
    ordem.push(u); if(ordem.length > 14){ var v = ordem.shift(), q = guarda[v]; delete guarda[v]; q && q.then(function(x){ gl.deleteTexture(x); }, function(){}); }
    return guarda[u] = new Promise(function(ok, no){
      var i = new Image(); if(fora) i.crossOrigin = 'anonymous';
      i.onload = function(){ try{ ok(textura(i)); }catch(e){ no(e); } }; i.onerror = function(){ delete guarda[u]; no(); }; i.src = u;
    });
  }
  function qual(c, e){   // com duas artes no cartão, vale a que está debaixo do mouse
    if(c.closest(FORA)) return null;
    var m = null, A = 0, sob = null; [].forEach.call(c.querySelectorAll('img'), function(i){
      if(!/\/pers\/|ytimg\.com/.test(i.currentSrc || i.src) || !i.complete || !i.naturalWidth) return;
      var s = i.offsetWidth * i.offsetHeight; if(i.offsetWidth < 110) return; if(s > A){ A = s; m = i; }
      if(e && e.clientX != null){ var r = i.getBoundingClientRect(); if(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) sob = sob || i; }
    });
    return sob || m;
  }
  function pct(s, sobra){ return /%$/.test(s) ? sobra * parseFloat(s) / 100 : parseFloat(s) || 0; }
  function entra(c, e){
    if(morto || calma.matches || document.documentElement.classList.contains('a11y-motion')) return; if(atual && atual.c === c && atual.im === qual(c, e)) return;
    var im = qual(c, e); if(!im) return; if(!gl) monta(); if(morto) return;
    solta(true);
    var src = im.currentSrc || im.src, mm = /\/pers\/([a-z0-9]+?)(?:-[sm])?\.(?:webp|jpg)/.exec(src), n = mm && F[mm[1]] ? mm[1] : '', o = atual = {c: c, im: im, n: n, k: 0, al: 1, px: 0, py: 0, mx: 0, my: 0};
    if(n && Math.abs(im.naturalWidth / im.naturalHeight - 16 / 9) > .03) o.n = n = '';
    mexe(e);
    Promise.all([pega(src, !/^(data|blob):/.test(src) && src.indexOf(location.origin) !== 0), n ? pega(BASE + n + '.webp' + (VER ? '?' + VER : '')) : 0]).then(function(T){
      if(atual !== o) return; o.T = T; poe(o); o.t0 = o.ult = performance.now(); quadro = requestAnimationFrame(anda);
    }, function(){ if(atual === o) atual = null; });
  }
  function poe(o){
    var i = o.im, s = getComputedStyle(i), w = i.offsetWidth, h = i.offsetHeight, d = Math.min(devicePixelRatio || 1, 2, 1100 / w), st = tela.style;
    tela.width = Math.round(w * d); tela.height = Math.round(h * d); gl.viewport(0, 0, tela.width, tela.height);
    if(s.position === 'static' && i.offsetParent !== i.parentElement && getComputedStyle(i.parentElement).position === 'static') o.solto = 1;
    st.cssText = 'position:absolute;margin:0;padding:0;border:0;max-width:none;max-height:none;min-width:0;left:' + i.offsetLeft + 'px;top:' + i.offsetTop + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + (s.zIndex === 'auto' ? 0 : s.zIndex) + ';border-radius:' + s.borderRadius + ';filter:' + s.filter + ';clip-path:' + s.clipPath + ';-webkit-mask-image:' + (s.webkitMaskImage || 'none') + ';mask-image:' + (s.maskImage || 'none') + ';transform-origin:' + s.transformOrigin;
    var nw = i.naturalWidth, nh = i.naturalHeight, e = s.objectFit === 'contain' ? Math.min(w / nw, h / nh) : s.objectFit === 'cover' ? Math.max(w / nw, h / nh) : 0;
    if(e){ var p = s.objectPosition.split(' '), cw = w / (nw * e), ch = h / (nh * e); o.C = [-pct(p[0], w - nw * e) / (nw * e), -pct(p[1] || '50%', h - nh * e) / (nh * e), cw, ch]; } else o.C = [0, 0, 1, 1];
    i.insertAdjacentElement('afterend', tela);
    st.left = 2 * i.offsetLeft - tela.offsetLeft + 'px'; st.top = 2 * i.offsetTop - tela.offsetTop + 'px';   // em grade, o zero pode não ser o canto do cartão
    st.opacity = s.opacity;
  }
  function anda(a){
    var o = atual || o2; if(!o || !o.T) return;
    if(!o.im.isConnected || morto || o.c.querySelector('iframe.on')){ solta(true); return; }
    var dt = Math.min(.05, (a - o.ult) / 1000); o.ult = a; o.k += (o.al - o.k) * Math.min(1, dt * (o.al ? 5 : 9)); o.px += (o.mx - o.px) * Math.min(1, dt * 7); o.py += (o.my - o.py) * Math.min(1, dt * 7);
    if(!o.al && o.k < .02){ solta(true); return; }
    var q = o.n ? F[o.n] : [0, 0, 0, 1, .8, .4]; tela.style.transform = getComputedStyle(o.im).transform;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.T[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.T[1] || o.T[0]);
    gl.uniform4fv(U.C, o.C); gl.uniform4f(U.Q, q[0], q[1], q[2], 0); gl.uniform3f(U.E, q[3], q[4], q[5]); gl.uniform2f(U.P, o.px, o.py); gl.uniform1f(U.t, (a - o.t0) / 1000 + 2); gl.uniform1f(U.k, o.k); gl.uniform1f(U.N, o.n ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3); quadro = requestAnimationFrame(anda);
  }
  var o2;
  function solta(ja){
    clearTimeout(alvoT); var o = atual || o2; atual = null;
    if(ja || !o || !o.T){ cancelAnimationFrame(quadro); o2 = null; if(tela && tela.parentNode) tela.remove(); return; }
    o.al = 0; o.mx = o.my = 0; o2 = o;
  }
  function mexe(e){
    if(!atual || !e || e.clientX == null) return; var r = atual.c.getBoundingClientRect();
    atual.mx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); atual.my = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
  }
  function dono(x){ x = x && x.closest ? x.closest(CARTAO) : null; while(x && !qual(x)){ x = x.parentElement ? x.parentElement.closest(CARTAO) : null; } return x; }
  document.addEventListener('pointerover', function(e){
    if(e.pointerType !== 'mouse' || !mouse.matches) return; var c = dono(e.target);
    if(atual && c === atual.c) return; if(atual) solta(); clearTimeout(alvoT); if(c) alvoT = setTimeout(function(){ entra(c, e); }, 50);
  }, {passive: true});
  document.addEventListener('pointermove', function(e){ if(!atual || e.pointerType !== 'mouse') return; var i = qual(atual.c, e); if(i && i !== atual.im && atual.c.contains(e.target)) entra(atual.c, e); else mexe(e); }, {passive: true});
  document.documentElement.addEventListener('pointerleave', function(){ clearTimeout(alvoT); if(atual) solta(); });
  // pelo teclado também anima
  document.addEventListener('focusin', function(e){ if(!e.target.matches || !e.target.matches(':focus-visible')) return; var c = dono(e.target); if(c) entra(c); else if(atual) solta(); });
  document.addEventListener('focusout', function(){ if(atual && !atual.c.matches(':hover')) solta(); });
  document.addEventListener('visibilitychange', function(){ if(document.hidden) solta(true); });
  window.VIVO = {entra: entra, solta: solta};
})();
