# Resultados de verificación · 0.3

**212 pruebas unitarias y 51 ejecuciones de navegador superadas**, sin omisiones en la ronda final. Reproducción en [TESTING](TESTING.md).

## Entorno

Linux Debian 13 en la nube, Node 24.22.3 y npm 11.19.1. Playwright 1.66.1 con Chromium 161.0.8219.4, WebKit 27.2 y Firefox 162.0.1 en modo headless. Las bibliotecas Linux faltantes de WebKit se extrajeron en el área de pruebas del entorno. Las resoluciones y el tacto son emulados, sin hardware Apple ni Safari real.

| Control | Evidencia |
| --- | --- |
| Compilación | TypeScript estricto y Vite completados. Artefacto estático con manifest, iconos y caché de versión. |
| Motor y almacenamiento | Vitest, ocho archivos. Identidades y posiciones, configuraciones y excepciones, carga, iones, isótopos, números cuánticos, nulos, escalas, conversiones, fórmulas, masas, balance, validación del perfil. |
| Navegadores | Diecisiete casos en cada uno de los tres motores. Búsqueda, teclado y toque, fichas, temas, favoritos, filtros, representaciones, comparación y CSV, cálculo e historial, copias, visor, balanceador y almacenamiento bloqueado. |
| Sin red | En cada motor, recarga en /element-x/ sin red, apertura de la ficha de Cu, cálculo de H₂O y en un segundo recorrido apertura de Orbitales con comparación, cambio de n y funcionamiento del worker sin haber cargado esos módulos antes de desconectar. |
| Actualización | Prueba de la versión 0.1. En servidor estático local bajo /element-X/ se cambió el identificador del service worker en una copia de prueba. Se comprobó instalación en espera, activación tras cerrar la página, eliminación de la caché anterior y conservación del favorito O en Chromium. |
| Gráficos | Chromium con SwiftShader. Se probó rotación comparando capturas, sustitución de isótopo, carga, perfiles, núcleo y diez cambios de elemento con un lienzo activo. La prueba en otros motores valida la alternativa 2D cuando WebGL no está disponible, como ocurrió en Firefox. |
| Ciencia | 118 fichas enlazadas por Z, coherencia de energías y bandas de incertidumbre, Lewis de grupos principales y configuraciones de los 118 elementos. Se prueban Pauli, Hund, conteo y equivalencia entre espines paralelos. |
| Orbitales | Integración de las 22 partes radiales y ortogonalidad de los 16 armónicos. Energía, nodos y máximos conocidos, probabilidad del contorno de 1s, momentos de las muestras, caras cerradas y orientadas de los 16 estados mínimos y generación de 78 mallas de prueba sin mezcla de fases. |
| Recuperación | Chromium conserva un contexto entre cinco elementos y recupera ambos visores tras pérdida forzada con WEBGL_lose_context. WebKit y Firefox prueban la denegación explícita del contexto y la vista 2D en ambas rutas. |
| Medidas | Ver [PERFORMANCE](PERFORMANCE.md). No se ha certificado fluidez en iPad. |

Se comprobó selección táctil, apertura de la ficha y ausencia de desbordamiento horizontal exterior en 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 820 × 1180, 1180 × 820, 1024 × 1366, 1366 × 768, 1440 × 900 y 1920 × 1080.

El flujo de Orbitales se comprobó también a 1180 × 820, 820 × 1180, 390 × 844 y 320 × 568. La prueba de rendimiento independiente ejecutó dos rondas de 16 elementos y dos rondas de 16 orbitales. Se verificó que al quedar en reposo no se generaran cuadros adicionales. La mejora posterior del giro usa un subconjunto de los vértices mientras se arrastra. La prueba de rendimiento comprueba la restauración de la geometría al terminar el gesto. Tras este último ajuste se repitieron los nueve recorridos que afectan a fichas, orbitales y WebGL, todos superados.

## Comprobaciones de 0.3

- Las 89 entradas se regeneraron en Python con RDKit 2025.09.6 y las referencias de PubChem. Se comprobaron las claves InChIKey, la conectividad, la fórmula y las coordenadas. Una prueba adicional local exportó el conjunto completo al formato SDF del editor y leyó los 89 registros con RDKit sin saneamiento automático. Tras actualizar las propiedades con validación no estricta, las 89 claves coincidieron con las de referencia.
- Las pruebas comprueban los diez casos VSEPR, el ángulo del agua, las fórmulas convencionales, las cargas y los límites de valencia. Cubren duplicados de enlaces, superposición, archivos defectuosos, historial y conectividad tras eliminar sitios.
- Se comprobaron las huellas SHA-256, tamaños, cabeceras JPEG y créditos del conjunto de 115 archivos, además de los recuentos de materiales y huecos. En los tres motores se leyó una foto vista previamente sin red y se pasó desde la colección de oxígeno al modelo de agua. En una sesión distinta se descargó la galería completa a demanda y se abrió una muestra de oro sin conexión.
- Los tres navegadores recorrieron la edición de eteno, el rechazo por valencia, deshacer y rehacer, la copia persistida, duplicación, exportación SDF, intercambio JSON, Lewis y separación de fragmentos. Se probaron la búsqueda de glucosa y las diez formas VSEPR. La ventana del editor se revisó en 320 × 568, 390 × 844, 820 × 1180 y 1180 × 820, sin desbordamiento horizontal.
- Chromium probó selección de un átomo en el lienzo, perfiles, representaciones 3D, conservación de contexto al cambiar de molécula, pérdida forzada, diagrama de reserva y creación de un nuevo visor. WebKit y Firefox probaron la denegación de WebGL. Se desplazaron los controles del visor al pie en anchos estrechos para no tapar posiciones de la molécula. [Captura](images/moleculas.png).
- Los resultados de rendimiento de Atlas y Orbitales en 0.2 son históricos. Las mediciones nuevas de 0.3 se centran en el constructor molecular. Permanecen pendientes Safari y hardware Apple reales.

## Incidencias corregidas en 0.2

- El primer mallado podía producir aristas compartidas por más de dos triángulos. Se sustituyó por tetraedros y se corrigió la orientación de las caras con dos vértices interiores. Se comprueban aristas dirigidas y sin dirección.
- La carga del worker incluía los datos de los 118 elementos. Se separó la validación cuántica para evitar esa carga.
- Las dos acciones Comparar de tabla y laboratorio resultaban ambiguas para Playwright. La prueba ahora busca la del diálogo activo.
- La marca de máximo de la gráfica radial se situaba demasiado arriba al comparar con otra curva de mayor altura. Se aplicó la misma escala a trazo y marcador, con prueba de regresión.

## Incidencias corregidas en 0.1

- Se centraron los indicadores de series y se activó la vista compacta inicial en teléfonos.
- La caché de Vite devolvía HTML para algunos módulos al perder la red. Se ajustó la coincidencia de variantes de Origin en recursos estáticos del propio alcance y se limitó el documento de recuperación a navegaciones.
- La prueba inicial en Firefox buscaba el botón de pausa antes de que terminase la comprobación de WebGL. Ahora se espera al visor interactivo o a su alternativa explícita.
- Se validó que una denegación del acceso a IndexedDB deja disponibles la tabla y la ficha y muestra un aviso de uso temporal.

## Capturas revisadas

[Tabla](images/tabla.png) · [Mapa](images/mapa.png) · [Comparador](images/comparador.png) · [Atlas](images/atlas.png) · [Orbitales](images/orbitales.png) · [Masa molar](images/masa.png)
