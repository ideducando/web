# Guion del reel «Navidad» (José, 20/12/2026, con el guion que aprobó ese día): la felicitación que pidió Carlos. La
# fecha la deciden José y el equipo.
# Mismo formato y música que los demás reels. Parte del reel «Carta de deseos en mayúsculas». La v1 y la v2 llevan la
# voz de Carlota; la v3, la que sale, la voz clonada de Marta en ElevenLabs (José, 20/12). El guion es el mismo.
# Enseña las portadas de la carta de deseos, con pictogramas de ARASAAC: el texto del post lleva su crédito (nunca la
# voz ni las escenas). No habla del montaje ni de precios, y no dice «gratis». El cierre enseña ideducando.es sin leerlo.
# Cada frase se escribe como se ve en pantalla:
#   *palabras*          → palabra clave, con el subrayador amarillo
#   {se ve|se dice}     → lo que sale escrito y lo que lee la voz, si no coinciden
#   palabra |           → corta ahí el subtítulo (la barra no se ve ni se lee)
# «seccion» marca los cambios de escena; el lema sale en grande y no lleva subtítulo.
FRASES = [
    ('feliz',    '*¡Feliz Navidad* | de parte de *IdEducando*!'),
    ('ano',      'Este año hemos empezado a compartir | *material de apoyo* | para *el cole* y para *casa*.'),
    ('carta',    'Esta Navidad, | la *carta de deseos* ha llegado | a muchas *clases y casas*, | en *minúsculas* y en *mayúsculas*.'),
    ('gracias',  '*Gracias* a cada *familia* | y a cada *docente* | que lo ha usado con sus peques.'),
    ('descanso', 'Ahora toca *descansar* y disfrutar | de las fiestas *en familia*.'),
    ('enero',    'En *enero* volvemos | con *material nuevo* | para el *segundo trimestre*.'),
    ('lema',     '*Cada peque, una idea.*'),
    ('campana',  '*¡Felices fiestas!*'),
    ('campana',  'No te olvides de *seguirnos* | y darle a la *campanita*.'),
]

# Lo que se manda a ElevenLabs: el guion entero de una vez, con las etiquetas de tono y pausa.
LOCUCION = (
    '[happy] ¡Feliz Navidad de parte de IdEducando! [pause] '
    '[warmly] Este año hemos empezado a compartir material de apoyo para el cole y para casa. [pause] '
    'Esta Navidad, la carta de deseos ha llegado a muchas clases y casas, en minúsculas y en mayúsculas. [pause] '
    '[warmly] Gracias a cada familia y a cada docente que lo ha usado con sus peques. [pause] '
    'Ahora toca descansar y disfrutar de las fiestas en familia. [pause] '
    '[happy] En enero volvemos con material nuevo para el segundo trimestre. [pause] '
    '[warmly] Cada peque, una idea. [pause] '
    '[happy] ¡Felices fiestas! [short pause] No te olvides de seguirnos y darle a la campanita.'
)
