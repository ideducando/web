// Genera los PDF del material gratuito y las portadas del catálogo.
//
// Uso (desde la carpeta herramientas):
//   npm install          (solo la primera vez)
//   npm run pdf          (todo)
//   npm run pdf -- agenda-visual-semanal   (solo un documento)
//   npm run pdf -- og-imagen               (solo la imagen para compartir)
//   npm run pdf -- pin-imagen              (solo el cartel vertical para Pinterest)
//   IDE_SOLO_PORTADAS=1 npm run pdf        (solo las portadas y las imágenes para redes, con los PDF que ya
//                                           hay: sirve cuando cambia el dibujo de la portada y no los PDF)
//
// Qué hace:
//   1. Abre cada documento HTML de pdf/ en Chromium y lo imprime como PDF etiquetado
//      (accesible para lectores de pantalla) en public/descargas/, con un marcador por título.
//   2. Saca una miniatura de la primera página.
//   3. Crea la portada de cada ficha del catálogo (1200 × 900 px) en public/portadas/.
//   4. Crea la imagen para compartir en redes (public/og-imagen.png), con el lema de src/data/sitio.json,
//      y el cartel vertical para Pinterest (public/pin-imagen.webp), que sale en la portada de la web:
//      Pinterest solo guarda imágenes verticales o cuadradas. Si cambia el lema, hay que rehacer las dos.
//   5. Rehace las fotos de la galería de cada ficha con vistas.mjs.

import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..');
const carpetaPdf = join(aqui, 'pdf');
// Para probar un PDF sin tocar la web: IDE_SALIDA=/otra/carpeta npm run pdf -- id.
// Deja el PDF en esa carpeta y no rehace portadas ni la imagen para redes.
const salidaAparte = process.env.IDE_SALIDA;
const soloPortadas = Boolean(process.env.IDE_SOLO_PORTADAS);
const descargas = salidaAparte ?? join(raiz, 'public', 'descargas');
const portadas = join(raiz, 'public', 'portadas');
// Carpeta temporal propia de cada ejecución: así se pueden generar varios documentos a la vez
// sin que una ejecución borre los archivos de otra.
const temporal = join(salidaAparte ?? aqui, `.temporal-${process.pid}-${Date.now()}`);
const sharp = createRequire(join(raiz, 'package.json'))('sharp');
const { parse: leerYaml } = createRequire(join(raiz, 'package.json'))('yaml');
const { hojaMontaje, tieneMontaje } = await import(pathToFileURL(join(raiz, 'src', 'lib', 'montaje.mjs')).href);

for (const carpeta of [descargas, portadas, temporal]) mkdirSync(carpeta, { recursive: true });

const fuentes = {
  outfit: pathToFileURL(join(raiz, 'node_modules/@fontsource/outfit/files/outfit-latin-700-normal.woff2')).href,
  outfit600: pathToFileURL(join(raiz, 'node_modules/@fontsource/outfit/files/outfit-latin-600-normal.woff2')).href,
  young: pathToFileURL(join(raiz, 'node_modules/@fontsource/young-serif/files/young-serif-latin-400-normal.woff2')).href,
  atkinson: pathToFileURL(
    join(raiz, 'node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2'),
  ).href,
};

/** Documentos que se imprimen. `antes` prepara el HTML si se genera a partir de datos. */
const DOCUMENTOS = [
  {
    id: 'guia-oposiciones-murcia-pt-infantil',
    asunto: 'Guía de las oposiciones de Maestros en la Región de Murcia para Pedagogía Terapéutica y Educación Infantil',
    palabras: 'oposiciones, Maestros, Región de Murcia, Pedagogía Terapéutica, Educación Infantil, programación',
  },
  {
    id: 'checklist-programacion-murcia',
    asunto: 'Lista de comprobación de la programación y del programa de intervención según la convocatoria de Murcia',
    palabras: 'oposiciones, programación didáctica, programa de intervención, anexo VI, Región de Murcia',
    antes: () => import('./pdf/checklist.mjs').then((m) => m.generarChecklist(raiz, carpetaPdf)),
  },
  {
    id: 'agenda-visual-semanal',
    asunto: 'Plantillas de agenda visual semanal, agenda del día y tablero de primero y después',
    palabras: 'agenda visual, pictogramas, TEA, anticipación, DUA, Infantil, Primaria',
  },
  {
    id: 'registro-observacion-abc',
    asunto: 'Hoja de registro de observación ABC: antecedente, conducta y consecuencia',
    palabras: 'registro ABC, observación, conducta, apoyo conductual positivo, Infantil, Primaria',
  },
  {
    id: 'tablero-comunicacion-basico',
    asunto:
      'Tablero de comunicación de vocabulario núcleo, primer tablero de 12 casillas y llavero de comunicación con pictogramas de ARASAAC, con guía de modelado y nota para las familias',
    palabras: 'comunicación aumentativa, SAAC, CAA, vocabulario núcleo, tablero de comunicación, pictogramas, ARASAAC, TEA, Infantil, Primaria',
  },
  {
    id: 'programa-intervencion-pt-ejemplo',
    asunto:
      'Programa de intervención de Pedagogía Terapéutica de ejemplo, modelo de la Región de Murcia, comentado con los indicadores del tribunal',
    palabras: 'oposiciones, Pedagogía Terapéutica, programa de intervención, unidades de actuación, PAP, Región de Murcia, anexo XXII',
  },
  {
    id: 'rincon-de-la-calma',
    asunto: 'Rincón de la calma: termómetro de emociones de cinco niveles, cartel, tarjetas de estrategias y plan de calma personal',
    palabras: 'rincón de la calma, regulación emocional, autorregulación, emociones, apoyo conductual positivo, Infantil, Primaria',
  },
  {
    id: 'cuento-lectura-facil-cole-nuevo',
    asunto: 'Cuento escrito con las pautas de lectura fácil para anticipar el primer día en un colegio nuevo, con versión para fotos del centro',
    palabras: 'lectura fácil, cuento adaptado, anticipación, acogida, cambio de colegio, TEA, pictogramas, Infantil, Primaria',
  },
  {
    id: 'kit-examen-oposiciones-murcia',
    asunto:
      'Kit de plantillas para preparar la oposición de Maestros en la Región de Murcia (Pedagogía Terapéutica e Infantil): guion de un folio, reloj del oral, caja de material auxiliar, hoja de simulacro, plan del escrito y lista para el día del examen',
    palabras: 'oposiciones, Maestros, Región de Murcia, Pedagogía Terapéutica, Educación Infantil, segunda prueba, primera prueba, guion, unidad didáctica, simulacro',
  },
  {
    id: 'dias-distintos-historias-sociales',
    asunto:
      'Seis historias sociales con pictogramas para anticipar un simulacro, una sustitución, una excursión, una fiesta, un recreo en clase y un cambio de horario, con plantilla, tarjetas para la agenda visual, guía y nota para las familias',
    palabras: 'historias sociales, narrativas sociales, anticipación, cambios de rutina, simulacro, agenda visual, lectura fácil, pictogramas, ARASAAC, TEA, Infantil, Primaria',
  },
  {
    id: 'pausas-activas-de-pie-y-sentados',
    asunto:
      'Pausas activas para todos: 24 cartas de movimiento con versión de pie y versión sentada para calmar, activar o concentrar, con cartel, dado, ruleta, guía para docentes y nota para las familias',
    palabras: 'pausas activas, movimiento en el aula, actividad física, inclusión, discapacidad motora, silla de ruedas, TDAH, TEA, DUA, Infantil, Primaria',
  },
  {
    id: 'tarjeta-cole-casa-tdah',
    asunto:
      'Tarjeta diaria cole-casa para el TDAH en versión visual para Infantil y para Primaria, con banco de 24 objetivos, menú de recompensas, registro y gráfica de progreso y apoyos de funciones ejecutivas',
    palabras: 'tarjeta diaria, daily report card, TDAH, cole-casa, familias, funciones ejecutivas, refuerzo positivo, apoyo conductual positivo, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'tren-de-las-silabas',
    asunto:
      'Juegos de conciencia fonológica con pictogramas de ARASAAC: tren de las sílabas con 40 tarjetas, parejas que riman, trenes de sonido inicial, hoja de seguimiento, guía para docentes y nota para las familias',
    palabras: 'conciencia fonológica, sílabas, rima, sonido inicial, prelectura, Audición y Lenguaje, TDL, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'kit-bienvenida-alumnado-recien-llegado',
    asunto:
      'Kit de bienvenida para el alumnado recién llegado que aún no habla castellano: tarjetas de comunicación en seis lenguas, frases para el docente, pasaporte del cole, palabra del día y carta para la familia, con guía para docentes',
    palabras: 'acogida, incorporación tardía, alumnado extranjero, recién llegados, interculturalidad, árabe, rumano, ucraniano, inglés, francés, pictogramas, ARASAAC, periodo de silencio, Infantil, Primaria',
  },
  {
    id: 'situacion-aprendizaje-3-anos-emociones',
    asunto:
      'Situación de aprendizaje para 3 años sobre las emociones, en 8 sesiones, con el Diseño Universal para el Aprendizaje y actividades en tres niveles: el grupo construye su rincón de la calma. Con conexión al currículo de Infantil de la Región de Murcia, evaluación, ajustes, imprimibles y nota para las familias',
    palabras: 'situación de aprendizaje, Educación Infantil, 3 años, emociones, rincón de la calma, DUA, multinivel, sesiones, Decreto 196/2022, Región de Murcia, oposiciones, pictogramas, ARASAAC',
  },
  {
    id: 'situacion-aprendizaje-4-anos-huerto',
    asunto:
      'Situación de aprendizaje para 4 años sobre las plantas y la alimentación saludable, en 8 sesiones, con el Diseño Universal para el Aprendizaje y actividades en tres niveles: el grupo cultiva su huerto y prepara un almuerzo sano. Con conexión al currículo de Infantil de la Región de Murcia, evaluación, ajustes, imprimibles y nota para las familias',
    palabras: 'situación de aprendizaje, Educación Infantil, 4 años, huerto escolar, plantas, semillas, alimentación saludable, método científico, DUA, multinivel, sesiones, Decreto 196/2022, Región de Murcia, oposiciones, pictogramas, ARASAAC',
  },
  {
    id: 'situacion-aprendizaje-5-anos-mapa-del-cole',
    asunto:
      'Situación de aprendizaje para 5 años sobre la orientación en el espacio, en 8 sesiones, con el Diseño Universal para el Aprendizaje y actividades en tres niveles: el grupo hace el mapa y las señales con pictogramas de su cole y guía a los recién llegados. Con conexión al currículo de Infantil de la Región de Murcia, evaluación, ajustes, imprimibles y nota para las familias',
    palabras: 'situación de aprendizaje, Educación Infantil, 5 años, orientación espacial, mapa, señalización con pictogramas, accesibilidad cognitiva, pensamiento computacional, DUA, multinivel, sesiones, Decreto 196/2022, Región de Murcia, oposiciones, pictogramas, ARASAAC',
  },
  {
    id: 'estaciones-matematicas-otono',
    asunto:
      'Seis estaciones de matemáticas manipulativas de otoño para Educación Infantil, en tres niveles y con una versión segura sin piezas pequeñas: cantidad, correspondencia, series, clasificación, orden por tamaño y medida. Con tarjetas de pasos con pictogramas, registro de observación, ajustes para la diversidad, nota para las familias y tarjetas opcionales de fiesta',
    palabras: 'matemáticas manipulativas, estaciones de aprendizaje, rincones, otoño, Educación Infantil, cantidad, correspondencia, series, clasificación, seriación, medida, DUA, multinivel, seguridad, Decreto 196/2022, Región de Murcia, pictogramas, ARASAAC',
  },
  {
    id: 'historias-sociales-cole-y-casa',
    asunto:
      'Ocho historias sociales con pictogramas para leer justo antes de cada momento, en clase, en el patio, en el comedor y el baño y en casa: cuatro explican una situación y cuatro celebran lo que el niño o la niña ya hace bien. Con la comprobación de la fórmula de Carol Gray, plantilla para escribir una historia propia, guía para el adulto y nota para las familias',
    palabras: 'historias sociales, narrativas sociales, conducta, apoyo conductual positivo, pedir ayuda, turno de palabra, recreo, lavado de manos, comedor escolar, médico, tareas de casa, lectura fácil, pictogramas, ARASAAC, TEA, Infantil, Primaria',
  },
  {
    id: 'historias-sociales-calma-y-palabras',
    asunto:
      'Cuatro historias sociales con pictogramas sobre emociones y compañeros: cuando me enfado mucho, cuando tengo ganas de morder, digo lo que me pasa y comparto el material de clase. Dos explican una situación y dos celebran lo que el niño o la niña ya hace bien. Con la comprobación de la fórmula de Carol Gray, qué hacer en el momento de un mordisco o una rabieta, plantilla, guía para el adulto y nota para las familias',
    palabras: 'historias sociales, narrativas sociales, conducta, apoyo conductual positivo, morder, mordiscos, rabietas, enfado, rincón de la calma, compartir, comunicación, lectura fácil, pictogramas, ARASAAC, TEA, Infantil, Primaria',
  },
  {
    id: 'secuencias-rutinas-paso-a-paso',
    asunto:
      'Cinco secuencias con pictogramas para las rutinas de clase: llegar a clase, el desayuno, lavarse las manos, ir al baño y coger y recoger el material. Dos tiras iguales por hoja, plantilla para hacer las tuyas, guía para enseñar los pasos, registro de pasos y nota para las familias',
    palabras: 'secuencias, pictogramas, rutinas, autonomía, análisis de tareas, apoyos visuales, encadenamiento, lavado de manos, ir al baño, desayuno, almuerzo, abrigo, percha, material de clase, ARASAAC, TEA, Infantil, Primaria',
  },
  {
    id: 'panel-conducta-recreo',
    asunto:
      'Panel de conducta para Educación Infantil con tres momentos (antes, durante y después del recreo) y hueco para la recompensa: paneles de cuatro, tres y dos conductas, 16 tarjetas de conductas en positivo y 16 de recompensas que se pueden dar en clase sin comida ni dinero, fichas de estrellas y caritas, guía para el adulto, registro de la semana y nota para las familias',
    palabras: 'panel de conducta, economía de fichas, modificación de conducta, apoyo conductual positivo, recompensas, refuerzo positivo, elogio, recreo, pegatinas, sello, normas de clase, ARASAAC, TEA, TDAH, Infantil',
  },
  {
    id: 'registro-sesiones-pt-al',
    asunto:
      'Registro de sesiones para Pedagogía Terapéutica y Audición y Lenguaje: hoja de cada sesión, seguimiento trimestral de objetivos, coordinación con el tutor o la tutora y con la familia, y guía de uso',
    palabras: 'registro de sesiones, Pedagogía Terapéutica, Audición y Lenguaje, seguimiento, objetivos, plan de trabajo individual, evaluación, coordinación, Infantil, Primaria',
  },
  {
    id: 'tartamudez-que-hacer-en-casa',
    asunto:
      'Tartamudez (disfemia): guía para familias en lectura fácil con qué es, qué ayuda en casa, qué es mejor evitar, cuándo pedir ayuda, qué hace el logopeda y una hoja para el colegio, con las fuentes enlazadas',
    palabras: 'tartamudez, disfemia, fluidez, logopeda, Programa Lidcombe, familias, lectura fácil, Audición y Lenguaje, atención temprana, Infantil, Primaria',
  },
  {
    id: 'registro-observacion-neae',
    asunto:
      'Diario de momentos para el alumnado con necesidad específica de apoyo educativo (NEAE): registro de conducta y momentos clave con hoja del día por momentos, hoja de la sesión de apoyo de PT o AL con conteo rápido, la semana de un vistazo y guía con un ejemplo y protección de datos',
    palabras: 'diario de momentos, registro de conducta, momentos clave, diario de observación, valoración directa de la conducta, gráfico de dispersión, NEAE, NEE, Pedagogía Terapéutica, Audición y Lenguaje, seguimiento, coordinación, Infantil, Primaria',
  },
  {
    id: 'ya-he-terminado',
    asunto:
      'Ya he terminado: rincón de juegos tranquilos para cuando el alumnado acaba antes, con tablero de elección con pictogramas de ARASAAC, siete juegos en tres niveles, tarjetas de pasos, temporizador visual, guía y nota para las familias',
    palabras: 'ya he terminado, early finishers, rincón, juegos tranquilos, tiempos de espera, autonomía, tablero de elección, DUA, pictogramas, ARASAAC, TEA, TDAH, Infantil, Primaria',
  },
  {
    id: 'rutinas-invierno-cole',
    asunto:
      'Rutinas de invierno en el cole: el perchero con nombres, ponerse y quitarse el abrigo, botas y paraguas, qué me pongo según el tiempo, sonarse la nariz y el recreo con lluvia, con pictogramas de ARASAAC, guía y nota para las familias',
    palabras: 'invierno, rutinas, autonomía, abrigo, perchero, perchas, botas de agua, paraguas, lluvia, ropa, el tiempo, higiene, pictogramas, ARASAAC, TEA, Infantil, Primaria',
  },
  {
    id: 'estaciones-matematicas-invierno',
    asunto:
      'Estaciones de matemáticas de invierno: seis estaciones con material de clase y de casa, tarjetas en tres niveles, versión segura con piezas grandes, tarjetas de pasos con pictogramas de ARASAAC y guía',
    palabras: 'invierno, matemáticas, estaciones, rincones, cantidad, conteo, series, clasificación, medida, DUA, pictogramas, ARASAAC, Infantil',
  },
  {
    id: 'agenda-visual-pictogramas',
    asunto:
      'Agenda visual con pictogramas de ARASAAC listos para recortar: semana, día, primero y después, si hay un cambio, qué necesito, preparo la mochila y cómo ha ido el día, con guía para adaptarla',
    palabras: 'agenda visual, anticipación, pictogramas, ARASAAC, TEA, rutinas, cambios, comunicación, autonomía, Infantil, Primaria',
  },
  {
    id: 'cartilla-trabadas',
    asunto:
      'Cartilla de sílabas trabadas: pl, bl, fl, cl, gl, pr, br, fr, cr, gr, dr y tr, con palabras de uso diario, parejas que solo cambian en un sonido, pictogramas de ARASAAC y guía',
    palabras: 'trabadas, sílabas trabadas, lectoescritura, conciencia fonológica, pares mínimos, lectura, TDL, dificultades de aprendizaje, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'tarjetas-trazo',
    asunto:
      'Tarjetas de trazo con punto de salida, flecha y número: trazos previos, números y letras en imprenta, con versión para zurdos, ayudas que se retiran y guía',
    palabras: 'grafomotricidad, trazo, preescritura, letras, números, zurdos, motricidad fina, rotulador de pizarra, Infantil, Primaria',
  },
  {
    id: 'manana-en-clase',
    asunto:
      'Mañana en clase: fichas rápidas para el TEA, el TDAH, el TDL y la discapacidad intelectual, con señales, ajustes que funcionan, errores frecuentes, frases que ayudan y a quién pedir ayuda en la Región de Murcia',
    palabras: 'TEA, TDAH, TDL, discapacidad intelectual, atención a la diversidad, ajustes razonables, inclusión, DUA, orientación, Región de Murcia, docentes',
  },
  {
    id: 'derechos-infancia-lectura-facil',
    asunto:
      'Mis derechos: los derechos de la infancia en lectura fácil, con pictogramas de ARASAAC, preguntas en tres niveles, un mural para la clase y guía para el 20 de noviembre',
    palabras: 'derechos de la infancia, Convención sobre los Derechos del Niño, 20 de noviembre, lectura fácil, pictogramas, ARASAAC, valores, comprensión lectora, Primaria',
  },
  {
    id: 'dialogos-para-completar',
    asunto:
      'Diálogos para completar: conversaciones cortas de invierno con huecos, respuestas con y sin pictogramas de ARASAAC y preguntas sobre lo que piensan y sienten, en tres niveles',
    palabras: 'pragmática, diálogos, conversación, inferencias, emociones, lenguaje, TDL, TEA, pictogramas, ARASAAC, Audición y Lenguaje, Infantil, Primaria',
  },
  {
    id: 'fiestas-sin-sobresaltos',
    asunto:
      'Fiestas sin sobresaltos: anticipar el festival de Navidad, la fiesta de fin de trimestre y otras fiestas del cole, con historias sociales, agenda de la fiesta, plan de descanso y tarjetas con pictogramas de ARASAAC',
    palabras: 'fiestas, festival de Navidad, anticipación, historias sociales, ruido, sensibilidad sensorial, descanso, TEA, apoyos visuales, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'retos-diciembre',
    asunto: 'Retos de diciembre: un reto amable para cada día lectivo, en tres niveles, con pictogramas de ARASAAC y versión de Adviento opcional',
    palabras: 'diciembre, retos, calendario, convivencia, emociones, autonomía, DUA, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    // Un material de retos para cada mes (reunión del 03/12/2026): sale gratis el día 1.
    id: 'retos-enero',
    asunto: 'Retos de enero: un reto amable para cada día de clase de enero, en tres niveles, con pictogramas de ARASAAC',
    palabras: 'enero, retos, calendario, vuelta al cole, rutinas, convivencia, emociones, autonomía, Día de la Paz, DUA, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'carta-de-deseos',
    asunto: 'Carta de deseos: para escribir, dibujar o pegar lo que deseo, con versión para los Reyes Magos o Papá Noel',
    palabras: 'carta, deseos, Navidad, Reyes Magos, escritura, comunicación, CAA, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    // La misma carta, con todo lo que lee el peque en mayúsculas (Marta, 17/12/2026: cada versión en su documento).
    // Sale de carta-de-deseos.html con su línea «const MAYUS = false;» cambiada a true.
    id: 'carta-de-deseos-mayusculas',
    asunto: 'Carta de deseos en mayúsculas: para escribir, dibujar o pegar lo que deseo, para quien empieza a leer, con versión para los Reyes Magos o Papá Noel',
    palabras: 'carta, deseos, mayúsculas, lectoescritura, Navidad, Reyes Magos, escritura, comunicación, CAA, pictogramas, ARASAAC, Infantil, Primaria',
    antes: () => {
      const origen = readFileSync(join(carpetaPdf, 'carta-de-deseos.html'), 'utf8');
      const linea = 'const MAYUS = false;';
      if (origen.split(linea).length !== 2) throw new Error(`carta-de-deseos.html tiene que llevar una vez la línea «${linea}»`);
      writeFileSync(join(carpetaPdf, 'carta-de-deseos-mayusculas.generado.html'), origen.replace(linea, 'const MAYUS = true;'));
    },
  },
  {
    id: 'rincon-lenguaje-invierno',
    asunto:
      'Rincón de lenguaje de invierno: vocabulario, cazapalabras, sílabas que faltan y más actividades en tres niveles, con tarjetas de pasos con pictogramas de ARASAAC',
    palabras: 'invierno, rincón de lenguaje, vocabulario, conciencia fonológica, sílabas, lectura, escritura, DUA, pictogramas, ARASAAC, TDL, Infantil',
  },
  {
    id: 'misiones-invierno',
    asunto: 'Misiones de invierno: tarjetas de encargos con pasos, temporizador y registro, para el alumnado con TDAH y para toda la clase, con pictogramas de ARASAAC',
    palabras: 'TDAH, funciones ejecutivas, encargos, autonomía, organización, refuerzo, invierno, pictogramas, ARASAAC, Primaria, Infantil',
  },
  // Oleada 4 (17/11/2026).
  {
    id: 'ruleta-historias-invierno',
    asunto: 'Ruleta para contar historias de invierno: personaje, lugar y problema, en tres niveles, con plan de la historia y pictogramas de ARASAAC',
    palabras: 'expresión oral, escritura, narración, conectores, invierno, ruleta, TDL, TEA, discapacidad intelectual, DUA, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'detectives-letras',
    asunto: 'Detectives de letras: veinte mensajes secretos en tres niveles para descifrar con una clave de dibujos que empiezan por el sonido de su letra, con autocorrección, carnet y misión final',
    palabras: 'correspondencia entre letras y sonidos, conciencia fonológica, lectura, dislexia, TDL, código secreto, autocorrección, DUA, pictogramas, ARASAAC, Primaria',
  },
  {
    id: 'frase-y-dibujo',
    asunto: 'Frase y dibujo: 36 frases de 2 a 8 palabras para leer y emparejar con su dibujo, en tres niveles, con el símbolo para comprobar escondido detrás del dibujo, tablero y registro, con pictogramas de ARASAAC',
    palabras: 'comprensión lectora, lectura de frases, emparejar, autocorrección, TDL, TEA, dislexia, discapacidad intelectual, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'diptongos-manipulativos',
    asunto: 'Diptongos manipulativos: vocales abiertas y cerradas con su forma, el taller «¿Caben en una casa?», sílabas para mover y tarjetas con pictogramas de ARASAAC en tres niveles, con un reto de hiatos',
    palabras: 'diptongos, hiatos, sílabas, vocales abiertas y cerradas, lectura, escritura, ortografía, manipulativo, dislexia, TDL, discapacidad intelectual, DUA, pictogramas, ARASAAC, Primaria',
  },
  {
    id: 'mercadillo-de-clase',
    asunto: 'El mercadillo de clase: comprar, pagar y recibir la vuelta con dinero de juego, en tres niveles, con pictogramas de ARASAAC',
    palabras: 'matemáticas funcionales, dinero, euro, monedas, compra, vuelta, discapacidad intelectual, TEA, DUA, pictogramas, ARASAAC, Primaria',
  },
  {
    id: 'alto-contraste-aula',
    asunto: 'Carteles y bordes de alto contraste para el aula: carteles de espacios y rincones, etiquetas para cajas y tiras para la mesa, en negro sobre amarillo o blanco sobre negro, para el alumnado con baja visión y para toda la clase, con pictogramas de ARASAAC',
    palabras: 'baja visión, discapacidad visual, alto contraste, accesibilidad, señalización, carteles, etiquetas, ONCE, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'turnos-visibles',
    asunto: 'Turnos visibles: bote de turnos y tablero «ahora, después, luego» con pictogramas de ARASAAC, para esperar y saber cuándo toca',
    palabras: 'turnos, esperar, apoyos visuales, juegos de mesa, patio, TEA, TDAH, conducta, toda la clase, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'apoyos-visuales-familias',
    asunto: 'Apoyos visuales en casa: guía para familias para empezar, de uno en uno, con un «primero y después», una agenda de la mañana o un tablero para elegir, con plantillas y pictogramas de ARASAAC',
    palabras: 'familias, apoyos visuales, agenda visual, primero y después, rutinas, tablero para elegir, TEA, TDAH, TDL, discapacidad intelectual, pictogramas, ARASAAC',
  },
  {
    id: 'horario-semanal-recreo',
    asunto: 'Horario semanal con recreo: una hoja de lunes a viernes con siete huecos cada día, cuatro antes del recreo y tres después, y una columna para la hora',
    palabras: 'horario semanal, plantilla, organización, recreo, Pedagogía Terapéutica, Audición y Lenguaje, anticipación, TEA, TDAH, Infantil, Primaria',
  },
  {
    id: 'escalera-habilidades-pt-al',
    asunto: 'Escalera de habilidades específicas de Pedagogía Terapéutica y Audición y Lenguaje: 149 habilidades en 13 áreas, cada una en tres peldaños, con mapa, hoja de seguimiento y fuentes',
    palabras: 'habilidades específicas, Pedagogía Terapéutica, Audición y Lenguaje, PT, AL, programación, seguimiento, evaluación, atención, funciones ejecutivas, autonomía, lenguaje, comunicación, Infantil, Primaria',
    antes: () => import('./pdf/escalera-habilidades.mjs').then((m) => m.generarEscalera(raiz, carpetaPdf)),
  },
  {
    id: 'calendario-cole-2026-2027',
    asunto: 'Calendario del cole del curso 2026-2027 en Cartagena, de septiembre a junio, una página por mes, con los días de cole, los festivos y las vacaciones con pictogramas de ARASAAC',
    palabras: 'calendario escolar, curso 2026-2027, Cartagena, Región de Murcia, festivos, vacaciones, anticipación, TEA, pictogramas, ARASAAC, Infantil, Primaria',
    antes: () => import('./pdf/calendarios-cole.mjs').then((m) => m.generarCalendario(raiz, carpetaPdf, 'calendario-cole-2026-2027')),
  },
  {
    id: 'calendario-semanal-cole-2026-2027',
    asunto: 'Calendario semanal del cole del curso 2026-2027 en Cartagena: una página por semana, de lunes a domingo, con los días de cole, los festivos y las vacaciones con pictogramas de ARASAAC',
    palabras: 'calendario escolar, semana, curso 2026-2027, Cartagena, Región de Murcia, festivos, anticipación, rutinas, TEA, pictogramas, ARASAAC, Infantil, Primaria',
    antes: () => import('./pdf/calendarios-cole.mjs').then((m) => m.generarCalendario(raiz, carpetaPdf, 'calendario-semanal-cole-2026-2027')),
  },
  {
    id: 'semana-de-apoyos-2026-2027',
    asunto: 'Semana de apoyos del curso 2026-2027 en Cartagena: una página por semana de cole para organizar las sesiones de PT, AL, asociación y terapias de cada peque, con tarjetas y pictogramas de ARASAAC',
    palabras: 'apoyos, Pedagogía Terapéutica, Audición y Lenguaje, asociación, terapias, horario semanal, organización, curso 2026-2027, Cartagena, TEA, pictogramas, ARASAAC, Infantil, Primaria',
    antes: () => import('./pdf/calendarios-cole.mjs').then((m) => m.generarCalendario(raiz, carpetaPdf, 'semana-de-apoyos-2026-2027')),
  },
  {
    id: 'semana-del-aula-2026-2027',
    asunto: 'Semana en el aula del curso 2026-2027 en Cartagena: una página por semana de cole, de lunes a viernes, con huecos grandes para la clase y tarjetas con pictogramas de ARASAAC',
    palabras: 'horario del aula, semana, organización, anticipación, curso 2026-2027, Cartagena, TEA, TDAH, pictogramas, ARASAAC, Infantil, Primaria',
    antes: () => import('./pdf/calendarios-cole.mjs').then((m) => m.generarCalendario(raiz, carpetaPdf, 'semana-del-aula-2026-2027')),
  },
  {
    id: 'rutinas-visuales-casa',
    asunto: 'Rutinas visuales para casa con pictogramas de ARASAAC: seis rutinas del día en tres longitudes, de 4, 6 y 8 pasos, con tiras para montar y una guía para familias',
    palabras: 'rutinas, apoyos visuales, secuencias, autonomía, familias, casa, TEA, TDAH, discapacidad intelectual, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'agenda-que-no-acaba-en-un-cajon',
    asunto: 'La agenda que no acaba en un cajón: plan de 4 semanas para que la agenda visual se use cada día y dure, en lectura fácil, con hoja de seguimiento, tarjetas «¿y si…?» y lista de repuestos',
    palabras: 'agenda visual, apoyos visuales, rutinas, familias, casa, lectura fácil, TEA, TDAH, discapacidad intelectual, pictogramas, ARASAAC, seguimiento',
  },
  {
    id: 'pack-audicion-lenguaje',
    asunto: 'Pack de Audición y Lenguaje con pictogramas de ARASAAC: tabla orientativa de adquisición de los sonidos, registro de articulación, conciencia fonológica por niveles, y lotos y ruletas de s, z, r suave, rr y grupos',
    palabras: 'Audición y Lenguaje, AL, logopedia, articulación, fonemas, conciencia fonológica, lotos, ruletas, TDL, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'historias-sociales-vida-diaria',
    asunto: 'Historias sociales de la vida diaria con pictogramas de ARASAAC: ir al médico, al dentista, a la peluquería, al supermercado y a un análisis de sangre, con guía para el adulto',
    palabras: 'historias sociales, anticipación, médico, dentista, peluquería, supermercado, análisis de sangre, TEA, ansiedad, familias, pictogramas, ARASAAC, Infantil, Primaria',
  },
  {
    id: 'plan-hacia-2028',
    asunto: 'Plan hacia 2028: calendario de 18 meses para preparar la oposición de Maestros de PT e Infantil en la Región de Murcia, trimestre a trimestre',
    palabras: 'oposiciones, Maestros, Región de Murcia, 2028, PT, Infantil, planificación, calendario, programación, baremo, simulacros',
  },
  {
    id: 'simulacro-oral-guiado',
    asunto: 'Simulacro oral guiado: rúbrica de autoevaluación con los indicadores del tribunal y guion para grabarse en la segunda prueba de la oposición de Maestros en Murcia',
    palabras: 'oposiciones, Maestros, Región de Murcia, segunda prueba, defensa oral, programación, unidad didáctica, rúbrica, simulacro, PT, Infantil',
  },
];

// «¿Te ha servido?» al final de cada PDF (José, 07/12/2026). Cada estrella abre la ficha del material en la web
// con esa nota marcada (?estrellas=N), y allí se envía con «Enviar mi valoración» (src/components/ValorarMaterial.astro):
// así, un programa que abra los enlaces del PDF no vota por nadie. Van antes de usarse, porque el código de abajo
// se ejecuta al momento.
const WEB = 'https://www.ideducando.es';
const ESTRELLA =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.8l2.12 6.09 6.44.13-5.14 3.89 1.87 6.17L12 16.4l-5.29 3.68 1.87-6.17-5.14-3.89 6.44-.13z"/></svg>';
// Una sola línea de unos 9 mm, para que quepa en el hueco que suele quedar al final de la última hoja. Los
// «!important» la protegen de los márgenes que cada material pone a sus párrafos.
const CSS_VALORAR = `
  .valorar-pdf {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3mm;
    margin: 2mm 0 0 !important;
    padding: 0.7mm 2mm 0.7mm 3mm !important;
    border: 0.35mm solid #f6c12e;
    border-radius: 1.8mm;
    background: #fff;
    color: #1e2b55;
    font-family: 'Atkinson Hyperlegible', sans-serif;
    font-size: 9pt;
    font-style: normal;
    font-weight: 400;
    line-height: 1.2;
    letter-spacing: normal;
    text-align: left;
    text-indent: 0;
    text-transform: none;
    break-inside: avoid;
  }
  .valorar-pdf p { margin: 0 !important; padding: 0 !important; }
  .valorar-pdf strong { font-weight: 700; }
  .valorar-pdf .url { color: #2b6cd5; }
  /* Estrellas de 4,8 mm con 1,6 mm entre ellas: de centro a centro hay 6,4 mm, algo más que los 24 px
     (6,35 mm) que pide la pauta sobre el tamaño de lo que se pulsa (WCAG 2.5.8). */
  .valorar-pdf__estrellas { display: flex; flex: none; gap: 1.6mm; }
  .valorar-pdf__estrellas a { display: block; width: 4.8mm; height: 4.8mm; }
  .valorar-pdf__estrellas svg {
    display: block;
    width: 100%;
    height: 100%;
    fill: #fff;
    stroke: #1e2b55;
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  /* Si en un sitio falta muy poco, se prueba ahí con menos aire: 1,8 mm menos de alto. */
  .valorar-pdf--justo {
    margin-top: 0.8mm !important;
    padding-top: 0.4mm !important;
    padding-bottom: 0.4mm !important;
  }
`;

/** El recuadro «¿Te ha servido?» de un material, con sus cinco estrellas enlazadas. */
function bloqueValorar(id, justo = false) {
  const estrellas = [1, 2, 3, 4, 5]
    .map((n) => {
      const texto = n === 1 ? 'Valorar con 1 estrella de 5' : `Valorar con ${n} estrellas de 5`;
      return `<a href="${WEB}/material-gratuito/${id}/?estrellas=${n}#valorar" aria-label="${texto}" title="${texto}">${ESTRELLA}</a>`;
    })
    .join('');
  return (
    `<aside class="valorar-pdf${justo ? ' valorar-pdf--justo' : ''}" aria-label="Valorar este material">` +
    '<p><strong>¿Te ha servido?</strong> Pulsa una estrella y valóralo en <span class="url">ideducando.es</span>.</p>' +
    `<p class="valorar-pdf__estrellas">${estrellas}</p>` +
    '</aside>'
  );
}

// PDF que salen sin las estrellas, porque no caben o porque no tienen las páginas de su ficha: se avisan al final.
const descuadres = [];

const elegidos = process.argv.slice(2);
// Sin «hinting» (el ajuste de cada letra a la cuadrícula de píxeles), como se hicieron los PDF publicados.
// El Chromium sin ventana que Playwright usa por defecto lo activa en Linux: las letras se corren unas
// décimas, cambian los saltos de línea y algunos PDF ganan una página.
const navegador = await chromium.launch({ args: ['--font-render-hinting=none'] });

// ---------------------------------------------------------------------------
// 1 y 2. PDF y miniaturas
// ---------------------------------------------------------------------------

for (const doc of soloPortadas ? [] : DOCUMENTOS) {
  if (elegidos.length && !elegidos.includes(doc.id)) continue;
  if (doc.antes) await doc.antes();

  const html = [join(carpetaPdf, `${doc.id}.html`), join(carpetaPdf, `${doc.id}.generado.html`)].find(existsSync);
  if (!html) throw new Error(`No encuentro el HTML de ${doc.id}`);

  const pagina = await navegador.newPage({ viewport: { width: 1200, height: 1700 }, deviceScaleFactor: 1.5 });
  await pagina.goto(pathToFileURL(html).href, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  // Comprueba que las letras de la marca se han cargado (si no, Chromium usaría otra y el PDF saldría distinto).
  const letras = await pagina.evaluate(() =>
    ['400 12px "Atkinson Hyperlegible"', '700 12px "Outfit"'].map((f) => [f, document.fonts.check(f)]),
  );
  for (const [familia, cargada] of letras) if (!cargada) throw new Error(`${doc.id}: no se ha cargado ${familia}`);

  // Página «Cómo montarlo»: sale de los datos de la ficha, para que la web y el PDF digan lo mismo.
  // Con montaje_pdf: false, el PDF va sin ella y solo la enseña la ficha de la web.
  const ficha = leerFicha(doc.id);
  const hueco = await pagina.locator('[data-montaje]').count();
  if (tieneMontaje(ficha) && ficha.montaje_pdf !== false) {
    if (!hueco) throw new Error(`${doc.id}: la ficha tiene pasos de montaje y al HTML le falta <section class="montaje" data-montaje>`);
    await pagina.evaluate((html) => {
      document.querySelector('[data-montaje]').outerHTML = html;
    }, hojaMontaje(ficha));
    await pagina.evaluate(() => document.fonts.ready);
  } else if (hueco) {
    throw new Error(`${doc.id}: el HTML tiene el hueco de montaje y la ficha no tiene pasos o lleva montaje_pdf: false`);
  }

  // «¿Te ha servido?»: cinco estrellas para valorar el material (José, 07/12/2026). Si el HTML pone
  // <div data-valorar></div>, van ahí. Si no, al final del documento y, si ahí no caben, al final de la hoja
  // «Cómo montarlo». Nunca en una hoja que se imprime para usarla (un tablero, unas tarjetas, una carta para
  // las familias): su sección lleva data-sin-valorar y, si cierra el documento, se mira el final de la sección
  // de antes, que suele ser la guía. Aquí se apuntan los sitios posibles; al imprimir se elige el primero en el
  // que las estrellas caben sin añadir páginas.
  await pagina.addStyleTag({ content: CSS_VALORAR });
  const sitiosValorar = await pagina.evaluate(() => {
    const sitios = [...document.querySelectorAll('[data-valorar]')];
    if (!sitios.length) {
      const visible = (el) =>
        !['SCRIPT', 'STYLE', 'TEMPLATE', 'svg'].includes(el.tagName) && getComputedStyle(el).display !== 'none';
      // El final del documento: el último elemento, su último hijo y así hasta el fondo. Primero el de fuera,
      // que ocupa todo el ancho de la hoja; después los de dentro, por si solo queda sitio en una columna.
      for (let el = document.body; el; ) {
        const hijos = [...el.children].filter(visible);
        while (hijos.length > 1 && hijos.at(-1).matches('[data-sin-valorar]')) hijos.pop();
        el = hijos.at(-1);
        if (!el || !/^(SECTION|ARTICLE|MAIN|DIV)$/.test(el.tagName)) continue;
        if (el.closest('.portada, [data-sin-valorar]')) continue;
        if (['block', 'flow-root'].includes(getComputedStyle(el).display)) sitios.push(el);
      }
      const montaje = document.querySelector('.montaje');
      if (montaje) sitios.push(montaje);
    }
    sitios.forEach((el, i) => (el.dataset.valorarSitio = String(i)));
    return sitios.length;
  });

  // Texto de cada título para su marcador. Chromium escribe los marcadores del PDF con las letras que
  // pinta: pierde el espacio en cada salto de línea (un <br />, un salto automático: «Tarjetasde trazo»)
  // y entre piezas que separa un margen (un número en un círculo: «5Exploto»), y a veces repite el
  // título. Aquí se lee el título letra a letra y se pone un espacio donde dos letras seguidas están
  // separadas en la hoja. metadatos.py corrige los marcadores con esta lista.
  await pagina.emulateMedia({ media: 'print' });
  const titulos = await pagina.evaluate(() => {
    const rango = document.createRange();
    const leer = (titulo) => {
      let texto = '';
      let antes = null; // la caja de la letra anterior y su espaciado entre letras
      const nodos = document.createTreeWalker(titulo, NodeFilter.SHOW_TEXT);
      for (let nodo = nodos.nextNode(); nodo; nodo = nodos.nextNode()) {
        const estilo = getComputedStyle(nodo.parentElement);
        if (estilo.visibility === 'hidden') continue;
        const espaciado = parseFloat(estilo.letterSpacing) || 0;
        let i = 0;
        for (const letra of nodo.data) {
          rango.setStart(nodo, i);
          rango.setEnd(nodo, (i += letra.length));
          const caja = rango.getBoundingClientRect();
          if (!caja.width && !caja.height) continue; // un espacio de sobra, que no se pinta
          if (antes) {
            const otraLinea = (caja.top + caja.bottom) / 2 > antes.caja.bottom;
            const hueco = Math.max(caja.left - antes.caja.right, antes.caja.left - caja.right) - antes.espaciado;
            if (otraLinea || hueco > 0.15 * parseFloat(estilo.fontSize)) texto += ' ';
          }
          texto += estilo.textTransform === 'uppercase' ? letra.toLocaleUpperCase('es') : letra;
          antes = { caja, espaciado };
        }
      }
      return texto.replace(/\s+/g, ' ').trim();
    };
    return [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
      .filter((h) => h.getClientRects().length > 0 && getComputedStyle(h).visibility !== 'hidden')
      .map(leer);
  });
  await pagina.emulateMedia({ media: null });
  const archivoTitulos = join(temporal, `${doc.id}-titulos.json`);
  writeFileSync(archivoTitulos, JSON.stringify(titulos));

  const destino = join(descargas, nombrePdf(doc.id, ficha.archivo));
  const opcionesPdf = { preferCSSPageSize: true, printBackground: true, tagged: true, outline: true };
  const contarHojas = (pdf) => (pdf.toString('latin1').match(/\/Type\s*\/Page(?![a-zA-Z])/g) ?? []).length;
  // Sin las estrellas, para saber cuántas páginas tiene si la ficha no lo dice.
  const hojasMaterial = ficha.paginas || contarHojas(await pagina.pdf(opcionesPdf));

  // Las estrellas no pueden mover el material de página: la ficha dice cuántas tiene y qué se imprime de cada una.
  // En cada sitio, primero el recuadro normal y después el de menos aire; así gana el sitio de más arriba en la lista.
  const intentos = [];
  for (let sitio = 0; sitio < Math.min(sitiosValorar, 60); sitio++) intentos.push([sitio, false], [sitio, true]);
  let pdf = null;
  for (const [sitio, justo] of intentos) {
    if (pdf) break;
    await pagina.evaluate(
      ({ sitio, html }) => {
        document.querySelector('.valorar-pdf')?.remove();
        document.querySelector(`[data-valorar-sitio="${sitio}"]`).insertAdjacentHTML('beforeend', html);
      },
      { sitio, html: bloqueValorar(doc.id, justo) },
    );
    await pagina.evaluate(() => document.fonts.ready);
    // Que ninguna caja de tamaño fijo las esconda: con «overflow: hidden» no añadirían páginas, pero no se verían.
    await pagina.emulateMedia({ media: 'print' });
    const tapadas = await pagina.evaluate(() => {
      const bloque = document.querySelector('.valorar-pdf');
      const caja = bloque.getBoundingClientRect();
      for (let el = bloque.parentElement; el && el !== document.body; el = el.parentElement) {
        if (getComputedStyle(el).overflow === 'visible') continue;
        const suya = el.getBoundingClientRect();
        if (caja.top < suya.top - 1 || caja.bottom > suya.bottom + 1) return true;
      }
      return false;
    });
    await pagina.emulateMedia({ media: null });
    if (tapadas) continue;
    const intento = await pagina.pdf(opcionesPdf);
    if (contarHojas(intento) === hojasMaterial) pdf = intento;
  }
  if (!pdf) {
    await pagina.evaluate(() => document.querySelector('.valorar-pdf')?.remove());
    pdf = await pagina.pdf(opcionesPdf);
    descuadres.push(
      contarHojas(pdf) === hojasMaterial
        ? `${doc.id}: no caben sin añadir una página. Hazles sitio en una hoja para leer (la guía, las fuentes) ` +
            `y pon ahí <div data-valorar></div>.`
        : `${doc.id}: sin las estrellas tiene ${contarHojas(pdf)} páginas y la ficha dice ${hojasMaterial}.`,
    );
  }
  writeFileSync(destino, pdf);

  completarMetadatos(destino, doc, archivoTitulos);

  // Miniatura de la primera página: con pdftoppm (Poppler) si está instalado, que la pinta igual que el PDF.
  const miniatura = join(temporal, doc.id);
  try {
    execFileSync('pdftoppm', ['-png', '-r', '110', '-f', '1', '-l', '1', '-singlefile', destino, miniatura]);
  } catch {
    await pagina.locator('[data-miniatura]').first().screenshot({ path: `${miniatura}.png` });
  }
  await pagina.close();
  console.log(`PDF listo: ${salidaAparte ? destino : `public/descargas/${basename(destino)}`}`);
}

if (descuadres.length) {
  console.error(`\nEstos PDF han salido sin las estrellas de «¿Te ha servido?»:\n- ${descuadres.join('\n- ')}\n`);
  process.exitCode = 1;
}

// ---------------------------------------------------------------------------
// 3. Portadas del catálogo
// ---------------------------------------------------------------------------

const COLORES = {
  aula: { fondo: '#dcf3ea', circulo1: '#fdf0c7', circulo2: '#e4edfb', banda: '#1fa67a' },
  oposiciones: { fondo: '#efe5f7', circulo1: '#fdf0c7', circulo2: '#e4edfb', banda: '#8c4fb8' },
};

const carpetaMateriales = join(raiz, 'src', 'content', 'materiales');
for (const archivo of readdirSync(carpetaMateriales).filter((a) => a.endsWith('.md'))) {
  const id = archivo.replace(/\.md$/, '');
  if (salidaAparte || (elegidos.length && !elegidos.includes(id))) continue;
  const datos = leerFrontmatter(readFileSync(join(carpetaMateriales, archivo), 'utf8'));
  const color = COLORES[datos.seccion] ?? COLORES.aula;
  const miniatura = join(temporal, `${id}.png`);
  // Si el PDF no se ha hecho en esta ejecución pero ya existe (por ejemplo, uno que no sale de pdf/),
  // la portada se saca de ese PDF: así nunca se cambia una portada buena por la de «Próximamente».
  const pdfExistente = join(descargas, nombrePdf(id, datos.archivo));
  if (!existsSync(miniatura) && existsSync(pdfExistente)) {
    try {
      execFileSync('pdftoppm', ['-png', '-r', '110', '-f', '1', '-l', '1', '-singlefile', pdfExistente, join(temporal, id)]);
    } catch {
      // Sin Poppler se queda la portada de «Próximamente».
    }
  }
  const html = existsSync(miniatura)
    ? portadaProducto(miniatura, color)
    : portadaProximamente(datos.titulo, datos.tipo, color);
  await capturar(html, 1200, 900, join(portadas, `${id}.webp`));
  console.log(`Portada lista: public/portadas/${id}.webp`);
}

// ---------------------------------------------------------------------------
// 4. Imagen para compartir en redes
// ---------------------------------------------------------------------------

// Materiales que pueden salir en las imágenes para redes, por orden de preferencia. Solo salen los que
// se ven en la web: si uno está en src/data/bloqueados.json, se salta y entra el siguiente. Van aquí, antes
// de usarse, porque el código de esta sección se ejecuta al momento.
const MUESTRAS_REDES = [
  'pausas-activas-de-pie-y-sentados',
  'calendario-cole-2026-2027',
  'carta-de-deseos',
  'semana-del-aula-2026-2027',
  'registro-sesiones-pt-al',
  'tren-de-las-silabas',
  'rincon-de-la-calma',
  'dialogos-para-completar',
  'agenda-visual-pictogramas',
];
const CREDITO_ARASAAC =
  'Pictogramas: Sergio Palao. Origen: ARASAAC (arasaac.org). Licencia CC BY-NC-SA. Propiedad: Gobierno de Aragón.';

if ((!elegidos.length || elegidos.includes('og-imagen')) && !salidaAparte) {
  await capturar(imagenRedes(), 1200, 630, join(raiz, 'public', 'og-imagen.png'));
  console.log('Imagen para redes lista: public/og-imagen.png');
}

if ((!elegidos.length || elegidos.includes('pin-imagen')) && !salidaAparte) {
  await capturar(imagenPinterest(), 1000, 1500, join(raiz, 'public', 'pin-imagen.webp'));
  console.log('Cartel para Pinterest listo: public/pin-imagen.webp');
}

await navegador.close();
rmSync(temporal, { recursive: true, force: true });

// ---------------------------------------------------------------------------
// 5. Fotos de la galería de cada ficha, con los PDF recién hechos (vistas.mjs)
// ---------------------------------------------------------------------------

// IDE_SIN_VISTAS=1 se las salta, por ejemplo cuando se generan varios PDF a la vez.
if (!salidaAparte && !soloPortadas && !process.env.IDE_SIN_VISTAS) {
  const hechos = DOCUMENTOS.map((d) => d.id).filter((id) => !elegidos.length || elegidos.includes(id));
  if (hechos.length) execFileSync('node', [join(aqui, 'vistas.mjs'), ...hechos], { stdio: 'inherit' });
}

// ---------------------------------------------------------------------------
// Ayudas
// ---------------------------------------------------------------------------

/**
 * Título, autoría y palabras clave en el PDF, que el visor muestre el título y que cada marcador diga
 * su título con los espacios bien puestos. Usa Python con pypdf.
 */
function completarMetadatos(ruta, doc, titulos) {
  try {
    const argumentos = [join(aqui, 'metadatos.py'), ruta, doc.asunto, doc.palabras, ...(titulos ? [titulos] : [])];
    execFileSync('python3', ['-I', ...argumentos], { stdio: 'inherit' });
  } catch {
    console.warn(
      `Aviso: no se han podido completar los metadatos ni corregir los marcadores de ${doc.id} (¿falta Python con pypdf?).`,
    );
  }
}

async function capturar(html, ancho, alto, destino) {
  const pagina = await navegador.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1 });
  const temporalHtml = join(temporal, `captura-${Date.now()}.html`);
  writeFileSync(temporalHtml, html);
  await pagina.goto(pathToFileURL(temporalHtml).href, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  const png = await pagina.screenshot({ type: 'png' });
  await pagina.close();
  if (destino.endsWith('.webp')) await sharp(png).webp({ quality: 82 }).toFile(destino);
  else await sharp(png).png({ compressionLevel: 9 }).toFile(destino);
}

function estilosBase() {
  return `
    @font-face { font-family: 'Outfit'; font-weight: 700; src: url('${fuentes.outfit}') format('woff2'); }
    @font-face { font-family: 'Outfit'; font-weight: 600; src: url('${fuentes.outfit600}') format('woff2'); }
    @font-face { font-family: 'Young Serif'; src: url('${fuentes.young}') format('woff2'); }
    @font-face { font-family: 'Atkinson Hyperlegible'; font-weight: 700; src: url('${fuentes.atkinson}') format('woff2'); }
    * { box-sizing: border-box; }
    html, body { margin: 0; width: 100%; height: 100%; }
    body { position: relative; overflow: hidden; color: #1e2b55; }
    .circulo { position: absolute; border-radius: 50%; }
    .rayos { position: absolute; left: 0; right: 0; bottom: 0; height: 14px;
      background: linear-gradient(90deg, #2f6fd6 0 20%, #1fa67a 20% 40%, #f6c12e 40% 60%, #e8553e 60% 80%, #8c4fb8 80% 100%); }
  `;
}

function portadaProducto(miniatura, color) {
  const src = pathToFileURL(miniatura).href;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    ${estilosBase()}
    body { background: ${color.fondo}; }
    .hoja { position: absolute; left: 50%; top: 50%; background: #fff; border-radius: 10px;
      box-shadow: 0 2px 0 rgb(30 43 85 / .08), 0 30px 60px -20px rgb(30 43 85 / .45); overflow: hidden; }
    .hoja img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top center; }
    .detras { width: var(--w); height: var(--h); transform: translate(-46%, -52%) rotate(5deg); background: #fffdf8; }
    .delante { width: var(--w); height: var(--h); transform: translate(-54%, -49%) rotate(-3deg); }
    .pegatina { position: absolute; right: 110px; top: 90px; width: 190px; height: 190px; border-radius: 50%;
      background: #f6c12e; display: grid; place-content: center; text-align: center; transform: rotate(8deg);
      box-shadow: 0 6px 0 rgb(30 43 85 / .18); font-family: 'Outfit'; }
    .pegatina b { display: block; font-size: 64px; line-height: 1; }
    .pegatina span { font-size: 22px; font-weight: 600; }
  </style></head><body>
    <div class="circulo" style="width:520px;height:520px;left:-160px;top:-180px;background:${color.circulo1}"></div>
    <div class="circulo" style="width:420px;height:420px;right:-120px;bottom:-160px;background:${color.circulo2}"></div>
    <div class="hoja detras" id="detras"></div>
    <div class="hoja delante" id="delante"><img src="${src}" alt=""></div>
    <div class="pegatina"><b>PDF</b><span>para imprimir</span></div>
    <div class="rayos"></div>
    <script>
      const img = document.querySelector('img');
      const ajustar = () => {
        const apaisada = img.naturalWidth > img.naturalHeight;
        const w = apaisada ? 820 : 520;
        const h = Math.round(w * img.naturalHeight / img.naturalWidth);
        for (const el of document.querySelectorAll('.hoja')) { el.style.setProperty('--w', w + 'px'); el.style.setProperty('--h', h + 'px'); }
      };
      img.complete ? ajustar() : img.addEventListener('load', ajustar);
    </script>
  </body></html>`;
}

function portadaProximamente(titulo, tipo, color) {
  const tipos = {
    // Los mismos nombres que TIPOS en src/data/taxonomias.ts.
    tablero: 'Tableros y agendas', secuencia: 'Secuencias y rutinas', 'historia-social': 'Historias sociales',
    cuento: 'Cuentos', juego: 'Juegos', fichas: 'Fichas de trabajo', cartel: 'Carteles y tarjetas',
    plantilla: 'Plantillas y calendarios', registro: 'Registros', guia: 'Guías', situacion: 'Situaciones de aprendizaje',
    programacion: 'Programaciones', lista: 'Listas de comprobación',
  };
  // La bombilla 3D, como en la cabecera de la web y en los PDF (José, 08/12/2026).
  const simbolo = pathToFileURL(join(raiz, 'marca', '12-simbolo-3d-transparente.png')).href;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    ${estilosBase()}
    body { background: ${color.fondo}; }
    .tarjeta { position: absolute; inset: 120px 130px 130px; background: #fffdf8; border-radius: 28px;
      border: 5px dashed ${color.banda}; padding: 64px 70px; display: flex; flex-direction: column; justify-content: center;
      transform: rotate(-1.5deg); box-shadow: 0 30px 60px -30px rgb(30 43 85 / .4); }
    .tipo { font-family: 'Outfit'; font-weight: 700; font-size: 26px; letter-spacing: .08em; text-transform: uppercase; color: #46578c; margin: 0 0 18px; }
    h1 { font-family: 'Outfit'; font-weight: 700; font-size: 58px; line-height: 1.08; margin: 0; }
    .cinta { position: absolute; right: 70px; top: 70px; padding: 14px 30px; border-radius: 999px; background: #fff;
      border: 4px solid #1e2b55; font-family: 'Outfit'; font-weight: 700; font-size: 30px; transform: rotate(6deg); }
    .simbolo { position: absolute; left: 60px; bottom: 50px; width: 150px; height: 150px; }
    .simbolo img { width: 100%; height: 100%; }
  </style></head><body>
    <div class="circulo" style="width:520px;height:520px;left:-160px;top:-200px;background:${color.circulo1}"></div>
    <div class="circulo" style="width:420px;height:420px;right:-140px;bottom:-170px;background:${color.circulo2}"></div>
    <div class="tarjeta"><p class="tipo">${tipos[tipo] ?? ''}</p><h1>${escapar(titulo)}</h1></div>
    <div class="cinta">Próximamente</div>
    <div class="simbolo"><img src="${simbolo}" alt=""></div>
    <div class="rayos"></div>
  </body></html>`;
}

/**
 * Hasta `cuantas` portadas de material que se ve en la web, y el crédito de ARASAAC si alguna lleva sus
 * pictogramas (licencia CC BY-NC-SA en la ficha): la imagen viaja sola por las redes y tiene que citarlos.
 */
function muestrasVisibles(cuantas) {
  const lista = JSON.parse(readFileSync(join(raiz, 'src', 'data', 'bloqueados.json'), 'utf8'));
  const bloqueados = new Set(Object.values(lista).filter(Array.isArray).flat());
  const ids = MUESTRAS_REDES.filter((id) => !bloqueados.has(id) && existsSync(join(portadas, `${id}.webp`))).slice(
    0,
    cuantas,
  );
  const conArasaac = ids.some((id) => String(leerFicha(id).licencia ?? '').startsWith('CC BY-NC-SA'));
  return { ids, credito: conArasaac ? CREDITO_ARASAAC : '' };
}

/** Imagen para compartir la web (1200 × 630): logo, lema y una tira con portadas de material que se ve. */
function imagenRedes() {
  const { lema } = JSON.parse(readFileSync(join(raiz, 'src', 'data', 'sitio.json'), 'utf8'));
  const logo = pathToFileURL(join(raiz, 'marca', '08-logo-vertical-transparente.png')).href;
  const { ids, credito } = muestrasVisibles(5);
  const giros = [-2.5, 1.5, -1, 2, -1.5];
  const muestras = ids
    .map((id, i) => `<img src="${pathToFileURL(join(portadas, `${id}.webp`)).href}" alt="" style="transform: rotate(${giros[i]}deg)">`)
    .join('');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    ${estilosBase()}
    body { background: #fff6e6; }
    .cabecera { position: absolute; left: 90px; right: 80px; top: 44px; display: flex; align-items: center; gap: 48px; }
    .cabecera img { width: 236px; height: auto; flex: none; }
    .cabecera p { font-family: 'Young Serif'; font-size: 70px; line-height: 1.06; margin: 0; }
    .cabecera small { display: block; margin-top: 18px; font-family: 'Outfit'; font-weight: 600; font-size: 32px; color: #7a3fa5; }
    .muestras { position: absolute; left: 40px; right: 40px; top: 352px; display: flex; justify-content: center; gap: 20px; }
    .muestras img { width: 204px; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 16px; border: 4px solid #fff;
      box-shadow: 0 8px 22px rgb(30 43 85 / .16); }
    .credito { position: absolute; left: 60px; right: 60px; top: 548px; text-align: center; font-family: 'Outfit';
      font-weight: 600; font-size: 17px; color: #46578c; }
  </style></head><body>
    <div class="circulo" style="width:360px;height:360px;right:-90px;top:-120px;background:#fdf0c7"></div>
    <div class="circulo" style="width:300px;height:300px;left:-130px;bottom:-150px;background:#dcf3ea"></div>
    <div class="cabecera"><img src="${logo}" alt=""><p>${escapar(lema)}<small>Material de apoyo para Infantil y Primaria</small></p></div>
    <div class="muestras">${muestras}</div>
    ${credito ? `<div class="credito">${escapar(credito)}</div>` : ''}
    <div class="rayos"></div>
  </body></html>`;
}

/**
 * Cartel vertical (1000 × 1500, proporción 2:3) para Pinterest, que no guarda imágenes apaisadas.
 * Lleva el logo, el lema, las portadas de cuatro materiales que se ven en la web y, si hace falta,
 * el crédito de ARASAAC (muestrasVisibles).
 */
function imagenPinterest() {
  const { lema } = JSON.parse(readFileSync(join(raiz, 'src', 'data', 'sitio.json'), 'utf8'));
  const logo = pathToFileURL(join(raiz, 'marca', '08-logo-vertical-transparente.png')).href;
  const { ids, credito } = muestrasVisibles(4);
  const muestras = ids.map((id) => `<img src="${pathToFileURL(join(portadas, `${id}.webp`)).href}" alt="">`).join('');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    ${estilosBase()}
    body { background: #fff6e6; display: flex; flex-direction: column; align-items: center; padding: 72px 80px 0; text-align: center; }
    .logo { width: 330px; height: auto; position: relative; }
    p { position: relative; font-family: 'Young Serif'; font-size: 78px; line-height: 1.1; margin: 34px 0 0; }
    small { display: block; margin-top: 22px; font-family: 'Outfit'; font-weight: 600; font-size: 40px; color: #7a3fa5; }
    .muestras { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 26px; width: 100%; margin-top: 56px; }
    .muestras img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 22px; box-shadow: 0 6px 0 rgb(30 43 85 / 0.1); }
    .credito { position: relative; margin-top: 24px; max-width: 760px; font-family: 'Outfit'; font-weight: 600; font-size: 20px;
      line-height: 1.35; color: #46578c; }
    .web { position: relative; margin-top: 36px; font-family: 'Outfit'; font-weight: 700; font-size: 46px; }
  </style></head><body>
    <div class="circulo" style="width:520px;height:520px;right:-170px;top:-190px;background:#fdf0c7"></div>
    <div class="circulo" style="width:420px;height:420px;left:-190px;bottom:180px;background:#dcf3ea"></div>
    <img class="logo" src="${logo}" alt="">
    <p>${escapar(lema)}<small>Material de apoyo para Infantil y Primaria</small></p>
    <div class="muestras">${muestras}</div>
    ${credito ? `<div class="credito">${escapar(credito)}</div>` : ''}
    <div class="web">ideducando.es</div>
    <div class="rayos"></div>
  </body></html>`;
}

/**
 * Nombre del PDF de un material: el del campo «archivo» de su ficha o, si no lo tiene, su id. Casi siempre
 * coinciden; «Mi primer día en el cole nuevo» se llama como su portada (Lilia, 07/12/2026).
 */
function nombrePdf(id, archivo) {
  return typeof archivo === 'string' && archivo.startsWith('/descargas/') ? basename(archivo) : `${id}.pdf`;
}

/** Todos los datos de la ficha de un material (el frontmatter de su .md). */
function leerFicha(id) {
  const archivo = join(raiz, 'src', 'content', 'materiales', `${id}.md`);
  if (!existsSync(archivo)) return {};
  const bloque = readFileSync(archivo, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  return leerYaml(bloque) ?? {};
}

/** Lee los campos sencillos del frontmatter de una ficha (titulo, seccion, tipo y archivo). */
function leerFrontmatter(texto) {
  const bloque = texto.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const valor = (clave) => {
    const linea = bloque.match(new RegExp(`^${clave}:\\s*(.+)$`, 'm'))?.[1]?.trim() ?? '';
    return linea.replace(/^["']|["']$/g, '');
  };
  return { titulo: valor('titulo'), seccion: valor('seccion'), tipo: valor('tipo'), archivo: valor('archivo') };
}

function escapar(texto) {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
