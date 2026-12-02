# Guion del reel «¿Lo necesitas montado?» (José, 02/12/2026). Mismo formato, voz y música que «Presentación»
# y «Somos IdEducando». v2 (José, 02/12/2026): «con los pictogramas de tu elección», sin nombrar RORESMO ni ARASAAC;
# la frase nueva se generó sola y se pegó en la toma de la v1, en los silencios de antes y de después. Cada frase se escribe como se ve en pantalla:
#   *palabras*          → palabra clave, con el subrayador amarillo
#   {se ve|se dice}     → lo que sale escrito y lo que lee la voz, si no coinciden
#   palabra |           → corta ahí el subtítulo (la barra no se ve ni se lee)
# «seccion» marca los cambios de escena; el lema sale en grande y no lleva subtítulo.
FRASES = [
    ('gancho',   '¿Tu peque necesita *apoyo* | y no sabes qué *material* usar?'),
    ('gratis',   'En *ideducando.es* tienes | más de *60 materiales gratis*, listos para imprimir.'),
    ('follon',   'Pero *plastificar*, *encuadernar*, poner *anillas* y *velcro*… lleva su tiempo.'),
    ('montado',  '¿Lo necesitas *montado*? *Te lo montamos* nosotros, con los *pictogramas de tu elección*.'),
    ('envio',    'Y te lo mandamos | a tu *casa*, al *cole* o a tu *centro*, con un *envío rápido y seguro*, para que llegue *cuanto antes*.'),
    ('carino',   'Llega *perfectamente montado* | y hecho con mucho *cariño*.'),
    ('carino',   'Con sus *instrucciones de uso*, y un *pequeño detalle* | por confiar en nosotros.'),
    ('facil',    'Queremos *facilitarte la vida*: nosotros lo montamos | y tú lo disfrutas con tu peque.'),
    ('contacto', 'Solo tienes que *escribirnos*: pulsa *«¿Lo necesitas montado?»* en la ficha del material.'),
    ('lema',     '*Cada peque, una idea.*'),
    ('cierre',   'Y si lo prefieres *gratis*, descárgalo en *ideducando.es*.'),
]

# Lo que se manda a ElevenLabs: el guion entero de una vez, con las etiquetas de tono y pausa.
LOCUCION = (
    '[warmly] ¿Tu peque necesita apoyo y no sabes qué material usar? [pause] '
    'En ideducando.es tienes más de 60 materiales gratis, listos para imprimir. [short pause] '
    'Pero plastificar, encuadernar, poner anillas y velcro… lleva su tiempo. [pause] '
    '[happy] ¿Lo necesitas montado? Te lo montamos nosotros, con los pictogramas de tu elección. [short pause] '
    '[warmly] Y te lo mandamos a tu casa, al cole o a tu centro, con un envío rápido y seguro, para que llegue cuanto antes. [short pause] '
    'Llega perfectamente montado y hecho con mucho cariño. Con sus instrucciones de uso, y un pequeño detalle por confiar en nosotros. [pause] '
    'Queremos facilitarte la vida: nosotros lo montamos y tú lo disfrutas con tu peque. [short pause] '
    'Solo tienes que escribirnos: pulsa «¿Lo necesitas montado?» en la ficha del material. [pause] '
    'Cada peque, una idea. [pause] '
    '[happy] Y si lo prefieres gratis, descárgalo en ideducando.es.'
)
