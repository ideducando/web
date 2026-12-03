// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { rehypeSinEnlacesBloqueados } from './src/lib/enlaces-bloqueados.mjs';

// Dirección pública de la web. Se publica en Netlify, en la raíz (decisión de José, 15/10/2026).
// Al construir, Netlify da la dirección: URL es la principal (www.ideducando.es desde el
// 15/10/2026) y DEPLOY_PRIME_URL la de cada vista previa de un PR.
// Fuera de Netlify (en el ordenador o en la revisión automática) se usa www.ideducando.es.
const SITE =
  (process.env.CONTEXT === 'production' ? process.env.URL : process.env.DEPLOY_PRIME_URL) ??
  'https://www.ideducando.es';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  // La página para confirmar el boletín no va en el mapa para buscadores: solo sirve desde el correo.
  integrations: [sitemap({ filter: (pagina) => !pagina.includes('/boletin/') })],
  markdown: {
    // smartypants desactivado: no convierte guiones en rayas ni cambia las comillas.
    // Los enlaces del texto a material bloqueado hasta que se revise se quedan en texto (03/12/2026).
    processor: unified({ smartypants: false, rehypePlugins: [rehypeSinEnlacesBloqueados] }),
  },
  build: {
    format: 'directory',
  },
});
