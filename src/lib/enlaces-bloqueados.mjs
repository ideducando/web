// Material bloqueado hasta que el equipo lo revise (José, 03/12/2026; src/data/bloqueados.json).
// Si un texto en Markdown (una ficha, un consejo, una página) enlaza con un material bloqueado o con su PDF,
// o con un producto que no sale en la tienda (grupo «tienda»), el enlace se queda en texto normal: así no
// hay enlaces rotos y, cuando el material vuelva a la web, el enlace vuelve solo. Lo usa astro.config.mjs
// al convertir el Markdown en HTML.
// Las recomendaciones van más allá (27/12/2026): para no mandar a nadie a un material que no va a encontrar, se
// quitan enteras y vuelven solas con él. Son los puntos de una lista que empiezan por el enlace («Para seguir») y
// los de «Junto con otros materiales» o «Con otros materiales» cuando todo lo que enlazan está bloqueado. Si la
// lista se queda vacía, se van también su frase de entrada y su título.
// Ojo con la caché: Astro guarda el texto ya convertido y Netlify la conserva de una publicación a otra, así que
// un cambio en la lista de bloqueados no se notaba en los textos. Por eso «npm run build» lleva «--force».
import { readFileSync } from 'node:fs';

const datos = JSON.parse(readFileSync(new URL('../data/bloqueados.json', import.meta.url), 'utf8'));
const BLOQUEADOS = new Set([...datos.gratis, ...datos.oposicion, ...datos.de_pago]);
const PRODUCTOS = new Set(datos.tienda ?? []);

// /material-gratuito/<id>/ (con #ancla o sin ella) y /descargas/<id>.pdf, con la dirección completa o sin ella.
const WEB = String.raw`(?:https?://(?:www\.)?ideducando\.es)?`;
const FICHA = new RegExp(`^${WEB}/material-gratuito/([a-z0-9-]+)/?(?:[#?].*)?$`);
const PDF = new RegExp(`^${WEB}/descargas/([a-z0-9-]+)\\.pdf$`);
// /tienda/<id>/, con #ancla o sin ella.
const PRODUCTO = new RegExp(`^${WEB}/tienda/([a-z0-9-]+)/?(?:[#?].*)?$`);

const bloqueado = (href) => {
  const id = href.match(FICHA)?.[1] ?? href.match(PDF)?.[1];
  if (id && BLOQUEADOS.has(id)) return true;
  const producto = href.match(PRODUCTO)?.[1];
  return Boolean(producto && PRODUCTOS.has(producto));
};

const esElemento = (nodo, ...etiquetas) => nodo?.type === 'element' && etiquetas.includes(nodo.tagName);
const enBlanco = (nodo) => nodo.type === 'text' && !nodo.value.trim();
const conContenido = (nodos) => nodos.filter((nodo) => !enBlanco(nodo));
const textoDe = (nodo) => (nodo.type === 'text' ? nodo.value : (nodo.children ?? []).map(textoDe).join(''));
const enlacesDe = (nodo) => [
  ...(esElemento(nodo, 'a') ? [String(nodo.properties?.href ?? '')] : []),
  ...(nodo.children ?? []).flatMap(enlacesDe),
];
const OTROS = /^(junto )?con otros materiales\s*:?$/i;
const MATERIAL = [FICHA, PDF, PRODUCTO];

/** ¿Este punto de una lista recomienda solo material bloqueado? */
function recomiendaBloqueado(punto, esBloqueado) {
  let nodos = conContenido(punto.children ?? []);
  if (nodos.length === 1 && esElemento(nodos[0], 'p')) nodos = conContenido(nodos[0].children);
  const primero = nodos[0];
  if (esElemento(primero, 'a')) return esBloqueado(String(primero.properties?.href ?? ''));
  if (!esElemento(primero, 'strong') || !OTROS.test(textoDe(primero).trim())) return false;
  const enlaces = enlacesDe(punto).filter((href) => MATERIAL.some((ruta) => ruta.test(href)));
  return enlaces.length > 0 && enlaces.every(esBloqueado);
}

/** Quita de un grupo de nodos hermanos las recomendaciones de material bloqueado y lo que se queda sin contenido. */
function quitarRecomendaciones(nodos, esBloqueado) {
  const quedan = [];
  for (const nodo of nodos) {
    if (esElemento(nodo, 'ul', 'ol')) {
      const puntos = nodo.children.filter((hijo) => esElemento(hijo, 'li'));
      const sobran = new Set(puntos.filter((punto) => recomiendaBloqueado(punto, esBloqueado)));
      if (sobran.size > 0 && sobran.size === puntos.length) {
        // La lista entera: con ella se va la frase que la presenta («Estos materiales…:»).
        while (quedan.length && enBlanco(quedan.at(-1))) quedan.pop();
        if (esElemento(quedan.at(-1), 'p') && textoDe(quedan.at(-1)).trim().endsWith(':')) quedan.pop();
        nodo.vacia = true;
      }
      nodo.children = nodo.children.filter((hijo) => !sobran.has(hijo));
    }
    quedan.push(nodo);
  }
  // Un título que solo tenía esa lista: detrás viene otro título o se acaba el texto.
  return quedan.filter((nodo, i) => {
    if (nodo.vacia) return false;
    if (!esElemento(nodo, 'h2', 'h3', 'h4')) return true;
    const siguientes = conContenido(quedan.slice(i + 1));
    if (!siguientes[0]?.vacia) return true;
    return Boolean(siguientes[1]) && !esElemento(siguientes[1], 'h2', 'h3', 'h4');
  });
}

/** Limpia el árbol de un texto. Exportada para probarla con una lista de bloqueados de mentira (npm test). */
export function limpiarTexto(arbol, esBloqueado = bloqueado) {
  const recorrer = (nodo) => {
    if (!Array.isArray(nodo.children)) return;
    nodo.children = quitarRecomendaciones(nodo.children, esBloqueado).flatMap((hijo) => {
      recorrer(hijo);
      const esEnlace = esElemento(hijo, 'a');
      return esEnlace && esBloqueado(String(hijo.properties?.href ?? '')) ? hijo.children : [hijo];
    });
  };
  recorrer(arbol);
  return arbol;
}

/** Complemento de rehype: quita las recomendaciones de material bloqueado y deja en texto los demás enlaces a él. */
export function rehypeSinEnlacesBloqueados() {
  return (arbol) => {
    limpiarTexto(arbol);
  };
}
