# Guion de un reel de IdEducando (plantilla: cámbialo entero). Cada frase se escribe como se ve en pantalla:
#   *palabras*          → palabra clave, con el subrayador amarillo
#   {se ve|se dice}     → lo que sale escrito y lo que lee la voz, si no coinciden (con ElevenLabs casi nunca hace falta)
#   palabra |           → corta ahí el subtítulo (la barra no se ve ni se lee)
# La sección marca la escena. El lema sale en grande, con su escena, y no lleva subtítulo.
# Antes de dar una cifra («más de 60 materiales»), cuéntala: ls src/content/materiales | wc -l
FRASES = [
    ('gancho', '¿Tu peque necesita *apoyo* | y no sabes qué *material* usar?'),
    ('web',    'En *ideducando.es* tienes | más de *60 materiales gratis*, listos para imprimir.'),
    ('lema',   '*Cada peque, una idea.*'),
    ('cierre', 'Descárgalos *gratis* en *ideducando.es*.'),
]

# Lo que se manda a ElevenLabs: el guion entero de una vez, sin marcas, con las etiquetas de tono y pausa.
LOCUCION = (
    '[warmly] ¿Tu peque necesita apoyo y no sabes qué material usar? [pause] '
    'En ideducando.es tienes más de 60 materiales gratis, listos para imprimir. [pause] '
    'Cada peque, una idea. [pause] '
    '[happy] Descárgalos gratis en ideducando.es.'
)
