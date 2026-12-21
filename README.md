# ELEMENT X

**Explora la materia. Comprende el universo.**

Aplicación de química en español para estudiar los 118 elementos. La versión 0.9 funciona con recursos locales. Incluye tabla, fichas científicas, construcción de configuraciones, comparador, atlas de Bohr y núcleo, orbitales de hidrógeno, galerías, constructor molecular 3D, Lewis, redes iónicas, 30 prácticas de laboratorio y 40 calculadoras científicas. Consulta el [catálogo de herramientas y ejemplos](docs/CATALOG.md). La plataforma completa continúa en desarrollo.

![Tabla periódica en modo oscuro](docs/images/tabla.png)

## Primer recorrido

1. Busca «hierro», Fe o 26 y abre la ficha. Revisa la ocupación del subnivel 3d en Estructura.
2. En Practica, coloca cinco flechas paralelas en 3d y luego una con espín opuesto. Comprueba el diagrama. Vuelve a Estructura y abre 3d. En Orbitales, usa Comparar para fijar la figura de la izquierda y explorar 4d a la derecha.
3. Abre Atlas 3D. Alterna entre hierro neutro, Fe²⁺ y Fe³⁺ y compara las capas. El visor explica si el navegador solo admite el esquema 2D.
4. Vuelve a la tabla. En Familias selecciona Primera ionización. Compara N con O y comprueba la excepción a la tendencia del período.
5. En Cálculos escribe `CuSO4·5H2O` o balancea `Fe + O2 → Fe2O3`. Los cálculos funcionan sin cuenta ni servicios externos.

![Comparación de orbitales de hidrógeno y sus probabilidades radiales](docs/images/orbitales.png)

## Del cobre a la cafeína

Abre la ficha de cobre y revisa la conductividad a 293 K en Propiedades. En Galería pasa de la muestra nativa a los cristales, gira la celda cúbica y comprueba cuántos átomos aporta cada posición.

En **Moléculas** gira la cafeína, elige un átomo y alterna Geometría local y Lewis. Biblioteca contiene 89 modelos. El filtro VSEPR reúne diez ejemplos. Prueba **Nuevo → C → C → O → Completar H** para construir etanol. Usa Guardar para crear una copia personal. Archivo permite descargar SDF o volver a importar un JSON de modelo.

![Constructor con cafeína y controles táctiles en pantalla horizontal](docs/images/moleculas.png)

## Calculadoras científicas

En `#calculos` busca una operación o usa el selector por temas en vertical. El buscador de la tabla también enlaza las 40 rutas. **Ejemplo resuelto** restaura los datos de ejemplo de la operación elegida. **Calcular** conserva los datos en el historial local. Usa punto o coma decimal y notación como `2e-4`.

1. Abre `#calculos/empirica`. Calcula la proporción de una muestra de C, H y O con 40,00 %, 6,71 % y 53,29 %. Obtendrás CH₂O. Con 180,16 g/mol, `#calculos/molecular` da C₆H₁₂O₆.
2. En `#calculos/exceso`, usa `N2 + H2 → NH3` y las cantidades en mol `1 1,5`. Quedan 0,5 mol de N₂. Cambia a `1 3` para comprobar la proporción exacta.
3. Anota una lectura de `#laboratorio/pilas` y pulsa **Calcular lectura** desde el cuaderno. Compara E con el voltímetro. Prueba cambiar de V a mV y recuperar los datos después de recargar.
4. En `#calculos/unidades` compara la conversión de una temperatura de 32 °F y de un intervalo de 32 °F. Solo el primer cálculo desplaza el origen de la escala.

[Reactivo en exceso en vertical](docs/images/exceso.png) · [Nernst en horizontal](docs/images/nernst.png)

## Laboratorio virtual

- **Lewis y resonancia** · Escribe `NO3-` o `SO₄²⁻` en `#lewis`. Sigue los nueve pasos. En el séptimo alterna entre las formas y el híbrido y toca cada átomo para ver su carga formal media. Prueba `C2H6O` para elegir entre etanol y éter dimetílico.
- **Redes iónicas** · Introduce `NaCl` en Lewis o abre `#redes`. Arrastra para girar, amplía con dos dedos y compara los entornos de los iones. Prueba CaF₂ para ver dos coordinaciones distintas. NaCl y KCl enlazan con su práctica de disolución.
- **Prácticas** · En `#laboratorio`, arrastra la bureta o usa los controles. Toca **Equivalencia** y comprueba cómo cambia el pH al añadir 0,01 mL. Compara la curva con el indicador. El laboratorio reúne 30 prácticas en ocho grupos, entre ellas titulación, disolución y saturación, dilución y gases ideales.
- **Saturación** · En `#laboratorio/saturacion` calienta KCl a 60 °C y enfría a 0 °C. Observa la masa que cristaliza y la intersección con el límite de solubilidad.
- **Concentración** · En `#laboratorio/concentracion`, arrastra el nivel del segundo vaso. Anota el resultado y compruébalo en Molaridad.
- **Ácidos y bases** · En `#laboratorio/ph`, diluye una muestra cercana al punto neutro. En `#laboratorio/neutralizacion`, compara Antes, Sin exceso y Después. En `#laboratorio/indicadores`, guarda la muestra como referencia y prueba una unidad de pH por encima o por debajo del pK.
- **Precipitación** · Busca «probeta» o abre `#laboratorio/precipitacion`. Pulsa **Umbral** y sube de 2,50 a 2,51 mL. Observa el cambio en el tubo y en la gráfica de masa de sólido. Cambia de NaCl a NaBr para comparar los dos haluros de plata.
- **Conservación de la masa** · En `#laboratorio/masa`, cambia de **Cerrado** a **Abierto** sin tocar el avance. Suma a la lectura de la balanza la masa del CO₂ liberado. Abre **Qué ocurre a escala molecular** para localizar cada componente.
- **Conductividad** · En `#laboratorio/conductividad`, mueve el termómetro y separa los electrodos. A igual temperatura y con la misma muestra, observa qué lectura depende de la geometría. Compara el agua con los tres patrones de KCl.
- **Cambios de estado** · En `#laboratorio/estados`, prueba la fusión a 0 °C. Pulsa **Iniciar** para ver cómo cambia la cantidad de hielo. Compara la lectura con la de solidificación al mismo porcentaje. La temperatura se mantiene y el signo del calor se invierte.
- **Curva de calentamiento** · Abre `#laboratorio/calentamiento`. Pulsa **Al inicio** al terminar el recorrido o elige uno de los cinco tramos. Selecciona **Tiempo** debajo de la gráfica y cambia la potencia con la rueda. A igual energía, duplicar la potencia reduce el tiempo a la mitad.
- **Calorimetría** · En `#laboratorio/calorimetria`, elige agua como muestra. Con 100 g a 80 °C y un baño de 100 g a 20 °C, la temperatura final es de 50 °C. Cambia a cobre para observar cómo influye la capacidad térmica.
- **Reacciones exotérmicas y endotérmicas** · En `#laboratorio/exotermicas`, observa cómo se calienta el agua. Pulsa **Invertir reacción** para estudiar el sentido endotérmico. A igual avance, cambia la masa del baño y compara el calor intercambiado con el cambio de temperatura. Abre **Qué ocurre a escala molecular** para ver el cálculo con entalpías de formación.
- **Velocidad** · En `#laboratorio/velocidad`, pulsa **Tres órdenes** y mueve el tiempo. Compara las vidas medias. Vuelve a **Concentración** y acorta el intervalo de la secante a 5 s. Prueba `#laboratorio/velocidad/ciclobutano` y pulsa **A 175 s**.
- **Energía de activación** · En `#laboratorio/activacion`, elige un par de datos de disociación de HI. Toca los puntos publicados y compara la estimación de Arrhenius con los valores de referencia.
- **Catalizadores y equilibrio** · En `#laboratorio/catalizadores`, baja la barrera y alterna la ruta activa. Compara el tiempo al 95 % del cambio. Pulsa **Ver equilibrio**, elige **Equilibrio a 300 K** y compara las velocidades directa e inversa.
- **Principio de Le Châtelier** · Abre `#laboratorio/lechatelier`, vuelve a **Referencia** y arrastra el pistón. Compara la respuesta al comprimir con la del botón **Calentar**. En el desglose molecular encontrarás las cantidades antes y después del cambio.
- **Redox** · En `#laboratorio/redox/CuAg` compara el cambio de los números de oxidación. Elige **Proporción exacta** y **Completar** para comprobar por qué cada átomo de cobre puede reducir dos iones de plata. **Ver pila** conserva los metales elegidos.
- **Pilas** · En `#laboratorio/pilas` compara el voltaje estándar con los dos ejemplos de dilución. Cambia el consumo del ion del cátodo y abre el desglose de Nernst. La curva **Iones** permite ver cómo cambia cada concentración.
- **Difusión** · En `#laboratorio/difusion`, arrastra la sonda sobre el perfil, inicia el reloj y compara el momento de máxima concentración para glucosa, oxígeno y hemoglobina en agua.
- **Presión osmótica** · En `#laboratorio/osmosis`, alterna entre sacarosa, NaCl y CaCl₂. Toca **Compensar** y después **Superar π** para comparar el sentido del flujo de agua a través de la membrana.
- **Leyes de los gases** · Abre `#laboratorio/boyle`, `#laboratorio/charles`, `#laboratorio/gaylussac` o `#laboratorio/avogadro`. Prueba **Mitad** y **Doble** en cada montaje. La gráfica **Proporciones** y la tabla de estados permiten comprobar la magnitud que permanece constante.
- **Curvas** · En las veinte prácticas añadidas desde la 0.7, **Curva CSV** descarga las series de la gráfica visible con las condiciones y el punto actual. En Arrhenius también se incluye una columna con los cinco valores publicados.
- **Cuaderno** · Pulsa **Anotar** para guardar hasta 50 lecturas locales. Al pie de la práctica, recupera las condiciones de una lectura, exporta CSV o vacía el cuaderno con confirmación. La copia JSON del perfil incluye el cuaderno. Las copias de la 0.4 a la 0.8 conservan las lecturas. Anotar pausa el reloj. Las de la 0.3 y anteriores inician un cuaderno vacío.

![Pila de zinc y cobre con voltímetro y puente salino](docs/images/pilas.png)

[Saturación](docs/images/saturacion.png) · [Indicadores](docs/images/indicadores.png) · [Balance redox](docs/images/redox.png) · [Difusión](docs/images/difusion.png) · [Ósmosis](docs/images/osmosis.png) · [Ley de Charles](docs/images/charles.png) · [Tres órdenes](docs/images/ordenes.png)

[Baño calorimétrico](docs/images/exotermicas.png) · [Cámara de reacción](docs/images/velocidad.png) · [Catálisis](docs/images/catalizadores.png) · [Pistón de gas](docs/images/lechatelier.png) · [Fusión del hielo](docs/images/estados.png)

[Curva de calentamiento](docs/images/calentamiento.png) · [Calorímetro](docs/images/calorimetria.png) · [Precipitación](docs/images/precipitacion.png)

[Matraz y balanza](docs/images/balanza.png) · [Conductímetro](docs/images/conductividad.png) · [Lewis y resonancia](docs/images/lewis.png)

[Red de NaCl](docs/images/redes.png) · [Titulación](docs/images/laboratorio.png) · [Modelos y fuentes](docs/SCIENTIFIC_SOURCES.md)

## Ejecución y pruebas

Usa Node.js 24 y npm. El código utiliza React, TypeScript estricto, Vite, Three.js, SVG, CSS e IndexedDB.

```sh
npm ci
npm run dev
```

Para reproducir la compilación, comprobar tipos, ejecutar Vitest y probar el artefacto con Playwright:

```sh
npm test
npm run build
npx playwright install --with-deps chromium firefox webkit
npm run e2e
npm run preview
```

La compilación ejecuta `npm run check` y genera el sitio estático en `dist/`. El service worker solo se registra en producción. Prueba con el servidor de vista previa en localhost o mediante HTTPS. Abrir el HTML directamente como archivo no activa el modo offline.

## Instalación y privacidad

El sitio privado del propietario funciona de manera independiente del portal de vista previa. Si se pide identificación, usa la cuenta y el espacio de trabajo que tienen acceso. En Configuración puedes comprobar la versión. Para recoger una actualización pendiente, cierra todas las pestañas de la app y vuelve a abrirla con conexión.

Los datos locales pertenecen al origen web. Si cambias de dominio, lleva el perfil y el cuaderno mediante **Exportar JSON** e **Importar JSON** en Configuración. Importar sustituye los datos actuales tras la confirmación.

En Safari del iPad o iPhone, abre el sitio HTTPS, toca Compartir y selecciona **Añadir a pantalla de inicio**. Activa la opción de abrir como app web si aparece. Inicia la app instalada con conexión y verifica la disponibilidad en Configuración. Después prueba en modo avión. El navegador puede eliminar datos por falta de espacio. Exporta una copia JSON en Configuración antes de borrar los datos del sitio o cambiar de dispositivo.

La biblioteca y el laboratorio se incluyen en el núcleo, disponible sin conexión tras la primera descarga en producción. Las 115 fotos se guardan al verlas si hay espacio. Para descargar el paquete completo de 9,86 MB, abre Galería → Fotos sin conexión. Una actualización puede renovar esta caché. Los modelos personales se exportan uno por uno desde Moléculas → Archivo, por separado de la copia del perfil.

La app guarda tema, favoritos, último elemento, cuaderno e historiales en el navegador. Hay dos historiales, uno de fórmulas y ecuaciones y otro de cálculos científicos, con hasta 30 entradas cada uno. No hay cuentas, telemetría ni sincronización. Las páginas externas de las fuentes requieren conexión.

## Estructura y continuidad

- `src/app`, `src/components` y `src/styles` contienen navegación, controles, gráficos y diseño adaptable.
- `src/chemistry` y `src/data` contienen algoritmos y datos. `scripts/elements.py`, `scripts/science.py` y `scripts/molecules.py` reproducen la importación a partir de las fuentes.
- `src/features` reúne tabla, ficha, comparación, atlas, laboratorio de orbitales, moléculas, laboratorio virtual, cálculos y configuración. `src/storage` gestiona el perfil.
- `src/tests` y `e2e` contienen las pruebas. `public` y `scripts/offline.mjs` preparan la PWA.
- Empieza por la [especificación](docs/SPECIFICATION.md), la [hoja de ruta](docs/ROADMAP.md), el [avance y trazabilidad](docs/PROGRESS.md) y el [siguiente paso](docs/NEXT_STEPS.md).
- Consulta la [arquitectura](docs/ARCHITECTURE.md), las [decisiones](docs/DECISIONS.md), los [resultados](docs/TEST_RESULTS.md), el [rendimiento](docs/PERFORMANCE.md) y la [publicación en Pages o Cloudflare](docs/DEPLOYMENT.md).

## Fuentes, licencias y alcance

Datos y referencias de CIAAW 2024, PubChem, Mendeleev 1.4.0, Royal Society of Chemistry, OpenStax y NIST. El [registro científico](docs/SCIENTIFIC_SOURCES.md) explica magnitudes, convenciones, transformaciones y límites. Revisa las [licencias de dependencias](public/THIRD_PARTY.txt) y de [Mendeleev](public/mendeleev-LICENSE.txt). El titular aún no ha elegido una licencia para el código propio. El icono y los esquemas SVG son originales. Las fotografías de [Images of Chemical Elements, Jumk.de](https://images-of-elements.com/) se incluyen bajo [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Consulta los [créditos por archivo](public/gallery-credits.txt).

Los datos de referencia no equivalen a una revisión experimental individual. Hay 13 mapas, siete pestañas por ficha y 27 especies iónicas seleccionables además de los átomos neutros. El atlas es esquemático. El laboratorio de orbitales representa un electrón en hidrógeno. El constructor admite 13 elementos y 80 átomos por estructura. La geometría propuesta es educativa. El generador cubre 107 estructuras de conectividad conocida. Once muestran formas equivalentes. Hay seis redes y 30 prácticas idealizadas. Quedan por desarrollar la academia, los juegos y el tutor, entre otros módulos. Consulta las [limitaciones conocidas](docs/KNOWN_ISSUES.md).
