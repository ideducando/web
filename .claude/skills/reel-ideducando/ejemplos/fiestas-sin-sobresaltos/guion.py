# Guion del reel «Fiestas sin sobresaltos», v4 (José, 09/12/2026: «ponerlo como que ya está disponible en nuestra
# tienda… y hacer la guía o la ruta de cómo tienen que hacer para comprarlo… que sea la promoción del material que
# estamos vendiendo ahora mismo»). Precios del 09/12/2026: el PDF, 2,50 €, y montado, 5,95 €, más el envío.
# Cambia el final: fuera «Muy pronto, en la tienda de ideducando.es» y la campana; después del lema, la venta con los
# precios y la ruta para comprarlo. Las dos frases nuevas se generaron aparte con la misma voz y se pegaron detrás del
# lema (empalmar4.py), que es donde iba el cierre. Para que el reel no pase de 75 s, sale la frase del cartel de la
# entrada («En la entrada, un cartel pide aplaudir suave») y la pausa entre «roresmo» y «base» baja de 1,1 s a 0,6 s.
# Sin precio tachado: «Precio de lanzamiento» sale solo en pantalla. Ni ARASAAC ni «gratis».
# v3 (José, 09/12/2026, 13:22: «Al vídeo hay que agregarle que el material de
# Fiesta sin Sobresalto está hecho con pictogramas de RORESMO hecho por nosotros mismos bajo nuestra marca de
# IdEducando, que nos pertenecen a nosotros… son pictogramas en 3D… estamos construyendo nuestra propia base de
# pictogramas en base a las necesidades de los niños y del material que vamos generando»).
# Es el primer reel que nombra RORESMO: lo decidió José para este reel el 09/12/2026 (la regla de redes del 04/12/2026
# decía que no se nombraba). Cuando la voz dice «RORESMO», salen chorros de pictogramas 3D desde las cuatro esquinas
# del reel hacia el centro (José, 13:26).
# v2 (José, 09/12/2026, 12:23: «fiesta sin sobre salto no es gratis, va con RORESMO con los nuevos pictogramas y será de
# pago… Ese material no debe llevar Arasaac»): enseña la versión de pago, con los pictogramas 3D propios. Ni ARASAAC
# ni la palabra «gratis», y el texto del post no lleva el crédito de ARASAAC. No habla del montaje. Todavía no se
# vende: dice «Muy pronto», sin precios.
# La voz es la de la v2 (toma 1 de la v1, sin «Es gratis, y lo será siempre» y con el cierre nuevo) con las dos frases
# de RORESMO metidas entre «clase» y el lema: generadas aparte con la misma voz (toma 1 de 2, 277 créditos cada una)
# y pegadas con una pausa de cambio de sección a cada lado y el mismo volumen (empalmar3.py).
# Cada frase se escribe como se ve en pantalla:
#   *palabras*          → palabra clave, con el subrayador amarillo
#   {se ve|se dice}     → lo que sale escrito y lo que lee la voz, si no coinciden
#   palabra |           → corta ahí el subtítulo (la barra no se ve ni se lee)
# «seccion» marca los cambios de escena; el lema sale en grande y no lleva subtítulo.
FRASES = [
    ('gancho',     'Llega el *festival de Navidad*, | con mucho *ruido* y mucha *gente*.'),
    ('trago',      'Para quien lleva mal los *cambios*, | puede ser un *mal trago*.'),
    ('antes',      'Con *Fiestas sin sobresaltos*, | se lo cuentas *antes* de que llegue.'),
    ('historia',   'Trae una *historia social* con *huecos* | para la fiesta *de tu cole*.'),
    ('agenda',     'En la *agenda con velcro*, | cada momento que acaba | pasa a *«Terminado»*.'),
    ('participar', 'Elegís *juntos* cómo participa: | en el *escenario* | o mirando *desde su sitio*.'),
    ('descanso',   'Si necesita parar, | tiene un *plan de descanso* | y *tarjetas* para pedirlo.'),
    ('avisos',     'Quien presenta | *avisa antes* con una tarjeta: | *«Ahora, un ruido fuerte»*.'),
    ('clase',      'Vale para *cualquier fiesta* del cole | y le viene bien | a *toda la clase*.'),
    ('roresmo',    'Está hecho con *RORESMO*, | nuestros propios *pictogramas en 3D*. | Los hacemos nosotros, | con la marca *IdEducando*, | y son *nuestros*.'),
    ('base',       'Estamos *construyendo* | nuestra propia *base de pictogramas*, | según lo que necesitan *los peques* | y el *material* que vamos creando.'),
    ('lema',       '*Cada peque, una idea.*'),
    ('venta',      '*Ya está a la venta* | en nuestra *tienda*: | el PDF, a *{2,50 €|dos euros con cincuenta}*, | y montado, a *{5,95 €|cinco euros con noventa y cinco}*, | más el envío.'),
    ('ruta',       'Entra en *ideducando.es*, | pulsa *«Tienda»* | y elige *PDF* o *montado*.'),
]

# La locución entera, como suena en el reel (v1 entera de una vez; en la v2, solo la frase del cierre; en la v3, solo
# las dos frases de RORESMO; en la v4, solo la venta y la ruta), con las etiquetas de tono.
LOCUCION = (
    '[warmly] Llega el festival de Navidad, con mucho ruido y mucha gente. [short pause] '
    'Para quien lleva mal los cambios, puede ser un mal trago. [pause] '
    '[happy] Con Fiestas sin sobresaltos, se lo cuentas antes de que llegue. [pause] '
    '[warmly] Trae una historia social con huecos para la fiesta de tu cole. [short pause] '
    'En la agenda con velcro, cada momento que acaba pasa a Terminado. [short pause] '
    'Elegís juntos cómo participa: en el escenario o mirando desde su sitio. [pause] '
    'Si necesita parar, tiene un plan de descanso y tarjetas para pedirlo. [short pause] '
    'Quien presenta avisa antes con una tarjeta: Ahora, un ruido fuerte. [short pause] '
    'Vale para cualquier fiesta del cole y le viene bien a toda la clase. [pause] '
    '[warmly] Está hecho con Roresmo, nuestros propios pictogramas en 3D. [short pause] '
    'Los hacemos nosotros, con la marca IdEducando, y son nuestros. [pause] '
    'Estamos construyendo nuestra propia base de pictogramas, según lo que necesitan los peques y el material que vamos creando. [pause] '
    'Cada peque, una idea. [pause] '
    '[happy] Ya está a la venta en nuestra tienda: el PDF, a dos euros con cincuenta, y montado, a cinco euros con '
    'noventa y cinco, más el envío. [pause] '
    'Entra en ideducando.es, pulsa Tienda y elige PDF o montado.'
)

# v4: lo único que se mandó a ElevenLabs (las dos frases nuevas, de una vez).
LOCUCION_V4 = (
    '[happy] Ya está a la venta en nuestra tienda: el PDF, a dos euros con cincuenta, y montado, a cinco euros con '
    'noventa y cinco, más el envío. [pause] '
    'Entra en ideducando.es, pulsa Tienda y elige PDF o montado.'
)
