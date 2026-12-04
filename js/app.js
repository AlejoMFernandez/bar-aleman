(function () {
  'use strict';
  var html = document.documentElement;
  var movil = matchMedia('(max-width: 899px)');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var plata = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
  window.BA = window.BA || {};

  /* ---------- toast ---------- */
  var toastT;
  function toast(txt) {
    var t = $('.toast'); if (!t) return;
    t.textContent = txt; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600);
  }
  BA.toast = toast;

  /* ---------- kit (lo deja listo js/kit-init.js) ---------- */
  function conKit(fn) {
    if (window.__kit) return fn(window.__kit);
    document.addEventListener('ba:kit', function () { fn(window.__kit); }, { once: true });
  }

  /* ---------- intro: el logo se sirve y la bandeja se retira ---------- */
  function abrir() {
    var intro = $('.intro');
    if (!html.classList.contains('con-intro') || !intro) { html.classList.add('listo', 'libre'); return; }
    requestAnimationFrame(function () { intro.classList.add('va'); });
    var t0 = performance.now();
    var minimo = movil.matches ? 1050 : 1450, maximo = movil.matches ? 1700 : 2500;
    var img = $('.diario__foto img');
    var esperas = [document.fonts ? document.fonts.ready : Promise.resolve()];
    if (img && !img.complete) esperas.push(new Promise(function (r) { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }));
    var hecho = false;
    function salir() {
      if (hecho) return; hecho = true;
      setTimeout(function () {
        intro.classList.add('sale');
        setTimeout(function () { html.classList.add('listo'); }, 160);
        setTimeout(function () { html.classList.add('libre'); intro.remove(); }, movil.matches ? 650 : 850);
      }, Math.max(0, minimo - (performance.now() - t0)));
    }
    Promise.all(esperas).then(salir);
    setTimeout(salir, maximo);
  }

  /* ---------- hora de Buenos Aires, fecha y estado ---------- */
  function ahoraBA() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' })); }
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function estadoTexto(a) {
    var lunes = a.getDay() === 1, h = a.getHours();
    if (lunes) return { ab: false, t: 'Hoy cerrado · abrimos el martes a las 12 hs' };
    if (h >= 12) return { ab: true, t: 'Abierto ahora · hasta las 00:00 hs' };
    return { ab: false, t: 'Hoy abrimos a las 12:00 hs' };
  }
  function fechaYEstado() {
    var a = ahoraBA();
    var f = $('.js-fecha'); if (f) f.textContent = cap(DIAS[a.getDay()]) + ' ' + a.getDate() + ' de ' + MESES[a.getMonth()] + ' de ' + a.getFullYear();
    var y = $('.js-anio'); if (y) y.textContent = 'Año ' + (a.getFullYear() - 1908);
    var y2 = $('.js-anios'); if (y2) y2.textContent = a.getFullYear() - 1908;
    var hoyRito = a.getDay() === 1 ? null : (a.getDate() === 25 && a.getMonth() === 4) || (a.getDate() === 9 && a.getMonth() === 6) ? 'Hoy hay locro y empanadas' : a.getDay() === 4 && a.getMonth() >= 3 && a.getMonth() <= 8 ? 'Hoy es jueves: hay puchero' : a.getDate() === 29 ? 'Hoy es 29: hay ñoquis' : a.getDate() === 3 && a.getMonth() === 4 ? 'Hoy es el día de la milanesa' : (a.getDate() === 25 && a.getMonth() === 4) || (a.getDate() === 9 && a.getMonth() === 6) ? 'Hoy hay locro y empanadas' : null;
    var ul = $('.diario__hoy');
    if (hoyRito && ul) { var li = ul.children[1]; li.innerHTML = '<b>Noticia del día</b>'; li.appendChild(document.createTextNode(hoyRito)); li.classList.add('noticia'); }
    var es = estadoTexto(a);
    var e = $('.js-estado'); if (e) { e.classList.toggle('cerrado', !es.ab); e.lastChild.textContent = ' ' + es.t; }
    var e2 = $('.js-estado2'); if (e2) { e2.classList.toggle('cerrado', !es.ab); $('span', e2).textContent = es.t; }
  }

  /* ---------- barra: se tiñe según la sección de abajo ---------- */
  function barra() {
    var b = $('.barra'); if (!b) return;
    var secs = $$('[data-tono]').filter(function (s) { return s !== b; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) b.classList.toggle('oscura', en.target.dataset.tono === 'oscuro'); });
    }, { rootMargin: '-36px 0px -92% 0px' });
    secs.forEach(function (s) { io.observe(s); });
    var tick = false;
    addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () { b.classList.toggle('con-fondo', scrollY > 40); tick = false; });
    }, { passive: true });
  }

  /* ---------- menú a pantalla completa ---------- */
  function menu() {
    var m = $('#menu'), btn = $('.barra__menu'); if (!m || !btn) return;
    $$('a', m).forEach(function (a, i) { a.style.setProperty('--i', i); });
    var y = 0;
    function abrirM() {
      y = scrollY; m.hidden = false; btn.setAttribute('aria-expanded', 'true');
      document.body.style.position = 'fixed'; document.body.style.top = -y + 'px'; document.body.style.width = '100%';
      requestAnimationFrame(function () { m.classList.add('abierto'); });
      $('.menu__x', m).focus();
    }
    function cerrar(irA) {
      m.classList.remove('abierto'); m.hidden = true; btn.setAttribute('aria-expanded', 'false');
      document.body.style.position = ''; document.body.style.top = ''; document.body.style.width = '';
      if (irA) { var t = document.querySelector(irA); html.style.scrollBehavior = 'auto'; scrollTo(0, y); html.style.scrollBehavior = ''; if (t) t.scrollIntoView({ behavior: 'smooth' }); }
      else { html.style.scrollBehavior = 'auto'; scrollTo(0, y); html.style.scrollBehavior = ''; btn.focus(); }
    }
    btn.addEventListener('click', abrirM);
    $('.menu__x', m).addEventListener('click', function () { cerrar(); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); cerrar(a.getAttribute('href')); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) cerrar(); });
  }

  /* ---------- el milanesómetro ---------- */
  var ESC = { 1: 0.5, 2: 0.68, 3: 0.84, 4: 1 };
  var FRASE = {
    1: 'Para vos solo… ¿seguro?',
    2: 'Para dos, con mucha hambre.',
    3: 'Para tres, y alguno se lleva táper.',
    4: 'La gigante. La que se comparte entre cuatro.'
  };
  var GUSTO = {
    napo: { id: 'mila-napo', nombre: 'Napolitana', det: 'Salsa, jamón, queso y papas', precios: { p1: 19900, p2: 34900, p3: 46900, p4: 58900 } },
    fuga: { id: 'mila-fuga', nombre: 'Fugazzeta', det: 'Queso, cebolla y papas', precios: { p1: 21900, p2: 36900, p3: 48900, p4: 60900 } }
  };
  BA.preciosMila = function (prods) {
    Object.keys(GUSTO).forEach(function (g) {
      var p = prods.find(function (x) { return x.id === GUSTO[g].id; });
      if (p && p.variantes) p.variantes.forEach(function (v) { if (v.precio != null) GUSTO[g].precios[v.id] = v.precio; });
      GUSTO[g].off = !p || p.disponible === false || p.stock === 0;
    });
    if (BA.pintarMila) BA.pintarMila();
  };

  function milanesometro() {
    var m = $('.mila'); if (!m) return;
    var esc = $('.mila__escena', m), plato = $('.mila__plato', m), giro = $('.mila__giro', m), tag = $('.tag', m);
    var n = 4, giroDir = 1;

    function medir() {
      var w = esc.clientWidth, h = esc.clientHeight, pw, cx, cy;
      if (!w || !h) return;
      if (movil.matches) {
        var area = h - tag.offsetHeight - 14;            // lo que queda arriba de la etiqueta
        pw = Math.min(w * 0.84, (area - 60) / 0.84, 560); // cubiertos arriba (0,48·pw) + plato y molde abajo (0,36·pw + 44)
        cx = w / 2; cy = 0.48 * pw + 16 + Math.max(0, (area - (0.84 * pw + 60)) / 2);
      } else {
        // la etiqueta va siempre al costado de la milanesa grande: nunca pisa el plato ni el tirador
        pw = Math.min(h * 0.9, (w - 352 - 72) / 1.22, 980);
        var total = pw * 0.72 + pw * 0.5 + 72 + 352;
        cx = Math.max(pw * 0.72, (w - total) / 2 + pw * 0.72); cy = h * 0.5;
        esc.style.setProperty('--tagx', (cx + pw * 0.5 + 72) + 'px');
      }
      esc.style.setProperty('--pw', pw + 'px');
      esc.style.setProperty('--ph', pw * 0.69 + 'px');
      esc.style.setProperty('--cx', cx + 'px');
      esc.style.setProperty('--cy', cy + 'px');
    }
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(esc);
    medir();

    function pintar() {
      var g = GUSTO[m.dataset.g];
      m.dataset.n = n;
      plato.setAttribute('aria-valuenow', n);
      plato.setAttribute('aria-valuetext', 'Para ' + n);
      $$('.tag__para button', m).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.n === n)); });
      $('.js-frase', m).textContent = FRASE[n];
      $('.js-gnombre', m).textContent = g.det;
      $('.js-precio', m).textContent = plata.format(g.precios['p' + n]);
      $('.js-reservar', m).textContent = 'Mesa para ' + n;
      var sb = $('.js-sumar', m);
      m.classList.toggle('agotada', !!g.off);
      sb.disabled = !!g.off;
      sb.textContent = g.off ? 'Hoy no hay' : 'Sumar al pedido';
      $$('.tag__gusto button', m).forEach(function (b) { b.classList.toggle('no-hay', !!GUSTO[b.dataset.g].off); });
    }
    BA.pintarMila = pintar;
    function poner(nuevo, suave) {
      nuevo = Math.max(1, Math.min(4, nuevo));
      var cambio = nuevo !== n; n = nuevo;
      esc.style.setProperty('--s', ESC[n]);
      pintar();
      if (cambio && suave !== false) servir();
    }
    function servir() {
      giroDir = -giroDir;
      giro.style.transition = 'none';
      giro.style.transform = 'rotate(' + (giroDir * 7) + 'deg)';
      giro.getBoundingClientRect();
      giro.style.transition = ''; giro.style.transform = '';
    }
    function gusto(g) {
      m.dataset.g = g;
      $$('.tag__gusto button', m).forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.g === g)); });
      pintar(); servir();
    }
    $$('.tag__para button', m).forEach(function (b) { b.addEventListener('click', function () { m.classList.add('tocada'); poner(+b.dataset.n); }); });
    $$('.tag__gusto button', m).forEach(function (b) { b.addEventListener('click', function () { m.classList.add('tocada'); gusto(b.dataset.g); }); });
    $('.js-sumar', m).addEventListener('click', function (e) {
      var g = GUSTO[m.dataset.g], btn = e.currentTarget;
      if (g.off) return;
      conKit(function (kit) { kit.carrito.agregar(g.id, 1, { variante: 'p' + n, origen: btn }); });
      toast('Sumaste una ' + g.nombre.toLowerCase() + ' para ' + n + ' a tu pedido');
    });
    $('.js-reservar', m).addEventListener('click', function () {
      conKit(function (kit) { kit.reservas.abrir({ personas: n }); });
    });

    var arr = null;
    plato.addEventListener('pointerdown', function (e) {
      var r = plato.getBoundingClientRect();
      arr = { x0: e.clientX, y0: e.clientY, dir: e.clientX >= r.left + r.width / 2 ? 1 : -1, s0: ESC[n],
              pw: parseFloat(esc.style.getPropertyValue('--pw')), id: e.pointerId, activo: e.pointerType === 'mouse' };
      if (arr.activo) { plato.setPointerCapture(e.pointerId); m.classList.add('arrastra', 'tocada'); e.preventDefault(); }
    });
    plato.addEventListener('pointermove', function (e) {
      if (!arr) return;
      var dx = e.clientX - arr.x0, dy = e.clientY - arr.y0;
      if (!arr.activo) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { arr = null; return; }   // está scrolleando
        if (Math.abs(dx) < 10) return;
        arr.activo = true; arr.x0 = e.clientX;
        try { plato.setPointerCapture(e.pointerId); } catch (er) {}
        m.classList.add('arrastra', 'tocada'); dx = 0;
      }
      var s = Math.max(0.45, Math.min(1.06, arr.s0 + arr.dir * dx / (arr.pw / 2)));
      esc.style.setProperty('--s', s);
      var cerca = 1, d = 9;
      for (var k = 1; k <= 4; k++) { var dd = Math.abs(ESC[k] - s); if (dd < d) { d = dd; cerca = k; } }
      if (cerca !== n) { n = cerca; pintar(); }
    });
    function soltar() {
      if (!arr) return;
      var fue = arr.activo; arr = null;
      if (fue) { m.classList.remove('arrastra'); poner(n, false); servir(); }
    }
    plato.addEventListener('pointerup', soltar);
    plato.addEventListener('pointercancel', function () { if (arr && !arr.activo) { arr = null; return; } soltar(); });
    plato.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { m.classList.add('tocada'); poner(n + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { m.classList.add('tocada'); poner(n - 1); e.preventDefault(); }
    });
    poner(4, false);
  }

  /* ---------- los días del Alemán ---------- */
  var RITOS = [
    { id: 'puchero', cuando: 'Los jueves de frío', que: 'Puchero', foto: 'img/r-puchero.webp', alt: 'Cazuela de puchero con choclo',
      prox: function (d) { var x = new Date(d); for (var i = 0; i < 400; i++) { var m = x.getMonth(); if (x.getDay() === 4 && m >= 3 && m <= 8) return x; x.setDate(x.getDate() + 1); } } },
    { id: 'noquis', cuando: 'Cada 29', que: 'Ñoquis caseros', foto: 'img/r-noquis.webp', alt: 'Ñoquis con salsa en cazuela',
      prox: function (d) { var x = new Date(d); for (var i = 0; i < 400; i++) { if (x.getDate() === 29 && x.getDay() !== 1) return x; x.setDate(x.getDate() + 1); } } },
    { id: 'mila', cuando: '3 de mayo', que: 'Día de la milanesa', foto: 'img/r-mila.webp', alt: 'Milanesa gigante con jamón, salsa blanca y papas fritas',
      prox: function (d) { for (var y = d.getFullYear(); y < d.getFullYear() + 8; y++) { var x = new Date(y, 4, 3); if (x >= d && x.getDay() !== 1) return x; } } },
    { id: 'locro', cuando: '25 de mayo y 9 de julio', que: 'Locro y empanadas', foto: 'img/r-locro.webp', alt: 'Locro casero servido con cucharón',
      prox: function (d) { for (var y = d.getFullYear(); y < d.getFullYear() + 8; y++) { var c = [new Date(y, 4, 25), new Date(y, 6, 9)].find(function (x) { return x >= d && x.getDay() !== 1; }); if (c) return c; } } }
  ];
  function dias() {
    var fila = $('.js-dias'); if (!fila) return;
    var a = ahoraBA(); var hoy = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    var lista = RITOS.map(function (r) { var f = r.prox(hoy); return { r: r, f: f, dif: Math.round((f - hoy) / 864e5) }; });
    var PRIO = { locro: 0, mila: 1, noquis: 2, puchero: 3 };
    var prox = lista.slice().sort(function (x, y) { return x.dif - y.dif || PRIO[x.r.id] - PRIO[y.r.id]; })[0];
    function falta(it) {
      if (it.dif === 0) return 'Es hoy';
      if (it.dif === 1) return 'Es mañana';
      if (it.r.id === 'puchero') return it.dif > 7 ? 'Vuelve con el frío, en ' + MESES[it.f.getMonth()] : 'Este jueves ' + it.f.getDate();
      if (it.r.id === 'noquis') return 'En ' + it.dif + ' días · el ' + it.f.getDate() + ' de ' + MESES[it.f.getMonth()];
      if (it.dif > 300) return ((function (pv) { return pv >= hoy && pv.getDay() === 1; })(new Date(it.f.getFullYear() - 1, it.f.getMonth(), it.f.getDate())) ? 'En ' + (it.f.getFullYear() - 1) + ' cae lunes · vuelve el ' : 'El ') + it.f.getDate() + ' de ' + MESES[it.f.getMonth()] + ' de ' + it.f.getFullYear();
      return 'En ' + it.dif + ' días · ' + it.f.getDate() + ' de ' + MESES[it.f.getMonth()];
    }
    var orden = movil.matches ? [prox].concat(lista.filter(function (x) { return x !== prox; })) : lista;
    fila.innerHTML = orden.map(function (it) {
      var p = it === prox;
      return '<article class="placa' + (p ? ' es-prox' : '') + '" role="listitem">' +
        '<div class="placa__foto"><img src="' + it.r.foto + '" width="640" height="800" loading="lazy" decoding="async" alt="' + it.r.alt + '"></div>' +
        '<div class="placa__txt"><span class="placa__sello">' + (it.dif === 0 ? 'Hoy' : 'Lo próximo') + '</span><p class="placa__cuando">' + it.r.cuando + '</p><p class="placa__que">' + it.r.que + '</p>' +
        '<p class="placa__falta">' + falta(it) + '</p></div></article>';
    }).join('');
    var px = $('.js-prox');
    if (px) px.textContent = (prox.dif === 0 ? 'Hoy: ' : 'Lo próximo: ') + prox.r.que.toLowerCase() + (prox.dif === 0 ? '.' : ', ' + falta(prox).charAt(0).toLowerCase() + falta(prox).slice(1) + '.');
  }

  /* ---------- entradas "servido" ---------- */
  function entradas() {
    if (!('IntersectionObserver' in window)) { html.classList.add('sin-js'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); } });
    }, { threshold: 0.18 });
    $$('.sv').forEach(function (el) { io.observe(el); });
  }

  /* la píldora del panel no tapa el hero ni el WOW en el celu */
  function pildora() {
    var vis = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { vis[en.target.id] = en.intersectionRatio > 0.12; });
      html.classList.toggle('pill-off', !!(vis.inicio || vis.milanesometro || vis.carta || vis.dias));
      html.classList.toggle('fab-off', !!vis.milanesometro);
    }, { threshold: [0, 0.12, 0.5] });
    ['inicio', 'milanesometro', 'carta', 'dias'].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
  try { pildora(); } catch (e) { console.error(e); }
  try { fechaYEstado(); } catch (e) { console.error(e); }
  try { barra(); } catch (e) { console.error(e); }
  try { menu(); } catch (e) { console.error(e); }
  try { milanesometro(); } catch (e) { console.error(e); }
  try { dias(); } catch (e) { console.error(e); }
  try { entradas(); } catch (e) { console.error(e); }
  abrir();
})();
