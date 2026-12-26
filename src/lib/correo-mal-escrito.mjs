// ¿Parece mal escrito un correo? Mira solo lo que va detrás de la @ y propone el arreglo: «ana@gamil.com» pasa a
// «ana@gmail.com». Lo pidió Carlos el 22/12/2026, porque un correo rebotó por acabar en «gamil.com» y esa persona se
// quedó sin su material. Se usa en Mi mochila, dentro del navegador: el correo no sale de la página para mirarlo.
//
// Propone poco y a tiro fijo: solo los fallos de los proveedores que más se usan aquí y las terminaciones que no
// existen («.con»). Un dominio que no conoce (el de un cole, una universidad…) se da por bueno.
// Es JavaScript sin tipos para que lo puedan leer Astro y las pruebas (npm test) sin compilar nada.

/** Proveedores y su única terminación. Los que no la tienen («varias») existen en muchos países. */
const PROVEEDORES = { gmail: 'com', icloud: 'com', murciaeduca: 'es', hotmail: 'varias', outlook: 'varias', yahoo: 'varias' };

/** Nombres que se parecen a uno de esos, pero existen de verdad: nunca se corrigen. */
const EXISTEN = new Set(['mail', 'email', 'ymail', 'cloud']);

/** Las terminaciones de Hotmail, Outlook y Yahoo por país: .es, .fr, .co.uk, .com.ar… */
const DE_PAIS = /^(com|es|ar|at|be|ca|ch|cl|cz|de|dk|fi|fr|gr|hu|ie|in|it|jp|nl|no|pl|pt|ro|se|sk|co\.[a-z]{2}|com\.(?!es$)[a-z]{2})$/;

/** Terminaciones que no existen y casi siempre quieren ser «.com». */
const QUIEREN_SER_COM = new Set(['con', 'cmo', 'ocm', 'comm', 'coom', 'ccom', 'vom', 'xom', 'cpm', 'cim', 'c0m']);

/** Cuántos fallos separan dos palabras: una letra de más, de menos, cambiada o dos cambiadas de sitio. */
function fallos(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** El dominio arreglado, o el mismo si está bien o no se conoce. */
function arreglar(dominio) {
  const punto = dominio.indexOf('.');
  const nombre = punto < 0 ? dominio : dominio.slice(0, punto);
  const final = punto < 0 ? '' : dominio.slice(punto + 1);
  if (EXISTEN.has(nombre)) return dominio;

  // «gmailcom», sin el punto
  if (punto < 0) {
    for (const [proveedor, unica] of Object.entries(PROVEEDORES)) {
      for (const f of unica === 'varias' ? ['com', 'es'] : [unica]) {
        if (dominio === proveedor + f) return `${proveedor}.${f}`;
      }
    }
  }

  const margen = (proveedor) => (proveedor.length > 8 ? 2 : 1);
  const proveedor = Object.keys(PROVEEDORES).find((p) => p === nombre) ??
    Object.keys(PROVEEDORES).find((p) => fallos(nombre, p) <= margen(p));
  if (proveedor) {
    const unica = PROVEEDORES[proveedor];
    if (unica !== 'varias') return `${proveedor}.${unica}`;
    if (DE_PAIS.test(final)) return `${proveedor}.${final}`;
    return `${proveedor}.${fallos(final, 'es') < fallos(final, 'com') ? 'es' : 'com'}`;
  }

  const partes = dominio.split('.');
  if (partes.length > 1 && QUIEREN_SER_COM.has(partes.at(-1))) return [...partes.slice(0, -1), 'com'].join('.');
  return dominio;
}

/** El correo que seguramente quería escribir, o '' si no hay nada que preguntar. */
export function sugerirCorreo(correo) {
  const texto = String(correo ?? '').trim();
  const arroba = texto.lastIndexOf('@');
  if (arroba < 1 || arroba === texto.length - 1) return '';
  const dominio = texto.slice(arroba + 1).toLowerCase();
  const arreglado = arreglar(dominio);
  return arreglado === dominio ? '' : `${texto.slice(0, arroba)}@${arreglado}`;
}
