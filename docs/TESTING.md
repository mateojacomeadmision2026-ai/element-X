# Guía de verificación

1. Usar Node 24, ejecutar `npm ci` y `npm test`. Las pruebas de Vitest no necesitan navegador.
2. Ejecutar `npm run build`. El script usa TypeScript estricto y crea la caché solo tras compilar el sitio.
3. Instalar navegadores y dependencias de sistema de Playwright con `npx playwright install --with-deps chromium webkit firefox` en un entorno autorizado.
4. Ejecutar `npm run e2e`. La configuración crea un servidor en el puerto 4173 con la ruta `/element-x/` y conserva trazas al fallar. Para un solo navegador usar `npm run e2e -- --project=chromium`.
5. Abrir la versión de producción con `npm run preview`. Verificar con teclado y tacto las rutas de ficha y atlas. Cambiar el tema, probar la leyenda, un mapa, los filtros, las unidades, el comparador y los controles del visor.
6. Conservar un favorito y confirmar el modo sin red en Configuración. Desactivar la red, recargar y abrir una herramienta que aún no se haya visitado. Repetir desde el icono instalado en el iPad.
7. Para probar una actualización servir otra compilación bajo el mismo alcance, esperar la instalación, cerrar las pestañas de la versión previa y abrir de nuevo. Deben cambiar la caché de la app y el código servido, conservando los favoritos. Verificar también la recuperación con WebGL y almacenamiento denegados.

Los datos de referencia y sus límites están en SCIENTIFIC_SOURCES.md. El resultado y las capturas de la última revisión están en TEST_RESULTS.md. Mantener separado el estado observado de una prueba de pantalla respecto al de hardware físico.
