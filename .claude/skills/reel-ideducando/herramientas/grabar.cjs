// Graba el reel fotograma a fotograma (1080 × 1920, 30 por segundo) con varios navegadores a la vez y lo junta con
// la voz (voz.wav). Sale el vídeo solo con voz; la música la pone mezclar.py.
//   node grabar.cjs "IdEducando - Nombre v1"      → fotogramas/ y «IdEducando - Nombre v1.mp4»
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const FPS = 30, TRABAJADORES = 3;
const nombre = process.argv[2] || 'reel';
(async () => {
  fs.rmSync('fotogramas', { recursive: true, force: true });
  fs.mkdirSync('fotogramas');
  const b = await chromium.launch();
  const p0 = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p0.goto('file://' + path.resolve('index.html'));
  const D = await p0.evaluate(() => window.DURACION);
  await p0.close();
  const total = Math.ceil(D * FPS);
  const errores = [];
  const trabajo = async (k) => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => errores.push(e.message));
    await p.goto('file://' + path.resolve('index.html'));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    for (let f = k; f < total; f += TRABAJADORES) {
      await p.evaluate((t) => window.render(t), f / FPS);
      await p.screenshot({ path: `fotogramas/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
    }
  };
  const t0 = Date.now();
  await Promise.all([...Array(TRABAJADORES).keys()].map(trabajo));
  console.log(`${total} fotogramas en ${Math.round((Date.now() - t0) / 1000)} s · errores: ${errores.length ? errores : 'ninguno'}`);
  await b.close();
  if (errores.length) process.exit(1);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', 'fotogramas/f%05d.jpg', '-i', 'voz.wav',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2',
    '-movflags', '+faststart', '-shortest', `${nombre}.mp4`], { stdio: 'inherit' });
  console.log(`listo: ${nombre}.mp4 (solo voz; la música, con mezclar.py)`);
})().catch((e) => { console.error('ERROR', e.message); process.exit(1); });
