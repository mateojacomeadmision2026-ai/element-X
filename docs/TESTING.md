# Guía de verificación

1. Usar Node 24, ejecutar `npm ci` y `npm test`. Las pruebas de Vitest no necesitan navegador.
2. Ejecutar `npm run build`. El script usa TypeScript estricto y crea la caché solo tras compilar el sitio.
3. Instalar navegadores y dependencias de sistema de Playwright con `npx playwright install --with-deps chromium webkit firefox` en un entorno autorizado.
4. Ejecutar `npm run e2e`. La configuración crea un servidor en el puerto 4173 con la ruta `/element-x/` y conserva trazas al fallar. Para un solo navegador usar `npm run e2e -- --project=chromium`.
5. Abrir la versión de producción con `npm run preview`. Verificar con teclado y tacto las rutas de ficha y atlas. Cambiar el tema, probar la leyenda, un mapa, los filtros, las unidades, el comparador y los controles del visor.
6. Conservar un favorito y confirmar el modo sin red en Configuración. Desactivar la red, recargar y abrir una herramienta que aún no se haya visitado. Repetir desde el icono instalado en el iPad.
7. Para probar una actualización servir otra compilación bajo el mismo alcance, esperar la instalación, cerrar las pestañas de la versión previa y abrir de nuevo. Deben cambiar la caché de la app y el código servido, conservando los favoritos. Verificar también la recuperación con WebGL y almacenamiento denegados.

Los datos de referencia y sus límites están en SCIENTIFIC_SOURCES.md. El resultado y las capturas de la última revisión están en TEST_RESULTS.md. Mantener separado el estado observado de una prueba de pantalla respecto al de hardware físico.

## Visores en la entrega 0.2

- Con el servidor de producción activo en el puerto 4173 ejecutar `node scripts/profile.mjs`. Puede pasarse como argumento otra URL local. Ejecutar por separado de Playwright para evitar que la carga concurrente altere las mediciones. Requiere Chromium instalado.
- En el iPad A16, anotar iPadOS, versión de Safari, batería, orientación, modo de bajo consumo y si se ejecuta en navegador o PWA. Abrir Atlas 3D, activar Rendimiento, esperar al menos cinco segundos y registrar FPS, llamadas y tamaño del lienzo en O-16 y Og-294 durante un minuto por perfil. Repetir tras alternar cámara, isótopo y carga. Probar la pausa y el paso a segundo plano.
- En Orbitales comparar 3dxy con 4dxy. Debe aparecer un nodo radial en la segunda curva, con el marcador en su máximo. Repetir con las siete orientaciones f y con un corte. Verificar orientación vertical y horizontal, zoom y rotación simultánea de ambos modelos. Probar sin red después de abrir la app instalada con conexión.
- Para observar estabilidad prolongada repetir los cambios durante al menos 15 minutos y revisar memoria con el inspector remoto si está disponible. Anotar reinicios, pérdida de contexto, bloqueos, caídas sostenidas y calentamiento. Estas pruebas físicas quedan pendientes.
