# Cómo retomar desde 0.3

1. Leer [especificación](SPECIFICATION.md), [plan](ROADMAP.md), [avance](PROGRESS.md), [decisiones](DECISIONS.md), [límites](KNOWN_ISSUES.md) y [resultados](TEST_RESULTS.md). Verificar `git status`, `git log -4 --oneline`, `npm ci`, `npm test` y `npm run build`. La rama de continuidad es main.
2. Para la fase 5, partir de `src/chemistry/molecules` y abordar la sección 11. Preparar la explicación paso a paso de Lewis con conteo, carga formal, excepciones y resonancia. Si la fórmula admite varias conectividades, pedir elegir la estructura. Comenzar con ejemplos contrastados y mantener separados los sólidos iónicos. Añadir unidades fórmula y redes periódicas con datos cristalográficos.
3. Ampliar las fichas con reactividad, historia y usos por isótopo. Revisar metadatos primarios, temperatura y alótropo de cada nueva propiedad. Priorizar micrografías con autor, condiciones, escala y licencia explícitos. Mantener los huecos de cobertura mientras falte evidencia.
4. Ejecutar [el protocolo en iPad A16](TESTING.md) en Safari y en la app instalada. Registrar rotación y cambio de perfil en sacarosa, selección por toque, memoria, batería, temperatura, modo avión y vuelta desde segundo plano. Documentar la versión de iPadOS y mantener los resultados separados de SwiftShader.
5. Medir el coste de cargar Three.js y la latencia al recuperar el detalle. Revisar persistencia de borradores y copias, distribución de diagramas 2D grandes, capturas y controles a pantalla completa en Atlas y Orbitales. Volver a probar los tres motores.

Las instrucciones de instalación y distribución se encuentran en [README](../README.md) y [DEPLOYMENT](DEPLOYMENT.md). No hay publicación pública automática.
