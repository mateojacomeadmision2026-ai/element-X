# Distribución

Usar Node 24. Ejecutar `npm ci`, `npm test` y `npm run build`. El último comando comprueba tipos y genera `dist/` con manifest, iconos y service worker. Cada versión debe publicar la carpeta completa como una unidad. Servir por HTTPS, con el tipo JavaScript correcto para sw.js y sin marcarlo como inmutable. Las rutas de recursos son relativas y el servidor debe respetar la barra final de la carpeta.

## GitHub Pages

El flujo previsto está en `.github/workflows/pages.yml`. Verifica cambios en main y solicitudes de extracción. Genera un artefacto estático tras las pruebas de Chromium. Para publicar, un administrador debe elegir **Settings → Pages → GitHub Actions** y lanzar **Verificar y preparar ELEMENT X → Run workflow** en main con la opción de despliegue marcada. Respetar las revisiones de github-pages. Sin esa acción el trabajo de despliegue queda desactivado.

Utilizar la URL que proporcione Pages. Verificar el documento inicial, la recarga de `#ficha/26`, la descarga de sw.js y el uso sin conexión desde Safari. El nombre real usa X mayúscula. El sitio presenta recursos relativos y se probó en servidores locales bajo `/element-x/` y `/element-X/`.

## Cloudflare Pages

Conectar el repositorio, seleccionar main, Node 24 y el comando `npm run build` con directorio de salida `dist`. Otra opción es desplegar directamente el contenido compilado. Mantener los recursos estáticos y HTTPS. Comprobar el alcance del service worker en el origen definitivo.

## Estado

No se ha habilitado un sitio público. La consulta inicial del sitio de GitHub Pages devolvió HTTP 404. La versión de desarrollo alojada en el entorno de trabajo tiene acceso privado y temporal. El modo de desarrollo Vite no instala el service worker.
