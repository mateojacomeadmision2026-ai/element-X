# Arquitectura · 0.9

La entrada de Vite carga React y la hoja de estilos. La tabla se renderiza con HTML y CSS Grid. El esquema del elemento es SVG. La interfaz de navegación usa fragmentos de URL, por ejemplo `#ficha/26` y `#atlas/8`. La recarga solicita el mismo documento al servidor, incluso si el despliegue está en un subdirectorio.

## Flujo de datos

1. `scripts/elements.py` transforma fuentes descargadas y verifica la alineación de símbolos y números atómicos. El proyecto incluye el JSON resultante.
2. `src/chemistry` define búsquedas, configuraciones, iones, magnitudes, transiciones, análisis de fórmulas y balanceo. No depende del DOM ni de componentes.
3. `src/features` transforma resultados en controles y vistas. La navegación abre diálogos nativos. Los paneles pesados se importan mediante React.lazy.
4. `src/storage/profile.ts` aloja la versión 3 del perfil en IndexedDB con idb-keyval. Carga antes de guardar, valida al importar y al leer, y ofrece uso temporal si se bloquea el almacenamiento. Al leer una copia de versión 1, `validate` conserva los datos existentes e inicia el cuaderno vacío. La versión 2 de la 0.4 se valida con sus cuatro prácticas y el campo original de sal. La migración conserva la sal solo en Disolución.
5. `scripts/offline.mjs` genera la lista de recursos y el identificador de la caché según el contenido de la compilación. Se limita al alcance de registro y no toca IndexedDB. Una versión nueva espera a que se cierren las pestañas de la versión anterior.

## Fichas

El JSON base sigue alimentando la tabla. La ficha incorpora `science.json` y `context.ts` mediante la importación diferida de Detail. Las claves son Z, A para los isótopos y símbolo para las notas. La clasificación y procedencia de las magnitudes están en `chemistry/properties.ts`. El cálculo de ocupación y la comprobación de cajas viven en `chemistry/occupation.ts`.

## Atlas

`Atlas.tsx` conserva visor y cámara al cambiar de especie. `scene.ts` reutiliza dos mallas instanciadas con capacidad de 320 nucleones y 118 electrones. Una geometría de segmentos contiene las siete capas. La función `setAtom` actualiza datos, colores y rangos. `spheres.ts` calcula normal y profundidad del casquete en cada fragmento de un disco orientado hacia la cámara. Dos triángulos delimitan cada esfera aparente. Es una aproximación visual para un diagrama de Bohr. El corte de los nucleones conserva z ≤ 0 y los recuentos del átomo permanecen completos.

Ahorro, Equilibrada y Alta limitan la razón de píxeles a 1, 1,5 y 2 y el lienzo a 240 000, 520 000 y 950 000 píxeles. Automática comienza en Equilibrada. En ventanas de 1,5 s baja si cae por debajo de 34 FPS y recupera Equilibrada tras tres ventanas de 54 FPS o más. El límite de calidad solo afecta al lienzo. El bucle se detiene al ocultar la página, pausar o aislar el núcleo. Los gestos y botones invalidan la vista estática.

## Orbitales

`#orbitales` abre 3dxy. `#orbitales/2/1` selecciona n = 2 e índice 1 de la base real. El enlace define la selección inicial. El estado local de la sesión contiene la cámara, los cortes, el espín y la referencia para comparar. El componente Stage crea un worker por cambio de orbital y cancela el anterior. El worker evalúa la función, muestrea y triangula. Transfiere los buffers sin clonarlos y termina. Punto de partida para futuras optimizaciones en `src/workers/orbitals.ts` y `src/chemistry/quantum`.

`viewer.ts` importa Three.js bajo demanda. Dibuja únicamente al recibir cambios y agrupa eventos de rotación por fotograma. Hay un único contexto con dos regiones de dibujo en comparación. El tamaño máximo es 1 150 000 píxeles con razón de píxeles hasta 1,7. Durante el arrastre se dibujan hasta 6000 vértices de la misma isosuperficie con un índice reducido y hasta 4000 muestras de la nube por modelo. Se comparten los atributos de posición y fase con la malla de detalle. Al terminar se repone el modelo completo. Los modelos se encuadran según su propio radio de referencia. La gráfica radial conserva una escala común entre ambas curvas. Los datos de puntos y malla se reutilizan al cambiar la opacidad, los cortes y la cantidad visible.

Ambos visores atienden la pérdida y restauración de WebGL. Si el contexto falta o no regresa en cinco segundos, el atlas ofrece el esquema SVG y el laboratorio proyecta los puntos sobre Canvas 2D. Al salir se cancelan animaciones y observadores y se liberan recursos. La PWA incluye el worker y los módulos gráficos en la caché estática.

## Materiales, galería y caché

`materials.json` se une a los 118 registros por símbolo para los mapas y la comparación. Galería importa su índice y el catálogo de moléculas bajo demanda. Las proyecciones cristalinas se calculan en SVG. El paquete estático contiene los créditos y sus huellas. El precache excluye `gallery/`. El service worker intenta guardar cada respuesta local de imagen correcta y tolera falta de cuota. La descarga completa comprueba la caché tras cada archivo y reutiliza las respuestas guardadas.

## Constructor molecular

`#moleculas` abre cafeína. `#moleculas/962` carga agua por CID. El catálogo se incluye en el artefacto. Cada sitio registra símbolo, carga, posición tridimensional en Å y posición independiente del diagrama. Cada enlace une dos índices con orden entero. `graph.ts` valida el grafo, calcula propiedades y clasifica el entorno local. `edit.ts` añade átomos, mantiene 40 pasos de historial, decodifica copias y serializa SDF V2000.

Builder gestiona el modelo en memoria. Cada guardado escribe una copia independiente mediante idb-keyval en la base `element-x-molecules`, almacén `structures` de versión inicial. Las copias del perfil anterior siguen siendo válidas. Importar modelos valida nombre, tamaño, estructura y valores, elimina campos desconocidos y descarta el CID. La ruta no serializa el trabajo en curso.

Stage conecta los diagramas SVG y una escena WebGL 2 bajo demanda. Los cambios de cámara y grafo se agrupan en requestAnimationFrame. Se reutilizan mallas instanciadas y se proyectan los centros para detectar toques en las esferas. La escena conserva el contexto al cambiar de modelo. Si se pierde, se ofrece el diagrama editable y se puede crear un contexto nuevo sin perder el grafo. El desmontaje cancela los fotogramas, desactiva observadores y eventos, libera mallas y materiales y cierra el contexto.

## Extensión

Al sumar un módulo, mantener el cálculo puro y probado fuera de React, definir procedencia y límites antes de mostrar resultados y registrar la ruta solo al disponer de una función utilizable. Mantener las descargas grandes fuera del precache cuando se añadan bibliotecas de imágenes y modelos.

## Calculadoras · 0.9

- El catálogo liviano en `chemistry/calculators/catalog.ts` define las 40 rutas de la sección 13. `CalculatorPane` se carga al entrar en Cálculos y conserva el acceso a masa, porcentajes y balanceo. `Scientific` presenta el resto con un formulario generado según la operación y su dimensión.
- `engine.ts` normaliza números y unidades, aplica restricciones de cada campo, ejecuta una función explícita y presenta la sustitución numérica en la fórmula. La expresión visual no se ejecuta. `units.ts` separa desplazamientos de temperatura y factores de escala. Las funciones de dominio de `material.ts`, `solutions.ts` y `physics.ts` se prueban sin React.
- El historial científico guarda los campos, unidades, modo de operación y cifras al calcular. El perfil anterior se completa con una lista vacía. Solo se conserva el estado de entrada. Se vuelve a calcular al recuperar cada ejemplo. El historial original de fórmulas y ecuaciones sigue separado. Las copias de perfil se limitan a 200 000 bytes.
- `bridge.ts` recibe una lectura y construye una entrada tipada. `#calculos/nernst/3` indica la tercera lectura del cuaderno local si corresponde a una pila. La URL no transmite los datos a terceros. Las diez asociaciones se prueban para todas las variantes y extremos del control principal.

## Laboratorio virtual · 0.9

`src/features/lab/Laboratory.tsx` carga por separado Prácticas, Lewis y Redes. Las rutas `#laboratorio`, `#lewis/943`, `#redes/CaF2` y `#laboratorio/sales/KCl` permiten pasar de un modelo de referencia a su explicación o a la práctica correspondiente. Los componentes y datos se incluyen en el núcleo offline. Las consultas a fuentes externas son opcionales.

- `chemistry/lab/lewis.ts` normaliza fórmula y carga, resuelve estructuras sencillas con restricciones de capa o consulta el grafo existente y produce nueve estados didácticos. El diagrama SVG del editor recibe enlaces, cargas y asignaciones de electrones por etapa. La selección del contribuyente y la vista híbrida no modifican el modelo original.
- `chemistry/lab/lattice.ts` separa las bases cristalográficas de la vista. Calcula peso de sitios compartidos, vecindad periódica y densidad. `features/lab/crystalView.ts` rota coordenadas 3D, proyecta ortogonalmente, ordena por profundidad y dibuja imágenes de esfera reutilizables en Canvas 2D. Solo solicita un cuadro cuando cambian el modelo, la cámara o el tamaño. Libera observadores, eventos y cuadros al desmontar.
- `chemistry/lab/conditions.ts` define escalas, unidades y validación de las entradas del cuaderno. `experiments.ts` calcula resultados y curvas. La gráfica conserva sus muestras mientras solo cambia la abscisa. La lectura activa se calcula en las condiciones exactas. Los instrumentos SVG, los controles y la exportación utilizan el mismo modelo.
- Cada lectura guarda identificador, tres cantidades y una opción (`variant`). El tipo de práctica determina la lista de valores permitidos y las etiquetas. Al leer o importar se comprueban tipo, intervalo y paso de cada variable. Se descartan campos extra y se recalculan los resultados. El JSON conserva las condiciones y el CSV incluye los valores calculados. No hay servicios de datos en ejecución.
- `chemistry/lab/models.ts` resuelve el equilibrio de precipitación, el balance de componentes y la interpolación de conductividad. Las masas molares proceden del analizador de fórmulas de la aplicación. Las imágenes y el cuaderno usan las mismas funciones. `Explanation.tsx` desglosa las lecturas.
- `Curve.tsx` convierte coordenadas de pantalla en unidades del eje mediante la matriz inversa del SVG. `SolutionBench.tsx` convierte el desplazamiento en cambios de volumen, avance, temperatura o separación. Tanto el gesto como los botones respetan paso y dominio. La curva de conductividad se reutiliza al cambiar el área y la separación. Los instrumentos no mantienen un bucle de animación.
- Las rutas admiten opciones iniciales, por ejemplo `#laboratorio/precipitacion/NaBr`, `#laboratorio/masa/abierto` y `#laboratorio/conductividad/KCl-1` (0,1 mol/kg). Una opción de ruta desconocida abre la predeterminada. En una copia JSON se rechaza una opción incompatible.

### Disoluciones · 0.9

- `aqueous.ts` reúne las cinco prácticas nuevas y comparte la función de solubilidad y el balance de carga del agua con las de sales y titulación anteriores. `Aqueous.tsx` usa instrumentos SVG. Las posiciones de toque se transforman a coordenadas locales y se ajustan al intervalo y al paso de cada control.
- Las curvas añaden los cruces de saturación, el punto de neutralización y una malla más fina cerca de él. El indicador incluye su pK y el pH de referencia. El SVG cambia solo al cambiar la muestra o los controles. El selector de prácticas utiliza los ocho grupos de `practiceGroups` y el cuaderno sigue guardando los mismos identificadores.

### Electroquímica, transporte y gases · 0.8

- `chemistry/lab/physical.ts` separa los balances de oxidación y reducción de la termodinámica de las pilas. Ambos comparten el par metálico, los coeficientes y las masas de la tabla del proyecto. El mismo módulo calcula la banda de difusión, la presión osmótica y los estados del gas. El valor de R es común al montaje de gas ideal anterior y a las cuatro leyes.
- `physicalPractices.ts` declara objetivos, preguntas, condiciones iniciales, lecturas y curvas. `reactionPlots.ts` y `ReactionGraph.tsx` admiten las quince prácticas de las entregas 0.7 y 0.8. Se concentra el muestreo al principio en difusión y al final en pilas. Los cruces de presión y máximos locales de concentración se añaden al muestreo si están dentro de la escala.
- `PhysicalBench.tsx` comparte materiales, visores digitales y controles SVG con los montajes anteriores. La posición de cada gesto se convierte a unidades de pantalla locales. Solo difusión incorpora un reloj en este grupo. `PhysicalLearning.tsx` incluye las comparaciones y pasos de cálculo. La sonda observa el perfil en una posición, mientras que la gráfica inferior muestra cómo evoluciona esa lectura en el tiempo.
- El perfil v3 identifica de forma independiente las ocho prácticas mediante `conditions.ts`. Los accesos directos admiten opciones como `#laboratorio/pilas/ZnAg` o `#laboratorio/difusion/oxigeno`. La versión de Configuración procede de `package.json`.
- La PWA reserva la navegación almacenada al índice y la raíz de su ámbito. Las demás navegaciones, incluidas las del proveedor de acceso, llegan al servidor. La caché y los datos locales se aíslan por origen.

### Reacciones, cinética y equilibrio · 0.7

- `chemistry/lab/reactions.ts` calcula las entalpías, el calor del baño, la concentración y la velocidad, la recta de Arrhenius, el modelo reversible y la especiación del gas. Los cálculos usan las condiciones sin redondear. `reactionPractices.ts` prepara textos, lecturas, unidades y referencias para los siete objetivos. Todos los modelos son deterministas.
- `conditions.ts` define las nuevas prácticas y separa los intervalos permitidos de los dos índices de Arrhenius. Los datos de HI se mantienen en orden de temperatura creciente. Su posición forma parte de las lecturas guardadas. El cuaderno v3 conserva los índices. Ambas exportaciones CSV los traducen a kelvin.
- `reactionPlots.ts` comparte las funciones de muestreo con `ReactionGraph.tsx` y la exportación. Se incluyen los extremos de los ejes, el agotamiento de orden cero, las vidas medias y los datos de HI cuando corresponden. El CSV incorpora el punto actual. El trazado en pantalla se reutiliza cuando solo cambia la abscisa y se superponen los marcadores exactos. Las curvas de catálisis y equilibrio concentran muestras al principio.
- `ReactionBench.tsx` transforma el gesto al sistema local del SVG con la matriz inversa y retiene el eje hasta soltar o cancelar. Las 50 partículas de la cámara se actualizan por grupos discretos. Los controles del teclado usan el mismo redondeo que el tacto. El reloj de `Experiments.tsx` funciona solo en las prácticas con una escala temporal justificada.
- `ReactionLearning.tsx` aplica condiciones predefinidas y desarrolla cada cálculo. Invertir una reacción conserva la variante y las tres cantidades. Pasar entre catálisis y equilibrio conserva la temperatura. Los controles de Le Châtelier se comparan siempre con una referencia común. Las rutas aceptan variantes como `#laboratorio/endotermicas/amoniaco` y `#laboratorio/velocidad/ciclobutano`.

### Instrumentos térmicos · 0.6

- `chemistry/lab/thermal.ts` contiene constantes, fronteras y tres funciones puras. `conditions.ts` define variantes, escalas y pasos. La lectura del cuaderno sigue siendo una práctica y tres cantidades con su variante. El perfil permanece en v3.
- `#laboratorio/estados/condensacion`, `#laboratorio/calentamiento` y `#laboratorio/calorimetria/hierro` son ejemplos de acceso directo. Las prácticas también se abren desde la guía y el buscador. Al pasar entre rutas de prácticas se monta el diálogo al principio.
- `ThermalBench.tsx` utiliza SVG y coordenadas locales. La posición del control vertical, el giro de la rueda, el nivel del baño, la sonda y la cantidad de cada fase se derivan del estado de la práctica. `Explanation.tsx` reconstruye el balance y las unidades.
- `Experiments.tsx` activa un temporizador de 80 ms solo durante la reproducción. Calcula el avance desde la posición inicial y un reloj monótono. La velocidad afecta al tiempo reproducido, sin alterar el modelo físico. El intervalo se cancela al pausar o salir y el documento oculto detiene la reproducción.
- `Curve.tsx` conserva los límites exactos de los cinco tramos y representa el calor cedido con signo negativo. En las dos prácticas con reloj, el tiempo y la cantidad de energía o el avance son proporcionales. Cambiar el eje horizontal solo transforma las etiquetas. El cuaderno conserva la abscisa original y el CSV indica su magnitud y unidad.
