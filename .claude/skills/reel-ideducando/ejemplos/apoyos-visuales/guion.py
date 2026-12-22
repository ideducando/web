# Guion del reel «Apoyos visuales en casa» (José, 22/12/2026, con el guion que propuso Nube el 21/12). Sale el
# miércoles 23/12, el día que el material sale en la web (idea de Lilia: en vacaciones se pasa más tiempo en casa).
# Mismo formato y música que los demás reels. Parte del reel «Carta de deseos en mayúsculas». Lleva la voz clonada de
# Marta en ElevenLabs (José, 22/12), así que se publica con la etiqueta de contenido hecho con IA.
# Enseña la portada y las páginas del PDF, con pictogramas de ARASAAC: el texto del post lleva su crédito (nunca la
# voz ni las escenas). No habla del montaje ni de precios, y no dice «gratis».
# Cada frase se escribe como se ve en pantalla:
#   *palabras*          → palabra clave, con el subrayador amarillo
#   {se ve|se dice}     → lo que sale escrito y lo que lee la voz, si no coinciden
#   palabra |           → corta ahí el subtítulo (la barra no se ve ni se lee)
# «seccion» marca los cambios de escena; el lema sale en grande y no lleva subtítulo.
FRASES = [
    ('casa',     'En *vacaciones* pasamos | más tiempo *en casa*.'),
    ('guia',     'Por eso os traemos | *Apoyos visuales en casa*, | una *guía para familias*.'),
    ('que',      'Un *apoyo visual* es algo | que *se ve* y ayuda a entender | *qué va a pasar*.'),
    ('trae',     'Trae *tres plantillas* | para los momentos que más cuestan | y *40 tarjetas* de casa.'),
    ('ejemplo',  'Por ejemplo, antes de salir: | *primero, vestirse*; | *después, al parque*.'),
    ('usar',     '*Elegid una plantilla* | y usadla *siempre igual*.'),
    ('web',      'La tienes en *ideducando.es*.'),
    ('lema',     '*Cada peque, una idea.*'),
    ('campana',  '*¡Felices fiestas!*'),
    ('campana',  'No te olvides de *seguirnos* | y darle a la *campanita*.'),
]

# Lo que se manda a ElevenLabs: el guion entero de una vez, con las etiquetas de tono y pausa.
LOCUCION = (
    '[warmly] En vacaciones pasamos más tiempo en casa. [short pause] '
    'Por eso os traemos «Apoyos visuales en casa», una guía para familias. [pause] '
    'Un apoyo visual es algo que se ve y ayuda a entender qué va a pasar. [pause] '
    'Trae tres plantillas para los momentos que más cuestan y 40 tarjetas de casa. [pause] '
    'Por ejemplo, antes de salir: primero, vestirse; después, al parque. [pause] '
    '[warmly] Elegid una plantilla y usadla siempre igual. [pause] '
    '[happy] La tienes en ideducando.es. [pause] '
    '[warmly] Cada peque, una idea. [pause] '
    '[happy] ¡Felices fiestas! [short pause] No te olvides de seguirnos y darle a la campanita.'
)
