# Herramientas

Programas de apoyo que **no se publican** en la web. Sirven para generar los PDF del material gratuito y para revisar la web antes de publicarla.

## Instalar (una vez)

```bash
cd herramientas
npm install
npx playwright install chromium webkit   # los navegadores que imprimen los PDF y revisan la web
```

También hace falta Python 3 con `pypdf` (`pip install pypdf`) para completar los metadatos de los PDF y dejar bien sus marcadores, y Poppler (`pdftoppm`) para las miniaturas. Si faltan, los PDF se generan igual y el programa avisa. Poppler trae también `pdftotext`, que usa la revisión para comprobar la cita de ARASAAC.

## Generar los PDF y las portadas

```bash
npm run pdf                          # todos
npm run pdf -- agenda-visual-semanal # solo uno
```

- Cada documento es un HTML de la carpeta `pdf/` con los estilos comunes de `pdf/comun.css`.
- Los pictogramas de ARASAAC que usan los materiales están en `pdf/pictogramas/`, con su licencia y cómo añadir más en el `LEEME.md` de esa carpeta. Algunos materiales generan sus casillas a partir de una lista de palabras escrita al final del HTML: para cambiar una palabra, se cambia en esa lista.
- Las ilustraciones propias de algunas portadas están en `pdf/ilustraciones/`: la pandilla de «Pausas activas para todos», la niña con su carta de «Carta de deseos» y la carpeta de «Registro de sesiones de PT y AL». Se hicieron con Google Flow el 08/12/2026, sin texto y sobre fondo blanco. Claude les quitó el fondo, las recortó a su contenido y las dejó en 256 colores sin tramado: así cada PDF engorda medio megabyte en vez de uno y medio, sin diferencia a la vista. Para cambiar una, se prepara igual el PNG nuevo, se guarda con el mismo nombre y se rehace su PDF (`npm run pdf -- <id>`).
- Si un documento empieza con portada, su HTML lleva la regla `@page :first` con margen cero. Sin ella, Chromium descoloca la portada cuando lleva imágenes.
- La hoja «Cómo montarlo» la escribe `generar.mjs` con los datos de la ficha (`src/lib/montaje.mjs`) en el hueco `<section class="montaje" data-montaje>` del HTML. Si la ficha lleva `montaje_pdf: false`, el HTML va sin ese hueco y el PDF, sin esa hoja; la ficha de la web sigue enseñando «Cómo montarlo» y el botón «¿Lo necesitas montado?». Así lo pidió el equipo el 03/12/2026 para la carta de deseos y las pausas activas. Si la ficha y el HTML no cuadran, `generar.mjs` se para y avisa.
- La lista de comprobación de la programación se construye a partir de `src/data/programacion.json`, el mismo archivo que usa la versión interactiva de la web.
- La «Escalera de habilidades específicas de PT y AL» se construye con `pdf/escalera-habilidades.mjs`. Las áreas y las habilidades están en `pdf/escalera-habilidades-datos.mjs`: para cambiar una habilidad, se cambia ahí.
- Los cuatro calendarios del curso 2026-2027 (por meses, por semanas, «Semana de apoyos» y «Semana en el aula») salen de `pdf/calendarios-cole.mjs`. Los días sin cole están arriba, con su fuente en el BORM; para el curso siguiente, se cambian las fechas ahí y se añaden las fichas nuevas.
- Lo que se construye con un programa se guarda como `pdf/<id>.generado.html`, que no se sube al repositorio.
- Los PDF salen en `public/descargas/`, etiquetados para lectores de pantalla, con título, idioma, autoría y marcadores.
- Los marcadores (el índice lateral del lector de PDF, que usan también los lectores de pantalla) salen de los títulos `h1` a `h6`. Chromium los escribe con las letras que pinta: junta dos palabras donde un título salta de línea («Tarjetasde trazo») o donde un margen las separa («5Exploto»), y a veces repite el título. `generar.mjs` lee cada título como se ve en la hoja y `metadatos.py` corrige su marcador, sin tocar las páginas. Si un marcador no cuadra con su título, avisa y solo devuelve los espacios que faltan.
- En los títulos con `<br />` se pone `&nbsp;` antes del salto, salvo si el título va centrado: ahí el espacio duro correría la línea.
- Chromium se abre sin «hinting» (el ajuste de las letras a los píxeles), como se hicieron los PDF publicados. Con él, el texto se corre y algunos PDF ganan una página.
- Las portadas (1200 × 900) salen en `public/portadas/`. Si una ficha no tiene PDF todavía, su portada lleva el aviso «Próximamente».

## Las fotos de la galería

Cada ficha tiene una galería, como las fotos de un producto en cualquier tienda: la portada y algunas páginas de dentro, que se pasan con las flechas, con las miniaturas o con el dedo.

```bash
npm run vistas                          # todo el material gratuito
npm run vistas -- agenda-visual-semanal # solo uno
```

- Lee cada PDF de `public/descargas/` y guarda en `public/vistas/<id>/` la página 1 y las siguientes, hasta 5, sin la hoja «Cómo montarlo». Si la ficha tiene el campo `vistas`, saca esas páginas.
- Apunta en `src/data/vistas.json` cuántas páginas tiene cada PDF y el título de cada página, que la ficha usa en el texto alternativo.
- `npm run pdf` lo ejecuta solo al terminar, con los PDF que acaba de hacer. Ejecútalo a mano si cambias el campo `vistas` de una ficha.

### La tienda

La tienda enseña lo que será de pago. Sus fuentes no están en este repositorio, que es público: están en la carpeta privada del material de pago. Para rehacer sus fotos:

```bash
FUENTES_PAGO=/ruta/a/material-de-pago npm run vistas -- tienda
FUENTES_PAGO=/ruta/a/material-de-pago npm run vistas -- tienda/ortografia-por-reglas   # solo uno
```

- Cada producto dice en su ficha (`src/content/tienda/`) qué archivo usar (`fuente`) y qué páginas enseñar (`muestra`).
- Las páginas nítidas salen a 840 px por el lado largo: se ven bien en pantalla y no sirven para imprimir.
- Las bloqueadas se reducen a 110 px, se difuminan y se vuelven a agrandar. Así el archivo publicado no guarda nada legible, aunque alguien lo descargue. Nunca se difumina solo con CSS.
- Los productos sin páginas (kits, asesorías) usan una ilustración propia en SVG, en `public/tienda/<id>/portada.svg`.
- Nada de la tienda lleva pictogramas de ARASAAC.

## Revisar la web

Primero hay que construirla desde la raíz del proyecto con `npm run build`. Después:

```bash
npm run comprobar
```

Revisa que no haya enlaces internos rotos ni palabras pegadas a un enlace o a una negrita, y pasa axe-core (una herramienta de revisión automática de accesibilidad) por todas las páginas, en móvil y en escritorio, con las pautas WCAG 2.2 de nivel A y AA. También comprueba que nada se salga de la pantalla: imitando un iPhone a 390 px, en un móvil pequeño de 320 px y con WebKit, el motor de Safari. Lo mismo se ejecuta solo en cada PR.

Además lee cada PDF con pictogramas de ARASAAC (los de licencia CC BY-NC-SA 4.0) y comprueba que lleva la cita completa: el autor (Sergio Palao), el origen (ARASAAC), la propiedad (Gobierno de Aragón) y la licencia (Creative Commons BY-NC-SA). Para leer los PDF usa `pdftotext`, de Poppler. Si en tu equipo no está, esa parte se omite con un aviso; en GitHub Actions se instala y siempre se hace.

Si en tu equipo no está instalado WebKit, esa pasada se omite con un aviso; en GitHub Actions siempre se hace.

La revisión automática no lo detecta todo: hay que probar también con teclado y con un lector de pantalla.
