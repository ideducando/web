// Saca fotogramas sueltos (node muestras.cjs 0 2.9 7 …) y una hoja con todos, para revisar sin grabar el vídeo entero.
const { chromium } = require('playwright');
const path = require('path');
const { execFileSync } = require('child_process');
const tiempos = process.argv.slice(2).map(Number);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  await p.goto('file://' + path.resolve('index.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const archivos = [];
  for (const t of tiempos) {
    await p.evaluate((t) => window.render(t), t);
    const f = `muestra-${t.toFixed(1)}.jpg`;
    await p.screenshot({ path: f, type: 'jpeg', quality: 85 });
    archivos.push(f);
  }
  await b.close();
  console.log('errores:', errores.length ? errores : 'ninguno');
  // hoja: 6 columnas, cada fotograma a 270 × 480
  const py = `
import sys
from PIL import Image, ImageDraw
fs = sys.argv[1:]
cols = 6; w, h = 270, 480
filas = (len(fs) + cols - 1) // cols
hoja = Image.new('RGB', (cols * w, filas * (h + 26)), 'white')
d = ImageDraw.Draw(hoja)
for k, f in enumerate(fs):
    im = Image.open(f).resize((w, h))
    x, y = (k % cols) * w, (k // cols) * (h + 26)
    hoja.paste(im, (x, y + 26)); d.text((x + 6, y + 6), f.replace('muestra-', '').replace('.jpg', ' s'), fill='black')
hoja.save('hoja-muestras.jpg', quality=85)
`;
  execFileSync('python3', ['-c', py, ...archivos]);
})().catch((e) => { console.error('ERROR', e.message); process.exit(1); });
