// Biblioteca de los reels de IdEducando: lo que comparten todos (utilidades, dibujos propios, fondo, subtítulos
// palabra a palabra, sistema de escenas y piezas como la agenda, el móvil o el tablero). Cada reel escribe solo sus
// escenas en su index.html y termina con arranca(). Va después de datos.js, que define window.LINEA.
// Todo se calcula a partir del segundo t: cada fotograma sale siempre igual y se puede grabar a trozos.
// ---------------------------------------------------------------------------------------------
// Utilidades: todo se calcula a partir del segundo t, así cada fotograma sale siempre igual.
// ---------------------------------------------------------------------------------------------
const L = window.LINEA;
const D = L.duracion;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, a, d) => clamp((t - a) / d);
const salida = (x) => 1 - Math.pow(1 - x, 3);
const suave = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const rebote = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const aparece = (t, a, d = 0.42) => { const p = prog(t, a, d); return p <= 0 ? 0 : rebote(p); };
const mezcla = (a, b, x) => a + (b - a) * x;
function pon(el, { x = 0, y = 0, s = 1, r = 0, o = 1, sx = null, sy = null } = {}) {
  const esc = sx !== null || sy !== null ? `scale(${sx ?? s}, ${sy ?? s})` : `scale(${s})`;
  el.style.transform = `translate(${x}px, ${y}px) ${esc} rotate(${r}deg)`;
  el.style.opacity = o;
  el.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
}
function crea(tipo, clase, padre, html = '') {
  const el = document.createElement(tipo);
  if (clase) el.className = clase;
  if (html) el.innerHTML = html;
  padre.appendChild(el);
  return el;
}
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ%,]/g, '');
// Segundo en que se dice una palabra de una frase (la primera que contenga ese texto).
function T(n, texto, desde = 0) {
  const f = L.frases[n];
  const buscado = norm(texto);
  const ps = f.palabras.filter((p) => p.i >= desde);
  const p = ps.find((p) => norm(p.ve).includes(buscado));
  if (!p) throw new Error(`No encuentro «${texto}» en la frase ${n}`);
  return p.i;
}
const F = (n) => L.frases[n];
// Aparece con rebote y se queda: devuelve la escala y si ya se ve.
const sale = (t, a, d = 0.42) => { const s = aparece(t, a, d); return { s, o: s > 0 ? 1 : 0 }; };
const flota = (t, i) => Math.sin(t * 1.6 + i * 1.3) * 10;

// ---------------------------------------------------------------------------------------------
// Dibujos propios (sin ARASAAC): iconos sencillos con los colores de la marca.
// ---------------------------------------------------------------------------------------------
const C = { azul: '#2f6fd6', verde: '#1fa67a', coral: '#e8553e', morado: '#8c4fb8', amarillo: '#f6c12e', naranja: '#f5961f', marino: '#1e2b55' };
const ICONOS = {
  sol: `<svg viewBox="0 0 100 100"><g stroke="${C.naranja}" stroke-width="7" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="50" y1="9" x2="50" y2="20" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="21" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="4"/></svg>`,
  mochila: `<svg viewBox="0 0 100 100"><path d="M36 22a14 14 0 0 1 28 0" fill="none" stroke="${C.marino}" stroke-width="6"/><rect x="22" y="24" width="56" height="64" rx="16" fill="${C.coral}" stroke="${C.marino}" stroke-width="4"/><rect x="33" y="54" width="34" height="22" rx="7" fill="#fff" stroke="${C.marino}" stroke-width="4"/><line x1="33" y1="63" x2="67" y2="63" stroke="${C.marino}" stroke-width="4"/></svg>`,
  manzana: `<svg viewBox="0 0 100 100"><path d="M50 30c-10-8-34-6-34 22 0 20 14 36 24 36 5 0 7-3 10-3s5 3 10 3c10 0 24-16 24-36 0-28-24-30-34-22z" fill="${C.coral}" stroke="${C.marino}" stroke-width="4"/><path d="M50 30c0-8 3-14 8-18" fill="none" stroke="${C.marino}" stroke-width="5" stroke-linecap="round"/><path d="M56 22c8-10 18-8 20-6-4 8-12 10-20 6z" fill="${C.verde}" stroke="${C.marino}" stroke-width="3"/></svg>`,
  libro: `<svg viewBox="0 0 100 100"><path d="M50 28C40 20 24 20 12 24v52c12-4 28-4 38 4 10-8 26-8 38-4V24c-12-4-28-4-38 4z" fill="#fff" stroke="${C.marino}" stroke-width="4" stroke-linejoin="round"/><path d="M50 28v52" stroke="${C.marino}" stroke-width="4"/><path d="M20 36c8-2 16-2 22 1M20 48c8-2 16-2 22 1M58 37c6-3 14-3 22-1M58 49c6-3 14-3 22-1" stroke="${C.azul}" stroke-width="4" stroke-linecap="round"/></svg>`,
  pelota: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="4"/><path d="M16 50h68M50 16c-14 18-14 50 0 68M50 16c14 18 14 50 0 68" fill="none" stroke="${C.marino}" stroke-width="4"/></svg>`,
  lapiz: `<svg viewBox="0 0 100 100"><g transform="rotate(-40 50 50)"><rect x="40" y="12" width="20" height="58" rx="3" fill="${C.naranja}" stroke="${C.marino}" stroke-width="4"/><path d="M40 70h20L50 90z" fill="#f3d9b1" stroke="${C.marino}" stroke-width="4" stroke-linejoin="round"/><path d="M46 82l4 8 4-8z" fill="${C.marino}"/><rect x="40" y="8" width="20" height="10" rx="3" fill="${C.coral}" stroke="${C.marino}" stroke-width="4"/></g></svg>`,
  paleta: `<svg viewBox="0 0 100 100"><path d="M50 14C28 14 12 30 12 50s16 36 34 36c8 0 8-8 4-12s-2-10 6-10h10c12 0 22-6 22-20 0-18-18-30-38-30z" fill="#fff" stroke="${C.marino}" stroke-width="4"/><circle cx="32" cy="42" r="7" fill="${C.coral}"/><circle cx="46" cy="28" r="7" fill="${C.amarillo}"/><circle cx="64" cy="30" r="7" fill="${C.verde}"/><circle cx="74" cy="46" r="7" fill="${C.azul}"/></svg>`,
  musica: `<svg viewBox="0 0 100 100"><path d="M40 70V24l38-8v44" fill="none" stroke="${C.marino}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="30" cy="72" rx="13" ry="10" fill="${C.verde}" stroke="${C.marino}" stroke-width="4"/><ellipse cx="68" cy="62" rx="13" ry="10" fill="${C.verde}" stroke="${C.marino}" stroke-width="4"/></svg>`,
  gota: `<svg viewBox="0 0 100 100"><path d="M50 12C40 30 24 44 24 60a26 26 0 0 0 52 0c0-16-16-30-26-48z" fill="${C.azul}" stroke="${C.marino}" stroke-width="4"/><path d="M38 62a12 12 0 0 0 10 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
  luna: `<svg viewBox="0 0 100 100"><path d="M64 14a36 36 0 1 0 22 54A30 30 0 0 1 64 14z" fill="${C.morado}" stroke="${C.marino}" stroke-width="4"/><circle cx="72" cy="30" r="4" fill="${C.amarillo}"/><circle cx="82" cy="46" r="3" fill="${C.amarillo}"/></svg>`,
  casa: `<svg viewBox="0 0 100 100"><path d="M16 48L50 18l34 30" fill="none" stroke="${C.marino}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 44v40h52V44" fill="${C.verde}" stroke="${C.marino}" stroke-width="4"/><rect x="42" y="58" width="16" height="26" rx="3" fill="#fff" stroke="${C.marino}" stroke-width="4"/></svg>`,
  plato: `<svg viewBox="0 0 100 100"><circle cx="54" cy="52" r="30" fill="#fff" stroke="${C.marino}" stroke-width="4"/><circle cx="54" cy="52" r="18" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="3"/><path d="M16 22v22M10 22v14a6 6 0 0 0 12 0V22M16 44v36" stroke="${C.marino}" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
};
const SVG = {
  plastificadora: `<svg viewBox="0 0 600 260"><rect x="20" y="40" width="560" height="180" rx="40" fill="${C.morado}" stroke="${C.marino}" stroke-width="10"/><rect x="60" y="112" width="480" height="26" rx="13" fill="${C.marino}"/><circle cx="510" cy="76" r="14" fill="${C.amarillo}"/><rect x="70" y="160" width="200" height="30" rx="10" fill="#efe5f7"/></svg>`,
  tijeras: `<svg viewBox="0 0 100 100"><g stroke="${C.marino}" stroke-width="6" fill="#fff"><circle cx="30" cy="74" r="14"/><circle cx="70" cy="74" r="14"/></g><path d="M38 62L72 14M62 62L28 14" stroke="${C.marino}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="38" r="5" fill="${C.coral}"/></svg>`,
  descarga: `<svg viewBox="0 0 100 100"><path d="M50 14v50M28 44l22 22 22-22" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 74v10h64V74" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  regalo: `<svg viewBox="0 0 100 100"><rect x="14" y="40" width="72" height="48" rx="8" fill="${C.verde}" stroke="${C.marino}" stroke-width="5"/><rect x="8" y="28" width="84" height="18" rx="6" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="5"/><path d="M50 28v60" stroke="${C.marino}" stroke-width="7"/><path d="M50 28c-8-14-26-14-22-2 2 5 14 4 22 2zM50 28c8-14 26-14 22-2-2 5-14 4-22 2z" fill="${C.coral}" stroke="${C.marino}" stroke-width="4"/></svg>`,
  check: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${C.verde}"/><path d="M28 52l14 14 30-32" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
const KRAFT = '#e2b77c', KRAFT_C = '#efcf9f', KRAFT_O = '#c4914f';
const corazonD = 'M50 88C22 68 10 54 10 36a20 20 0 0 1 40-8 20 20 0 0 1 40 8c0 18-12 32-40 52z';
const MAS = {
  pregunta: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="5"/><path d="M36 38a14 14 0 1 1 20 12c-4 2-6 5-6 9v4" fill="none" stroke="${C.marino}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="76" r="5.5" fill="${C.marino}"/></svg>`,
  imprimir: `<svg viewBox="0 0 100 100"><rect x="28" y="10" width="44" height="28" rx="4" fill="#fff" stroke="${C.marino}" stroke-width="5"/><rect x="10" y="34" width="80" height="40" rx="10" fill="${C.azul}" stroke="${C.marino}" stroke-width="5"/><rect x="26" y="58" width="48" height="32" rx="4" fill="#fff" stroke="${C.marino}" stroke-width="5"/><path d="M34 70h32M34 79h22" stroke="${C.azul}" stroke-width="4" stroke-linecap="round"/><circle cx="78" cy="46" r="4.5" fill="${C.amarillo}"/></svg>`,
  encuadernar: `<svg viewBox="0 0 100 100"><rect x="26" y="10" width="60" height="82" rx="6" fill="#fff" stroke="${C.marino}" stroke-width="5"/><path d="M40 32h34M40 44h34M40 56h34M40 68h22" stroke="${C.azul}" stroke-width="5" stroke-linecap="round"/>${[18, 28, 38, 48, 58, 68, 78].map((y) => `<ellipse cx="26" cy="${y + 3}" rx="10" ry="4.4" fill="none" stroke="${C.marino}" stroke-width="4"/>`).join('')}</svg>`,
  anillas: `<svg viewBox="0 0 100 100">${[28, 72].map((x) => `<circle cx="${x}" cy="56" r="20" fill="none" stroke="${C.marino}" stroke-width="12"/><circle cx="${x}" cy="56" r="20" fill="none" stroke="#c8cfdc" stroke-width="5"/><rect x="${x - 6}" y="30" width="12" height="9" rx="3" fill="${C.marino}"/>`).join('')}</svg>`,
  cajaCerrada: `<svg viewBox="0 0 200 170"><rect x="18" y="48" width="164" height="114" rx="10" fill="${KRAFT}" stroke="${C.marino}" stroke-width="6"/><rect x="10" y="28" width="180" height="32" rx="8" fill="${KRAFT_C}" stroke="${C.marino}" stroke-width="6"/><rect x="88" y="31" width="24" height="128" fill="${C.amarillo}" opacity=".5"/><circle cx="148" cy="116" r="24" fill="#fff" stroke="${C.marino}" stroke-width="4"/><image href="recursos/simbolo.svg" x="130" y="98" width="36" height="36"/><path d="M52 132c-10-7-16-12-16-19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 7-6 12-16 19z" fill="${C.coral}" stroke="${C.marino}" stroke-width="3"/></svg>`,
  cajaFondo: `<svg viewBox="0 0 200 190"><path d="M18 72L40 46h120l22 26z" fill="${KRAFT_O}" stroke="${C.marino}" stroke-width="6" stroke-linejoin="round"/><path d="M40 46L6 20 0 50l18 22z" fill="${KRAFT_C}" stroke="${C.marino}" stroke-width="6" stroke-linejoin="round"/><path d="M160 46l34-26 6 30-18 22z" fill="${KRAFT_C}" stroke="${C.marino}" stroke-width="6" stroke-linejoin="round"/></svg>`,
  cajaFrente: `<svg viewBox="0 0 200 190"><rect x="18" y="72" width="164" height="112" rx="8" fill="${KRAFT}" stroke="${C.marino}" stroke-width="6"/><path d="M18 72h164l-10 26H28z" fill="${KRAFT_C}" stroke="${C.marino}" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="140" r="24" fill="#fff" stroke="${C.marino}" stroke-width="4"/><image href="recursos/simbolo.svg" x="82" y="122" width="36" height="36"/></svg>`,
  furgoneta: `<svg viewBox="0 0 320 190"><rect x="8" y="22" width="206" height="122" rx="16" fill="#fff"/><rect x="8" y="104" width="206" height="18" fill="${C.amarillo}"/><rect x="8" y="22" width="206" height="122" rx="16" fill="none" stroke="${C.marino}" stroke-width="7"/><path d="M214 54h52c10 0 18 6 24 16l18 30c4 6 6 12 6 18v26H214z" fill="${C.azul}" stroke="${C.marino}" stroke-width="7" stroke-linejoin="round"/><path d="M228 66h34c6 0 10 3 13 8l12 22h-59z" fill="#e4edfb" stroke="${C.marino}" stroke-width="5" stroke-linejoin="round"/><image href="recursos/simbolo.svg" x="22" y="32" width="64" height="64"/><text x="88" y="74" font-family="Outfit" font-weight="800" font-size="22" fill="${C.marino}">IdEducando</text><circle cx="306" cy="126" r="6" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="3"/>${[72, 252].map((x) => `<circle cx="${x}" cy="150" r="26" fill="${C.marino}"/><circle cx="${x}" cy="150" r="11" fill="#d8dde8"/>`).join('')}</svg>`,
  cole: `<svg viewBox="0 0 100 100"><path d="M50 6v16" stroke="${C.marino}" stroke-width="4" stroke-linecap="round"/><path d="M50 6h18l-5 6 5 6H50z" fill="${C.verde}" stroke="${C.marino}" stroke-width="3" stroke-linejoin="round"/><path d="M10 44L50 22l40 22z" fill="${C.coral}" stroke="${C.marino}" stroke-width="4" stroke-linejoin="round"/><rect x="16" y="44" width="68" height="46" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="4"/><circle cx="50" cy="36" r="5" fill="#fff" stroke="${C.marino}" stroke-width="3"/><rect x="24" y="52" width="14" height="12" rx="2" fill="#fff" stroke="${C.marino}" stroke-width="3"/><rect x="62" y="52" width="14" height="12" rx="2" fill="#fff" stroke="${C.marino}" stroke-width="3"/><path d="M42 90V72a8 8 0 0 1 16 0v18" fill="#fff" stroke="${C.marino}" stroke-width="4"/></svg>`,
  centro: `<svg viewBox="0 0 100 100"><rect x="14" y="26" width="72" height="64" rx="6" fill="#efe5f7" stroke="${C.marino}" stroke-width="4"/><rect x="10" y="18" width="80" height="14" rx="5" fill="${C.morado}" stroke="${C.marino}" stroke-width="4"/><path d="M50 60c-9-6-14-10-14-16a7 7 0 0 1 14-3 7 7 0 0 1 14 3c0 6-5 10-14 16z" fill="${C.coral}" stroke="${C.marino}" stroke-width="3"/><rect x="22" y="66" width="14" height="12" rx="2" fill="#fff" stroke="${C.marino}" stroke-width="3"/><rect x="64" y="66" width="14" height="12" rx="2" fill="#fff" stroke="${C.marino}" stroke-width="3"/><rect x="43" y="68" width="14" height="22" rx="2" fill="#fff" stroke="${C.marino}" stroke-width="3"/></svg>`,
  corazon: `<svg viewBox="0 0 100 100"><path d="${corazonD}" fill="${C.coral}" stroke="${C.marino}" stroke-width="5" stroke-linejoin="round"/><path d="M26 34a10 10 0 0 1 10-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`,
  escudo: `<svg viewBox="0 0 100 100"><path d="M50 8l36 14v26c0 22-15 38-36 46-21-8-36-24-36-46V22z" fill="${C.verde}" stroke="${C.marino}" stroke-width="5" stroke-linejoin="round"/><path d="M33 52l11 11 23-25" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  rayo: `<svg viewBox="0 0 100 100"><path d="M58 6L22 56h24l-8 38 40-52H54z" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="5" stroke-linejoin="round"/></svg>`,
  sobre: `<svg viewBox="0 0 100 100"><rect x="10" y="24" width="80" height="56" rx="8" fill="#fff" stroke="${C.marino}" stroke-width="6"/><path d="M12 28l38 28 38-28" fill="none" stroke="${C.marino}" stroke-width="6" stroke-linejoin="round"/></svg>`,
  picto: `<svg viewBox="0 0 100 100"><rect x="12" y="12" width="76" height="76" rx="16" fill="#fff" stroke="${C.marino}" stroke-width="6"/><circle cx="50" cy="40" r="12" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="4"/><path d="M30 76c4-14 12-20 20-20s16 6 20 20" fill="${C.azul}" stroke="${C.marino}" stroke-width="4"/></svg>`,
  hoja: `<svg viewBox="0 0 100 100"><path d="M26 10h36l16 16v64H26z" fill="#fff" stroke="${C.marino}" stroke-width="6" stroke-linejoin="round"/><path d="M62 10v16h16" fill="none" stroke="${C.marino}" stroke-width="6" stroke-linejoin="round"/><path d="M36 46h30M36 58h30M36 70h20" stroke="${C.azul}" stroke-width="6" stroke-linecap="round"/></svg>`,
  destello: `<svg viewBox="0 0 100 100"><path d="M50 4Q56 44 96 50 56 56 50 96 44 56 4 50 44 44 50 4z" fill="${C.amarillo}" stroke="${C.marino}" stroke-width="4" stroke-linejoin="round"/></svg>`,
  // El icono «manos» del botón de la web (src/components/Icono.astro), igual que en la ficha.
  manos: `<svg viewBox="0 0 24 24" fill="none" stroke="${C.marino}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5M13 10.5V6.5a1.5 1.5 0 0 1 3 0V13"/><path d="M16 11.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.6-2.2L4.6 15.6a1.6 1.6 0 0 1 2.4-2.1L7 13.5V11"/></svg>`,
};
function velcro(tipo) {
  // rugoso: ganchitos; suave: pelusa lisa
  if (tipo === 'rugoso') {
    let rayas = '';
    for (let i = 0; i < 26; i++) {
      const a = (i * 137.5) % 360, r = 6 + (i * 7) % 26;
      const x = 50 + r * Math.cos((a * Math.PI) / 180), y = 50 + r * Math.sin((a * Math.PI) / 180);
      rayas += `<path d="M${x.toFixed(1)} ${(y + 4).toFixed(1)}v-6a3 3 0 0 1 5 0" fill="none" stroke="#5d6782" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#d8dde8" stroke="${C.marino}" stroke-width="5"/>${rayas}</svg>`;
  }
  let pelusa = '';
  for (let i = 0; i < 40; i++) {
    const a = (i * 97.3) % 360, r = 4 + (i * 11) % 34;
    pelusa += `<circle cx="${(50 + r * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(50 + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="2.2" fill="#e9e4f3"/>`;
  }
  return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fbf9ff" stroke="${C.marino}" stroke-width="5"/>${pelusa}</svg>`;
}

// ---------------------------------------------------------------------------------------------
// Fondo: manchas suaves de los tintes de la marca que se mueven despacio.
// ---------------------------------------------------------------------------------------------
const fondo = document.getElementById('fondo');
const MANCHAS = [
  { c: '#fdf0c7', r: 520, x: -180, y: 120, ax: 40, ay: 30, v: 0.11 },
  { c: '#e4edfb', r: 460, x: 760, y: 980, ax: 50, ay: 40, v: 0.09 },
  { c: '#dcf3ea', r: 380, x: -140, y: 1380, ax: 35, ay: 45, v: 0.13 },
  { c: '#fde5e0', r: 300, x: 820, y: 260, ax: 30, ay: 30, v: 0.07 },
].map((m) => { const el = crea('div', 'mancha', fondo); el.style.width = el.style.height = m.r + 'px'; el.style.background = m.c; el.style.opacity = 0.75; return { ...m, el }; });

// ---------------------------------------------------------------------------------------------
// Subtítulos: trozos de hasta 7 palabras; cada palabra se enciende cuando se dice.
// Un « | » en el guion corta el trozo a mano: la barra no se ve ni se lee.
// ---------------------------------------------------------------------------------------------
const subs = document.getElementById('subs');
const TROZOS = [];
for (const f of L.frases) {
  if (f.seccion === 'lema') continue; // el lema sale en grande en su escena
  let actual = [];
  const cierra = () => { if (actual.length) { TROZOS.push({ frase: f.n, palabras: actual }); actual = []; } };
  f.palabras.forEach((p) => {
    const aMano = /\|$/.test(p.ve);
    if (aMano) p.ve = p.ve.replace(/\s*\|$/, '');
    actual.push(p);
    const fuerte = /[.:?!»…]$/.test(p.ve);
    const coma = /,$/.test(p.ve);
    const letras = actual.reduce((s, x) => s + x.ve.length + 1, 0);
    if (aMano || fuerte || actual.length >= 7 || (coma && actual.length >= 3) || letras > 36) cierra();
  });
  cierra();
}
TROZOS.forEach((tr) => {
  tr.el = crea('div', 'trozo', subs);
  tr.ini = tr.palabras[0].i - 0.12;
  tr.els = tr.palabras.map((p) => {
    const el = crea('span', 'pal', tr.el, `${p.clave ? '<span class="marcador"></span>' : ''}<span class="letra">${p.ve}</span>`);
    return { p, el, marcador: el.querySelector('.marcador') };
  });
});
TROZOS.forEach((tr, k) => {
  const f = L.frases[tr.frase];
  const sig = TROZOS[k + 1];
  const finFrase = f.f + 0.35;
  tr.fin = sig && sig.frase === tr.frase ? sig.ini : Math.min(finFrase, sig ? sig.ini : D);
});
function pintaSubs(t) {
  for (const tr of TROZOS) {
    const dentro = t >= tr.ini && t < tr.fin;
    if (!dentro) { tr.el.style.display = 'none'; continue; }
    tr.el.style.display = 'flex';
    const entra = tr.ini <= 0.05 ? 1 : salida(prog(t, tr.ini, 0.18));
    tr.el.style.opacity = entra;
    tr.el.style.transform = `translateY(${(1 - entra) * 24}px)`;
    for (const { p, el, marcador } of tr.els) {
      const dicha = t >= p.i - 0.04;
      const x = prog(t, p.i - 0.04, 0.16);
      el.style.opacity = dicha ? mezcla(0.32, 1, salida(x)) : 0.32;
      el.style.transform = `scale(${dicha ? mezcla(1.08, 1, salida(x)) : 1})`;
      if (marcador) marcador.style.transform = `scaleX(${salida(prog(t, p.i - 0.02, 0.22))})`;
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Escenas
// ---------------------------------------------------------------------------------------------
const visual = document.getElementById('visual');
const ESCENAS = [];
function escena(desde, hasta, construir) {
  const el = crea('div', 'esc', visual);
  const pinta = construir(el);
  ESCENAS.push({ desde, hasta, el, pinta });
}
// Cada escena dura hasta que empieza la siguiente (con 0,2 s de fundido), para que nunca quede vacío.
function encadena() {
  ESCENAS.sort((a, b) => a.desde - b.desde);
  ESCENAS.forEach((e, k) => { e.hasta = k + 1 < ESCENAS.length ? ESCENAS[k + 1].desde + 0.2 : D + 1; });
}
function ventana(t, a, b) {
  // la primera escena ya está entera en el fotograma 0: el gancho no espera
  const entra = a <= 0 ? 1 : salida(prog(t, a, 0.32));
  const sale = 1 - suave(prog(t, b - 0.12, 0.3));
  return Math.min(entra, sale);
}

// Piezas comunes
const DIAS = [['Lunes', 'azul'], ['Martes', 'verde'], ['Miércoles', 'amarillo'], ['Jueves', 'coral'], ['Viernes', 'morado']];
const SEMANA = [
  ['sol', 'mochila', 'libro', 'manzana', 'casa'],
  ['sol', 'mochila', 'musica', 'pelota', 'casa'],
  ['sol', 'mochila', 'paleta', 'plato', 'gota'],
  ['sol', 'mochila', 'libro', 'pelota', 'casa'],
  ['sol', 'mochila', 'musica', 'plato', 'luna'],
];
function agenda(padre, ancho) {
  const el = crea('div', 'agenda', padre);
  el.style.width = ancho + 'px';
  crea('h3', '', el, 'Mi semana');
  const cols = crea('div', 'cols', el);
  const casillas = [];
  DIAS.forEach(([dia, color], d) => {
    const col = crea('div', 'col', cols);
    col.style.setProperty('--c', `var(--${color})`);
    col.style.setProperty('--t', `var(--${color}-t)`);
    crea('h4', '', col, dia);
    const cs = crea('div', 'casillas', col);
    for (let k = 0; k < 5; k++) {
      const c = crea('div', 'casilla', cs);
      const punto = crea('div', 'punto', c);
      const ic = crea('div', 'icono', c, ICONOS[SEMANA[d][k]]);
      casillas.push({ d, k, c, punto, ic, col });
    }
  });
  return { el, casillas, cols: [...cols.children] };
}
// La agenda vacía del primer fotograma: el final vuelve a ella y el reel se ve en bucle.
const POS_AGENDA = { x: 90, y: 140, s: 0.95, r: -2 };
function telefono(padre, imagen) {
  const t = crea('div', 'telefono', padre);
  const p = crea('div', 'pantalla', t);
  crea('div', 'muesca', p);
  const imgs = (Array.isArray(imagen) ? imagen : [imagen]).map((src) => { const i = crea('img', '', p); i.src = `recursos/web-${src}.jpg`; return i; });
  return { t, imgs };
}
const ESCALA = 438 / 780; // de la captura (780 px de ancho) a la pantalla del móvil
function desplaza(img, y) { img.style.transform = `translateY(${-y * ESCALA}px)`; }
function bloque(padre, html, color, icono = '') {
  const b = crea('div', 'bloque', padre, `${icono}<div>${html}</div>`);
  b.style.setProperty('--c', `var(--${color})`); b.style.setProperty('--t', `var(--${color}-t)`);
  return b;
}
function chip(padre, texto, color) {
  const c = crea('div', 'chip', padre, texto);
  c.style.setProperty('--c', `var(--${color})`); c.style.setProperty('--t', `var(--${color}-t)`);
  return c;
}
function dibujo(padre, svg, ancho, alto = ancho) {
  const d = crea('div', 'abs', padre, svg);
  d.style.width = ancho + 'px'; d.style.height = alto + 'px';
  return d;
}
// Tablero plastificado de 2 × 2 casillas con velcro (560 × 596 px; se encoge con pon(..., { s })).
// piezas: [{ svg: ICONOS.sol, texto: 'sol' }, …] o imágenes: [{ img: 'recursos/dibujo.svg', texto: 'hola' }, …].
// En los reels, dibujos propios de esta biblioteca: ni RORESMO ni ARASAAC (José, 02/12/2026).
function tablero(padre, piezas = [{ svg: ICONOS.sol, texto: 'sol' }, { svg: ICONOS.pelota, texto: 'jugar' }, { svg: ICONOS.gota, texto: 'agua' }, { svg: ICONOS.manzana, texto: 'comer' }], titulo = 'Mi tablero') {
  const el = crea('div', 'tablero', padre);
  crea('h3', '', el, titulo);
  const rejilla = crea('div', 'rejilla', el);
  const pictos = piezas.map((p) => {
    const hueco = crea('div', 'hueco', rejilla);
    crea('div', 'velcro-v', hueco, velcro('rugoso'));
    const dibujoHtml = p.img ? `<img src="${p.img}" alt="">` : `<div style="width:150px;height:150px">${p.svg}</div>`;
    return crea('div', 'picto', hueco, `${dibujoHtml}<span>${p.texto}</span>`);
  });
  const brillo = crea('div', 'brillo', el);
  return { el, pictos, brillo };
}
function relojVivo(padre, tam) {
  const marcas = Array.from({ length: 12 }, (_, k) => `<line x1="50" y1="12" x2="50" y2="${k % 3 ? 17 : 21}" stroke="${C.marino}" stroke-width="${k % 3 ? 3 : 5}" stroke-linecap="round" transform="rotate(${k * 30} 50 50)"/>`).join('');
  const el = dibujo(padre, `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fff" stroke="${C.marino}" stroke-width="6"/>${marcas}<g class="horaria"><line x1="50" y1="50" x2="50" y2="31" stroke="${C.marino}" stroke-width="7" stroke-linecap="round"/></g><g class="minutero"><line x1="50" y1="50" x2="50" y2="19" stroke="${C.coral}" stroke-width="5" stroke-linecap="round"/></g><circle cx="50" cy="50" r="5" fill="${C.marino}"/></svg>`, tam);
  return { el, horaria: el.querySelector('.horaria'), minutero: el.querySelector('.minutero') };
}

// ---------------------------------------------------------------------------------------------
// Arranque: se llama una vez, al final de las escenas del reel.
// ---------------------------------------------------------------------------------------------
function arranca() {
  encadena();
  window.render = function (t) {
    MANCHAS.forEach((m, i) => pon(m.el, { x: m.x + Math.sin(t * m.v * 6.28) * m.ax, y: m.y + Math.cos(t * m.v * 6.28 + i) * m.ay }));
    for (const e of ESCENAS) {
      const o = ventana(t, e.desde, e.hasta);
      // display y no visibility: un hijo con «visibility: visible» se vería aunque su escena esté oculta
      if (o <= 0.001) { e.el.style.display = 'none'; continue; }
      e.el.style.display = 'block';
      e.el.style.opacity = o;
      const zoom = mezcla(1, 1.035, prog(t, e.desde, Math.max(1, e.hasta - e.desde)));
      e.el.style.transform = `translateY(${(1 - o) * 30}px) scale(${zoom})`;
      e.pinta(t, e.desde, e.hasta);
    }
    pintaSubs(t);
  };
  window.DURACION = D;
  window.render(0);
}
