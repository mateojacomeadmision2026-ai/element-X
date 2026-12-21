# Registro científico · datos base y suplementos hasta 0.8

La tabla local de `src/data/elements.json` se regenera con `python3 scripts/elements.py DIRECTORIO`. El importador usa la biblioteca estándar de Python 3.11 o posterior. No se necesitan Python ni conexión para utilizar la app compilada.

## Procedencia

| Campo | Datos y referencia | Tratamiento |
| --- | --- | --- |
| z, symbol, english | [Mendeleev 1.4.0](https://pypi.org/project/mendeleev/1.4.0/) y [PubChem](https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON) | Se comprueban Z y símbolo entre ambas fuentes. Nombre en español revisable en el importador. |
| mass, uncertainty, weight | [CIAAW abreviada 2024](https://ciaaw.org/abridged-atomic-weights.htm) y [estándar 2024](https://ciaaw.org/atomic-weights.htm) | 84 pesos relativos adimensionales, 14 intervalos. Se conserva la representación estándar y la incertidumbre abreviada. Usamos el valor abreviado en g/mol para cálculos educativos. |
| ref, isotopes | Mendeleev, tabla isotopes con referencias Kondev 2021 y masas IUPAC | 326 registros seleccionados. Abundancia representativa en %, número másico A, radiactividad y semivida cuando se proporciona. A de referencia elegido de forma explícita y verificado en la tabla de núclidos para cada uno de los 34 casos sin peso estándar. No pretende identificar siempre el más longevo. |
| config, block, group, period | Mendeleev, tabla elements | Estado fundamental de referencia. Las configuraciones de los elementos más pesados pueden ser predicciones, señaladas desde Lr. La y Ac en grupo 3. Los bloques son convencionales y no se deducen del último término escrito. |
| Iones | Mendeleev, ionizationenergies.ground_shells, y [OpenStax Chemistry 2e §7.1](https://openstax.org/books/chemistry-2e/pages/7-1-ionic-bonding) | 27 configuraciones de 25 elementos. En cationes de transición se usan ocupaciones tabuladas. Las capas cerradas se representan por la configuración isoelectrónica. Los aniones de compuestos son modelos formales que no implican estabilidad en fase gaseosa. |
| year, state, oxidation | PubChem, campos YearDiscovered, StandardState y OxidationStates | Fecha orientativa, no necesariamente de aislamiento o confirmación. Antigüedad sin año numérico. Estados de referencia a 25 °C y 1 atm para 96 elementos. Se omiten At, Fr y Z ≥ 99. Listas de oxidación parciales hasta Lr. |
| ionization | Mendeleev, ionizationenergies, especie neutra | Energía en eV del átomo gaseoso. Datos tabulados, semiempíricos o teóricos según las marcas de origen. Hasta seis decimales. |
| affinity, electronegativity | Mendeleev, electron_affinity y en_pauling, con referencias a CRC | Afinidad en eV como energía liberada. Se restringe a valores positivos de Z < 99. No se asignan ceros a especies sin unión estable. Electronegatividad de Pauling adimensional. |
| radius, covalent | Mendeleev, atomic_radius y covalent_radius_cordero | Radios empíricos de Slater (1964) y covalentes de Cordero et al. (2008), en pm. La recopilación promedia casos de valencia o espín diferentes. |
| melting, boiling | Mendeleev, phasetransitions, CRC | K a 101,325 kPa. Excluye transiciones sólido-sólido, sublimación de As y C, P rojo, At, Fr y Z ≥ 99. Se eligen P blanco, S monoclínico, Sn blanco y Se gris. El He líquido a esta presión carece de punto de fusión. |
| density, thermal, crust | Mendeleev, density, thermal_conductivity, abundance_crust | Densidad en g/cm³ cerca de 295 K para sólidos y líquidos. Gases ideales a 298,15 K y 101,325 kPa. Se excluyen las densidades marcadas como estimaciones de At, Fr y Z ≥ 99. Conductividad en W/(m·K) a 25 °C. Corteza en mg/kg, escala logarítmica solo en la tabla. |

La licencia MIT de Mendeleev figura en `public/mendeleev-LICENSE.txt`. En la importación de Mendeleev se extraen hechos y magnitudes. Las referencias bibliográficas de la recopilación son indirectas. Salvo las comprobaciones descritas, no hay revisión independiente de cada medición ni incertidumbres individuales para todas las propiedades. Un valor tabulado no garantiza que sea experimental.

## Reproducción

Guarda el HTML estándar como `ciaaw.html`, el abreviado como `abr.html` y el JSON de PubChem como `pub.json`. Extrae `mendeleev/elements.db` del paquete wheel de PyPI y colócalo como `elements.db` en el mismo directorio. Compara los hashes SHA-256 antes de importar. Las páginas públicas pueden cambiar. Si cambia un hash, revisa la fuente y el diff de datos antes de actualizar la versión.

| Archivo | SHA-256 de esta importación |
| --- | --- |
| ciaaw.html | b48282594b1fb01eee3cbc9d469ce5e3483b628157ea1b09ede33e3476895cf2 |
| abr.html | f9e9554471749c55a624aec55151922470a7f4104c62811eb194fed9731b907d |
| pub.json | 6abc1932a117fccc4c61bf9cdbcf96a0355beac82cddba82bd436e6ce4aee72a |
| elements.db | 8a6312b57603e22c58ab28005bb8cacfbff721bc859eea8ddc2b784c17ffd717 |

## Modelos y límites

El isótopo inicial es el de mayor abundancia tabulada o la referencia indicada. Neutrones = A − Z. El esquema SVG y la escena 3D usan las mismas ocupaciones. Se emplea una distribución geométrica de nucleones y anillos didácticos. No representan dinámica nuclear ni una densidad orbital.

Las familias son convenciones docentes. Se incluye el grupo 12 entre los metales de transición para colorear el bloque, se clasifica Po como postransición y At como halógeno. La posición de los superpesados no prueba sus propiedades. La estimación de estado a 1 atm compara temperaturas con límites conocidos entre 0 y 6000 K. Si faltan límites necesarios devuelve «Sin datos». Se omiten plasma, otros equilibrios, mezclas y presión variable.

El analizador acepta símbolos, paréntesis, corchetes, subíndices decimales enteros o Unicode, hidratos con punto, coeficientes y cargas finales como `NH4+` o `Fe^3+`. `Fe3+` indica tres Fe con carga total +1. El punto es separador de aductos. No interpreta notación isotópica ni fracciones. Se ignora la pequeña masa de los electrones ganados o perdidos.

El balanceador forma una fila por elemento y otra por carga, con productos de signo opuesto. Usa eliminación entera con BigInt, reduce por máximo común divisor y verifica cada fila. Requiere un espacio nulo unidimensional que admita coeficientes positivos. Rechaza entradas ambiguas. Admite hasta 16 especies y 256 caracteres. No evalúa si la reacción es espontánea, segura o realizable.

## Suplemento de fichas · 0.2

Ejecutar `python3 scripts/science.py DIRECTORIO` después de generar elements.json, con el mismo elements.db de Mendeleev 1.4.0 y su hash indicado arriba. El resultado de la importación local es `src/data/science.json`. Las propiedades anteriores no cambian. Las ampliaciones usan los siguientes criterios.

| Campo | Selección y tratamiento |
| --- | --- |
| Calor específico | 85 registros de elements.specific_heat_capacity, referencia indirecta CRC, 25 °C y 1 bar, J/(g·K). Se conserva la ausencia de datos. |
| Ionizaciones sucesivas | 426 registros de ionizationenergies con cargas de partida de 0 a 3 y energía presente. En eV, con su incertidumbre cuando figura. La carga a la izquierda indica la especie de partida. Las banderas is_theoretical e is_semi_empirical identifican estimaciones. «Tabulada» solo indica ausencia de ambas marcas. El mapa inicial redondea a seis decimales. |
| Isótopos | Para las 326 parejas Z y A se recuperan masa isotópica en u, incertidumbres de masa y abundancia. La masa del átomo de carbono-12 es exactamente 12 u por definición. Las masas pueden incluir extrapolaciones. La precisión transcrita del registro no es una verificación independiente. |
| Vías de desintegración | 72 núclidos con al menos una vía seleccionada en isotopedecaymodes. Solo se conservan vías con relación = o ~ en especies marcadas radiactivas. Se excluyen canales marcados permitidos pero no observados y límites. El código B+ se expresa como familia de captura electrónica o β⁺. No se infieren ramas individuales ni porcentajes a partir de las mantisas. |
| Origen, símbolo y usos | Notas editoriales en español para 118 símbolos en `src/data/context.ts`. Se consultaron las 118 fichas de [RSC](https://periodic-table.rsc.org/), enlazadas individualmente, en especial Origin of the name y Uses. Referencias complementarias en PubChem y las columnas name_origin y uses de Mendeleev. En algunos casos se describe el símbolo o la raíz del nombre inglés. Son ejemplos de uso del elemento, de un isótopo o de un compuesto y apuntes de investigación. No incluyen imágenes ni descripciones reproducidas de terceros. Las atribuciones históricas y etimologías requieren revisión editorial adicional. |

Las fichas de los bloques s y p cuentan los electrones de la capa más externa del átomo neutro para el símbolo de Lewis. El helio muestra dos. La distribución en lados es convencional. Los bloques d y f se omiten porque pueden intervenir subniveles internos. La práctica usa las ocupaciones de referencia, incluidas excepciones al orden de llenado simple. Dentro de cada subnivel exige el número correcto de electrones, parejas de espín opuesto y el máximo de electrones desapareados con proyecciones paralelas. No se evalúa el orden de pulsación ni se resuelven términos espectroscópicos. Referencia pedagógica en [OpenStax Chemistry 2e §6.4](https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations).

## Laboratorio de hidrógeno

Fuentes matemáticas en NIST DLMF, [§18.39, funciones de onda en mecánica cuántica](https://dlmf.nist.gov/18.39) y [§14.30, armónicos esféricos](https://dlmf.nist.gov/14.30). Para la escala de energía se usa la mitad del [hartree en eV](https://physics.nist.gov/cgi-bin/cuu/Value?hrev) redondeada a 13,605693 eV.

Se toma Z = 1, núcleo fijo, sin estructura fina, campos externos ni correlación de varios electrones. El número principal va de 1 a 7 y se conserva ℓ entre 0 y min(3,n−1). Son 22 partes radiales y 78 elecciones espaciales al incluir las orientaciones. Con r en radios de Bohr, t = 2r/n y k = n−ℓ−1, el cálculo en `chemistry/quantum/hydrogen.ts` evalúa

```text
R(r) = √[(2/n)³ k! / (2n (n+ℓ)!)] exp(−t/2) t^ℓ Lₖ^(2ℓ+1)(t)
ψ = R(r) Y(real)                 Eₙ ≈ −13,605693 / n² eV
P(r) dr = r² |R(r)|² dr         ∫ P(r) dr = 1
```

La base real se expresa mediante los siguientes factores angulares, con x, y, z sobre la esfera unidad. Cada fila se divide por √(4π). Se fija una convención global de signo por función. La dirección del eje z queda fija en la base del modelo aunque gire la cámara.

| Subnivel | Factores en orden del selector |
| --- | --- |
| s | 1 |
| p | √3 x, √3 y, √3 z |
| d | √15 xy, √15 xz, √15 yz, (√15/2)(x²−y²), (√5/2)(3z²−1) |
| f | √105 xyz, (√7/2)z(5z²−3), √(21/8)x(5z²−1), √(21/8)y(5z²−1), (√105/2)z(x²−y²), √(35/8)x(x²−3y²), √(35/8)y(3x²−y²) |

El campo order identifica la componente coseno o seno de las combinaciones de m y −m. Solo las componentes axiales de m = 0 tienen m definido en esta base real. El espín puede tomar ±½ sin modificar la parte espacial aquí. El color representa el signo de ψ. La densidad |ψ|² es no negativa.

El muestreo usa 4096 intervalos radiales hasta (3n²+12n) a₀, inversión de la distribución acumulada y rechazo angular con cota 2ℓ+1 para el factor al cuadrado. La semilla fija permite repetir la nube de 24 000 posiciones. Se estima el umbral con el percentil 20 de la densidad en esas posiciones, de modo que el conjunto de mayor densidad acumule cerca del 80 % de probabilidad. Es una estimación Monte Carlo. Una superficie de nivel por sí sola no tiene ese volumen de probabilidad.

Se triangulan las dos fases por separado mediante seis tetraedros por celda en una rejilla de 56 divisiones por eje. El semilado es el cuantil radial 0,997. Se concentran muestras en el centro para n alto. Las zonas pequeñas pueden quedar mal resueltas. La gráfica localiza nodos por bisección sobre la función radial y termina en el cuantil 0,999. El radio más probable es una estimación de malla. La normalización visual de cada figura sirve para comparar formas. Para comparar distancias hay que usar la gráfica con ejes compartidos.

Durante el arrastre los puntos de la superficie son una selección de vértices que permite ver su forma. Su separación depende de la triangulación. Solo los puntos de la nube se muestrean según |ψ|². Al soltar se restaura la malla completa.

## Materiales y galerías · 0.3

En `src/data/materials.json` hay una entrada por símbolo. La selección conserva nulos y no extrapola valores entre fases. Las fuentes de magnitudes individuales están enlazadas en la ficha. Los datos son selecciones de hechos, con descripciones propias.

| Magnitud | Cobertura y procedencia | Método y límites |
| --- | --- | --- |
| Conductividad eléctrica | 28 sólidos. [Tabla de resistividades, revisión 1292265395](https://en.wikipedia.org/w/index.php?oldid=1292265395), filas CRC a 293 K. La recopilación atribuye los datos a CRC Handbook, 84.ª edición. | Fuente secundaria. Se convirtió 10⁻⁸ Ω·m a nΩ·m multiplicando por 10. σ en MS/m es 1000 dividido por ρ en nΩ·m, con hasta tres cifras significativas. Cu da 59,6 MS/m. No mezclar con W/(m·K). |
| Dureza | 56 sólidos. [Tabla de durezas, revisión 1293085229](https://en.wikipedia.org/w/index.php?oldid=1293085229), columna Mohs. | Escala ordinal de rayado. Grafito 0,5 y diamante 10, con grafito en el mapa. Sin valor de Hg sólido. Temperatura y tratamiento generalmente sin informar. |
| Cristalografía | 63 registros de [WebElements](https://www.webelements.com/copper/crystal_structure.html). Cada enlace se reconstruye con el campo slug. | Grupo espacial, tipo y longitudes en pm. Se anotó el alótropo cuando se pudo distinguir. Se excluyeron entradas dudosas. La fuente no precisa una temperatura individual. Las 29 proyecciones cúbicas son dibujos de la celda convencional. Grupo 229 con vértices y centro del cuerpo, 225 con vértices y centros de caras, 227 con una segunda base trasladada en (¼, ¼, ¼). Los radios gráficos son ilustrativos. |
| Magnetismo | 83 descriptores de [PeriodicTable.com](https://periodictable.com/Properties/A/MagneticType.html). | Clasificación orientativa de la muestra, sensible a fase y temperatura. Se omite Gd por su transición cerca de la temperatura ambiente. No equivale al momento de un átomo aislado. |
| Aspecto | 90 descripciones de color o aspecto en `appearance.ts`, con base en la sección Appearance de [RSC](https://periodic-table.rsc.org/). | Se mantiene en blanco la caracterización sin datos seleccionados. Los colores de descarga se identifican en la galería por separado. |

Las 115 fotografías de 82 colecciones proceden de [Images of Chemical Elements, Jumk.de](https://images-of-elements.com/). Se usaron archivos de la propia fuente a 400 px, sin modificación. Las páginas indican [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) salvo excepciones y solicitan la atribución mediante enlace a la página del elemento. El pie incluye ambos enlaces. [Créditos, URL original y SHA-256 por archivo](../public/gallery-credits.txt). Se revisaron las páginas de atribución y el contenido de la selección. Se distinguieron muestras, descargas, aplicaciones y materiales relacionados. Por ejemplo, la fluorita es un compuesto de flúor y el vidrio de uranio es una aplicación. No se presenta ninguno como fotografía del elemento puro.

## Biblioteca y editor molecular · 0.3

- [PubChem PUG REST](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest) proporciona fórmula, InChIKey y registros por CID. Cada modelo de referencia enlaza su ficha. [PubChem3D](https://pubchem.ncbi.nlm.nih.gov/docs/pubchem3d) aporta 81 conformaciones calculadas. El conjunto contiene formas concretas, entre ellas α y β de D-glucopiranosa y β-D-fructofuranosa. La carga, protonación y forma tautomérica de cada entrada son las del registro seleccionado. No se estima el equilibrio en solución.
- Con Python 3.11+, curl, NumPy y RDKit 2025.09.6, ejecutar `python3 scripts/molecules.py DIRECTORIO_DE_CACHE`. El script comprueba el CID de cada SDF, una sola componente conexa, fórmula, distancias enlazadas, hidrógenos explícitos, órdenes de enlace e identidad InChIKey, incluida la estereoquímica que codifica. Genera diagramas 2D y una representación de Kekulé. El JSON incluido evita consultas de red durante el uso. RDKit se usa para preparar y comprobar los datos.
- Las otras ocho geometrías son modelos didácticos de H₂, H₂O, BF₃, PF₅, SF₆, XeF₄, SF₄ y ClF₃. Los parámetros aproximados en Å y las direcciones están en `ideal`. En H₂O el ángulo de partida es 104,5°. Los ejemplos hipervalentes simplifican diferencias entre enlaces axiales y ecuatoriales. Para ClF₃ se omite la validación orgánica de valencia de cloro de RDKit y se comprueban fórmula, grafo e identidad con los mismos criterios.
- [OpenStax Chemistry 2e, 7.3–7.6](https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity) como referencia didáctica para Lewis, cargas y VSEPR. Se cuentan dominios enlazantes por vecino. Electrones no enlazantes = electrones de valencia del átomo neutro − carga formal asignada − suma de órdenes. Se contabilizan pares y electrones impares. La notación AXₙEₘ y la geometría electrónica se calculan para los casos tabulados. Los ángulos se miden por producto escalar en las coordenadas del modelo.
- Reglas y límites exactos en `src/chemistry/molecules/graph.ts`. Hasta seis vecinos, carga formal por sitio entre −1 y +1, dueto de H, octeto de los elementos ligeros, sexteto permitido para B neutro y excepciones hipervalentes acotadas. Se permite editar fragmentos y capas incompletas. El editor no infiere estabilidad, resonancia, estado fundamental ni energía. El O₂ se dibuja con enlace doble en la convención de Lewis. La representación no resuelve su estado triplete.
- El relleno espacial emplea valores aproximados de van der Waals en Å, según las convenciones de [Bondi](https://doi.org/10.1021/j100785a001) y [Mantina et al.](https://doi.org/10.1021/jp8111556). La colocación de átomos utiliza radios covalentes y una búsqueda angular local. Modificar el orden de enlace no ajusta automáticamente posiciones. La masa usa los pesos abreviados de la tabla sin corrección por electrones transferidos.

## Lewis y resonancia · 0.4

Referencias didácticas de OpenStax, *Chemistry 2e*, [estructuras de Lewis](https://openstax.org/books/chemistry-2e/pages/7-3-lewis-symbols-and-structures), [carga formal y resonancia](https://openstax.org/books/chemistry-2e/pages/7-4-formal-charges-and-resonance) y [estructura molecular](https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity). El catálogo usa los 89 CID de la biblioteca de 0.3 y añade 18 recorridos didácticos sin conformación 3D asociada. Los esquemas adicionales se definen en [lewis.ts](../src/chemistry/lab/lewis.ts).

1. Composición y carga neta q definen la búsqueda. E = Σ nᵢvᵢ − q, con vᵢ electrones de valencia. Las fórmulas condensadas se reducen a recuentos. Hay más de una opción registrada para C₂H₆O, C₆H₁₄, C₆H₁₂O₆ y C₆H₁₃NO₂. Una sola coincidencia tampoco garantiza unicidad química.
2. En 37 plantillas con centro y extremos conocidos se fija la ocupación objetivo de cada capa. La suma de ocupaciones cuenta dos veces cada electrón compartido. La suma de órdenes es por tanto (Σ ocupaciones − E) / 2. Se prueban órdenes de 1 a 3, solo 1 para H, y se descartan ocupaciones imposibles. Se minimiza la suma de valores absolutos de carga formal entre los candidatos válidos. Las restantes 70 estructuras usan órdenes dados por el grafo, incluido el éter dimetílico didáctico.
3. Carga formal de un sitio = valencia − electrones libres − suma de órdenes incidentes. Para explicar la formación de enlaces múltiples, se devuelven los pares adicionales a un extremo en el reparto inicial. Esta secuencia representa una forma de realizar la contabilidad electrónica. No modela una reacción ni el movimiento temporal de electrones.
4. Se contemplan duetos, sextetos, radicales y capas expandidas. Las convenciones alternativas en SO₂, SO₃, SO₄²⁻, SO₃²⁻ y PO₄³⁻ cambian la ocupación del centro. El dibujo hipervalente no presupone hibridación con orbitales d. O₂ ilustra la limitación de Lewis para el estado fundamental triplete. VSEPR se aplica de forma local y cualitativa.

| Formas equivalentes de la convención inicial | Ejemplos |
| ---: | --- |
| 2 | O₃, NO₂⁻, NO₂, SO₂ y las dos representaciones de Kekulé del benceno |
| 3 | NO₃⁻, CO₃²⁻, SO₃ y SO₃²⁻ |
| 4 | PO₄³⁻ |
| 6 | SO₄²⁻ |

El híbrido promedia los órdenes y las cargas formales de los contribuyentes equivalentes mostrados. En nitrato, cada enlace N–O tiene orden medio 4/3 y cada oxígeno tiene carga formal media −2/3. La suma con +1 del N es −1. Es una media de representaciones. Las cargas parciales físicas requieren otro modelo. El catálogo no enumera todas las formas posibles, por ejemplo en moléculas orgánicas conjugadas.

## Redes de sólidos · 0.4

Se usan celdas convencionales ideales y [coordenadas fraccionarias](../src/chemistry/lab/lattice.ts). Referencia de geometría y conteo en [OpenStax 10.6](https://openstax.org/books/chemistry-2e/pages/10-6-lattice-structures-in-crystalline-solids). Aristas de las fichas indicadas, en Å. Se mantienen las cifras publicadas, sin suponer iguales condiciones de temperatura, presión y pureza.

| Compuesto y origen de a | a en Å | Estructura | Z | Coordinación catión / anión |
| --- | ---: | --- | ---: | --- |
| [NaCl · halita](https://webmineral.com/data/Halite.shtml) | 5,6402 | Fm3̅m | 4 | 6 / 6 |
| [KCl · silvita](https://webmineral.com/data/Sylvite.shtml) | 6,2931 | Fm3̅m | 4 | 6 / 6 |
| [MgO · periclasa](https://webmineral.com/data/Periclase.shtml) | 4,203 | Fm3̅m | 4 | 6 / 6 |
| [CsCl · referencia secundaria, 0,4119 nm](https://en.wikipedia.org/w/index.php?oldid=1385771434) | 4,119 | Pm3̅m | 1 | 8 / 8 |
| [CaF₂ · fluorita](https://webmineral.com/data/Fluorite.shtml) | 5,463 | Fm3̅m | 4 | 8 / 4 |
| [ZnS · esfalerita](https://webmineral.com/data/Sphalerite.shtml) | 5,406 | F4̅3m | 4 | 4 / 4 |

Los vértices, aristas, caras e interiores aportan ⅛, ¼, ½ y 1 respectivamente. Se cuentan todos los sitios en el límite para dibujarlos y se ponderan al calcular la fórmula. La primera esfera reúne vecinos de especie opuesta a la distancia mínima entre 27 celdas trasladadas. Distancias teóricas a/2 en halita, √3 a/2 en CsCl y √3 a/4 en fluorita y blenda. La densidad ideal en g/cm³ es ZM / (Nₐ a³ × 10⁻²⁴) con M en g/mol y Nₐ = 6,02214076 × 10²³ mol⁻¹. El modelo de ZnS asigna cargas formales en una estructura con carácter covalente apreciable.

## Prácticas · 0.4

Modelos en [experiments.ts](../src/chemistry/lab/experiments.ts) y dominios de entrada en [conditions.ts](../src/chemistry/lab/conditions.ts). Las cifras corresponden a simulaciones. La precisión de la pantalla no representa incertidumbre experimental.

- [Titulación ácido-base, OpenStax 14.7](https://openstax.org/books/chemistry-2e/pages/14-7-acid-base-titrations). HCl y NaOH fuertes a 25 °C, NaOH 0,100 mol/L, volúmenes aditivos, actividades ideales y producto iónico del agua 10⁻¹⁴. Con Δ = (CₐVₐ − CᵦVᵦ)/(Vₐ+Vᵦ), el balance de carga da h − Kw/h = Δ. Se resuelve la raíz positiva para hidronio, usando Kw dividido por la concentración de hidróxido cuando sobra base para evitar cancelación numérica. El azul de bromotimol usa tres colores ilustrativos, con transición aproximada entre pH 6,0 y 7,6.
- [Molaridad y dilución, OpenStax 3.3](https://openstax.org/books/chemistry-2e/pages/3-3-molarity). Soluto coloreado ideal, sin reacción. C₂ = C₁V₁/(V₁ + V de agua). Con concentración molar y volúmenes en mL, el producto da mmol.
- [Gas ideal, OpenStax 9.2](https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law). P = nRT/V. Se usa R = 8,314462618 kPa·L/(mol·K), equivalente a J/(mol·K). Las partículas del émbolo son esquemáticas, sin dinámica molecular.
- [Solubility table, revisión 1351761616](https://en.wikipedia.org/w/index.php?oldid=1351761616), filas Sodium chloride y Potassium chloride. Fuente secundaria para solubilidad en g por 100 mL de agua a 1 atm. Se extraen las cifras de 0 a 80 °C. Se interpola linealmente entre vecinos disponibles sin extrapolar. Para KCl a 70 °C se obtiene 48,55 entre 45,8 y 51,3. La masa disuelta en equilibrio es el mínimo entre la masa añadida y S × V de agua / 100. La masa remanente se obtiene por diferencia.

| °C | 0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| NaCl | 35,65 | 35,72 | 35,89 | 36,09 | 36,37 | 36,69 | 37,04 | 37,46 | 37,93 |
| KCl | 28 | 31,2 | 34,2 | 37,2 | 40,1 | 42,6 | 45,8 | sin dato | 51,3 |

## Tres montajes de la entrega 0.5

Los modelos se implementan en [models.ts](../src/chemistry/lab/models.ts) y se contrastan en [labModels.test.ts](../src/tests/labModels.test.ts). Los valores representan simulaciones didácticas. Las cifras de pantalla sirven para seguir los cálculos. No expresan la precisión de un aparato real. Se redondea al mostrar, sin añadir ruido aleatorio.

### Precipitación · 09

[Equilibrios de precipitación, OpenStax Chemistry 2e §15.1](https://openstax.org/books/chemistry-2e/pages/15-1-precipitation-and-dissolution) y [productos de solubilidad, apéndice J](https://openstax.org/books/chemistry-2e/pages/j-solubility-products). A 25 °C se toman Kₚₛ de 1,6 × 10⁻¹⁰ para AgCl y 5,0 × 10⁻¹³ para AgBr. Se supone disociación completa de los reactivos, actividades ideales, volúmenes aditivos y ausencia de especies complejas. El cociente con Kₚₛ se calcula usando los valores numéricos de las concentraciones en mol/L.

El tubo parte de 10 mL de AgNO₃. La probeta representa entre 0 y 10 mL vertidos de NaCl o NaBr. Si V es el volumen añadido, las concentraciones diluidas antes de reaccionar son a = 10 C₁/(10 + V) y b = V C₂/(10 + V), en µmol/L. El producto iónico inicial es Q = ab × 10⁻¹². Si Q ≤ Kₚₛ y no había sólido, no hay precipitado neto. El umbral se obtiene de la primera raíz de Q(V) = Kₚₛ. En el intervalo de la probeta Q es creciente hasta su máximo en V = 10 mL.

Para Q > Kₚₛ se resuelve (a − s)(b − s) = k con k = 10¹² Kₚₛ. La raíz física racionalizada es s = 2(ab − k)/(a + b + √((a − b)² + 4k)). Multiplicar s por el volumen total en mL da nmol de sólido. Con M en g/mol, m en µg es n × M / 1000. Se descuentan los mismos nmol de cada ion. Para C₁ = 40 y C₂ = 25 µmol/L, a 2,50 mL las concentraciones son 32 y 5 µmol/L. El AgCl está en el umbral, mientras que el AgBr ya precipita.

### Conservación de la masa · 10

[Ecuaciones y conservación, OpenStax §4.1](https://openstax.org/books/chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations) y [reactivo limitante, §4.4](https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields). La ecuación es NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂. Las masas molares de las cinco especies y de los dos precipitados proceden de los pesos atómicos del proyecto por medio de `composition`. Se comprueba la igualdad de la suma de masas molares de los dos lados para estos coeficientes.

Se fija una fracción másica de ácido de 0,05. El resto de la disolución inicial es agua. El avance en mol es la fracción elegida del menor número de moles de ambos reactivos. Se resta el avance a cada reactivo y se añade a cada producto. Se suma el agua inicial una sola vez. La balanza tarada suma el contenido y el CO₂ retenido. La verificación suma a la lectura el gas que salió. Se omiten evaporación, disolución de CO₂, empuje del aire, cinética y pérdidas de otros componentes. El globo y las burbujas son esquemáticos.

### Conductividad de soluciones · 30

[NIST SP 260-142, tabla 3, página impresa 10](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication260-142.pdf#page=20). Se usan las columnas centrales de valor de conductividad en µS/cm de los patrones molales de KCl en la escala ITS-90. El pie de tabla excluye el disolvente. Se suma una vez la columna de agua, en equilibrio con CO₂ atmosférico según el §2.2. Se ofrece también el agua sola. Las incertidumbres tabuladas no se simulan.

| °C | Agua | 0,01 mol/kg | 0,1 mol/kg | 1 mol/kg |
| ---: | ---: | ---: | ---: | ---: |
| 15 | 0,89 | 1141,45 | 10437,1 | 89900 |
| 18 | 0,95 | 1219,93 | 11140,6 | sin dato |
| 20 | 0,99 | 1273,03 | 11615,9 | 99170 |
| 25 | 1,10 | 1408,23 | 12824,6 | 108620 |
| 30 | 1,20 | 1546,63 | 14059,2 | 118240 |
| 35 | 1,30 | 1687,79 | 15316,0 | 127970 |
| 40 | 1,40 | 1831,27 | 16591,0 | 137810 |
| 45 | 1,51 | 1976,62 | 17880,6 | 147720 |
| 50 | 1,61 | 2123,43 | 19180,9 | 157670 |

Interpolación lineal independiente por columna, sin extrapolar ni interpolar entre molalidades. Para KCl de 1 mol/kg a 18 °C se interpola el soluto entre 15 y 20 °C y se usa el agua tabulada a 18 °C. Para placas paralelas ideales con d en cm y A en cm², K = d/A en cm⁻¹, G = κ/K en µS y R = 10⁶/G en Ω. Se ignoran polarización y efectos de borde. La gráfica y el conductímetro convierten κ a mS/cm para muestras con KCl. El panel de resultados y los ejes del CSV conservan µS/cm. No hay compensación automática a 25 °C.

## Electroquímica, transporte y gases · 0.8

Ver [cálculos](../src/chemistry/lab/physical.ts), [prácticas y gráficas](../src/chemistry/lab/physicalPractices.ts) y [pruebas](../src/tests/physical.test.ts). Cada práctica representa un sistema idealizado. Las cifras que se muestran para comprobar las operaciones pueden tener más decimales que los datos originales.

### Redox y pilas galvánicas

Fuentes de OpenStax Chemistry 2e en [§17.1, oxidación y reducción](https://openstax.org/books/chemistry-2e/pages/17-1-review-of-redox-chemistry), [§17.2, pilas galvánicas](https://openstax.org/books/chemistry-2e/pages/17-2-galvanic-cells), [§17.3, potenciales](https://openstax.org/books/chemistry-2e/pages/17-3-electrode-and-cell-potentials), [§17.4, Nernst](https://openstax.org/books/chemistry-2e/pages/17-4-potential-free-energy-and-equilibrium) y [apéndice L](https://openstax.org/books/chemistry-2e/pages/l-standard-electrode-half-cell-potentials). Se adopta la misma tabla para todos los potenciales de reducción a 25 °C.

| Par metal/ion | E° de reducción, V | Cambio del número de oxidación al reducir |
| --- | ---: | --- |
| Zn²⁺/Zn | −0,7618 | +2 a 0 |
| Fe²⁺/Fe | −0,447 | +2 a 0 |
| Cu²⁺/Cu | +0,337 | +2 a 0 |
| Ag⁺/Ag | +0,7996 | +1 a 0 |

Se modelan Zn/Cu, Fe/Cu, Cu/Ag y Zn/Ag. El donante A pierde dos electrones. Si el aceptor C tiene carga z positiva, hacen falta ν = 2/z iones por cada átomo de A. La reacción ajustada es A + ν Cᶻ⁺ → A²⁺ + ν C. El avance máximo en mmol es el menor entre los mmol de A y los mmol iniciales del ion aceptor divididos por ν. La carga transferida es 2 F ξ con ξ en mol y F = 96 485 C/mol. Los cambios de masa se obtienen de las masas molares de la tabla de la aplicación. No se incluye pasivación, reactividad con el disolvente ni complejación.

Para la pila, cada compartimento mantiene 1 L. Se fija una fracción de consumo f de 0 a 0,99, con electrodos suficientes. Si las concentraciones iniciales son a y c, quedan a + fc/ν de A²⁺ y c(1 − f) de Cᶻ⁺, en las mismas unidades. La concentración en mol/L dividida por 1 mol/L aproxima la actividad. Los metales puros tienen actividad unidad. Q = a(A²⁺) / a(Cᶻ⁺)^ν. Se calcula E° como potencial de reducción catódico menos anódico. El de Zn/Cu resulta 1,0988 V.

Se emplea E = E° − RT ln Q / (2F) y ΔᵣG = −2FE a 298,15 K. Para cada estado se muestra el potencial de circuito abierto. Las flechas representan el sentido durante la descarga. Se omiten potencial de unión, corrientes, resistencia interna, cinética y desviaciones de idealidad. La concentración de los iones puede exceder el régimen diluido y los valores son educativos.

### Difusión

[OpenStax College Physics 2e §12.7, tabla 12.2](https://openstax.org/books/college-physics-2e/pages/12-7-molecular-transport-phenomena-diffusion-osmosis-and-related-processes) da coeficientes representativos en agua a 20 °C y 1 atm.

| Sustancia | D en m²/s | D en µm²/s |
| --- | ---: | ---: |
| Glucosa | 6,7 × 10⁻¹⁰ | 670 |
| Oxígeno | 1,0 × 10⁻⁹ | 1000 |
| Hemoglobina | 6,9 × 10⁻¹¹ | 69 |

Para difusión libre en un eje con D constante, ∂c/∂t = D ∂²c/∂s². Se elige una banda inicial gaussiana, máximo c₀ = 1 mmol/L y desviación σ₀. La solución tiene σ² = σ₀² + 2Dt y c(s,t) = c₀ σ₀ exp[−s²/(2σ²)] / σ. Su integral es c₀ σ₀ √(2π). El desplazamiento cuadrático medio en un eje es 2Dt. Duplicar σ requiere 3σ₀²/(2D). En una sonda alejada, el máximo después del inicio ocurre cuando σ = |s| si |s| > σ₀. Las pruebas verifican el área y la ecuación diferencial por diferencias finitas. Se omiten convección, paredes, reacciones y variación de D. La concentración de partida se eligió para comparar perfiles, sin suponer que corresponda a una muestra preparada.

### Presión osmótica

Según [OpenStax Chemistry 2e §11.4](https://openstax.org/books/chemistry-2e/pages/11-4-colligative-properties), π = i c RT. Se compara agua pura con una disolución. Se convierte de mmol/L a mol/L y se usa R = 8,314462618 L·kPa/(mol·K). Para sacarosa, NaCl y CaCl₂ se adoptan los límites ideales i = 1, 2 y 3. A 300 K y 50 mmol/L de sacarosa, π ≈ 124,72 kPa. La diferencia de presión aplicada se expresa respecto al lado del agua pura.

El signo de π − ΔP distingue entrada o salida de agua en la disolución. Dentro de medio paso del manómetro, 0,005 kPa, se indica equilibrio a esa resolución. Las flechas no cuantifican una velocidad. La presión de compensación se redondea a 0,01 kPa. El soluto se conserva a un lado de la membrana ideal. Las interacciones en disoluciones reales pueden reducir el factor de van ’t Hoff.

### Cuatro leyes de los gases

Se aplica [OpenStax Chemistry 2e §9.2](https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law). Para PV = nRT las unidades son kPa absolutos, L, mol y K. R tiene el mismo valor que en ósmosis. Los estados se comparan por parejas con dos variables fijas. Los puntos de referencia se eligen para poder dividir y multiplicar la abscisa por dos sin salir de la escala.

| Ley | Fijas | Referencia | Invariante |
| --- | --- | --- | --- |
| Boyle | n, T | 4 L | PV = nRT en J |
| Charles | n, P | 300 K | V/T = nR/P en L/K |
| Gay-Lussac | n, V | 300 K | P/T = nR/V en kPa/K |
| Avogadro | P, T | 0,2 mol | V/n = RT/P en L/mol |

El modelo compara estados ideales. Se ignoran condensación e interacciones moleculares. Los controles de los valores fijos definen otra familia de estados cuando se modifican.

## Termoquímica, cinética y equilibrio · 0.7

Implementación en [reactions.ts](../src/chemistry/lab/reactions.ts). Las magnitudes y pasos del panel están en [conditions.ts](../src/chemistry/lab/conditions.ts) y las comprobaciones numéricas en [reactions.test.ts](../src/tests/reactions.test.ts). Las cifras calculadas conservan dígitos para comparar modelos. La precisión experimental depende de cada fuente.

### Entalpía de reacción y baño ideal

Se sigue [OpenStax, Chemistry 2e, §5.3](https://openstax.org/books/chemistry-2e/pages/5-3-enthalpy). A 298,15 K, ΔᵣH° se obtiene sumando las entalpías de formación de los productos, ponderadas por sus coeficientes, y restando la suma análoga de los reactivos. Valores de [tabla G1](https://openstax.org/books/chemistry-2e/pages/g-standard-thermodynamic-properties-for-selected-substances) salvo el par de óxidos de nitrógeno.

| Ecuación en sentido exotérmico | Suma de reactivos en kJ/mol | Suma de productos en kJ/mol | ΔᵣH° en kJ/mol de reacción |
| --- | ---: | ---: | ---: |
| CaO(s) + H₂O(l) → Ca(OH)₂(s) | −634,9 − 285,83 | −985,2 | −64,47 |
| N₂(g) + 3 H₂(g) → 2 NH₃(g) | 0 | 2 × (−45,9) | −91,8 |
| 2 NO₂(g) → N₂O₄(g) | 2 × 33,10 | 9,08 | −57,12 |

La reacción inversa cambia el signo. Para un avance ξ en mmol, el calor de reacción en J es ξ × ΔᵣH° con ΔᵣH° en kJ/mol. Se supone presión constante y solo trabajo de expansión. El baño ideal parte de 25 °C y recibe −Qᵣ. Se utiliza c = 4,186 J/(g·°C), igual que en las prácticas térmicas. Se omiten el cambio de entalpía con T, la inercia del recipiente y las pérdidas. El avance se controla directamente. La comparación energética no permite deducir cinética ni espontaneidad.

### Velocidad y vida media

Referencias de OpenStax en [§12.1](https://openstax.org/books/chemistry-2e/pages/12-1-chemical-reaction-rates), [§12.3](https://openstax.org/books/chemistry-2e/pages/12-3-rate-laws) y [§12.4](https://openstax.org/books/chemistry-2e/pages/12-4-integrated-rate-laws). Se mantiene el volumen fijo. La velocidad positiva de desaparición es −d[A]/dt. La media se calcula con −Δ[A]/Δt en un intervalo de 5 a 90 s centrado en la lectura y desplazado si se sale del dominio de 0 a 300 s.

| Orden | Concentración de A en t con a = [A]₀ | Vida media | k ilustrativa para A → B |
| --- | --- | --- | --- |
| 0 | máx(0, a − kt) | a/(2k) | 0,01 mol/(L·s) |
| 1 | a exp(−kt) | ln(2)/k | 0,02 s⁻¹ |
| 2 | a/(1 + kat) | 1/(ka) | 0,04 L/(mol·s) |

En orden cero se usa la velocidad posterior al agotamiento desde t = a/k. Con a = 0,5 mol/L las tres curvas empiezan a 10 mmol/(L·s). Se conserva [A] + [B] = a. Las constantes de esta comparación son parámetros didácticos.

En el ejemplo 12.6 de §12.4, C₄H₈ → 2 C₂H₄ a 500 °C sigue primer orden con k = 9,2 × 10⁻³ s⁻¹. Al cabo de 175 s queda aproximadamente el 20 % del ciclobutano. Se conserva [C₄H₈] + [C₂H₄]/2 = a. Las partículas de la cámara representan las proporciones de cada especie en la mezcla, distintas de la conversión del reactivo.

### Energía de activación

Datos de [OpenStax §12.5](https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory) para 2 HI(g) → H₂(g) + I₂(g).

| T en K | 555 | 575 | 645 | 700 | 781 |
| --- | ---: | ---: | ---: | ---: | ---: |
| k en L/(mol·s) | 3,52 × 10⁻⁷ | 1,22 × 10⁻⁶ | 8,59 × 10⁻⁵ | 1,16 × 10⁻³ | 3,95 × 10⁻² |

Se elige un dato de los dos primeros y otro de los tres últimos. Se obtiene m = ln(k₂/k₁)/(1/T₂ − 1/T₁), Eₐ = −Rm y k(T) = k₁ exp[m(1/T − 1/T₁)]. R = 8,314462618 J/(mol·K). El gráfico usa 1000/T, con pendiente numérica m/1000. Con los extremos resulta Eₐ ≈ 185,43 kJ/mol. La predicción para 645 K es 9,587 × 10⁻⁵ L/(mol·s), diferente del valor tabulado. El ajuste de dos puntos mantiene Eₐ y el prefactor constantes. Se indica extrapolación fuera del intervalo del par.

### Dos rutas para A ⇌ B

Se aplican los principios de [catálisis](https://openstax.org/books/chemistry-2e/pages/12-7-catalysis) y [equilibrio](https://openstax.org/books/chemistry-2e/pages/13-2-equilibrium-constants) de OpenStax. El ejemplo abstracto usa cinética de primer orden en ambos sentidos, concentración total de 1 mol/L, ΔᵣH° = −10 kJ/mol y barreras de 26 y 36 kJ/mol. A 300 K se fijan k₊ = 0,01 s⁻¹ y K = 4. El conjunto de parámetros es ilustrativo.

- k₊(T) = 0,01 exp[(26000/R)(1/300 − 1/T)]. K(T) = 4 exp[(−10000/R)(1/300 − 1/T)]. k₋ = k₊/K.
- La vía catalítica multiplica ambas constantes cinéticas por exp(1000 δ/(RT)), con δ de 0 a 12 kJ/mol. El cociente K se conserva.
- Para la fracción de B, bₑ = K/(1 + K) y b(t) = bₑ + (b₀ − bₑ) exp[−(k₊ + k₋)t]. Si b₀ difiere de bₑ, el tiempo al 95 % del cambio es ln(20)/(k₊ + k₋). A 300 K y b₀ = 0,8 cada flujo vale 2 mmol/(L·s) y el neto es cero.

### Le Châtelier y balance de NO₂

Se usa el NIST Chemistry WebBook, revisión de Chase (1998), para las propiedades de [NO₂](https://webbook.nist.gov/cgi/cbook.cgi?ID=C10102440&Units=SI&Mask=1) y [N₂O₄](https://webbook.nist.gov/cgi/cbook.cgi?ID=C10544726&Units=SI&Mask=1) gaseosos. En ese orden, ΔfH° vale 33,10 y 9,08 kJ/mol. S° a 1 bar vale 240,04 y 304,38 J/(mol·K). La tabla G1 de OpenStax daría −55,3 kJ/mol para la dimerización y [§13.3](https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle) indica +57,20 kJ para la disociación. Los cálculos usan NIST tanto para invertir la reacción como para estimar Kₚ.

Para 2 NO₂ ⇌ N₂O₄ se aproximan ΔᵣH° = −57120 J/mol y ΔᵣS° = −175,70 J/(mol·K) como constantes entre 298 y 370 K. Kₚ = exp(ΔᵣS°/R − ΔᵣH°/(RT)). Con presiones divididas por 1 bar, Qₚ = (p₂/p°)/(p₁/p°)², donde 1 designa monómero y 2 dímero.

Se parte de 20 mmol de unidades NO₂ en equilibrio a 320 K y 5 L. Se calcula Qₚ con las cantidades justo después de la perturbación. Si N es el total de unidades en mmol, V el volumen en L y s = RT/(100000 V), la condición final para los mmol libres m es m + 2 Kₚ s m² = N. La raíz estable es 2N/(1 + √(1 + 8 Kₚ s N)). Quedan (N − m)/2 mmol de dímero. El color ilustra m/V. Se asumen gases ideales, sin condensación ni especies adicionales. Se comparan estados sin asignar una duración al reajuste.

## Laboratorio térmico · 0.6

Las prácticas 18–20 usan el mismo conjunto de datos en [thermal.ts](../src/chemistry/lab/thermal.ts). Las [pruebas de regresión](../src/tests/thermal.test.ts) comprueban calor, tiempo, masa y temperatura con referencias numéricas independientes. El simulador redondea las cifras al mostrarlas. El número de decimales sirve para comparar cálculos y no cuantifica la incertidumbre experimental.

### Propiedades térmicas

[OpenStax College Physics 2e, §14.2, tabla 14.1](https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity). Las capacidades específicas se dividen por 1000 para operar en gramos. Los valores tabulados son aproximaciones constantes en los intervalos simulados.

| Sustancia | J/(kg·°C) | J/(g·°C) | Referencia de la tabla |
| --- | ---: | ---: | --- |
| Hielo | 2090 | 2,09 | Media de −50 a 0 °C |
| Agua líquida | 4186 | 4,186 | A 15 °C |
| Vapor | 2020 | 2,02 | Calor específico a presión constante a 100 °C |
| Cobre | 387 | 0,387 | Sólido |
| Hierro | 452 | 0,452 | Sólido |
| Aluminio | 900 | 0,900 | Sólido |

[OpenStax College Physics 2e, §14.3, tabla 14.2](https://openstax.org/books/college-physics-2e/pages/14-3-phase-change-and-latent-heat). A presión normal de 1 atm se toman las transiciones del agua pura a 0 y 100 °C. El calor latente de fusión es 334 kJ/kg y el de vaporización a 100 °C es 2256 kJ/kg. Cada kJ/kg equivale a un J/g. Se usa el valor de vaporización a la temperatura de ebullición. El calor a 37 °C de la fila siguiente corresponde a otra condición.

### 18 · Cambios de estado

Se parte de una sola fase en su temperatura de transición. Si f es el avance porcentual dividido por 100, la masa transformada es mf y la remanente es m(1 − f). El calor del agua es +mfL en fusión o vaporización y −mfL en solidificación o condensación. Con P como magnitud de la potencia neta, el tiempo transcurrido es |Q|/P. La temperatura permanece fija. Para 100 g con avance del 50 % y 200 W, fundir requiere 16,7 kJ y 83,5 s. Condensar la misma masa transformada libera 112,8 kJ en 564 s.

### 19 · Curva de calentamiento

[OpenStax Chemistry 2e, §10.3](https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions) describe los tramos de una curva de calentamiento. Se modela la energía suministrada por gramo q, con cero en el hielo a −20 °C. En las pendientes se suma cₚΔT y en las mesetas se suma L. La fracción transformada es la energía específica consumida dentro de la meseta dividida por su anchura.

| Etapa | Temperatura | Incremento (J/g) | Acumulado final (J/g) |
| --- | --- | ---: | ---: |
| Hielo | −20 a 0 °C | 41,8 | 41,8 |
| Fusión | 0 °C | 334 | 375,8 |
| Agua líquida | 0 a 100 °C | 418,6 | 794,4 |
| Ebullición | 100 °C | 2256 | 3050,4 |
| Vapor | 100 a 120 °C | 40,4 | 3090,8 |

El balance usa Q = mq = Pt. Para 100 g y 200 W se necesitan 309,08 kJ y 1545,4 s. La presión se mantiene a 1 atm. El sistema de cálculo incluye toda la masa de agua, también el vapor que se representa fuera del recipiente. No se incluyen inercia térmica del equipo, pérdidas, sobreenfriamiento, sobrecalentamiento metastable ni gradientes de temperatura. Las ampliaciones moleculares y los volúmenes del dibujo son esquemáticos.

### 20 · Calorimetría

[OpenStax Chemistry 2e, §5.2](https://openstax.org/books/chemistry-2e/pages/5-2-calorimetry) y [College Physics 2e, ejemplo 14.3](https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity). La muestra y el baño intercambian energía sin pérdidas. El baño parte de 20 °C. No hay cambio de fase, reacción ni aporte del equipo. La capacidad térmica de cada parte es C = mc. Se calcula la temperatura final como Tᵦ + Cₘ(Tₘ − Tᵦ)/(Cₘ + Cᵦ). Después se evalúa el calor de cada parte por separado con Qᵢ = Cᵢ(T final − Tᵢ). Su suma es cero dentro de la precisión numérica.

Para dos masas de 100 g de agua a 80 y 20 °C se obtienen 50 °C y calores de −12 558 y +12 558 J. Con las mismas condiciones y cobre como muestra se obtienen aproximadamente 25,078 °C y un intercambio de 2125,5 J. El montaje predice el equilibrio final. La tasa de intercambio dependería de condiciones de contacto y transporte que aquí se omiten.

## Disoluciones y cálculos de la entrega 0.9

Implementación en [aqueous.ts](../src/chemistry/lab/aqueous.ts) y [calculators](../src/chemistry/calculators/). El [catálogo](CATALOG.md) sigue los números de la especificación. Los resultados son estimaciones de modelos o relaciones definidas por unidades. Los ejemplos del formulario son datos didácticos.

### Prácticas 02, 04, 05, 06 y 08

- Saturación usa la tabla de NaCl y KCl y la interpolación documentadas en la primera sección del laboratorio. El eje es la temperatura. Para cada tramo lineal de solubilidad se obtiene el punto de aparición del sólido sin redondearlo al paso del termómetro. El modelo conserva masa y excluye evaporación, cinética de nucleación y sobresaturación.
- Cambios de concentración aplica [OpenStax Chemistry 2e, 3.3](https://openstax.org/books/chemistry-2e/pages/3-3-molarity). Retira o añade exclusivamente disolvente. El mol/L es numéricamente equivalente al mmol/mL. Los volúmenes representan estados inicial y final de una sola muestra.
- [pH y pOH, 14.2](https://openstax.org/books/chemistry-2e/pages/14-2-ph-and-poh) y [titulaciones, 14.7](https://openstax.org/books/chemistry-2e/pages/14-7-acid-base-titrations). Se normalizan las concentraciones por 1 mol/L. En agua ideal a 25 °C se usa Kw = 10⁻¹⁴. La escala de pH diluye el exceso de carga Δ = (h₀ − Kw/h₀)/F. La neutralización usa Δ = (n de HCl − n de NaOH)/V final con mmol y mL. En ambos casos h − Kw/h = Δ. La raíz estable calcula primero el ion mayoritario y deduce el minoritario mediante el producto iónico.
- En 14.7 la constante del naranja de metilo vale aproximadamente 4,0 × 10⁻⁴. Se usa un pK de 3,4 a la resolución de la simulación. Las otras dos variantes son indicadores hipotéticos de pK 7 y 9. Se representa una transición HIn/In⁻, con fracción básica r/(1 + r) y r = 10^(pH − pK). La concentración total escala las cantidades de ambas formas. El color ilustra la proporción y se mantiene el pH impuesto. No se reproduce un espectro.

### Calculadoras

| Operaciones | Referencia y alcance |
| --- | --- |
| 01–07 | [BIPM, unidades básicas del SI](https://www.bipm.org/en/measurement-units/si-base-units), [OpenStax 3.1](https://openstax.org/books/chemistry-2e/pages/3-1-formula-mass-and-the-mole-concept) y [3.2](https://openstax.org/books/chemistry-2e/pages/3-2-determining-empirical-and-molecular-formulas). Nₐ = 6,02214076 × 10²³ mol⁻¹ exacta. Masas abreviadas por elemento según CIAAW. La búsqueda de subíndices es heurística, con límites explícitos en la interfaz. |
| 08–13 | [Estequiometría, 4.3](https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry) y [rendimiento, 4.4](https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields). Balance entero por átomos y carga. Avance máximo igual al menor cociente nᵢ/νᵢ. Igualdad con tolerancia relativa de 10⁻¹² al decidir empates. En estequiometría se fija el primer reactivo y se suponen los demás en exceso. La pureza usa una parte y el total en la misma unidad. |
| 14–22 | Secciones 3.3 y [3.4](https://openstax.org/books/chemistry-2e/pages/3-4-other-units-for-solution-concentrations). Molalidad por kg de disolvente. El usuario especifica los equivalentes por mol según la reacción para la normalidad. Se expresa ppm por masa como mg/kg. Para volumen se toma el volumen final indicado. |
| 23–27 | Sección 14.2, [constantes de acidez y basicidad, 14.3](https://openstax.org/books/chemistry-2e/pages/14-3-relative-strengths-of-acids-and-bases) y [tampones, 14.6](https://openstax.org/books/chemistry-2e/pages/14-6-buffers). Las calculadoras de pH y pOH aceptan concentración del ion en equilibrio. El modo de ionización única requiere x ≥ 10⁻⁶ mol/L como límite didáctico. La herramienta de tampón usa Henderson–Hasselbalch. |
| 28–32 | Sección 9.2, [Dalton, 9.3](https://openstax.org/books/chemistry-2e/pages/9-3-stoichiometry-of-gaseous-substances-mixtures-and-reactions) y los datos de energía y calorimetría citados anteriormente. Presión absoluta. Densidad ρ = m/V. Calor específico medio sin transición de fase. |
| 33–38 | Entalpía de reacción y propiedades de formación de la entrega 0.7. [Entropía, 16.2](https://openstax.org/books/chemistry-2e/pages/16-2-entropy), [energía libre, 16.4](https://openstax.org/books/chemistry-2e/pages/16-4-free-energy) y [equilibrio, 13.2](https://openstax.org/books/chemistry-2e/pages/13-2-equilibrium-constants). Para Kₚₛ se usan los coeficientes de disociación de una sal binaria sin ion común. Para Nernst se usan Q adimensional y los mismos R y F que en pilas. Véanse también las secciones 15.1 y 17.3 anteriores. |
| 39–40 | [Desintegración radiactiva, 21.3](https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay). La cantidad esperada de un solo radionúclido se multiplica por 2 elevado a −t/t½. En [units.ts](../src/chemistry/calculators/units.ts) se fijan los factores del conversor, incluida la caloría termoquímica de 4,184 J, el año juliano de 365,25 días, la atmósfera de 101,325 kPa, el Torr de 1/760 atm y el curio de 3,7 × 10¹⁰ Bq. Los intervalos de temperatura no llevan desplazamiento de origen. |

Las cifras de salida se aplican después del cálculo. El redondeo de la pantalla no expresa incertidumbre de la muestra. Las pruebas comprueban unidades, referencias numéricas, simetrías e inversiones posibles. No se sustituyen con ellas la revisión independiente de los modelos ni la calibración de un instrumento físico.
