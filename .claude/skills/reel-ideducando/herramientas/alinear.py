# Casa la locución de ElevenLabs con el guion (guion.py de la carpeta del reel), palabra a palabra.
#
#   python alinear.py toma-1.mp3                          → voz.wav, linea.json y datos.js
#   python alinear.py --comparar toma-1.mp3 toma-2.mp3    → qué toma se ajusta mejor al guion
#   python alinear.py --boceto                            → datos.js con tiempos estimados y sin voz
#
# voz.wav lleva 0,1 s de entrada y 0,9 s de cola. linea.json y datos.js (window.LINEA) tienen cada frase y cada
# palabra tal como se ven en pantalla, con su segundo de inicio y de fin: de ahí salen los subtítulos y T(n, palabra).
# El modo boceto sirve para dibujar las escenas antes de gastar créditos de ElevenLabs.
#
# Oye la voz con faster-whisper (modelo «small»), que funciona en el propio ordenador: el audio no sale de aquí.
# La primera vez descarga el modelo. Se ejecuta con el Python que prepara preparar.sh:
#   ../venv-reels/bin/python alinear.py toma-1.mp3
import difflib, json, os, re, subprocess, sys, unicodedata
import numpy as np

sys.path.insert(0, os.getcwd())
from guion import FRASES  # noqa: E402  (el guion de la carpeta del reel)

SR = 24000
ENTRADA, COLA = 0.1, 0.9


def fichas(texto):
    """Parte una frase en fichas: [{'ve': 'texto', 'dice': 'texto', 'clave': bool}]."""
    out, clave = [], False
    for trozo in re.findall(r'\{[^}]*\}|\*|[^\s*{}]+', texto):
        if trozo == '*':
            clave = not clave
            continue
        if trozo.startswith('{'):
            ve, dice = trozo[1:-1].split('|')
            k = clave or ve.startswith('*')
            out.append({'ve': ve.strip('*'), 'dice': dice, 'clave': k})
            continue
        # las marcas * pegadas a la palabra
        k0 = clave
        if trozo.startswith('*'):
            trozo = trozo[1:]
            k0 = clave = True
        fin = trozo.endswith('*') or bool(re.search(r'\*[.,:;!?»…]*$', trozo))
        limpio = trozo.replace('*', '')
        out.append({'ve': limpio, 'dice': limpio, 'clave': k0})
        if fin:
            clave = False
    # los signos sueltos («?», «,», la barra «|» de corte) se pegan a la palabra de antes y no se leen
    juntas = []
    for f in out:
        if juntas and not re.search(r'[\wáéíóúüñ0-9%]', f['ve'], re.I):
            juntas[-1]['ve'] += f['ve']
        else:
            juntas.append(f)
    return juntas


def norm(p):
    p = unicodedata.normalize('NFD', p.lower())
    p = ''.join(c for c in p if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9ñ]', '', p)


def texto_visible(texto):
    return re.sub(r'\s*\|', '', re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', texto)).replace('*', '')


_modelo = None


def oir(ruta):
    """Palabras que se oyen en un audio, con su segundo de inicio y de fin (faster-whisper)."""
    global _modelo
    import soundfile as sf
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    from math import gcd
    if _modelo is None:
        _modelo = WhisperModel('small', device='cpu', compute_type='int8')
    audio, sr = sf.read(ruta, dtype='float32')
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    if sr != 16000:
        g = gcd(sr, 16000)
        audio = resample_poly(audio, 16000 // g, sr // g).astype(np.float32)
    segs, _ = _modelo.transcribe(audio, language='es', word_timestamps=True)
    return [{'p': w.word.strip(), 'i': round(w.start, 3), 'f': round(w.end, 3)} for s in segs for w in s.words]


def a_wav(entrada, salida, sr):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', entrada, '-ac', '1', '-ar', str(sr), salida], check=True)


def guarda(linea, duracion):
    datos = {'duracion': round(duracion, 3), 'frases': linea}
    json.dump(datos, open('linea.json', 'w'), ensure_ascii=False, indent=1)
    open('datos.js', 'w').write('window.LINEA = ' + json.dumps(datos, ensure_ascii=False) + ';\n')


def comparar(tomas):
    guion = ''.join(norm(w) for _, t in FRASES for w in texto_visible(t).split())
    for toma in tomas:
        a_wav(toma, '/tmp/comparar-toma.wav', 16000)
        oido = ''.join(norm(p['p']) for p in oir('/tmp/comparar-toma.wav'))
        casadas = sum(b.size for b in difflib.SequenceMatcher(a=guion, b=oido, autojunk=False).get_matching_blocks())
        print(f'{toma}: {casadas}/{len(guion)} letras casadas ({100 * casadas / len(guion):.1f} %)')


def boceto():
    """Tiempos estimados: 2,8 palabras por segundo, 0,35 s entre frases y 0,8 s entre secciones."""
    t, linea, anterior = ENTRADA, [], None
    for n, (seccion, texto) in enumerate(FRASES):
        if anterior is not None:
            t += 0.8 if seccion != anterior else 0.35
        anterior = seccion
        palabras = []
        for f in fichas(texto):
            d = 0.12 + 0.045 * len(norm(f['ve']))
            palabras.append({'ve': f['ve'], 'clave': f['clave'], 'i': round(t, 3), 'f': round(t + d, 3)})
            t += d + 0.06
        linea.append({'n': n, 'seccion': seccion, 'texto': texto_visible(texto), 'i': palabras[0]['i'],
                      'f': palabras[-1]['f'], 'palabras': palabras})
    guarda(linea, t + COLA)
    print(f'Boceto sin voz: {len(linea)} frases · {t + COLA:.1f} s (estimado)')


def alinear(entrada):
    import soundfile as sf
    a_wav(entrada, 'locucion.wav', SR)
    audio, _ = sf.read('locucion.wav', dtype='float32')
    activo = np.where(np.abs(audio) > 0.01)[0]
    audio = audio[max(0, activo[0] - int(0.02 * SR)): activo[-1] + int(0.1 * SR)]
    audio = np.concatenate([np.zeros(int(ENTRADA * SR), np.float32), audio, np.zeros(int(COLA * SR), np.float32)])
    sf.write('voz.wav', audio, SR)
    D = len(audio) / SR

    guion, fs_por_frase = [], []  # guion: (frase, ficha, normalizado)
    for n, (seccion, texto) in enumerate(FRASES):
        fs = fichas(texto)
        fs_por_frase.append((seccion, texto, fs))
        for i, f in enumerate(fs):
            guion.append((n, i, norm(f['ve'])))
    oidas = oir('voz.wav')
    print('Se oye:', ' '.join(o['p'] for o in oidas))
    # Casado letra a letra: así «Descárgala» casa con «Descarga» + «la», y «1,5 cm» con «1» «,5» «centímetros»
    letras_g, dueno_g, letras_o, dueno_o = [], [], [], []
    for k, (_, _, nn) in enumerate(guion):
        for c in nn:
            letras_g.append(c); dueno_g.append(k)
    for k, o in enumerate(oidas):
        for c in norm(o['p']):
            letras_o.append(c); dueno_o.append(k)
    casan = {}
    for a, b, size in difflib.SequenceMatcher(a=letras_g, b=letras_o, autojunk=False).get_matching_blocks():
        for j in range(size):
            casan.setdefault(dueno_g[a + j], []).append(dueno_o[b + j])
    tiempos = [None] * len(guion)
    for k in range(len(guion)):
        ws = casan.get(k)
        # cuenta como casada si coincide al menos la mitad de sus letras
        if ws and len(ws) >= max(1, len(guion[k][2]) // 2):
            tiempos[k] = (oidas[min(ws)]['i'], oidas[max(ws)]['f'])
    casadas = sum(1 for x in tiempos if x)
    # las que no se reconocen se reparten entre sus vecinas, por número de letras
    conocidos = [i for i, x in enumerate(tiempos) if x]
    for i in range(len(tiempos)):
        if tiempos[i]:
            continue
        antes = max([c for c in conocidos if c < i], default=None)
        despues = min([c for c in conocidos if c > i], default=None)
        ini_ = tiempos[antes][1] if antes is not None else 0.0
        fin_ = tiempos[despues][0] if despues is not None else D
        hueco = [j for j in range(len(tiempos)) if (antes is None or j > antes) and (despues is None or j < despues)]
        letras = sum(max(1, len(guion[j][2])) for j in hueco)
        acum = ini_
        for j in hueco:
            paso = (fin_ - ini_) * max(1, len(guion[j][2])) / letras
            tiempos[j] = (acum, acum + paso); acum += paso
    # Whisper pega las pausas al principio de la palabra siguiente: se adelanta el inicio hasta que suena
    ventana = int(0.01 * SR)
    rms = np.sqrt(np.convolve(audio ** 2, np.ones(ventana) / ventana, mode='same'))
    umbral = max(0.012, float(np.percentile(rms, 60)) * 0.25)
    silencio = int(0.15 * SR)
    for k, (i0, f0) in enumerate(tiempos):
        a0, b0 = int(i0 * SR), int(max(i0, f0 - 0.05) * SR)
        tramo = rms[a0:b0] > umbral
        if not len(tramo) or not tramo.any():
            continue
        # si dentro de la palabra hay un silencio de 0,15 s o más, la palabra empieza cuando acaba ese silencio
        inicio, callado = int(np.argmax(tramo)), 0
        for j in range(inicio, len(tramo)):
            if not tramo[j]:
                callado += 1
            else:
                if callado >= silencio:
                    inicio = j
                callado = 0
        tiempos[k] = (round(i0 + inicio / SR, 3), f0)
    linea, k = [], 0
    for n, (seccion, texto, fs) in enumerate(fs_por_frase):
        palabras = []
        for f in fs:
            ini, fin = tiempos[k]; k += 1
            palabras.append({'ve': f['ve'], 'clave': f['clave'], 'i': round(ini, 3), 'f': round(fin, 3)})
        linea.append({'n': n, 'seccion': seccion, 'texto': texto_visible(texto), 'i': palabras[0]['i'],
                      'f': palabras[-1]['f'], 'palabras': palabras})
        print(f"{n:02d} {seccion:11s} {palabras[0]['i']:6.2f}-{palabras[-1]['f']:6.2f}  " +
              ' '.join(('[' + p['ve'] + ']' if p['clave'] else p['ve']) for p in palabras))
    guarda(linea, D)
    print(f'Palabras casadas con lo que se oye: {casadas}/{len(guion)} · duración {D:.2f} s')
    if casadas < len(guion):
        print('AVISO: hay palabras sin casar. Mira si la voz se saltó o cambió algo y, si hace falta, usa la otra toma.')


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--comparar':
        comparar(sys.argv[2:])
    elif len(sys.argv) > 1 and sys.argv[1] == '--boceto':
        boceto()
    elif len(sys.argv) == 2:
        alinear(sys.argv[1])
    else:
        sys.exit(__doc__ or 'Uso: python alinear.py toma.mp3 | --comparar toma-1.mp3 toma-2.mp3 | --boceto')
