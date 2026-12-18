# Arquitectura · 0.2

La entrada de Vite carga React y la hoja de estilos. La tabla se renderiza con HTML y CSS Grid. El esquema del elemento es SVG. La interfaz de navegación usa fragmentos de URL, por ejemplo `#ficha/26` y `#atlas/8`. La recarga solicita el mismo documento al servidor, incluso si el despliegue está en un subdirectorio.

## Flujo de datos

1. `scripts/elements.py` transforma fuentes descargadas y verifica la alineación de símbolos y números atómicos. El proyecto incluye el JSON resultante.
2. `src/chemistry` define búsquedas, configuraciones, iones, magnitudes, transiciones, análisis de fórmulas y balanceo. No depende del DOM ni de componentes.
3. `src/features` transforma resultados en controles y vistas. La navegación abre diálogos nativos. Los paneles pesados se importan mediante React.lazy.
4. `src/storage/profile.ts` aloja la versión 1 del perfil en IndexedDB con idb-keyval. Carga antes de guardar, valida al importar y al leer, y ofrece uso temporal si se bloquea el almacenamiento. Una nueva versión deberá migrar la versión 1 antes de llamar a validate.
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

## Extensión

Al sumar un módulo, mantener el cálculo puro y probado fuera de React, definir procedencia y límites antes de mostrar resultados y registrar la ruta solo al disponer de una función utilizable. Mantener las descargas grandes fuera del precache cuando se añadan bibliotecas de imágenes y modelos.
