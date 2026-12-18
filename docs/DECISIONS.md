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
