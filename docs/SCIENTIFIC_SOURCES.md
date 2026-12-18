# Registro científico · datos v1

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

La licencia MIT de Mendeleev figura en `public/mendeleev-LICENSE.txt`. Se extraen hechos y magnitudes, sin reproducir descripciones ni fotografías de terceros. Las referencias bibliográficas de la recopilación son indirectas. Salvo las comprobaciones descritas, no hay revisión independiente de cada medición ni incertidumbres individuales para todas las propiedades. Un valor tabulado no garantiza que sea experimental.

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
