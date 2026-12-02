// Capturas de la web publicada para el móvil de los reels: 390 px de ancho a doble densidad (780 px), recortadas
// por arriba. Cierra la ventana de bienvenida con Escape y bloquea el contador de visitas (Umami) para no sumar
// visitas falsas a las estadísticas.
//
//   node capturar-web.cjs inicio=/ ficha=/material-gratuito/agenda-visual-semanal/
//   node capturar-web.cjs ficha=/material-gratuito/agenda-visual-semanal/ --medir='[data-montado-abrir]' \
//        --pulsar='[data-montado-abrir]' --tras=formulario
//
// Sale recursos/web-<nombre>.jpg (y recursos/web-<tras>.jpg con lo pulsado abierto). Con --medir, apunta en
// recursos/capturas.json dónde está ese elemento en la imagen (px de la imagen, ya al doble), para animar encima.
// --alto: alto de la imagen recortada en px de la imagen (5200 por defecto; la pantalla del móvil enseña 1546).
const { chromium } = require('playwright');
const fs = require('fs');
const WEB = 'https://www.ideducando.es';
const args = process.argv.slice(2);
const opcion = (n) => (args.find((a) => a.startsWith(`--${n}=`)) || '').slice(n.length + 3) || null;
const paginas = args.filter((a) => !a.startsWith('--')).map((a) => a.split('='));
const ALTO = Number(opcion('alto') || 5200);
const medir = opcion('medir'), pulsar = opcion('pulsar'), tras = opcion('tras');
(async () => {
  fs.mkdirSync('recursos', { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-ES' });
  await ctx.route(/umami/, (r) => r.abort());
  const p = await ctx.newPage();
  const medidas = fs.existsSync('recursos/capturas.json') ? JSON.parse(fs.readFileSync('recursos/capturas.json', 'utf8')) : {};
  const caja = (sel) => p.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round((r.left + scrollX) * 2), y: Math.round((r.top + scrollY) * 2), w: Math.round(r.width * 2), h: Math.round(r.height * 2) };
  }, sel);
  const foto = async (nombre) => {
    const alto = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.screenshot({ path: `recursos/web-${nombre}.jpg`, type: 'jpeg', quality: 90, fullPage: true,
      clip: { x: 0, y: 0, width: 390, height: Math.min(alto, ALTO / 2) } });
    console.log(`recursos/web-${nombre}.jpg`);
  };
  for (const [nombre, ruta] of paginas) {
    await p.goto(WEB + ruta, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(700);
    await p.keyboard.press('Escape'); // la ventana de bienvenida de la portada
    await p.waitForTimeout(400);
    const mide = async (n) => { const m = medir ? await caja(medir) : null; if (m) medidas[n] = { [medir]: m }; };
    await mide(nombre);
    await foto(nombre);
    // se pulsa solo en la página que tiene ese elemento (la portada, por ejemplo, no tiene el botón del montado)
    if (pulsar && tras && (await p.$(pulsar))) {
      await p.click(pulsar);
      await p.waitForTimeout(700);
      await mide(tras);
      await foto(tras);
    }
  }
  fs.writeFileSync('recursos/capturas.json', JSON.stringify(medidas, null, 1));
  if (medir) console.log('medidas (px de la imagen):', JSON.stringify(medidas));
  await b.close();
})().catch((e) => { console.error('ERROR', e.message); process.exit(1); });
