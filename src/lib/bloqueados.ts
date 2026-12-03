// Material bloqueado (José, 03/12/2026): lo que el equipo aún no ha revisado no sale en la web.
// La lista está en src/data/bloqueados.json y va igual que la columna «En la web» de la tabla
// «Revisión de materiales» de Notion. Un material bloqueado no tiene ficha, ni PDF, ni sale en el
// catálogo, el buscador, la mochila o las páginas por necesidad. Sus direcciones antiguas llevan al
// catálogo (herramientas/bloqueados.mjs, después de construir la web).
import datos from '../data/bloqueados.json';

export const BLOQUEADOS: ReadonlySet<string> = new Set([...datos.gratis, ...datos.oposicion, ...datos.de_pago]);

/** ¿Está este material fuera de la web hasta que se revise? */
export function estaBloqueado(id: string): boolean {
  return BLOQUEADOS.has(id);
}

// Productos de la tienda que no salen (grupo «tienda»): los cuentos, hasta que tengan sus ilustraciones
// definitivas (José, 03/12/2026). No tienen ficha ni salen en la tienda ni en la portada; su dirección
// lleva a la tienda (herramientas/bloqueados.mjs).
export const PRODUCTOS_BLOQUEADOS: ReadonlySet<string> = new Set(datos.tienda);

/** ¿Está este producto fuera de la tienda por ahora? */
export function productoBloqueado(id: string): boolean {
  return PRODUCTOS_BLOQUEADOS.has(id);
}
