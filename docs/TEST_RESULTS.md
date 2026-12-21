# Resultados de verificación · 0.9

**730 pruebas unitarias y 144 ejecuciones de navegador superadas**, sin omisiones en la ronda final. Reproducción en [TESTING](TESTING.md).

## Entorno

Linux Debian 13 en la nube, Node 24.22.3 y npm 11.19.1. Playwright 1.66.1 con Chromium 161.0.8219.4, WebKit 27.2 y Firefox 162.0.1 en modo headless. Las bibliotecas Linux faltantes de WebKit se extrajeron en el área de pruebas del entorno. Las resoluciones y el tacto son emulados, sin hardware Apple ni Safari real.

| Control | Evidencia |
| --- | --- |
| Compilación | TypeScript estricto y Vite completados. Artefacto estático con manifest, iconos y caché de versión. |
| Motor y almacenamiento | Vitest, quince archivos. Identidades y posiciones, configuraciones y excepciones, carga, iones, isótopos, números cuánticos, nulos, escalas, conversiones, fórmulas, masas, balance, validación del perfil. |
| Navegadores | 48 casos en cada uno de los tres motores. Búsqueda, teclado y toque, fichas, temas, favoritos, filtros, representaciones, comparación y CSV, cálculo e historial, copias, visor, balanceador y almacenamiento bloqueado. |
| Sin red | En cada motor, recarga en /element-x/ sin red, apertura de la ficha de Cu, cálculo de H₂O y en un segundo recorrido apertura de Orbitales con comparación, cambio de n y funcionamiento del worker sin haber cargado esos módulos antes de desconectar. |
| Actualización | Prueba de la versión 0.1. En servidor estático local bajo /element-X/ se cambió el identificador del service worker en una copia de prueba. Se comprobó instalación en espera, activación tras cerrar la página, eliminación de la caché anterior y conservación del favorito O en Chromium. |
| Gráficos | Chromium con SwiftShader. Se probó rotación comparando capturas, sustitución de isótopo, carga, perfiles, núcleo y diez cambios de elemento con un lienzo activo. La prueba en otros motores valida la alternativa 2D cuando WebGL no está disponible, como ocurrió en Firefox. |
| Ciencia | 118 fichas enlazadas por Z, coherencia de energías y bandas de incertidumbre, Lewis de grupos principales y configuraciones de los 118 elementos. Se prueban Pauli, Hund, conteo y equivalencia entre espines paralelos. |
| Orbitales | Integración de las 22 partes radiales y ortogonalidad de los 16 armónicos. Energía, nodos y máximos conocidos, probabilidad del contorno de 1s, momentos de las muestras, caras cerradas y orientadas de los 16 estados mínimos y generación de 78 mallas de prueba sin mezcla de fases. |
| Recuperación | Chromium conserva un contexto entre cinco elementos y recupera ambos visores tras pérdida forzada con WEBGL_lose_context. WebKit y Firefox prueban la denegación explícita del contexto y la vista 2D en ambas rutas. |
| Medidas | Ver [PERFORMANCE](PERFORMANCE.md). No se ha certificado fluidez en iPad. |

Se comprobó selección táctil, apertura de la ficha y ausencia de desbordamiento horizontal exterior en 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 820 × 1180, 1180 × 820, 1024 × 1366, 1366 × 768, 1440 × 900 y 1920 × 1080.

El flujo de Orbitales se comprobó también a 1180 × 820, 820 × 1180, 390 × 844 y 320 × 568. La prueba de rendimiento independiente ejecutó dos rondas de 16 elementos y dos rondas de 16 orbitales. Se verificó que al quedar en reposo no se generaran cuadros adicionales. La mejora posterior del giro usa un subconjunto de los vértices mientras se arrastra. La prueba de rendimiento comprueba la restauración de la geometría al terminar el gesto. Tras este último ajuste se repitieron los nueve recorridos que afectan a fichas, orbitales y WebGL, todos superados.

## Comprobaciones de 0.9

- Se partió de `a1191f8` con 500 pruebas unitarias. En la compilación final se completaron `npm ci` para preparar dependencias, comprobación estricta de tipos, Vitest, Vite y `npm run e2e -- --reporter=line`. Las 144 ejecuciones del navegador terminaron en 5,6 minutos. Se comprobó el formato de los archivos de código modificados con Prettier.
- Las 230 comprobaciones unitarias adicionales cubren la integridad de las 30 prácticas, objetivos y preguntas únicos, opciones de muestra, redondeo de controles, intervalos y curvas, cruces de saturación y neutralización, producto iónico del agua y especiación de indicadores. Se contrasta la lectura con la calculadora vinculada en diez montajes. El [catálogo](CATALOG.md) enumera la cobertura.
- En Cálculos se contrastaron ejemplos con resultados de referencia, operaciones inversas, fórmulas, límites, empates en proporción exacta, entradas inválidas, cambios de unidades e importación. La suite incluye los tres cálculos anteriores. La primera comparación mostró dos errores de redondeo en las referencias de entropía y K. Se revisaron con aritmética decimal y se corrigieron los valores esperados manteniendo la tolerancia. En el primer recorrido CSV se ajustó el selector al nombre accesible del botón.
- Los seis recorridos nuevos de Playwright por motor prueban las cinco incorporaciones de laboratorio, CSV, preguntas, repetición, transmisión de una anotación a Cálculos, historial, enlace directo, búsqueda y teclado, unidades incompatibles con el dominio, fórmulas, reactivo limitante y exceso. Se comprobaron las anchuras 320, 390, 820 y 1180 con el desglose abierto y sin red.
- En una revisión táctil complementaria de Chromium y WebKit a 820 × 1180 se recorrieron las 40 herramientas y 88 combinaciones de operación o magnitud por navegador. Se comprobó que cada ejemplo produjera un resultado, sin errores de página. En modo claro se tocó el centro de cada gráfica nueva en 820 × 1180 y 1180 × 820, con 20 lecturas dentro del 1,5 % de la escala. Se corrigió la posición del directorio de calculadoras y se añadió una aserción de su ubicación dentro del diálogo.
- En Chromium se sirvió el artefacto de 0.8 y después el de 0.9 bajo el mismo origen local y alcance `/element-X/`. Se cerró la pestaña, se desactivó la red y se comprobó la sustitución de la caché. Se conservaron KCl y la lectura de ciclobutano. Se añadió una pila, se abrió Nernst con su lectura, se guardó y recuperó el cálculo tras recargar y se abrió Indicadores sin red.
- Se verificaron los 162 archivos de producción contra el sitio estático y el archivo de publicación con su manifiesto. Sites confirmó la publicación privada. El acceso desde el iPad y la instalación en Safari siguen pendientes de comprobación física. Véase [rendimiento](PERFORMANCE.md) para tiempos y tamaños.

## Comprobaciones de 0.8

- `npm run check`, `npm test`, `npm run build` y `npm run e2e -- --reporter=line` completados. La suite de navegador duró 4,9 minutos. Se verificaron el formato de TypeScript, CSS y scripts con Prettier, los enlaces relativos y los 44 archivos del núcleo servidos localmente frente a los de producción.
- Se añadieron 44 casos unitarios. Hay comprobaciones de los cuatro pares redox, electrones, cargas, masas y reactivo limitante, así como de los potenciales estándar, el signo de ΔᵣG y la respuesta al cambiar una actividad. Se comprueban la integral y la ecuación diferencial del perfil de difusión, los tres solutos de ósmosis, el umbral del manómetro y las cuatro invariantes de gas ideal. Un perfil con 50 lecturas de las 25 prácticas pasó por exportación e importación JSON y reprodujo los resultados.
- Seis recorridos nuevos en cada uno de los tres motores. Se probaron los cambios entre redox y pilas, búsqueda por Nernst, exportación de las dos concentraciones, reloj y sonda, compensación de la presión, comparación de estados de los gases y funcionamiento en modo avión. Con el desglose molecular abierto se verificó la anchura del diálogo a 320 × 568, 390 × 844, 820 × 1180 y 1180 × 820.
- Prueba táctil adicional en modo claro con WebKit y Chromium. Se tocó el centro de las ocho gráficas nuevas a 820 × 1180 y 1180 × 820. Las 32 lecturas se situaron en el punto medio del intervalo con una tolerancia del 1,5 % de la escala. Véanse también las dos rondas de 18 arrastres en [Rendimiento](PERFORMANCE.md).
- En Chromium se sirvió la compilación 0.7 del sitio privado en un origen local bajo `/element-X/`. Se guardaron lecturas de conductividad y ciclobutano. Tras actualizar la caché y cerrar la pestaña, la 0.8 abrió la pila de Zn/Cu sin conexión. Se anotó el valor estándar y se recuperaron las tres lecturas. Esto comprueba una actualización dentro del mismo origen. El almacenamiento local de otro dominio permanece separado.
- Se ajustó la escala gráfica del pistón para conservar las proporciones de volumen y se separó el control de presión de la etiqueta del osmómetro. La navegación almacenada queda limitada al índice de la aplicación para que las demás rutas del alojamiento puedan recibir solicitudes de acceso.
- Se comprobó el estado de publicación privada de Sites con una cuenta autorizada. La vista de portal anterior mostraba una denegación de acceso en el iPad. Quedan por confirmar la apertura desde ese dispositivo, la instalación, el uso sin red con el proveedor de acceso y el rendimiento real en Safari.

## Comprobaciones de 0.7

- Se ejecutaron `npm test`, `npm run build`, `npm run e2e -- --reporter=line` y la verificación de Prettier. La compilación estática final precarga 43 archivos. Las 108 ejecuciones de la ronda final pasaron en 4,3 minutos. Los 44 archivos del núcleo, incluido el service worker, se compararon byte por byte con los servidos por la vista previa local.
- Hay 51 casos unitarios más que en la 0.6. Se revisan los extremos de las siete prácticas, todas sus variantes, la recuperación del cuaderno, las seis direcciones de reacción, el balance térmico, la estequiometría del ciclobutano, las vidas medias, las derivadas y las medias. Se comprueban los seis pares de Arrhenius, la conservación de K en la catálisis y el balance y cociente de los gases tras cada perturbación.
- Seis recorridos adicionales por motor. Se probaron controles del reloj, cambio de ley, tres órdenes en la misma curva y CSV, reacción inversa, intercambio entre catálisis y equilibrio, perturbaciones, recuperación de lecturas y uso sin conexión bajo `/element-x/`. Con la explicación molecular desplegada, las siete prácticas caben sin desbordamiento horizontal del diálogo a 320 × 568, 390 × 844, 820 × 1180 y 1180 × 820.
- En una prueba de actualización en Chromium se compiló la 0.6 a partir de `9be0c3a`. Se guardaron lecturas de conductividad de KCl y ebullición. Tras actualizar el service worker y cerrar la pestaña, la 0.7 abrió la práctica de ciclobutano sin red en `/element-X/`. Se comprobó que permanecía una sola caché, se anotó el tercer montaje y se recuperaron las tres lecturas.
- Durante la inspección inicial, el icono de descarga heredaba el ancho de la gráfica y desbordaba la barra de botones. Se limitó el selector al SVG de trazado y se repitió la revisión. En Arrhenius se exportan las temperaturas del par en kelvin y se mantiene la notación científica de k en el cuaderno. Se corrigió también la tipificación de las variantes de las pruebas de frontera.
- La prueba de gestos se describe en [rendimiento](PERFORMANCE.md). Falta medir en Safari del iPad A16 físico y desde la pantalla de inicio.

## Comprobaciones de 0.6

- Línea de partida en `b89e52e`, con 373 pruebas unitarias y compilación correctas. Se añadieron 29 pruebas térmicas y tres casos de dominio y gráfica. Se recorrieron las 30 909 posiciones de la curva desde 0 hasta 3090,8 J/g. Se verificaron monotonía, fronteras, reparto de masas y conservación de la energía con un cálculo independiente.
- Se comprobaron las cuatro transiciones, su signo, el efecto de masa y potencia, la coincidencia con las mesetas y las cuatro muestras del calorímetro. Se probaron temperaturas en ambos sentidos, equilibrio inicial, capacidades iguales, valores extremos, opciones no válidas y recuperación en el mismo esquema de perfil que la 0.5.
- Cuatro recorridos nuevos por motor. Se verificaron el reloj, la pausa y el final automático, el paso por las mesetas, los ejes, la búsqueda, el balance de calor, las respuestas, el signo en CSV y la recuperación sin conexión de tres lecturas. Se abrió cada explicación con el diálogo a 320 × 568, 390 × 844, 820 × 1180 y 1180 × 820.
- Durante la inspección se observó que al cambiar de enlace dentro del laboratorio podía quedar el desplazamiento de la práctica anterior. Se corrigió y se añadió una comprobación del primer control en pantalla. Se ajustaron la posición del hielo y el cable del calorímetro. Se comprobaron las etiquetas y el ancho en los extremos con tema claro en Chromium, además de la pausa al anotar y la reanudación del reloj.
- En una comprobación independiente se sirvió localmente la compilación de la 0.5 en `/element-X/`. Se anotaron KCl de 0,1 mol/kg y el matraz cerrado. Se instaló el service worker de la 0.6, se cerró la pestaña y se reabrió sin red. Chromium conservó los dos registros, sustituyó la caché anterior y recuperó una tercera lectura de calentamiento tras recargar.
- Capturas de [cambios de estado](images/estados.png), [curva de calentamiento](images/calentamiento.png) y [calorimetría](images/calorimetria.png). Los ensayos de rendimiento y sus límites se describen en [PERFORMANCE](PERFORMANCE.md).

## Comprobaciones de 0.5

- Partida en la 0.4 con 343 pruebas unitarias superadas. La nueva batería añade 27 casos de modelos y copias y tres casos de dominio y gráfica. Se probaron los valores a ambos lados del umbral y en él, la ausencia de precipitado en el intervalo completo, los dos balances iónicos, el producto de equilibrio, los dos reactivos limitantes, el CO₂ liberado y la masa total. Las verificaciones de la celda cubren las cuatro muestras, la contribución del agua, interpolación, conversión a Ω y dependencia de d y A.
- Cuatro recorridos nuevos por motor. Se verificaron Umbral y el paso siguiente, la selección de bromuro y de puntos en la gráfica, los dos trazos de masa y la descarga CSV, la búsqueda sin acento del conductímetro, la independencia de κ frente a la geometría y los cuestionarios. Sin red, tras recargar desde `/element-x/`, se migró un perfil v2 con KCl, se anotó una lectura de conductividad y se recuperaron ambas prácticas. La prueba de v1 también exporta y restaura la v3.
- Se comprobó la anchura del diálogo con la explicación abierta en 320 × 568, 390 × 844, 820 × 1180 y 1180 × 820. En Chromium con DPR 2 se revisaron los montajes y variantes, junto con sus extremos en modo claro. Se corrigieron el líquido residual dibujado en la probeta vacía, el contraste de las divisiones del tubo, la separación del indicador al 100 % y el redondeo a cero de pequeñas masas positivas.
- Tras los ajustes del SVG y la reutilización de lecturas se repitieron las 373 pruebas unitarias y los nueve recorridos de laboratorio en los tres motores. Pasaron las 27 ejecuciones. La compilación de producción, TypeScript y el control de formato quedaron correctos.
- [Medición táctil](PERFORMANCE.md) con ocho gestos, dos orientaciones y verificación del reposo del SVG. Pendiente la validación sobre hardware Apple.

## Comprobaciones de 0.4

- Los nueve estados de los 107 recorridos se verificaron en todas las formas disponibles y en las dos convenciones cuando procede. Se probaron el presupuesto electrónico, la suma de cargas, la invariancia de posiciones y conectividad, los 89 vínculos por CID, la notación de iones, las fórmulas ambiguas y los trece ejemplos requeridos. Hay pruebas específicas para radicales, dueto, sexteto, capa expandida, cargas medias y órdenes fraccionarios.
- Para cada red se comprobaron coordinación, distancias, neutralidad, proporción y multiplicidades ponderadas de 1 a 3 repeticiones por eje. La densidad ideal de NaCl es 2,163 g/cm³ con los datos de referencia.
- Se verificaron la electroneutralidad y el producto iónico alrededor de la equivalencia y en los extremos. Se probaron solubilidad, límites de dominio, interpolación, conservación del soluto, relación inversa presión-volumen y muestras finitas de las cuatro gráficas.
- Los navegadores siguieron el nitrato hasta el híbrido, eligieron un átomo, abrieron su modelo 3D, volvieron a Lewis, compararon convenciones de sulfato y eligieron entre isómeros. Sin conexión, recargaron Lewis, abrieron la red de NaCl, pasaron a CaF₂, giraron con teclado y compararon entornos. Desde KCl llegaron al vaso y comprobaron la saturación.
- Se probó el arrastre de la bureta, la gráfica, la equivalencia, la respuesta al cuestionario, la lectura del fichero CSV, la recuperación después de recargar y el borrado confirmado. Una copia de perfil v1 pasó a v2, se anotó una lectura y se recuperó desde una copia nueva tras restablecer los datos. También se probaron entradas de cuaderno corruptas en Vitest.
- En las tres rutas se comprobó el ancho del diálogo a 320 × 568, 390 × 844, 820 × 1180 y 1180 × 820. En la revisión visual se corrigieron las cargas SVG superpuestas y la escala que tapaba el electrodo. [Lewis](images/lewis.png) · [Redes](images/redes.png) · [Prácticas](images/laboratorio.png).

Tras el ajuste de resolución se repitieron los cinco recorridos de laboratorio en los tres motores. Las 15 ejecuciones pasaron, incluida la selección de los cuatro perfiles. En Chromium con dos contactos táctiles emulados se comprobó además la pinza, el cambio de resolución de 1112 × 509 a 674 × 309, su restauración y la recuperación de la imagen inicial al centrar.

En una secuencia táctil rápida, Chromium omitió en ocasiones el evento de clic después de recibir la pulsación y la liberación en Equivalencia. La lectura anotada seguía siendo la del arrastre anterior. Se reprodujo en una de 20 rondas y en dos de 30 al probar solo el ajuste de CSS. Ahora los accesos de la práctica y Anotar atienden la liberación de un toque dentro del botón y evitan duplicarlo con el clic posterior. Tras el cambio, 40 de 40 ciclos de arrastrar la bureta, tocar Equivalencia y anotar produjeron pH 7,00 con una sola entrada por ciclo. La prueba automatizada incluye un toque sin clic y otro con clic adicional.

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

[Redox](images/redox.png) · [Pilas](images/pilas.png) · [Difusión](images/difusion.png) · [Ósmosis](images/osmosis.png) · [Charles](images/charles.png)

[Baño](images/exotermicas.png) · [Velocidad](images/velocidad.png) · [Tres órdenes](images/ordenes.png) · [Catálisis](images/catalizadores.png) · [Le Châtelier](images/lechatelier.png)

[Tabla](images/tabla.png) · [Mapa](images/mapa.png) · [Comparador](images/comparador.png) · [Atlas](images/atlas.png) · [Orbitales](images/orbitales.png) · [Masa molar](images/masa.png) · [Precipitación](images/precipitacion.png) · [Balanza](images/balanza.png) · [Conductividad](images/conductividad.png)
