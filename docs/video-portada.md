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
Inicia silenciado e intenta reproducirse en bucle. Se conservan los controles
nativos para pausar y activar el audio. Con reducción de movimiento o ahorro de
datos, se espera a que la persona pulse reproducir. Si el navegador bloquea el
inicio automático, los controles permiten iniciarlo manualmente.
Las fotos originales siguen en el HTML: aparecen mientras se obtiene la
información del video, si JavaScript está desactivado o si el archivo falla.

## Respaldo y restauración
Rama: codex/respaldo-portada-fotos-20261211.
Commit de la portada original: 73dda1dd5d01c9a57e45f7aa55b617d3bc2508dd.
Para regresar a las fotos, retirar la carga de assets/promo.js del index; las fotos
ya están presentes y visibles por defecto. Retirar también el bloque cover-promo
si se quiere limpiar el HTML. Mantener el resto del inicio y sus botones.

## Validación
Archivo y tamaño comprobados en el árbol de GitHub; las cuatro fotografías
conservan sus blobs originales. Sintaxis JavaScript, IDs del HTML y CSS
comprobados. DOM simulado: inicio silenciado, preferencias de movimiento y datos,
rechazo de autoplay, pausa al cambiar preferencia y recuperación de fotos.
Pendiente revisión visual y auditiva del MP4 en un navegador real.
