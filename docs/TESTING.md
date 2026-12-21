# Guía de verificación

1. Usar Node 24, ejecutar `npm ci` y `npm test`. Las pruebas de Vitest no necesitan navegador.
2. Ejecutar `npm run build`. El script usa TypeScript estricto y crea la caché solo tras compilar el sitio.
3. Instalar navegadores y dependencias de sistema de Playwright con `npx playwright install --with-deps chromium webkit firefox` en un entorno autorizado.
4. Ejecutar `npm run e2e`. La configuración crea un servidor en el puerto 4173 con la ruta `/element-x/` y conserva trazas al fallar. Para un solo navegador usar `npm run e2e -- --project=chromium`.
5. Abrir la versión de producción con `npm run preview`. Verificar con teclado y tacto las rutas de ficha y atlas. Cambiar el tema, probar la leyenda, un mapa, los filtros, las unidades, el comparador y los controles del visor.
6. Conservar un favorito y confirmar el modo sin red en Configuración. Desactivar la red, recargar y abrir una herramienta que aún no se haya visitado. Repetir desde el icono instalado en el iPad.
7. Para probar una actualización servir otra compilación bajo el mismo alcance, esperar la instalación, cerrar las pestañas de la versión previa y abrir de nuevo. Deben cambiar la caché de la app y el código servido, conservando los favoritos. Verificar también la recuperación con WebGL y almacenamiento denegados.

Los datos de referencia y sus límites están en SCIENTIFIC_SOURCES.md. El resultado y las capturas de la última revisión están en TEST_RESULTS.md. Mantener separado el estado observado de una prueba de pantalla respecto al de hardware físico.

## Visores en la entrega 0.2

- Con el servidor de producción activo en el puerto 4173 ejecutar `node scripts/profile.mjs`. Puede pasarse como argumento otra URL local. Ejecutar por separado de Playwright para evitar que la carga concurrente altere las mediciones. Requiere Chromium instalado.
- En el iPad A16, anotar iPadOS, versión de Safari, batería, orientación, modo de bajo consumo y si se ejecuta en navegador o PWA. Abrir Atlas 3D, activar Rendimiento, esperar al menos cinco segundos y registrar FPS, llamadas y tamaño del lienzo en O-16 y Og-294 durante un minuto por perfil. Repetir tras alternar cámara, isótopo y carga. Probar la pausa y el paso a segundo plano.
- En Orbitales comparar 3dxy con 4dxy. Debe aparecer un nodo radial en la segunda curva, con el marcador en su máximo. Repetir con las siete orientaciones f y con un corte. Verificar orientación vertical y horizontal, zoom y rotación simultánea de ambos modelos. Probar sin red después de abrir la app instalada con conexión.
- Para observar estabilidad prolongada repetir los cambios durante al menos 15 minutos y revisar memoria con el inspector remoto si está disponible. Anotar reinicios, pérdida de contexto, bloqueos, caídas sostenidas y calentamiento. Estas pruebas físicas quedan pendientes.

## Entrega 0.3

- Ejecutar `npm test` y `npm run build`. Con los navegadores de Playwright instalados, `npm run e2e` prueba una subruta y los tres motores. En una ejecución separada, iniciar `npm run preview` y usar `node scripts/profile-molecules.mjs` con el puerto 4173 libre o pasar la URL de la vista previa como primer argumento. Revisar las llamadas de dibujo, los recursos tras cada serie, el giro de sacarosa, el retorno al tamaño inicial y el reposo.
- Cuando se cambie el catálogo, regenerar con RDKit según SCIENTIFIC_SOURCES, revisar las identidades y verificar una segunda lectura de exportaciones SDF. Conservar la procedencia de los registros y la marca de coordenadas idealizadas. Para agregar una foto, conservar el JPEG original, revisar su licencia particular y añadir URL, crédito, tamaño y huella SHA-256.
- En iPad abrir Moléculas, tocar y girar cafeína, ampliar y desplazar con dos dedos, pasar por VSEPR y seleccionar las diez formas. Abrir sacarosa, recorrer los cuatro perfiles en ambas orientaciones y medir durante un minuto por perfil. Repetir en ahorro de batería y tras 15 minutos. Anotar latencia, memoria y temperatura, junto con cualquier purga o reinicio. Crear etanol, guardar, cerrar y volver a abrir, exportar JSON y SDF y comprobar la importación JSON.
- Probar en Safari y en la instalación desde pantalla de inicio. Visitar solo una foto del cobre, comprobar su disponibilidad sin red y el aviso de reintento para una foto aún sin descargar. Volver a conectarse y descargar el paquete entero. Comprobar el oro en modo avión y repetir tras actualizar la app.

## Entrega 0.4

- Ejecutar `npm test`, `npm run build` y `npm run e2e`. Después iniciar `npm run preview` y, sin pruebas en paralelo, ejecutar `node scripts/profile-lab.mjs`. Admite la URL del servidor con barra final y, como segundo argumento, Automática, Ahorro, Equilibrada o Alta. Usa CaF₂ en 3 × 3 × 3, comprueba los 388 sitios por cuadro, el cambio de orientación, la resolución al soltar y dos períodos de reposo.
- En Safari del iPad y desde la pantalla de inicio, anotar dispositivo, versión de sistema, orientación, batería y temperatura. Con `NO3-`, seguir los nueve pasos, comparar las tres formas y seleccionar los oxígenos en el híbrido. Probar `SO₄²⁻`, las dos convenciones y los seis repartos de doble enlace. Escribir `C2H6O` y comprobar que se puede elegir la estructura. Desde el modelo 3D volver al recorrido correcto.
- En Redes girar y ampliar NaCl. Para CaF₂ alternar un entorno cúbico de ocho vecinos y uno tetraédrico de cuatro. Replicar 27 celdas y comparar perfiles durante un minuto. Repetir a los 15 minutos y tras volver de segundo plano. Comprobar que la nitidez se recupera al soltar y que la vista en reposo no consume cuadros.
- Ir de KCl al vaso, fijar 100 mL a 20 °C y comprobar que de 40 g se disuelven 34,2 g. En titulación tocar Equivalencia, verificar pH 7,00 y avanzar 0,01 mL. Anotar ambos estados y repetir con dilución y gases. Recuperar una lectura tras recargar y comparar CSV con los valores del panel. Verificar que el fichero se puede guardar en Archivos.
- Probar sin red desde la tabla después de completar la precaché. Revisar las tres rutas con VoiceOver y teclado. Antes de una prueba de migración con datos propios exportar una copia del perfil. Comprobar que importar la versión 1 conserva sus favoritos, historial, tema y último elemento. Verificar que una copia nueva recupera también el cuaderno y que se rechazan valores fuera de escala.

## Entrega 0.5

Tras las pruebas generales, iniciar la vista de producción con `npm run preview`. Ejecutar `node scripts/profile-practices.mjs` sin otros ensayos simultáneos. Admite una URL con barra final. Chromium envía gestos táctiles sobre los instrumentos en las dos orientaciones, observa los cambios de lectura, espera un segundo en reposo y comprueba que Anotar y Repetir responden una vez. El script mide el tiempo desde el evento de puntero hasta el cambio de las cifras en el DOM. Para la latencia perceptible se necesita el dispositivo físico.

### Recorrido físico pendiente en iPad A16

1. En Safari y después desde la pantalla de inicio, anotar modelo, iPadOS, orientación, modo de energía y estado térmico. Repetir en 1180 × 820 y 820 × 1180 cuando el área disponible lo permita. Revisar el desplazamiento vertical junto al dibujo, VoiceOver, teclado y zoom de texto.
2. Buscar «probeta». En NaCl, tocar Umbral, comprobar 2,50 mL y 0 µg, avanzar un paso y anotar. Arrastrar el nivel y el punto de la gráfica. Cambiar a NaBr y repetir. Bajar ambas concentraciones a 10 µmol/L en NaCl y comprobar que el umbral queda desactivado.
3. Buscar «balanza». Sin cambiar el 75 % inicial, comparar el matraz cerrado de 42 g con el abierto de 41,2142 g. Comprobar los 0,7858 g de CO₂ liberado, la lectura total de 42 g y ambas curvas. Tocar Completar y luego Volver al inicio. Comprobar los dos reactivos limitantes con otras cantidades.
4. Buscar «conductímetro». Con KCl de 0,01 mol/kg a 25 °C, comprobar 1409,33 µS/cm. Arrastrar una placa de 1 a 2 cm de separación. Con área de 1 cm², la conductancia baja a 704,665 µS. Cambiar de muestra y mover el termómetro. Verificar la indicación de interpolación para 1 mol/kg a 18 °C.
5. Importar en un perfil de prueba una copia de la 0.4 con lecturas de KCl y titulación. Anotar las prácticas nuevas. Guardar el CSV y la copia v3 en Archivos. Tras la primera carga completa, cerrar, activar modo avión y recuperar las lecturas. Comprobar las variantes y la gráfica también después de restaurar la copia v3.
6. Mantener los arrastres y cambios de orientación durante un minuto por práctica. Volver de segundo plano y repetir tras 15 minutos. Registrar respuesta al tacto, cuadros largos, consumo de memoria, batería, calentamiento y cierres. Repetir con el cuaderno lleno y registrar la versión probada.

## Entrega 0.9

1. Ejecutar `npm test` y `npm run build`. El orden de las entradas debe coincidir con las secciones 12 y 13. Comprobar los grupos y entradas con [CATALOG](CATALOG.md). La prueba de las prácticas recorre las opciones admitidas y los límites. El motor de cálculo prueba los ejemplos de todos los modos, entradas vacías, unidades inconsistentes e historial.
2. Ejecutar `npm run e2e` en Chromium, WebKit y Firefox. La suite incluye la descarga CSV, la rotación y el modo sin red. Para comprobar gestos aparte, abrir la compilación con `npm run preview` y ejecutar `node scripts/profile-practices.mjs http://127.0.0.1:4173/ --aqueous` dos veces al terminar los recorridos.
3. Actualizar desde 0.8 con lecturas anotadas. Comprobar que cada lectura conserve la práctica, la variante y las mediciones, exportar el perfil y volver a importar. Comprobar por separado las moléculas guardadas. El perfil de 0.9 incluye un historial científico que no existía en 0.8. No hacer pruebas de retroceso sobre una copia única.

### Pendiente en el iPad A16

1. En Safari y en la app instalada, abrir el mismo sitio privado y comprobar `0.9.0` en Configuración. Conservar una copia antes de probar el modo sin red. Verificar las dos orientaciones y el teclado físico y en pantalla.
2. Enfriar desde 60 °C en Saturación y arrastrar el nivel del segundo vaso en Cambios de concentración. Anotar y abrir la molaridad. En la pila, diluir el cátodo y convertir la lectura a mV con Nernst. Comprobar el regreso al cuaderno.
3. En Indicadores comparar las muestras a ambos lados del pK. En Neutralización usar los botones Antes y Después. Confirmar con VoiceOver los valores numéricos sin depender del color. Probar las gráficas con dedo y Pencil.
4. En Cálculos alternar directorio y selector al girar. Introducir decimales, números negativos y notación científica. Cambiar entre las escalas de temperatura y los intervalos. Cerrar todas las pestañas, abrir en modo avión y repetir desde el historial. Registrar memoria, fluidez y temperatura al cabo de 15 minutos.

## Entrega 0.8

Ejecutar las suites generales y luego, con la compilación servida en el puerto indicado, `node scripts/profile-practices.mjs http://127.0.0.1:4173/ --physical`. Se esperan nueve gestos por orientación. El script comprueba valores, anotaciones, reinicio y reposo. Las mediciones se toman sin ejecutar otras pruebas de forma simultánea.

### Comprobación en Safari del iPad A16

1. Abrir el sitio privado desde Safari en la cuenta y espacio de trabajo autorizados. Comprobar en Configuración la versión 0.8.0. Conservar una copia JSON y abrir la app desde la pantalla de inicio con conexión. Una vez confirmada la descarga, repetir en modo avión, en horizontal y vertical.
2. Abrir Redox con Cu/Ag. Elegir Proporción exacta y Completar. Verificar que se consumen 8 mmol de Cu y 16 mmol de Ag⁺, y que se intercambian 16 mmol de electrones. Ir a Ver pila y comprobar 0,4626 V.
3. En Zn/Cu comparar el estado estándar (1,0988 V) con las diluciones independientes del ánodo y el cátodo. Volver al estado estándar, llevar el consumo al 50 % y verificar Q = 3. Guardar la curva de iones y comprobar los 1500 y 500 mmol/L de la lectura.
4. En Difusión, con glucosa, anchura inicial de 200 µm y t = 60 s, mover la sonda al centro. Se espera 0,57639 mmol/L. Reproducir, anotar y comprobar la pausa. Comprobar el límite de 600 s con hemoglobina y σ₀ = 400 µm.
5. En Ósmosis, usar sacarosa a 50 mmol/L y 300 K para obtener 124,72 kPa. Desplazar la prensa, compensar y superar π. Cambiar a CaCl₂ para comparar la presión ideal.
6. En los cuatro gases, comparar Mitad y Doble con la referencia. Comprobar los valores constantes y el estado activo de la tabla. Alternar de orientación con el teclado, VoiceOver y tacto. Revisar memoria, temperatura y batería después de quince minutos y al abrir un cuaderno lleno.

## Entrega 0.7

Con la compilación de producción, ejecutar `node scripts/profile-practices.mjs http://127.0.0.1:4173/ --reactions` contra `npm run preview`. Los siete instrumentos deben llegar a los extremos previstos, conservar su valor al anotar y volver al inicial al repetir. Medir con las otras pruebas detenidas. Repetir en Safari y desde la pantalla de inicio del iPad A16, en ambas orientaciones.

1. En Exotérmicas, verificar −64,47 kJ/mol y −967,05 J a 15 mmol. Invertir la ecuación y comparar las temperaturas de 26,155 y 23,845 °C. Duplicar la masa del baño. El cambio de temperatura se reduce a la mitad. Repetir con las dos variantes gaseosas, registrar lecturas y revisar ambos CSV.
2. En Velocidad, con 0,5 mol/L y 30 s, Tres órdenes debe dar 0,2, 0,2744 y 0,3125 mol/L. Arrastrar la gráfica y verificar el reloj. Comparar las velocidades al acortar el intervalo. Llevar la ley de orden cero al agotamiento. Con ciclobutano a 175 s queda cerca del 20 %.
3. En Energía de activación, tocar 555 K y cambiar el dato inicial a 575 K. Verificar el aviso de extrapolación y las cinco observaciones exportadas. Comparar el ajuste con el punto de 645 K.
4. En Catálisis a 300 K, desplazar la barrera y medir el 95 % del cambio en ambas rutas. La fracción de equilibrio se mantiene en 0,8. Pasar a Equilibrio y elegir Equilibrio a 300 K. Verificar dos flujos de 2 mmol/(L·s). Con Solo A o Solo B el sentido inicial se invierte.
5. En Le Châtelier, probar la referencia, el pistón y las tres perturbaciones. Las cantidades de NO₂ más el doble de N₂O₄ deben sumar 20 mmol o 30 mmol al usar Añadir NO₂. Comprobar que Qₚ y Kₚ se comparan con la misma temperatura.
6. Probar VoiceOver, teclado y tacto. Abrir las siete prácticas en modo avión tras la primera descarga. Comprobar el resultado de anotar mientras el reloj avanza, la pausa en segundo plano, las copias JSON y la conservación de las lecturas al actualizar. Registrar por separado tiempo de respuesta, batería, temperatura y memoria durante 15 minutos.

## Entrega 0.6

Tras `npm test`, `npm run build` y `npm run e2e`, iniciar `npm run preview`. Con el puerto predeterminado disponible, ejecutar `node scripts/profile-practices.mjs http://127.0.0.1:4173/ --thermal` sin otras pruebas simultáneas. La opción térmica selecciona los controles de avance, energía, potencia, temperatura inicial y masa del baño. El informe incluye la mediana y el percentil 95 hasta la actualización del DOM, el valor final y las mutaciones del instrumento en reposo.

### Recorrido pendiente en iPad A16

1. En Safari y desde la pantalla de inicio, registrar iPadOS, tamaño de la ventana, estado de batería y temperatura. Repetir en las dos orientaciones. Probar los botones, la rueda y las gráficas con el dedo. Revisar la navegación por teclado y VoiceOver.
2. En Cambios de estado comprobar que 100 g de agua al 50 % y 200 W dan 16,7 kJ y 83,5 s en fusión. Cambiar a solidificación. La magnitud del calor se conserva y el signo cambia. En condensación comprobar −112,8 kJ y 564 s. Iniciar y pausar el reloj, cambiar entre 1×, 10× y 60×, anotar y comprobar que no se duplican las lecturas.
3. En Curva de calentamiento ir del hielo al vapor. Con Siguiente tramo verificar las fronteras de 41,8, 375,8, 794,4 y 3050,4 J/g. Con 100 g y 200 W el final es 120 °C a 1545,4 s. Cambiar el eje a Tiempo, duplicar la potencia y comprobar 772,7 s. Poner la app en segundo plano en mitad de una meseta y verificar que regresa pausada.
4. En Calorimetría, usar 100 g de agua a 80 °C con el baño de 100 g a 20 °C. Verificar 50 °C. Sustituir la muestra por cobre para obtener aproximadamente 25,078 °C. Arrastrar el termómetro por debajo de 20 °C y comprobar que se invierte el flujo y que los dos calores siguen sumando cero. Ajustar el baño mediante su nivel y comparar con el deslizador.
5. Conservar lecturas anteriores a la actualización. Tras completar la descarga inicial probar los tres montajes en modo avión, guardar y recuperar las condiciones y abrir CSV y JSON en Archivos. Comprobar que la versión elegida permite leer las prácticas guardadas.
6. Repetir después de 15 minutos con cambios de orientación y con el cuaderno lleno. Medir memoria, energía, estabilidad, temperatura y respuesta visual del reloj y los gestos. Separar los resultados físicos de la tabla de emulación.
