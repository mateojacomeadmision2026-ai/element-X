# Distribución

Usar Node 24. Ejecutar `npm ci`, `npm test` y `npm run build`. El último comando comprueba tipos y genera `dist/` con manifest, iconos y service worker. Cada versión debe publicar la carpeta completa como una unidad. Servir por HTTPS, con el tipo JavaScript correcto para sw.js y sin marcarlo como inmutable. Las rutas de recursos son relativas y el servidor debe respetar la barra final de la carpeta.

## Sitio privado de ELEMENT X

La distribución de uso personal se realiza en Sites mediante una copia estática de `dist/`. El sitio pertenece al propietario y requiere autenticación. Conservar el mismo sitio, la dirección y los permisos en las actualizaciones. El sitio y la rama de desarrollo se actualizan por separado. Un cambio en GitHub por sí solo no cambia el contenido del sitio privado.

En iPad abrir el enlace privado en Safari con la cuenta y el espacio de trabajo autorizados. Para esta entrega, Configuración → Acceso sin conexión debe indicar la versión 0.9.0. Si una versión anterior quedó abierta, cerrar todas las pestañas de ese sitio y volver a abrirlo con conexión. Para comprobar el modo avión, verificar primero el estado de descarga en Configuración desde la misma ventana o app instalada que se utilizará.

La vista previa del entorno depende de los permisos y la disponibilidad del portal. Un error de acceso del portal se produce antes de la aplicación y no se corrige borrando datos del navegador. Al cambiar de dirección, el cuaderno del origen anterior solo es transferible mediante una copia JSON. Las moléculas se exportan aparte.

## GitHub Pages

El flujo previsto está en `.github/workflows/pages.yml`. Verifica cambios en main y solicitudes de extracción. Genera un artefacto estático tras las pruebas de Chromium. Para publicar, un administrador debe elegir **Settings → Pages → GitHub Actions** y lanzar **Verificar y preparar ELEMENT X → Run workflow** en main con la opción de despliegue marcada. Respetar las revisiones de github-pages. Sin esa acción el trabajo de despliegue queda desactivado.

Utilizar la URL que proporcione Pages. Verificar el documento inicial, la recarga de `#ficha/26`, la descarga de sw.js y el uso sin conexión desde Safari. El nombre real usa X mayúscula. El sitio presenta recursos relativos y se probó en servidores locales bajo `/element-x/` y `/element-X/`.

## Cloudflare Pages

Conectar el repositorio, seleccionar main, Node 24 y el comando `npm run build` con directorio de salida `dist`. Otra opción es desplegar directamente el contenido compilado. Mantener los recursos estáticos y HTTPS. Comprobar el alcance del service worker en el origen definitivo.

## Estado

El sitio de producción es privado. GitHub Pages permanece sin publicación automática. El modo de desarrollo de Vite no instala el service worker.
