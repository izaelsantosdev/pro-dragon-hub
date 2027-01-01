// A arte do cartão ganha vida quando o mouse passa: cabelo e capa no vento, céu andando, aura e luzes.
// Cada coisa se mexe do seu jeito: esfera é sólida e flutua, portal gira, radar varre, pedra boia, aura queima, gente respira e pisca.
// Um só quadro de desenho para o site inteiro. Cada arte tem um mapa pequeno, em duas metades:
// em cima R balanço, G fundo ou personagem, B energia; embaixo R fogo, G coisa sólida, B brilho que corre.
(function(){
  'use strict';
  var calma = matchMedia('(prefers-reduced-motion:reduce)'), mouse = matchMedia('(hover:hover) and (pointer:fine)');
  var eu = document.currentScript, BASE = eu.src.replace(/vivo\.js.*$/, 'vivo/'), VER = (eu.src.split('?')[1] || '');
  var F = {"bardock":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.1458,0.5926,0.0556,2,1]],"b":[0.543,0.3333,0.125,0.1028]},"beerus":{"q":[0,1,0,0],"e":[0.84,0.28,1.0],"o":[[0.5437,0.2074,0.0481,3,1],[0.8875,0.5481,0.0481,2,1]]},"beerus2":{"q":[0,1,0,0],"e":[0.89,0.3,1.0],"o":[[0.6979,0.237,0.0815,3,1],[0.8917,0.563,0.0556,2,1]],"b":[0.3648,0.1819,0.1375,0.1611]},"boo":{"q":[1,1,0,0],"e":[1.0,0.75,0.47]},"booevil":{"q":[0,1,0,0],"e":[1.0,0.75,0.47]},"bookid":{"q":[0,1,0,0],"e":[1.0,0.41,0.78],"o":[[0.3167,0.2407,0.0815,3,1]]},"broly":{"q":[0,1,0,1],"e":[0.29,1.0,0.41]},"broly2":{"q":[0,1,0,0.7],"e":[0.48,1.0,0.64]},"bulma":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.5646,0.1407,0.063,5,1.05]],"b":[0.3312,0.1694,0.0859,0.1458]},"bulma2":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.4854,0.9148,0.1593,5,0.34]],"b":[0.4,0.2889,0.1703,0.1819]},"caulif":{"q":[0,1,0.7,0.6],"e":[1.0,0.94,0.25],"b":[0.4281,0.4431,0.1656,0.1736]},"champa":{"q":[0,1,0,0],"e":[0.79,0.24,1.0],"o":[[0.3583,0.237,0.0556,3,1],[0.1688,0.463,0.2481,6,1],[0.775,0.3185,0.1852,6,1],[0.0583,0.0963,0.0852,6,1],[0.8792,0.0815,0.0889,6,1],[0.9167,0.5556,0.1481,6,1]]},"daishin":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.875,0.4741,0.1778,4,2.25],[0.5104,0.3037,0.0741,8,1],[0.6521,0.1926,0.0556,8,1]],"b":[0.2133,0.2556,0.1117,0.1056]},"daishin2":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.8708,0.4667,0.1778,4,2.25],[0.5188,0.3037,0.0667,8,1],[0.65,0.1852,0.0519,8,1]],"b":[0.2242,0.2264,0.1195,0.1347]},"desset":{"q":[0,1,0,0],"e":[0.52,1.0,0.47],"o":[[0.0792,0.1852,0.0889,9,1],[0.5125,0.3185,0.037,9,1],[0.3021,0.1852,0.0296,9,1]]},"dragao":{"q":[0,1,1,0],"e":[1.0,0.81,0.49],"o":[[0.4917,0.6741,0.1037,1,1]]},"duelo":{"q":[0,1,0.5,0.45],"e":[0.68,0.59,1.0],"o":[[0.4125,0.6889,0.0333,9,1],[0.5708,0.7037,0.0481,9,1]]},"freeza":{"q":[0,1,0,0],"e":[1.0,0.75,0.47]},"gohan":{"q":[0,1,1,0.8],"e":[0.83,0.63,1.0],"o":[[0.9375,0.8037,0.0481,9,1]],"b":[0.4461,0.2181,0.1102,0.0736]},"gohan2":{"q":[0,1,1,0.8],"e":[0.85,0.67,1.0],"o":[[0.9313,0.7963,0.0556,9,1]],"b":[0.3516,0.3597,0.1383,0.15]},"goku":{"q":[0,1,0,0],"e":[0.66,0.68,1.0],"b":[0.4578,0.2847,0.0922,0.0806]},"goku2":{"q":[0,1,0,0],"e":[0.74,0.76,1.0]},"gomah":{"q":[0,1,0,0.6],"e":[1.0,0.23,0.08],"o":[[0.2667,0.2519,0.0593,9,1]]},"guarda":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.4625,0.1481,0.1556,11,0.5]]},"jiren":{"q":[0,1,0,1],"e":[1.0,0.23,0.39],"o":[[0.1396,0.137,0.1111,9,1],[0.9146,0.3148,0.0741,9,1],[0.8083,0.0593,0.0444,9,1],[0.9479,0.8333,0.063,9,1]]},"marca":{"q":[0,1,0,0],"e":[1.0,0.75,0.47]},"merus":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"b":[0.4375,0.2056,0.0969,0.0861]},"pan":{"q":[1.5,1,0,0],"e":[1.0,0.75,0.47],"b":[0.4844,0.2167,0.1891,0.2708]},"piccolo":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.1146,0.5926,0.0593,2,1]]},"sabios":{"q":[0,1,0,0],"e":[1.0,0.68,0.05],"o":[[0.3917,0.6778,0.0481,2,1]],"b":[0.1828,0.4569,0.4258,0.1875]},"shenron":{"q":[0,1,1,0],"e":[1.0,0.85,0.63]},"shenron2":{"q":[0,1,1,0],"e":[1.0,0.87,0.62]},"sorbet":{"q":[0,1,0,0],"e":[0.82,1.0,0.87],"b":[0.4086,0.3361,0.1125,0.1611]},"trunks":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.4833,0.4444,0.0444,2,1]],"b":[0.2961,0.2542,0.1062,0.1292]},"vados":{"q":[0,1,0,0],"e":[1.0,0.75,0.47]},"vegeta":{"q":[0,1,0,0],"e":[0.85,0.45,1.0],"o":[[0.0792,0.6593,0.0815,9,1],[0.1292,0.8222,0.0815,9,1]]},"vegeta2":{"q":[0,1,0,0.8],"e":[0.88,0.45,1.0],"o":[[0.1042,0.4741,0.0519,9,1],[0.3958,0.8222,0.0741,9,1],[0.1583,0.3333,0.0296,9,1]],"b":[0.4891,0.1778,0.1094,0.1306]},"vegetto":{"q":[0,1,0,0.3],"e":[0.19,0.83,1.0],"b":[0.4406,0.3264,0.1359,0.0806]},"whis":{"q":[0,1,0,0],"e":[1.0,0.75,0.47],"b":[0.4648,0.1917,0.0648,0.0514]},"whis2":{"q":[1,1,0,0],"e":[1.0,0.81,0.87],"b":[0.493,0.1431,0.0727,0.0819]},"zalama":{"q":[0,1,0,0],"e":[1.0,0.74,0.43],"o":[[0.7146,0.4704,0.2148,6,1],[0.8854,0.1111,0.2296,11,0.5],[0.9167,0.7593,0.1778,11,0.5],[0.0625,0.2963,0.1111,11,0.6]]},"zamasu":{"q":[0,1,0,0],"e":[1.0,0.75,0.47]},"zeno":{"q":[1.5,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.3333,0.3074,0.0889,11,0.42],[0.8417,0.1852,0.1259,11,0.7],[0.8417,0.463,0.0889,11,0.6]],"b":[0.4453,0.1347,0.1539,0.1431]},"zeno2":{"q":[1.5,1,0,0],"e":[1.0,0.75,0.47],"o":[[0.5958,0.4704,0.0963,11,0.42],[0.8438,0.1778,0.1111,11,0.7],[0.8083,0.537,0.0815,11,0.6]],"b":[0.5477,0.225,0.15,0.1861]}};
  var CARTAO = 'a,article,button,[data-vivo]', FORA = 'header,footer,dialog,.muro69,.lgp,[data-parado]';
  var gl, tela, pr, U, morto, atual, quadro, guarda = {}, ordem = [], alvoT;
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = `precision highp float;varying vec2 v;uniform sampler2D A,M,B;uniform vec4 C,Q,X,O[6];uniform float S[6];uniform vec3 E;uniform vec2 P;uniform float t,k,N,bl;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 m1(vec2 u){return texture2D(M,vec2(u.x,clamp(u.y,.004,.996)*.5)).rgb;}
vec3 m2(vec2 u){return texture2D(M,vec2(u.x,clamp(u.y,.004,.996)*.5+.5)).rgb;}
vec3 T(vec2 u){vec2 q=clamp(u,.002,.998);vec3 c=texture2D(A,q).rgb;if(bl>.001){vec2 b=(q-X.xy)/X.zw;if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.){vec4 f=texture2D(B,b);c=mix(c,f.rgb,smoothstep(1.03-bl*.8,1.08-bl*.8,f.a));}}return c;}
// o que anda não arrasta personagem nem coisa sólida
vec3 L(vec2 u,vec3 z){return mix(T(u),z,max(smoothstep(.52,.72,m1(u).g),smoothstep(.2,.6,m2(u).g)));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float br(vec2 u,float e,float s){vec2 p=vec2(u.x*1.78,u.y)*e;p.y+=t*s;p.x+=sin(t*.7+floor(p.y)*2.)*.15;vec2 i=floor(p),f=fract(p)-.5;float r=h(i);vec2 o=(vec2(h(i+3.1),h(i+7.7))-.5)*.6;float d=length(f-o);return step(.72,r)*smoothstep(.11,.0,d)*(.5+.5*sin(t*(2.+r*4.)+r*30.));}
// descarga elétrica de quem está no limite do poder
float fa(vec2 u,float j){float q=floor(t*7.+j*.37)+j*19.,r=h(vec2(q,1.3));vec2 p=(u-vec2(.24+.52*h(vec2(q,2.1)),.16+.66*h(vec2(q,4.7))))*vec2(1.78,1.);float g=r*6.28,cs=cos(g),sn=sin(g);p=vec2(p.x*cs+p.y*sn,p.y*cs-p.x*sn);float z=(n(vec2(p.x*34.+q,q))-.5)*.075+(n(vec2(p.x*90.,q+3.))-.5)*.022,l=.13+.10*h(vec2(q,8.)),e=abs(p.y-z);return step(.38,h(vec2(q,6.6)))*step(abs(p.x),l)*(smoothstep(.0055,.0012,e)*1.6+smoothstep(.030,.0,e)*.38);}
void main(){vec2 u=C.xy+v*C.zw;vec3 c;float tq=floor(t*12.)/12.;
if(N>.5){
 vec2 q=(u-.5)*(1.-.035*k)+.5-P*.010*k*(1.2-length(u-.5));c=T(q);float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b));float e=smoothstep(.5,.95,(a-b)*a*1.25);
 c+=c*e*(n(q*vec2(9.,6.)+vec2(0.,t*1.6))-.35)*.75*k;float l=v.x*.9+v.y*.35-fract(t*.2)*2.4+.5;c+=vec3(1.,.93,.8)*exp(-l*l*90.)*.14*k;c+=vec3(1.,.72,.3)*br(u,9.,1.)*.7*k;
 gl_FragColor=vec4(c,1.);return;}
u=(u-.5)*(1.-.045*k*(.8+.2*sin(t*.8)))+.5;vec3 m=m1(u),w2=m2(u);
float ch=smoothstep(.6,.95,m.g),ceu=(1.-smoothstep(.05,.3,m.g))*(1.-w2.g),ag=clamp(1.-abs(m.g-.25)/.09,0.,1.)*(1.-ch)*(1.-w2.g),fg=w2.r*(1.-ch),en=m.b*(1.-ch);
vec2 d=P*(m.g-.45)*.030;
// gente: respira, flutua se estiver no ar e treme quando solta poder
d.y+=ch*(sin(t*1.7)*Q.x*.017+sin(t*2.1)*.0075*(1.1-u.y));d+=ch*Q.w*vec2(sin(t*43.),cos(t*37.))*.0011;
// cabelo, capa, rabo, orelha, bigode
float w=sin(t*3.3-(u.x*9.+u.y*7.))+.45*sin(t*5.9-u.x*16.+u.y*4.);d+=m.r*vec2(w*.9,sin(t*3.-u.x*12.-u.y*5.)*1.5)*.0265;
// fogo lambe para cima; água ondula; nuvem anda
d+=fg*(vec2(n(u*vec2(16.,9.)+vec2(0.,tq*3.4)),n(u*vec2(13.,6.)+vec2(5.,tq*3.0)))-.5)*vec2(.026,.072);d.x+=ag*sin(u.y*120.+t*2.4)*.0055;
vec2 V=vec2(-.085,0.)*ceu*(1.-fg)+vec2(0.,.090)*fg;
vec3 co=vec3(0.),lu=vec3(0.);float wo=0.;
for(int i=0;i<6;i++){vec4 o=O[i];float y=o.w,f=float(i);if(y<.5)continue;
 vec2 e=vec2(1.7778,1.)/(o.z*vec2(1.,S[i])),p=(u-o.xy)*e;float a=length(p),fo=1.-ch*.9;
 if(y<1.5||(y>5.5&&y<9.5)){   // sólido: anda inteiro, sem entortar
  float R=0.;vec2 s=vec2(0.);if(y<1.5)s.y=sin(t*1.5)*.008;else if(y<7.)s.y=0.;else if(y<8.5)s.y=sin(t*1.3+f*2.)*.016;else{s.y=sin(t*1.5+f*2.4)*.014;R=.16*sin(t*.9+f);}
  s*=k;vec2 p2=rot(R*k)*((u-s-o.xy)*e);float g=1.-smoothstep(1.03,1.24,a);d=mix(d,(u-o.xy-p2/e)/max(k,.001),g);V*=1.-g;
  if(y<7.){float pu=pow(.5+.5*sin(t*2.7),2.);vec2 z=p2;float l=z.x+z.y*.55-fract(t*.26+f*.21)*5.2+2.6,ba=1.-smoothstep(.86,1.,length(z));
   lu+=(vec3(1.,.97,.85)*exp(-l*l*16.)*.50*ba+vec3(1.,.56,.10)*(exp(-max(a-1.,0.)*3.4)*step(1.,a)*(.16+.62*pu)*(y<1.5?1.:.5)+ba*.30*pu))*mix(1.,fo,step(1.,a));}
 }else if(y<2.5){float g=atan(p.y,p.x);lu+=vec3(1.,.74,.36)*fo*(exp(-a*1.5)*(.42+.16*sin(t*2.))+pow(.5+.5*cos(g*9.+t*.5),4.)*exp(-a*.55)*.16);}
 else if(y<4.5||y>10.){   // energia, portal e galáxia giram por dentro
  float R=y<3.5?t*1.9:y<4.5?-t*.75:t*.9,z=y<3.5?1.+.07*sin(t*5.):1.,g=(1.-smoothstep(y<3.5?.72:.70,y<3.5?1.06:1.,a))*(1.-ch);vec2 p2=rot(R)*p/z,q=o.xy+p2/e;
  float cg=smoothstep(.6,.85,m1(q).g);co+=mix(T(q),T(u),cg)*g;wo+=g;if(y<3.5)lu+=E*(exp(-max(a-.55,0.)*2.1)*(.34+.24*sin(t*5.)))*fo;else lu+=vec3(.75,.85,1.)*g*(.06+.05*sin(t*3.));
 }else{float g=fract(atan(p.y,p.x)/6.2832-t*.42),di=1.-smoothstep(.86,.96,a);lu+=vec3(.35,1.,.5)*di*(pow(g,7.)*.75+smoothstep(.07,.0,abs(a-fract(t*.42)))*.30);}
}
float a=fract(t*.17),b=fract(a+.5),x=abs(1.-2.*a);vec2 q=u-d*k;vec3 z0=T(q);c=dot(V,V)<1e-7?z0:mix(L(q+V*(a-.5)*k,z0),L(q+V*(b-.5)*k,z0),x);
if(wo>0.)c=mix(c,co/max(wo,1.),min(wo,1.)*k);
float sb=1.-.88*smoothstep(.45,1.,dot(c,vec3(.35,.45,.2)));
// luzes: fogo tremula, raio estala, olho e lanterna pulsam, auréola e metal têm um brilho que corre
float f=n(u*vec2(8.,5.)+vec2(0.,tq*3.6)),la=pow(n(vec2(u.x*30.,u.y*3.2+tq*5.5)),2.5),T3=t*2.6,st=step(.40,h(vec2(floor(T3),3.)))*exp(-fract(T3)*4.);
c+=(c*.9+E*.28)*(fg*m.b*(f*.95-.10+la*1.5)*(.82+.18*sin(t*9.))+en*(1.-fg)*mix(.30+.25*sin(t*3.),st*1.5-.12,step(.01,Q.z))+m.b*ch*(.5+.5*sin(t*3.4))*.75)*k*sb;
c+=vec3(.75,.95,1.)*w2.b*(.10+.95*pow(.5+.5*sin(u.x*26.+u.y*14.-t*4.),6.))*k*.7;
c+=st*Q.z*ceu*.16*mix(vec3(1.),E,.45)*k;
if(Q.z*Q.w>.05){float z=(fa(u,0.)+fa(u,1.)+fa(u,2.)*.8)*k*min(1.,Q.w*1.6);c=mix(c,mix(E,vec3(1.),.72),min(1.,z));}
c+=lu*k*(1.-.6*smoothstep(.6,1.,dot(c,vec3(.35,.45,.2))));
c+=mix(E,vec3(1.),.35)*(br(u,9.,1.1)+br(u+4.3,15.,1.7)*.7)*(1.-ch*.85)*(1.-w2.g*.6)*.9*k;
gl_FragColor=vec4(c,1.);}`;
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
    U = {}; ['A','M','B','C','Q','X','O','S','E','P','t','k','N','bl'].forEach(function(x){ U[x] = gl.getUniformLocation(pr, x); }); gl.uniform1i(U.A, 0); gl.uniform1i(U.M, 1); gl.uniform1i(U.B, 2);
  }
  function textura(im){
    var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function(p){ gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    return x;
  }
  function pega(u, fora){
    if(guarda[u]) return guarda[u];
    ordem.push(u); if(ordem.length > 18){ var v = ordem.shift(), q = guarda[v]; delete guarda[v]; q && q.then(function(x){ gl.deleteTexture(x); }, function(){}); }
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
    Promise.all([pega(src, !/^(data|blob):/.test(src) && src.indexOf(location.origin) !== 0), n ? pega(BASE + n + '.webp' + (VER ? '?' + VER : '')) : 0, n && F[n].b ? pega(BASE + 'olho/' + n + '.webp' + (VER ? '?' + VER : '')) : 0]).then(function(T){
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
    var z = o.n ? F[o.n] : {q: [0, 0, 0, 0], e: [1, .8, .4]}, q = z.q, seg = (a - o.t0) / 1000, pis = 0, i;
    if(z.b && o.al){ if(!o.pis) o.pis = .9; i = seg - o.pis; if(i > .30) o.pis = seg + (Math.random() < .22 ? .12 : 1.6 + Math.random() * 2.2); else if(i > 0) pis = i < .09 ? i / .09 : i < .15 ? 1 : 1 - (i - .15) / .15; } tela.style.transform = getComputedStyle(o.im).transform;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.T[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.T[1] || o.T[0]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, o.T[2] || o.T[0]); gl.activeTexture(gl.TEXTURE0);
    gl.uniform4fv(U.C, o.C); gl.uniform4fv(U.Q, q); gl.uniform3fv(U.E, z.e); gl.uniform1f(U.bl, pis); if(z.b) gl.uniform4fv(U.X, z.b);
    var ob = new Float32Array(24), ra = new Float32Array(6); (z.o || []).forEach(function(x, n){ ob.set(x.slice(0, 4), n * 4); ra[n] = x[4]; }); gl.uniform4fv(U.O, ob); gl.uniform1fv(U.S, ra); gl.uniform2f(U.P, o.px, o.py); gl.uniform1f(U.t, seg + 2); gl.uniform1f(U.k, o.k); gl.uniform1f(U.N, o.n ? 0 : 1);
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
