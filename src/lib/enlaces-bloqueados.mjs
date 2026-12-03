// Material bloqueado hasta que el equipo lo revise (José, 03/12/2026; src/data/bloqueados.json).
// Si un texto en Markdown (una ficha, un consejo, una página) enlaza con un material bloqueado o con su PDF,
// o con un producto que no sale en la tienda (grupo «tienda»), el enlace se queda en texto normal: así no
// hay enlaces rotos y, cuando el material vuelva a la web, el enlace vuelve solo. Lo usa astro.config.mjs
// al convertir el Markdown en HTML.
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

/** Complemento de rehype: cambia cada <a> que lleva a un material bloqueado por su texto. */
export function rehypeSinEnlacesBloqueados() {
  const recorrer = (nodo) => {
    if (!Array.isArray(nodo.children)) return;
    nodo.children = nodo.children.flatMap((hijo) => {
      recorrer(hijo);
      const esEnlace = hijo.type === 'element' && hijo.tagName === 'a';
      return esEnlace && bloqueado(String(hijo.properties?.href ?? '')) ? hijo.children : [hijo];
    });
  };
  return (arbol) => recorrer(arbol);
}
