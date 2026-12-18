# Rendimiento · entrega 0.1

## Tamaños de producción

Los archivos de dist suman 1 129 113 bytes, incluidos los módulos diferidos, la fuente, las licencias y los iconos. 18 recursos más el propio service worker. Salida de Vite en kB decimales.

| Módulo | kB | kB gzip |
| --- | ---: | ---: |
| Entrada JS y datos | 332,21 | 96,44 |
| Estilos | 24,62 | 6,94 |
| Comparador | 3,56 | 1,69 |
| Controles de atlas | 4,68 | 2,03 |
| Motor Three.js | 562,25 | 138,64 |
| Ficha | 4,84 | 2,22 |
| Cálculos | 10,00 | 3,94 |
| Inter latina WOFF2 | 48,36 | Ya comprimida |

La entrada cumple el presupuesto de 350 KiB comprimidos. Se difiere la ejecución de Three.js. El service worker descarga el paquete entero para uso sin red después del primer arranque.

## Mediciones de laboratorio

Chromium 161 en Linux sin interfaz gráfica, servidor HTTP en loopback, sin limitación artificial de red. Una carga en contexto limpio de 1440 × 900 con PerformanceObserver dio evento load a 50,3 ms, LCP a 352 ms, CLS 0,00135 y una tarea de 121 ms durante el arranque. Bajo carga concurrente se observaron 896 ms de LCP. Son muestras locales. No hay datos de campo ni una medición de INP robusta.

Se instrumentó WebGL2 en Playwright contando clear, drawElementsInstanced y drawArrays durante tres segundos de animación de oxígeno-16 a 1180 × 820 y DPR 1. ANGLE utilizó **SwiftShader por software**. El primer modelo registró 11,0 FPS y 19 584 triángulos por cuadro. Tras reducir el lienzo al área visible del átomo y adaptar la geometría, dos ejecuciones registraron 14,9 y 11,9 FPS con 4608 triángulos y cinco llamadas de dibujo por cuadro. En la última muestra el heap JS fue de unos 9,9 MB. En 1,2 s de pausa se observaron cero cuadros nuevos. No se midió memoria de GPU.

La prueba de alternancia recorre diez cambios y exige un único lienzo por vista 3D. No basta para descartar fugas a largo plazo. El presupuesto de 30–60 FPS sigue sin cumplirse en software. Medir en un iPad A16 antes de atribuir rendimiento a ese dispositivo. Perfilar composición del diálogo, relleno de píxeles y antialiasing, registrar tiempos por cuadro y comprobar sesiones largas con baja batería y rotación de pantalla.
