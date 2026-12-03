// Material bloqueado hasta que el equipo lo revise (José, 03/12/2026; src/data/bloqueados.json).
// Si un texto en Markdown (una ficha, un consejo, una página) enlaza con un material bloqueado o con su PDF,
// el enlace se queda en texto normal: así no hay enlaces rotos y, cuando el material vuelva a la web,
// el enlace vuelve solo. Lo usa astro.config.mjs al convertir el Markdown en HTML.
import { readFileSync } from 'node:fs';

const datos = JSON.parse(readFileSync(new URL('../data/bloqueados.json', import.meta.url), 'utf8'));
const BLOQUEADOS = new Set([...datos.gratis, ...datos.oposicion, ...datos.de_pago]);

// /material-gratuito/<id>/ (con #ancla o sin ella) y /descargas/<id>.pdf, con la dirección completa o sin ella.
const WEB = String.raw`(?:https?://(?:www\.)?ideducando\.es)?`;
const FICHA = new RegExp(`^${WEB}/material-gratuito/([a-z0-9-]+)/?(?:[#?].*)?$`);
const PDF = new RegExp(`^${WEB}/descargas/([a-z0-9-]+)\\.pdf$`);

const bloqueado = (href) => {
  const id = href.match(FICHA)?.[1] ?? href.match(PDF)?.[1];
  return Boolean(id && BLOQUEADOS.has(id));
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
