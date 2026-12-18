# Arquitectura de la primera entrega

La entrada de Vite carga React y la hoja de estilos. La tabla se renderiza con HTML y CSS Grid. El esquema del elemento es SVG. La interfaz de navegación usa fragmentos de URL, por ejemplo `#ficha/26` y `#atlas/8`. La recarga solicita el mismo documento al servidor, incluso si el despliegue está en un subdirectorio.

## Flujo de datos

1. `scripts/elements.py` transforma fuentes descargadas y verifica la alineación de símbolos y números atómicos. El proyecto incluye el JSON resultante.
2. `src/chemistry` define búsquedas, configuraciones, iones, magnitudes, transiciones, análisis de fórmulas y balanceo. No depende del DOM ni de componentes.
3. `src/features` transforma resultados en controles y vistas. La navegación abre diálogos nativos. Los paneles pesados se importan mediante React.lazy.
4. `src/storage/profile.ts` aloja la versión 1 del perfil en IndexedDB con idb-keyval. Carga antes de guardar, valida al importar y al leer, y ofrece uso temporal si se bloquea el almacenamiento. Una nueva versión deberá migrar la versión 1 antes de llamar a validate.
5. `scripts/offline.mjs` genera la lista de recursos y el identificador de la caché según el contenido de la compilación. Se limita al alcance de registro y no toca IndexedDB. Una versión nueva espera a que se cierren las pestañas de la versión anterior.

## Atlas

Atlas.tsx gestiona la especie, el isótopo y los controles. scene.ts importa Three.js al abrir el visor. Una misma geometría sirve para los nucleones y electrones instanciados. Los controles orbitales delimitan las distancias de cámara. Se detiene el bucle en segundo plano, al pausar o al aislar el núcleo. Al desmontar se liberan observadores, controles y recursos gráficos. Si WebGL falla se muestra un esquema 2D identificado y se permite un reintento.

La calidad manual selecciona segmentos geométricos y un máximo de píxeles por píxel CSS. Automática comienza en Equilibrada o Ahorro para A > 140. En ventanas de al menos 1,6 segundos, baja un nivel por debajo de 30 FPS y puede recuperar Equilibrada al superar 54 FPS en núcleos ligeros. Los textos permanecen en el DOM. Queda medir y ajustar los perfiles en Apple.

## Extensión

Al sumar un módulo, mantener el cálculo puro y probado fuera de React, definir procedencia y límites antes de mostrar resultados y registrar la ruta solo al disponer de una función utilizable. Mantener las descargas grandes fuera del precache cuando se añadan bibliotecas de imágenes y modelos. Añadir workers cuando exista trabajo pesado medible.
