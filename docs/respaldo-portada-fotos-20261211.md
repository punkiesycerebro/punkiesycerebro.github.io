# Respaldo de portada con cuatro fotografías — 11 de diciembre de 2026

Respaldo solicitado por el propietario antes de sustituir temporalmente la franja
de fotografías por un video promocional del disco.

- Rama de respaldo: codex/respaldo-portada-fotos-20261211
- Commit original completo: 73dda1dd5d01c9a57e45f7aa55b617d3bc2508dd
- Portada: index.html, sección .cover y bloque .band-photos.
- Apariencia y encuadres: assets/site.css, reglas .band-photos, .member y sus variantes y reglas móviles.
- Fotografías originales:
- media/Jimmy Jazz_Voz y Bajo.jpeg
- media/Juan Camilo R_Bateria.jpeg
- media/Alejo_Guitarra.jpeg
- media/Sebas_Guitarra.jpeg

La rama conserva el sitio completo y todos sus recursos tal como estaban al hacer
el respaldo. Esta nota no modifica la página publicada.

Para restaurar solo la franja, recuperar el bloque .band-photos de index.html y
las reglas correspondientes de assets/site.css desde el commit original.
Conservar los demás cambios posteriores de la portada, incluidos los botones y
sus enlaces. No reemplazar todo index.html ni reiniciar main para restaurar una
sola franja. Realizar la restauración mediante una rama codex y un pull request.

## HTML de la portada guardada

```html
<section class="cover" aria-labelledby="hero-title">
  <div class="band-photos"><figure class="member jimmy"><img src="media/Jimmy%20Jazz_Voz%20y%20Bajo.jpeg" alt="Jimmy Jazz, voz y bajo, en concierto" width="853" height="1280" fetchpriority="high"><figcaption><strong>Jimmy Jazz</strong><span>Voz y Bajo</span></figcaption></figure>
<figure class="member camilo"><img src="media/Juan%20Camilo%20R_Bateria.jpeg" alt="Juan Camilo R, batería y coros, en concierto" width="1080" height="720" decoding="async"><figcaption><strong>Juan Camilo R</strong><span>Batería y Coros</span></figcaption></figure>
<figure class="member alejo"><img src="media/Alejo_Guitarra.jpeg" alt="Alejandro Cuadros, guitarra y coros, en concierto" width="1024" height="1535" decoding="async"><figcaption><strong>Alejandro Cuadros</strong><span>Guitarra y Coros</span></figcaption></figure>
<figure class="member sebas"><img src="media/Sebas_Guitarra.jpeg" alt="Sebastián Prieto, guitarra y coros, en concierto" width="1024" height="1536" decoding="async"><figcaption><strong>Sebastián Prieto</strong><span>Guitarra y Coros</span></figcaption></figure></div>
  <div class="hero-copy"><h1 id="hero-title"><span class="sr-only">Punkies y Cerebro: </span>MÁS DE 20 AÑOS DE PUNK ROCK LIBRE</h1><p>MEDELLÍN · COLOMBIA</p><div class="buttons hero-actions"><a class="btn primary" href="#musica">ESCUCHA A LA BANDA <span aria-hidden="true">→</span></a><div class="hero-channels" role="group" aria-label="Canales de WhatsApp"><a class="btn secondary whatsapp-channel punkies-channel" href="https://whatsapp.com/channel/0029Va6S30I3QxRwn5NPi13s" target="_blank" rel="noopener noreferrer"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M9 7.5c.3 3.6 3.3 6.6 6.9 7l1-2.1-2.4-1.1-.9 1c-1.2-.6-2.3-1.7-2.9-2.9l1-.9-1.1-2.4L9 7.5Z"/></svg><span>ÚNETE AL CANAL DE WHATSAPP DE PUNKIES Y CEREBRO <span aria-hidden="true">↗</span></span></a><a class="btn secondary whatsapp-channel jimmy-channel" href="https://whatsapp.com/channel/0029Va6O5EFKgsNnrIh7vv3d" target="_blank" rel="noopener noreferrer"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M9 7.5c.3 3.6 3.3 6.6 6.9 7l1-2.1-2.4-1.1-.9 1c-1.2-.6-2.3-1.7-2.9-2.9l1-.9-1.1-2.4L9 7.5Z"/></svg><span>ÚNETE AL CANAL DE WHATSAPP DE JIMMY JAZZ <span aria-hidden="true">↗</span></span></a></div></div></div>
</section>
```
