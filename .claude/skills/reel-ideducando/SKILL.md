---
name: reel-ideducando
description: Hacer o cambiar un reel de IdEducando (vídeo vertical corto para Instagram, TikTok o Pinterest) con la voz de la seño de ElevenLabs, subtítulos palabra a palabra, escenas animadas con la marca y la música de fondo que aprobó José. Úsala siempre que pidan un reel, un vídeo corto o un vídeo para redes de IdEducando, o retocar uno ya hecho (la música, la voz, una escena o una frase).
---

# Reels de IdEducando

Con esta skill sale un reel igual que «Presentación», «Somos IdEducando» y «¿Lo necesitas montado?» sin tener que
mirar cómo se hizo cada uno. José lo pidió así el 02/12/2026: «con el mismo formato, la misma canción y la misma música
de fondo, todo igual». Un reel nuevo lleva unos 30 minutos de trabajo y unos 1.800 créditos de ElevenLabs.

Carpetas de la skill:

- `plantilla/`: `estilos.css` y `biblioteca.js` (lo común a todos los reels), `index.html` (las escenas, lo único que
  se escribe en cada reel) y `guion.py`.
- `herramientas/`: `preparar.sh`, `alinear.py`, `capturar-web.cjs`, `muestras.cjs`, `grabar.cjs` y `mezclar.py`.
- `musica/musica-1.mp3`: la música de fondo de todos los reels (ElevenLabs, 90 s, tipo cole).
- `ejemplos/`: el guion y las escenas de cada reel terminado. Sirven para copiar escenas y para rehacer un reel.

## El formato que no cambia

| Pieza | Cómo es |
| --- | --- |
| Vídeo | 1080 × 1920 px, 30 fotogramas por segundo, H.264 con audio AAC. Entre 45 y 75 s. |
| Voz | ElevenLabs, modelo `eleven_v4`, voz «Carlota – Playful Educator» (`voice_id` `ODQQw99uvxi7piSglbBJ`), el guion entero de una vez. |
| Subtítulos | Arriba, palabra a palabra, Atkinson Hyperlegible Bold de 70 px; las palabras clave con el subrayador amarillo. |
| Escenas | Debajo de los subtítulos, con los colores, las letras y los dibujos propios de la marca, sobre fondo crema con manchas suaves. |
| Firma | El símbolo y «@ideducando» debajo de las escenas, siempre a la vista. |
| Final | El lema «Cada peque, una idea.» en grande y después el cierre con ideducando.es. En los últimos 0,6 s vuelve el primer fotograma: el reel se ve en bucle. |
| Música | `musica-1.mp3` con los niveles de `mezclar.py`: 1 s de música sola al empezar, unos 10 dB por debajo de la voz mientras habla y 1,5 s de música sola al final. |
| Entrega | El vídeo completo y una copia «(ligero)» de menos de 10 MB, que es la que se manda. |

Siglas: LUFS mide la sonoridad tal como la oye una persona (Instagram y TikTok trabajan a unos -14 LUFS); dB es la
diferencia de nivel entre dos sonidos (10 dB menos se oye como la mitad de fuerte); dBTP es el pico real de la señal.

## Reglas de contenido

Se repasan antes de escribir el guion y otra vez con las muestras.

- El nombre siempre es «IdEducando», con la I y la E en mayúscula. El lema es «Cada peque, una idea.». La web,
  ideducando.es (la voz la lee bien así).
- Precios, solo los de lo que está a la venta en la tienda, tal como salen en su ficha (José, 09/12/2026: «Fiestas
  sin sobresaltos», el PDF a 2,50 € y montado a 5,95 € más el envío). Sin precio tachado. El montaje del material
  gratuito se pide escribiendo, sin cifras.
- Montado (José, 02/12/2026): se monta con los pictogramas que elija cada persona y se cobra el trabajo de
  montarlo (imprimir, plastificar, encuadernar, poner anillas y velcro, enviar), como hace una copistería. Los
  pictogramas de ARASAAC no se venden nunca. En los reels y en redes (José, 04/12/2026) se dice que lo montamos
  «con los pictogramas que tú decidas» y, siempre que se hable del montaje, que «los pictogramas de ARASAAC son
  gratis y no se pueden comercializar», en la voz y en el texto del post. RORESMO no se nombra. En las escenas solo
  salen dibujos propios de la biblioteca. Lo gratuito sigue gratis.
- RORESMO, nuestros pictogramas, es un trabajo en construcción: no sale en los reels hasta que José lo diga. Lo dijo
  para «Fiestas sin sobresaltos» (09/12/2026), que enseña su versión con RORESMO; en los demás reels sigue sin salir.
- Si el reel enseña páginas o portadas con pictogramas de ARASAAC (capturas de la web o del material), el texto
  del post lleva su crédito, porque su licencia (CC BY-NC-SA) lo exige: «Los símbolos pictográficos utilizados son
  propiedad del Gobierno de Aragón y han sido creados por Sergio Palao para ARASAAC (https://arasaac.org), que los
  distribuye bajo Licencia Creative Commons BY-NC-SA.» Va solo en el texto del post, nunca en la voz ni en las escenas.
- Sin fotos de peques ni nombres o caras del equipo: solo dibujos propios.
- Etiqueta de IA (21/12/2026: José dijo que sí para el reel de Navidad y Local la dejó como regla en «Redes»): los
  reels con voz de ElevenLabs, la de Carlota o la voz clonada de Marta, salen con la etiqueta de contenido hecho con
  IA. La [ayuda de Instagram](https://help.instagram.com/761121959519495) la pide para el audio que suena real y está
  hecho con IA, y sin ella Instagram no recomienda el reel a gente nueva. En Metricool es la casilla «Contenido
  generado por IA»; los pasos para Metricool y para Instagram están en «Redes», en «Reglas». Los dibujos propios no
  la necesitan.
- Cifras contadas el mismo día: `ls src/content/materiales | wc -l` antes de decir «más de 60 materiales».
- Lo que cuesta dinero (un regalo en los pedidos, un envío pagado por IdEducando) se habla antes con Carlos
  (puerta P0: todo gasto, registro o asunto legal pasa antes por Carlos). Si el guion lo promete, avísalo al
  entregar el reel.
- Estilo de José en el guion: frases cortas, castellano de España, sin «no es X, sino Y», sin enumeraciones de tres
  para dar fuerza y sin raya larga.

## Paso a paso

### 1. Prepara la carpeta

En la web hace falta `npm install` (las letras salen de `node_modules/@fontsource`). La carpeta de trabajo va en el
scratchpad de la sesión, nunca dentro del repositorio: los fotogramas, la voz y los vídeos no se suben.

```bash
bash .claude/skills/reel-ideducando/herramientas/preparar.sh "$SCRATCHPAD/reel-nombre"
# o partiendo de un reel ya hecho:
bash .claude/skills/reel-ideducando/herramientas/preparar.sh "$SCRATCHPAD/reel-nombre" lo-necesitas-montado
```

Copia la plantilla, las herramientas, la música, las letras, el símbolo y el logo. La primera vez crea el
Python para alinear la voz (`<scratchpad>/venv-reels`, con faster-whisper); tarda unos minutos.

### 2. Escribe el guion (`guion.py`)

`FRASES` es una lista de `(seccion, frase)`. Cada sección es una escena. Marcas:

- `*palabra*`: palabra clave, con subrayador (dos o tres por frase, las que se tienen que quedar).
- `palabra |`: corta ahí el subtítulo. Úsala para que ningún trozo parta mal la frase («más de 60 | materiales» no).
- `{se ve|se dice}`: si lo escrito y lo leído no coinciden. Con ElevenLabs casi nunca hace falta.

La sección `lema` sale en grande y no lleva subtítulo. `LOCUCION` es el mismo texto sin marcas, con las etiquetas
de tono de ElevenLabs: `[warmly]` al empezar, `[happy]` en las preguntas alegres y en el cierre, `[pause]` entre
secciones y `[short pause]` entre frases de la misma idea. Los números, en cifra (60, 100 %).

### 3. Boceto sin voz (opcional)

```bash
../venv-reels/bin/python alinear.py --boceto
```

Hace `datos.js` con tiempos estimados. Sirve para dibujar las escenas y enseñárselas a José antes de gastar créditos.

### 4. La voz con ElevenLabs

1. `mcp__ElevenLabs__creative_generate_speech` con `model_id` `eleven_v4`, `voice_id` `ODQQw99uvxi7piSglbBJ` y
   `prompt` = `LOCUCION`. Deja `generations_count` como viene (2 tomas): unos 900 créditos por toma de 55 s.
   Nunca se repite la llamada para reintentar: cobra otra vez.
2. `mcp__ElevenLabs__creative_get_flow_run_status` con el `flow_id` y los `session_ids`, cada `poll_after_seconds`,
   hasta `all_completed`.
3. Descarga cada toma de `media[].url`: `curl -sS -o toma-1.mp3 "<url>"` (y `toma-2.mp3`).
4. Elige: `../venv-reels/bin/python alinear.py --comparar toma-1.mp3 toma-2.mp3`. Gana la de más letras casadas
   (el 02/12, 99,7 % frente a 98,4 %).

Para cambiar una sola frase de un reel hecho, genera solo esa frase con la misma voz y pégala en la toma vieja,
cortando en los silencios de antes y de después, con sus mismas pausas e igualando el volumen. Así se hizo la v2 del
montado: 91 créditos por toma de una frase de 5 s, frente a unos 900 de la locución entera. Después se alinea la
locución nueva entera (paso 5).

### 5. Alinea

```bash
../venv-reels/bin/python alinear.py toma-1.mp3
```

Saca `voz.wav`, `linea.json` y `datos.js`. Tiene que terminar con «Palabras casadas … N/N». Revisa en la lista que
los cortes `|` y los subrayados caen donde tocan. Whisper oye «ibeducando» por «ideducando»: es normal, el casado
letra a letra lo arregla.

### 6. Capturas de la web (si el reel la enseña)

Siempre frescas, de la web publicada:

```bash
node capturar-web.cjs inicio=/ ficha=/material-gratuito/agenda-visual-semanal/ \
  --medir='[data-montado-abrir]' --pulsar='[data-montado-abrir]' --tras=formulario
```

Salen `recursos/web-<nombre>.jpg` (780 px de ancho) y, con `--medir`, la posición del elemento en
`recursos/capturas.json`, para poner encima un foco o un toque. Cierra la ventana de bienvenida y bloquea Umami.

### 7. Escenas (`index.html`)

Solo se escriben las escenas; todo lo demás está en `biblioteca.js`. Cada escena:

```js
escena(F(2).i - 0.25, F(2).f + 0.3, (el) => {
  const gratis = chip(el, 'Gratis', 'amarillo');          // se crean las piezas una vez
  const tGra = T(2, 'gratis');                             // segundo en que se dice
  return (t, a, b) => {                                    // y se colocan en cada fotograma
    pon(gratis, { x: 400, y: 120, ...sale(t, tGra - 0.05), r: -4 });
  };
});
```

- `escena(desde, hasta, construir)`: `encadena()` alarga cada escena hasta la siguiente con 0,2 s de fundido.
  La primera es `escena(0, …)` y tiene que estar completa en el fotograma 0. La última llega a `D + 1` y en
  `D - 0.6` vuelve a `POS_AGENDA` (bucle). El archivo termina con `arranca();`.
- `F(n)`: frase n (`.i` inicio, `.f` fin). `T(n, 'palabra')`: segundo en que se dice la primera palabra de la
  frase n que contiene ese texto, sin tildes ni mayúsculas; si no la encuentra, avisa con un error.
- `pon(el, { x, y, s, r, o })`: posición en px dentro de la zona de escenas, escala, giro en grados y opacidad.
  `sale(t, segundo)` devuelve `{ s, o }` para que algo aparezca con rebote y se quede.
- Movimiento: `aparece`, `salida`, `suave`, `prog`, `mezcla`, `clamp` y `flota(t, i)` (vaivén suave).
- Piezas: `bloque(el, '<span>Título</span><small>Detalle</small>', 'verde', icono)`, `chip(el, texto, color)`,
  `crea('div', 'pastilla', el, html)`, `crea('div', 'titular', el, '+60')`, `crea('div', 'boton-web', el, html)`
  (el botón de la web), `dibujo(el, svg, ancho, alto)`, `agenda(el, ancho)`, `tablero(el, piezas)`,
  `relojVivo(el, tam)`, `telefono(el, 'ficha')` con `desplaza(img, y)` y `velcro('rugoso' | 'suave')`.
- Dibujos propios: `ICONOS` (sol, mochila, manzana, libro, pelota, lapiz, paleta, musica, gota, luna, casa, plato),
  `SVG` (plastificadora, tijeras, descarga, regalo, check) y `MAS` (pregunta, imprimir, encuadernar, anillas,
  cajaCerrada, cajaFondo y cajaFrente, furgoneta, cole, centro, corazon, escudo, rayo, sobre, hoja, destello, manos).
  La caja abierta son dos capas: lo que sale de la caja va entre `cajaFondo` y `cajaFrente`.
- Colores: `var(--azul)`, `var(--verde)`, `var(--coral)`, `var(--morado)`, `var(--amarillo)`, `var(--naranja)`,
  `var(--marino)` y sus tintes claros `var(--azul-t)`… El verde y el coral no se usan para texto.

Medidas que no se tocan:

- Subtítulos: arriba, 960 × 300 px. Trozos de 7 palabras o 36 letras como mucho; se cortan solos en «. : ? ! » …»
  y en la coma a partir de la tercera palabra.
- Escenas: zona de 1080 × 900 px que empieza a 555 px del borde de arriba. La firma va a 1462 px y debajo no se
  pone nada: ahí Instagram enseña sus botones y el texto del post.
- Todo entre x = 30 y x = 1050: cada escena crece un 3,5 % mientras dura y lo que va pegado al borde se corta
  (pasó con «¡Montado!» y «Un pequeño detalle» el 02/12).
- Móvil: `telefono()` mide 470 × 900 px; su pantalla enseña 1546 px de la captura (`ESCALA` = 438/780).

### 8. Revisa con muestras

```bash
node muestras.cjs 0 3 7.5 12 16 20 …
```

Saca `muestra-<segundo>.jpg` y `hoja-muestras.jpg` con todas. Mira la hoja (con Read) y amplía las dudosas: nada
cortado en los bordes, nada pisado, cada palabra clave con su dibujo y «errores: ninguno».

### 9. Graba

```bash
node grabar.cjs "IdEducando - Nombre v1"
```

Unos 50 s para 55 s de vídeo. Sale `IdEducando - Nombre v1.mp4`, solo con voz.

### 10. Música

```bash
python3 mezclar.py "IdEducando - Nombre v1.mp4" "IdEducando - Nombre v1 con música.mp4"
```

Tiene que decir que la música va unos 10 dB por debajo de la voz mientras se habla y que la copia ligera pesa
menos de 10 MB (si no, baja `LIGERO_KBPS`).

### 11. Comprueba y entrega

1. Saca 4 o 5 fotogramas de la copia ligera con ffmpeg (el segundo 0,5, alguno del medio y el último) y mide el
   primer segundo: tiene que sonar la música (unos -18 LUFS).
2. Manda la copia ligera a José con `SendUserFile` (`display: render`). Notion no admite archivos de más de
   5 MiB (megabytes binarios), así que el vídeo nunca va a Notion.
   **Antes de publicar, pasa por el grupo** (Lilia, 23/12/2026): José manda al grupo de WhatsApp del equipo el vídeo,
   el texto del post y la fecha. No se programa ni se publica nada sin que lo hayan visto.
3. En Notion, en «Redes: plan y publicaciones» (`4294efdd3bef81409222dba277be5d57`): el texto del post, el texto
   alternativo (lo que se ve, escena a escena), los hashtags y la fecha propuesta. Como mucho 5 hashtags: es lo
   que pone la ayuda de Metricool para Instagram.
4. En «Coordinación: Nube y Local» (`4214efdd3bef819794a2ca76f85ed5bf`): la petición a IdEducando LOCAL para
   programarlo en Metricool (cuenta de Lilia, marca IdEducando), con la casilla «Contenido generado por IA»
   encendida, cuando José dé el visto bueno. Nube no puede
   escribir a Local de otra forma. El vídeo le llega a Local cuando José lo descarga en su ordenador o lo sube al
   chat de Local. Metricool tiene «Publicar ahora» y no da hueco para el texto alternativo de los reels: ese texto
   se queda en Notion (Local, 04/12).
5. Guarda `guion.py` e `index.html` del reel en `ejemplos/<nombre>/` en un PR: así el reel se puede rehacer.

## Historial y decisiones de José

| Reel | Versiones | De qué va |
| --- | --- | --- |
| «Presentación» | v1 y v2 (25/11), v3 (26/11, «Y si lo necesitas montado…»), con música v2 (02/12) | La agenda visual montada en una hora, paso a paso. 73 s. |
| «Somos IdEducando» | v1 y v2 (25/11), v3 y v4 (26/11: montado y RORESMO), con música (26/11) | La web por dentro: catálogo, necesidades, Mi mochila, consejos, tienda. |
| «¿Lo necesitas montado?» | v1 y v2 (02/12; v2: «con los pictogramas de tu elección») | Gratis en la web o montado y enviado a casa, al cole o al centro. Ejemplo en `ejemplos/lo-necesitas-montado`. |
| «Carta de deseos» | v1 y v2 (04/12; v2: la campana de notificaciones al final). Publicado en Instagram el 04/12 a las 23:10 | La carta de deseos de la web, con sus tres niveles y sus 44 deseos, gratis siempre. Enseña páginas del PDF, con el crédito de ARASAAC en el texto del post. 55 s. Ejemplo en `ejemplos/carta-de-deseos`. |
| «Fiestas sin sobresaltos» | v1 a v4 (09/12): v2, la versión de pago con RORESMO; v3, presenta RORESMO; v4, ya a la venta | La historia social, la agenda, el plan de descanso y las tarjetas de la fiesta del cole, con pictogramas 3D propios; al final, los precios y cómo comprarlo en el móvil. 73 s. Ejemplo (v4) en `ejemplos/fiestas-sin-sobresaltos`, con `capturar-local.cjs`. |
| «Carta de deseos en mayúsculas» | v1 (17/12) | La carta de deseos, ahora también en mayúsculas y en su propio documento, «pensando en todos». Enseña las dos portadas y la tarjeta «al parque» junto a «AL PARQUE». 45,6 s: la voz duraba 40 s y se le añadió medio segundo de silencio entre algunas frases (en los silencios de la toma, sin tocar las palabras) para llegar a 45 s. Ejemplo en `ejemplos/carta-de-deseos-mayusculas`. |
| «Navidad» | v1, v2 y v3 (20/12; v2: los dibujos en 3D; v3: la voz de Marta). Sale la v3 el jueves 24/12 a las 10:00, programada en Metricool y con la etiqueta de IA | La felicitación de Navidad que pidió Carlos: el árbol con el símbolo de la marca en la punta y la nieve, el año 2026, la carta de deseos en las clases y en las casas, las gracias a familias y docentes, el descanso en familia y la vuelta en enero con material nuevo. Enseña las dos portadas de la carta de deseos, con el crédito de ARASAAC en el texto del post; ideducando.es sale en el cierre sin leerlo. 45,4 s: la voz duraba 35,5 s (dos tomas de 313 créditos) y se alargaron los silencios entre frases, en los propios silencios de la toma, hasta 1,2 a 1,5 s. El último fotograma vuelve al primero con la nieve y las bolas en su sitio: cada copo cae un número entero de veces en D. En la v2, los dibujos son imágenes 3D (ver abajo), con la bombilla 3D de la marca en la punta del árbol y en el lema. La v3 tiene las mismas escenas con la voz de Marta: 45,2 s. Ejemplo en `ejemplos/navidad` (las escenas y el guion de la v2 y la v3 son los mismos). |
| «Apoyos visuales en casa» | v1 (22/12), publicada el 23/12 y eliminada el 24/12. v2 (24/12: un ejemplo de cada plantilla) | La guía para familias: en vacaciones se pasa más tiempo en casa (idea de Lilia). Enseña la portada y las páginas del PDF, y tarjetas recortadas del PDF en el hueco de cada plantilla: «Me visto» y «Parque» en «Primero y después», tres pasos en «Mi mañana», y «Pelota» y «Pompas» en «Elijo». Crédito de ARASAAC en el texto del post. Voz clonada de Marta: la toma 2 de dos de 338 créditos, con la frase de «Primero y después» de la toma 1, donde «vestirse» se oía mejor, y los silencios entre frases alargados. 50,7 s con la música. Ejemplo (v2) en `ejemplos/apoyos-visuales`. |

- 02/12: «no le has puesto ninguna música de fondo» → todos los reels llevan `musica-1.mp3`.
- 02/12: «La canción suena muy bajo y al principio no se escucha nada» → los niveles de `mezclar.py`: unos 10 dB
  por debajo de la voz al hablar, 5 LU en las pausas, 1 s de música sola al empezar y 1,5 s al final. Se queda
  por encima de la pauta de 20 dB de las WCAG (criterio 1.4.7, del nivel AAA; la web pide el nivel AA).
- 02/12: «el mismo formato… todo igual» → esta skill.
- 02/12 (v2 del montado): se monta «con los pictogramas de tu elección», sin nombrar RORESMO ni ARASAAC; el montaje
  se cobra como trabajo, igual que en una copistería, y ARASAAC no se vende nunca. RORESMO pasa a ser un trabajo en
  construcción. Sustituye a la idea del 26/11 de montar solo con RORESMO.
- 04/12: «mantén la regla con los pictogramas que esa persona decida mencionando que ARASAAC son gratis y no se
  puede comercializar» → «con los pictogramas que tú decidas» y, cada vez que se hable del montaje, «los pictogramas
  de ARASAAC son gratis y no se pueden comercializar», en la voz y en el texto del post. RORESMO sigue sin nombrarse.
  El ejemplo `ejemplos/lo-necesitas-montado` es la v2, de antes de esta regla: su guion no lleva esa frase.
- 02/12, envío: «envío rápido y seguro», sin nombrar empresa ni plazo hasta que se contrate un servicio.
- 04/12 (carta de deseos v2): al final, «Si no te quieres perder ninguno de nuestros materiales, dale a la campana
  de notificaciones» (José). Esa frase se generó aparte y se pegó en la toma vieja, como explica el paso 4.
- 20/12 (Navidad v2): «los dibujos que lleva, pónmelos dentro del word de los RORESMO para hacerlos también, porque se
  ven muy planos» → los 9 dibujos del reel que no había en 3D tuvieron su ficha en el Word de pendientes de RORESMO
  (repositorio privado, `generadores/roresmo/fichas-3d/reel-navidad/`), José los hizo con Google Flow y el resto salió
  de los pictogramas 3D que ya había. `recortar.py`, en esa misma carpeta, les quita el fondo blanco y deja los PNG con
  transparencia en `recursos/3d/` del reel. Las imágenes 3D nunca se suben al repositorio web. En redes no se nombra
  RORESMO.
- 20/12 (Navidad v3): «estaría guay hacerlo con la voz de Marta… con la voz de Marta de ElevenLabs» → la misma
  locución con su voz clonada (en la cuenta de ElevenLabs, con `voices_list_mine`), en lugar de Carlota: dos tomas
  de 313 créditos, `alinear.py --comparar` y los silencios alargados como en la v1. «Reel sale el último» (José): sale
  la v3, y la fecha la deciden José y el equipo. Para otro reel, la voz sigue siendo Carlota salvo que José diga otra.
- 21/12 (Navidad v3): sale con Metricool el jueves 24/12 a las 10:00, solo en Instagram, con la casilla «Contenido
  generado por IA» encendida (José, en el chat de Local) → desde entonces, todos los reels con voz de ElevenLabs
  llevan esa etiqueta (ver «Reglas de contenido»).
- 22/12 («Apoyos visuales en casa»): «Sí, haz el vídeo de apoyos visuales» (José), con el guion del 21/12 y la voz
  de Marta → sale el 23/12 con el material, en Instagram y con la etiqueta de IA.
- 24/12 («Apoyos visuales en casa», v2): Lilia y Marta pidieron quitar «Elegid una plantilla y usadla siempre igual»,
  porque las tres plantillas son materiales complementarios, y poner un ejemplo de cada una → guion y texto nuevos,
  aprobados en el grupo. En Instagram se puede cambiar el texto de un reel publicado, pero no el vídeo: se sube otro. El
  viejo se archiva desde la app del móvil (desde el navegador solo se puede eliminar); José eligió eliminarlo.
- 09/12 («Fiestas sin sobresaltos»): «no es gratis, va con RORESMO… Ese material no debe llevar Arasaac» (v2) → el
  reel enseña la versión de pago: ni ARASAAC, ni «gratis», ni su crédito en el post. En la v3, José decidió nombrar
  RORESMO en este reel. En la v4, «ponerlo como que ya está disponible en nuestra tienda» y «la ruta de cómo tienen
  que hacer para comprarlo» → los precios con IVA, como en la ficha (el PDF, 2,50 €, y montado, 5,95 € más 8,20 € de
  envío por Correos), «Precio de lanzamiento» solo en pantalla y los tres pasos en el móvil: entra en ideducando.es,
  pulsa «Tienda» y elige PDF o montado. Como la tienda aún no estaba publicada, las capturas salieron de la web
  construida en local (`npm run build`, `dist/` servida en el puerto 4329 y `capturar-local.cjs`). Para no pasar de
  75 s, salió la frase del cartel de la entrada; las dos frases nuevas se generaron aparte y se pegaron detrás del lema.

## Si algo falla

- `require('playwright')` no se encuentra (en Local): ejecuta los `.cjs` con `NODE_PATH=<web>/node_modules`.
- Letras raras (con remates): faltan los `.woff2` en `recursos/letras`; haz `npm install` en la web y repite el paso 1.
- `T()` da error: esa palabra no está en esa frase (las comas cuentan; las tildes y mayúsculas, no).
- Se ve una barra «|» en el subtítulo: el corte va delante de una palabra que empieza por comillas («). Quita las
  comillas de la frase en `FRASES` (la locución las puede llevar) y vuelve a alinear; el subrayado ya marca el título.
- Un subrayado se alarga a las palabras siguientes: la palabra clave termina en un signo raro; ciérrala antes
  (`*velcro*…` funciona desde el 02/12).
- La ventana de bienvenida sale en la captura: `capturar-web.cjs` pulsa Escape; si cambia, ciérrala con un clic.
