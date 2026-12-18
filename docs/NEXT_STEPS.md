# Cómo retomar desde 0.2

1. Leer SPECIFICATION.md, ROADMAP.md, PROGRESS.md, DECISIONS.md, KNOWN_ISSUES.md y TEST_RESULTS.md. Comprobar `git status`, `git log -4 --oneline`, `npm ci`, `npm test` y `npm run build`. Usar [TESTING](TESTING.md) para navegadores y mediciones.
2. La siguiente tarea local del visor es atribuir las tareas largas al abrir Three.js y medir la latencia entre soltar el gesto y recuperar el detalle. Usar `scripts/profile.mjs` con el arrastre repetible de 4f y 5f como línea base y agregar trazas de CPU. Mantener la restitución de detalle al soltar y las pruebas de nodos, fase y normalización.
3. En el iPad A16 físico, cuando esté disponible, probar Safari y la app instalada según TESTING. Verificar batería, calentamiento, retorno desde segundo plano, memoria, cambio de orientación, tacto y caché. Conservar separado el resultado de SwiftShader.
4. En las fichas, ampliar procedencia primaria, historia y aplicaciones por isótopo. Priorizar conductividad eléctrica y estructura cristalina con temperatura, fase y alótropo explícitos. Preparar galería solo con archivos de licencia verificable. No rellenar ausencias con ceros.
5. Completar capturas y pantalla completa en ambos visores. Después, iniciar el grafo de enlaces de la fase 5 con validación de valencia y cargas formales. Los símbolos de Lewis atómicos actuales no resuelven la estructura molecular.

La versión 0.2 está en la rama main. No hay publicación pública automática. Las instrucciones de instalación y distribución están en README.md y DEPLOYMENT.md.
