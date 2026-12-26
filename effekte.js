/* Spesenspur – Effekte. Eigene Datei, lädt nichts nach, speichert nichts, sendet nichts. */
(function () {
  'use strict';
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var main = document.querySelector('main');
  var held = document.querySelector('.held');
  if (!main || !held) return;

  /* ===== 1. iPhone im Einstieg: Betrag zählt hoch, Bild neigt sich zur Maus ===== */
  var foto = held.querySelector('.bild img');
  var geraet = document.createElement('div');
  geraet.className = 'geraet';
  foto.parentNode.insertBefore(geraet, foto);
  geraet.appendChild(foto);

  function betragZaehlen() {
    // Bereich mit „224,40 €“ im Bild (Maße des Originals: 414 × 900)
    var X = 28, Y = 212, B = 184, H = 45, F = 3, ziel = 224.40;
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = B * F; c.height = H * F;
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'left:' + X / 4.14 + '%;top:' + Y / 9 + '%;width:' + B / 4.14 + '%;height:' + H / 9 + '%';
    // Zahl aus dem Hintergrund entfernen: Farbverlauf von oben nach unten ergänzen
    var q = document.createElement('canvas'), k = q.getContext('2d');
    q.width = B; q.height = H;
    k.drawImage(foto, X, Y, B, H, 0, 0, B, H);
    var d;
    try { d = k.getImageData(0, 0, B, H); } catch (e) { return; }
    for (var x = 0; x < B; x++) for (var y = 1; y < H - 1; y++) for (var f = 0; f < 3; f++) {
      var o = d.data[x * 4 + f], u = d.data[((H - 1) * B + x) * 4 + f];
      d.data[(y * B + x) * 4 + f] = o + (u - o) * y / (H - 1);
    }
    k.putImageData(d, 0, 0);
    function male(wert) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(q, 0, 0, c.width, c.height);
      g.setTransform(F, 0, 0, F, 0, 0);
      g.fillStyle = '#fff';
      g.font = '700 38.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      g.fillText(wert.toFixed(2).replace('.', ',') + ' €', 34 - X, 249.5 - Y);
    }
    male(0);
    geraet.appendChild(c);
    var start = null, dauer = 2000;
    requestAnimationFrame(function lauf(t) {
      if (start === null) start = t + 500;
      var p = Math.min(1, Math.max(0, (t - start) / dauer));
      male(ziel * (1 - Math.pow(1 - p, 3)));
      if (p < 1) return requestAnimationFrame(lauf);
      c.style.opacity = 0; // darunter liegt das unveränderte Originalbild
      setTimeout(function () { c.remove(); }, 500);
    });
  }
  if (!ruhig) {
    if (foto.complete && foto.naturalWidth) betragZaehlen();
    else foto.addEventListener('load', betragZaehlen, { once: true });

    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      held.addEventListener('pointermove', function (e) {
        geraet.style.setProperty('--kipp-y', ((e.clientX / innerWidth - 0.5) * 14).toFixed(2) + 'deg');
        geraet.style.setProperty('--kipp-x', ((0.5 - e.clientY / innerHeight) * 8).toFixed(2) + 'deg');
      });
      held.addEventListener('pointerleave', function () {
        geraet.style.removeProperty('--kipp-x');
        geraet.style.removeProperty('--kipp-y');
      });
    }
  }

  /* ===== 2. Karten: erscheinen nacheinander, Licht folgt der Maus ===== */
  var karten = main.querySelectorAll('.karte');
  karten.forEach(function (k) {
    k.addEventListener('pointermove', function (e) {
      var r = k.getBoundingClientRect();
      k.style.setProperty('--mx', e.clientX - r.left + 'px');
      k.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });
  if (!ruhig && 'IntersectionObserver' in window) {
    var waechter = new IntersectionObserver(function (liste) {
      var n = 0;
      liste.forEach(function (e) {
        if (!e.isIntersecting) return;
        waechter.unobserve(e.target);
        e.target.style.setProperty('--spaet', n++ * 0.09 + 's');
        e.target.classList.replace('wartet', 'kommt');
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    karten.forEach(function (k) {
      if (k.getBoundingClientRect().top > innerHeight) { k.classList.add('wartet'); waechter.observe(k); }
    });
  }

  /* ===== Bildschirmfotos: große Ansicht beim Darüberfahren, auf dem Handy beim Antippen ===== */
  var leiste = document.querySelector('.bilderleiste');
  if (leiste) (function () {
    var offen = null, lupe = null, grund = null, warten = 0, V = 1988 / 914;
    var fotos = [].slice.call(leiste.querySelectorAll('img'));
    function gross(img) { return img.getAttribute('src').replace('bildschirm-', 'gross-'); }
    function zu() {
      clearTimeout(warten); warten = 0;
      if (!lupe) return;
      var l = lupe; lupe = offen = null;
      l.classList.remove('auf');
      setTimeout(function () { l.remove(); }, 280);
      if (grund) { grund.remove(); grund = null; }
    }
    function auf(img, fest) {
      zu();
      var r = img.parentNode.getBoundingClientRect(), VW = document.documentElement.clientWidth;
      // mit der Maus fast doppelt so groß; ist das Fenster zu niedrig, wandert das Bild mit der Maus
      var b = Math.min(fest ? Math.min(520, (innerHeight - 24) / V) : 460, VW - 24), h = Math.min(b * V, innerHeight - 24);
      var x = fest ? (VW - b) / 2 : Math.min(VW - b - 12, Math.max(12, r.left + r.width / 2 - b / 2));
      var y = fest ? (innerHeight - h) / 2 : Math.min(innerHeight - h - 12, Math.max(12, r.top + r.width * V / 2 - h / 2));
      lupe = document.createElement('div'); lupe.className = 'lupe';
      lupe.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + b + 'px;height:' + h + 'px;--klein:' + (r.width / b).toFixed(2);
      var g = new Image(); g.alt = ''; g.src = img.src;                 // sofort das kleine Bild,
      var s = new Image(); s.onload = function () { g.src = s.src; }; s.src = gross(img); // dann das scharfe
      lupe.appendChild(g);
      if (fest) {
        grund = document.createElement('div'); grund.className = 'lupe-grund';
        grund.addEventListener('click', zu);
        document.body.appendChild(grund);
      }
      document.body.appendChild(lupe);
      offen = img;
      lupe.offsetWidth; lupe.classList.add('auf');
    }
    function wandern(e, img) {
      var r = img.getBoundingClientRect(), t = Math.min(1, Math.max(0, ((e.clientY - r.top) / r.height - 0.15) / 0.7));
      var mehr = lupe.offsetWidth * V - lupe.offsetHeight;
      lupe.firstChild.style.transform = 'translateY(' + (-Math.max(0, mehr) * t).toFixed(1) + 'px)';
    }
    fotos.forEach(function (img) {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', img.alt + ' – groß ansehen');
      img.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || grund) return;
        if (offen === img) return wandern(e, img);
        if (!warten) warten = setTimeout(function () { warten = 0; auf(img); wandern(e, img); }, 90);
      });
      img.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !grund) zu(); });
      img.addEventListener('click', function () { if (!lupe) auf(img, true); });
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (grund) zu(); else auf(img, true); }
      });
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') zu(); });
    addEventListener('scroll', zu, { passive: true });
    leiste.addEventListener('scroll', zu, { passive: true });
  })();

  /* ===== Excel-Beispiel: Zeilen füllen sich, die Summe zählt mit ===== */
  var tab = document.querySelector('.tabelle');
  if (tab && !ruhig && 'IntersectionObserver' in window && tab.getBoundingClientRect().top > innerHeight) (function () {
    var zeilen = [].slice.call(tab.querySelectorAll('.fahrt')), summe = tab.querySelector('.summe'), fertig = summe.textContent;
    function zahl(z) { return parseFloat(z.lastElementChild.textContent.replace(',', '.')); }
    function zeige(v) { summe.textContent = v.toFixed(2).replace('.', ',') + '\u00a0€'; }
    summe.style.minWidth = summe.offsetWidth + 'px';
    tab.classList.add('leer'); zeige(0);
    new IntersectionObserver(function (l, io) {
      if (!l[0].isIntersecting) return;
      io.disconnect();
      tab.classList.add('fuellt');
      var i = 0, bisher = 0;
      setTimeout(function naechste() {
        if (i) zeilen[i - 1].classList.remove('neu');
        if (i === zeilen.length) { summe.textContent = fertig; tab.classList.remove('leer'); return; }
        zeilen[i].classList.add('da', 'neu');
        bisher += zahl(zeilen[i++]); zeige(bisher);
        setTimeout(naechste, 130);
      }, 350);
    }, { threshold: 0.35 }).observe(tab);
  })();

  /* ===== 3. Die Straße: läuft vom App-Bild bis zum Euro-Ziel mit ===== */
  var NS = 'http://www.w3.org/2000/svg';
  function neu(name, attr, eltern) {
    var e = document.createElementNS(NS, name);
    for (var a in attr) e.setAttribute(a, attr[a]);
    if (eltern) eltern.appendChild(e);
    return e;
  }
  var svg = neu('svg', { 'class': 'strasse', 'aria-hidden': 'true' });
  var auto = document.createElement('div'); auto.className = 'auto';
  // Auto von oben, Front zeigt nach rechts
  auto.innerHTML = '<svg class="licht" viewBox="0 0 150 96" aria-hidden="true"><defs>' +
    '<radialGradient id="kegel" gradientUnits="userSpaceOnUse" cx="0" cy="48" r="148"><stop offset="0" stop-color="var(--licht)" stop-opacity=".95"/><stop offset=".3" stop-color="var(--licht)" stop-opacity=".5"/><stop offset=".7" stop-color="var(--licht)" stop-opacity=".14"/><stop offset="1" stop-color="var(--licht)" stop-opacity="0"/></radialGradient>' +
    '<filter id="weich" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>' +
    '<g fill="url(#kegel)" filter="url(#weich)"><path d="M2 41L148 6Q153 32 146 60L2 45z"/><path d="M2 51L146 36Q153 64 148 90L2 55z"/></g></svg>' +
    '<svg class="wagen" viewBox="0 0 44 24" aria-hidden="true">' +
    '<g fill="#10182c"><rect x="8" y="1" width="8" height="22" rx="2"/><rect x="28" y="1" width="8" height="22" rx="2"/></g>' +
    '<rect x="2" y="2.500" width="40" height="19" rx="7.500" fill="#2e6bff" stroke="#fff" stroke-width="1.600"/>' +
    '<path d="M27 5.500c4 1 5.500 3.500 5.500 6.500s-1.500 5.500-5.500 6.500c1-4 1-9 0-13z" fill="#0f1f4d"/>' +
    '<path d="M12.500 6.200c-2.500 1-3.500 3-3.500 5.800s1 4.800 3.500 5.800c-.8-3.600-.8-8 0-11.600z" fill="#0f1f4d"/>' +
    '<rect x="14" y="5.800" width="11.500" height="12.400" rx="2.500" fill="#5b8cff"/>' +
    '<g fill="#ffe9a8"><rect x="38" y="5" width="3" height="4" rx="1.300"/><rect x="38" y="15" width="3" height="4" rx="1.300"/></g>' +
    '<g fill="#ff4d3d"><rect x="3" y="5.500" width="2" height="3.600" rx="1"/><rect x="3" y="14.900" width="2" height="3.600" rx="1"/></g></svg>';
  var ziel = document.createElement('div'); ziel.className = 'ziel';
  ziel.innerHTML = '<svg viewBox="0 0 42 54" aria-hidden="true"><path fill="#ff8a1f" d="M21 54C15 43 0 34 0 20a21 20 0 0 1 42 0c0 14-15 23-21 34z"/><circle cx="21" cy="20" r="13.5" fill="#fff"/><path d="M26.500 14.500a7 7 0 1 0 0 11M12.500 18.300h10M12.500 21.700h10" fill="none" stroke="#1c4fd9" stroke-width="2.600"/></svg>';
  var spur = document.createElement('div'); spur.className = 'spur';
  spur.append(svg, ziel);
  spur.append(auto);
  main.append(spur);

  var pts = [], striche = [], laenge = 0, start = 0, halt = 0, stand = 0, an = 0, winkel = null, zurueck = false;
  var wechsel = [], tafel = [];                // Seitenwechsel; Tafel: Scrollstand → Strecke

  function bauen() {
    var W = main.clientWidth, rand = (W - Math.min(1080, W - 32)) / 2;
    var platz = rand >= 58;                    // passt die Straße neben den Inhalt?
    main.classList.toggle('schmal', !platz);   // sonst: Inhalt einrücken, Spur nur links
    var m = main.getBoundingClientRect(), H = main.offsetHeight;
    function ort(e) { var r = e.getBoundingClientRect(); return { o: r.top - m.top, u: r.bottom - m.top }; }
    var h = ort(held), funk = ort(document.getElementById('funktionen'));
    var preis = ort(document.getElementById('preis')), dunkel = ort(document.getElementById('datenschutz'));
    var hilfe = ort(document.getElementById('hilfe')), bild = held.querySelector('.bild');
    var bx = bild.getBoundingClientRect(), px = (bx.left + bx.right) / 2 - m.left, py = bx.top - m.top + 120;
    var L = platz ? Math.max(rand / 2, rand - 90) : 22, R = W - L;
    var schwung = platz ? Math.min(20, (rand - 40) / 3, L - 18) : 5;

    // Weg zusammensetzen
    var d = '', x = px, y = py; wechsel = [];   // die Straße beginnt verdeckt hinter dem App-Bild
    pts = [[x, y, 0]]; d = 'M' + x + ' ' + y;
    function kurve(a, b, c, e, X, Y) {
      d += 'C' + [a, b, c, e, X, Y].map(function (v) { return v.toFixed(1); }).join(' ');
      var n = Math.max(6, Math.ceil(Math.hypot(X - x, Y - y) / 7));
      for (var i = 1; i <= n; i++) {
        var t = i / n, s = 1 - t, l = pts[pts.length - 1];
        var qx = s * s * s * x + 3 * s * s * t * a + 3 * s * t * t * c + t * t * t * X;
        var qy = s * s * s * y + 3 * s * s * t * b + 3 * s * t * t * e + t * t * t * Y;
        pts.push([qx, qy, l[2] + Math.hypot(qx - l[0], qy - l[1])]);
      }
      x = X; y = Y;
    }
    function gerade(X, Y) { kurve(x + (X - x) / 3, y + (Y - y) / 3, x + (X - x) * 2 / 3, y + (Y - y) * 2 / 3, X, Y); }
    function runter(Y) {                       // am Rand entlang, leicht geschlängelt
      var n = Math.max(1, Math.round((Y - y) / (platz ? 420 : 260))), s = (Y - y) / n, X = x;
      for (var i = 0; i < n; i++) {
        var w = (i % 2 ? -1 : 1) * schwung * 1.33;
        kurve(i ? X + w : X, y + s / 3, i < n - 1 ? X + w : X, y + s * 2 / 3, X, y + s);
      }
    }
    function q0(h) { return Math.max(48, h * 0.7); }
    function quer(X, Y) {                      // von einer Seite zur anderen
      var l1 = pts[pts.length - 1][2], y1 = y;
      var r = X > x ? 1 : -1, b = Math.min(q0(Y - y), Math.abs(X - x) / 2), my = (y + Y) / 2, q = (Y - y) / 2;
      kurve(x, y + q * 0.6, x + r * b * 0.35, my, x + r * b, my);
      gerade(X - r * b, my);
      kurve(X - r * b * 0.35, my, X, Y - q * 0.6, X, Y);
      wechsel.push({ l1: l1, l2: pts[pts.length - 1][2], y: (y1 + Y) / 2 });
    }
    gerade(px, h.u - 4);
    if (platz) {
      quer(R, h.u + 58);
      runter(preis.o - 46);
      quer(L, preis.o + 46);
      runter(dunkel.o - 72);
      quer(R, dunkel.o);
      runter(hilfe.o);
      quer(L, hilfe.o + 68);
    } else quer(L, h.u + 62);
    runter(hilfe.u - 72);
    quer(W / 2, hilfe.u - 17);
    laenge = pts[pts.length - 1][2];
    start = pts[suche(h.u + 5, 1)][2];         // am Anfang schaut das Auto unter dem App-Bild hervor
    halt = laenge - (platz ? 64 : 58);         // Parkplatz kurz vor dem Euro-Ziel

    wechsel[0].l1 = start; wechsel[wechsel.length - 1].l2 = halt;
    planen();

    // Zeichnen
    svg.replaceChildren();
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    var defs = neu('defs', {}, svg);
    [['belag', 'var(--strasse)', 'rgba(255,255,255,0.16)'], ['kante', 'var(--strasse-rand)', 'transparent']].forEach(function (v) {
      var g = neu('linearGradient', { id: v[0], gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: 0, y2: H }, defs);
      [[0, 2], [h.u, 2], [h.u, 1], [dunkel.o, 1], [dunkel.o, 2], [dunkel.u, 2], [dunkel.u, 1], [H, 1]].forEach(function (s) {
        neu('stop', { offset: s[0] / H, style: 'stop-color:' + v[s[1]] }, g);
      });
    });
    neu('path', { d: d, stroke: 'url(#kante)', 'stroke-width': platz ? 30 : 22 }, svg);
    neu('path', { d: d, stroke: 'url(#belag)', 'stroke-width': platz ? 27 : 20 }, svg);
    striche = []; an = 0;
    for (var s = 12; s < laenge - 20; s += 34) {
      var a = bei(s), b = bei(s + 8), c = bei(s + 16);
      var blau = a[1] < h.u || (a[1] > dunkel.o && a[1] < dunkel.u);
      striche.push([s + 8, neu('path', {
        'class': 'strich' + (blau ? ' blau' : ''),
        d: 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + 'L' + c[0].toFixed(1) + ' ' + c[1].toFixed(1)
      }, svg)]);
    }
    var e = pts[pts.length - 1];
    ziel.style.translate = e[0] + 'px ' + e[1] + 'px'; // nicht „transform“: das würde mitverkleinert und verrutschen
    stand = ruhig ? halt : Math.max(start, Math.min(stand, halt));
    zeigen(1);
  }

  // Punkt des Weges suchen, nach Strecke (i = 2) oder Höhe (i = 1)
  function suche(wert, i) {
    var a = 0, b = pts.length - 1;
    while (b - a > 1) { var m = (a + b) >> 1; if (pts[m][i] <= wert) a = m; else b = m; }
    return a;
  }
  function bei(s) {
    var i = suche(s, 2), p = pts[i], q = pts[i + 1], t = Math.min(1, Math.max(0, (s - p[2]) / (q[2] - p[2] || 1)));
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  }
  // Auto auf die Straße setzen und in Fahrtrichtung drehen; anteil = wie stark es jetzt einlenkt (0–1)
  function zeigen(anteil) {
    var p = bei(stand), v = bei(Math.max(0, stand - 9)), n = bei(Math.min(laenge, stand + 9));
    var w = Math.atan2(n[1] - v[1], n[0] - v[0]) * 180 / Math.PI + (zurueck ? 180 : 0);
    if (winkel === null) winkel = w;
    var rest = ((w - winkel) % 360 + 540) % 360 - 180;   // kürzester Weg
    winkel += rest * anteil;
    auto.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px) rotate(' + winkel.toFixed(1) + 'deg)';
    var da = stand > halt - 4, bis = da ? laenge : stand;
    while (an < striche.length && striche[an][0] <= bis) striche[an++][1].classList.add('an');
    while (an > 0 && striche[an - 1][0] > bis) striche[--an][1].classList.remove('an');
    ziel.classList.toggle('da', da);
    return Math.abs(rest * (1 - anteil));
  }
  // Fahrplan: Ein Seitenwechsel bekommt viel Scrollweg, damit das Auto nicht hinüberschießt
  function planen() {
    var vh = innerHeight, max = document.documentElement.scrollHeight - vh, n = wechsel.length - 1;
    tafel = [];
    function halten(scroll, strecke) {
      var v = tafel[tafel.length - 1];
      tafel.push([v ? Math.max(scroll, v[0] + 1) : scroll, strecke]);
    }
    wechsel.forEach(function (w, i) {
      var davor = i ? w.y - wechsel[i - 1].y : 1e6, danach = i < n ? wechsel[i + 1].y - w.y : 1e6;
      var c = w.y + main.offsetTop;
      if (i === 0) {
        var a = Math.max(0, c - vh * 0.8);
        halten(a, w.l1); halten(a + Math.min(vh * 0.42, danach * 0.4), w.l2);
      } else if (i === n) {
        halten(max - 90, w.l1); halten(max - 4, w.l2);
      } else {
        var h = Math.min(vh * 0.24, davor * 0.32, danach * 0.32);
        halten(c - vh * 0.55 - h, w.l1); halten(c - vh * 0.55 + h, w.l2);
      }
    });
  }
  function soll() {
    var y = scrollY, i = 1;
    if (y <= tafel[0][0]) return start;
    while (i < tafel.length && tafel[i][0] < y) i++;
    if (i === tafel.length) return halt;
    var a = tafel[i - 1], b = tafel[i];
    return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
  }
  // Tempolimit auf den Querstrecken, solange sie zu sehen sind
  function bremsen(weg, dt) {
    for (var i = 0; i < wechsel.length; i++) {
      var w = wechsel[i], oben = w.y + main.offsetTop - scrollY;
      if (oben < 0 || oben > innerHeight + 40) continue;
      var limit = Math.max(200, (w.l2 - w.l1) / 2.8) * dt / 1000, neu = stand + weg;
      if (weg > 0 && stand < w.l2 && neu > w.l1) return Math.min(weg, Math.max(0, w.l1 - stand) + limit);
      if (weg < 0 && stand > w.l1 && neu < w.l2) return Math.max(weg, Math.min(0, w.l2 - stand) - limit);
    }
    return weg;
  }
  var laeuft = false, zuletzt = 0;
  function fahren(t) {
    var z = soll(), dt = Math.min(50, t - zuletzt || 16); zuletzt = t;
    if (Math.abs(z - stand) > 12) zurueck = z < stand;   // beim Hochscrollen wenden
    else if (z >= halt || z <= start) zurueck = false;    // an Start und Ziel nach vorn schauen
    stand += bremsen((z - stand) * (1 - Math.exp(-dt / 170)), dt);
    if (Math.abs(z - stand) < 0.5) stand = z;
    var schief = zeigen(1 - Math.exp(-dt / 70));
    if (stand === z && schief < 0.5) laeuft = false;
    if (laeuft) requestAnimationFrame(fahren);
  }
  function los() { if (!ruhig && !laeuft) { laeuft = true; zuletzt = 0; requestAnimationFrame(fahren); } }

  bauen(); los();
  addEventListener('scroll', los, { passive: true });
  addEventListener('resize', function () { planen(); los(); });
  var geplant = false;
  if ('ResizeObserver' in window) new ResizeObserver(function () {
    if (geplant) return; geplant = true;
    requestAnimationFrame(function () { geplant = false; bauen(); los(); });
  }).observe(main);
})();
