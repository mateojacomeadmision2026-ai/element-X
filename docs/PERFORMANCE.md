# Rendimiento · entrega 0.2

## Tamaños de producción

La compilación ocupa 1 259 377 bytes en 25 archivos, incluidos 24 recursos en precaché y el propio service worker. Salida de Vite en kB decimales. Para el worker se midió gzip con `gzip -cn`.

| Recurso | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS y datos | 336,25 | 97,96 |
| Estilos de entrada | 24,86 | 7,00 |
| Comparador | 3,56 | 1,68 |
| Controles del atlas | 6,51 | 2,70 |
| Escena atómica | 6,01 | 2,84 |
| Three.js y OrbitControls compartidos | 568,80 | 138,78 |
| Ficha y suplemento | 85,49 | 21,33 |
| Estilos de ficha | 2,32 | 0,87 |
| Cálculos | 10,00 | 3,94 |
| Laboratorio de orbitales | 14,22 | 6,01 |
| Estilos del laboratorio | 4,96 | 1,80 |
| Visor orbital | 5,07 | 2,32 |
| Worker orbital | 4,15 | 2,03 |
| Inter latina WOFF2 | 48,36 | Ya comprimida |

La entrada JS queda por debajo del presupuesto de 350 KiB comprimidos. El service worker guarda el paquete entero tras la primera conexión. La separación de módulos difiere su ejecución. Extraer la validación de números cuánticos a un módulo sin dependencias de datos redujo el worker de 77,16 a 4,15 kB.

## Mediciones de laboratorio

Chromium 161 sin interfaz gráfica en Linux, ANGLE con SwiftShader por software, viewport de 1180 × 820 y DPR 1. Servidor HTTP local sin limitación artificial de red. Ventanas de tres segundos de animación tras 1,2 segundos de preparación. Son mediciones de laboratorio sin iPad, Safari ni GPU de Apple. La cifra de triángulos se refiere a primitivas enviadas. Las líneas de las capas se cuentan en las llamadas.

| Escena | FPS observados | Llamadas por cuadro | Triángulos por cuadro |
| --- | ---: | ---: | ---: |
| O-16, versión 0.1 medida en esta sesión | 27,50 | 5 | 4608 |
| O-16, versión 0.2, tres repeticiones con el mismo contador | 59,32 / 59,36 / 60,01 | 3 | 48 |
| O-16, versión 0.2 con instrumentación ampliada | 58,05 | 3 | 48 |
| Og-294, versión 0.2 con instrumentación ampliada | 59,53 | 3 | 824 |
| Solo núcleo O-16 | Reposo | 1 por actualización | 32 |

La escena reutiliza dos conjuntos de instancias y una geometría de anillos, calcula el relieve de cada partícula en el sombreador y evita el desenfoque del fondo durante la composición de los diálogos anchos. Las mejoras se midieron conjuntamente. La carga del entorno varía entre ejecuciones. Los datos antiguos de 0.1 también fluctuaron con valores entre 11 y 15 FPS. No se deben extrapolar estas cifras al A16.

## Estrés y memoria

Para reproducir la prueba ampliada, ejecutar `node scripts/profile.mjs` con la vista previa local de producción en el puerto 4173. El método se explica en [TESTING](TESTING.md). Los contadores se basan en llamadas de creación y eliminación de WebGL2. No miden bytes residentes en la GPU. La segunda fila de cada visor se mide después de repetir el recorrido completo.

| Selecciones | Contextos creados desde el inicio | Buffers | Programas | Texturas | Objetos de vértices | Heap JS observado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Átomos, 16 | 1 | 13 | 2 | 4 | 3 | 17,0 MB |
| Átomos, 32 | 1 | 13 | 2 | 4 | 3 | 14,7 MB |
| Orbitales, 16 | 2 | 10 | 5 | 11 | 5 | 53,9 MB |
| Orbitales, 32 | 2 | 10 | 5 | 11 | 5 | 14,3 MB |
| Dos orbitales en comparación | 2 | 16 | 5 | 11 | 8 | 21,9 MB |

El atlas se cerró antes de iniciar el segundo contexto. La comparación utiliza dos regiones del mismo lienzo. Los recuentos se estabilizaron entre pasadas. El heap JS varía con la recolección de basura. La prueba breve no descarta fugas prolongadas. En 1,2 s de reposo se registraron cero cuadros en el atlas pausado y en el laboratorio estático. La última orientación 4f requirió 9 llamadas y 133 094 triángulos por actualización, sumando las dos pasadas de la superficie transparente. La comparación puede ser más costosa.

## Giro sincronizado de dos orbitales

Con 4f y 5f de índice 15, el script simula un arrastre durante 3,1 segundos mediante eventos de puntero. Se cuenta un cuadro por par de regiones de dibujo en el lienzo. Estas cifras reflejan envíos al renderizador en Chromium con SwiftShader. La pantalla, el controlador táctil y la batería de un iPad necesitan medición física.

- Antes del ajuste, tres muestras cortas registraron 1,85 a 2,14 FPS con las dos mallas completas. La prueba se hizo en un entorno compartido y la carga concurrente puede afectar los resultados.
- Durante el giro se usan hasta 6000 vértices de cada isosuperficie y 4000 posiciones de cada nube. Se conservan los colores de fase, el encuadre y el corte. Al finalizar se restituye la malla completa. El perfil comprueba la reducción y la recuperación del número de triángulos.
- Tras el ajuste, dos muestras del mismo gesto dieron 35,04 y 46,22 FPS. La medición integrada en la prueba de estrés registró 105 cuadros, 33,55 FPS, mediana de 21,9 ms y percentil 95 de 67,4 ms entre cuadros. Aún hay intervalos lentos. La media no garantiza fluidez uniforme.

## Carga y objetivos abiertos

Una muestra limpia del recorrido ampliado dio load a 69,6 ms, LCP a 324 ms y CLS de 0,00221. No se registraron tareas largas en ese arranque. Hasta la apertura de la comparación, incluidos los cambios en ambos visores, aparecieron siete tareas de más de 50 ms, con un máximo de 139 ms. Se mantiene abierto el objetivo de 50 ms. Falta atribuir esas tareas en hardware real, obtener una muestra representativa de INP, medir consumo energético y verificar el rendimiento de rotación con dos orbitales complejos en un iPad físico. No hay biblioteca molecular sobre la que medir todavía.
