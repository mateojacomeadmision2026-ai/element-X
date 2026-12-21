# Decisiones

- El repositorio remoto se llama `element-X`. Se eligió base relativa y navegación hash para admitir la ruta real y la variante `/element-x/` de la especificación.
- La página de inicio es la tabla. La navegación solo anuncia módulos operativos. En móviles se abre Compacta y hay una vista Lista para elegir elementos sin depender de casillas pequeñas.
- React y TypeScript estricto con estado local y una capa de persistencia pequeña cubren los paneles existentes. El cálculo de balance con enteros está limitado a 16 especies. Se reserva KaTeX para ecuaciones que necesiten composición más compleja.
- La clasificación, los límites físicos y el criterio para isótopos están en SCIENTIFIC_SOURCES.md. No se inventan valores para completar mapas.
- La masa molar y la composición comparten entrada. Una segunda pestaña resuelve el balance de átomos y carga. Esto permite probar ya los requisitos de motor de la fase 2.
- Se adelanta la PWA para comprobar la utilidad local de esta entrega. El coste de almacenamiento del paquete actual es bajo. No se simula un administrador de descargas.
- Los cambios en main generan un artefacto. El despliegue público exige una ejecución manual autorizada y configuración de Pages. No se asume el permiso de publicar por tener escritura de código.

## Entrega 0.2

- Se mantienen las pestañas previas, con dos grupos dentro de Propiedades y dos nuevas pestañas, Usos y Practica. Los nombres, datos y ejercicios propios de cada elemento se descargan con la ficha. La fuente y sus límites se despliegan junto a cada magnitud.
- Se usa un modelo de hidrógeno no relativista. Las fichas enlazan al análogo hidrogenoide del subnivel. El espín se explora sin cambiar la densidad. Los orbitales reales tienen una orientación espacial definida y pueden combinar dos valores de m.
- El atlas mantiene la misma cámara, calidad, estado de pausa y recursos al cambiar de elemento. Se reinician carga, isótopo y selección de capa. El límite de instancias se comprueba frente a los datos. La comparación de orbitales conserva como máximo dos modelos visibles.
- Las pruebas de navegador fuerzan pérdida de contexto en Chromium y denegación de WebGL en los otros motores. Los perfiles usan el rendimiento observado. No se identifica el hardware según la cadena del navegador.

## Entrega 0.3

- La biblioteca incluye estructuras individuales verificadas por CID. La elección de cafeína como modelo inicial muestra enlaces múltiples y cuatro tipos de átomos. El modelo personal pierde la atribución de referencia al cambiar la estructura, al copiar o al importar. Deshacer puede restaurar el original.
- Se optó por validar la biblioteca con RDKit durante la preparación y reutilizar en el navegador los cálculos de masa y composición. No se añadió una dependencia de ejecución. Las reglas de valencia se limitan a un conjunto explícito de 13 elementos.
- Se usa un único contexto WebGL para el constructor, con esferas analíticas, varillas instanciadas y una marca de selección. Los diagramas SVG pueden usarse sin WebGL. Los perfiles controlan el presupuesto de píxeles y permiten priorizar consumo o detalle.
- La galería usa un paquete opcional por su coste de almacenamiento. Los modelos, datos y créditos están incluidos en el núcleo offline. Las copias personales se gestionan desde el editor y están separadas del perfil.

## Entrega 0.4

- La clave de Lewis combina recuentos y carga. Una consulta con varias coincidencias ofrece una selección. Un compuesto sin esqueleto conocido se explica como fuera de cobertura. Los seis sólidos tienen rutas propias.
- La resonancia conserva el esqueleto. Solo se promedian contribuyentes equivalentes de la misma convención. Las representaciones de octeto y de capa expandida se comparan por separado.
- La red se genera con fracciones exactas de arista y proyecta las coordenadas tridimensionales en Canvas 2D. Se evita abrir un contexto WebGL para un máximo de 388 sitios y se reutilizan dos imágenes de esfera. Se conserva el control por teclado además de los gestos.
- El primer banco incluye cuatro prácticas que conectan escala molecular y lecturas. Los parámetros y los datos tabulados están disponibles sin conexión. El cuaderno requiere una acción explícita para anotar. Se amplía el perfil a versión 2 con migración de la versión 1 para que ir de una práctica a una red conserve las lecturas.

## Entrega 0.9

- La cobertura se cuenta por objetivos de las secciones 12 y 13, sin sumar variaciones, unidades o despejes. Las cinco prácticas acuosas separan fenómenos que antes se observaban dentro de otros montajes. Se conservan las rutas anteriores.
- Las operaciones numéricas admiten cifras de salida. Los coeficientes de una ecuación balanceada y los subíndices se mantienen enteros. La elección de reactivo limitante se toma antes de redondear.
- Se reutilizan las masas de la tabla, el balanceador de enteros y las constantes de pilas y gases. La transferencia desde el cuaderno busca una lectura compatible en el propio dispositivo. Se mantiene la versión de perfil 3 con el nuevo historial vacío en copias anteriores.

## Entrega 0.8

- Las cuatro leyes de los gases se separan por variable independiente, restricciones y lectura. Las comparaciones de mitad y doble se refieren al mismo punto, también al cambiar las dos variables fijas. El montaje general de gases de la 0.4 conserva sus entradas.
- El límite de la práctica redox se calcula con ambos reactivos. La pila emplea el mismo par en semiceldas ideales a 25 °C y limita el avance al 99 % para poder calcular ln Q. Cada salto entre montajes abre las condiciones iniciales del destino.
- Se elige la solución analítica de la difusión gaussiana para evitar integrar trayectorias de muchas moléculas en cada cuadro. La ósmosis representa presión y dirección de flujo. El modelo carece de coeficiente de permeabilidad para estimar un caudal.
- Se separan el enlace privado persistente y la vista temporal del entorno. El sitio del propietario conserva su audiencia al actualizar el artefacto estático. El repositorio de desarrollo permanece en GitHub y el despliegue público sigue desactivado.

## Entrega 0.7

- La inversión de la reacción cambia el signo de ΔᵣH° mientras conserva el avance impuesto. Se usa un baño ideal a 25 °C. Las prácticas de calor omiten el reloj porque los datos de formación no fijan velocidades.
- Para NO₂ y N₂O₄ se usa una sola pareja de registros del NIST en todos los cálculos. La tabla G1 y el ejemplo de equilibrio de OpenStax usan cifras distintas para esta reacción. La selección y los valores se detallan en [fuentes](SCIENTIFIC_SOURCES.md).
- Las tres leyes didácticas de desaparición parten de igual velocidad a 0,5 mol/L para facilitar su comparación. El caso del ciclobutano tiene su propia constante publicada, temperatura y estequiometría. La velocidad media usa una ventana de ancho fijo que se desplaza cerca de los extremos.
- La catálisis y el equilibrio dinámico comparten un modelo reversible que respeta el balance detallado. La perturbación de los gases se resuelve por balance de materia y equilibrio en vez de asignarle una duración ficticia.
- El CSV del cuaderno conserva la lectura principal. Un segundo archivo exporta las series activas de cada práctica nueva. El perfil sigue en v3, sin dependencias nuevas.

## Entrega 0.6

- Se distinguen el avance de una transición isoterma y el calentamiento completo a 1 atm. La escala de energía por gramo permite guardar exactamente las fronteras entre fases con un paso de 0,1 J/g. El eje de tiempo es una transformación lineal de esa escala para una potencia y una masa fijas.
- Se adoptan constantes de un único conjunto de tablas para que coincidan las dos prácticas de agua y el calorímetro. Se usa la capacidad del vapor a presión constante. El balance del calorímetro calcula por separado el calor de cada parte a la misma temperatura final.
- El reloj arranca por decisión del usuario. La reproducción se pausa al anotar, tocar un control de la muestra, cambiar de proceso o pasar a segundo plano. Las pausas y el eje elegido son ajustes de visualización. La lectura v3 conserva las condiciones suficientes para reconstruir el estado físico.
- Se mantiene la ruta de entrada por titulación. La búsqueda y la guía abren los nuevos instrumentos directamente. Las rutas de prácticas distintas restablecen el desplazamiento del diálogo.

## Entrega 0.5

- Se añaden tres montajes para los objetivos 09, 10 y 30. Se conserva la entrada por titulación. Buscador, guía y enlaces por práctica permiten llegar directamente a cada instrumento.
- En precipitación se escoge un intervalo que incluye el primer umbral y termina al igualarse los volúmenes. El punto inicial de comparación de NaCl permite alcanzar exactamente Q = Kₚₛ. Se informa del valor teórico cuando la escala no permite representarlo exactamente.
- El balance suma las masas de productos, disolvente, reactivos remanentes y gas. El usuario manipula el avance relativo. Así se evita suponer una velocidad de reacción. Las curvas abierta y cerrada comparten el mismo eje.
- En la celda, cambiar d o A afecta a G y R. Los cambios de temperatura afectan también a κ. Se limita la elección de muestras a las referencias tabuladas. Se mantiene una sola unidad de κ en el CSV para comparar filas.
- Las prácticas usan SVG, sin contexto GPU dedicado. Las gráficas responden al tacto y conservan controles de precisión equivalentes. El cuaderno v3 registra la variante, conserva la información de v2 y migra v1 con cero lecturas.
