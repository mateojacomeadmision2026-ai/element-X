# ELEMENT X · Informe de entrega 0.9

**Estado global [~]**. Novena entrega funcional. El laboratorio pasa de 25 a 30 prácticas y Cálculos pasa de tres a 40 herramientas. El sitio privado conserva su dirección. La aplicación completa sigue en desarrollo. Referencias de continuidad en [hoja de ruta](ROADMAP.md), [especificación v1](SPECIFICATION.md), [pendientes inmediatos](NEXT_STEPS.md), [decisiones](DECISIONS.md) y [límites](KNOWN_ISSUES.md).

## Matriz de trazabilidad

[x] Implementado y verificado en el alcance indicado. [~] En desarrollo. [ ] Pendiente. [!] Bloqueado por una dependencia externa. Los números de sección se refieren al texto original.

| Fase · secciones | Estado y evidencia | Primer pendiente |
| --- | --- | --- |
| 0 · 0, 28–29 | [x] Se inspeccionó el remoto vacío de element-X, sin commits, AGENTS.md ni arquitectura heredada. Linux con Node 24, npm 11, Git y conexión a fuentes. ROADMAP y registros en docs. | Mantener actualizados los registros. |
| 1 · 1–4, 21–23 | [x] Base de la primera entrega en src/app, components, storage y styles. Temas, navegación, búsqueda de elementos y herramientas, IndexedDB y copias. [~] El conjunto de módulos de navegación crecerá con la plataforma. | Accesibilidad física y gestos avanzados. |
| 2 · 7, 13, 25 | [x] 118 identidades, pesos y referencias, configuraciones, unidades térmicas, iones seleccionados, fórmulas y conservación en src/chemistry. [x] Registro de fuentes por magnitud en Propiedades, SCIENTIFIC_SOURCES y scripts/science.py. | Metadatos químicos y verificación independiente. |
| 3 · 5–6, 17–18 | [~] src/features/periodic-table, element-detail y compare. Tabla clásica y de 32 columnas, compacta, lista y práctica. Leyenda, filtros, mapas, detalles y comparación de 2–6 elementos con barras, CSV e impresión. | Micrografías, historia, reactividad y tendencias. |
| 4 · 8–9, 22 | [~] src/features/atomic-viewer y quantum-orbitals. Bohr, corte nuclear, transparencia, etiquetas para A ≤ 20, isótopos, iones, cuatro perfiles en el atlas, recuperación WebGL, modelos 2D y orbitales de H. | Medir en iPad A16, ampliar controles y captura de imagen. |
| 5 · 10–11 | [~] src/chemistry/molecules y src/features/molecules. Grafo, VSEPR, biblioteca verificada, edición, copias, exportación y recorridos de Lewis. Cálculo de coordinación y densidad en src/chemistry/lab. | Ampliar deslocalización y estructuras cristalinas. |
| 6 · 13 | [x] 40 operaciones en src/features/calculators y src/chemistry/calculators. [~] Queda ampliar el alcance de los modelos. | Nomenclatura y revisión científica independiente. |
| 7 · 12 | [x] 30 prácticas en src/features/lab. Instrumentos, objetivos, modelos, gráficas, comprobación, repetición y cuaderno. | Validación física de los gestos y ampliación de escenarios. |
| 8 · 14 | [ ] Sin contenido de academia. | Definir y revisar la primera lección. |
| 9 · 15–17 | [~] src/chemistry/properties.ts estima fases a presión fija. | Bioquímica, medicina, universo, historia y simulador de partículas. |
| 10 · 19–21 | [~] Perfil v3 con preferencias, historial y cuaderno de prácticas. Migración de v1 y v2. | Tutor, desafíos, progreso académico y repaso espaciado. |
| 11 · 24 | [~] public, scripts/offline.mjs y sw.template.js. Manifest, iconos, offline y sustitución de caché conservando datos. | Paquete opcional de fotos implementado. Falta comprobar cuota e instalación física. |
| 12 · 22–23, 25–27, 30 | [~] src/tests, e2e, TEST_RESULTS y PERFORMANCE. [!] Sin equipo Apple físico. | Rendimiento y revisión de módulos futuros. |
| 13 · 31–34 | [~] Artefacto estático, preparación de workflow y guía de despliegue. | Publicación solo con configuración y autorización. |

## Inventario real

- 118 fichas con siete pestañas, 326 isótopos, 27 iones de 25 elementos. 84 pesos estándar comparados con CIAAW y 34 números másicos de referencia. 14 intervalos.
- 13 magnitudes numéricas con mapa y pruebas de escala. Se incluyen 84 pesos, 85 electronegatividades, 90 radios empíricos, 96 covalentes, 108 primeras ionizaciones, 70 afinidades, 96 densidades, 93 fusiones, 86 ebulliciones, 66 conductividades térmicas, 28 conductividades eléctricas, 56 valores de dureza y 88 abundancias de la corteza. No se afirma verificación experimental independiente.
- Suplemento con 326 masas isotópicas, 72 registros con vías de desintegración seleccionadas, 426 energías de ionización y 85 calores específicos. 118 notas sobre nombres o símbolos y otras 118 entradas de usos o investigación. Ejercicio de configuración generado para cada elemento. Símbolo de Lewis en los bloques s y p.
- 16 orientaciones reales, 22 combinaciones radiales y 78 elecciones espaciales para el hidrógeno. Nube, isosuperficie, fases, cortes, nodos, energía, comparación y gráfica radial. La referencia es el átomo de hidrógeno aunque se acceda desde una ficha multielectrónica.
- Dos vistas 3D esquemáticas, un modelo de estado a presión fija y 40 calculadoras en siete grupos. El conversor reúne 20 magnitudes.
- 90 descripciones de aspecto, 83 clasificaciones magnéticas y 63 entradas cristalográficas. 29 celdas cúbicas giratorias. 115 fotos de 82 elementos con enlaces de atribución.
- 89 estructuras con identidad contrastada con PubChem. 81 conformaciones de PubChem3D y 8 modelos geométricos didácticos. Diez ejemplos VSEPR, cuatro representaciones 3D y tres diagramas 2D. El editor admite 13 símbolos y hasta 80 sitios.
- 107 recorridos de nueve pasos para 102 combinaciones de composición y carga. 37 plantillas con cálculo de órdenes y 70 grafos con conectividad y órdenes dados. Once ejemplos de resonancia, cinco comparaciones entre convenciones de capa y seis redes cúbicas en cuatro familias.
- 30 prácticas con una pregunta cada una y hasta 50 lecturas guardadas. Diez prácticas enlazan una calculadora compatible con sus datos. La academia, su banco, las tarjetas y los juegos siguen pendientes.
- 730 casos unitarios y 48 recorridos de navegador para tres motores. Ver [resultados](TEST_RESULTS.md), [mediciones](PERFORMANCE.md) y [capturas](images/tabla.png).

## Entrega 0.9

- [x] Las 30 prácticas de la sección 12 tienen objetivos y preguntas distintos. Se agregan los números 02, 04, 05, 06 y 08. El [catálogo](CATALOG.md) relaciona cada objetivo con su ruta y ejemplo. Véanse [cristalización](images/saturacion.png) y [comparador de indicadores](images/indicadores.png).
- [x] Las 40 operaciones de la sección 13 son accesibles desde la búsqueda y Cálculos. Hay selector en vertical, directorio con filtro en horizontal, unidades compatibles, procedimientos y restricciones del modelo. Véanse [reactivo en exceso](images/exceso.png) y [potencial de pila](images/nernst.png).
- [x] El perfil v3 admite un segundo historial para las entradas de los cálculos científicos y sus unidades. El cuaderno conecta diez montajes con cinco calculadoras. Se conservan los datos previos de este origen.
- [~] El hito cubre las listas mínimas y mantiene los [límites científicos y de dispositivo](KNOWN_ISSUES.md). Las actividades de academia, la nomenclatura y otros módulos de la hoja de ruta siguen pendientes. No hay pruebas sobre un iPad físico.

### Archivos y mantenimiento

El [motor de cálculo](../src/chemistry/calculators/engine.ts) valida y normaliza las entradas. Las operaciones se distribuyen en material, solutions y physics. El [catálogo](../src/chemistry/calculators/catalog.ts) organiza la búsqueda. Los [modelos acuosos](../src/chemistry/lab/aqueous.ts) y el [banco de instrumentos](../src/features/lab/Aqueous.tsx) se integran con las curvas y el cuaderno existentes. Las pruebas principales están en [scientific.test.ts](../src/tests/scientific.test.ts), [aqueous.test.ts](../src/tests/aqueous.test.ts) y [app.spec.ts](../e2e/app.spec.ts).

El código fuente continúa en la rama main de [element-X](https://github.com/mateojacomeadmision2026-ai/element-X). La distribución personal usa el sitio privado de Sites. El enlace se entrega al propietario por separado. No se habilita GitHub Pages. Véanse [ejecución e instalación en iPad](../README.md), [distribución](DEPLOYMENT.md), [verificación](TEST_RESULTS.md), [fuentes](SCIENTIFIC_SOURCES.md) y [rendimiento](PERFORMANCE.md).

## Entrega 0.8

- [x] 11–14 · [Boyle, Charles, Gay-Lussac y Avogadro](images/charles.png). Cuatro montajes con controles de referencia, comparación de razones y tabla de estados. Se conserva el montaje general de gas ideal.
- [x] 16 · [Difusión molecular](images/difusion.png). Sonda, perfil de concentración, reloj, anchura de la banda y desplazamiento cuadrático medio. Tres solutos en agua.
- [x] 17 · [Presión osmótica](images/osmosis.png). Tres solutos, membrana ideal, manómetro, compensación y ósmosis inversa.
- [x] 28 · [Oxidación y reducción](images/redox.png). Cuatro pares metálicos, números de oxidación, semirreacciones, limitante, masas y carga transferida.
- [x] 29 · [Pilas electroquímicas](images/pilas.png). Dos semiceldas, voltímetro, puente salino, potencial, energía libre y ajuste de Nernst para las concentraciones indicadas.
- [x] Ocho preguntas, explicaciones, búsqueda directa y exportación de curvas. Las lecturas siguen en el perfil v3. Se verificó el cambio de la compilación 0.7 a la 0.8 en un origen local común.
- [x] Acceso por un sitio privado independiente del portal temporal que rechazó la sesión en iPad. El alojamiento requiere la cuenta del propietario. El cambio de dominio exige exportar e importar los datos si estaban en otro origen.
- [~] Siguen pendientes cinco montajes con objetivos propios en la sección 12. Los cálculos contienen [aproximaciones explícitas y referencias de OpenStax](SCIENTIFIC_SOURCES.md). [!] Queda pendiente la prueba física en Safari y la app instalada.

### Archivos y mantenimiento

Los modelos y las lecturas se encuentran en `src/chemistry/lab/physical.ts` y `physicalPractices.ts`. Se adaptan `conditions.ts`, `experiments.ts` y `reactionPlots.ts`. Los instrumentos y explicaciones se integran mediante `PhysicalBench.tsx`, `PhysicalLearning.tsx`, `Bench.tsx`, `Experiments.tsx`, `Explanation.tsx`, `ReactionBench.tsx`, `ReactionGraph.tsx` y `lab.css`. Se modifica el buscador, la guía, Configuración, la plantilla del service worker, la versión de npm y la documentación. Sin nuevas dependencias.

Las verificaciones se conservan en `src/tests/physical.test.ts`, `e2e/app.spec.ts` y `scripts/profile-practices.mjs`. El núcleo ocupa 1,67 MB y las galerías opcionales 9,86 MB. Consultar [arquitectura](ARCHITECTURE.md), [resultados](TEST_RESULTS.md), [mediciones](PERFORMANCE.md) y [protocolo de iPad](TESTING.md).

Usar Node 24, `npm ci` y `npm run dev` para desarrollo. `npm run build` genera la versión estática en `dist/`. Desde el sitio privado en Safari, elegir Compartir → Añadir a pantalla de inicio, iniciar con conexión y comprobar la versión en Configuración. El siguiente bloque propuesto comprende saturación, cambios de concentración, escala de pH, neutralización e indicadores.

## Entrega 0.7

- [x] 21 y 22 · [Reacciones exotérmicas y endotérmicas](images/exotermicas.png). Tres pares de ecuaciones inversas, ley de Hess, avance de reacción, calor del sistema y del baño, temperatura y diagrama de entalpía relativa.
- [x] 23 · [Velocidad de reacción](images/velocidad.png). Reloj, intervalo de medida, secante, velocidad instantánea y media, vida media, [comparación de tres órdenes](images/ordenes.png) y ejemplo de ciclobutano.
- [x] 24 · Energía de activación. Seis ajustes posibles de dos puntos sobre cinco datos de HI. Gráficas de ln k frente a 1000/T y k frente a T, con advertencia de extrapolación.
- [x] 25 y 26 · [Catálisis](images/catalizadores.png) y equilibrio dinámico. Barrera móvil, dos rutas, tiempo al 95 % del cambio, proporciones iniciales y flujos de ida y vuelta.
- [x] 27 · [Principio de Le Châtelier](images/lechatelier.png). Pistón, temperatura y cantidad de gas regulables. Cociente tras la perturbación, constante de equilibrio y balance de NO₂ libre y en dímeros.
- [x] Siete preguntas con explicación, siete desgloses de cálculo y exportación de las series de cada gráfica nueva. Búsqueda, lectura del cuaderno, recarga sin conexión y conservación de las anotaciones de la 0.6.
- [~] Modelos ideales con [referencias de OpenStax y NIST](SCIENTIFIC_SOURCES.md). La sección 12 pide 30 experimentos y aún hay objetivos compartidos. [!] Se mantiene pendiente probar con hardware Apple y Safari nativo.

### Archivos y mantenimiento

El cálculo se distribuye entre `reactions.ts`, `reactionPlots.ts` y `reactionPractices.ts`, con integración en `conditions.ts` y `experiments.ts` de `src/chemistry/lab`. La interfaz añade `ReactionBench.tsx`, `ReactionLearning.tsx` y `ReactionGraph.tsx` y modifica `Bench.tsx`, `Experiments.tsx`, `Explanation.tsx` y `lab.css` de `src/features/lab`. Se amplían el buscador de App, Guide, README y los registros de continuidad. Se actualizan `package.json` y su archivo de bloqueo sin cambiar las dependencias. Ver [arquitectura](ARCHITECTURE.md) y [decisiones](DECISIONS.md).

Las pruebas están en `src/tests/reactions.test.ts`, `e2e/app.spec.ts` y `scripts/profile-practices.mjs`. El núcleo ocupa 1,63 MB y las imágenes opcionales 9,86 MB. Consultar los [resultados y correcciones](TEST_RESULTS.md), las [mediciones](PERFORMANCE.md) y el [protocolo de pruebas](TESTING.md).

Para ejecutar localmente con Node 24, usar `npm ci` y `npm run dev`. Para la PWA, `npm run build` genera el sitio en `dist/`. En Safari con un sitio HTTPS, elegir Compartir → Añadir a pantalla de inicio y completar la primera carga en línea. GitHub Actions prepara el artefacto estático. La publicación en Pages sigue siendo manual. El siguiente bloque propuesto empieza por redox y pilas.

## Entrega 0.6

- [x] 18 · [Cambios de estado](images/estados.png). Fusión, solidificación, vaporización y condensación del agua a 1 atm. Balance por fase, potencia, tiempo y calor absorbido o cedido. Ampliación molecular esquemática.
- [x] 19 · [Curva de calentamiento](images/calentamiento.png). Recorrido continuo de −20 a 120 °C con las cinco etapas, dos mesetas y desglose de energía sensible y latente. Control por tiempo o energía específica.
- [x] 20 · [Calorimetría](images/calorimetria.png). Temperatura de equilibrio de cuatro tipos de muestra en un baño de agua a 20 °C. Balance de los dos calores y dirección de transferencia. Escalas táctiles de temperatura y masa del baño.
- [x] Reloj con pausa y tres velocidades, rueda de potencia, selector de tramos, acceso por búsqueda, cuestionarios y cuaderno. Se mantiene el formato v3 y se ha comprobado la actualización local de la 0.5 a la 0.6 con lecturas previas. Las diez prácticas se incluyen en el núcleo sin conexión.
- [~] Simulaciones ideales con [fuentes, cálculos y límites explícitos](SCIENTIFIC_SOURCES.md). Se completaron las pruebas de Linux y la emulación de las orientaciones del iPad. [!] Quedan pendientes el dispositivo físico y Safari nativo.

### Archivos y mantenimiento

Los cálculos se encuentran en `src/chemistry/lab/thermal.ts` y se integran en `conditions.ts` y `experiments.ts`. Los instrumentos de `src/features/lab/ThermalBench.tsx` comparten las lecturas con los paneles, las gráficas y el cuaderno. Se modificaron la guía, el buscador, los estilos, la navegación, la versión de npm y los registros de documentación. No se añadieron dependencias. [Arquitectura](ARCHITECTURE.md) y [decisiones](DECISIONS.md).

Los ensayos están en `src/tests/thermal.test.ts`, `e2e/app.spec.ts` y `scripts/profile-practices.mjs`. Se superaron 405 pruebas unitarias y 90 ejecuciones en Chromium, WebKit y Firefox. El núcleo de 1,58 MB se complementa con 9,86 MB de imágenes opcionales. Ver [resultados](TEST_RESULTS.md), [rendimiento](PERFORMANCE.md) y [protocolo físico pendiente](TESTING.md).

Para ejecutar localmente, usar Node 24, `npm ci` y `npm run dev`. Para instalar en iPad desde un sitio HTTPS, elegir Compartir → Añadir a pantalla de inicio en Safari y completar la primera carga con conexión. La compilación estática se prepara en GitHub Actions. La publicación en Pages sigue siendo manual. El siguiente bloque propuesto es termoquímica y velocidad de reacción.

## Entrega 0.5

- [x] 09 · [Precipitación](images/precipitacion.png). Probeta, tubo de ensayo, ampliación de la red y curva de masa frente al volumen. Modelos de AgCl y AgBr con equilibrio a 25 °C y control del umbral.
- [x] 10 · [Conservación de la masa](images/balanza.png). Matraz con o sin globo, balanza tarada, reactivo limitante y dos curvas simultáneas. Se contabiliza el CO₂ dentro y fuera del sistema.
- [x] 30 · [Conductividad de soluciones](images/conductividad.png). Termómetro, placas y conductímetro para agua y tres patrones molales de KCl. Permite separar los efectos de la temperatura y la geometría.
- [x] Los siete escenarios comparten gráficas táctiles, controles con teclado y cuaderno de 50 entradas. La copia v3 conserva la opción de cada montaje. Hay pruebas de migración en el navegador, exportación y uso sin conexión. [Fuentes y ecuaciones](SCIENTIFIC_SOURCES.md) y [pruebas reproducibles](TESTING.md).
- [~] Falta validar el uso prolongado en Safari y en la aplicación instalada sobre iPad A16. Las mediciones locales se hicieron con navegadores de Linux.

### Archivos y mantenimiento

Los cambios de la 0.5 afectan a `src/chemistry/lab/{conditions,experiments,models}.ts`, los componentes de `src/features/lab`, la búsqueda en `src/app/App.tsx`, la guía, el perfil, la versión de npm y sus pruebas. Las regresiones se cubren en `src/tests/labModels.test.ts`, `src/tests/profile.test.ts` y `e2e/app.spec.ts`. El ensayo `scripts/profile-practices.mjs` mide la respuesta de los controles. Se actualizan los registros de docs y el README. No se añadieron dependencias.

El [registro científico](SCIENTIFIC_SOURCES.md) recoge los valores de OpenStax y NIST y las unidades del modelo. El núcleo ocupa 1,55 MB. Las 115 imágenes opcionales ocupan 9,86 MB. Para ejecutar localmente, usar Node 24 y correr `npm ci` y `npm run dev`. Para instalar desde un sitio HTTPS en Safari, elegir Compartir → Añadir a pantalla de inicio y completar la primera carga con conexión. El siguiente bloque propuesto cubre cambios de estado, curvas de calentamiento y calorimetría.

## Entrega 0.4

- [x] [Lewis y resonancia](images/lewis.png) en `#lewis`. Se cubren los 13 ejemplos exigidos en la sección 11, incluidos iones y excepciones al octeto. También hay radicales, comparación de contribuyentes e híbrido. Los 89 modelos de referencia enlazan con su recorrido. Una consulta ambigua pide elegir.
- [x] [Redes iónicas](images/redes.png) en `#redes`. Giro, pinza, zoom, réplica hasta 27 celdas, primer entorno, proporciones, electroneutralidad y densidad ideal con [fuentes](SCIENTIFIC_SOURCES.md). Cuatro perfiles de calidad y dibujo bajo demanda. En dos giros de fluorita con 388 sitios, Chromium registró 44,7 y 60,0 FPS en Automática. El núcleo offline ocupa 1,52 MB y las fotos opcionales, 9,86 MB.
- [x] [Laboratorio](images/laboratorio.png) en `#laboratorio`. Titulación de ácido y base fuertes con indicador, disolución y saturación de dos sales, dilución y gas ideal. Los montajes se pueden recuperar desde el cuaderno, descargar en CSV y llevar en la copia JSON del perfil.
- [~] En [arquitectura](ARCHITECTURE.md) se describen la integración y la migración. En [resultados](TEST_RESULTS.md) y [rendimiento](PERFORMANCE.md) se distinguen los ensayos de navegador de las pruebas físicas pendientes en Safari y iPad A16. La plataforma completa sigue en desarrollo.

## Continuidad

Código en la rama main del repositorio `mateojacomeadmision2026-ai/element-X`. El [README](../README.md) recoge ejecución, instalación en iPad y licencias. El manual [DEPLOYMENT](DEPLOYMENT.md) cubre la compilación y publicación. El sitio del propietario es privado. GitHub Pages continúa sin publicación pública verificada. La próxima revisión está detallada en [NEXT_STEPS](NEXT_STEPS.md).
