import { initKit } from '../kit/kit.js?v=1';

const plata = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

const ESTRELLAS = {
  milanesas: { foto: 'img/e-milanesas.webp', w: 720, h: 900, alt: 'La fugazzeta gigante con el queso estirándose' },
  pastas: { foto: 'img/e-pastas.webp', w: 720, h: 900, alt: 'Fucciles caseros al roquefort' },
  alemanes: { foto: 'img/e-olla.webp', w: 720, h: 900, alt: 'Goulash de lomo con ñoquis' },
  postres: { foto: 'img/e-postres.webp', w: 720, h: 900, alt: 'Banana split gigante' },
  bebidas: { foto: 'img/e-bebidas.webp', w: 720, h: 900, alt: 'Brindis con vino tinto en la mesa' },
};

// el puchero sale solo los jueves de abril a septiembre y no entra al carrito online (se pide por teléfono)
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function pucheroFuera() {
  const a = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
  const temporada = (d) => d.getMonth() >= 3 && d.getMonth() <= 8;
  if (a.getDay() === 4 && temporada(a)) return 'Hoy hay · pedilo al 4501-0814';
  const x = new Date(a); for (let i = 0; i < 400; i++) { x.setDate(x.getDate() + 1); if (x.getDay() === 4 && temporada(x)) break; }
  const dif = Math.round((x - a) / 864e5);
  return dif <= 7 ? `Hoy no hay · vuelve el jueves ${x.getDate()}` : `Hoy no hay · vuelve con el frío, en ${MESES[x.getMonth()]}`;
}

function template(p, ctx) {
  const foto = p.foto
    ? `<div class="it-foto"><img src="${esc(ctx.asset(p.foto))}" width="84" height="84" loading="lazy" decoding="async" alt=""></div>`
    : '';
  const vs = (p.variantes || []).filter((v) => v && v.precio != null);
  const fuera = p.id === 'puchero' ? pucheroFuera() : '';
  if (vs.length && fuera) {
    return `${foto}
      <div class="it-body"><h3 class="it-nom">${esc(p.nombre)}</h3>${p.descripcion ? `<p class="it-desc">${esc(p.descripcion)}</p>` : ''}</div>
      <div class="it-side"><span class="it-precio">${esc(plata.format(vs[0].precio))}</span></div>
      <div class="it-var">${fuera.startsWith('Hoy hay') ? `<a class="it-vuelve" href="tel:+541145010814">${esc(fuera)}</a>` : `<span class="it-vuelve">${esc(fuera)}</span>`}</div>`;
  }
  if (vs.length) {
    const def = vs[Math.min(1, vs.length - 1)];
    return `${foto}
      <div class="it-body"><h3 class="it-nom">${esc(p.nombre)}</h3>${p.descripcion ? `<p class="it-desc">${esc(p.descripcion)}</p>` : ''}</div>
      <div class="it-side"><span class="it-precio js-vprecio">${esc(plata.format(def.precio))}</span></div>
      <div class="it-var" data-id="${esc(p.id)}">
        <div class="it-var__opts" role="group" aria-label="Tamaño">${vs.map((v) => `<button type="button" data-v="${esc(v.id)}" data-precio="${v.precio}" aria-pressed="${v.id === def.id}">${esc(v.nombre.replace('Para ', ''))}</button>`).join('')}</div>
        <button type="button" class="it-add" aria-label="Sumar ${esc(p.nombre)}">${MAS}</button>
      </div>`;
  }
  const precio = ctx.money(p.precio) ?? 'Consultar';
  return `${foto}
    <div class="it-body"><h3 class="it-nom">${esc(p.nombre)}</h3>${p.descripcion ? `<p class="it-desc">${esc(p.descripcion)}</p>` : ''}</div>
    <div class="it-side"><span class="it-precio">${esc(precio)}</span>${ctx.carrito && ctx.pedible(p) ? `<div data-kit-qty="${esc(p.id)}"></div>` : ''}</div>`;
}

// tamaños: "1 2 3 4" (o Individual / ½ / Completo) + el "+" que suma ese tamaño
document.addEventListener('click', (e) => {
  const op = e.target.closest('.it-var__opts button');
  if (op) {
    const row = op.closest('.it-var');
    row.querySelectorAll('.it-var__opts button').forEach((b) => b.setAttribute('aria-pressed', String(b === op)));
    const pr = op.closest('.kit-item')?.querySelector('.js-vprecio');
    if (pr) pr.textContent = plata.format(Number(op.dataset.precio));
    return;
  }
  const add = e.target.closest('.it-add');
  if (add && window.__kit) {
    const row = add.closest('.it-var');
    const v = row.querySelector('.it-var__opts [aria-pressed="true"]');
    window.__kit.carrito.agregar(row.dataset.id, 1, { variante: v?.dataset.v, origen: add });
  }
});

// cada capítulo de la carta abre con su plato estrella
document.addEventListener('kit:carta', (e) => {
  const { el, productos } = e.detail;
  if (window.BA?.preciosMila) window.BA.preciosMila(productos);
  el.querySelectorAll('.kit-carta__panel').forEach((panel) => {
    const cat = panel.querySelector('.kit-item')?.dataset.cat;
    const s = ESTRELLAS[cat]; if (!s || panel.querySelector('.estrella')) return;
    const n = panel.querySelectorAll('.kit-item').length;
    const tab = el.querySelector(`.kit-tab[data-cat="${cat}"]`);
    const fig = document.createElement('figure');
    fig.className = 'estrella' + (s.recorte ? ' estrella--recorte' : '');
    fig.innerHTML = `<div class="estrella__foto"><img src="${s.foto}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async" alt="${esc(s.alt)}"></div>
      <figcaption><p class="estrella__t">${esc(tab ? tab.textContent : '')}</p><p class="estrella__n">${n} ${cat === 'bebidas' ? (n === 1 ? 'opción' : 'opciones') : (n === 1 ? 'plato' : 'platos')}${cat === 'milanesas' ? ' · de 1 a 4 personas' : ''}</p></figcaption>`;
    panel.prepend(fig);
  });
});

const kit = await initKit({
  config: 'cliente.json',
  carta: { template, itemClass: 'it' },
  carrito: { label: 'Para llevar' },
  imagenes: { lqip: 'img/lqip.json' },
  badge: true,
});
// un carrito guardado de antes no puede arrastrar el puchero
const sinPuchero = () => { try { kit.carrito.lineas.filter((l) => l.id === 'puchero').forEach((l) => kit.carrito.agregar('puchero', -l.cant, { variante: l.variante })); } catch (e) { /* sin carrito */ } };
sinPuchero(); document.addEventListener('kit:carta', sinPuchero); setTimeout(sinPuchero, 1500);
window.__kit = kit;
document.dispatchEvent(new CustomEvent('ba:kit'));
