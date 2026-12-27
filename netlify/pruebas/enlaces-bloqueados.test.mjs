// Los textos y el material bloqueado: los enlaces se quedan en texto y las recomendaciones se quitan enteras.
// npm test (también en cada PR).
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { limpiarTexto } from '../../src/lib/enlaces-bloqueados.mjs';

// Una lista de bloqueados de mentira: las pruebas no dependen de lo que esté bloqueado hoy.
const bloqueado = (href) => /\/(bloqueado|otro-bloqueado)\/?(?:[#?].*)?$/.test(href);

const convertir = async (markdown) => {
  const procesador = await createMarkdownProcessor({
    smartypants: false,
    rehypePlugins: [() => (arbol) => void limpiarTexto(arbol, bloqueado)],
  });
  return (await procesador.render(markdown)).code;
};

const A = '[Bloqueado](/material-gratuito/bloqueado/)';
const B = '[Otro bloqueado](/material-gratuito/otro-bloqueado/#como-montarlo)';
const V = '[Visible](/material-gratuito/visible/)';

describe('textos que enlazan con material bloqueado', () => {
  test('dentro de una frase, el enlace se queda en texto', async () => {
    const html = await convertir(`Si se repite, mira ${A} y ${V}.`);
    assert.match(html, /mira Bloqueado y <a href="\/material-gratuito\/visible\/">Visible<\/a>\./);
  });

  test('el punto de una lista que empieza por el enlace se quita, y los demás se quedan', async () => {
    const html = await convertir(`Para seguir:\n\n- ${A}: uno.\n- ${V}: dos.\n`);
    assert.doesNotMatch(html, /Bloqueado/);
    assert.match(html, /Para seguir:/);
    assert.equal(html.match(/<li>/g).length, 1);
  });

  test('si la lista se queda vacía, se van también su entrada y su título', async () => {
    const html = await convertir(`## Uso\n\nTexto.\n\n## Para seguir\n\nEstos ayudan:\n\n- ${A}: uno.\n- ${B}: dos.\n\n## Créditos\n\nFin.\n`);
    assert.doesNotMatch(html, /Para seguir|Estos ayudan|Bloqueado|<ul>/i);
    assert.match(html, /Uso[\s\S]*Texto\.[\s\S]*Créditos[\s\S]*Fin\./);
  });

  test('también cuando es el último apartado', async () => {
    const html = await convertir(`Texto.\n\n## Para seguir\n\n- ${A}: uno.\n`);
    assert.doesNotMatch(html, /Para seguir|<ul>/);
    assert.match(html, /Texto\./);
  });

  test('un título con más texto debajo se queda', async () => {
    const html = await convertir(`## Para seguir\n\n- ${A}: uno.\n\nY pregunta en tu cole.\n`);
    assert.match(html, /Para seguir/);
    assert.match(html, /Y pregunta en tu cole/);
    assert.doesNotMatch(html, /<ul>/);
  });

  test('«Con otros materiales» se quita solo si está bloqueado todo lo que enlaza', async () => {
    const todos = await convertir(`- **En pareja**: jugad.\n- **Junto con otros materiales**: ${A} y ${B}.\n`);
    assert.doesNotMatch(todos, /otros materiales/);
    assert.match(todos, /En pareja/);
    const alguno = await convertir(`- **Con otros materiales**: ${A} y ${V}.\n`);
    assert.match(alguno, /Con otros materiales/);
    assert.match(alguno, /href="\/material-gratuito\/visible\/"/);
    assert.doesNotMatch(alguno, /href="\/material-gratuito\/bloqueado\/"/);
  });

  test('un paso o una idea que nombra un material no se pierde', async () => {
    const html = await convertir(`1. Pon la ${A} a la vista.\n2. **Si no habla**: que use ${B}.\n`);
    assert.equal(html.match(/<li>/g).length, 2);
    assert.match(html, /Pon la Bloqueado a la vista/);
  });

  test('sin nada bloqueado, el texto no cambia', async () => {
    const texto = `## Para seguir\n\nMira:\n\n- ${V}: uno.\n- **Con otros materiales**: ${V}.\n`;
    const sin = await (await createMarkdownProcessor({ smartypants: false })).render(texto);
    assert.equal(await convertir(texto), sin.code);
  });
});

test('la web se construye sin reutilizar textos ya convertidos', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  assert.match(scripts.build, /^astro build --force /);
});
