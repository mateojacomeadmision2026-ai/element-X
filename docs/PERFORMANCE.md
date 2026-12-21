# Rendimiento · entrega 0.9

## Disoluciones

Se realizaron dos rondas de `node scripts/profile-practices.mjs http://127.0.0.1:3000/ --aqueous` sobre la versión de producción tras la suite de navegadores. Chromium 161.0.8219.4 en Linux sin interfaz gráfica, DPR 2, entrada táctil emulada. Cada gesto incluye 48 movimientos. Se cuentan los cambios de lectura. Las parejas indican primera y segunda ronda.

| Gesto | Ventana CSS | Cambios | Mediana en ms | p95 en ms |
| --- | --- | ---: | ---: | ---: |
| Temperatura de saturación | 1180 × 820 | 47 / 47 | 2,8 / 2,4 | 7,8 / 4,2 |
| Nivel del segundo vaso | 1180 × 820 | 47 / 47 | 2,4 / 2,3 | 3,4 / 3,1 |
| pH de la muestra inicial | 1180 × 820 | 48 / 48 | 2,6 / 2,8 | 3,6 / 3,9 |
| Cantidad de NaOH | 1180 × 820 | 48 / 48 | 2,7 / 2,6 | 3,3 / 3,7 |
| pH de la muestra con indicador | 1180 × 820 | 47 / 47 | 3,2 / 2,7 | 4,2 / 3,9 |
| Temperatura de saturación | 820 × 1180 | 47 / 47 | 3 / 2,7 | 5,2 / 3,5 |
| Nivel del segundo vaso | 820 × 1180 | 47 / 47 | 2,5 / 2,4 | 3,6 / 13,9 |
| pH de la muestra inicial | 820 × 1180 | 48 / 48 | 2,9 / 2,6 | 4,7 / 3,5 |
| Cantidad de NaOH | 820 × 1180 | 48 / 48 | 2,5 / 2,4 | 3,8 / 3,8 |
| pH de la muestra con indicador | 820 × 1180 | 47 / 47 | 2,5 / 2,3 | 5,5 / 3 |

Las medianas van de 2,3 a 3,2 ms. El mayor p95 fue de 13,9 ms. En las 20 pruebas se alcanzó el valor esperado, se guardó la lectura y Repetir restauró el valor inicial. En el segundo posterior a cada gesto se detectaron cero mutaciones en el SVG. La curva se reutiliza durante el arrastre del eje principal.

La medida termina cuando cambian los números en el DOM. Excluye pintado y composición, por lo que no equivale a FPS o latencia física del lápiz. Sigue pendiente la medición de cuadros, memoria, temperatura y batería en un iPad A16 real.

## Tamaño de producción 0.9

162 archivos y 11 594 120 bytes sin comprimir. El núcleo de 46 recursos precargados más el service worker ocupa 1 732 362 bytes (1,65 MiB), 66 105 bytes más que en la 0.8. Queda por debajo del objetivo de 2 MiB. Las 115 fotografías opcionales ocupan 9 861 758 bytes. Cálculos se descarga para el uso sin red, pero su interfaz y el motor se ejecutan al abrir la herramienta. Los recursos principales son los siguientes.

| Recurso | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS | 374,70 | 109,00 |
| Interfaz y motor de Cálculos | 43,69 | 16,62 |
| CSS de Cálculos | 4,70 | 1,53 |
| Modelos compartidos | 23,44 | 9,94 |
| Navegación del laboratorio | 1,43 | 0,78 |
| CSS del laboratorio | 13,81 | 3,66 |
| Prácticas e instrumentos | 150,15 | 51,11 |

## Electroquímica, transporte y leyes de los gases · entrega 0.8

Se ejecutó dos veces `node scripts/profile-practices.mjs http://127.0.0.1:3000/ --physical` contra la compilación de producción tras finalizar las pruebas de navegador. Se usó Chromium 161.0.8219.4 en Linux, sin interfaz gráfica, con DPR 2 y tacto emulado. Cada ronda abre un navegador nuevo y cada gesto incluye 48 movimientos. Se cuentan solo los movimientos que cambian el valor medido. Las parejas de cifras corresponden a la primera y segunda ronda.

| Gesto | Ventana CSS | Cambios | Mediana en ms | p95 en ms |
| --- | --- | ---: | ---: | ---: |
| Avance redox | 1180 × 820 | 47 / 47 | 3,3 / 3,6 | 4,9 / 5,6 |
| Consumo en la pila | 1180 × 820 | 48 / 48 | 2,3 / 3 | 34,1 / 4,3 |
| Sonda de difusión | 1180 × 820 | 45 / 45 | 2,6 / 3,3 | 4,4 / 4,4 |
| Tiempo de difusión | 1180 × 820 | 48 / 48 | 3 / 3,1 | 3,8 / 3,8 |
| Presión aplicada | 1180 × 820 | 42 / 42 | 2,7 / 2,9 | 3,8 / 4,9 |
| Émbolo de Boyle | 1180 × 820 | 47 / 47 | 3,2 / 3,3 | 4,2 / 4,2 |
| Émbolo de Charles | 1180 × 820 | 47 / 47 | 3 / 2,7 | 4,9 / 5,8 |
| Temperatura a volumen fijo | 1180 × 820 | 48 / 48 | 3 / 2,6 | 3,4 / 3,5 |
| Émbolo de Avogadro | 1180 × 820 | 30 / 30 | 1,7 / 1,8 | 3,7 / 6,3 |
| Avance redox | 820 × 1180 | 47 / 47 | 2,8 / 2,6 | 4,3 / 3,4 |
| Consumo en la pila | 820 × 1180 | 48 / 48 | 3,2 / 2,9 | 4,2 / 5 |
| Sonda de difusión | 820 × 1180 | 45 / 45 | 2,8 / 2,7 | 5,1 / 4,3 |
| Tiempo de difusión | 820 × 1180 | 48 / 48 | 2,5 / 3,4 | 5,2 / 4,8 |
| Presión aplicada | 820 × 1180 | 42 / 42 | 2,2 / 2,5 | 3,4 / 3,5 |
| Émbolo de Boyle | 820 × 1180 | 47 / 47 | 2,7 / 3,7 | 4,4 / 4,6 |
| Émbolo de Charles | 820 × 1180 | 47 / 47 | 3 / 3,9 | 4,1 / 5,6 |
| Temperatura a volumen fijo | 820 × 1180 | 48 / 48 | 2,7 / 3 | 4 / 5,5 |
| Émbolo de Avogadro | 820 × 1180 | 30 / 30 | 1,3 / 2,2 | 3,1 / 4,1 |

En los 36 gestos se llegó al valor esperado, se anotó la medición y se recuperó el valor inicial al pulsar Repetir. Durante el segundo de reposo tras cada gesto se detectaron cero mutaciones en el SVG del instrumento. Las medianas fueron de 1,3 a 3,9 ms. En la pila en horizontal el p95 fue de 34,1 ms en la primera ronda y 4,3 ms en la segunda. El resto de los p95 quedaron por debajo de 6,4 ms.

Se mide el intervalo entre el evento de movimiento del puntero y el cambio de la lectura en el DOM. Quedan fuera el pintado de pantalla, la frecuencia de cuadros y el consumo de batería. La difusión se calcula con una solución analítica y el reloj se activa solo durante la reproducción. Sigue pendiente la medición con Safari en un iPad A16 físico.

## Tamaño de producción 0.8

La compilación contiene 159 archivos y ocupa 11 528 015 bytes sin comprimir. El núcleo de 43 recursos precargados más el service worker ocupa 1 666 257 bytes, 37 622 bytes más que en la versión 0.7, dentro del objetivo de 2 MiB. Las 115 fotografías opcionales conservan su tamaño de 9 861 758 bytes. La tabla muestra algunos recursos de la compilación.

| Recurso | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS | 368,88 | 106,87 |
| Navegación del laboratorio | 1,40 | 0,76 |
| CSS del laboratorio | 13,81 | 3,66 |
| Prácticas e instrumentos | 153,56 | 52,12 |

## Reacciones, cinética y equilibrio · entrega 0.7

Se ejecutó dos veces `node scripts/profile-practices.mjs http://127.0.0.1:3000/ --reactions` contra la compilación de producción, una vez terminadas las pruebas de navegador. Linux, Chromium 161.0.8219.4 en modo headless, DPR 2 y entrada táctil emulada. Cada ejecución abre un navegador nuevo. Las parejas de cifras corresponden a la primera y segunda ejecución. Hay 48 movimientos por gesto. Se cuentan los que producen un cambio numérico.

| Gesto | Ventana CSS | Cambios | Mediana en ms | p95 en ms |
| --- | --- | ---: | ---: | ---: |
| Conversión de 75 a 0 % | 1180 × 820 | 47 / 47 | 2,8 / 4,2 | 49,3 / 5,5 |
| Baño de 200 a 500 g | 1180 × 820 | 30 / 30 | 2,6 / 1,9 | 9,8 / 3,3 |
| Velocidad de 30 a 300 s | 1180 × 820 | 48 / 48 | 3 / 3,7 | 4,1 / 4,6 |
| Arrhenius de 645 a 781 K | 1180 × 820 | 47 / 47 | 2,6 / 3,6 | 3,5 / 5,1 |
| Reducción de barrera de 6 a 12 kJ/mol | 1180 × 820 | 12 / 12 | 1,8 / 1,5 | 2,2 / 2,7 |
| Equilibrio de 100 a 900 s | 1180 × 820 | 45 / 45 | 3,5 / 3,3 | 4,4 / 8,6 |
| Pistón de 2,5 a 10 L | 1180 × 820 | 46 / 46 | 4,1 / 2,8 | 9,3 / 4,1 |
| Conversión de 75 a 0 % | 820 × 1180 | 47 / 47 | 3,1 / 2,4 | 10,7 / 3,1 |
| Baño de 200 a 500 g | 820 × 1180 | 30 / 30 | 2 / 1,2 | 7,6 / 2,7 |
| Velocidad de 30 a 300 s | 820 × 1180 | 48 / 48 | 2,9 / 2,9 | 5,6 / 4,2 |
| Arrhenius de 645 a 781 K | 820 × 1180 | 47 / 47 | 2,6 / 2,7 | 4,4 / 3,8 |
| Reducción de barrera de 6 a 12 kJ/mol | 820 × 1180 | 12 / 12 | 1,4 / 1,5 | 1,7 / 2,8 |
| Equilibrio de 100 a 900 s | 820 × 1180 | 45 / 45 | 2,6 / 3,3 | 3,8 / 5,2 |
| Pistón de 2,5 a 10 L | 820 × 1180 | 46 / 46 | 3,1 / 4,1 | 4,2 / 8,2 |

Las medianas van de 1,2 a 4,2 ms. La primera conversión en horizontal tuvo un p95 de 49,3 ms. Al repetir bajó a 5,5 ms. Los demás p95 se situaron entre 1,7 y 10,7 ms. No se ha aislado la causa de esa variación inicial. Se conservan ambos resultados para contrastarlos en el dispositivo.

Cada gesto terminó en el valor esperado. El observador del SVG registró cero mutaciones en el segundo de reposo tras soltar el control. Se verificaron Anotar y Repetir después de cada gesto. Se reutilizan los trazados al mover la lectura, y las partículas solo se recalculan al cambiar su recuento visible. El reloj calcula el tiempo transcurrido con un temporizador de 80 ms, activo durante la reproducción.

La métrica abarca desde el evento del puntero hasta la modificación de las lecturas en el DOM. Excluye la entrega del evento y el pintado de la pantalla. No permite inferir FPS, INP, batería ni temperatura en un iPad A16. Sigue pendiente el [protocolo físico](TESTING.md).

## Tamaño de producción 0.7

159 archivos y 11 490 393 bytes sin comprimir. El núcleo incluye 43 recursos precargados y el service worker. Ocupa 1 628 635 bytes, un aumento de 49 122 bytes respecto a la 0.6. Las 115 imágenes opcionales ocupan 9 861 758 bytes. El JavaScript de prácticas se carga bajo demanda.

| Recurso | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS | 365,60 | 105,87 |
| Navegación del laboratorio | 1,40 | 0,76 |
| CSS del laboratorio | 13,73 | 3,65 |
| Prácticas e instrumentos | 119,62 | 41,43 |

## Montajes térmicos · entrega 0.6

En Linux se ejecutó `node scripts/profile-practices.mjs http://127.0.0.1:3000/ --thermal` contra la compilación de producción sin otras pruebas simultáneas. Chromium 161.0.8219.4 en modo headless, DPR 2, entrada táctil emulada. Cada gesto envió 48 movimientos. Se cronometraron solo los que cambiaron las cifras. En particular, los movimientos que llegan al extremo de una escala pueden dejar el valor intacto.

| Gesto | Ventana CSS | Cambios | Mediana en ms | p95 en ms |
| --- | --- | ---: | ---: | ---: |
| Avance del 50 al 0 % | 1180 × 820 | 44 | 4,8 | 9,6 |
| Energía de 585,1 a 3090,8 J/g | 1180 × 820 | 46 | 4,2 | 9,1 |
| Potencia de 200 a 500 W | 1180 × 820 | 30 | 3,6 | 8,7 |
| Temperatura de 80 a 0 °C | 1180 × 820 | 45 | 3,7 | 5,6 |
| Baño de 100 a 300 g | 1180 × 820 | 40 | 2,7 | 3,6 |
| Avance del 50 al 0 % | 820 × 1180 | 44 | 3,3 | 4,6 |
| Energía de 585,1 a 3090,8 J/g | 820 × 1180 | 46 | 3,2 | 9,0 |
| Potencia de 200 a 500 W | 820 × 1180 | 30 | 2,8 | 8,4 |
| Temperatura de 80 a 0 °C | 820 × 1180 | 45 | 3,3 | 5,4 |
| Baño de 100 a 300 g | 820 × 1180 | 40 | 2,7 | 3,7 |

Se mide desde el evento de puntero hasta el cambio de las cifras en el DOM. Los diez gestos llegaron al valor previsto. Se observaron cero mutaciones del SVG durante el segundo de reposo posterior a cada gesto, con el reloj parado. Se comprobó que cada toque de Anotar guarda una lectura y Repetir restaura el control. La gráfica principal de calentamiento se traza con las seis fronteras del modelo y el punto activo se evalúa por separado. El reloj en marcha actualiza las lecturas cada 80 ms aproximadamente y deriva el tiempo del reloj de alta resolución del navegador.

El ensayo excluye el recorrido físico del dedo, el procesado anterior al evento y la presentación en pantalla. La emulación no reproduce la CPU, el consumo ni la temperatura del iPad A16. Falta [ensayo en Safari y pantalla de inicio](TESTING.md).

## Tamaño de producción 0.6

159 archivos y 11 441 271 bytes sin comprimir. El núcleo de 1 579 513 bytes creció 28 604 bytes frente a la 0.5. Contiene el service worker y 43 archivos precargados. Las 115 fotos opcionales ocupan otros 9 861 758 bytes.

| Recurso | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS | 362,42 | 104,90 |
| Navegación del laboratorio | 1,40 | 0,76 |
| CSS del laboratorio | 12,13 | 3,34 |
| Prácticas e instrumentos | 75,30 | 26,56 |

## Instrumentos táctiles · entrega 0.5

Compilación de producción, Chromium 161.0.8219.4 headless en Linux, dos orientaciones en píxeles CSS, DPR 2 y entrada táctil emulada mediante el protocolo de Chromium. Ejecución con `node scripts/profile-practices.mjs http://127.0.0.1:3000/` sin otros ensayos simultáneos. Cada gesto envía 48 movimientos y solo se miden los que cambian las cifras. Temperatura y separación tienen pasos de 1 °C y 0,05 cm, respectivamente.

| Instrumento y recorrido | Ventana | Cambios | Mediana en ms | p95 en ms |
| --- | --- | ---: | ---: | ---: |
| Probeta de 8 a 0 mL añadidos | 1180 × 820 | 48 | 3,4 | 5,0 |
| Matraz del 75 al 0 % de avance | 1180 × 820 | 48 | 2,9 | 4,2 |
| Termómetro de 25 a 50 °C | 1180 × 820 | 25 | 1,2 | 2,1 |
| Separación de 1 a 2 cm | 1180 × 820 | 20 | 1,6 | 3,1 |
| Probeta | 820 × 1180 | 48 | 4,9 | 10,5 |
| Matraz | 820 × 1180 | 48 | 3,6 | 5,4 |
| Termómetro | 820 × 1180 | 25 | 1,5 | 2,5 |
| Separación | 820 × 1180 | 20 | 1,6 | 4,0 |

Tiempo desde la captura de `pointermove` hasta que `MutationObserver` ve cambiar el panel numérico. Los ocho gestos llegaron al extremo previsto. En las ocho ventanas de un segundo en reposo se observaron cero mutaciones en el SVG del montaje. Cada toque de Anotar agregó una sola fila y Repetir restauró el control.

Las series se reutilizan mientras solo cambia la abscisa. Cambiar las placas tampoco regenera la curva κ(T). La lectura que reciben la gráfica y el panel se calcula una vez por renderizado. No se abre WebGL para las prácticas. En una primera ronda antes de los últimos ajustes, las medianas fueron 1,3–4,0 ms y se observó un p95 de 22,7 ms en la probeta horizontal. La variación entre rondas y el número de muestras impiden estimar una ganancia cuantitativa.

La medición excluye el tiempo anterior al evento y la presentación del cuadro en pantalla. No mide latencia física, FPS, energía ni temperatura. Queda pendiente el [protocolo en iPad A16](TESTING.md).

## Tamaño de producción 0.5

159 archivos y 11 412 667 bytes sin compresión. El núcleo ocupa 1 550 909 bytes e incluye el service worker y 43 recursos precargados. Crece 30 361 bytes respecto a la 0.4. Las 115 fotos opcionales ocupan 9 861 758 bytes. Los siguientes tamaños de Vite se expresan en kB decimales.

| Recurso | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS | 358,77 | 103,64 |
| Navegación del laboratorio | 1,40 | 0,76 |
| CSS del laboratorio | 10,86 | 3,10 |
| Prácticas e instrumentos | 51,60 | 18,93 |

## Redes iónicas · entrega 0.4

Se midió la compilación de producción con `node scripts/profile-lab.mjs http://127.0.0.1:3000/` en Linux, Chromium 161 headless, 1180 × 820 CSS, razón de píxeles 2 y tacto emulado. La prueba simula un arrastre mediante eventos de puntero durante aproximadamente 3,1 s. Usa fluorita en 3 × 3 × 3 con 388 sitios visibles en el modelo, incluidos los compartidos en el límite. Se contaron 388 dibujos de esfera en cada actualización, dos imágenes reutilizadas y un lienzo de proyección 3D en Canvas 2D. El visor no requiere GPU WebGL ni malla de triángulos.

La primera medición a resolución constante de 1112 × 509 registró 139 cuadros, media de 44,5 FPS e intervalo p95 de 52,9 ms. Se redujeron los cálculos trigonométricos de la proyección a una vez por cuadro y se ajustó la resolución en Automática durante el arrastre y la pinza de redes con 100 sitios o más. Los modelos pequeños conservan la resolución. Los controles HTML mantienen su tamaño y densidad. Se probaron los cuatro perfiles por separado.

| Perfil | Píxeles en reposo | Píxeles girando | Cuadros | FPS | Mediana en ms | p95 en ms |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Automática · 1 | 1112 × 509 | 674 × 309 | 148 | 44,7 | 16,7 | 30,3 |
| Ahorro | 674 × 309 | 674 × 309 | 166 | 53,2 | 16,7 | 17,2 |
| Equilibrada | 909 × 417 | 909 × 417 | 184 | 59,0 | 16,7 | 19,6 |
| Alta | 1348 × 618 | 1348 × 618 | 185 | 59,4 | 16,7 | 18,1 |
| Automática · 2 | 1112 × 509 | 674 × 309 | 187 | 60,0 | 16,7 | 17,0 |

En Automática el número de píxeles de la prueba baja un 63 % durante el gesto. El límite es 980 000 píxeles y DPR 1,65 en reposo. En movimiento con redes densas y en Ahorro es de 300 000 y 1. En Equilibrada es de 610 000 y 1,35. En Alta es de 1 250 000 y 2. El script verifica que el giro cambia la imagen, que se restaura la resolución de reposo y que no se solicitan dibujos adicionales en dos ventanas de 1,2 s. Se observaron cero en ambas ventanas de cada prueba.

El contador observa llamadas a Canvas desde JavaScript. La variabilidad en el entorno compartido impide atribuir a los perfiles una ganancia de velocidad concreta o inferir el consumo energético. Están pendientes el rendimiento sostenido con Safari, la presentación física de cuadros, la memoria y el calentamiento de un iPad A16.

## Tamaño de producción 0.4

159 archivos y 11 382 306 bytes sin compresión. El núcleo ocupa 1 520 548 bytes, con el service worker y 43 recursos precargados para el uso sin conexión. Las 115 fotos opcionales ocupan 9 861 758 bytes. El núcleo creció 73 443 bytes desde la 0.3. Los nuevos módulos se ejecutan bajo demanda. Los tamaños de Vite están en kB decimales.

| Recurso | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS | 356,68 | 102,94 |
| Navegación del laboratorio | 1,39 | 0,76 |
| CSS del laboratorio | 9,75 | 2,83 |
| Prácticas e instrumentos | 24,44 | 9,62 |
| Lewis | 18,85 | 7,42 |
| Diagrama compartido | 7,83 | 3,81 |
| Vista de redes | 10,11 | 4,40 |
| Cálculo de redes | 2,81 | 1,52 |

## Mediciones históricas de 0.3

### Constructor molecular

Medición local de la compilación de producción con `node scripts/profile-molecules.mjs http://127.0.0.1:3000/`. Playwright, Chromium 161, Linux, SwiftShader, 1180 × 820 CSS, razón de píxeles 2 y tacto emulado. Se simula un arrastre con eventos de puntero durante 3,1 s. El contador usa llamadas WebGL desde JavaScript. No mide la presentación física de cada fotograma. Estos datos no permiten certificar el rendimiento de Safari ni de la GPU del A16.

| Escenario | Resultado observado |
| --- | --- |
| Cafeína | 24 átomos, 3 llamadas y 872 triángulos. Lienzo de 1208 × 745 en reposo. |
| Dos series de 8 modelos | 1 contexto. En ambas rondas se contaron 15 buffers, 3 programas, 3 objetos de vértices y 4 texturas. |
| Sacarosa al girar en Automática | 45 átomos. 792 × 489, 3 llamadas, 1322 triángulos y 178 cuadros registrados. Media de 57,2 FPS, mediana de intervalo 16,7 ms y p95 de 21,3 ms. |
| Al soltar | Vuelta a 1208 × 745. Sin dibujos adicionales durante dos ventanas de 1,2 s en reposo, antes y después del giro. |
| Al cerrar | Cero buffers, programas y objetos de vértices en el contador. Cuatro texturas internas registradas sin borrado explícito. Se solicita la pérdida del contexto. El contador no mide la memoria física recuperada por el controlador. |

En dos mediciones de desarrollo previas con el mismo ejemplo se observaron 49,6 FPS sin reducción durante el gesto y 54,2 FPS con resolución variable. La carga del equipo y las versiones no fueron idénticas. Son observaciones breves y no una aceleración garantizada. El cambio de 1208 × 745 a 792 × 489 reduce en torno al 57 % los píxeles de dibujo. En la ronda final se registraron siete tareas de más de 50 ms desde la apertura hasta el cierre. La más larga duró 126 ms. Queda por separar el coste del navegador, los datos y la compilación gráfica.

La calidad Automática admite hasta 1 100 000 píxeles y DPR 1,6 en reposo. Durante la interacción se limita a 410 000 y 1,05. Si el intervalo medio de 12 muestras supera 33,3 ms, se reduce a 275 000 y 0,9 durante ese gesto. Ahorro limita a 330 000 y 1, Equilibrada a 680 000 y 1,35, Alta a 1 250 000 y 1,8. El presupuesto afecta al lienzo 3D. Las etiquetas usan HTML y los diagramas, SVG.

## Tamaño de producción 0.3

148 archivos y 11 308 863 bytes sin compresión. El núcleo ocupa 1 447 105 bytes, incluidos el service worker y 32 recursos en precaché. Las fotos opcionales suman 9 861 758 bytes. La tabla no crea contextos WebGL.

| Recurso | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS | 352,62 | 101,45 |
| Ficha | 89,40 | 22,96 |
| Galería | 18,90 | 6,20 |
| Catálogo de estructuras | 77,13 | 26,05 |
| Constructor | 33,20 | 13,11 |
| Estilos del constructor | 8,19 | 2,52 |
| Escena molecular | 5,18 | 2,62 |
| Motor y OrbitControls compartidos | 571,76 | 139,68 |

## Histórico de la entrega 0.2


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
