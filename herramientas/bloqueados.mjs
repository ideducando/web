// Material bloqueado hasta que el equipo lo revise (José, 03/12/2026). La lista está en
// src/data/bloqueados.json y va igual que la columna «En la web» de la tabla «Revisión de materiales»
// de Notion. Astro ya no le hace ficha ni lo pone en el catálogo; este paso, después de construir la web
// (npm run build), termina el trabajo en la carpeta dist/:
//   1. Borra su PDF, su portada y las fotos de su galería, para que no se puedan descargar.
//   2. Añade a dist/_redirects una redirección de su ficha y de su PDF al catálogo, para que quien llegue
//      desde un enlace antiguo (redes, buscadores, correos) encuentre el resto del material.
//      Es temporal (302) porque el material volverá a la web cuando se revise.
//   3. Si una categoría del catálogo (una etapa, una necesidad o un tipo) se queda sin material visible,
//      Astro no le hace página: su dirección lleva a la lista de esa dimensión (/material-gratuito/tipo/…).
//   4. Los productos del grupo «tienda» (los cuentos, hasta que tengan sus ilustraciones definitivas; José,
//      03/12/2026) no tienen ficha: se borran su portada y las fotos de su galería, y su dirección lleva a
//      la tienda (302).
// Solo usa lo que trae Node, para que funcione igual en Netlify que en un ordenador.

import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');
const DESTINO = '/material-gratuito/';

if (!existsSync(dist)) {
  console.error('No existe dist/. Este paso va después de «astro build».');
  process.exit(1);
}

const datos = JSON.parse(readFileSync(join(raiz, 'src', 'data', 'bloqueados.json'), 'utf8'));
const ids = [...datos.gratis, ...datos.oposicion, ...datos.de_pago];

// Los archivos de cada material se leen de su ficha (archivo y portada), por si alguno no se llama como ella.
const campo = (cabecera, clave) => cabecera.match(new RegExp(`^${clave}:\\s*"?([^"\\n]*?)"?\\s*$`, 'm'))?.[1] ?? '';
// Las listas cortas de la ficha van en una línea: «necesidades: [tea, tdah]».
const lista = (cabecera, clave) =>
  campo(cabecera, clave)
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((v) => v.trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean);
const DIMENSIONES = { etapa: 'etapas', necesidad: 'necesidades', tipo: 'tipo' };
const categorias = new Set();

const reglas = [];
let borrados = 0;
for (const id of ids) {
  const ficha = join(raiz, 'src', 'content', 'materiales', `${id}.md`);
  if (!existsSync(ficha)) {
    console.error(`src/data/bloqueados.json nombra un material que no existe: ${id}`);
    process.exit(1);
  }
  if (existsSync(join(dist, 'material-gratuito', id, 'index.html'))) {
    console.error(`El material bloqueado «${id}» tiene ficha en dist/: revisa src/lib/materiales.ts.`);
    process.exit(1);
  }
  const cabecera = readFileSync(ficha, 'utf8').split(/^---$/m)[1] ?? '';
  const archivo = campo(cabecera, 'archivo');
  const portada = campo(cabecera, 'portada');
  for (const ruta of [archivo, portada, `/vistas/${id}`]) {
    if (!ruta.startsWith('/')) continue;
    const enDist = join(dist, ruta);
    if (existsSync(enDist)) {
      rmSync(enDist, { recursive: true, force: true });
      borrados++;
    }
  }
  reglas.push(`/material-gratuito/${id}/  ${DESTINO}  302!`);
  if (archivo.startsWith('/descargas/')) reglas.push(`${archivo}  ${DESTINO}  302!`);
  for (const [dimension, clave] of Object.entries(DIMENSIONES)) {
    for (const valor of lista(cabecera, clave)) categorias.add(`${dimension}/${valor}`);
  }
}
for (const categoria of [...categorias].sort()) {
  if (existsSync(join(dist, 'material-gratuito', categoria, 'index.html'))) continue;
  reglas.push(`/material-gratuito/${categoria}/  /material-gratuito/${categoria.split('/')[0]}/  302!`);
}

// Productos de la tienda que no salen. Su carpeta de dist/tienda/ solo tiene su portada y las fotos de la galería.
const productos = datos.tienda ?? [];
for (const id of productos) {
  if (!existsSync(join(raiz, 'src', 'content', 'tienda', `${id}.md`))) {
    console.error(`src/data/bloqueados.json nombra un producto de la tienda que no existe: ${id}`);
    process.exit(1);
  }
  const carpeta = join(dist, 'tienda', id);
  if (existsSync(join(carpeta, 'index.html'))) {
    console.error(`El producto «${id}» no debería salir y tiene ficha en dist/: revisa src/lib/tienda.ts.`);
    process.exit(1);
  }
  if (existsSync(carpeta)) {
    rmSync(carpeta, { recursive: true, force: true });
    borrados++;
  }
  reglas.push(`/tienda/${id}/  /tienda/  302!`);
}

appendFileSync(
  join(dist, '_redirects'),
  `# Material bloqueado hasta que se revise (src/data/bloqueados.json, ${datos.actualizado})\n${reglas.join('\n')}\n`,
);
console.log(
  `Material bloqueado: ${ids.length} materiales y ${productos.length} productos de la tienda, ` +
    `${borrados} archivos o carpetas quitados de dist/ y ${reglas.length} redirecciones.`,
);
