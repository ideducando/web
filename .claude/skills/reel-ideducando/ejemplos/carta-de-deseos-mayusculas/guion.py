# Guion del reel «Carta de deseos en mayúsculas» (José, 17/12/2026: «ahora también está disponible la carta de deseos
# en mayúsculas igual que en minúsculas, para los nenes que tienen dificultades…, lo hacemos pensando en todos»).
# Mismo formato, voz y música que los demás reels. Parte del reel «Carta de deseos» (ejemplos/carta-de-deseos).
# Enseña páginas y portadas de los dos PDF, con pictogramas de ARASAAC: el texto del post lleva su crédito (nunca la
# voz ni las escenas). No habla del montaje ni de precios, y no dice «gratis».
# Cada frase se escribe como se ve en pantalla:
#   *palabras*          → palabra clave, con el subrayador amarillo
#   {se ve|se dice}     → lo que sale escrito y lo que lee la voz, si no coinciden
#   palabra |           → corta ahí el subtítulo (la barra no se ve ni se lee)
# «seccion» marca los cambios de escena; el lema sale en grande y no lleva subtítulo.
FRASES = [
    ('gancho',   '¿Hay peques en tu clase | que solo reconocen las *mayúsculas*?'),
    ('novedad',  'Nuestra *carta de deseos* | ya está también *en mayúsculas*.'),
    ('para',     'Para quien *empieza a leer* | o necesita *más apoyo* con la lectura.'),
    ('igual',    'Las mismas *nueve cartas* en tres niveles | y los *44 deseos* en pictogramas.'),
    ('dos',      'Ahora son *dos documentos*: | uno en *minúsculas* | y otro en *mayúsculas*.'),
    ('dos',      'Descargas *solo el que necesitas*, | con menos hojas para imprimir.'),
    ('todos',    'Cada peque aprende *a su ritmo*, | y hacemos el material | *pensando en todos*.'),
    ('lema',     '*Cada peque, una idea.*'),
    ('web',      'Las dos están en *ideducando.es*.'),
    ('campana',  'No te olvides de *seguirnos* | y darle a la *campanita*.'),
]

# Lo que se manda a ElevenLabs: el guion entero de una vez, con las etiquetas de tono y pausa.
LOCUCION = (
    '[warmly] ¿Hay peques en tu clase que solo reconocen las mayúsculas? [pause] '
    '[happy] Nuestra carta de deseos ya está también en mayúsculas. [short pause] '
    '[warmly] Para quien empieza a leer o necesita más apoyo con la lectura. [pause] '
    'Las mismas nueve cartas en tres niveles y los 44 deseos en pictogramas. [pause] '
    'Ahora son dos documentos: uno en minúsculas y otro en mayúsculas. [short pause] '
    'Descargas solo el que necesitas, con menos hojas para imprimir. [pause] '
    '[warmly] Cada peque aprende a su ritmo, y hacemos el material pensando en todos. [pause] '
    'Cada peque, una idea. [pause] '
    '[happy] Las dos están en ideducando.es. [pause] '
    '[happy] No te olvides de seguirnos y darle a la campanita.'
)
