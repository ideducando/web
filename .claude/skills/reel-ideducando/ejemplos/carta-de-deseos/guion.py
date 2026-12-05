# Guion del reel «Carta de deseos» (José, 04/12/2026, para publicarlo esa misma noche). Mismo formato, voz y música
# que «Presentación», «Somos IdEducando» y «¿Lo necesitas montado?». No habla del montaje: solo del material gratis.
# Enseña páginas del PDF con pictogramas de ARASAAC: el texto del post lleva su crédito (nunca la voz ni las escenas).
# Cada frase se escribe como se ve en pantalla:
#   *palabras*          → palabra clave, con el subrayador amarillo
#   {se ve|se dice}     → lo que sale escrito y lo que lee la voz, si no coinciden
#   palabra |           → corta ahí el subtítulo (la barra no se ve ni se lee)
# «seccion» marca los cambios de escena; el lema sale en grande y no lleva subtítulo.
FRASES = [
    ('gancho',    '¿Cómo escribe su *carta de deseos* | un peque que todavía *no escribe*?'),
    ('manera',    'Con esta plantilla, | cada peque lo dice *a su manera*.'),
    ('niveles',   'Tiene *tres niveles*: con *pictogramas*, | con *frases para completar* | o con *sus palabras*.'),
    ('senala',    'Quien no pega, *señala*, | y un adulto lo pega.'),
    ('deseos',    'Trae *44 deseos* para recortar.'),
    ('deseos',    'Primero, los que *no se compran*, | como un *abrazo* o ir al *parque*.'),
    ('dibujar',   'Si falta alguien importante, | se *dibuja* en una *casilla en blanco*.'),
    ('versiones', 'Y hay versión para los *Reyes Magos* | y para *Papá Noel*, para quien los celebre.'),
    ('igual',     'Una carta con pictogramas | vale *lo mismo* que una escrita.'),
    ('gratis',    'Es *gratis*, | y lo será *siempre*.'),
    ('lema',      '*Cada peque, una idea.*'),
    ('cierre',    'Descárgala en *ideducando.es*.'),
    ('campana',   'Si no te quieres perder | ninguno de *nuestros materiales*, | dale a la *campana de notificaciones*.'),
]

# Lo que se manda a ElevenLabs: el guion entero de una vez, con las etiquetas de tono y pausa.
# v2 (José, 04/12/2026, noche): la última frase, la de la campana, se generó aparte con la misma voz (2 tomas,
# 200 créditos; se quedó la 2) y se pegó detrás de «Descárgala en ideducando.es» con 0,75 s de pausa
# (toma-unida.wav). El resto es la toma 1 de la v1.
LOCUCION = (
    '[warmly] ¿Cómo escribe su carta de deseos un peque que todavía no escribe? [pause] '
    'Con esta plantilla, cada peque lo dice a su manera. [short pause] '
    'Tiene tres niveles: con pictogramas, con frases para completar o con sus palabras. [short pause] '
    'Quien no pega, señala, y un adulto lo pega. [pause] '
    '[happy] Trae 44 deseos para recortar. [short pause] '
    '[warmly] Primero, los que no se compran, como un abrazo o ir al parque. [short pause] '
    'Si falta alguien importante, se dibuja en una casilla en blanco. [pause] '
    'Y hay versión para los Reyes Magos y para Papá Noel, para quien los celebre. [pause] '
    'Una carta con pictogramas vale lo mismo que una escrita. [pause] '
    '[happy] Es gratis, y lo será siempre. [pause] '
    'Cada peque, una idea. [pause] '
    '[happy] Descárgala en ideducando.es. [pause] '
    '[happy] Si no te quieres perder ninguno de nuestros materiales, dale a la campana de notificaciones.'
)
