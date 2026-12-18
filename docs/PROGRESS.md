# ELEMENT X · Informe de entrega 0.3

**Estado global [~]**. Tercera entrega funcional centrada en propiedades de materiales, galerías y construcción molecular. Referencias de continuidad en [hoja de ruta](ROADMAP.md), [especificación v1](SPECIFICATION.md), [pendientes inmediatos](NEXT_STEPS.md), [decisiones](DECISIONS.md) y [límites](KNOWN_ISSUES.md).

## Matriz de trazabilidad

[x] Implementado y verificado en el alcance indicado. [~] En desarrollo. [ ] Pendiente. [!] Bloqueado por una dependencia externa. Los números de sección se refieren al texto original.

| Fase · secciones | Estado y evidencia | Primer pendiente |
| --- | --- | --- |
| 0 · 0, 28–29 | [x] Se inspeccionó el remoto vacío de element-X, sin commits, AGENTS.md ni arquitectura heredada. Linux con Node 24, npm 11, Git y conexión a fuentes. ROADMAP y registros en docs. | Mantener actualizados los registros. |
| 1 · 1–4, 21–23 | [x] Base de la primera entrega en src/app, components, storage y styles. Temas, navegación, búsqueda de elementos y herramientas, IndexedDB y copias. [~] El conjunto de módulos de navegación crecerá con la plataforma. | Accesibilidad física y gestos avanzados. |
| 2 · 7, 13, 25 | [x] 118 identidades, pesos y referencias, configuraciones, unidades térmicas, iones seleccionados, fórmulas y conservación en src/chemistry. [x] Registro de fuentes por magnitud en Propiedades, SCIENTIFIC_SOURCES y scripts/science.py. | Metadatos químicos y verificación independiente. |
| 3 · 5–6, 17–18 | [~] src/features/periodic-table, element-detail y compare. Tabla clásica y de 32 columnas, compacta, lista y práctica. Leyenda, filtros, mapas, detalles y comparación de 2–6 elementos con barras, CSV e impresión. | Micrografías, historia, reactividad y tendencias. |
| 4 · 8–9, 22 | [~] src/features/atomic-viewer y quantum-orbitals. Bohr, corte nuclear, transparencia, etiquetas para A ≤ 20, isótopos, iones, cuatro perfiles en el atlas, recuperación WebGL, modelos 2D y orbitales de H. | Medir en iPad A16, ampliar controles y captura de imagen. |
| 5 · 10–11 | [~] src/chemistry/molecules y src/features/molecules. Grafo, VSEPR, biblioteca verificada, representación de Lewis a partir del grafo, edición, copias y exportación. | Generador de Lewis por pasos, resonancia y redes iónicas. |
| 6 · 13 | [~] src/features/calculators. Masa molar, composición y balanceo con pasos, ejemplos e historial. | Otras 37 operaciones y nomenclatura. |
| 7 · 12 | [ ] Sin experimentos virtuales. | Ecuaciones e instrumentos del primer escenario. |
| 8 · 14 | [ ] Sin contenido de academia. | Definir y revisar la primera lección. |
| 9 · 15–17 | [~] src/chemistry/properties.ts estima fases a presión fija. | Bioquímica, medicina, universo, historia y simulador de partículas. |
| 10 · 19–21 | [~] Preferencias e historial de uso almacenados. | Tutor, desafíos, progreso académico y repaso espaciado. |
| 11 · 24 | [~] public, scripts/offline.mjs y sw.template.js. Manifest, iconos, offline y sustitución de caché conservando datos. | Paquete opcional de fotos implementado. Falta comprobar cuota e instalación física. |
| 12 · 22–23, 25–27, 30 | [~] src/tests, e2e, TEST_RESULTS y PERFORMANCE. [!] Sin equipo Apple físico. | Rendimiento y revisión de módulos futuros. |
| 13 · 31–34 | [~] Artefacto estático, preparación de workflow y guía de despliegue. | Publicación solo con configuración y autorización. |

## Inventario real

- 118 fichas con siete pestañas, 326 isótopos, 27 iones de 25 elementos. 84 pesos estándar comparados con CIAAW y 34 números másicos de referencia. 14 intervalos.
- 13 magnitudes numéricas con mapa y pruebas de escala. Se incluyen 84 pesos, 85 electronegatividades, 90 radios empíricos, 96 covalentes, 108 primeras ionizaciones, 70 afinidades, 96 densidades, 93 fusiones, 86 ebulliciones, 66 conductividades térmicas, 28 conductividades eléctricas, 56 valores de dureza y 88 abundancias de la corteza. No se afirma verificación experimental independiente.
- Suplemento con 326 masas isotópicas, 72 registros con vías de desintegración seleccionadas, 426 energías de ionización y 85 calores específicos. 118 notas sobre nombres o símbolos y otras 118 entradas de usos o investigación. Ejercicio de configuración generado para cada elemento. Símbolo de Lewis en los bloques s y p.
- 16 orientaciones reales, 22 combinaciones radiales y 78 elecciones espaciales para el hidrógeno. Nube, isosuperficie, fases, cortes, nodos, energía, comparación y gráfica radial. La referencia es el átomo de hidrógeno aunque se acceda desde una ficha multielectrónica.
- Dos vistas 3D esquemáticas, un modelo de estado a presión fija y tres operaciones de cálculo en dos pestañas.
- 90 descripciones de aspecto, 83 clasificaciones magnéticas y 63 entradas cristalográficas. 29 celdas cúbicas giratorias. 115 fotos de 82 elementos con enlaces de atribución.
- 89 estructuras con identidad contrastada con PubChem. 81 conformaciones de PubChem3D y 8 modelos geométricos didácticos. Diez ejemplos VSEPR, cuatro representaciones 3D y tres diagramas 2D. El editor admite 13 símbolos y hasta 80 sitios.
- Cero experimentos de laboratorio, lecciones, preguntas de banco, ejercicios académicos, tarjetas de estudio y juegos completos.
- 212 casos unitarios y 17 recorridos de navegador para tres motores. Ver [resultados](TEST_RESULTS.md), [mediciones](PERFORMANCE.md) y [capturas](images/tabla.png).

## Cambios del hito

- [x] Fichas, mapas y comparador. Los [datos](SCIENTIFIC_SOURCES.md) incluyen condiciones, procedencia y límites. Las galerías distinguen muestras, aplicaciones, emisiones y materiales relacionados. Los [créditos](../public/gallery-credits.txt) incluyen huellas por archivo.
- [x] [Constructor](images/moleculas.png) en `#moleculas`. El editor incorpora enlaces, cargas, hidrógenos, historial, manipulación 3D, copias en IndexedDB y exportación SDF y JSON. Los diagramas en SVG permiten continuar si se pierde WebGL. Ver [arquitectura](ARCHITECTURE.md).
- [x] Medición de 57,2 FPS en el giro de sacarosa durante 3,1 s con SwiftShader a 1180 × 820 y tacto emulado. Un contexto en 16 cambios y cero cuadros en reposo. Núcleo de 1,45 MB y fotografías opcionales de 9,86 MB.
- [~] Queda pendiente la medición física de Safari en iPad A16. Ver [límites](KNOWN_ISSUES.md) y [protocolo](TESTING.md). Continúan abiertas otras fases de la plataforma.

## Continuidad

Código en la rama main del repositorio `mateojacomeadmision2026-ai/element-X`. El [README](../README.md) recoge ejecución, instalación en iPad y licencias. El manual [DEPLOYMENT](DEPLOYMENT.md) cubre la compilación y publicación. No hay URL pública verificada. La próxima revisión está detallada en [NEXT_STEPS](NEXT_STEPS.md).
