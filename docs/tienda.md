# Tienda y pedidos por WhatsApp

La sección `#tienda` usa `assets/tienda.js`, `assets/tienda.css` y el catálogo
`tienda` de `content/site.json`. No usa servicios de pago ni envía mensajes
por sí sola: abre WhatsApp con el pedido del vendedor para que el cliente
lo revise y pulse Enviar. Punkies y Cerebro recibe sus productos en
+57 304 537 7640; Jimmy Jazz G.P., en +57 305 231 8020. El total está en COP y no incluye envío.

Cada producto tiene `id` estable, `producto`, `descripcion`, `categoria`, `precio`
(numérico en COP), `imagen` y `tallas` (lista vacía si no aplica). Pages CMS
permite editar esos campos y subir la imagen. No cambiar el ID de un producto
publicado: el carrito lo usa para recuperar la selección guardada.

El carrito distingue cada producto y talla, admite entre 1 y 99 unidades por
variante, permite quitar y seguir comprando. Guarda solo ID, talla y cantidad
en localStorage (`pyc-cart-v1`); recalcula precios y nombres desde el catálogo
actual. Funciona en memoria si el navegador bloquea almacenamiento. Al volver,
descarta productos o tallas eliminados del catálogo. Escucha cambios de otras
pestañas. No supone disponibilidad de inventario: se confirma por WhatsApp.

## Fotos de los productos

Las tres fotos originales aportadas en `Tienda.zip` están en `media/productos/`:

- `cd-cualquier-parecido-2018.jpeg`: CD de 2018.
- `camisa-mod-2.jpeg`: camisa Mod 2.
- `gorra-punkies.jpeg`: gorra.

El catálogo referencia estos archivos locales. Las fotos se conservan sin
recortes ni modificaciones; las tarjetas usan `object-fit: contain` para
mostrar el producto completo. Se verificaron formato JPEG, integridad y rutas.
Se pueden sustituir desde el campo `imagen` en Pages CMS.

## Validación

Se comprobó en DOM con jsdom: catálogo integrado con renderCMSContent, talla
obligatoria, variantes M/L separadas, suma de unidades repetidas, modificación
de cantidades, rechazo de vacíos/cero/negativos/decimales/>99, eliminación,
estado vacío, cierre y vuelta a tienda, recuperación al recargar, sincronización
entre pestañas, limpieza de datos inválidos, almacenamiento bloqueado y mensaje
codificado con destinatario, productos, tallas, cantidades, subtotales y total.
Los cambios se comprobaron con node --check y git diff --check.
No se envió ningún mensaje real. Falta revisión visual en navegador. Las tres fotos ya están incorporadas.

Caso de referencia: CD ×1 + camisa M ×2 + camisa L ×1 + gorra ×1 = $275.000.

## Jimmy Jazz G.P. y pedidos por vendedor

El enlace del menú `#jimmy-jazz` lleva a la sección dedicada a Jimmy, con una
presentación breve basada en la historia de la banda. Su catálogo independiente
está en `tienda_jimmy` de `content/site.json` y se edita en Pages CMS con los
mismos campos que la tienda de Punkies. Sus primeros cuatro productos son: los discos Humores y En la sima ($20.000 cada uno),
Las píldoras de la ira ($30.000) y Manual práctico del suicida ($50.000).
Sus cuatro fotos originales están en `media/productos/jimmy-jazz/`.

`renderShop(tienda, tienda_jimmy)` determina el vendedor por la lista de origen.
Los IDs de Jimmy usan internamente el prefijo reservado `jimmy:`; no incluir
ese prefijo al editar IDs en el CMS. Esto permite que ambos catálogos tengan
un mismo ID sin mezclar sus productos y conserva los carritos anteriores.
El vendedor y el teléfono nunca proceden de datos guardados en el navegador.

El carrito muestra vendedor, total general y subtotal de cada uno. Cada botón
de WhatsApp incluye únicamente las líneas y el subtotal de su destinatario.
En pedidos mixtos se muestran ambos botones y una explicación: el visitante
debe abrirlos y enviar cada mensaje por separado. Disponibilidad, pago y envío
se acuerdan con cada vendedor. Los botones abren mensajes preparados y no
anuncian que se hayan enviado.

La prueba `tests/carrito-vendedores.cjs` usa jsdom y productos ficticios solo
en memoria. Verifica separación de mensajes y totales, teléfonos, IDs iguales,
tallas, cambios, eliminaciones, restauración, carritos antiguos y bloqueos de
almacenamiento, sincronización entre pestañas, integración con CMS y regreso
a la sección de Jimmy. Para ejecutarla sin dependencias en el sitio:

```sh
npm install --prefix /tmp/pyc-tests jsdom
NODE_PATH=/tmp/pyc-tests/node_modules node tests/carrito-vendedores.cjs
```

No se envían mensajes reales. No hay productos ficticios en el catálogo publicado.

## Organización y nueva tanda de libros

El catálogo de Jimmy muestra Libros primero y Discos debajo, en grupos separados.
Ambas tiendas conservan sus grupos. Las tarjetas de ambas tiendas tienen
imágenes de 180 px de alto que se muestran completas, con cuatro columnas en
escritorio y tres, dos o una según el ancho de pantalla.

Se añadieron los 24 libros de `Libros.zip` con sus PNG originales y el precio
provisional indicado de $50.000 COP cada uno. Se conservaron los precios de los
cuatro artículos anteriores. El catálogo tiene 26 libros y dos discos.
La prueba del catálogo verifica los grupos en ese orden, los 28 productos,
los IDs únicos de los controles, los precios y un pedido de $1.320.000 por una
unidad de cada artículo de Jimmy. La tanda inicial se publicó con precios provisionales; la lista definitiva ya se incorporó según se describe a continuación.

## Lista definitiva de precios

Se aplicó la lista de 27 libros aportada por el propietario. Se completó el título
Catálogo de tronquitos con anecdotario y se distinguió Tablaturas de canciones
rosa, volumen II. Vademécum argólico, volumen II se añadió como producto separado
a $50.000. Su portada original, recibida en un ZIP independiente, está en
`media/productos/jimmy-jazz/libro-vademecum-argolico-ii.png`. Se distingue
de la imagen del primer volumen y se comprobó la integridad del PNG.

El catálogo tiene 27 libros y dos discos. Una unidad de cada libro suma
$1.295.000 COP; el total con los dos discos es $1.335.000 COP. Se comprobaron
el pedido con esos importes y la recuperación de carritos guardados usando
los precios actuales, incluso si el navegador contiene importes anteriores.
Los precios de los discos no cambian.

## CASIORQUESTA

Se añadió Disco — CASIORQUESTA a Jimmy Jazz por $20.000 COP, en el grupo Discos.
Su carátula original de `CASIORQUESTA.zip` se conserva en
`media/productos/jimmy-jazz/disco-casiorquesta.png`. El catálogo de Jimmy tiene
27 libros y tres discos. Los pedidos de este álbum usan el mismo carrito y
el WhatsApp de Jimmy, +57 305 231 8020.

## Nueva tanda de discos de Jimmy Jazz

Se incorporaron 17 discos de `Discos_Jimmy Jazz.zip`, con sus imágenes originales
y manteniendo Libros antes de Discos. Los discos cuestan $20.000 COP, salvo los
identificados como GP, a $30.000: Bodas de sangre, De GP para la sociedad,
La sagrada familia del mal, Los pecados capitales, Pintura de guerra y Punk Unpunked.
Los pecados capitales y Punk Unpunked se identificaron como GP por sus carátulas,
aunque sus nombres de archivo no incluían esa sigla.

`Conlas manos arriba - GP.png` contiene la misma carátula de Aquí no se mueve nadie.
El propietario aportó después la carátula correcta en `Con las manos arriba - GP.zip`.
Se incorporó como Disco — Con las manos arriba — GP por $30.000 COP, con el original
en `media/productos/jimmy-jazz/disco-con-las-manos-arriba-gp.png`.
El catálogo completo suma 27 libros y 21 discos, todos con pedidos al WhatsApp de Jimmy.

## Próximamente en la tienda de Punkies

Este lado hacia el enemigo · 2026 abre el grupo Discos, seguido del CD de 2018.
Debajo aparece el grupo Demás artículos con camisa y gorra. El nuevo álbum
usa `proximamente: true`, precio nulo y la carátula original de la sección Música.
Solo muestra «Próximamente»: no presenta precio, cantidad ni botón de compra.
Pages CMS permite cambiar el indicador cuando se confirme su lanzamiento.

El renderizador admite productos próximos sin precio, pero los excluye de los
carritos restaurados y de las altas al carrito. Las pruebas verifican el orden,
el reconocimiento de la categoría «CD · 2018», la ausencia de controles de compra
y la exclusión del álbum de pedidos incluso ante datos guardados o formularios
manipulados. El resto del carrito y los catálogos conservan su funcionamiento.

## Memorias USB de Jimmy Jazz

El catálogo de Jimmy añade el grupo Memorias USB, después de Libros y Discos.
Incluye MPUNK 3 — GP, MPUNK 3 — Jimmy Jazz y MPUNK 3 — Punkies y Cerebro,
a $50.000 COP cada una, incluidas las de GP. Se conservaron las tres imágenes
originales de `usb.zip` en `media/productos/jimmy-jazz/memoria-usb-mpunk-3-*.png`.

Los tres productos pertenecen al catálogo de Jimmy y sus pedidos se dirigen a
su WhatsApp, incluso el modelo de Punkies y Cerebro. El catálogo suma 27 libros,
21 discos y tres memorias USB. Las pruebas verifican grupo, orden, precio y
presencia de las tres variantes en el pedido de Jimmy, sin mezclarlas con Punkies.

## Preventa — Este lado hacia el enemigo, edición 2026

El disco conserva su ID este-lado-hacia-el-enemigo-2026 y pasa de próximamente
a comprable: proximamente=false, preventa=true y precio=40000 COP.
La descripción es «Edición 2026.» y la carátula oficial de alta resolución
se reutiliza con una nueva versión de URL para renovar la caché de la imagen.

La tarjeta muestra PRECIO EN PREVENTA, cantidad y AÑADIR AL CARRITO +.
El pedido de WhatsApp añade PREVENTA junto al nombre del disco. Los demás
artículos y los pedidos de Jimmy conservan su catálogo y destinatario.
No se han añadido fechas de entrega, descuentos ni condiciones sin confirmar.

La portada muestra preventa y precio a la izquierda del video y la carátula a
la derecha. Sus botones usan la misma clase btn primary de la tienda, añaden una copia y
abren directamente el carrito. Cada tarjeta recibe un ID estable
producto-ID y puede abrirse directamente con un enlace. Los enlaces antiguos a una ficha siguen funcionando; si el catálogo aún no
se cargó al llegar, renderShop desplaza a la tarjeta al terminar.
Los precios visibles con data-product-price se actualizan desde el catálogo,
la misma fuente que usa el carrito para calcular los totales.
El campo preventa se puede activar desde Pages CMS en Tienda.

Validación de esta versión con el script real y DOM simulado: compra del disco,
edición y precio visibles, enlace directo durante la carga, sincronización de
precios de portada, dos unidades por 80000 COP, pedido mixto separado por vendedor,
recalcular precios al refrescar catálogo y rechazo de cantidad inválida.
Una compra de dos discos de preventa y un CD 2018 suma 130000 COP para Punkies;
al añadir un disco de Jimmy por 20000 COP, el total general es 150000 COP y cada
mensaje conserva solo su subtotal. Son pruebas en memoria, sin envío de pedidos.
Sin navegador disponible para revisión visual; sintaxis JS, JSON, IDs, imágenes
y CSS comprobados. La comprobación posterior del propietario detectó que esa carátula seguía
siendo la versión anterior; ver la corrección de carátula.

## Precio regular, mensaje y compra directa de preventa

El precio de compra del CD sigue siendo precio=40000 COP. precio_regular=60000 se muestra
solo como referencia cuando hay preventa y es mayor que el precio vigente.
mensaje_preventa contiene «¡Reserva tu copia y prepárate para el ataque!».
Ambos se muestran en la portada y en la tarjeta del disco y están disponibles en
Pages CMS. La etiqueta ahora dice PRECIO DE PREVENTA.

Los dos botones COMPRAR EN PREVENTA usan data-preorder-cart con el ID del álbum.
Permanecen deshabilitados hasta cargar el catálogo; al pulsar se añade una unidad
y se abre el modal, conservando el resto del pedido. Si el disco ya está en el
carrito se suma una unidad, respetando el máximo de 99. No se navega a la tienda
ni se abre o envía WhatsApp automáticamente. El checkout posterior conserva
los destinatarios actuales por vendedor.
El flujo reutiliza addSelection tanto para formularios normales como para la
compra de preventa, con validación de cantidades, tallas y disponibilidad.

La carátula oficial se referencia con la misma versión nueva en portada,
sección Música, tarjeta, discografía y EPK. Se conserva el archivo anterior para respaldo. La nueva carátula se incorpora
con un nombre distinto, según la corrección siguiente.

Validación con el script real y DOM simulado: referencia de 60000 y compra por
40000; mensaje de preventa; clic directo al carrito con una copia añadida y sin
desplazamiento a tienda; máximo 99; tallas obligatorias de artículos normales;
pedidos mixtos separados por vendedor; recálculo desde el catálogo y protección
del botón cuando finaliza la preventa. No se enviaron pedidos reales.

## Corrección de carátula
La imagen anterior media/este-lado-hacia-el-enemigo-caratula.jpeg se conserva
como respaldo; cambiar parámetros de caché no había sustituido ese archivo.
El propietario subió la carátula nueva y se usa directamente su PNG original:
media/EsteLadoHaciaElEnemigo_Portada.png
Tamaño: 1405307 bytes. Dimensiones PNG: 740 × 742.
Blob nuevo: 20704237199990fa4784cb02968dab5a61d06425.
Blob anterior: 1e6ff2c7da37ad9f2df03e13021c98e79fc031d2.

El archivo nuevo se abrió y se comprobó visualmente contra la imagen aportada
por el propietario. Se actualizan las tres referencias HTML (portada, Música y
EPK) y las dos del catálogo (tienda y discografía). El nuevo nombre de archivo
evita reutilizar la dirección de la imagen anterior en la caché.
Las dimensiones del HTML corresponden al PNG. No se regenera ni se modifica la
ilustración. Los precios, el mensaje de preventa y la compra directa se conservan.

Comprobaciones: firma y dimensiones PNG, blobs distintos, cinco referencias al
archivo presente en la rama, ausencia de rutas anteriores en el HTML/catálogo
activos y conservación de los demás datos y de los controles de compra.

## Preventa simultánea de CD y LP

El CD conserva el ID este-lado-hacia-el-enemigo-2026, ahora identificado como
«CD — Este lado hacia el enemigo», por 40000 COP y referencia regular de 60000.
Se añade el producto independiente lp-este-lado-hacia-el-enemigo-2026,
«LP — Este lado hacia el enemigo», categoría «Vinilo · LP», por 100000 COP y
referencia regular de 120000. Ambos son edición 2026 y usan el vendedor Punkies
y Cerebro. No se han añadido fecha de entrega ni especificaciones no confirmadas.

La portada y la sección Música presentan CD y LP con importes y botones propios.
Cada botón añade una unidad de su formato y abre el carrito. Los IDs permiten
comprar los dos juntos, cambiar cantidades de forma independiente y recuperar
la selección al volver. El mensaje de WhatsApp identifica CD y LP en líneas
distintas. Solo se calculan los precios de preventa: CD + LP = 140000 COP;
CD + dos LP = 240000 COP. El precio regular no se usa en el total.

La tienda de Punkies tiene seis productos; las demás fichas y toda la tienda
de Jimmy conservan sus datos. «Vinilo · LP» se agrupa en DISCOS con el clasificador
existente, sin cambiar la lógica del carrito.
La carátula del CD conserva media/EsteLadoHaciaElEnemigo_Portada.png.
El propietario subió la foto original del LP: media/Vinilo_LP.png.
Se abrió y se comparó visualmente con la imagen aportada; PNG de 1585×992,
2749512 bytes y blob 57086af84d0364997f9eb61c8f11595300af1314.
La misma imagen se usa en la galería de portada y en su ficha de tienda.
El orden verificado en el catálogo es CD 2026, LP 2026 y CD 2018.

Validación con el script real y DOM simulado: cuatro botones directos, precios
sincronizados de ambos formatos, grupo Discos, dos productos distintos en el
pedido, total de 140000, aumento independiente de LP a dos unidades (240000),
cantidades inválidas, recuperación del carrito y separación de un pedido mixto
con Jimmy (240000 Punkies + 40000 Jimmy = 280000 COP).
No se enviaron pedidos. La imagen del LP se abrió y verificó; sigue pendiente la
revisión visual de la página en navegador, no disponible en esta tarea.

## LP sin fondo blanco
A petición del propietario se preparó una versión de la foto del LP con fondo
transparente mediante la herramienta de edición de imágenes. Se revisó
visualmente el recorte de la funda y el vinilo. Archivo de uso en portada y tienda:
media/Vinilo_LP_sin_fondo.png (1586×992, PNG RGBA).
El original media/Vinilo_LP.png se conserva intacto como respaldo.
En portada se quitan el borde y la sombra rectangular de esta imagen; en tienda
se elimina el fondo claro del elemento img de la ficha del LP.
Las comprobaciones incluyen firma PNG y canal RGBA, preservación de archivos
originales al crear el árbol Git, las dos referencias al nuevo recurso y que
el catálogo solo cambia en el campo imagen del LP. Sin cambios de precios,
productos, orden del catálogo o lógica de compra. No hubo navegador disponible
para revisar el resultado dentro de la página.
