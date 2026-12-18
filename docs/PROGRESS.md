# ELEMENT X · Informe de entrega 0.2

**Estado global [~]**. Segunda entrega funcional centrada en fichas, orbitales y eficiencia 3D. Referencias de continuidad en [hoja de ruta](ROADMAP.md), [especificación v1](SPECIFICATION.md), [pendientes inmediatos](NEXT_STEPS.md), [decisiones](DECISIONS.md) y [límites](KNOWN_ISSUES.md).

## Matriz de trazabilidad

[x] Implementado y verificado en el alcance indicado. [~] En desarrollo. [ ] Pendiente. [!] Bloqueado por una dependencia externa. Los números de sección se refieren al texto original.

| Fase · secciones | Estado y evidencia | Primer pendiente |
| --- | --- | --- |
| 0 · 0, 28–29 | [x] Se inspeccionó el remoto vacío de element-X, sin commits, AGENTS.md ni arquitectura heredada. Linux con Node 24, npm 11, Git y conexión a fuentes. ROADMAP y registros en docs. | Mantener actualizados los registros. |
| 1 · 1–4, 21–23 | [x] Base de la primera entrega en src/app, components, storage y styles. Temas, navegación, búsqueda de elementos y herramientas, IndexedDB y copias. [~] El conjunto de módulos de navegación crecerá con la plataforma. | Accesibilidad física y gestos avanzados. |
| 2 · 7, 13, 25 | [x] 118 identidades, pesos y referencias, configuraciones, unidades térmicas, iones seleccionados, fórmulas y conservación en src/chemistry. [x] Registro de fuentes por magnitud en Propiedades, SCIENTIFIC_SOURCES y scripts/science.py. | Metadatos químicos y verificación independiente. |
| 3 · 5–6, 17–18 | [~] src/features/periodic-table, element-detail y compare. Tabla clásica y de 32 columnas, compacta, lista y práctica. Leyenda, filtros, mapas, detalles y comparación de 2–6 elementos con barras, CSV e impresión. | Galería con licencias, historia, nuevas propiedades y tendencias. |
| 4 · 8–9, 22 | [~] src/features/atomic-viewer y quantum-orbitals. Bohr, corte nuclear, transparencia, etiquetas para A ≤ 20, isótopos, iones, cuatro perfiles en el atlas, recuperación WebGL, modelos 2D y orbitales de H. | Medir en iPad A16, ampliar controles y captura de imagen. |
| 5 · 10–11 | [ ] Sin constructor molecular ni estructuras de Lewis de moléculas. | Modelo de grafo y procedencia de datos. |
| 6 · 13 | [~] src/features/calculators. Masa molar, composición y balanceo con pasos, ejemplos e historial. | Otras 37 operaciones y nomenclatura. |
| 7 · 12 | [ ] Sin experimentos virtuales. | Ecuaciones e instrumentos del primer escenario. |
| 8 · 14 | [ ] Sin contenido de academia. | Definir y revisar la primera lección. |
| 9 · 15–17 | [~] src/chemistry/properties.ts estima fases a presión fija. | Bioquímica, medicina, universo, historia y simulador de partículas. |
| 10 · 19–21 | [~] Preferencias e historial de uso almacenados. | Tutor, desafíos, progreso académico y repaso espaciado. |
| 11 · 24 | [~] public, scripts/offline.mjs y sw.template.js. Manifest, iconos, offline y sustitución de caché conservando datos. | Paquetes optativos e instalación física. |
| 12 · 22–23, 25–27, 30 | [~] src/tests, e2e, TEST_RESULTS y PERFORMANCE. [!] Sin equipo Apple físico. | Rendimiento y revisión de módulos futuros. |
| 13 · 31–34 | [~] Artefacto estático, preparación de workflow y guía de despliegue. | Publicación solo con configuración y autorización. |

## Inventario real

- 118 fichas con seis pestañas, 326 isótopos, 27 iones de 25 elementos. 84 pesos estándar comparados con CIAAW y 34 números másicos de referencia. 14 intervalos.
- 11 magnitudes numéricas con mapa y pruebas de escala. Valores disponibles por magnitud en orden de la interfaz: 84 pesos, 85 electronegatividades, 90 radios empíricos, 96 covalentes, 108 primeras ionizaciones, 70 afinidades, 96 densidades, 93 fusiones, 86 ebulliciones, 66 conductividades térmicas y 88 abundancias de la corteza. No se afirma verificación experimental independiente.
- Suplemento con 326 masas isotópicas, 72 registros con vías de desintegración seleccionadas, 426 energías de ionización y 85 calores específicos. 118 notas sobre nombres o símbolos y otras 118 entradas de usos o investigación. Ejercicio de configuración generado para cada elemento. Símbolo de Lewis en los bloques s y p.
- 16 orientaciones reales, 22 combinaciones radiales y 78 elecciones espaciales para el hidrógeno. Nube, isosuperficie, fases, cortes, nodos, energía, comparación y gráfica radial. La referencia es el átomo de hidrógeno aunque se acceda desde una ficha multielectrónica.
- Dos vistas 3D esquemáticas, un modelo de estado a presión fija y tres operaciones de cálculo en dos pestañas.
- Cero modelos moleculares de biblioteca, experimentos de laboratorio, lecciones, preguntas de banco, ejercicios académicos, tarjetas de estudio y juegos completos.
- 103 casos unitarios y 13 recorridos de navegador para tres motores. Ver [resultados](TEST_RESULTS.md), [mediciones](PERFORMANCE.md) y [capturas](images/tabla.png).

## Cambios del hito

- [x] Fichas y práctica en `src/features/element-detail`, `src/data`, `scripts/science.py` y `src/chemistry/{properties,occupation}.ts`. Fuentes y métodos en [SCIENTIFIC_SOURCES](SCIENTIFIC_SOURCES.md).
- [x] Laboratorio de orbitales en `src/chemistry/quantum`, `src/workers`, `src/features/quantum-orbitals`, navegación y guía. El cálculo de la distribución y la malla se ejecuta fuera del hilo principal.
- [x] Atlas con contexto persistente y diagnóstico en pantalla. `scripts/profile.mjs` reproduce mediciones locales y la alternancia de átomos y orbitales. Ver [arquitectura](ARCHITECTURE.md).
- [~] Pendientes de cada módulo en [KNOWN_ISSUES](KNOWN_ISSUES.md). La prueba física de Safari requiere un iPad A16. No se añadieron dependencias de ejecución.

## Continuidad

Código en la rama main del repositorio `mateojacomeadmision2026-ai/element-X`. El [README](../README.md) recoge ejecución, instalación en iPad y licencias. El manual [DEPLOYMENT](DEPLOYMENT.md) cubre la compilación y publicación. No hay URL pública verificada. La próxima revisión está detallada en [NEXT_STEPS](NEXT_STEPS.md).
