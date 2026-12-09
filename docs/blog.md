# Blog de Jimmy Jazz

## Archivos y conexión

- `blog.html`: portada, publicación individual y archivo público.
- `autores.html`: acceso privado y editor.
- `assets/blog-common.js`: cliente REST de Supabase y utilidades seguras.
- `assets/blog-publico.js`: filtros, fecha colombiana y paginación de 9 entradas.
- `assets/blog-autores.js`: sesión, borradores, publicación, imágenes y autores.
- `assets/blog.css`: diseño negro/rojo y adaptación móvil.
- `content/blog-config.json`: URL y clave PUBLISHABLE. No añadir una Secret Key,
  service_role, contraseña ni token de usuario al repositorio.

Proyecto de la banda: https://rztrfbbzygkuodnwzuhv.supabase.co.
La web sigue en GitHub Pages y las publicaciones se guardan en Supabase.
No se insertan artículos, fechas, firmas ni fotografías ficticios.

## Puesta en marcha

1. Ejecutar el contenido de `supabase/blog.sql` en SQL Editor. El propietario
   confirmó «Success. No rows returned» durante la preparación del blog.
2. Authentication > Users > Add user > Create user: crear la cuenta del
   administrador con punkiesycerebro@gmail.com. Guardar la contraseña en privado
   y activar Auto Confirm User cuando esté disponible.
3. Ejecutar `supabase/primer-admin.sql` desde SQL Editor como propietario.
   La consulta exige que la cuenta exista; no acepta silenciosamente un email ausente.
4. Ejecutar `supabase/verificar-blog.sql` para comprobar RLS y permisos básicos.
5. En Authentication > URL Configuration, configurar Site URL y URL de redirección
   autorizada como https://punkiesycerebro.com/autores.html para recuperación.
6. Desactivar las altas públicas en los ajustes de registro de Authentication.
   El sitio no ofrece registro público y una cuenta sin perfil autorizado no puede publicar.
7. Abrir autores.html y entrar con correo y contraseña. Crear un borrador, comprobar
   que no aparece en el blog público y publicar después una entrada real de prueba.
   Editarla y comprobar que mantiene la fecha inicial. El contenido público de prueba
   debe ser aprobado por el propietario; no publicar ejemplos como si fueran textos de Jimmy.

## Crear a Jimmy y a otros autores

El propietario crea primero cada cuenta en Supabase Authentication > Users
con su correo y contraseña, sin compartir la cuenta de GitHub ni las claves del
proyecto. Copiar su User UID (UUID). Desde el panel del blog, un administrador
puede usar «Habilitar autor» con ese UUID y su nombre público, por ejemplo Jimmy Jazz.
Puede activar o desactivar el perfil. La cuenta propia no muestra el botón de
bloqueo para evitar una desactivación accidental. Las contraseñas se cambian
por el titular desde su sesión; las gestiona Supabase Auth, nunca la tabla de perfiles.
El alta de usuarios de Auth no se hace desde JavaScript con una clave privilegiada.

## Acceso y datos

RLS aplica en el servidor: público solo puede leer entradas publicadas; autores
activos pueden escribir y gestionar las propias; administradores activos pueden
editar las de todos. Solo un administrador puede crear o modificar perfiles/roles.
Los perfiles completos no son accesibles anónimamente. Las funciones públicas solo
devuelven publicaciones publicadas y nombres visibles, sin correos, roles o borradores.
La desactivación bloquea la edición; no borra entradas que ya eran públicas.

Fechas: el servidor asigna published_at la primera vez que se publica y lo conserva
al editar, retirar o republicar. updated_at cambia con cada guardado. Autor y slug
no cambian al editar; las modificaciones usan updated_at como comprobación de
concurrencia para no sobrescribir otra sesión inadvertidamente.

Contenido: texto plano con saltos de línea, hasta 8 imágenes JPG/PNG/WebP de 8 MB.
Las imágenes tienen URLs PÚBLICAS, incluso cuando una entrada sigue en borrador;
no subir fotografías confidenciales. Quitarlas de una entrada o borrar el artículo
no borra automáticamente el archivo de Storage: el propietario puede limpiar
archivos huérfanos. Revisar el consumo y los límites del plan de Supabase.

El HTML del autor no se interpreta: se escapa en tarjetas y se presenta con
textContent en el cuerpo. Las imágenes solo se aceptan de la carpeta pública
blog-images del proyecto configurado. No hay comentarios públicos.

Sesión: tokens de usuario en sessionStorage y memoria, con renovación al expirar.
No se incorporan tokens de usuario ni contraseñas al HTML, al repositorio o a Analytics.
La página autores.html no carga Analytics, es noindex y limpia el fragmento del
correo de recuperación al recibirlo. Recuperar contraseña requiere configurar
la entrega de correo de Supabase y comprobar que llega con la cuenta real.
El índice público usa filtros de búsqueda, autor, categoría y año; devuelve 9
entradas por página sin truncar el archivo. El editor pagina de 20 en 20.

## Respaldo

Rama previa: codex/respaldo-antes-blog-20261209, commit
f16668f9e2a7ffff2911edaeff6c26e8b57dcc9b. No se modifican fotos, catálogo,
precios, contador público, formulario, carrito ni descargas existentes.
El único cambio de contenido en la portada es el enlace Blog en el menú.

## Validación pendiente de despliegue

La ejecución del esquema fue confirmada por el propietario mediante captura.
Sintaxis de tres scripts, IDs de ambas páginas y CSS verificados. Flujo de autor ejecutado con DOM/API simulados: entrar, crear borrador, renderizar título escapado, publicar con control de concurrencia, fecha delegada al servidor y listado restringido al autor. Sin solicitudes reales ni cuentas de prueba en Supabase. Pendiente prueba visual y entre cuentas reales. Tarjeta pública probada con texto malicioso escapado y enlace accesible; cuerpo de artículo usa textContent.
El ejecutor de comandos está indisponible, por lo que no se hizo prueba de navegador.
Los permisos básicos tienen una comprobación SQL dedicada. La edición entre
cuentas, publicación real, recuperación y adaptación visual deben probarse con
las cuentas de la banda antes de dar la configuración por terminada.

## Activación confirmada con el propietario

El propietario confirmó la revocación de la Secret key expuesta. La cuenta
punkiesycerebro@gmail.com aparece con role=admin y active=true. También ejecutó
supabase/verificar-blog.sql sin errores y mostró el listado de políticas.
El propietario entró al panel y mostró la primera publicación real «Bienvenida».
Quedan la segunda cuenta de autor y la entrega de correo para recuperación.

## Actualización de prelectura, categorías y archivo mensual

Para un proyecto ya instalado, ejecutar una vez el contenido completo de
supabase/blog-editor-v2.sql en SQL Editor antes de publicar esta versión del
frontend. Puede repetirse y conserva entradas, imágenes y cuentas. El instalador
supabase/blog.sql ya incorpora estos cambios para proyectos nuevos.
El propietario ejecutó la actualización completa y mostró el resultado con las cuatro categorías.

Las tarjetas muestran hasta 340 caracteres del comienzo del texto y el enlace
CONTINUAR LEYENDO. El resumen manual se conserva cuando aporta un texto distinto;
un resumen generado desde el propio comienzo no se repite. El RPC solo devuelve
480 caracteres como preview y nunca incluye borradores en el catálogo público.

La categoría es obligatoria en el editor y está respaldada por una clave foránea.
Se crean Reflexiones, Cuentos, Textos e Historias y se conservan las categorías
anteriores. Autores activos pueden crear categorías y borrar las suyas; el
administrador puede borrar cualquiera. Ninguna categoría puede borrarse si está
en uso, tampoco por borradores privados de otro autor. No se borran publicaciones
al eliminar una categoría. Para renombrar una categoría utilizada, crear la nueva,
reasignar sus publicaciones y luego eliminar la anterior.

Tras guardar en el servidor se muestra una confirmación junto a los controles.
Al publicar incluye un enlace al artículo; al modificarlo aparece «Cambios
publicados». La confirmación desaparece al continuar editando. Si el listado
falla después de guardar, se mantiene la confirmación del guardado real.

El archivo agrupa por año y mes de publicación en America/Bogota. Al abrir un año
se ven sus meses con entradas y el total de publicaciones de cada mes; no cuenta
borradores ni fecha de edición. Cada mes enlaza al filtro anio/mes, paginado de
9 en 9. Los conteos representan todo el archivo público, con independencia de
otros filtros. «Todo el año» elimina el filtro mensual; una nueva búsqueda
también reinicia el mes. El RPC blog_catalog añade p_month al final, con valor
predeterminado null, para admitir peticiones anteriores sin ese argumento.

Validación de esta versión: sintaxis de ambos scripts e IDs HTML; DOM/API simulados
para categoría obligatoria, creación, eliminación de una categoría libre, rechazo
de categoría en uso, conservación del texto, borrador/publicación, confirmación
incluso si falla refrescar la lista, fechas del servidor y escape de títulos.
El listado público se probó con año/mes, conteos, enlaces, reinicio del filtro,
prelectura truncada y texto malicioso escapado. No se crearon entradas de prueba
en Supabase. No hubo navegador disponible; queda prueba visual con la banda y
prueba entre cuentas reales; la ejecución de la migración fue confirmada por captura.
