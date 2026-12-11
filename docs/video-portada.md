# Video promocional en la portada

## Estado
Integración preparada. No publicar hasta incorporar el video real y comprobar su
reproducción. La máquina de procesamiento no llegó a estar disponible; no se pudo
descargar, abrir ni optimizar el archivo adjunto PROMO.mp4.
El propietario está comprobando su peso para subirlo directamente al repositorio.

## Archivo
Ruta prevista: media/PROMO.mp4 (se distingue entre mayúsculas y minúsculas).
Para compatibilidad amplia, MP4 con video H.264 y audio AAC. La extensión por sí
sola no garantiza esos códecs: verificar la reproducción del archivo real antes
de publicar. Para una carga rápida, preferir una versión optimizada a 720p o
1080p con inicio rápido (fast start). El límite de carga por la interfaz web de
GitHub es 25 MiB; confirmar el tamaño antes de dar instrucciones de subida.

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
Sintaxis JavaScript, IDs del HTML y CSS comprobados. DOM simulado: inicio
silenciado, preferencias de movimiento y datos, rechazo de autoplay, pausa al
cambiar preferencia y recuperación de las cuatro fotos si hay error.
Pendiente video real, reproducción/audio/encuadre y revisión visual en navegador.
