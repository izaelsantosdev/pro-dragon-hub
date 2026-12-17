/* PRO Dragon Hub: avatar montável desenhado do zero (SVG em camadas).
   Pose única de foto de perfil: busto, mãos na cintura. Tudo é desenhado sobre a mesma base,
   então cada peça já nasce no lugar certo. Itens com requisito: 'a' apoiador, 0..5 nível, 't1'..'t3' top do ranking. */
(function(root){
  var PT = typeof document === 'undefined' ? true : (document.documentElement.lang || 'pt').indexOf('pt') === 0;
  function T(pt, en){ return PT ? pt : en; }
  var INK = '#1c1820', UID = 0, NEWB = false;
  function mirror(d){ return d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, function(m, x, y){ return (600 - parseFloat(x)) + ',' + y; }); }
  function both(d){ return d + ' ' + mirror(d); }
  function L(d, col, w, op){ return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function F(d, col, op){ return '<path d="' + d + '" fill="' + col + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function O(d, sw){ return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (sw || 7) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  // forma com sombra cel: base deslocada recortada pela forma, extras recortados, contorno grosso por cima
  function cel(d, base, shade, dx, dy, sw, extra){
    var id = 'pa' + (++UID);
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>' + F(d, shade) + '<g clip-path="url(#' + id + ')"><path d="' + d + '" fill="' + base + '" transform="translate(' + dx + ' ' + dy + ')"/>' + (extra || '') + '</g>' + O(d, sw);
  }
  function hex(c){ c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function mix(a, b, t){ var A = hex(a), B = hex(b); return '#' + A.map(function(v, i){ return ('0' + Math.round(v + (B[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  function dk(c, t){ return mix(c, '#1a1030', t); }
  function lt(c, t){ return mix(c, '#ffffff', t); }

  // ---------- geometria base ----------
  var G = {
    HEAD: 'M300,82 C398,82 462,150 462,256 C462,316 452,356 434,388 C408,434 360,462 300,462 C240,462 192,434 166,388 C148,356 138,316 138,256 C138,150 202,82 300,82 Z',
    EAR: 'M152,282 C122,270 100,292 104,326 C108,360 132,378 158,368 Z',
    NECK: 'M260,430 L260,500 C280,514 320,514 340,500 L340,430 Z',
    TORSO: 'M262,486 C232,492 196,496 178,505 C160,516 156,560 168,596 C182,632 204,664 212,700 C216,730 214,760 212,800 L388,800 C386,760 384,730 388,700 C396,664 418,632 432,596 C444,560 440,516 422,505 C404,496 368,492 338,486 C324,496 276,496 262,486 Z',
    TORSO_F: 'M266,488 C240,494 210,498 194,508 C178,520 176,560 186,594 C196,626 214,652 222,684 C228,712 222,756 214,800 L386,800 C378,756 372,712 378,684 C386,652 404,626 414,594 C424,560 422,520 406,508 C390,498 360,494 334,488 C322,498 278,498 266,488 Z',
    ARM: 'M214,500 C160,490 108,512 94,558 C86,590 72,628 60,660 C52,684 62,706 86,712 C114,722 142,740 166,768 L198,738 C174,712 142,690 120,668 C114,660 118,648 126,636 C146,612 164,598 180,592 C170,560 182,520 214,500 Z',
    ARM_F: 'M222,502 C176,494 130,514 118,556 C110,588 98,624 88,656 C80,680 90,702 112,708 C138,718 158,736 176,764 L204,736 C184,712 160,692 140,672 C134,664 138,652 144,640 C160,614 176,602 190,596 C182,562 194,524 222,502 Z',
    FIST: 'M164,736 C174,716 202,708 222,718 C242,730 248,756 236,776 C224,796 194,800 176,788 C158,776 154,754 164,736 Z',
    // manga: parte de cima do braço (até perto do cotovelo) e manga comprida (braço inteiro)
    SLEEVE: 'M214,500 C160,490 108,512 94,558 C90,574 86,590 80,606 L150,624 C158,610 168,600 180,592 C170,560 182,520 214,500 Z',
    SLEEVE_F: 'M222,502 C176,494 130,514 118,556 C114,572 110,588 104,604 L166,622 C174,610 182,602 190,596 C182,562 194,524 222,502 Z'
  };
  var SKIN = {t1: '#f8cfac', t2: '#efbb92', t3: '#d9a072', t4: '#b98154', t5: '#8f5d3a', t6: '#6a4128', x_verde: '#93cf72', x_lilas: '#c9a8ee', x_azul: '#9fc6f2', x_ouro: '#f1c75c'};
  function skin(id){ var b = SKIN[id] || SKIN.t1; return {base: b, shade: mix(b, '#a04a3a', .28), line: mix(b, '#7a3424', .42), hi: lt(b, .45)}; }

  function bodyBack(c, sk){
    var o = '', F_ = c.sexo === 'F';
    o += cel(G.EAR, sk.base, sk.shade, -6, 0, 6.5) + cel(mirror(G.EAR), sk.base, sk.shade, -6, 0, 6.5);
    o += L(both('M140,302 C126,306 122,328 132,348'), sk.line, 5, .8);
    o += cel(G.NECK, sk.base, sk.shade, -14, 26, 6.5);
    var TOR = F_ ? G.TORSO_F : G.TORSO;
    var lines = F_ ? L('M300,640 L300,700', sk.line, 3, .45) + L('M294,722 C297,728 303,728 306,722', sk.line, 3.5, .8)
      : L('M300,566 L300,718', sk.line, 3.5, .7) + L('M210,566 C238,604 280,608 300,594 C320,608 362,604 390,566', sk.line, 4, .85) +
        L(both('M226,520 C252,532 280,534 296,528'), sk.line, 3.5, .55) +
        L('M262,636 C280,642 292,642 298,638 M302,638 C308,642 320,642 338,636 M266,676 C282,682 294,682 298,678 M302,678 C306,682 318,682 334,676', sk.line, 3.5, .7) +
        L(both('M222,640 C232,664 240,690 244,720'), sk.line, 3.5, .45) + L('M292,722 C296,730 304,730 308,722', sk.line, 3.5, .8);
    o += cel(TOR, sk.base, sk.shade, -18, -4, 7, lines + '<ellipse cx="240" cy="546" rx="30" ry="11" fill="' + sk.hi + '" opacity=".6"/>');
    return o;
  }
  function arms(c, sk){
    var A = c.sexo === 'F' ? G.ARM_F : G.ARM, o = '';
    o += cel(A, sk.base, sk.shade, -12, -6, 7, L('M110,600 C102,630 92,656 84,676', sk.shade, 12, .5)) + cel(mirror(A), sk.base, sk.shade, -12, -6, 7);
    if(c.sexo !== 'F') o += L(both('M112,566 C126,552 146,550 162,560'), sk.line, 3.5, .8) + L(both('M96,668 C104,676 112,680 122,680'), sk.line, 3.5, .7);
    return o;
  }
  function fists(c, sk){
    var o = cel(G.FIST, sk.base, sk.shade, -6, -6, 7) + cel(mirror(G.FIST), sk.base, sk.shade, -6, -6, 7);
    return o + L(both('M178,742 C190,734 208,734 218,742 M174,762 C188,754 206,756 220,764'), sk.line, 3.5, .85);
  }
  function head(c, sk){
    var o = cel(G.HEAD, sk.base, sk.shade, -16, -8, 7.5, '<ellipse cx="218" cy="150" rx="44" ry="26" fill="' + sk.hi + '" opacity=".75" transform="rotate(-30 218 150)"/>');
    o += '<ellipse cx="206" cy="374" rx="24" ry="12" fill="#f07c7c" opacity=".2"/><ellipse cx="394" cy="374" rx="24" ry="12" fill="#f07c7c" opacity=".2"/>';
    o += '<path d="M292,368 C296,378 306,380 312,372" fill="none" stroke="' + sk.line + '" stroke-width="5" stroke-linecap="round"/>';
    return o;
  }
  // top básico de quem não escolheu roupa (mulher) e bermuda base
  function baseWear(c){
    var o = '';
    if(c.sexo === 'F') o += cel('M206,538 C240,528 270,536 300,544 C330,536 360,528 394,538 C402,566 400,600 392,626 C360,638 330,640 300,636 C270,640 240,638 208,626 C200,600 198,566 206,538 Z', '#c9ced8', '#a8aebb', -10, -4, 6, L('M300,548 L300,632', '#a8aebb', 3, .6));
    return o;
  }
  // ---------- olhos ----------
  var EYEC = {castanho: '#6b4a36', preto: '#2a2230', azul: '#3d7fd6', verde: '#3f9a5c', cinza: '#7d8796', ambar: '#c98a2a', roxo: '#7b52c8', x_ki: '#39d6ff', x_dourado: '#ffc21a', x_vermelho: '#e8283a', x_prata: '#cfd8ea'};
  function eyeShape(style, side){
    var f = side ? mirror : function(x){ return x; };
    var S = {
      normal: 'M198,326 C204,292 248,280 280,294 C292,310 292,338 280,350 C256,364 214,360 202,344 Z',
      grande: 'M194,328 C198,286 250,270 284,288 C298,308 298,344 282,358 C254,374 210,368 198,348 Z',
      determinado: 'M198,324 C210,300 250,290 282,300 C290,316 288,336 278,346 C254,358 216,354 202,340 Z',
      bravo: 'M198,318 C220,310 254,300 286,292 C292,312 290,336 278,346 C254,358 216,354 202,338 Z',
      serio: 'M198,328 C212,310 250,302 282,310 C290,322 288,338 278,346 C254,356 216,354 202,342 Z'
    };
    return f(S[style] || S.normal);
  }
  function eyes(c){
    var st = c.olhos || 'normal', col = EYEC[c.corOlhos] || EYEC.castanho, glow = /^x_/.test(c.corOlhos || ''), o = '', F_ = c.sexo === 'F';
    var browY = {bravo: 'M198,268 C222,266 256,276 284,292 L280,304 C254,292 224,284 200,284 Z', determinado: 'M196,266 C222,250 256,252 282,264 L278,278 C254,268 226,266 202,280 Z', serio: 'M198,278 C222,268 256,268 282,274 L280,288 C254,282 224,282 202,292 Z', feliz: 'M198,258 C222,236 256,236 280,246 L276,260 C254,252 226,252 204,272 Z', piscando: 'M196,262 C220,242 254,240 278,250 L274,266 C252,258 226,260 202,276 Z'};
    var BROW = browY[st] || 'M196,262 C220,242 254,240 278,250 L274,266 C252,258 226,260 202,276 Z';
    o += '<g transform="translate(0 ' + (F_ ? 4 : 0) + ')">' + F(BROW, INK) + F(mirror(BROW), INK) + '</g>';
    var CY = {normal: 324, grande: 324, determinado: 324, bravo: 326, serio: 330}[st] || 324;
    var R = {normal: 25, grande: 30, determinado: 23, bravo: 22, serio: 20}[st] || 25;
    for(var m = 0; m < 2; m++){
      var cx = m ? 359 : 241, cy = CY, closed = st === 'feliz' || (st === 'piscando' && m === 1);
      if(closed){
        var arc = m ? mirror('M204,332 C220,306 258,302 280,328') : 'M204,332 C220,306 258,302 280,328';
        o += L(arc, INK, 8);
        if(F_) o += L(m ? mirror('M200,326 L190,318 M206,318 L198,308') : 'M200,326 L190,318 M206,318 L198,308', INK, 4);
        continue;
      }
      var W = eyeShape(st, m), id = 'pe' + (++UID), r = R;
      o += '<clipPath id="' + id + '"><path d="' + W + '"/></clipPath>' + F(W, '#fff');
      o += '<g clip-path="url(#' + id + ')">' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '" stroke="' + dk(col, .5) + '" stroke-width="4"/>' +
        '<path d="M' + (cx - r) + ',' + cy + ' A' + r + ',' + r + ' 0 0 1 ' + (cx + r) + ',' + cy + ' Z" fill="' + dk(col, .45) + '" opacity=".55"/>' +
        '<ellipse cx="' + cx + '" cy="' + (cy + r * .5) + '" rx="' + (r * .62) + '" ry="' + (r * .3) + '" fill="' + lt(col, .35) + '" opacity=".7"/>' +
        (glow ? '' : '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .42) + '" fill="#140c0a"/>') +
        L(m ? mirror('M196,302 C228,290 262,290 292,302') : 'M196,302 C228,290 262,290 292,302', '#000', 10, .1) + '</g>';
      o += '<circle cx="' + (cx - r * .34) + '" cy="' + (cy - r * .36) + '" r="' + (r * .28) + '" fill="#fff"/><circle cx="' + (cx + r * .36) + '" cy="' + (cy + r * .3) + '" r="' + (r * .13) + '" fill="#fff" opacity=".9"/>';
      var lid = {normal: 'M192,322 C202,288 248,274 286,294', grande: 'M190,324 C196,282 250,264 290,286', determinado: 'M194,322 C210,298 250,286 288,298', bravo: 'M194,318 C220,308 254,298 290,288', serio: 'M194,330 C212,308 250,300 288,308'}[st] || 'M192,322 C202,288 248,274 286,294';
      o += L(m ? mirror(lid) : lid, INK, 9);
      if(F_) o += L(m ? mirror('M194,318 L182,308 M200,306 L192,294 M212,296 L208,284') : 'M194,318 L182,308 M200,306 L192,294 M212,296 L208,284', INK, 4.5);
      o += O(W, 3.5).replace('stroke-width="3.5"', 'stroke-width="3.5" opacity=".55"');
      if(glow) o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 6) + '" fill="' + col + '" opacity=".22"/>';
    }
    return o;
  }
  // ---------- boca ----------
  function mouth(c, sk){
    var st = c.boca || 'sorriso', o = '';
    switch(st){
      case 'confiante': o += L('M266,404 C290,414 318,410 338,394', INK, 5.5) + L('M334,392 L342,388', INK, 4); break;
      case 'aberta': o += '<path d="M258,398 C280,410 320,410 342,398 C338,430 318,442 300,442 C282,442 262,430 258,398 Z" fill="#7a2232" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M270,402 C288,410 312,410 330,402 L328,410 C310,416 290,416 272,410 Z" fill="#fff"/><path d="M280,430 C292,424 308,424 320,430 C312,438 288,438 280,430 Z" fill="#e8687a"/>'; break;
      case 'grito': o += '<path d="M262,392 C284,386 316,386 338,392 C344,420 330,450 300,452 C270,450 256,420 262,392 Z" fill="#6a1a28" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M268,394 C290,390 310,390 332,394 L330,404 C310,400 290,400 270,404 Z" fill="#fff"/><path d="M272,444 C290,436 310,436 328,444 L326,438 C310,432 290,432 274,438 Z" fill="#fff"/>'; break;
      case 'seria': o += L('M272,410 C290,408 310,408 328,410', INK, 5.5); break;
      case 'dentes': o += '<path d="M260,398 C284,412 316,412 340,398 C338,416 320,426 300,426 C280,426 262,416 260,398 Z" fill="#fff" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' + L('M272,410 L328,410 M286,404 L286,422 M300,406 L300,426 M314,404 L314,422', INK, 2.5, .6); break;
      case 'lingua': o += L('M262,402 C284,416 316,416 340,402', INK, 5.5) + '<path d="M296,410 C296,430 326,432 326,412" fill="#e8687a" stroke="' + INK + '" stroke-width="4"/>'; break;
      case 'surpresa': o += '<ellipse cx="300" cy="414" rx="16" ry="20" fill="#7a2232" stroke="' + INK + '" stroke-width="5"/>'; break;
      default: o += L('M262,404 C284,416 316,416 340,402', INK, 5.5) + L('M288,422 C296,428 306,428 314,422', sk.line, 4);
    }
    return o;
  }
  // ---------- marcas no rosto ----------
  function faceMark(c, sk){
    switch(c.rosto){
      case 'cicatriz': return L('M372,282 L404,350 M384,300 L370,308 M396,326 L382,332', '#a8524a', 5) ;
      case 'curativo': return '<g transform="rotate(-20 210 380)"><rect x="180" y="368" width="60" height="22" rx="8" fill="#f3dcc0" stroke="' + INK + '" stroke-width="4"/><path d="M204,372 L204,386 M216,372 L216,386" stroke="#c9a888" stroke-width="3"/></g>';
      case 'marcas': return F(both('M176,372 L222,364 L218,374 L178,382 Z M180,392 L220,384 L216,394 L182,400 Z'), '#d8312f');
      case 'sardas': return '<g fill="' + sk.line + '" opacity=".7">' + [[196, 366], [212, 372], [204, 384], [404, 366], [388, 372], [396, 384]].map(function(p){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5"/>'; }).join('') + '</g>';
      case 'joia': return '<path d="M300,206 L312,224 L300,242 L288,224 Z" fill="#ff4b8a" stroke="' + INK + '" stroke-width="4"/><path d="M300,212 L306,224 L300,232" fill="#ffc2d8"/>';
      case 'pontos': return '<g fill="' + sk.line + '">' + [[270, 178], [300, 170], [330, 178], [270, 206], [300, 198], [330, 206]].map(function(p){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>'; }).join('') + '</g>';
      case 'x_selo': return '<path d="M300,200 L314,222 L300,244 L286,222 Z" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/><circle cx="300" cy="222" r="5" fill="#fff"/>';
    }
    return '';
  }
  // ---------- barba ----------
  function beard(c){
    var col = HAIRC[c.corCabelo] || HAIRC.preto, sh = dk(col, .3), o = '';
    switch(c.barba){
      case 'bigode': return cel('M258,392 C272,380 292,380 300,388 C308,380 328,380 342,392 C330,402 314,400 300,394 C286,400 270,402 258,392 Z', col, sh, -3, -3, 4);
      case 'cavanhaque': return cel('M282,432 C290,440 310,440 318,432 C322,446 312,464 300,466 C288,464 278,446 282,432 Z', col, sh, -3, -3, 4) + cel('M266,394 C280,386 294,388 300,392 C306,388 320,386 334,394 C322,400 310,398 300,396 C290,398 278,400 266,394 Z', col, sh, -2, -2, 3.5);
      case 'curta': return '<path d="M172,380 C176,420 230,462 300,462 C370,462 424,420 428,380 C418,414 380,444 340,444 C330,430 316,426 300,430 C284,426 270,430 260,444 C220,444 182,414 172,380 Z" fill="' + col + '" opacity=".85"/>' + O('M172,380 C176,420 230,462 300,462 C370,462 424,420 428,380', 6);
      case 'cheia': return cel('M166,372 C170,440 230,500 300,504 C370,500 430,440 434,372 C420,410 384,432 350,432 C338,424 320,420 300,424 C280,420 262,424 250,432 C216,432 180,410 166,372 Z', col, sh, -8, -6, 6, L('M230,450 C240,470 252,482 264,490 M370,450 C360,470 348,482 336,490 M300,440 L300,496', sh, 4, .7)) + cel('M262,394 C278,384 294,386 300,392 C306,386 322,384 338,394 C324,402 310,400 300,396 C290,400 276,402 262,394 Z', col, sh, -2, -2, 4);
      case 'mestre': return cel('M176,380 C190,460 240,520 278,600 C288,620 312,620 322,600 C360,520 410,460 424,380 C404,420 376,436 350,436 C336,426 318,424 300,428 C282,424 264,426 250,436 C224,436 196,420 176,380 Z', '#eef0f6', '#c4c8d6', -8, -6, 6, L('M250,470 C262,520 276,560 288,596 M350,470 C338,520 324,560 312,596 M300,446 L300,606', '#c4c8d6', 4, .8)) + cel('M250,396 C270,382 292,384 300,392 C308,384 330,382 350,396 C340,420 312,412 300,404 C288,412 260,420 250,396 Z', '#eef0f6', '#c4c8d6', -2, -2, 4);
      case 'bigode_grosso': return cel('M240,394 C260,370 292,374 300,388 C308,374 340,370 360,394 C380,410 394,400 404,384 C400,420 362,426 336,410 C320,404 308,404 300,400 C292,404 280,404 264,410 C238,426 200,420 196,384 C206,400 220,410 240,394 Z', col, sh, -3, -3, 4.5);
      case 'barba_lorde': return cel('M276,430 C286,442 314,442 324,430 C330,460 316,500 300,516 C284,500 270,460 276,430 Z', col, sh, -3, -3, 4.5) + cel('M252,398 C270,382 292,384 300,392 C308,384 330,382 348,398 C356,410 366,412 374,404 C370,426 340,428 322,414 C312,408 306,406 300,404 C294,406 288,408 278,414 C260,428 230,426 226,404 C234,412 244,410 252,398 Z', col, sh, -2, -2, 4);
      case 'costeleta': return F('M146,300 C150,340 160,372 180,396 C186,370 178,334 172,300 Z', col) + F(mirror('M146,300 C150,340 160,372 180,396 C186,370 178,334 172,300 Z'), col);
    }
    return o;
  }
  // ---------- cabelo ----------
  var HAIRC = {preto: '#2a2533', castanho: '#6b3f26', ruivo: '#c8502a', loiro: '#f0c75e', azul: '#3a74d8', rosa: '#f07ab4', roxo: '#7d4fd0', verde: '#3faa5c', prata: '#c8ceda', branco: '#f2f4f8', vermelho: '#d8312f',
    x_ki_dourado: '#ffd23a', x_ki_azul: '#3ccfff', x_ki_prata: '#e8eefc', x_ki_rosa: '#ff6fb0', x_arcoiris: '#ff7a3a'};
  function spikes(pts){ // lista de [x,y] alternando base/ponta, fecha com curva
    var d = 'M' + pts[0][0] + ',' + pts[0][1];
    for(var i = 1; i < pts.length; i++){
      var p = pts[i], q = pts[i - 1], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ' Q' + (mx + (i % 2 ? -6 : 6)) + ',' + (my + (i % 2 ? 4 : -4)) + ' ' + p[0] + ',' + p[1];
    }
    return d + ' Z';
  }
  var HAIR = {
    espetado: {cap: true, front: spikes([[148, 300], [112, 214], [164, 220], [130, 128], [204, 162], [214, 58], [262, 130], [304, 30], [330, 124], [394, 52], [392, 150], [468, 116], [440, 210], [492, 222], [452, 300], [436, 236], [404, 210], [390, 260], [352, 206], [330, 246], [298, 198], [264, 252], [244, 206], [216, 262], [196, 212], [168, 244]]), back: ''},
    rebelde: {cap: true, front: spikes([[146, 310], [104, 250], [150, 232], [112, 168], [180, 178], [170, 104], [238, 136], [262, 64], [306, 120], [350, 60], [366, 132], [430, 96], [424, 170], [486, 174], [452, 238], [494, 284], [450, 300], [430, 244], [398, 222], [376, 276], [344, 214], [320, 262], [290, 210], [256, 270], [236, 214], [200, 258], [186, 220], [164, 264]]), back: ''},
    principe: {cap: true, front: spikes([[150, 300], [140, 200], [176, 130], [160, 70], [222, 96], [236, 20], [282, 80], [304, 0], [326, 80], [372, 18], [380, 96], [440, 70], [426, 132], [462, 200], [450, 300], [430, 230], [404, 190], [372, 186], [340, 150], [300, 176], [260, 150], [228, 186], [196, 190], [168, 232]]), back: ''},
    moicano: {front: spikes([[262, 208], [244, 120], [270, 140], [260, 50], [292, 104], [300, 20], [314, 104], [344, 50], [334, 140], [358, 120], [338, 208], [300, 196]]), back: '', sides: true},
    curto: {front: 'M146,282 C138,170 200,96 300,92 C400,96 462,170 454,282 C446,250 434,226 414,212 C420,236 416,250 410,254 C394,222 370,206 340,204 C350,220 348,232 342,236 C320,214 280,210 254,224 C258,212 256,204 252,198 C216,206 192,226 180,252 C176,240 178,226 184,214 C164,226 152,254 146,282 Z', back: ''},
    franja: {front: 'M138,300 C126,170 196,84 300,82 C404,84 474,170 462,300 L448,300 C444,266 438,248 430,240 L414,286 L398,244 L380,284 L362,244 L344,286 L326,244 L308,286 L290,244 L272,286 L254,244 L236,286 L218,244 L200,286 L184,244 L170,246 C162,262 156,282 152,300 Z', back: 'M138,300 C134,350 140,400 156,430 L196,420 C180,380 176,330 178,290 Z M462,300 C466,350 460,400 444,430 L404,420 C420,380 424,330 422,290 Z'},
    topete: {front: 'M150,280 C140,190 176,120 232,92 C220,70 250,40 300,38 C360,36 420,60 446,110 C470,160 462,230 452,280 C444,246 430,226 410,214 C400,190 372,170 340,160 C300,150 270,160 250,176 C220,196 196,212 180,240 C168,250 156,264 150,280 Z', back: ''},
    rabo: {front: 'M146,286 C134,170 200,94 300,90 C400,94 466,170 454,286 C440,240 412,206 370,196 C376,210 374,222 368,226 C344,204 300,198 262,214 C266,202 264,196 260,190 C214,204 176,236 146,286 Z', back: 'M380,120 C440,104 520,140 514,240 C510,320 480,400 444,470 C468,380 478,300 452,220 C440,180 412,150 380,140 Z'},
    coque: {front: 'M146,286 C134,170 200,94 300,90 C400,94 466,170 454,286 C440,240 412,206 370,196 C376,210 374,222 368,226 C344,204 300,198 262,214 C266,202 264,196 260,190 C214,204 176,236 146,286 Z', back: '', bun: true},
    longo: {front: 'M140,320 C124,180 196,84 300,82 C404,84 476,180 460,320 C450,270 432,232 404,212 C390,232 370,240 350,236 C362,226 366,214 364,202 C330,214 300,214 270,204 C270,218 262,230 248,236 C226,240 208,232 196,212 C170,232 150,270 140,320 Z', back: 'M136,280 C118,380 120,480 150,560 L210,540 C186,470 180,390 184,300 Z M464,280 C482,380 480,480 450,560 L390,540 C414,470 420,390 416,300 Z'},
    longo_rebelde: {cap: true, front: spikes([[146, 310], [120, 230], [160, 224], [140, 140], [210, 160], [222, 80], [276, 130], [304, 60], [330, 130], [384, 80], [392, 160], [460, 140], [440, 224], [480, 230], [454, 310], [430, 240], [400, 214], [380, 262], [350, 212], [326, 254], [300, 206], [272, 256], [248, 212], [224, 262], [200, 214], [170, 240]]), back: spikes([[150, 260], [96, 330], [130, 340], [80, 430], [130, 420], [100, 520], [170, 470], [180, 420], [420, 420], [430, 470], [500, 520], [470, 420], [520, 430], [470, 340], [504, 330], [450, 260]])},
    tranca: {front: 'M146,286 C134,170 200,94 300,90 C400,94 466,170 454,286 C440,240 412,206 370,196 C376,210 374,222 368,226 C344,204 300,198 262,214 C266,202 264,196 260,190 C214,204 176,236 146,286 Z', back: '', braid: true},
    cacheado: {front: 'M128,300 C96,260 110,200 140,180 C130,130 170,96 210,104 C230,70 280,60 300,76 C330,56 376,66 394,102 C436,96 476,130 462,180 C494,206 500,262 472,300 C460,270 444,250 424,246 C416,226 396,216 376,220 C360,206 336,204 320,214 C300,200 274,202 260,214 C240,206 216,214 206,232 C182,232 162,250 156,272 C146,280 136,290 128,300 Z', back: 'M128,300 C112,350 130,400 162,420 L170,330 Z M472,300 C488,350 470,400 438,420 L430,330 Z', curly: true},
    repartido: {front: 'M140,300 C126,176 196,90 300,88 C404,90 474,176 460,300 C452,262 440,236 418,222 C384,212 336,190 300,150 C264,190 216,212 182,222 C160,236 148,262 140,300 Z', back: ''},
    afro: {front: 'M112,292 C66,210 96,96 186,62 C240,34 360,34 414,62 C504,96 534,210 488,292 C470,252 442,228 412,222 C382,208 342,212 300,212 C258,212 218,208 188,222 C158,228 130,252 112,292 Z', back: '', curly: true, grow: 1.02},
    mecha: {cap: true, front: spikes([[148, 300], [112, 214], [164, 220], [130, 128], [204, 162], [214, 58], [262, 130], [304, 30], [330, 124], [394, 52], [392, 150], [468, 116], [440, 210], [492, 222], [452, 300], [436, 236], [404, 210], [390, 260], [352, 206], [330, 246], [298, 198], [264, 252], [244, 206], [216, 262], [196, 212], [168, 244]]) + ' M296,200 C276,236 280,272 300,300 C298,268 306,236 318,210 Z', back: ''},
    besta: {cap: true, front: spikes([[148, 300], [118, 196], [160, 182], [146, 62], [210, 112], [228, -12], [280, 70], [300, -64], [322, 70], [372, -12], [390, 112], [454, 62], [440, 182], [482, 196], [452, 300], [430, 230], [400, 200], [372, 244], [344, 200], [322, 238], [300, 196], [278, 238], [256, 200], [228, 244], [200, 200], [172, 232]]), back: ''},
    juba: {cap: true, front: spikes([[148, 300], [110, 210], [160, 204], [128, 110], [204, 150], [210, 40], [262, 120], [300, 10], [338, 120], [390, 40], [396, 150], [472, 110], [440, 204], [490, 210], [452, 300], [432, 236], [402, 212], [384, 262], [350, 208], [326, 250], [300, 200], [274, 250], [250, 208], [216, 262], [198, 212], [168, 236]]), back: spikes([[150, 250], [80, 330], [120, 350], [60, 470], [120, 460], [70, 600], [140, 560], [120, 700], [190, 620], [200, 480], [400, 480], [410, 620], [480, 700], [460, 560], [530, 600], [480, 460], [540, 470], [480, 350], [520, 330], [450, 250]])},
    chamas: {cap: true, front: spikes([[148, 300], [100, 200], [152, 196], [110, 90], [196, 130], [190, 20], [256, 96], [300, -20], [344, 96], [410, 20], [404, 130], [490, 90], [448, 196], [500, 200], [452, 300], [430, 232], [398, 196], [380, 250], [348, 196], [326, 240], [300, 190], [274, 240], [252, 196], [220, 250], [202, 196], [170, 232]]), back: spikes([[160, 240], [70, 300], [120, 330], [60, 420], [140, 380], [150, 300], [450, 300], [460, 380], [540, 420], [480, 330], [530, 300], [440, 240]])}
  };
  var CAP = 'M142,268 C134,150 200,70 300,68 C400,70 466,150 458,268 C440,236 420,220 400,214 L200,214 C180,220 160,236 142,268 Z';
  function hairPaint(d, col){
    var sh = dk(col, .32), hi = lt(col, .45);
    return cel(d, col, sh, -10, -10, 7, L('M214,130 C236,160 248,190 254,214 M300,96 C304,136 302,176 298,206 M386,130 C364,160 352,190 346,214', sh, 4, .55) + '<path d="M196,154 C236,112 300,100 344,112" fill="none" stroke="' + hi + '" stroke-width="12" stroke-linecap="round" opacity=".55"/>');
  }
  function hairBack(c){
    var h = HAIR[c.cabelo]; if(!h) return '';
    var col = HAIRC[c.corCabelo] || HAIRC.preto, o = '';
    if(h.back) o += cel(h.back, col, dk(col, .32), -8, -6, 7);
    if(h.bun) o += cel('M252,80 C252,40 348,40 348,80 C348,112 252,112 252,80 Z', col, dk(col, .32), -6, -6, 7) + L('M266,72 C280,60 320,60 334,72', lt(col, .4), 6, .6);
    if(h.braid){
      for(var i = 0; i < 5; i++){ var y = 300 + i * 52; o += cel('M436,' + y + ' C470,' + (y + 4) + ' 474,' + (y + 44) + ' 446,' + (y + 54) + ' C424,' + (y + 50) + ' 416,' + (y + 10) + ' 436,' + y + ' Z', col, dk(col, .32), -4, -4, 5); }
      o += cel('M430,180 C470,200 470,280 440,310 L420,300 C440,270 440,220 418,196 Z', col, dk(col, .32), -4, -4, 6);
    }
    return o;
  }
  var COVER = {bandana: 1, bone: 1, turbante: 1, capacete: 1, chapeu: 1};
  function hairFront(c){
    var h = HAIR[c.cabelo]; if(!h) return '';
    if(COVER[c.cabeca] && h.cap) h = HAIR.curto;
    var col = HAIRC[c.corCabelo] || HAIRC.preto, o = '';
    if(c.corCabelo === 'x_arcoiris'){
      var id = 'pg' + (++UID);
      o += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a7a"/><stop offset=".33" stop-color="#ffd23f"/><stop offset=".66" stop-color="#4fe0a0"/><stop offset="1" stop-color="#6a8cff"/></linearGradient></defs>';
      return o + '<g' + (h.cap ? '' : ' transform="translate(300 300) scale(' + (h.grow || 1.08) + ') translate(-300 -300)"') + '><path d="' + h.front + '" fill="url(#' + id + ')"/>' + O(h.front, 7) + '</g>';
    }
    if(h.sides) o += F('M136,290 C128,150 198,72 300,70 C402,72 472,150 464,290 C446,246 420,222 392,214 C350,206 250,206 208,214 C180,222 154,246 136,290 Z', dk(col, .1), .55) + L('M150,250 C170,200 200,160 236,140 M450,250 C430,200 400,160 364,140', dk(col, .3), 4, .4);
    if(h.cap) o += cel(CAP, col, dk(col, .32), -10, -10, 7);
    o += h.cap ? hairPaint(h.front, col) : '<g transform="translate(300 300) scale(' + (h.grow || 1.08) + ') translate(-300 -300)">' + hairPaint(h.front, col) + '</g>';
    if(h.curly) o += L('M170,200 C180,190 194,192 198,204 M230,150 C240,140 254,142 258,154 M330,140 C340,130 354,132 358,144 M400,190 C410,180 424,182 428,194', dk(col, .35), 4, .8);
    return o;
  }
  function hairGlow(c){
    var k = c.corCabelo || ''; if(!/^x_ki/.test(k) || !HAIR[c.cabelo] || COVER[c.cabeca]) return '';
    var col = HAIRC[k], id = 'pf' + (++UID);
    return '<defs><filter id="' + id + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter></defs><path d="' + HAIR[c.cabelo].front + '" fill="' + col + '" opacity=".75" filter="url(#' + id + ')" transform="translate(300 220) scale(1.08) translate(-300 -220)"/>';
  }
  // ---------- roupa (parte de cima) ----------
  var CLOTH = {laranja: '#f07a1e', azul: '#2f62d0', vermelho: '#d8312f', verde: '#2f9a5e', roxo: '#7a4cc8', preto: '#2b2c38', branco: '#eef0f6', amarelo: '#f2c230', ciano: '#1fb3c8', rosa: '#ee6aa8', marrom: '#8a5a32', cinza: '#8f96a6', x_ouro: '#e8b22a', x_prata: '#c8d2e4'};
  function cl(k, def){ return CLOTH[k] || CLOTH[def] || '#2f62d0'; }
  function sleeves(c, col, long){
    if(NEWB){ SLV = {col: col, long: !!long}; return ''; }
    var S = c.sexo === 'F' ? G.SLEEVE_F : G.SLEEVE, A = c.sexo === 'F' ? G.ARM_F : G.ARM;
    var d = long ? A : S;
    var o = cel(d, col, dk(col, .28), -10, -6, 7) + cel(mirror(d), col, dk(col, .28), -10, -6, 7);
    if(!long) o += L(both(c.sexo === 'F' ? 'M106,600 L164,618' : 'M82,602 L148,620'), dk(col, .35), 5);
    return o;
  }
  function bcel(){ return '\u0001' + cel.apply(null, arguments) + '\u0002'; }
  var SLV = null;
  function torsoD(c){ return c.sexo === 'F' ? G.TORSO_F : G.TORSO; }
  var TOP = {
    kimono: function(c){
      var a = cl(c.corRoupa, 'laranja'), b = cl(c.corRoupa2, 'azul'), o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, F('M258,486 L300,600 L342,486 C330,496 270,496 258,486 Z', b) + L('M258,486 L300,600 M342,486 L300,600', dk(a, .4), 5) + L('M250,560 C260,620 262,680 260,740 M350,560 C340,620 338,680 340,740', dk(a, .3), 4, .6));
      o += sleeves(c, a, false);
      o += bcel('M208,712 C260,722 340,722 392,712 L394,758 C340,768 260,768 206,758 Z', b, dk(b, .3), -6, -4, 6);
      o += bcel('M300,722 C292,750 280,780 272,800 L296,800 C302,780 306,756 308,724 Z', b, dk(b, .3), -3, -3, 5);
      return o;
    },
    kimono_regata: function(c){
      var a = cl(c.corRoupa, 'azul'), b = cl(c.corRoupa2, 'vermelho'), o = '';
      o += bcel('M230,490 C210,520 204,560 208,600 C214,650 214,700 212,800 L388,800 C386,700 386,650 392,600 C396,560 390,520 370,490 C350,500 250,500 230,490 Z', a, dk(a, .25), -16, -4, 7, F('M262,490 L300,590 L338,490 Z', b) + L('M262,490 L300,590 L338,490', dk(a, .4), 5));
      o += bcel('M208,712 C260,722 340,722 392,712 L394,758 C340,768 260,768 206,758 Z', b, dk(b, .3), -6, -4, 6);
      return o;
    },
    regata: function(c){
      var a = cl(c.corRoupa, 'branco');
      return bcel('M236,500 C218,540 212,580 214,620 C216,680 214,740 212,800 L388,800 C386,740 384,680 386,620 C388,580 382,540 364,500 C352,560 248,560 236,500 Z', a, dk(a, .22), -16, -4, 7, L('M236,500 C252,556 348,556 364,500', dk(a, .3), 4, .6));
    },
    camiseta: function(c){
      var a = cl(c.corRoupa, 'vermelho');
      return bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, F('M262,486 C276,512 324,512 338,486 C324,496 276,496 262,486 Z', dk(a, .3)) + L('M262,486 C276,520 324,520 338,486', dk(a, .45), 5)) + sleeves(c, a, false) + '<circle cx="250" cy="560" r="22" fill="' + lt(a, .85) + '" stroke="' + INK + '" stroke-width="4"/><path d="M250,546 L254,556 L265,557 L256,564 L259,575 L250,569 L241,575 L244,564 L235,557 L246,556 Z" fill="' + a + '"/>';
    },
    jaqueta: function(c){
      var a = cl(c.corRoupa, 'preto'), b = cl(c.corRoupa2, 'laranja'), o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, F('M266,488 L300,800 L334,488 C320,500 280,500 266,488 Z', b) + L('M266,488 L300,800 M334,488 L300,800', INK, 5) + F('M258,486 L232,560 L270,540 Z M342,486 L368,560 L330,540 Z', dk(a, .2)) + L('M258,486 L232,560 L270,540 M342,486 L368,560 L330,540', INK, 4));
      o += sleeves(c, a, true);
      return o;
    },
    moletom: function(c){
      var a = cl(c.corRoupa, 'cinza'), o = '';
      o += cel('M222,480 C220,440 380,440 378,480 C372,500 228,500 222,480 Z', a, dk(a, .25), -6, -4, 6);
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, cel('M230,640 L370,640 L380,720 L220,720 Z', dk(a, .08), dk(a, .2), -4, -4, 4) + L('M286,500 L282,580 M314,500 L318,580', lt(a, .8), 4));
      o += sleeves(c, a, true);
      return o;
    },
    colete: function(c){
      var a = cl(c.corRoupa, 'verde'), b = cl(c.corRoupa2, 'preto'), o = '';
      o += bcel(torsoD(c), b, dk(b, .25), -18, -4, 7);
      o += sleeves(c, b, false);
      o += bcel('M226,494 C204,520 200,560 206,600 C212,660 212,720 212,800 L292,800 L292,520 C276,520 252,510 238,492 Z', a, dk(a, .25), -10, -4, 6, L('M216,560 L290,560 M214,620 L290,620 M212,680 L290,680 M212,740 L290,740', dk(a, .35), 4, .8));
      o += bcel(mirror('M226,494 C204,520 200,560 206,600 C212,660 212,720 212,800 L292,800 L292,520 C276,520 252,510 238,492 Z'), a, dk(a, .25), -10, -4, 6, L(mirror('M216,560 L290,560 M214,620 L290,620 M212,680 L290,680 M212,740 L290,740'), dk(a, .35), 4, .8));
      return o;
    },
    armadura: function(c){
      var a = cl(c.corRoupa2, 'azul'), plate = cl(c.corRoupa, 'branco'), trim = c.corRoupa === 'x_ouro' ? '#ffe27a' : '#e8c048', o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7);
      o += sleeves(c, a, true);
      o += bcel('M214,528 C250,512 350,512 386,528 C398,580 392,640 380,700 C340,716 260,716 220,700 C208,640 202,580 214,528 Z', plate, dk(plate, .22), -12, -6, 7, L('M226,640 C260,652 340,652 374,640 M232,676 C264,688 336,688 368,676', dk(plate, .3), 4, .7) + L('M300,530 L300,640', dk(plate, .2), 4, .5));
      o += cel('M216,516 C190,496 140,496 112,518 C100,540 104,566 120,576 C150,560 190,556 222,560 Z', trim, dk(trim, .25), -6, -6, 6) + cel(mirror('M216,516 C190,496 140,496 112,518 C100,540 104,566 120,576 C150,560 190,556 222,560 Z'), trim, dk(trim, .25), -6, -6, 6);
      o += bcel('M218,700 C260,716 340,716 382,700 L388,744 C340,758 260,758 212,744 Z', trim, dk(trim, .25), -4, -4, 6);
      return o;
    },
    manto: function(c){
      var a = cl(c.corRoupa, 'roxo'), b = cl(c.corRoupa2, 'amarelo'), o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, F('M262,486 L300,560 L338,486 Z', lt(a, .7)) + L('M262,486 L300,560 L338,486', INK, 4));
      o += sleeves(c, a, true);
      o += cel('M232,488 C210,494 190,500 176,512 L196,526 C212,514 232,506 252,500 Z', b, dk(b, .2), -3, -3, 4) + cel(mirror('M232,488 C210,494 190,500 176,512 L196,526 C212,514 232,506 252,500 Z'), b, dk(b, .2), -3, -3, 4);
      o += bcel('M208,712 C260,724 340,724 392,712 L394,748 C340,760 260,760 206,748 Z', b, dk(b, .25), -4, -4, 6);
      return o;
    },
    tunica: function(c){
      var a = cl(c.corRoupa, 'vermelho'), b = cl(c.corRoupa2, 'amarelo'), o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, L('M300,500 L300,800', dk(a, .4), 4) + [540, 590, 640, 690].map(function(y){ return L('M282,' + y + ' L318,' + y, b, 6) + '<circle cx="300" cy="' + y + '" r="5" fill="' + b + '" stroke="' + INK + '" stroke-width="3"/>'; }).join(''));
      o += cel('M262,486 C270,470 330,470 338,486 C324,500 276,500 262,486 Z', b, dk(b, .25), -3, -3, 5);
      o += sleeves(c, a, false);
      return o;
    },
    uniforme: function(c){
      var a = cl(c.corRoupa, 'azul'), b = cl(c.corRoupa2, 'branco'), o = '';
      o += bcel(torsoD(c), a, dk(a, .22), -18, -4, 7, L(both('M230,520 C250,600 256,680 250,800'), lt(a, .25), 6, .5));
      o += sleeves(c, a, true);
      return o;
    },
    cropped: function(c){
      var a = cl(c.corRoupa, 'rosa'), b = cl(c.corRoupa2, 'branco'), o = '';
      o += bcel('M204,516 C240,500 360,500 396,516 C404,552 402,590 394,626 C352,642 248,642 206,626 C198,590 196,552 204,516 Z', a, dk(a, .25), -12, -4, 7, L('M206,612 C250,624 350,624 394,612', b, 6) + L('M262,506 C276,530 324,530 338,506', dk(a, .4), 5));
      o += sleeves(c, a, false);
      return o;
    },
    qipao: function(c){
      var a = cl(c.corRoupa, 'vermelho'), b = cl(c.corRoupa2, 'amarelo'), o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, L('M296,500 C330,520 354,544 362,590', b, 6) + [530, 556, 582].map(function(y, i){ return L('M' + (318 + i * 14) + ',' + y + ' l16,0', b, 5); }).join('') + '<g fill="' + lt(a, .3) + '" opacity=".5"><circle cx="248" cy="640" r="9"/><circle cx="360" cy="690" r="7"/><circle cx="270" cy="730" r="6"/></g>');
      o += sleeves(c, a, false);
      o += cel('M262,472 C272,458 328,458 338,472 L342,502 C320,512 280,512 258,502 Z', a, dk(a, .25), -3, -3, 5, L('M262,500 C280,508 320,508 338,500', b, 5));
      return o;
    },
    macacao: function(c){
      var a = cl(c.corRoupa, 'rosa'), b = cl(c.corRoupa2, 'roxo'), o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, L('M300,496 L300,800', dk(a, .4), 4) + '<rect x="290" y="500" width="20" height="16" rx="4" fill="#dfe6f2" stroke="' + INK + '" stroke-width="3"/>' + cel('M226,560 L280,560 L280,600 L226,600 Z', dk(a, .08), dk(a, .25), -3, -3, 4));
      o += sleeves(c, a, true);
      o += bcel('M208,708 C260,720 340,720 392,708 L394,744 C340,756 260,756 206,744 Z', b, dk(b, .3), -4, -4, 6, '<rect x="284" y="714" width="32" height="26" rx="5" fill="#ffd23f" stroke="' + INK + '" stroke-width="3"/>');
      o += cel('M246,480 L300,500 L354,480 L346,506 L300,524 L254,506 Z', lt(a, .4), dk(a, .1), -3, -3, 5);
      return o;
    },
    x_traje_guerreira: function(c){
      var a = cl(c.corRoupa, 'roxo'), b = '#ffd23f', o = TOP.cropped(c);
      o += cel('M226,500 C196,476 140,478 116,512 C110,536 120,556 138,562 C160,540 196,530 232,528 Z', a, dk(a, .3), -6, -6, 6, L('M126,520 C150,500 190,496 222,508', b, 5));
      o += '<circle cx="300" cy="560" r="14" fill="' + b + '" stroke="' + INK + '" stroke-width="4"/>';
      return o;
    },
    x_vestido_estelar: function(c){
      var id = 'pg' + (++UID), o = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a9c"/><stop offset="1" stop-color="#7a4cff"/></linearGradient></defs>';
      o += bcel('M236,496 C214,530 208,570 212,610 C216,680 214,740 212,800 L388,800 C386,740 384,680 388,610 C392,570 386,530 364,496 C346,520 254,520 236,496 Z', 'url(#' + id + ')', '#2a1a70', -14, -4, 7, [[262, 600], [330, 640], [290, 700], [350, 740], [250, 760], [320, 560]].map(function(q){ return '<path transform="translate(' + q[0] + ' ' + q[1] + ')" d="M0,-7 L2,-2 7,0 2,2 0,7 -2,2 -7,0 -2,-2 Z" fill="#fff6c8"/>'; }).join('') + L('M236,496 C254,524 346,524 364,496', '#ffd23f', 6));
      return o;
    },
    gi_mestre: function(c){
      var c2 = {}; for(var k in c) c2[k] = c[k]; c2.corRoupa = c.corRoupa || 'laranja'; c2.corRoupa2 = c.corRoupa2 || 'azul';
      var o = TOP.kimono(c2);
      o += '<circle cx="252" cy="580" r="26" fill="#fff" stroke="' + INK + '" stroke-width="5"/><path d="M252,562 C264,566 270,578 266,590 C262,600 248,602 240,594 C250,592 256,584 252,574 C250,570 248,566 252,562 Z" fill="' + INK + '"/>';
      return o;
    },
    jaqueta_futuro: function(c){
      var a = cl(c.corRoupa, 'azul'), b = cl(c.corRoupa2, 'preto'), o = '';
      o += bcel(torsoD(c), b, dk(b, .25), -18, -4, 7);
      o += bcel('M262,486 C240,490 214,494 196,502 C178,512 172,560 182,600 C196,650 210,700 212,800 L262,800 C262,700 270,600 282,520 Z', a, dk(a, .25), -10, -4, 6, L('M266,500 L248,560', dk(a, .4), 4));
      o += bcel(mirror('M262,486 C240,490 214,494 196,502 C178,512 172,560 182,600 C196,650 210,700 212,800 L262,800 C262,700 270,600 282,520 Z'), a, dk(a, .25), -10, -4, 6);
      o += sleeves(c, a, true);
      o += '<g transform="translate(368 560)"><circle r="20" fill="#fff" stroke="' + INK + '" stroke-width="4"/><path d="M-2,-12 L-8,2 L0,2 L-4,13 L8,-3 L0,-3 L4,-12 Z" fill="' + a + '" stroke="' + INK + '" stroke-width="2"/></g>';
      return o;
    },
    patrulha: function(c){
      var a = cl(c.corRoupa, 'preto'), b = cl(c.corRoupa2, 'verde'), o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, F('M262,486 C276,512 324,512 338,486 C324,496 276,496 262,486 Z', b) + L('M240,520 L360,760', b, 18) + L('M240,520 L360,760', dk(b, .35), 3, .6));
      o += sleeves(c, a, true);
      o += '<g transform="translate(250 580)"><circle r="22" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/><path d="M0,-12 L3.5,-4 L12,-3.5 L5.5,2 L7.5,11 L0,6.5 L-7.5,11 L-5.5,2 L-12,-3.5 L-3.5,-4 Z" fill="' + b + '"/></g>';
      return o;
    },
    armadura_classica: function(c){
      var under = cl(c.corRoupa2, 'preto'), plate = cl(c.corRoupa, 'marrom'), o = '';
      o += bcel(torsoD(c), under, dk(under, .25), -18, -4, 7);
      o += bcel('M212,524 C250,508 350,508 388,524 C400,580 394,640 382,704 C340,720 260,720 218,704 C206,640 200,580 212,524 Z', plate, dk(plate, .25), -12, -6, 7, L('M224,600 L376,600 M226,650 L374,650', dk(plate, .35), 4, .8) + L('M300,520 L300,600', dk(plate, .3), 4, .6));
      var flap = 'M226,512 C204,476 158,444 108,446 C98,476 104,520 124,546 C156,532 194,528 226,534 Z';
      o += cel(flap, plate, dk(plate, .25), -6, -6, 6, L('M120,470 C160,470 196,490 218,516', dk(plate, .35), 4, .7)) + cel(mirror(flap), plate, dk(plate, .25), -6, -6, 6);
      o += bcel('M216,704 C260,720 340,720 384,704 L390,744 C340,760 260,760 210,744 Z', dk(plate, .15), dk(plate, .4), -4, -4, 6);
      return o;
    },
    x_capa_mestre: function(c){
      var a = cl(c.corRoupa, 'roxo'), b = cl(c.corRoupa2, 'azul'), o = '';
      o += bcel(torsoD(c), a, dk(a, .25), -18, -4, 7, F('M262,486 L300,560 L338,486 Z', dk(a, .35)));
      o += sleeves(c, a, false);
      o += bcel('M208,712 C260,722 340,722 392,712 L394,758 C340,768 260,768 206,758 Z', b, dk(b, .3), -6, -4, 6);
      var pad = 'M232,496 C196,466 124,470 96,516 C90,546 104,568 126,574 C150,546 194,530 240,528 Z';
      o += cel(pad, '#f4f6fc', '#c9cfdf', -8, -6, 7) + cel(mirror(pad), '#f4f6fc', '#c9cfdf', -8, -6, 7);
      return o;
    },
    x_tunica_celestial: function(c){
      var a = '#3a2236', b = '#ff9a3c', o = '';
      o += bcel(torsoD(c), a, dk(a, .3), -18, -4, 7, F('M262,486 L300,640 L338,486 Z', '#eef2fb') + F('M300,540 L314,566 L300,592 L286,566 Z', b) + L('M262,486 L300,640 L338,486', INK, 4));
      o += sleeves(c, a, true);
      o += bcel('M206,696 C260,712 340,712 394,696 L396,744 C340,760 260,760 204,744 Z', b, dk(b, .3), -6, -4, 6, L('M240,718 L360,718', lt(b, .5), 4, .7));
      o += cel('M234,480 C250,520 350,520 366,480 L378,498 C356,544 244,544 222,498 Z', '#eef2fb', '#bfc8de', -4, -4, 5);
      return o;
    },
    x_traje_destruicao: function(c){
      var a = '#1f2a5c', o = '';
      o += bcel(torsoD(c), a, dk(a, .3), -18, -4, 7, L('M300,600 L300,800', dk(a, .4), 4, .6));
      o += cel('M206,500 C240,568 360,568 394,500 L412,520 C376,604 224,604 188,520 Z', '#ffd23f', '#d8a420', -6, -6, 6, '<path d="M300,548 L314,566 L300,584 L286,566 Z" fill="#3ccfff" stroke="' + INK + '" stroke-width="3"/>');
      o += bcel('M206,700 C260,716 340,716 394,700 L398,744 C340,760 260,760 202,744 Z', '#e83a3a', '#a82222', -6, -4, 6) + bcel('M282,740 L318,740 L326,800 L274,800 Z', '#f4f6fc', '#c9cfdf', -3, -3, 5);
      return o;
    },
    x_lendario: function(c){
      var o = '';
      o += cel('M226,474 C240,526 360,526 374,474 L396,500 C372,560 228,560 204,500 Z', '#ffd23f', '#d8a420', -6, -6, 6, [256, 300, 344].map(function(x){ return '<circle cx="' + x + '" cy="' + (x === 300 ? 528 : 518) + '" r="9" fill="#3fbf6a" stroke="' + INK + '" stroke-width="3"/>'; }).join(''));
      o += bcel('M206,700 C260,716 340,716 394,700 L398,750 C340,766 260,766 202,750 Z', '#e83a3a', '#a82222', -6, -4, 6);
      return o;
    },
    x_armadura_admin: function(c){
      var c2 = {}; for(var k in c) c2[k] = c[k]; c2.corRoupa = 'x_ouro'; c2.corRoupa2 = 'preto';
      var o = TOP.armadura(c2);
      o += '<g transform="translate(300 600)"><path d="M0,-40 L34,-26 L30,14 C24,32 12,42 0,48 C-12,42 -24,32 -30,14 L-34,-26 Z" fill="#7b4fd6" stroke="' + INK + '" stroke-width="5"/><path d="M-16,-6 L-6,6 L0,-14 L6,6 L16,-6 L12,20 L-12,20 Z" fill="#ffd23f" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/></g>';
      return o;
    },
    x_armadura_real: function(c){
      var c2 = {}; for(var k in c) c2[k] = c[k]; c2.corRoupa = 'x_ouro'; c2.corRoupa2 = c.corRoupa2 || 'roxo';
      var o = TOP.armadura(c2);
      o += '<path d="M300,560 L318,590 L300,620 L282,590 Z" fill="#ff3c6e" stroke="' + INK + '" stroke-width="4"/><path d="M300,568 L310,590 L300,600" fill="#ffc0d2"/>';
      return o;
    },
    x_manto_divino: function(c){
      var a = '#f4f6fc', b = '#2b1660', o = '';
      o += bcel(torsoD(c), a, '#cdd3e6', -18, -4, 7, F('M262,486 L300,600 L338,486 Z', b) + L('M262,486 L300,600 L338,486', INK, 4) + L('M240,700 L360,700', '#e8b22a', 10));
      o += sleeves(c, a, true);
      o += cel('M200,512 C220,490 260,486 280,500 L254,540 C236,528 220,526 204,530 Z', b, dk(b, .3), -3, -3, 5) + cel(mirror('M200,512 C220,490 260,486 280,500 L254,540 C236,528 220,526 204,530 Z'), b, dk(b, .3), -3, -3, 5);
      o += '<circle cx="300" cy="650" r="16" fill="#e8b22a" stroke="' + INK + '" stroke-width="4"/><circle cx="300" cy="650" r="6" fill="#6fe0ff"/>';
      return o;
    }
  };
  var TOPBACK = {
    x_capa_mestre: function(c, full){ return cel('M190,500 C120,560 90,680 80,' + (full ? 1110 : 800) + ' L520,' + (full ? 1110 : 800) + ' C510,680 480,560 410,500 Z', '#f4f6fc', '#c9cfdf', -14, -6, 7); }
  };
  // ---------- pernas, calça e calçado (aparecem no corpo inteiro) ----------
  var LEG = {
    reta: 'M206,780 L394,780 C398,880 392,990 384,1084 L310,1084 L304,860 L296,860 L290,1084 L216,1084 C208,990 202,880 206,780 Z',
    larga: 'M200,780 L400,780 C426,870 424,980 398,1070 L310,1070 L304,860 L296,860 L290,1070 L202,1070 C176,980 174,870 200,780 Z',
    curta: 'M204,780 L396,780 C400,830 400,880 396,922 L306,922 L302,860 L298,860 L294,922 L204,922 C200,880 200,830 204,780 Z'
  };
  function legs(c, sk){
    var a = cl(c.corCalca, c.calca === 'treino' ? 'laranja' : c.calca === 'jeans' ? 'azul' : 'cinza'), o = '';
    o += cel(LEG.reta, sk.base, sk.shade, -10, -4, 7);
    var shape = c.calca === 'bermuda' ? LEG.curta : c.calca === 'treino' ? LEG.larga : c.calca === 'saia' ? 'M204,780 L396,780 L440,940 C360,956 240,956 160,940 Z' : LEG.reta;
    if(c.calca === 'saia') return o + cel(shape, a, dk(a, .25), -10, -4, 7, L('M250,790 L220,946 M300,790 L300,952 M350,790 L380,946', dk(a, .35), 4, .7));
    if(c.calca === 'legging') return o + cel(LEG.reta, a, dk(a, .25), -10, -4, 7, L('M300,860 L300,800', dk(a, .35), 4, .6) + L(both('M214,1000 L292,1000'), lt(a, .3), 5, .6));
    var extra = L('M300,860 L300,800', dk(a, .35), 4, .6);
    if(c.calca === 'jeans') extra += L('M226,880 C232,960 236,1020 236,1080 M374,880 C368,960 364,1020 364,1080', dk(a, .35), 3.5, .6);
    if(c.calca === 'treino') extra += L('M232,860 C222,940 220,1000 226,1060 M368,860 C378,940 380,1000 374,1060', dk(a, .3), 4, .6);
    if(c.calca === 'bermuda') extra += L('M206,900 L296,900 M304,900 L394,900', dk(a, .35), 4, .7);
    o += cel(shape, a, dk(a, .25), -10, -4, 7, extra);
    if(c.calca === 'armadura') o += cel(both('M222,930 L284,930 L280,990 L228,990 Z'), '#e8c048', '#b8902a', -3, -3, 5);
    return o;
  }
  var SHOE = 'M212,1062 L294,1062 L298,1120 C300,1140 288,1150 268,1150 L196,1150 C180,1150 178,1132 190,1122 C204,1112 210,1096 212,1062 Z';
  var BOOT = 'M206,1000 L298,1000 L300,1120 C302,1142 288,1152 268,1152 L190,1152 C174,1152 172,1132 186,1122 C200,1112 206,1090 206,1000 Z';
  var SHOES = {
    botas: function(c){ var a = cl(c.corAcessorio, 'azul'); return cel(BOOT, a, dk(a, .3), -6, -4, 6, F('M200,1000 L302,1000 L302,1030 L200,1030 Z', '#e8c57a') + L('M200,1030 L302,1030', INK, 4)) + cel(mirror(BOOT), a, dk(a, .3), -6, -4, 6, F(mirror('M200,1000 L302,1000 L302,1030 L200,1030 Z'), '#e8c57a') + L(mirror('M200,1030 L302,1030'), INK, 4)); },
    tenis: function(c){ var a = cl(c.corAcessorio, 'vermelho'); return [0, 1].map(function(m){ var d = m ? mirror(SHOE) : SHOE, f = m ? mirror : function(x){ return x; }; return cel(d, a, dk(a, .3), -6, -4, 6, F(f('M180,1134 L300,1134 L300,1152 L180,1152 Z'), '#fff') + L(f('M224,1080 L262,1076 M226,1096 L266,1092'), '#fff', 4)); }).join(''); },
    sandalia: function(c, sk){ return [0, 1].map(function(m){ var f = m ? mirror : function(x){ return x; }; return cel(f('M214,1080 L292,1080 L296,1130 C296,1144 286,1150 268,1150 L198,1150 C184,1150 182,1134 192,1126 C206,1118 212,1104 214,1080 Z'), sk.base, sk.shade, -4, -4, 6) + cel(f('M186,1140 L298,1140 L298,1156 L184,1156 Z'), '#8a5a32', '#5a3a1e', -2, -2, 5) + L(f('M210,1104 L292,1100'), '#8a5a32', 7); }).join(''); },
    botas_armadura: function(){ return cel(BOOT, '#f4f6fc', '#c9cfdf', -6, -4, 6, F('M190,1110 L300,1110 L300,1152 L186,1152 Z', '#e8c048')) + cel(mirror(BOOT), '#f4f6fc', '#c9cfdf', -6, -4, 6, F(mirror('M190,1110 L300,1110 L300,1152 L186,1152 Z'), '#e8c048')); },
    x_botas_douradas: function(){ return cel(BOOT, '#ffd23f', '#d8a420', -6, -4, 6, L('M210,1040 L296,1040 M210,1076 L296,1076', '#fff3b0', 4, .7)) + cel(mirror(BOOT), '#ffd23f', '#d8a420', -6, -4, 6, L(mirror('M210,1040 L296,1040 M210,1076 L296,1076'), '#fff3b0', 4, .7)); },
    x_botas_admin: function(){ return cel(BOOT, '#2b2c38', '#14141c', -6, -4, 6, F('M200,1000 L302,1000 L302,1030 L200,1030 Z', '#7b4fd6') + F('M186,1130 L300,1130 L300,1152 L184,1152 Z', '#ffd23f')) + cel(mirror(BOOT), '#2b2c38', '#14141c', -6, -4, 6, F(mirror('M200,1000 L302,1000 L302,1030 L200,1030 Z'), '#7b4fd6') + F(mirror('M186,1130 L300,1130 L300,1152 L184,1152 Z'), '#ffd23f')); }
  };
  var GROUND = {ceu: '#4f8f5c', deserto: '#d99a56', planeta: '#6a1a18', arena: '#d9cfb8', templo: '#f4f8ff', espaco: '#1a1448', floresta: '#2f7a4c', x_divino: '#4a2a8c', x_torneio: '#e8dcc0'};
  // ---------- calça (só a cintura aparece na foto) ----------
  var PANTS = {
    bermuda: function(c){ var a = cl(c.corCalca, 'cinza'); return cel('M208,744 C260,756 340,756 392,744 L396,800 L204,800 Z', a, dk(a, .22), -6, -4, 6, L('M208,760 C260,772 340,772 392,760', dk(a, .3), 4)); },
    treino: function(c){ var a = cl(c.corCalca, 'laranja'); return cel('M206,738 C260,752 340,752 394,738 L400,800 L200,800 Z', a, dk(a, .25), -6, -4, 6, L('M240,760 C250,780 252,792 250,800 M360,760 C350,780 348,792 350,800', dk(a, .35), 4, .7)); },
    jeans: function(c){ var a = cl(c.corCalca, 'azul'); return cel('M208,744 C260,756 340,756 392,744 L396,800 L204,800 Z', a, dk(a, .25), -6, -4, 6, L('M210,760 C260,772 340,772 390,760', dk(a, .4), 4) + '<rect x="288" y="756" width="24" height="18" rx="3" fill="#c8ced8" stroke="' + INK + '" stroke-width="3"/>'); },
    saia: function(c){ var a = cl(c.corCalca, 'preto'); return cel('M208,744 C260,756 340,756 392,744 L404,800 L196,800 Z', a, dk(a, .25), -6, -4, 6, L('M240,760 L232,800 M300,762 L300,800 M360,760 L368,800', dk(a, .35), 3.5, .7)); },
    legging: function(c){ var a = cl(c.corCalca, 'preto'); return cel('M208,744 C260,756 340,756 392,744 L396,800 L204,800 Z', a, dk(a, .25), -6, -4, 6); },
    armadura: function(c){ var a = cl(c.corCalca, 'azul'); return cel('M206,738 C260,752 340,752 394,738 L400,800 L200,800 Z', a, dk(a, .25), -6, -4, 6) + cel('M212,746 L262,756 L258,800 L206,800 Z', '#e8c048', '#b8902a', -3, -3, 5) + cel(mirror('M212,746 L262,756 L258,800 L206,800 Z'), '#e8c048', '#b8902a', -3, -3, 5); }
  };
  // ---------- cabeça ----------
  var HEADW = {
    faixa: function(c){ var a = cl(c.corAcessorio, 'vermelho'); return cel('M142,214 C200,184 400,184 458,214 L458,246 C400,218 200,218 142,246 Z', a, dk(a, .25), -4, -6, 6) + cel('M456,222 C490,226 520,250 526,290 C506,272 486,262 470,262 C488,286 492,310 484,334 C470,300 456,280 450,250 Z', a, dk(a, .25), -4, -4, 5); },
    bandana: function(c){ var a = cl(c.corAcessorio, 'azul'); return cel('M140,226 C150,120 220,78 300,78 C380,78 450,120 460,226 C400,204 200,204 140,226 Z', a, dk(a, .25), -10, -8, 7, '<g fill="' + lt(a, .7) + '" opacity=".8"><circle cx="230" cy="150" r="7"/><circle cx="300" cy="120" r="7"/><circle cx="370" cy="150" r="7"/><circle cx="260" cy="190" r="5"/><circle cx="340" cy="190" r="5"/></g>') + cel('M150,218 C130,230 112,260 118,292 C134,272 146,262 160,258 Z', a, dk(a, .25), -3, -3, 5); },
    bone: function(c){ var a = cl(c.corAcessorio, 'vermelho'); return cel('M150,206 C150,110 220,72 300,72 C380,72 450,110 450,206 C380,190 220,190 150,206 Z', a, dk(a, .25), -10, -8, 7, '<circle cx="300" cy="140" r="26" fill="#fff" stroke="' + INK + '" stroke-width="4"/><path d="M300,124 L305,136 L318,137 L308,145 L311,158 L300,151 L289,158 L292,145 L282,137 L295,136 Z" fill="' + a + '"/>') + cel('M150,206 C220,190 380,190 450,206 C470,214 496,228 500,242 C420,226 300,226 160,236 C146,228 144,214 150,206 Z', dk(a, .1), dk(a, .35), -4, -4, 6); },
    chapeu: function(){ return cel('M80,212 C150,150 230,60 300,52 C370,60 450,150 520,212 C440,236 160,236 80,212 Z', '#e8c57a', '#c69a4a', -12, -8, 7, L('M300,60 L300,226 M230,90 L170,214 M370,90 L430,214', '#b88a3a', 4, .7)) + L('M150,228 C160,300 180,350 210,380 M450,228 C440,300 420,350 390,380', '#8a5a32', 4); },
    turbante: function(c){ var a = cl(c.corAcessorio, 'branco'); return cel('M136,236 C126,120 210,60 300,60 C390,60 474,120 464,236 C410,206 190,206 136,236 Z', a, dk(a, .22), -12, -8, 7, L('M150,200 C220,150 380,150 450,200 M160,170 C230,110 380,110 440,170', dk(a, .25), 5, .7)) + '<path d="M300,150 L322,178 L300,206 L278,178 Z" fill="#d8312f" stroke="' + INK + '" stroke-width="5"/><path d="M300,160 L312,178 L300,192" fill="#ff9aa4"/>'; },
    capacete: function(c){ var a = cl(c.corAcessorio, 'cinza'); return cel('M136,250 C126,130 206,70 300,70 C394,70 474,130 464,250 L438,250 C430,190 390,152 300,150 C210,152 170,190 162,250 Z', a, dk(a, .25), -12, -8, 7, L('M300,72 L300,150', dk(a, .3), 5) + L('M200,110 C230,96 260,92 290,92', lt(a, .6), 8, .6)) + cel('M160,240 L178,240 L182,300 L156,300 Z', '#e8c048', '#b8902a', -2, -2, 4) + cel(mirror('M160,240 L178,240 L182,300 L156,300 Z'), '#e8c048', '#b8902a', -2, -2, 4); },
    orelhas_gato: function(c){ var a = HAIRC[c.corCabelo] || '#2a2533'; return cel('M170,160 L150,50 L250,110 Z', a, dk(a, .3), -4, -4, 6, F('M178,140 L166,76 L230,114 Z', '#f6a6c0')) + cel(mirror('M170,160 L150,50 L250,110 Z'), a, dk(a, .3), -4, -4, 6, F(mirror('M178,140 L166,76 L230,114 Z'), '#f6a6c0')); },
    antenas: function(c){ var sk = skin(c.pele); return [0, 1].map(function(m){ var f = m ? mirror : function(x){ return x; }; return L(f('M266,168 C254,120 236,84 226,46'), INK, 15) + L(f('M266,168 C254,120 236,84 226,46'), sk.base, 8) + '<circle cx="' + (m ? 374 : 226) + '" cy="44" r="10" fill="' + sk.base + '" stroke="' + INK + '" stroke-width="5"/>'; }).join(''); },
    x_coroa_admin: function(){ return cel('M188,140 L180,50 L232,94 L266,28 L300,80 L334,28 L368,94 L420,50 L412,140 C340,126 260,126 188,140 Z', '#7b4fd6', '#5a34a8', -6, -6, 7, L('M196,124 C260,112 340,112 404,124', '#ffd23f', 8) + '<path d="M300,92 L316,112 L300,132 L284,112 Z" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/>') + '<circle cx="180" cy="48" r="10" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/><circle cx="420" cy="48" r="10" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/><circle cx="266" cy="26" r="9" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/><circle cx="334" cy="26" r="9" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/>'; },
    x_aureola: function(){ return '<ellipse cx="300" cy="36" rx="96" ry="22" fill="none" stroke="' + INK + '" stroke-width="16"/><ellipse cx="300" cy="36" rx="96" ry="22" fill="none" stroke="#ffe27a" stroke-width="9"/><ellipse cx="300" cy="32" rx="90" ry="18" fill="none" stroke="#fff6c8" stroke-width="3"/>'; },
    x_coroa: function(){ return cel('M196,136 L190,56 L238,96 L270,36 L300,86 L330,36 L362,96 L410,56 L404,136 C340,124 260,124 196,136 Z', '#ffd23f', '#d8a420', -6, -6, 7, '<circle cx="300" cy="112" r="12" fill="#e8283a" stroke="' + INK + '" stroke-width="4"/><circle cx="240" cy="118" r="8" fill="#3ccfff" stroke="' + INK + '" stroke-width="3"/><circle cx="360" cy="118" r="8" fill="#3ccfff" stroke="' + INK + '" stroke-width="3"/>'); },
    x_tiara: function(){ return cel('M150,214 C200,170 400,170 450,214 L440,232 C390,196 210,196 160,232 Z', '#e8eefc', '#b8c2dc', -3, -3, 5) + '<path d="M300,140 L324,190 L300,214 L276,190 Z" fill="#7a4cff" stroke="' + INK + '" stroke-width="5"/><path d="M300,154 L312,190 L300,204" fill="#c8b6ff"/>'; }
  };
  // ---------- óculos e visor ----------
  var GLASSES = {
    escuros: function(){ return '<path d="M194,298 L286,298 C286,340 270,354 240,354 C210,354 194,336 194,298 Z" fill="#1b1d2a" stroke="' + INK + '" stroke-width="6"/>' + '<path d="' + mirror('M194,298 L286,298 C286,340 270,354 240,354 C210,354 194,336 194,298 Z') + '" fill="#1b1d2a" stroke="' + INK + '" stroke-width="6"/>' + L('M286,304 L314,304 M194,300 L146,292 M406,300 L454,292', INK, 7) + L('M206,310 L232,310 M366,310 L392,310', '#6a7096', 6, .8); },
    redondos: function(){ return '<circle cx="240" cy="322" r="40" fill="#bfe6ff" fill-opacity=".25" stroke="' + INK + '" stroke-width="6"/><circle cx="360" cy="322" r="40" fill="#bfe6ff" fill-opacity=".25" stroke="' + INK + '" stroke-width="6"/>' + L('M280,316 C290,306 310,306 320,316 M200,316 L146,296 M400,316 L454,296', INK, 6); },
    visor: function(c){ var a = '#3fd46a'; return '<path d="M330,282 L420,276 C430,300 430,344 418,362 L330,360 Z" fill="' + a + '" fill-opacity=".6" stroke="' + INK + '" stroke-width="6"/>' + L('M340,300 L404,298', '#c6ffd0', 5, .8) + cel('M418,270 L470,264 L476,370 L424,372 Z', '#c8ced8', '#8f96a6', -4, -4, 6) + L('M300,232 C360,212 440,212 470,264', INK, 7) + '<circle cx="450" cy="300" r="10" fill="#e8283a" stroke="' + INK + '" stroke-width="3"/>'; },
    goggles: function(){ return L('M138,300 C200,284 400,284 462,300', '#3a2a24', 16) + '<rect x="186" y="280" width="104" height="80" rx="30" fill="#7fe3ff" fill-opacity=".55" stroke="' + INK + '" stroke-width="7"/><rect x="310" y="280" width="104" height="80" rx="30" fill="#7fe3ff" fill-opacity=".55" stroke="' + INK + '" stroke-width="7"/>' + L('M202,300 L236,296 M326,300 L360,296', '#fff', 6, .8); }
  };
  // ---------- acessórios ----------
  var EARR = {
    argola: function(){ return '<circle cx="124" cy="382" r="18" fill="none" stroke="' + INK + '" stroke-width="9"/><circle cx="124" cy="382" r="18" fill="none" stroke="#ffd23f" stroke-width="4.5"/><circle cx="476" cy="382" r="18" fill="none" stroke="' + INK + '" stroke-width="9"/><circle cx="476" cy="382" r="18" fill="none" stroke="#ffd23f" stroke-width="4.5"/>'; },
    cristal: function(){ return [124, 476].map(function(x){ return '<path d="M' + x + ',364 L' + (x + 12) + ',388 L' + x + ',416 L' + (x - 12) + ',388 Z" fill="#6fe0ff" stroke="' + INK + '" stroke-width="4"/>'; }).join(''); },
    x_fusao: function(){ return [124, 476].map(function(x){ return '<circle cx="' + x + '" cy="378" r="9" fill="#ffd23f" stroke="' + INK + '" stroke-width="4"/><path d="M' + x + ',386 L' + x + ',394" stroke="#ffd23f" stroke-width="5"/><circle cx="' + x + '" cy="410" r="16" fill="#3fbf6a" stroke="' + INK + '" stroke-width="5"/><circle cx="' + (x - 5) + '" cy="404" r="4.5" fill="#fff" opacity=".8"/>'; }).join(''); },
    x_esfera: function(){ return [124, 476].map(function(x){ return '<path d="M' + x + ',366 L' + x + ',384" stroke="#e8b22a" stroke-width="5"/><circle cx="' + x + '" cy="402" r="18" fill="#ffd23f" stroke="' + INK + '" stroke-width="5"/><circle cx="' + (x - 5) + '" cy="396" r="5" fill="#fff" opacity=".8"/>'; }).join(''); }
  };
  var NECKW = {
    pingente: function(){ return L('M262,494 C270,540 330,540 338,494', '#b88a3a', 4) + '<circle cx="300" cy="548" r="22" fill="#ffa21a" stroke="' + INK + '" stroke-width="5"/><path d="M300,534 L304,544 L315,545 L306,552 L309,563 L300,557 L291,563 L294,552 L285,545 L296,544 Z" fill="#e8283a"/><circle cx="292" cy="540" r="5" fill="#fff" opacity=".7"/>'; },
    contas: function(){ var o = ''; for(var i = 0; i <= 10; i++){ var t = i / 10, x = 250 + 100 * t, y = 494 + 56 * Math.sin(Math.PI * t); o += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#8a4a2a" stroke="' + INK + '" stroke-width="3.5"/>'; } return o; },
    cachecol: function(c){ var a = cl(c.corAcessorio, 'vermelho'); return cel('M240,470 C260,500 340,500 360,470 L372,504 C340,530 260,530 228,504 Z', a, dk(a, .25), -4, -4, 6) + cel('M330,510 L370,600 L340,606 L310,520 Z', a, dk(a, .25), -3, -3, 5); },
    x_colar_divino: function(){ return L('M240,494 C250,560 350,560 360,494', '#e8b22a', 8) + '<circle cx="300" cy="560" r="16" fill="#6fe0ff" stroke="' + INK + '" stroke-width="5"/>'; }
  };
  var WRIST = {
    munhequeira: function(c){ var a = cl(c.corAcessorio, 'azul'); return cel('M156,704 L196,692 L210,724 L170,738 Z', a, dk(a, .25), -3, -3, 5) + cel(mirror('M156,704 L196,692 L210,724 L170,738 Z'), a, dk(a, .25), -3, -3, 5); },
    luvas: function(c){ var a = cl(c.corAcessorio, 'vermelho'); return cel(G.FIST, a, dk(a, .25), -6, -6, 7) + cel(mirror(G.FIST), a, dk(a, .25), -6, -6, 7) + L(both('M174,762 C188,754 206,756 220,764'), dk(a, .4), 4); },
    x_braceletes: function(){ return cel('M152,700 L200,686 L214,726 L168,742 Z', '#ffd23f', '#d8a420', -3, -3, 5, L('M160,712 L204,700', '#fff', 3, .6)) + cel(mirror('M152,700 L200,686 L214,726 L168,742 Z'), '#ffd23f', '#d8a420', -3, -3, 5); }
  };
  // ---------- costas ----------
  var BACK = {
    capa: function(c, full){ var a = cl(c.corCapa || c.corRoupa2, 'vermelho'), y = full ? 1100 : 800; return cel('M170,504 C110,560 80,680 70,' + y + ' L530,' + y + ' C520,680 490,560 430,504 Z', a, dk(a, .3), -14, -6, 7); },
    espada: function(){ return '<g transform="rotate(38 300 560)">' + cel('M288,420 L312,420 L316,800 L284,800 Z', '#dfe6f2', '#9aa6bc', -3, -3, 5) + cel('M258,400 L342,400 L342,422 L258,422 Z', '#e8c048', '#b8902a', -2, -2, 5) + cel('M290,320 L310,320 L310,400 L290,400 Z', '#6a3a24', '#4a2414', -2, -2, 5, L('M290,340 L310,348 M290,360 L310,368 M290,380 L310,388', '#c9a06a', 3)) + '<circle cx="300" cy="314" r="12" fill="#e8c048" stroke="' + INK + '" stroke-width="5"/></g>'; },
    rabo: function(c){ var a = HAIRC[c.corCabelo] || '#6b3f26'; return cel('M420,760 C500,760 560,700 540,620 C530,580 490,580 494,620 C500,680 470,720 420,724 Z', '#7a4a2a', '#4a2a18', -4, -4, 6); },
    mochila: function(){ return cel('M120,560 C120,520 160,500 200,504 L200,780 L130,780 C120,720 120,620 120,560 Z', '#2f9a5e', '#1f6a40', -6, -4, 6) + cel(mirror('M120,560 C120,520 160,500 200,504 L200,780 L130,780 C120,720 120,620 120,560 Z'), '#2f9a5e', '#1f6a40', -6, -4, 6); },
    x_capa_real: function(c, full){ var y = full ? 1120 : 800; return cel('M170,504 C100,570 60,700 50,' + y + ' L550,' + y + ' C540,700 500,570 430,504 Z', '#c8202e', '#8a1420', -14, -6, 7, L('M62,' + (y - 20) + ' L538,' + (y - 20), '#ffd23f', 12)) + '<circle cx="186" cy="512" r="16" fill="#ffd23f" stroke="' + INK + '" stroke-width="5"/><circle cx="414" cy="512" r="16" fill="#ffd23f" stroke="' + INK + '" stroke-width="5"/>'; },
    x_asas: function(){ var id = 'pf' + (++UID); return '<defs><filter id="' + id + '"><feGaussianBlur stdDeviation="6"/></filter></defs>' + [0, 1].map(function(m){ var d = 'M240,520 C160,420 60,400 10,440 C60,460 70,480 40,520 C100,520 110,540 70,580 C140,580 160,590 140,640 C200,620 230,580 250,560 Z'; d = m ? mirror(d) : d; return '<path d="' + d + '" fill="#bfefff" opacity=".7" filter="url(#' + id + ')"/>' + cel(d, '#e8fbff', '#9fe0ff', -6, -6, 6); }).join(''); }
  };
  // ---------- aura ----------
  var AURAC = {x_admin: '#9b4dff', dourada: '#ffd23a', azul: '#3ccfff', vermelha: '#ff4b3a', roxa: '#b46cff', verde: '#5ff07a', x_prata: '#eef4ff', x_rosa: '#ff6fb0', x_arcoiris: 'rainbow', x_raios: '#ffd23a'};
  function aura(c){
    var k = c.aura; if(!k || !AURAC[k]) return '';
    var col = AURAC[k], id = 'pf' + (++UID), gid = 'pg' + (++UID), o = '';
    var d = 'M300,-40 C330,40 380,10 392,80 C430,40 450,120 470,140 C520,200 500,280 530,340 C580,450 520,560 560,660 C580,720 560,780 580,820 L20,820 C40,780 20,720 40,660 C80,560 20,450 70,340 C100,280 80,200 130,140 C150,120 170,40 208,80 C220,10 270,40 300,-40 Z';
    if(col === 'rainbow'){ o += '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a7a"/><stop offset=".33" stop-color="#ffd23f"/><stop offset=".66" stop-color="#4fe0a0"/><stop offset="1" stop-color="#6a8cff"/></linearGradient></defs>'; col = 'url(#' + gid + ')'; }
    o += '<defs><filter id="' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter></defs>';
    o += '<path d="' + d + '" fill="' + col + '" opacity=".55" filter="url(#' + id + ')"/>';
    o += '<path d="' + d + '" fill="' + col + '" opacity=".35" transform="translate(300 420) scale(.82) translate(-300 -420)"/>';
    o += '<path d="M300,40 C320,100 350,80 360,130 C390,110 400,170 420,180 C460,230 440,290 470,340 C500,420 460,520 480,600 L120,600 C140,520 100,420 130,340 C160,290 140,230 180,180 C200,170 210,110 240,130 C250,80 280,100 300,40 Z" fill="#fff" opacity=".22"/>';
    if(k === 'x_admin') o += [[110, 240], [500, 260], [90, 520], [520, 540], [300, 30]].map(function(p){ return '<path transform="translate(' + p[0] + ' ' + p[1] + ')" d="M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z" fill="#ffd23f"/>'; }).join('');
    if(k === 'x_raios') o += L('M90,200 L130,260 L110,270 L150,340 M510,220 L470,280 L492,290 L450,360 M70,520 L110,560 L92,572 L126,630 M530,500 L490,550 L510,560 L470,620', '#ffffff', 6) + L('M90,200 L130,260 L110,270 L150,340 M510,220 L470,280 L492,290 L450,360 M70,520 L110,560 L92,572 L126,630 M530,500 L490,550 L510,560 L470,620', '#6fe0ff', 3);
    return o;
  }
  // ---------- fundo ----------
  var BG = {
    ceu: function(){ return grad(['#5aa8ff', '#bfe4ff']) + '<g fill="#fff" opacity=".95"><ellipse cx="110" cy="150" rx="70" ry="26"/><ellipse cx="150" cy="134" rx="46" ry="30"/><ellipse cx="480" cy="230" rx="80" ry="24"/><ellipse cx="510" cy="212" rx="44" ry="28"/></g>' + F('M0,640 L90,520 L170,600 L260,500 L360,610 L450,520 L600,640 L600,800 L0,800 Z', '#6fae7a') + F('M0,700 C150,660 450,660 600,700 L600,800 L0,800 Z', '#4f8f5c'); },
    deserto: function(){ return grad(['#ffb36b', '#ffe1a8']) + '<circle cx="460" cy="160" r="56" fill="#fff3c4" opacity=".9"/>' + F('M0,600 L60,460 L120,470 L150,600 Z M420,600 L470,420 L540,430 L580,600 Z', '#c8743c') + F('M60,460 L120,470 L130,500 L70,500 Z M470,420 L540,430 L548,460 L476,456 Z', '#e0955a') + F('M0,620 C200,580 400,600 600,620 L600,800 L0,800 Z', '#d99a56'); },
    planeta: function(){ return grad(['#2b0f3c', '#a8322a']) + '<circle cx="120" cy="140" r="60" fill="#ff8a5a" opacity=".9"/><circle cx="100" cy="128" r="14" fill="#c8502a"/><circle cx="140" cy="160" r="9" fill="#c8502a"/>' + F('M0,620 L80,560 L150,600 L240,540 L330,610 L420,550 L520,600 L600,560 L600,800 L0,800 Z', '#6a1a18'); },
    arena: function(){ return grad(['#7ec8ff', '#e4f4ff']) + F('M0,560 L600,560 L600,800 L0,800 Z', '#d9cfb8') + L('M0,600 L600,600 M0,660 L600,660 M0,730 L600,730 M100,560 L60,800 M220,560 L200,800 M380,560 L400,800 M500,560 L540,800', '#b8ad94', 4) + F('M0,520 L600,520 L600,560 L0,560 Z', '#c8bea6'); },
    templo: function(){ return grad(['#8fd0ff', '#f4fbff']) + '<g fill="#fff"><ellipse cx="300" cy="640" rx="360" ry="90"/><ellipse cx="100" cy="600" rx="140" ry="60"/><ellipse cx="500" cy="600" rx="140" ry="60"/></g>' + F('M150,560 L450,560 L430,520 L170,520 Z', '#f4efe2') + F('M190,520 L190,440 L410,440 L410,520 Z', '#efe8d8') + F('M170,440 L300,380 L430,440 Z', '#d8312f'); },
    espaco: function(){ var o = grad(['#05061a', '#20185a']); for(var i = 0; i < 40; i++){ o += '<circle cx="' + ((i * 137) % 600) + '" cy="' + ((i * 251) % 800) + '" r="' + (1 + (i % 3)) + '" fill="#fff" opacity="' + (0.4 + (i % 5) / 10) + '"/>'; } return o + '<circle cx="480" cy="160" r="70" fill="#4a7cff"/><path d="M410,160 C440,120 520,120 550,160" fill="none" stroke="#9fc0ff" stroke-width="8" opacity=".6"/>'; },
    floresta: function(){ return grad(['#3a8f6a', '#bfe8c8']) + F('M0,800 L0,520 L60,380 L120,520 L120,800 Z M480,800 L480,500 L540,360 L600,500 L600,800 Z', '#1f5a3c') + F('M0,700 C200,660 400,660 600,700 L600,800 L0,800 Z', '#2f7a4c'); },
    x_divino: function(){ var o = grad(['#1a0a3c', '#6a3ab8']); for(var i = 0; i < 30; i++){ o += '<circle cx="' + ((i * 173) % 600) + '" cy="' + ((i * 97) % 500) + '" r="' + (1 + (i % 2)) + '" fill="#ffe27a"/>'; } return o + '<circle cx="300" cy="300" r="250" fill="none" stroke="#ffd23f" stroke-width="6" opacity=".5"/><circle cx="300" cy="300" r="210" fill="none" stroke="#ffd23f" stroke-width="2" opacity=".5"/>'; },
    x_torneio: function(){ return grad(['#ff9a3c', '#ffe08a']) + F('M0,560 L600,560 L600,800 L0,800 Z', '#e8dcc0') + '<path d="M60,300 L60,560 M540,300 L540,560" stroke="#8a5a32" stroke-width="14"/><path d="M60,300 C200,260 400,260 540,300" fill="none" stroke="#d8312f" stroke-width="12"/><circle cx="300" cy="150" r="60" fill="#ffd23f" stroke="#e8a020" stroke-width="8"/>'; }
  };
  function grad(cs){ var id = 'pg' + (++UID); return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + cs[0] + '"/><stop offset="1" stop-color="' + cs[1] + '"/></linearGradient></defs><rect x="-50" y="-50" width="700" height="900" fill="url(#' + id + ')"/>'; }
  // ---------- companheiro ----------
  var PET = {
    nuvem: function(){ return '<g transform="translate(86 196)">' + cel('M-80,20 C-90,-10 -60,-30 -40,-20 C-30,-50 10,-50 20,-24 C40,-40 80,-30 76,0 C100,10 96,40 70,44 L-70,44 C-96,40 -100,24 -80,20 Z', '#fff7d6', '#f0d98a', -4, -4, 6) + '<circle cx="-14" cy="10" r="6" fill="' + INK + '"/><circle cx="20" cy="10" r="6" fill="' + INK + '"/><path d="M-6,24 C0,30 10,30 14,24" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/></g>'; },
    dragao: function(){ return '<g transform="translate(486 160)">' + cel('M-50,40 C-70,0 -40,-40 0,-40 C40,-40 66,-10 58,30 C52,60 20,74 -10,70 C-30,66 -44,56 -50,40 Z', '#5fd08a', '#2f9a5e', -4, -4, 6, '<ellipse cx="0" cy="40" rx="30" ry="22" fill="#d8f5c8"/>') + cel('M-40,-30 L-56,-70 L-20,-44 Z M30,-36 L44,-76 L54,-30 Z', '#ffd23f', '#d8a420', -2, -2, 4) + '<circle cx="-18" cy="0" r="9" fill="#fff" stroke="' + INK + '" stroke-width="3"/><circle cx="20" cy="0" r="9" fill="#fff" stroke="' + INK + '" stroke-width="3"/><circle cx="-16" cy="2" r="4.5" fill="' + INK + '"/><circle cx="22" cy="2" r="4.5" fill="' + INK + '"/></g>'; },
    robo: function(){ return '<g transform="translate(486 170)">' + cel('M-46,-40 C-46,-64 46,-64 46,-40 L46,30 C46,54 -46,54 -46,30 Z', '#e8eef8', '#a8b4c8', -4, -4, 6, '<rect x="-30" y="-30" width="60" height="34" rx="12" fill="#1b2a44"/>') + '<circle cx="-12" cy="-13" r="6" fill="#3ccfff"/><circle cx="12" cy="-13" r="6" fill="#3ccfff"/><path d="M0,-64 L0,-84" stroke="' + INK + '" stroke-width="5"/><circle cx="0" cy="-88" r="8" fill="#e8283a" stroke="' + INK + '" stroke-width="3"/></g>'; },
    gato: function(){ return '<g transform="translate(74 170)">' + cel('M-50,40 C-60,0 -40,-30 0,-30 C40,-30 60,0 50,40 C40,60 -40,60 -50,40 Z', '#8fb8ff', '#5a84d8', -4, -4, 6) + cel('M-40,-16 L-44,-56 L-12,-28 Z M40,-16 L44,-56 L12,-28 Z', '#8fb8ff', '#5a84d8', -2, -2, 5) + '<circle cx="-16" cy="6" r="6" fill="' + INK + '"/><circle cx="16" cy="6" r="6" fill="' + INK + '"/><path d="M-8,20 C-4,26 4,26 8,20" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/></g>'; },
    x_dragao_dourado: function(){ return PET.dragao().replace(/#5fd08a/g, '#ffd23f').replace(/#2f9a5e/g, '#d8a420').replace(/#d8f5c8/g, '#fff3b0'); },
    esfera: function(){ return '<g transform="translate(500 170)"><circle r="40" fill="#ffa21a" stroke="' + INK + '" stroke-width="6"/><circle r="40" fill="#fff" opacity=".1"/><ellipse cx="-12" cy="-16" rx="12" ry="8" fill="#fff" opacity=".7"/>' + [[-12, 0], [12, 0], [0, 16]].map(function(p){ return '<path transform="translate(' + p[0] + ' ' + p[1] + ') scale(.6)" d="M0,-14 L4,-4 L15,-3 L6,4 L9,15 L0,9 L-9,15 L-6,4 L-15,-3 L-4,-4 Z" fill="#e8283a"/>'; }).join('') + '</g>'; }
  };
  // ---------- moldura (foto de perfil) ----------
  var FRAME = {
    simples: function(){ return '<rect x="8" y="8" width="584" height="784" rx="36" fill="none" stroke="#ffb81c" stroke-width="16"/>'; },
    x_ouro: function(){ return '<rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="' + INK + '" stroke-width="22"/><rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="#ffd23f" stroke-width="14"/><rect x="22" y="22" width="556" height="756" rx="32" fill="none" stroke="#fff3b0" stroke-width="3"/>' + [[40, 40], [560, 40], [40, 760], [560, 760]].map(function(p){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="#e8283a" stroke="' + INK + '" stroke-width="4"/>'; }).join(''); },
    x_top1: function(){ return FRAME.x_ouro() + '<g transform="translate(300 772)"><path d="M-120,-30 L120,-30 L140,0 L120,30 L-120,30 L-140,0 Z" fill="#ffd23f" stroke="' + INK + '" stroke-width="6"/><text y="12" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="32" fill="' + INK + '">TOP 1</text></g>'; },
    x_top2: function(){ return '<rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="' + INK + '" stroke-width="22"/><rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="#dfe6f2" stroke-width="14"/><g transform="translate(300 772)"><path d="M-120,-30 L120,-30 L140,0 L120,30 L-120,30 L-140,0 Z" fill="#dfe6f2" stroke="' + INK + '" stroke-width="6"/><text y="12" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="32" fill="' + INK + '">TOP 2</text></g>'; },
    x_top3: function(){ return '<rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="' + INK + '" stroke-width="22"/><rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="#e59a5c" stroke-width="14"/><g transform="translate(300 772)"><path d="M-120,-30 L120,-30 L140,0 L120,30 L-120,30 L-140,0 Z" fill="#e59a5c" stroke="' + INK + '" stroke-width="6"/><text y="12" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="32" fill="' + INK + '">TOP 3</text></g>'; },
    x_admin: function(){ return '<rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="' + INK + '" stroke-width="22"/><rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="#7b4fd6" stroke-width="14"/><rect x="24" y="24" width="552" height="752" rx="30" fill="none" stroke="#ffd23f" stroke-width="4"/><g transform="translate(300 772)"><path d="M-120,-30 L120,-30 L140,0 L120,30 L-120,30 L-140,0 Z" fill="#7b4fd6" stroke="' + INK + '" stroke-width="6"/><text y="12" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="30" fill="#ffd23f">ADMIN</text></g>'; },
    x_apoiador: function(){ return '<rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="' + INK + '" stroke-width="22"/><rect x="10" y="10" width="580" height="780" rx="40" fill="none" stroke="#e0245e" stroke-width="14"/>' + [[40, 40], [560, 40], [40, 760], [560, 760]].map(function(p){ return '<path transform="translate(' + p[0] + ' ' + p[1] + ')" d="M0,-18 L5,-6 L18,-5 L8,4 L11,17 L0,10 L-11,17 L-8,4 L-18,-5 L-5,-6 Z" fill="#fff" stroke="' + INK + '" stroke-width="3"/>'; }).join(''); }
  };

  // ---------- catálogo (nomes, requisitos) ----------
  function opts(list){ return list.map(function(x){ return {id: x[0], n: x[1], r: x[2]}; }); }
  var CAT = {
    sexo: {n: T('Corpo', 'Body'), o: opts([['M', T('Masculino', 'Male')], ['F', T('Feminino', 'Female')]])},
    pele: {n: T('Tom de pele', 'Skin tone'), color: SKIN, o: opts([['t1', T('Tom 1', 'Tone 1')], ['t2', T('Tom 2', 'Tone 2')], ['t3', T('Tom 3', 'Tone 3')], ['t4', T('Tom 4', 'Tone 4')], ['t5', T('Tom 5', 'Tone 5')], ['t6', T('Tom 6', 'Tone 6')], ['x_verde', T('Verde', 'Green'), 'a'], ['x_lilas', T('Lilás', 'Lilac'), 'a'], ['x_azul', T('Azul', 'Blue'), 3], ['x_ouro', T('Dourada', 'Golden'), 't1']])},
    cabelo: {n: T('Cabelo', 'Hair'), none: T('Careca', 'Bald'), o: opts([['espetado', T('Espetado', 'Spiky')], ['rebelde', T('Rebelde', 'Wild')], ['curto', T('Curto', 'Short')], ['franja', T('Franja', 'Bangs')], ['topete', T('Topete', 'Quiff')], ['moicano', T('Moicano', 'Mohawk')], ['rabo', T('Rabo de cavalo', 'Ponytail')], ['coque', T('Coque', 'Bun')], ['tranca', T('Trança', 'Braid')], ['longo', T('Longo', 'Long')], ['cacheado', T('Cacheado', 'Curly')], ['principe', T('Chama alta', 'Tall flame'), 1], ['longo_rebelde', T('Longo de guerreiro', 'Long warrior'), 2], ['repartido', T('Repartido', 'Middle part')], ['afro', T('Black power', 'Afro')], ['mecha', T('Espetado com mecha', 'Spiky with bang')], ['chamas', T('Chamas de poder', 'Power flames'), 'a'], ['besta', T('Fera desperta', 'Awakened beast'), 3], ['juba', T('Juba lendária', 'Legendary mane'), 4]])},
    corCabelo: {n: T('Cor do cabelo', 'Hair color'), color: HAIRC, o: opts([['preto', T('Preto', 'Black')], ['castanho', T('Castanho', 'Brown')], ['ruivo', T('Ruivo', 'Ginger')], ['loiro', T('Loiro', 'Blonde')], ['vermelho', T('Vermelho', 'Red')], ['azul', T('Azul', 'Blue')], ['rosa', T('Rosa', 'Pink')], ['roxo', T('Roxo', 'Purple')], ['verde', T('Verde', 'Green')], ['prata', T('Prata', 'Silver')], ['branco', T('Branco', 'White')], ['x_ki_dourado', T('Dourado com ki', 'Golden ki'), 2], ['x_ki_azul', T('Azul com ki', 'Blue ki'), 4], ['x_ki_prata', T('Prata com ki', 'Silver ki'), 5], ['x_ki_rosa', T('Rosa com ki', 'Pink ki'), 't3'], ['x_arcoiris', T('Arco-íris', 'Rainbow'), 'a']])},
    olhos: {n: T('Olhos', 'Eyes'), o: opts([['normal', T('Atentos', 'Alert')], ['grande', T('Brilhantes', 'Bright')], ['determinado', T('Determinados', 'Determined')], ['serio', T('Sérios', 'Serious')], ['bravo', T('Bravos', 'Angry')], ['feliz', T('Felizes', 'Happy')], ['piscando', T('Piscando', 'Winking')]])},
    corOlhos: {n: T('Cor dos olhos', 'Eye color'), color: EYEC, o: opts([['castanho', T('Castanho', 'Brown')], ['preto', T('Preto', 'Black')], ['azul', T('Azul', 'Blue')], ['verde', T('Verde', 'Green')], ['cinza', T('Cinza', 'Gray')], ['ambar', T('Âmbar', 'Amber')], ['roxo', T('Roxo', 'Purple')], ['x_ki', T('Ki azul', 'Blue ki'), 3], ['x_dourado', T('Dourado', 'Golden'), 2], ['x_vermelho', T('Vermelho', 'Red'), 't2'], ['x_prata', T('Prata', 'Silver'), 5]])},
    boca: {n: T('Boca', 'Mouth'), o: opts([['sorriso', T('Sorriso', 'Smile')], ['confiante', T('Confiante', 'Smirk')], ['aberta', T('Risada', 'Laugh')], ['dentes', T('Sorrisão', 'Grin')], ['seria', T('Séria', 'Serious')], ['grito', T('Grito de poder', 'Battle cry')], ['lingua', T('Língua', 'Tongue')], ['surpresa', T('Surpresa', 'Surprised')]])},
    rosto: {n: T('No rosto', 'Face marks'), none: T('Nada', 'None'), o: opts([['cicatriz', T('Cicatriz', 'Scar')], ['curativo', T('Curativo', 'Bandage')], ['marcas', T('Marcas de guerreiro', 'War paint')], ['sardas', T('Sardas', 'Freckles')], ['joia', T('Joia na testa', 'Forehead gem')], ['pontos', T('Pontos de monge', 'Monk dots')], ['x_selo', T('Selo divino', 'Divine mark'), 4]])},
    barba: {n: T('Barba', 'Beard'), none: T('Sem barba', 'None'), o: opts([['bigode', T('Bigode', 'Mustache')], ['cavanhaque', T('Cavanhaque', 'Goatee')], ['curta', T('Barba curta', 'Stubble')], ['cheia', T('Barba cheia', 'Full beard')], ['costeleta', T('Costeletas', 'Sideburns')], ['bigode_grosso', T('Bigodão de campeão', 'Champion mustache')], ['mestre', T('Barba de mestre', 'Master beard'), 3], ['barba_lorde', T('Barba de lorde', 'Lord beard'), 2]])},
    oculos: {n: T('Óculos e visor', 'Glasses'), none: T('Nada', 'None'), o: opts([['escuros', T('Óculos escuros', 'Sunglasses')], ['redondos', T('Óculos redondos', 'Round glasses')], ['visor', T('Visor de batalha', 'Battle visor'), 1], ['goggles', T('Óculos de piloto', 'Goggles')]])},
    cabeca: {n: T('Na cabeça', 'Headwear'), none: T('Nada', 'None'), o: opts([['faixa', T('Faixa de treino', 'Headband')], ['bandana', T('Bandana', 'Bandana')], ['bone', T('Boné', 'Cap')], ['chapeu', T('Chapéu de palha', 'Straw hat')], ['turbante', T('Turbante', 'Turban')], ['capacete', T('Capacete', 'Helmet')], ['orelhas_gato', T('Orelhas de gato', 'Cat ears')], ['antenas', T('Antenas', 'Antennae')], ['x_coroa_admin', T('Coroa de admin', 'Admin crown'), 'adm'], ['x_aureola', T('Auréola', 'Halo'), 3], ['x_tiara', T('Tiara divina', 'Divine tiara'), 'a'], ['x_coroa', T('Coroa do campeão', 'Champion crown'), 't1']])},
    roupa: {n: T('Roupa', 'Outfit'), o: opts([['kimono', T('Kimono de treino', 'Training gi')], ['kimono_regata', T('Kimono sem manga', 'Sleeveless gi')], ['camiseta', T('Camiseta', 'T-shirt')], ['regata', T('Regata', 'Tank top')], ['jaqueta', T('Jaqueta', 'Jacket')], ['moletom', T('Moletom', 'Hoodie')], ['colete', T('Colete', 'Vest')], ['tunica', T('Túnica', 'Tunic')], ['uniforme', T('Uniforme de luta', 'Fight suit')], ['manto', T('Manto de mestre', 'Master robe'), 1], ['armadura', T('Armadura de batalha', 'Battle armor'), 2], ['gi_mestre', T('Gi de mestre', 'Master gi')], ['cropped', T('Top de treino', 'Training crop top')], ['qipao', T('Vestido de gola alta', 'High-collar dress')], ['macacao', T('Macacão de inventora', 'Inventor jumpsuit')], ['x_traje_guerreira', T('Traje de guerreira', 'Warrior outfit'), 3], ['x_vestido_estelar', T('Vestido estelar', 'Starlight dress'), 'a'], ['jaqueta_futuro', T('Jaqueta do futuro', 'Future jacket'), 1], ['patrulha', T('Uniforme da patrulha', 'Patrol uniform'), 2], ['armadura_classica', T('Armadura clássica', 'Classic armor'), 3], ['x_lendario', T('Traje do lendário', 'Legendary outfit'), 5], ['x_armadura_real', T('Armadura real', 'Royal armor'), 'a'], ['x_capa_mestre', T('Gi com capa pesada', 'Gi with weighted cape'), 'a'], ['x_tunica_celestial', T('Túnica celestial', 'Celestial tunic'), 'a'], ['x_manto_divino', T('Manto divino', 'Divine robe'), 't2'], ['x_traje_destruicao', T('Traje da destruição', 'Destroyer outfit'), 't1'], ['x_armadura_admin', T('Armadura do criador', 'Creator armor'), 'adm']])},
    corRoupa: {n: T('Cor principal', 'Main color'), color: CLOTH, o: opts([['laranja', T('Laranja', 'Orange')], ['azul', T('Azul', 'Blue')], ['vermelho', T('Vermelho', 'Red')], ['verde', T('Verde', 'Green')], ['roxo', T('Roxo', 'Purple')], ['preto', T('Preto', 'Black')], ['branco', T('Branco', 'White')], ['amarelo', T('Amarelo', 'Yellow')], ['ciano', T('Ciano', 'Cyan')], ['rosa', T('Rosa', 'Pink')], ['marrom', T('Marrom', 'Brown')], ['cinza', T('Cinza', 'Gray')], ['x_ouro', T('Ouro', 'Gold'), 'a'], ['x_prata', T('Prata', 'Silver'), 4]])},
    corRoupa2: {n: T('Cor de detalhe', 'Detail color'), color: CLOTH, o: null},
    calca: {n: T('Calça', 'Pants'), o: opts([['bermuda', T('Bermuda', 'Shorts')], ['treino', T('Calça de treino', 'Training pants')], ['jeans', T('Jeans', 'Jeans')], ['saia', T('Saia', 'Skirt')], ['legging', T('Legging', 'Leggings')], ['armadura', T('Calça de armadura', 'Armored pants'), 2]])},
    corCalca: {n: T('Cor da calça', 'Pants color'), color: CLOTH, o: null},
    calcado: {n: T('Calçado', 'Shoes'), o: opts([['botas', T('Botas de treino', 'Training boots')], ['tenis', T('Tênis', 'Sneakers')], ['sandalia', T('Sandálias', 'Sandals')], ['botas_armadura', T('Botas de armadura', 'Armored boots'), 2], ['x_botas_douradas', T('Botas douradas', 'Golden boots'), 'a'], ['x_botas_admin', T('Botas do criador', 'Creator boots'), 'adm']])},
    brinco: {n: T('Brincos', 'Earrings'), none: T('Nada', 'None'), o: opts([['argola', T('Argolas', 'Hoops')], ['cristal', T('Cristais', 'Crystals')], ['x_esfera', T('Esferas douradas', 'Golden orbs'), 'a'], ['x_fusao', T('Brincos de fusão', 'Fusion earrings'), 'a']])},
    colar: {n: T('No pescoço', 'Neck'), none: T('Nada', 'None'), o: opts([['pingente', T('Pingente estrelado', 'Star pendant')], ['contas', T('Colar de contas', 'Prayer beads')], ['cachecol', T('Cachecol', 'Scarf')], ['x_colar_divino', T('Colar divino', 'Divine necklace'), 't3']])},
    pulso: {n: T('Nas mãos', 'Hands'), none: T('Nada', 'None'), o: opts([['munhequeira', T('Munhequeiras', 'Wristbands')], ['luvas', T('Luvas de luta', 'Fight gloves')], ['x_braceletes', T('Braceletes de ouro', 'Gold bracers'), 4]])},
    corAcessorio: {n: T('Cor dos acessórios', 'Accessory color'), color: CLOTH, o: null},
    costas: {n: T('Nas costas', 'On the back'), none: T('Nada', 'None'), o: opts([['capa', T('Capa', 'Cape')], ['espada', T('Espada', 'Sword')], ['mochila', T('Mochila', 'Backpack')], ['rabo', T('Rabo', 'Tail'), 1], ['x_asas', T('Asas de energia', 'Energy wings'), 'a'], ['x_capa_real', T('Capa do campeão', 'Champion cape'), 't1']])},
    aura: {n: T('Aura', 'Aura'), none: T('Sem aura', 'None'), color: AURAC, o: opts([['dourada', T('Dourada', 'Golden'), 2], ['azul', T('Azul', 'Blue'), 1], ['vermelha', T('Vermelha', 'Red'), 1], ['roxa', T('Roxa', 'Purple'), 3], ['verde', T('Verde', 'Green'), 1], ['x_raios', T('Dourada com raios', 'Golden lightning'), 4], ['x_prata', T('Prateada', 'Silver'), 5], ['x_rosa', T('Rosa', 'Pink'), 't2'], ['x_arcoiris', T('Arco-íris', 'Rainbow'), 'a'], ['x_admin', T('Aura do criador', 'Creator aura'), 'adm']])},
    fundo: {n: T('Fundo', 'Background'), none: T('Liso', 'Plain'), o: opts([['ceu', T('Campo', 'Fields')], ['deserto', T('Deserto', 'Desert')], ['arena', T('Arena', 'Arena')], ['floresta', T('Floresta', 'Forest')], ['templo', T('Templo nas nuvens', 'Sky temple'), 1], ['planeta', T('Planeta vermelho', 'Red planet'), 2], ['espaco', T('Espaço', 'Space'), 3], ['x_torneio', T('Final do torneio', 'Tournament final'), 't3'], ['x_divino', T('Reino divino', 'Divine realm'), 'a']])},
    pet: {n: T('Companheiro', 'Companion'), none: T('Nenhum', 'None'), o: opts([['esfera', T('Esfera estrelada', 'Star orb'), 1], ['nuvem', T('Nuvem voadora', 'Flying cloud'), 'a'], ['dragao', T('Dragãozinho', 'Baby dragon'), 'a'], ['robo', T('Robozinho', 'Little robot'), 'a'], ['gato', T('Gato voador', 'Flying cat'), 'a'], ['x_dragao_dourado', T('Dragãozinho dourado', 'Golden baby dragon'), 't1']])},
    moldura: {n: T('Moldura', 'Frame'), none: T('Sem moldura', 'None'), o: opts([['simples', T('Simples', 'Simple')], ['x_apoiador', T('Apoiador', 'Supporter'), 'a'], ['x_top3', T('Top 3', 'Top 3'), 't3'], ['x_top2', T('Top 2', 'Top 2'), 't2'], ['x_top1', T('Top 1', 'Top 1'), 't1'], ['x_ouro', T('Lenda dourada', 'Golden legend'), 5], ['x_admin', T('Admin', 'Admin'), 'adm']])}
  };
  CAT.corRoupa2.o = CAT.corRoupa.o; CAT.corCalca.o = CAT.corRoupa.o; CAT.corAcessorio.o = CAT.corRoupa.o;
  var TABS = [
    {n: T('Corpo', 'Body'), k: ['sexo', 'pele']},
    {n: T('Cabelo', 'Hair'), k: ['cabelo', 'corCabelo']},
    {n: T('Rosto', 'Face'), k: ['olhos', 'corOlhos', 'boca', 'rosto', 'barba']},
    {n: T('Roupa', 'Outfit'), k: ['roupa', 'corRoupa', 'corRoupa2', 'calca', 'corCalca', 'calcado']},
    {n: T('Acessórios', 'Accessories'), k: ['cabeca', 'oculos', 'brinco', 'colar', 'pulso', 'corAcessorio']},
    {n: T('Costas e companheiro', 'Back and companion'), k: ['costas', 'pet']},
    {n: T('Aura, fundo e moldura', 'Aura, background, frame'), k: ['aura', 'fundo', 'moldura']}
  ];
  var DEF = {v: 3, sexo: 'M', pele: 't1', cabelo: 'rebelde', corCabelo: 'castanho', olhos: 'normal', corOlhos: 'castanho', boca: 'sorriso', roupa: 'kimono', corRoupa: 'azul', corRoupa2: 'branco', calca: 'treino', corCalca: 'azul', calcado: 'botas', corAcessorio: 'vermelho', fundo: 'ceu'};
  function find(cat, id){ var C = CAT[cat]; if(!C || !C.o) return null; for(var i = 0; i < C.o.length; i++) if(C.o[i].id === id) return C.o[i]; return null; }
  function clean(cfg){
    cfg = cfg && cfg.v === 3 ? cfg : DEF;
    var c = {v: 3};
    Object.keys(CAT).forEach(function(k){
      var v = cfg[k];
      if(v && find(k, v)) c[k] = v;
      else if(!CAT[k].none && DEF[k]) c[k] = DEF[k];
    });
    if(!c.corRoupa2) c.corRoupa2 = 'azul'; if(!c.corCalca) c.corCalca = 'laranja'; if(!c.corAcessorio) c.corAcessorio = 'vermelho';
    return c;
  }
  function svgOld(cfg, opt){
    opt = opt || {};
    var c = clean(cfg), sk = skin(c.pele), o = '';
    var full = !!opt.full;
    if(!opt.noBg) o += c.fundo && BG[c.fundo] ? BG[c.fundo]() : grad(['#232c5c', '#3a4a8c']);
    if(full && !opt.noBg) o += '<rect x="-50" y="790" width="700" height="500" fill="' + (GROUND[c.fundo] || '#2a3570') + '"/><ellipse cx="300" cy="1150" rx="170" ry="22" fill="#000" opacity=".22"/>';
    o += aura(c);
    if(c.roupa && TOPBACK[c.roupa]) o += TOPBACK[c.roupa](c, full);
    if(c.costas && BACK[c.costas] && c.costas !== 'rabo') o += BACK[c.costas](c, full);
    if(c.costas === 'rabo') o += BACK.rabo(c);
    o += hairGlow(c) + hairBack(c);
    o += bodyBack(c, sk);
    if(full){ o += legs(c, sk); if(c.calcado && SHOES[c.calcado]) o += SHOES[c.calcado](c, sk); }
    o += baseWear(c);
    if(c.calca && PANTS[c.calca]) o += PANTS[c.calca](c);
    o += arms(c, sk);
    if(c.roupa && TOP[c.roupa]) o += TOP[c.roupa](c);
    if(c.colar && NECKW[c.colar]) o += NECKW[c.colar](c);
    o += fists(c, sk);
    if(c.roupa === 'uniforme'){ var gb = cl(c.corRoupa2, 'branco'); o += cel(G.FIST, gb, dk(gb, .2), -6, -6, 7) + cel(mirror(G.FIST), gb, dk(gb, .2), -6, -6, 7) + L(both('M174,762 C188,754 206,756 220,764'), dk(gb, .35), 4); }
    if(c.costas === 'mochila') o += cel('M206,500 L236,496 L246,720 L216,724 Z', '#1f6a40', '#164a2c', -2, -2, 5) + cel(mirror('M206,500 L236,496 L246,720 L216,724 Z'), '#1f6a40', '#164a2c', -2, -2, 5);
    if(c.pulso && WRIST[c.pulso]) o += WRIST[c.pulso](c);
    o += head(c, sk);
    if(c.brinco && EARR[c.brinco]) o += EARR[c.brinco](c);
    o += faceMark(c, sk) + eyes(c) + mouth(c, sk) + beard(c);
    o += hairFront(c);
    if(c.oculos && GLASSES[c.oculos]) o += GLASSES[c.oculos](c);
    if(c.cabeca && HEADW[c.cabeca]) o += HEADW[c.cabeca](c);
    if(c.pet && PET[c.pet]) o += PET[c.pet](c);
    if(c.moldura && FRAME[c.moldura] && !opt.bust && !full) o += FRAME[c.moldura](c);
    var vb = opt.bust ? '60 0 480 480' : opt.legs ? '120 700 360 480' : full ? '0 0 600 1200' : '0 0 600 800';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (opt.w ? ' width="' + opt.w + '" height="' + (opt.bust ? opt.w : Math.round(opt.w * (full ? 2 : 4 / 3))) + '"' : '') + (opt.label ? ' role="img" aria-label="' + String(opt.label).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"') + ' preserveAspectRatio="xMidYMid slice"><g>' + o + '</g></svg>';
  }

  // ---------- base nova (modelo do Izael): corpo inteiro em pé, 800x1120 ----------
  var B = {
    BODY: 'M400,405 L434,405 C435,428 438,442 446,447 C472,451 504,456 522,476 C538,494 544,520 552,548 C562,566 574,584 582,604 C596,626 612,654 624,680 C644,684 668,690 688,700 C700,706 698,722 684,722 C670,722 656,719 644,718 C658,730 672,746 682,760 C689,770 675,781 666,770 C656,758 645,744 638,735 L633,738 C642,754 650,772 656,788 C660,800 643,805 638,792 C633,778 626,758 621,743 L616,745 C618,760 620,776 620,790 C620,803 603,803 603,790 C603,776 603,758 603,745 L598,744 C595,756 590,767 586,777 C582,788 567,783 572,771 C576,758 580,742 582,728 C584,715 583,705 584,696 C568,672 554,648 540,622 C524,596 504,566 484,540 C480,578 468,616 468,648 C468,676 488,704 492,744 C494,788 489,840 485,876 C492,898 498,924 492,952 C490,964 490,974 494,982 C512,994 536,1005 552,1015 C562,1021 559,1032 547,1029 C551,1037 539,1042 532,1034 C535,1042 522,1047 515,1037 C517,1045 503,1049 497,1038 C498,1048 479,1049 475,1036 C472,1029 474,1021 477,1016 C464,1016 446,1018 446,1004 C446,994 446,987 448,980 C442,962 432,942 434,922 C436,908 435,894 431,876 C429,856 426,836 422,815 C418,798 411,782 400,776 C389,782 382,798 378,815 C374,836 371,856 369,876 C365,894 364,908 366,922 C368,942 358,962 352,980 C354,987 354,994 354,1004 C354,1018 336,1016 323,1016 C326,1021 328,1029 325,1036 C321,1049 302,1048 303,1038 C297,1049 283,1045 285,1037 C278,1047 265,1042 268,1034 C261,1042 249,1037 253,1029 C241,1032 238,1021 248,1015 C264,1005 288,994 306,982 C310,974 310,964 308,952 C302,924 308,898 315,876 C311,840 306,788 308,744 C312,704 332,676 332,648 C332,616 320,578 316,540 C296,566 276,596 260,622 C246,648 232,672 216,696 C217,705 216,715 218,728 C220,742 224,758 228,771 C233,783 218,788 214,777 C210,767 205,756 202,744 L197,745 C197,758 197,776 197,790 C197,803 180,803 180,790 C180,776 182,760 184,745 L179,743 C174,758 167,778 162,792 C157,805 140,800 144,788 C150,772 158,754 167,738 L162,735 C155,744 144,758 134,770 C125,781 111,770 118,760 C128,746 142,730 156,718 C144,719 130,722 116,722 C102,722 100,706 112,700 C132,690 156,684 176,680 C188,654 204,626 218,604 C226,584 238,566 248,548 C256,520 262,494 278,476 C296,456 328,451 354,447 C362,442 365,428 366,405 Z',
    SHADE: 'M352,404 L448,404 L448,437 Q400,454 352,437 Z M456,536 L496,536 L496,686 L458,686 C455,636 462,586 456,536 Z M390,564 Q400,572 410,564 L408,668 L392,668 Z M318,536 L260,622 L214,698 L228,704 L274,628 L326,552 Z M482,536 L540,622 L586,698 L572,704 L526,628 L474,552 Z M302,808 L384,808 L382,834 Q344,825 304,832 Z M416,808 L498,808 L496,832 Q456,825 418,834 Z M358,820 L380,820 L360,990 L344,990 Z M420,820 L442,820 L456,990 L440,990 Z M474,820 L498,820 L498,985 L482,985 Z M236,1022 L358,1004 L358,1052 L236,1052 Z M442,1004 L564,1022 L564,1052 L442,1052 Z',
    HI: 'M258,526 C266,486 292,462 336,452 C304,468 278,492 272,530 Z M464,452 C494,458 516,472 528,494 C510,480 488,466 462,462 Z M224,606 L184,672 L196,677 L234,612 Z M316,838 Q326,838 324,872 Q314,872 316,838 Z M314,900 Q324,900 322,950 Q312,950 314,900 Z M432,838 Q442,838 440,870 Q430,870 432,838 Z',
    LINES: 'M244,612 Q252,618 256,612 M556,612 Q548,618 544,612 M174,704 C182,714 182,724 176,732 M208,722 Q192,727 178,720 M626,704 C618,714 618,724 624,732 M592,722 Q608,727 622,720 M329,873 Q345,885 360,873 M440,873 Q455,885 471,873 M253,1029 L259,1020 M268,1034 L273,1024 M285,1037 L289,1026 M303,1038 L305,1026 M547,1029 L541,1020 M532,1034 L527,1024 M515,1037 L511,1026 M497,1038 L495,1026',
    MALE: 'M400,496 L400,540 M324,534 C344,554 382,552 398,538 M476,534 C456,554 418,552 402,538 M368,578 C362,602 364,630 370,656 M432,578 C438,602 436,630 430,656 M372,575 Q400,566 428,575 M370,606 Q400,599 430,606 M400,643 L400,651',
    TOPF: 'M354,448 C356,498 374,514 400,514 C426,514 444,498 446,448 L470,452 C468,488 472,518 484,540 C482,554 480,566 478,578 Q400,570 322,578 C320,566 318,554 316,540 C328,518 332,488 330,452 Z',
    SHORT: 'M340,430 L180,440 L214,540 L322,592 L340,560 Z',
    LONG: 'M340,430 L110,440 L144,662 L252,714 L340,600 Z',
    LEGS: 'M286,652 L514,652 L524,990 L276,990 Z', SHORTS: 'M286,652 L514,652 L514,832 L286,832 Z',
    BOOT: 'M200,905 L600,905 L600,1080 L200,1080 Z', FEET: 'M200,976 L600,976 L600,1080 L200,1080 Z',
    HAND: 'M70,662 L262,700 L262,830 L70,830 Z', BAND: 'M152,636 L260,688 L252,714 L144,662 Z'
  };
  function m8(d){ return d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, function(m, x, y){ return (800 - parseFloat(x)) + ',' + y; }); }
  function b8(d){ return d + ' ' + m8(d); }
  var T_HEAD = 'translate(400 258) scale(.95) translate(-300 -272)', T_BODY = 'translate(100 447) scale(1 .806) translate(0 -486)', T_BACK = 'translate(100 -39)', T_CARD = 'translate(90 0) scale(1.0333)';
  function clipD(d){ var id = 'pk' + (++UID); return {id: id, def: '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>'}; }
  // peça de roupa genérica: área do corpo dentro de uma região, com sombra e contorno do próprio corpo
  function wear(region, col, extra, outline){
    var k1 = clipD(B.BODY), k2 = clipD(region), sh = dk(col, .28);
    return k1.def + k2.def + '<g clip-path="url(#' + k1.id + ')"><g clip-path="url(#' + k2.id + ')"><path d="' + B.BODY + '" fill="' + col + '"/><path d="' + B.SHADE + '" fill="' + sh + '" opacity=".75"/>' + (extra || '') + '<path d="' + B.BODY + '" fill="none" stroke="' + INK + '" stroke-width="16"/></g></g>' + (outline || '');
  }
  function hem(d){ var k = clipD(B.BODY); return k.def + '<g clip-path="url(#' + k.id + ')">' + L(d, INK, 5) + '</g>'; }
  function body4(c, sk){
    var o = '<path d="' + B.BODY + '" fill="' + sk.base + '"/>', k = clipD(B.BODY);
    o += k.def + '<g clip-path="url(#' + k.id + ')"><path d="' + B.SHADE + '" fill="' + sk.shade + '"/><path d="' + B.HI + '" fill="' + sk.hi + '"/></g>';
    o += O(B.BODY, 8) + L(B.LINES, INK, 3.8);
    if(c.sexo === 'F') o += cel(B.TOPF, '#ccced2', '#a6aab2', -8, -4, 7);
    else o += L(B.MALE, INK, 3.6);
    return o;
  }
  var CALCA_COR = {treino: 'laranja', jeans: 'azul', bermuda: 'cinza', armadura: 'azul', saia: 'preto', legging: 'preto'};
  function pants4(c){
    var a = cl(c.corCalca, CALCA_COR[c.calca] || 'cinza'), o = '';
    if(c.calca === 'saia') return cel('M322,652 C360,664 440,664 478,652 L540,852 C470,872 330,872 260,852 Z', a, dk(a, .25), -10, -4, 7, L('M360,666 L330,866 M400,668 L400,872 M440,666 L470,866', dk(a, .35), 4, .7));
    var reg = c.calca === 'bermuda' ? B.SHORTS : B.LEGS, ex = L('M400,776 L400,700', dk(a, .35), 4, .6);
    if(c.calca === 'jeans') ex += L('M330,720 C324,820 326,900 330,980 M470,720 C476,820 474,900 470,980', dk(a, .35), 3.5, .6) + '<rect x="388" y="668" width="24" height="16" rx="3" fill="#c8ced8" stroke="' + INK + '" stroke-width="3"/>';
    if(c.calca === 'treino') ex += L('M336,700 C326,800 330,880 342,960 M464,700 C474,800 470,880 458,960', dk(a, .3), 4, .6);
    if(c.calca === 'legging') ex += L(b8('M316,930 L386,930'), lt(a, .3), 5, .6);
    o += wear(reg, a, ex);
    if(c.calca === 'bermuda') o += hem('M290,828 L396,828 M404,828 L510,828');
    if(c.calca === 'armadura') o += cel(b8('M318,832 L382,832 L378,892 L322,892 Z'), '#e8c048', '#b8902a', -3, -3, 5);
    return o;
  }
  function shoes4(c, sk){
    var k = c.calcado, a = cl(c.corAcessorio, 'azul');
    if(!k) return '';
    if(k === 'sandalia') return L(b8('M262,1016 C290,1006 330,1000 352,996 M300,1030 L326,1004'), '#8a5a32', 7) + L('M238,1046 L356,1046 M444,1046 L562,1046', '#5a3a1e', 8);
    if(k === 'tenis'){ var r = cl(c.corAcessorio, 'vermelho'); return wear(B.FEET, r, L(b8('M262,1030 L356,1030'), '#fff', 10) + L(b8('M300,996 L330,992 M296,1010 L332,1004'), '#fff', 4)); }
    var col = {botas: a, botas_armadura: '#f4f6fc', x_botas_douradas: '#ffd23f', x_botas_admin: '#2b2c38'}[k] || a;
    var cuff = {botas: '#e8c57a', botas_armadura: '#e8c048', x_botas_douradas: '#fff3b0', x_botas_admin: '#7b4fd6'}[k] || '#e8c57a';
    var o = wear(B.BOOT, col, '<path d="M200,905 L600,905 L600,934 L200,934 Z" fill="' + cuff + '"/>' + (k === 'x_botas_admin' || k === 'botas_armadura' ? '<path d="M200,1036 L600,1036 L600,1080 L200,1080 Z" fill="' + (k === 'x_botas_admin' ? '#ffd23f' : '#e8c048') + '"/>' : ''));
    return o + hem('M290,934 L510,934');
  }
  function sleeves4(c){
    if(!SLV) return '';
    var reg = SLV.long ? B.LONG : B.SHORT, o = wear(reg, SLV.col) + wear(m8(reg), SLV.col);
    o += hem(SLV.long ? b8('M144,662 L252,714') : b8('M214,540 L322,592'));
    return o;
  }
  function wrist4(c){
    var k = c.pulso, a = cl(c.corAcessorio, 'azul');
    if(c.roupa === 'uniforme' && !k){ var gb = cl(c.corRoupa2, 'branco'); return wear(B.HAND, gb) + wear(m8(B.HAND), gb); }
    if(k === 'luvas'){ var r = cl(c.corAcessorio, 'vermelho'); return wear(B.HAND, r) + wear(m8(B.HAND), r); }
    if(k === 'munhequeira') return wear(B.BAND, a) + wear(m8(B.BAND), a);
    if(k === 'x_braceletes') return wear(B.BAND, '#ffd23f', L(b8('M150,650 L256,700'), '#fff', 3, .6)) + wear(m8(B.BAND), '#ffd23f');
    return '';
  }
  function svg(cfg, opt){
    opt = opt || {};
    var c = clean(cfg), sk = skin(c.pele), o = '', full = !!(opt.full || opt.legs);
    if(!opt.noBg) o += '<g transform="' + (full ? 'scale(1.4)' : T_CARD) + '">' + (c.fundo && BG[c.fundo] ? BG[c.fundo]() : grad(['#232c5c', '#3a4a8c'])) + '</g>';
    if(full && !opt.noBg) o += '<ellipse cx="400" cy="1048" rx="190" ry="20" fill="#000" opacity=".22"/>';
    o += '<g transform="translate(400 40) scale(1.25) translate(-300 0)">' + aura(c) + '</g>';
    var back = '';
    if(c.roupa && TOPBACK[c.roupa]) back += TOPBACK[c.roupa](c, true);
    if(c.costas && BACK[c.costas]) back += BACK[c.costas](c, true);
    o += '<g transform="' + T_BACK + '">' + back + '</g>';
    o += '<g transform="' + T_HEAD + '">' + hairGlow(c) + hairBack(c) + '</g>';
    o += body4(c, sk);
    if(c.calca) o += pants4(c);
    o += shoes4(c, sk);
    NEWB = true; SLV = null;
    var top = c.roupa && TOP[c.roupa] ? TOP[c.roupa](c) : '';
    NEWB = false;
    var base = '', det = top.replace(/\u0001([\s\S]*?)\u0002/g, function(m, x){ base += x; return ''; });
    o += sleeves4(c);
    var kb = clipD(B.BODY);
    o += kb.def + '<g clip-path="url(#' + kb.id + ')"><g transform="' + T_BODY + '">' + base + '</g></g>' + O(B.BODY, 8);
    o += '<g transform="' + T_BODY + '">' + det + (c.colar && NECKW[c.colar] ? NECKW[c.colar](c) : '') +
      (c.costas === 'mochila' ? cel('M206,500 L236,496 L246,720 L216,724 Z', '#1f6a40', '#164a2c', -2, -2, 5) + cel(mirror('M206,500 L236,496 L246,720 L216,724 Z'), '#1f6a40', '#164a2c', -2, -2, 5) : '') + '</g>';
    o += wrist4(c);
    var hd = cel(G.EAR, sk.base, sk.shade, -6, 0, 6.5) + cel(mirror(G.EAR), sk.base, sk.shade, -6, 0, 6.5) + L(both('M140,302 C126,306 122,328 132,348'), sk.line, 5, .8) + head(c, sk);
    if(c.brinco && EARR[c.brinco]) hd += EARR[c.brinco](c);
    hd += faceMark(c, sk) + eyes(c) + mouth(c, sk) + beard(c) + hairFront(c);
    if(c.oculos && GLASSES[c.oculos]) hd += GLASSES[c.oculos](c);
    if(c.cabeca && HEADW[c.cabeca]) hd += HEADW[c.cabeca](c);
    o += '<g transform="' + T_HEAD + '">' + hd + '</g>';
    if(c.pet && PET[c.pet]) o += '<g transform="' + T_CARD + '">' + PET[c.pet](c) + '</g>';
    if(c.moldura && FRAME[c.moldura] && !opt.bust && !full) o += '<g transform="' + T_CARD + '">' + FRAME[c.moldura](c) + '</g>';
    var vb = opt.bust ? '160 14 480 480' : opt.legs ? '200 620 400 533' : full ? '0 0 800 1120' : '90 0 620 827';
    var hgt = opt.bust ? 1 : opt.legs ? 4 / 3 : full ? 1.4 : 4 / 3;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (opt.w ? ' width="' + opt.w + '" height="' + Math.round(opt.w * hgt) + '"' : '') + (opt.label ? ' role="img" aria-label="' + String(opt.label).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"') + ' preserveAspectRatio="xMidYMid slice"><g>' + o + '</g></svg>';
  }

  // ---------- uso no navegador ----------
  var LEVELS = [0, 500, 2000, 6000, 12000, 25000];
  var LVNAME = PT ? ['Saibaman', 'Guerreiro Z', 'Super Saiyajin', 'Super Saiyajin Deus', 'Super Saiyajin Blue', 'Instinto Superior'] : ['Saibaman', 'Z Fighter', 'Super Saiyan', 'Super Saiyan God', 'Super Saiyan Blue', 'Ultra Instinct'];
  function req(cat, id){ var o = find(cat, id); return o && o.r !== undefined ? o.r : null; }
  // prof: {admin, apoiador, pontos, pos}
  function canUse(cat, id, prof){
    var r = req(cat, id); if(r === null) return true;
    if(!prof) return false; if(prof.admin) return true;
    if(r === 'a') return !!prof.apoiador;
    if(r === 'adm') return false;
    if(typeof r === 'string' && r.charAt(0) === 't') return !!prof.pos && prof.pos <= +r.slice(1);
    return (prof.pontos || 0) >= LEVELS[r];
  }
  function reqKind(cat, id){ var r = req(cat, id); if(r === null) return null; if(r === 'a') return 'a'; if(typeof r === 'string') return r; return 'l' + r; }
  function reqLabel(cat, id){
    var r = req(cat, id); if(r === null) return '';
    if(r === 'a') return T('Exclusivo para apoiadores do canal', 'Channel supporters only');
    if(r === 'adm') return T('Exclusivo dos administradores', 'Admins only');
    if(typeof r === 'string') return T('Exclusivo do Top ', 'Exclusive to Top ') + r.slice(1) + T(' do ranking geral', ' of the all-time ranking');
    return T('Libera no nível ', 'Unlocks at level ') + LVNAME[r] + ' (' + LEVELS[r] + T(' pontos)', ' points)');
  }
  function locked(cfg, prof){
    var c = clean(cfg), bad = [];
    Object.keys(c).forEach(function(k){ if(k !== 'v' && CAT[k] && !canUse(k, c[k], prof)) bad.push(k + ':' + c[k]); });
    return bad;
  }
  function render(cfg, opt){
    opt = opt || {};
    var w = opt.size || (opt.bust ? 256 : 600), h = opt.bust ? w : Math.round(w * 4 / 3);
    var s = svg(cfg, {bust: opt.bust, w: w, noBg: opt.noBg});
    return new Promise(function(res, rej){
      var img = new Image(); img.onload = function(){ var cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h); res(cv); }; img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  function hydrate(rootEl){
    if(typeof document === 'undefined') return;
    (rootEl || document).querySelectorAll('[data-avcfg]:not([data-avok])').forEach(function(el){
      el.setAttribute('data-avok', '1');
      var cfg; try{ cfg = JSON.parse(el.getAttribute('data-avcfg')); }catch(_){ return; }
      el.innerHTML = svg(cfg, {bust: true, label: el.getAttribute('data-alt') || ''});
    });
  }
  if(typeof document !== 'undefined'){
    if('MutationObserver' in window){ var pend = false; new MutationObserver(function(){ if(pend) return; pend = true; requestAnimationFrame(function(){ pend = false; hydrate(); }); }).observe(document.documentElement, {childList: true, subtree: true}); }
    document.addEventListener('DOMContentLoaded', function(){ hydrate(); });
  }
  function random(prof){
    var c = {v: 3};
    Object.keys(CAT).forEach(function(k){
      var list = (CAT[k].o || []).filter(function(o){ return canUse(k, o.id, prof); });
      if(!list.length) return;
      if(CAT[k].none && Math.random() < .55) return;
      c[k] = list[Math.floor(Math.random() * list.length)].id;
    });
    if(c.sexo === 'F') delete c.barba;
    return clean(c);
  }
  // avatar inicial de quem ainda não montou o seu: sempre o mesmo para a mesma pessoa, só com peças livres
  function seed(id){
    var h = 2166136261; String(id || 'x').split('').forEach(function(ch){ h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; });
    function pick(k){ var l = (CAT[k].o || []).filter(function(o){ return !o.r && o.r !== 0 ? true : o.r === 0; }); h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return l.length ? l[h % l.length].id : undefined; }
    var c = {v: 3};
    ['sexo', 'pele', 'cabelo', 'corCabelo', 'olhos', 'corOlhos', 'boca', 'roupa', 'corRoupa', 'corRoupa2', 'fundo'].forEach(function(k){ if(CAT[k]){ var v = pick(k); if(v) c[k] = v; } });
    return clean(c);
  }
  var API = {V: 3, seed: seed, svg: svg, clean: clean, CAT: CAT, TABS: TABS, DEF: DEF, find: find, mirror: mirror, LEVELS: LEVELS, LVNAME: LVNAME, req: req, reqKind: reqKind, canUse: canUse, reqLabel: reqLabel, locked: locked, render: render, hydrate: hydrate, random: random};
  if(typeof module !== 'undefined') module.exports = API; else root.PDHAV = API;
})(this);
