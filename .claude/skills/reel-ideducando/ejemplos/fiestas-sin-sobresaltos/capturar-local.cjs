// Capturas de la web construida en local (la tienda aún no está publicada) para el móvil del reel v4.
// 390 px de ancho a doble densidad (780 px). Mide varios elementos (px de la imagen, ya al doble).
const { chromium } = require('playwright');
const fs = require('fs');
const WEB = 'http://localhost:4329';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-ES' });
  await ctx.route(/umami/, (r) => r.abort());
  const p = await ctx.newPage();
  const medidas = {};
  const caja = (sel, n = 0) => p.evaluate(([s, n]) => {
    const el = document.querySelectorAll(s)[n];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round((r.left + scrollX) * 2), y: Math.round((r.top + scrollY) * 2), w: Math.round(r.width * 2), h: Math.round(r.height * 2) };
  }, [sel, n]);
  const abre = async (ruta) => {
    await p.goto(WEB + ruta, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(700);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(400);
  };
  const foto = async (nombre, alto = 5200) => {
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.screenshot({ path: `recursos/web-${nombre}.jpg`, type: 'jpeg', quality: 90, fullPage: true, clip: { x: 0, y: 0, width: 390, height: Math.min(total, alto / 2) } });
    console.log(`recursos/web-${nombre}.jpg`);
  };
  // 1. La portada de la web, arriba
  await abre('/');
  medidas.inicio = { menu: await caja('[data-boton-menu]') };
  await foto('inicio', 1700);
  // 2. Con el menú abierto: dónde está «Tienda»
  await p.click('[data-boton-menu]');
  await p.waitForTimeout(600);
  medidas.menu = { tienda: await caja('#menu-principal a[href$="/tienda/"]') };
  await p.screenshot({ path: 'recursos/web-menu.jpg', type: 'jpeg', quality: 90 });
  console.log('recursos/web-menu.jpg');
  // 3. La tienda, con la tarjeta de «Fiestas sin sobresaltos»
  await abre('/tienda/');
  medidas.tienda = { tarjeta: await caja('.producto__tarjeta') };
  await foto('tienda', 5200);
  // 4. La ficha: el recuadro de compra y sus dos botones
  await abre('/tienda/fiestas-sin-sobresaltos/');
  medidas.ficha = { compra: await caja('.compra'), pdf: await caja('.compra__boton', 0), montado: await caja('.compra__boton', 1) };
  await foto('ficha', 9000);
  fs.writeFileSync('recursos/capturas-v4.json', JSON.stringify(medidas, null, 1));
  console.log(JSON.stringify(medidas));
  await b.close();
})().catch((e) => { console.error('ERROR', e.message); process.exit(1); });
