# Resultados de verificación · 0.1

**71 pruebas unitarias y 30 ejecuciones de navegador superadas**, sin omisiones en la ronda final. Reproducción en [TESTING](TESTING.md).

## Entorno

Linux Debian 13 en la nube, Node 24.22.3 y npm 11.19.1. Playwright 1.66.1 con Chromium 161.0.8219.4, WebKit 27.2 y Firefox 162.0.1 en modo headless. Las bibliotecas Linux faltantes de WebKit se extrajeron en el área de pruebas del entorno. Las resoluciones y el tacto son emulados, sin hardware Apple ni Safari real.

| Control | Evidencia |
| --- | --- |
| Compilación | TypeScript estricto y Vite completados. Artefacto estático con manifest, iconos y caché de versión. |
| Motor y almacenamiento | Vitest, cuatro archivos. Identidades y posiciones, configuraciones y excepciones, carga, iones, isótopos, números cuánticos, nulos, escalas, conversiones, fórmulas, masas, balance, validación del perfil. |
| Navegadores | Diez casos en cada uno de los tres motores. Búsqueda, teclado y toque, fichas, temas, favoritos, filtros, representaciones, comparación y CSV, cálculo e historial, copias, visor, balanceador y almacenamiento bloqueado. |
| Sin red | En cada motor, recarga en /element-x/ sin red, apertura de la ficha de Cu y cálculo de H₂O sin haber cargado esos módulos antes de desconectar. |
| Actualización | En servidor estático local bajo /element-X/ se cambió el identificador del service worker en una copia de prueba. Se comprobó instalación en espera, activación tras cerrar la página, eliminación de la caché anterior y conservación del favorito O en Chromium. |
| Gráficos | Chromium con SwiftShader. Se probó rotación comparando capturas, sustitución de isótopo, carga, perfiles, núcleo y diez cambios de elemento con un lienzo activo. La prueba en otros motores valida la alternativa 2D cuando WebGL no está disponible, como ocurrió en Firefox. |
| Medidas | Ver [PERFORMANCE](PERFORMANCE.md). No se ha certificado fluidez en iPad. |

Se comprobó selección táctil, apertura de la ficha y ausencia de desbordamiento horizontal exterior en 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 820 × 1180, 1180 × 820, 1024 × 1366, 1366 × 768, 1440 × 900 y 1920 × 1080.

## Incidencias corregidas

- Se centraron los indicadores de series y se activó la vista compacta inicial en teléfonos.
- La caché de Vite devolvía HTML para algunos módulos al perder la red. Se ajustó la coincidencia de variantes de Origin en recursos estáticos del propio alcance y se limitó el documento de recuperación a navegaciones.
- La prueba inicial en Firefox buscaba el botón de pausa antes de que terminase la comprobación de WebGL. Ahora se espera al visor interactivo o a su alternativa explícita.
- Se validó que una denegación del acceso a IndexedDB deja disponibles la tabla y la ficha y muestra un aviso de uso temporal.

## Capturas revisadas

[Tabla](images/tabla.png) · [Mapa](images/mapa.png) · [Comparador](images/comparador.png) · [Atlas](images/atlas.png) · [Masa molar](images/masa.png)
