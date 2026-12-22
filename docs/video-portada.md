# Video promocional en la portada

## Estado
El propietario incorporó media/PROMO.mp4 al repositorio el 11 de diciembre de
2026, después de preparar una copia más liviana. Tamaño: 18.266.254 bytes
(aproximadamente 18,3 MB). Blob: 3f8df313e427147bf01ead95cab0f2e0511a1593.
El archivo coincide con la ruta utilizada por el reproductor.

La máquina de procesamiento no llegó a estar disponible. No se pudo descargar,
inspeccionar los códecs ni reproducir el archivo en un navegador desde esta tarea.
Se publica la integración solicitada con controles nativos y recuperación de
las cuatro fotos si el navegador no puede reproducir el MP4. No afirmar una
comprobación visual o auditiva que no se realizó.

## Archivo
Ruta: media/PROMO.mp4 (se distingue entre mayúsculas y minúsculas).
Para próximas versiones, preferir MP4 con video H.264, audio AAC e inicio rápido
(fast start), optimizado a 720p o 1080p. El límite de carga por la interfaz web de
GitHub es 25 MiB. Guardar el original fuera del repositorio antes de comprimir.

## Comportamiento
El video se muestra completo, sin recortar textos ni contenido. Conserva la
franja de portada en escritorio y se adapta al formato del archivo en móvil.
Intenta iniciar con audio a volumen completo cuando el navegador lo permite.
Si la política de autoplay bloquea el sonido, continúa silenciado y muestra el
botón ACTIVAR SONIDO. Ese botón activa el audio y solicita reproducir dentro del
clic o toque de la persona; después permite SILENCIAR. Se conservan los controles
nativos para pausar, cambiar volumen y ver en pantalla completa. Con reducción de movimiento o ahorro de
datos, se espera a que la persona pulse reproducir. Si el navegador bloquea el
inicio automático, los controles permiten iniciarlo manualmente.
Las fotos originales siguen en el HTML: aparecen mientras se obtiene la
información del video, si JavaScript está desactivado o si el archivo falla.

## Fondo y controles de audio
Los lados se llenan con una ampliación desenfocada y oscurecida del video. El
reproductor nítido permanece centrado y completo. Un canvas decorativo de 640×360
copia cuadros del mismo reproductor, a un máximo aproximado de 12 cuadros por
segundo: no se carga ni decodifica un segundo MP4 y no hay una segunda pista de
audio que pueda sonar duplicada o desincronizada. El canvas se detiene al pausar,
ocultar la pestaña o activar reducción de movimiento. Al buscar otro momento se
actualiza el fondo con ese cuadro. Si canvas no está disponible queda un fondo
oscuro de respaldo y el video principal conserva sus controles.
El botón de audio permanece visible en la esquina superior derecha y refleja
también cambios de volumen realizados en los controles nativos.
Los intentos de reproducción pendientes se invalidan al pausar, cambiar la
preferencia de movimiento o pulsar el botón, evitando que un rechazo anterior
vuelva a silenciar la decisión reciente de la persona.

## Respaldo y restauración
Rama: codex/respaldo-portada-fotos-20261211.
Commit de la portada original: 73dda1dd5d01c9a57e45f7aa55b617d3bc2508dd.
Para regresar a las fotos, retirar la carga de assets/promo.js del index; las fotos
ya están presentes y visibles por defecto. Retirar también el bloque cover-promo
si se quiere limpiar el HTML. Mantener el resto del inicio y sus botones.

## Validación
Archivo y tamaño comprobados en el árbol de GitHub; las cuatro fotografías
conservan sus blobs originales. Sintaxis JavaScript, IDs del HTML y CSS
comprobados. DOM simulado: audio automático permitido; audio bloqueado con continuación
silenciada; autoplay bloqueado con activación mediante un toque; preferencias de
movimiento y datos; ausencia de canvas; requestAnimationFrame alternativo;
rechazo tardío de un intento anterior; dibujado del fondo con proporción
conservada, frecuencia limitada, pausa en pestaña oculta y recuperación de fotos.
Pendiente revisión visual y auditiva del MP4 en un navegador real.

## Preventa en la franja

Se incorpora la propuesta aprobada: PREVENTA, título del álbum, Edición 2026,
precio de preventa de 40000 COP, precio regular de 60000 COP, mensaje de reserva
y botón COMPRAR EN PREVENTA a la izquierda; video completo en el centro
y carátula oficial a la derecha. El botón comparte diseño con los de la tienda
y añade una copia del disco al carrito, abriéndolo directamente. Los 60000 COP
son una referencia y no intervienen en el precio de compra de la preventa.
Hasta 900 px, el video ocupa la primera fila y la oferta y carátula quedan debajo.
Hasta 600 px se prioriza la oferta bajo el video y se omite la carátula decorativa
duplicada; la imagen del producto sigue visible en la tienda.
El fondo desenfocado, el audio, los controles y la alternativa con las cuatro
fotografías conservan su funcionamiento. No se modifica el archivo PROMO.mp4.

La portada y la ficha incluyen «¡Reserva tu copia y prepárate para el ataque!».
El precio regular y ese mensaje se actualizan desde el catálogo. En escritorio
se amplía la altura de la franja para acomodar los dos precios y la llamada a
reservar; la disposición móvil sigue colocando la oferta debajo del video.

## Dos formatos: CD y LP

La oferta de la izquierda presenta dos tarjetas: CD por 40000 COP (regular 60000)
y LP · VINILO por 100000 COP (regular 120000). Los botones COMPRAR CD y RESERVAR LP
añaden el formato elegido y abren el carrito. El mensaje de reserva se conserva
debajo de ambas opciones. La sección Música también distingue los dos formatos.
A la derecha se muestran a la vez la carátula del CD arriba y la foto de funda y
vinilo del LP debajo, con etiquetas claras. El video central y su sonido mantienen
su comportamiento.

Hasta 1200 px el video ocupa la primera fila y debajo quedan oferta y galería;
hasta 700 px se apilan video, oferta y galería, manteniendo ambas imágenes
visibles. Hasta 400 px los botones y precios se apilan para facilitar la lectura.
La foto original del LP es media/Vinilo_LP.png, subida por el propietario y
verificada visualmente. Se muestra junto a la carátula original del CD; ninguna
de las dos se sustituye por una maqueta generada.
