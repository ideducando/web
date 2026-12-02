# Pone la música de fondo de los reels de IdEducando con los niveles que aprobó José (02/12/2026, «Presentación»
# con música, versión 2): la música se oye desde el primer segundo y va unos 10 dB por debajo de la voz mientras
# habla la seño; en las pausas sube (5 LU por debajo de la voz). Antes de la voz, 1 s de música sola con el primer
# fotograma quieto; al final, 1,5 s de música sola con el último fotograma quieto y fundido de 2,5 s.
# Mezcla normalizada a -14 LUFS con pico real de -2 dBTP (lo habitual en Instagram y TikTok).
#
#   python3 mezclar.py «vídeo solo con voz.mp4» «salida.mp4» [música.mp3]
#
# Sale el vídeo completo (crf 18, AAC 160 kb/s) y una copia «(ligero)» de menos de 10 MB (límite de subida de
# IdEducando LOCAL): dos pasadas a 920 kb/s y AAC 96 kb/s. Los tramos de voz se sacan de la propia pista del
# vídeo (no lleva música), por su nivel cada 20 ms.
import json, os, subprocess, sys, tempfile
import numpy as np

VIDEO, SALIDA = sys.argv[1], sys.argv[2]
MUSICA = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'musica-1.mp3')
SALIDA_LIGERA = SALIDA[:-4] + ' (ligero).mp4'
TMP = tempfile.mkdtemp(prefix='mezcla-')
SR = 48000
DEBAJO_DE_LA_VOZ = 5.0    # LU por debajo de la voz en las pausas, la entrada y el final (José: «suena muy bajo»)
BAJADA_AL_HABLAR = 6.5    # dB más mientras se habla: unos 10-11 dB por debajo de la voz
ENTRADA = 1.0             # s de música sola antes de la voz (primer fotograma quieto)
COLA = 1.5                # s de música sola al final (último fotograma quieto)
PAUSA_MINIMA = 0.9        # s: pausas más cortas cuentan como habla
SALIDA_FINAL = 2.5        # s de fundido al final
LIGERO_KBPS = '920k'      # vídeo de la copia ligera; con 60 s da unos 7,5 MB


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *args], check=True)


def lufs_raw(ruta):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', ruta,
                        '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True)
    return float([l for l in r.stderr.splitlines() if l.strip().startswith('I:')][-1].split()[1])


def rampa(x):
    x = np.clip(x, 0, 1)
    return 0.5 - 0.5 * np.cos(np.pi * x)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


duracion_original = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VIDEO],
                                         capture_output=True, text=True).stdout)
duracion = ENTRADA + duracion_original + COLA
n = int(round(duracion * SR))
ffmpeg('-i', VIDEO, '-vn', '-af', f'aresample={SR}', '-ac', '2', '-f', 'f32le', f'{TMP}/voz.f32')
ffmpeg('-i', MUSICA, '-af', f'aresample={SR}', '-ac', '2', '-f', 'f32le', f'{TMP}/musica.f32')
voz = np.fromfile(f'{TMP}/voz.f32', dtype=np.float32).reshape(-1, 2)
musica = np.fromfile(f'{TMP}/musica.f32', dtype=np.float32).reshape(-1, 2)
if len(musica) < n:
    print(f'AVISO: la música dura {len(musica) / SR:.1f} s y el vídeo {duracion:.1f} s: el final queda sin música')
voz = np.pad(voz, ((int(ENTRADA * SR), 0), (0, 0)))
voz = np.pad(voz, ((0, max(0, n - len(voz))), (0, 0)))[:n]
musica = np.pad(musica, ((0, max(0, n - len(musica))), (0, 0)))[:n]

# Tramos de voz: nivel cada 20 ms por encima de -45 dBFS.
paso = SR // 50
mono = voz.mean(axis=1)
tramas = len(mono) // paso
rms = np.sqrt(np.mean(mono[:tramas * paso].reshape(tramas, paso) ** 2, axis=1) + 1e-12)
habla = []
for i, h in enumerate(20 * np.log10(rms) > -45):
    if not h:
        continue
    a, b = i * paso / SR, (i + 1) * paso / SR
    if habla and a - habla[-1][1] < PAUSA_MINIMA:
        habla[-1][1] = b
    else:
        habla.append([a, b])
habla = [h for h in habla if h[1] - h[0] >= 0.15]
print('tramos de voz (s):', ', '.join(f'{a:.1f}-{b:.1f}' for a, b in habla))
print(f'última palabra: {habla[-1][1]:.2f} s · vídeo con entrada y cola: {duracion:.2f} s')

# Nivel base de la música respecto a la voz.
voz.astype(np.float32).tofile(f'{TMP}/tmp-voz.f32')
musica.astype(np.float32).tofile(f'{TMP}/tmp-mus.f32')
voz_lufs, musica_lufs = lufs_raw(f'{TMP}/tmp-voz.f32'), lufs_raw(f'{TMP}/tmp-mus.f32')
base = (voz_lufs - DEBAJO_DE_LA_VOZ) - musica_lufs
print(f'voz {voz_lufs:.1f} LUFS · música {musica_lufs:.1f} LUFS · ganancia base {base:+.1f} dB')

t = np.arange(n) / SR
curva = np.zeros(n)
for a, b in habla:
    bajar = rampa((t - (a - 0.33)) / 0.25)
    subir = 1 - rampa((t - (b + 0.10)) / 0.30)
    curva = np.minimum(curva, -BAJADA_AL_HABLAR * np.minimum(bajar, subir))
ganancia = 10 ** ((base + curva) / 20)
ganancia *= rampa(t / 0.3)
ganancia *= 1 - rampa((t - (duracion - SALIDA_FINAL)) / SALIDA_FINAL)
fondo = musica * ganancia[:, None]

mascara = np.zeros(n, dtype=bool)
for a, b in habla:
    mascara[int(a * SR):int(b * SR)] = True
print(f'mientras se habla, la música va {rms_db(voz[mascara]) - rms_db(fondo[mascara]):.1f} dB por debajo de la voz (RMS)')
print(f'entrada (0-{ENTRADA:.0f} s): música a {rms_db(fondo[:int(ENTRADA * SR)]):.1f} dBFS antes de normalizar')

mezcla = voz + fondo
mezcla.astype(np.float32).tofile(f'{TMP}/mezcla.f32')
raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', f'{TMP}/mezcla.f32']
r = subprocess.run(['ffmpeg', '-hide_banner', *raw, '-af', 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True)
medida = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
filtro = ('loudnorm=I=-14:TP=-2:LRA=11:linear=true:'
          f"measured_I={medida['input_i']}:measured_TP={medida['input_tp']}:measured_LRA={medida['input_lra']}:"
          f"measured_thresh={medida['input_thresh']}:offset={medida['target_offset']}")
relleno = f'tpad=start_duration={ENTRADA}:start_mode=clone:stop_duration={COLA}:stop_mode=clone'
ffmpeg(*raw, '-i', VIDEO, '-map', '1:v', '-map', '0:a', '-vf', relleno, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
       '-pix_fmt', 'yuv420p', '-af', f'{filtro},aresample={SR}', '-c:a', 'aac', '-b:a', '160k', '-ar', str(SR), '-ac', '2',
       '-movflags', '+faststart', '-shortest', SALIDA)
print('listo:', SALIDA)
ffmpeg('-i', SALIDA, '-c:v', 'libx264', '-preset', 'slow', '-b:v', LIGERO_KBPS, '-pass', '1', '-passlogfile', f'{TMP}/pase',
       '-pix_fmt', 'yuv420p', '-an', '-f', 'mp4', '/dev/null')
ffmpeg('-i', SALIDA, '-c:v', 'libx264', '-preset', 'slow', '-b:v', LIGERO_KBPS, '-pass', '2', '-passlogfile', f'{TMP}/pase',
       '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart',
       SALIDA_LIGERA)
tam = os.path.getsize(SALIDA_LIGERA) / 1e6
print(f'listo: {SALIDA_LIGERA} ({tam:.2f} MB{" · ¡PASA DE 10 MB! Baja LIGERO_KBPS" if tam >= 10 else ""})')
subprocess.run(['rm', '-rf', TMP])
