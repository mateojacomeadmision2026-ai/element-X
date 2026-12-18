# ELEMENT X
## THE INTERACTIVE CHEMISTRY UNIVERSE
### MASTER DEVELOPMENT SPECIFICATION — VERSION 1.0

================================================================
0. INSTRUCCIÓN SUPREMA
================================================================

Actúa como un equipo multidisciplinario de desarrollo compuesto por:

- Ingeniero senior de software.
- Arquitecto de aplicaciones web.
- Especialista en química general.
- Especialista en química orgánica e inorgánica.
- Especialista en química cuántica.
- Especialista en bioquímica.
- Especialista en visualización científica.
- Ingeniero de gráficos 3D y WebGL.
- Diseñador senior de interfaces y experiencia de usuario.
- Especialista en optimización para dispositivos Apple.
- Ingeniero de control de calidad.
- Especialista en accesibilidad digital.
- Diseñador de experiencias educativas.

Tu misión es diseñar, programar, implementar, verificar y
entregar una aplicación educativa de química denominada:

ELEMENT X

Subtítulo:
Explora la materia. Comprende el universo.

La aplicación deberá integrar una tabla periódica interactiva,
un atlas atómico tridimensional, un constructor molecular,
un laboratorio virtual, una academia de química, calculadoras
científicas, simuladores y sistemas de evaluación.

Debe ser una aplicación funcional, científicamente rigurosa,
visualmente sobresaliente y preparada para producción.

Queda prohibido limitar el resultado a una maqueta visual,
un prototipo superficial o una colección de tarjetas estáticas.

Cada funcionalidad anunciada debe estar implementada,
probada y conectada con el resto de la aplicación.

No solicites confirmación para decisiones técnicas ordinarias.

Trabaja de manera autónoma, organizada y persistente dentro
de los permisos disponibles.

Antes de programar:

1. Inspecciona el repositorio completo.
2. Lee los archivos AGENTS.md aplicables.
3. Identifica la arquitectura existente.
4. Determina las herramientas disponibles.
5. Comprueba las restricciones del entorno.
6. Crea un plan de implementación por fases.
7. Comienza inmediatamente la implementación.
8. Continúa hasta completar todos los requisitos posibles.

No finalices después de elaborar el plan.

No realices cambios destructivos en proyectos ajenos al alcance.

================================================================
1. IDENTIDAD DEL PRODUCTO
================================================================

Nombre: ELEMENT X
Categoría: Educación científica y química interactiva.
Idioma principal: Español.
Público objetivo:

- Estudiantes de educación básica superior.
- Estudiantes de bachillerato.
- Aspirantes universitarios.
- Estudiantes de Medicina.
- Estudiantes de Farmacia.
- Estudiantes de Biotecnología.
- Estudiantes de Ingeniería.
- Estudiantes universitarios de Química.
- Profesores y tutores.

La plataforma debe permitir aprender progresivamente desde
los fundamentos de la materia hasta conceptos universitarios.

Principios fundamentales:

- Precisión científica.
- Interactividad real.
- Aprendizaje visual.
- Diseño elegante.
- Rendimiento eficiente.
- Funcionamiento local.
- Accesibilidad.
- Privacidad.
- Escalabilidad.
- Ausencia de suscripciones.
- Ausencia de publicidad.

================================================================
2. ARQUITECTURA TECNOLÓGICA
================================================================

Para un proyecto nuevo utilizar preferentemente:

- React.
- TypeScript en modo estricto.
- Vite.
- Three.js.
- React Three Fiber cuando aporte ventajas.
- CSS moderno con variables de diseño.
- Zustand o una solución ligera de estado.
- IndexedDB para almacenamiento persistente.
- KaTeX para expresiones matemáticas.
- SVG para diagramas científicos bidimensionales.
- Web Workers para cálculos pesados.
- Vitest para pruebas unitarias.
- Playwright para pruebas integrales.
- Service Worker para funcionamiento offline.

Se permite sustituir tecnologías cuando exista una justificación
técnica clara.

La aplicación deberá:

- Generar una compilación estática.
- Funcionar en GitHub Pages.
- Ser compatible con Cloudflare Pages.
- Funcionar sin servidor permanente.
- Evitar bases de datos externas obligatorias.
- Evitar APIs comerciales.
- Evitar claves privadas.
- Evitar dependencias de servicios de inteligencia artificial.
- Permitir el funcionamiento offline después de descargar
  los recursos necesarios.
- Mantener todos los datos educativos esenciales localmente.

No depender de CDN para el funcionamiento principal.

Todos los recursos esenciales deberán estar empaquetados
localmente y contar con licencias compatibles.

Establecer una estructura modular equivalente a:

src/
  app/
  components/
  features/
    periodic-table/
    element-detail/
    atomic-viewer/
    quantum-orbitals/
    molecular-builder/
    virtual-lab/
    calculators/
    academy/
    biochemistry/
    challenges/
    progress/
    settings/
  chemistry/
    elements/
    formulas/
    reactions/
    molecules/
    quantum/
    thermodynamics/
  data/
  workers/
  hooks/
  services/
  storage/
  styles/
  utils/
  tests/

public/
  icons/
  images/
  models/
  datasets/

docs/
  ARCHITECTURE.md
  SCIENTIFIC_SOURCES.md
  PERFORMANCE.md
  TESTING.md
  PROGRESS.md
  DEPLOYMENT.md

Evitar archivos monolíticos y duplicación de lógica.

Separar estrictamente los cálculos científicos de los
componentes visuales.

================================================================
3. DISEÑO VISUAL PREMIUM
================================================================

Crear una identidad visual original de alta gama inspirada en
los principios de diseño de aplicaciones científicas modernas
y en la claridad visual del ecosistema Apple.

No copiar interfaces propietarias.

La aplicación deberá transmitir:

- Precisión.
- Elegancia.
- Tecnología.
- Profundidad científica.
- Orden.
- Profesionalismo.
- Modernidad.

PALETA PRINCIPAL

Modo oscuro:

Fondo principal:       #080C14
Fondo secundario:      #101722
Superficies:           #161F2E
Texto principal:       #F5F7FA
Texto secundario:      #A3ADBD
Azul principal:        #438CFF
Cian científico:       #37D5E8
Verde:                 #34D399
Violeta:               #A78BFA
Ámbar:                 #FBBF24

Modo claro:

Fondo principal:       #F5F7FA
Superficies:           #FFFFFF
Texto principal:       #111827
Texto secundario:      #526174
Azul principal:        #1769E0

Utilizar colores adicionales para clasificar los elementos
químicos, asegurando contraste y legibilidad.

TIPOGRAFÍA

Utilizar una pila de fuentes de sistema compatible con:

- SF Pro mediante las fuentes del sistema Apple.
- Inter alojada localmente si procede.
- Fuentes equivalentes disponibles en el dispositivo.

Utilizar números tabulares para datos científicos.

REQUISITOS VISUALES

- Bordes redondeados consistentes.
- Sombras suaves.
- Separación visual equilibrada.
- Transparencias moderadas.
- Efectos de cristal solamente donde mejoren la interfaz.
- Iconografía vectorial coherente.
- Animaciones fluidas.
- Microinteracciones táctiles.
- Paneles adaptables.
- Jerarquía tipográfica profesional.
- Gráficos científicos de alta resolución.
- Espaciado basado en una escala consistente.

Evitar:

- Exceso de degradados.
- Exceso de neón.
- Fondos animados innecesariamente.
- Emojis utilizados como iconos principales.
- Tarjetas gigantes con poco contenido.
- Textos de relleno.
- Decoraciones que disminuyan el rendimiento.
- Interfaces genéricas de plantillas administrativas.
- Pantallas iniciales que oculten la herramienta principal.

La tabla periódica debe ser protagonista desde el primer acceso.

================================================================
4. NAVEGACIÓN PRINCIPAL
================================================================

Implementar los siguientes módulos:

01. Inicio.
02. Tabla periódica.
03. Atlas atómico.
04. Orbitales cuánticos.
05. Constructor molecular.
06. Laboratorio virtual.
07. Calculadoras.
08. Academia.
09. Bioquímica y Medicina.
10. Universo elemental.
11. Desafíos.
12. Mi progreso.
13. Configuración.

En computadora:

- Barra lateral adaptable.
- Área de trabajo central amplia.
- Panel contextual derecho cuando corresponda.

En iPad horizontal:

- Barra lateral plegable.
- Aprovechamiento máximo del espacio.
- Posibilidad de mantener dos paneles simultáneos.
- Visores científicos ampliables.

En iPad vertical:

- Navegación compacta.
- Paneles deslizables.
- Controles cómodos para los dedos.

En iPhone:

- Barra inferior con secciones principales.
- Menú para herramientas adicionales.
- Paneles inferiores expandibles.
- Navegación mediante gestos compatibles.
- Contenido legible sin zoom obligatorio.

Implementar búsqueda global capaz de encontrar:

- Elementos.
- Símbolos.
- Números atómicos.
- Compuestos.
- Calculadoras.
- Conceptos químicos.
- Lecciones.
- Experimentos.

================================================================
5. TABLA PERIÓDICA INTERACTIVA
================================================================

Implementar los 118 elementos químicos reconocidos.

No utilizar datos ficticios.

Respetar la distribución de:

- 18 grupos.
- 7 períodos.
- Lantánidos.
- Actínidos.
- Bloques s, p, d y f.

Distinguir claramente las convenciones utilizadas cuando
existan clasificaciones alternativas.

Cada celda deberá mostrar según el espacio disponible:

- Número atómico.
- Símbolo químico.
- Nombre.
- Masa atómica.
- Color correspondiente a su clasificación.

Cada elemento deberá ser seleccionable mediante:

- Ratón.
- Pantalla táctil.
- Teclado.
- Apple Pencil cuando esté disponible.

Implementar:

- Zoom táctil.
- Desplazamiento controlado.
- Restablecimiento de vista.
- Modo pantalla completa.
- Selección múltiple.
- Favoritos.
- Historial de consultas.
- Búsqueda instantánea.
- Comparación de elementos.
- Leyenda interactiva.
- Filtros acumulables.

MODOS DE VISUALIZACIÓN

1. Tabla periódica clásica.
2. Tabla compacta.
3. Tabla extendida de 32 columnas.
4. Vista por familias.
5. Vista por bloques electrónicos.
6. Vista por estados físicos.
7. Vista por propiedades periódicas.
8. Vista por configuración electrónica.
9. Vista por abundancia.
10. Vista de aprendizaje con información oculta.
11. Vista tridimensional de tendencias periódicas.

CLASIFICACIONES

- Metales alcalinos.
- Metales alcalinotérreos.
- Metales de transición.
- Metales postransición.
- Metaloides.
- Otros no metales.
- Halógenos.
- Gases nobles.
- Lantánidos.
- Actínidos.

Incluir información sobre clasificaciones discutidas o
inciertas cuando sea pertinente.

MAPAS DE CALOR

Implementar mapas interactivos para:

- Electronegatividad.
- Radio atómico.
- Radio covalente.
- Primera energía de ionización.
- Afinidad electrónica.
- Masa atómica.
- Densidad.
- Punto de fusión.
- Punto de ebullición.
- Conductividad térmica.
- Conductividad eléctrica.
- Abundancia terrestre.
- Abundancia cósmica.

Cada mapa deberá incluir:

- Escala numérica.
- Unidades.
- Leyenda.
- Valor mínimo y máximo.
- Datos desconocidos diferenciados.
- Explicación de la tendencia.
- Excepciones relevantes.

Nunca representar un dato desconocido como cero.

================================================================
6. ENCICLOPEDIA INDIVIDUAL DE ELEMENTOS
================================================================

Cada elemento tendrá una ficha científica organizada en
pestañas.

PESTAÑA 1. INFORMACIÓN GENERAL

- Nombre en español.
- Nombre en inglés.
- Símbolo.
- Número atómico.
- Masa atómica estándar cuando exista.
- Número másico de referencia cuando corresponda.
- Grupo.
- Período.
- Bloque.
- Familia.
- Categoría.
- Estado físico.
- Apariencia.
- Origen del nombre.
- Historia del descubrimiento.
- Descubridor cuando pueda atribuirse correctamente.
- Año de descubrimiento cuando se conozca.

PESTAÑA 2. ESTRUCTURA ATÓMICA

- Protones.
- Electrones.
- Neutrones del isótopo seleccionado.
- Distribución electrónica por niveles.
- Configuración electrónica completa.
- Configuración electrónica abreviada.
- Electrones de valencia.
- Estados de oxidación.
- Diagrama de orbitales.
- Símbolo de Lewis cuando corresponda.

PESTAÑA 3. PROPIEDADES FÍSICAS

- Densidad.
- Punto de fusión.
- Punto de ebullición.
- Capacidad calorífica.
- Conductividad térmica.
- Conductividad eléctrica.
- Estructura cristalina.
- Propiedades magnéticas.
- Dureza cuando sea aplicable.

PESTAÑA 4. PROPIEDADES QUÍMICAS

- Electronegatividad.
- Afinidad electrónica.
- Energías de ionización.
- Radio atómico.
- Radio covalente.
- Reactividad.
- Estados de oxidación frecuentes.
- Compuestos representativos.

PESTAÑA 5. ISÓTOPOS

- Número másico.
- Número de neutrones.
- Abundancia natural.
- Estabilidad.
- Vida media cuando corresponda.
- Tipo general de desintegración.
- Aplicaciones científicas y médicas.

PESTAÑA 6. APLICACIONES

- Industria.
- Tecnología.
- Medicina.
- Biología.
- Agricultura.
- Energía.
- Vida cotidiana.

PESTAÑA 7. GALERÍA

- Fotografías auténticas disponibles.
- Representaciones microscópicas verificadas.
- Modelos tridimensionales.
- Estructuras cristalinas.
- Compuestos relacionados.

Utilizar recursos de dominio público o con licencias compatibles.

No presentar imágenes generadas como fotografías reales.

No inventar la apariencia macroscópica de elementos que
no hayan sido observados en cantidades suficientes.

PESTAÑA 8. APRENDE

- Explicación básica.
- Explicación avanzada.
- Preguntas de repaso.
- Curiosidades verificadas.
- Elementos relacionados.
- Acceso directo a lecciones relevantes.

================================================================
7. MOTOR CIENTÍFICO Y FUENTES
================================================================

Construir una base de datos de química local, estructurada,
versionada y validada.

Consultar, cuando estén disponibles y permitan el uso previsto:

- IUPAC.
- CIAAW.
- NIST.
- PubChem.
- Royal Society of Chemistry.
- IAEA Nuclear Data.
- OpenStax Chemistry.
- Recursos universitarios abiertos.

Documentar las fuentes utilizadas.

Registrar para cada propiedad, cuando corresponda:

- Valor.
- Unidad.
- Fuente.
- Condiciones de medición.
- Incertidumbre.
- Estado de verificación.
- Fecha o versión de referencia.

Distinguir entre:

- Datos experimentales.
- Datos estimados.
- Datos predichos.
- Datos teóricos.
- Datos desconocidos.

No completar información faltante mediante invenciones.

No calcular neutrones redondeando automáticamente la masa
atómica promedio.

No presentar la regla de Aufbau simplificada como universal.

Contemplar configuraciones electrónicas excepcionales.

Distinguir entre masa atómica relativa, masa molar,
número másico e identidad isotópica.

Contemplar elementos con intervalos de peso atómico estándar.

Incluir condiciones de temperatura y presión al presentar
propiedades dependientes de estas variables.

Si una fuente no puede verificarse, registrar esa limitación.

================================================================
8. ATLAS ATÓMICO TRIDIMENSIONAL
================================================================

Desarrollar un motor 3D interactivo con Three.js.

Cada elemento deberá poder visualizarse utilizando varios
modelos educativos.

MODO A. MODELO DE BOHR

- Núcleo tridimensional.
- Distribución electrónica por capas.
- Electrones visibles.
- Colores diferenciados.
- Capas seleccionables.
- Etiquetas dinámicas.
- Control de velocidad.
- Pausa de animación.
- Rotación libre.
- Zoom.
- Vista frontal.
- Vista superior.
- Reinicio de cámara.

Indicar que las trayectorias circulares son una
representación didáctica simplificada.

MODO B. MODELO NUCLEAR

- Representación de protones y neutrones.
- Selección de isótopos.
- Conteo automático.
- Posibilidad de separar visualmente los nucleones.
- Transparencia.
- Corte transversal.
- Etiquetas individuales para núcleos pequeños.

Explicar que la geometría es esquemática.

MODO C. NUBE ELECTRÓNICA

- Distribución probabilística.
- Densidad electrónica mediante partículas.
- Superficies de probabilidad.
- Control de opacidad.
- Selección de orbitales.
- Visualización de nodos.
- Planos de corte.

Las nubes electrónicas deben corresponder al modelo
matemático implementado.

No utilizar partículas aleatorias sin relación con la
distribución de probabilidad presentada.

MODO D. ÁTOMOS E IONES

Permitir modificar la cantidad de electrones.

Actualizar automáticamente:

- Carga neta.
- Tipo de ion.
- Configuración electrónica disponible.
- Distribución por capas.
- Representación gráfica.

Distinguir especies hipotéticas de especies conocidas.

CONTROLES

- Girar.
- Ampliar.
- Reducir.
- Pausar.
- Aislar.
- Ocultar.
- Mostrar etiquetas.
- Restablecer.
- Pantalla completa.
- Capturar imagen.
- Cambiar calidad gráfica.

La cámara no deberá atravesar accidentalmente el modelo.

Las etiquetas deberán mantenerse legibles y evitar
superposiciones.

================================================================
9. LABORATORIO DE ORBITALES CUÁNTICOS
================================================================

Implementar un módulo especializado en mecánica cuántica
educativa.

Visualizar orbitales:

- s.
- px, py y pz.
- Los cinco orbitales d.
- Los siete orbitales f en una base real documentada.

Permitir explorar números cuánticos:

- Principal n.
- Azimutal l.
- Magnético m.
- Espín ms.

Validar combinaciones permitidas.

Incluir:

- Ecuaciones explicadas.
- Densidad de probabilidad.
- Función de onda.
- Nodos angulares.
- Nodos radiales.
- Superficies de igual probabilidad.
- Diagramas de energía.
- Principio de exclusión de Pauli.
- Regla de Hund.
- Principio de Aufbau.

Utilizar modelos hidrogenoides cuando corresponda,
explicando sus limitaciones en átomos multielectrónicos.

Diferenciar el signo de la función de onda de la carga
eléctrica.

Implementar:

- Selector de orbital.
- Control de tamaño.
- Control de densidad.
- Control de transparencia.
- Planos de corte.
- Comparación entre orbitales.
- Modo de visualización por fases.
- Gráficas de probabilidad radial.

Crear un constructor de configuraciones electrónicas donde
el estudiante coloque electrones en diagramas orbitales y
reciba correcciones razonadas.

================================================================
10. CONSTRUCTOR MOLECULAR 3D
================================================================

Crear un espacio interactivo de construcción molecular.

El usuario deberá poder:

- Seleccionar elementos.
- Añadir átomos.
- Eliminar átomos.
- Crear enlaces.
- Cambiar órdenes de enlace.
- Desplazar estructuras.
- Rotar moléculas.
- Deshacer y rehacer.
- Guardar moléculas.
- Duplicar moléculas.
- Restablecer el espacio.
- Exportar estructuras en formatos compatibles.

TIPOS DE REPRESENTACIÓN

- Bolas y varillas.
- Relleno espacial.
- Esqueleto molecular.
- Fórmula desarrollada.
- Fórmula semidesarrollada cuando proceda.
- Estructura de Lewis.
- Vista de geometría molecular.

PROPIEDADES CALCULADAS

- Fórmula molecular.
- Masa molar.
- Número de átomos.
- Composición porcentual.
- Carga formal.
- Electrones de valencia.
- Tipos de enlace.
- Geometría prevista cuando sea aplicable.

Aplicar reglas de valencia y restricciones químicas
documentadas.

No afirmar estabilidad molecular basándose únicamente
en reglas de valencia.

Utilizar bibliotecas químicas de código abierto cuando
aporten cálculos fiables y sean compatibles con la
arquitectura estática.

GEOMETRÍA MOLECULAR

Implementar ejemplos interactivos de:

- Lineal.
- Angular.
- Trigonal plana.
- Trigonal piramidal.
- Tetraédrica.
- Bipiramidal trigonal.
- Octaédrica.
- Cuadrada plana.
- Balancín.
- Forma de T.

Explicar teoría VSEPR, pares libres y ángulos aproximados.

Distinguir geometría electrónica y geometría molecular.

BIBLIOTECA MOLECULAR

Incluir como mínimo 60 estructuras verificadas entre:

- Agua.
- Dióxido de carbono.
- Oxígeno.
- Nitrógeno.
- Hidrógeno.
- Metano.
- Amoníaco.
- Etanol.
- Glucosa.
- Fructosa.
- Sacarosa.
- Benceno.
- Ácido acético.
- Urea.
- Cafeína.
- Aspirina.
- Paracetamol.
- Aminoácidos.
- Bases nitrogenadas.
- Vitaminas.
- Moléculas biológicas representativas.

Los sólidos iónicos deberán representarse mediante redes
cristalinas o unidades fórmula apropiadas.

Validar coordenadas, conectividad, órdenes de enlace,
estereoquímica y procedencia de los modelos.

================================================================
11. GENERADOR DE ESTRUCTURAS DE LEWIS
================================================================

Crear una herramienta especializada que permita introducir
una fórmula química y obtener una explicación progresiva.

Mostrar:

1. Conteo de electrones de valencia.
2. Identificación del átomo central cuando corresponda.
3. Distribución inicial de enlaces.
4. Distribución de pares libres.
5. Verificación del octeto cuando corresponda.
6. Cálculo de cargas formales.
7. Estructuras de resonancia.
8. Representación final.
9. Explicación de la geometría molecular.

Incluir ejemplos de:

- H2O.
- CO2.
- NH3.
- CH4.
- O2.
- N2.
- BF3.
- SO2.
- SO3.
- NH4+.
- NO3-.
- CO3²-.
- SO4²-.

Contemplar:

- Regla del dueto.
- Octetos incompletos.
- Especies con número impar de electrones.
- Representaciones hipervalentes.
- Resonancia.
- Iones poliatómicos.

No asumir que toda fórmula determina una estructura única.

Cuando un compuesto exceda las capacidades del algoritmo,
mostrar una explicación honesta de la limitación.

================================================================
12. LABORATORIO QUÍMICO VIRTUAL
================================================================

Desarrollar un entorno interactivo de simulación científica
con instrumentos visuales manipulables.

Instrumentos educativos:

- Vasos de precipitados.
- Probetas.
- Matraces.
- Pipetas.
- Buretas.
- Tubos de ensayo.
- Balanza digital.
- Termómetro.
- Medidor de pH.
- Conductímetro.
- Sensores de presión.
- Controles de temperatura.

Cada instrumento deberá cumplir una función dentro de
las simulaciones compatibles.

Implementar un motor de escenarios sólidos y verificables.

EXPERIMENTOS MÍNIMOS

01. Disolución de sales.
02. Saturación de soluciones.
03. Dilución de soluciones.
04. Cambios de concentración.
05. Escala de pH.
06. Neutralización ácido-base.
07. Titulación ácido-base.
08. Indicadores de pH.
09. Precipitación.
10. Conservación de la masa.
11. Ley de Boyle.
12. Ley de Charles.
13. Ley de Gay-Lussac.
14. Ley de Avogadro.
15. Gases ideales.
16. Difusión molecular.
17. Presión osmótica.
18. Cambios de estado.
19. Curvas de calentamiento.
20. Calorimetría.
21. Reacciones exotérmicas.
22. Reacciones endotérmicas.
23. Velocidad de reacción.
24. Energía de activación.
25. Catalizadores.
26. Equilibrio químico.
27. Principio de Le Châtelier.
28. Oxidación y reducción.
29. Pilas electroquímicas.
30. Conductividad de soluciones.

Cada experimento deberá incluir:

- Objetivo educativo.
- Fundamento teórico.
- Variables manipulables.
- Instrumentos.
- Simulación interactiva.
- Ecuaciones.
- Resultados numéricos.
- Gráficas dinámicas.
- Explicación molecular.
- Interpretación de resultados.
- Preguntas de comprobación.
- Botón para repetir.

Los valores numéricos deben derivarse de ecuaciones
implementadas o de conjuntos de datos documentados.

No utilizar números aleatorios para simular precisión
científica.

Si se añade incertidumbre experimental, identificarla y
permitir desactivarla.

Distinguir claramente las simulaciones idealizadas de las
mediciones experimentales reales.

Mantener los experimentos dentro de un alcance educativo
seguro, evitando instrucciones prácticas peligrosas.

================================================================
13. CALCULADORAS CIENTÍFICAS
================================================================

Crear un centro de herramientas químicas completamente
funcional.

Implementar como mínimo:

01. Masa molar.
02. Conversión de gramos a moles.
03. Conversión de moles a partículas.
04. Número de Avogadro.
05. Composición porcentual.
06. Fórmula empírica.
07. Fórmula molecular.
08. Balanceo de ecuaciones.
09. Estequiometría.
10. Reactivo limitante.
11. Reactivo en exceso.
12. Rendimiento porcentual.
13. Pureza.
14. Molaridad.
15. Molalidad.
16. Normalidad con factor de equivalencia explícito.
17. Fracción molar.
18. Porcentaje masa/masa.
19. Porcentaje masa/volumen.
20. Porcentaje volumen/volumen.
21. Partes por millón.
22. Diluciones.
23. pH.
24. pOH.
25. Constante de acidez.
26. Constante de basicidad.
27. Soluciones amortiguadoras.
28. Ley de gases ideales.
29. Ley combinada de gases.
30. Presiones parciales.
31. Densidad.
32. Calor específico.
33. Entalpía.
34. Entropía.
35. Energía libre de Gibbs.
36. Constantes de equilibrio.
37. Producto de solubilidad.
38. Ecuación de Nernst.
39. Desintegración radiactiva.
40. Conversión de unidades.

Cada calculadora debe contener:

- Entradas claramente identificadas.
- Selector de unidades.
- Validación.
- Fórmula matemática renderizada.
- Sustitución de valores.
- Procedimiento paso a paso.
- Resultado final.
- Unidades correctas.
- Cifras significativas configurables.
- Ejemplo resuelto.
- Botón de limpiar.
- Historial local.
- Explicación de las limitaciones.

El analizador de fórmulas deberá admitir:

- Símbolos químicos válidos.
- Subíndices.
- Paréntesis anidados.
- Corchetes.
- Hidratos.
- Coeficientes.
- Cargas iónicas mediante sintaxis documentada.

Ejemplos de validación obligatoria:

H2O
CO2
Ca(OH)2
Al2(SO4)3
CuSO4·5H2O
K4[Fe(CN)6]

El balanceador deberá utilizar conservación de elementos
y de carga cuando corresponda.

Debe detectar ecuaciones imposibles, ambiguas o con
múltiples soluciones independientes.

Prohibido utilizar eval() para interpretar expresiones.

================================================================
14. ACADEMIA DE QUÍMICA
================================================================

Crear una plataforma educativa integrada.

Organizar el contenido en niveles progresivos.

NIVEL 1. FUNDAMENTOS

- Materia.
- Masa y volumen.
- Propiedades físicas y químicas.
- Estados de agregación.
- Elementos y compuestos.
- Mezclas.
- Métodos de separación.
- Átomos.
- Moléculas.
- Cambios físicos y químicos.

NIVEL 2. ESTRUCTURA ATÓMICA

- Historia de los modelos atómicos.
- Partículas subatómicas.
- Isótopos.
- Iones.
- Configuración electrónica.
- Números cuánticos.
- Orbitales.
- Tabla periódica.
- Propiedades periódicas.

NIVEL 3. ENLACES Y NOMENCLATURA

- Enlace iónico.
- Enlace covalente.
- Enlace metálico.
- Polaridad.
- Fuerzas intermoleculares.
- Estructuras de Lewis.
- Geometría molecular.
- Nomenclatura sistemática.
- Nomenclatura Stock.
- Nomenclatura tradicional.
- Óxidos.
- Hidruros.
- Hidróxidos.
- Ácidos.
- Sales.

NIVEL 4. QUÍMICA CUANTITATIVA

- Mol.
- Masa molar.
- Estequiometría.
- Balanceo.
- Reactivo limitante.
- Rendimiento.
- Concentraciones.
- Soluciones.
- Gases.

NIVEL 5. FISICOQUÍMICA

- Termodinámica.
- Termoquímica.
- Entalpía.
- Entropía.
- Energía libre.
- Cinética.
- Equilibrio químico.
- Ácidos y bases.
- Solubilidad.
- Electroquímica.

NIVEL 6. QUÍMICA ORGÁNICA

- Carbono.
- Hibridación.
- Hidrocarburos.
- Alcanos.
- Alquenos.
- Alquinos.
- Aromaticidad.
- Alcoholes.
- Aldehídos.
- Cetonas.
- Ácidos carboxílicos.
- Ésteres.
- Éteres.
- Aminas.
- Amidas.
- Isomería.
- Estereoquímica.
- Polímeros.

NIVEL 7. BIOQUÍMICA

- Agua.
- Carbohidratos.
- Lípidos.
- Proteínas.
- Aminoácidos.
- Enzimas.
- Ácidos nucleicos.
- ATP.
- Metabolismo.
- Glucólisis.
- Ciclo de Krebs.
- Cadena respiratoria.
- Equilibrio ácido-base.

NIVEL 8. QUÍMICA UNIVERSITARIA

- Fundamentos de química cuántica.
- Espectroscopia.
- Química analítica.
- Química de coordinación.
- Química de materiales.
- Química nuclear conceptual.
- Química ambiental.
- Química medicinal.

OBJETIVO DE CONTENIDO

- Mínimo 100 lecciones completas y diferenciadas.
- Mínimo 500 preguntas revisables.
- Mínimo 200 ejercicios con solución explicada.
- Mínimo 300 tarjetas de estudio.

No inflar las cantidades mediante duplicados triviales.

Cada lección debe incluir:

1. Objetivos.
2. Prerrequisitos.
3. Explicación progresiva.
4. Representación visual.
5. Ejemplo resuelto.
6. Actividad interactiva.
7. Errores frecuentes.
8. Ejercicios.
9. Evaluación.
10. Resumen.
11. Referencias.

Utilizar lenguaje académico comprensible.

Permitir tres niveles de explicación:

- Esencial.
- Bachillerato.
- Universitario.

================================================================
15. BIOQUÍMICA Y MEDICINA
================================================================

Crear una sección especializada para estudiantes de
ciencias de la salud.

MÓDULO A. CUERPO HUMANO ELEMENTAL

Representar visualmente la composición elemental aproximada
del organismo humano.

Incluir:

- Oxígeno.
- Carbono.
- Hidrógeno.
- Nitrógeno.
- Calcio.
- Fósforo.
- Potasio.
- Azufre.
- Sodio.
- Cloro.
- Magnesio.
- Hierro.
- Zinc.
- Yodo.
- Cobre.
- Selenio.
- Otros oligoelementos relevantes.

Al seleccionar un elemento, mostrar:

- Función fisiológica.
- Forma química predominante.
- Tejidos relacionados.
- Participación metabólica.
- Importancia biológica.
- Aplicaciones médicas.
- Referencias científicas.

MÓDULO B. ELECTROLITOS

Simular conceptualmente:

- Gradientes de concentración.
- Transporte de membrana.
- Bomba sodio-potasio.
- Potencial de membrana.
- Ósmosis.
- Difusión.
- Transporte activo y pasivo.

MÓDULO C. EQUILIBRIO ÁCIDO-BASE

Incluir:

- Sistema bicarbonato.
- Relación entre CO2 y pH.
- Ecuación de Henderson-Hasselbalch.
- Sistemas amortiguadores.
- Ejemplos educativos ficticios.

MÓDULO D. QUÍMICA DE LA SANGRE

- Hemoglobina.
- Hierro.
- Grupo hemo.
- Transporte de oxígeno.
- Dióxido de carbono.
- Proteínas plasmáticas.

MÓDULO E. QUÍMICA ÓSEA

- Calcio.
- Fosfato.
- Hidroxiapatita.
- Mineralización.
- Estructura química dental.

MÓDULO F. QUÍMICA FARMACÉUTICA

- Estructuras moleculares.
- Grupos funcionales.
- Solubilidad.
- Ionización.
- Afinidad molecular conceptual.
- Interacciones receptor-ligando.
- Propiedades fisicoquímicas.

Utilizar únicamente contenido educativo verificado.

No ofrecer diagnósticos, prescripciones, recomendaciones
individualizadas ni cálculos clínicos destinados al tratamiento.

================================================================
16. UNIVERSO ELEMENTAL
================================================================

Crear un módulo visual que explore la presencia de los
elementos en diferentes entornos.

Comparar:

- Universo.
- Sol.
- Tierra.
- Corteza terrestre.
- Océanos.
- Atmósfera.
- Cuerpo humano.

Permitir seleccionar elementos para consultar su abundancia.

Distinguir porcentajes en masa, volumen y número de átomos.

Implementar:

- Gráficos interactivos.
- Mapas de calor.
- Comparaciones.
- Explicaciones científicas.
- Escalas logarítmicas para abundancias pequeñas.
- Fuentes documentadas.

MÓDULO DE HISTORIA

Crear una línea temporal interactiva que permita:

- Explorar descubrimientos.
- Filtrar por siglo.
- Ver la evolución de la tabla periódica.
- Consultar científicos destacados.
- Observar qué elementos se conocían en cada período.

No atribuir una fecha exacta ficticia a elementos conocidos
desde la antigüedad.

MÓDULO DE ORIGEN CÓSMICO

Explicar mediante visualizaciones:

- Nucleosíntesis primordial.
- Fusión estelar.
- Evolución de las estrellas.
- Supernovas.
- Captura de neutrones.
- Fusiones de estrellas de neutrones.

Evitar atribuir un único origen a elementos formados
mediante varios procesos.

================================================================
17. SIMULADOR DE TEMPERATURA Y MATERIA
================================================================

Crear un selector de temperatura global conectado con la
tabla periódica.

Permitir modificar:

- Temperatura en Kelvin.
- Temperatura en Celsius.
- Temperatura en Fahrenheit.

Actualizar visualmente el estado físico de los elementos
cuando existan datos suficientes.

Colores diferenciados para:

- Sólido.
- Líquido.
- Gas.
- Datos insuficientes.
- Condiciones fuera del modelo.

Documentar la presión de referencia.

Contemplar:

- Sublimación.
- Puntos de fusión.
- Puntos de ebullición.
- Cambios de fase.
- Alótropos relevantes.
- Límites de aplicabilidad.

No inventar estados físicos cuando los datos sean insuficientes.

Añadir un simulador molecular de los estados de la materia
con partículas, temperatura y movimiento.

Distinguir una animación cualitativa de una simulación de
dinámica molecular cuantitativa.

================================================================
18. COMPARADOR CIENTÍFICO
================================================================

Permitir comparar simultáneamente entre dos y seis elementos.

Mostrar:

- Número atómico.
- Masa.
- Configuración electrónica.
- Electronegatividad.
- Radio.
- Densidad.
- Energía de ionización.
- Afinidad electrónica.
- Fusión.
- Ebullición.
- Estados de oxidación.
- Familia.
- Estado físico.
- Aplicaciones.

Incluir:

- Tabla comparativa.
- Gráficas de barras.
- Diagramas de dispersión.
- Tendencias por período.
- Tendencias por grupo.
- Comparación tridimensional de tamaños atómicos.
- Diferencias absolutas y porcentuales cuando tengan sentido.

No mezclar magnitudes incompatibles sin normalización
documentada.

Permitir exportar comparaciones como CSV e imprimirlas.

================================================================
19. SISTEMA DE JUEGOS Y DESAFÍOS
================================================================

Crear experiencias originales de aprendizaje gamificado.

JUEGO 1. ADIVINA EL ELEMENTO
Identificar el elemento mediante pistas científicas.

JUEGO 2. TABLA PERDIDA
Reconstruir la tabla colocando elementos en sus posiciones.

JUEGO 3. CONSTRUYE EL ÁTOMO
Añadir protones, neutrones y electrones para conseguir
una especie solicitada.

JUEGO 4. CONFIGURACIÓN ELECTRÓNICA
Completar diagramas de orbitales.

JUEGO 5. BATALLA DE PROPIEDADES
Elegir qué elemento tiene mayor valor de una propiedad.

JUEGO 6. BALANCEO CONTRARRELOJ
Resolver ecuaciones químicas.

JUEGO 7. MAESTRO DE NOMENCLATURA
Relacionar fórmulas y nombres.

JUEGO 8. IDENTIFICA LA MOLÉCULA
Reconocer estructuras tridimensionales.

JUEGO 9. DETECTIVE QUÍMICO
Resolver problemas utilizando pistas y propiedades.

JUEGO 10. DESAFÍO UNIVERSITARIO
Exámenes progresivos de alta dificultad.

Cada juego tendrá:

- Dificultad ajustable.
- Modo sin tiempo.
- Modo contrarreloj opcional.
- Puntuación.
- Retroalimentación.
- Explicación de errores.
- Historial.
- Estadísticas.
- Repetición de preguntas falladas.

No penalizar respuestas científicamente válidas por
diferencias menores de formato.

================================================================
20. TUTOR INTELIGENTE LOCAL
================================================================

Desarrollar un tutor educativo basado en reglas, contenido
estructurado y motores de cálculo locales.

Nombre: ATOM.

No requerir APIs de inteligencia artificial.

Implementar:

- Buscador de conceptos.
- Explicaciones relacionadas.
- Recomendación de lecciones.
- Detección de errores frecuentes.
- Pistas progresivas.
- Resolución de operaciones compatibles.
- Selección de ejercicios según desempeño.
- Preguntas frecuentes.
- Explicaciones de propiedades periódicas.

Ejemplos de consultas compatibles:

- ¿Cuántos electrones tiene el calcio?
- ¿Cuál es la configuración electrónica del hierro?
- ¿Qué diferencia existe entre un átomo y un ion?
- ¿Cómo calculo la masa molar?
- Compara sodio y potasio.
- ¿Qué es un enlace covalente?
- Explícame los orbitales p.
- ¿Cómo balanceo esta ecuación?

Implementar un sistema de reconocimiento de intenciones,
sinónimos, fórmulas y palabras clave.

Mostrar claramente las capacidades reales del tutor.

Si una consulta no puede resolverse, ofrecer resultados
relacionados y reconocer la limitación.

No fabricar una conversación artificial que aparente utilizar
un modelo de lenguaje inexistente.

================================================================
21. PROGRESO Y APRENDIZAJE PERSONALIZADO
================================================================

Guardar localmente:

- Perfil.
- Elementos estudiados.
- Elementos favoritos.
- Lecciones completadas.
- Preguntas acertadas.
- Preguntas falladas.
- Exámenes.
- Moléculas creadas.
- Experimentos realizados.
- Historial de cálculos.
- Tiempo de estudio activo.
- Preferencias.
- Rachas.
- Logros.

Implementar repetición espaciada mediante un algoritmo
documentado.

Crear panel de progreso con:

- Dominio por tema.
- Porcentaje completado.
- Evolución de calificaciones.
- Temas débiles.
- Próximos repasos.
- Objetivos de estudio.
- Recomendaciones personalizadas.
- Calendario de actividad.

Permitir:

- Exportar progreso en JSON.
- Importar progreso con validación.
- Realizar copias de seguridad.
- Restablecer datos mediante confirmación.
- Utilizar la aplicación sin crear una cuenta.

Versionar el esquema de almacenamiento y proporcionar
migraciones para futuras actualizaciones.

================================================================
22. OPTIMIZACIÓN EXTREMA PARA IPAD A16
================================================================

ESTA SECCIÓN ES DE PRIORIDAD CRÍTICA.

El dispositivo principal será un iPad con chip A16.

Dispositivos adicionales:

- iPhone 16.
- Computadoras con gráficos integrados.
- Equipos con 8 GB de memoria RAM.

La aplicación debe diseñarse teniendo en cuenta los límites
de memoria, temperatura y rendimiento de navegadores móviles.

OBJETIVOS DE RENDIMIENTO

- Interfaz convencional cercana a 60 FPS.
- Visores 3D simples cercanos a 60 FPS.
- Escenas complejas con objetivo mínimo de 30 FPS
  mediante calidad adaptable.
- Respuesta inmediata de controles.
- Evitar tareas prolongadas en el hilo principal.
- Evitar bloqueos al seleccionar elementos.
- Evitar recargas provocadas por consumo excesivo de memoria.

Estos valores son objetivos de ingeniería.

No declarar su cumplimiento sin mediciones reales.

REQUISITOS OBLIGATORIOS

- Lazy loading de módulos.
- División de código.
- Importación dinámica de motores 3D.
- Carga bajo demanda de recursos.
- Reutilización de geometrías.
- Reutilización de materiales.
- InstancedMesh para objetos repetidos.
- Control de llamadas de dibujo.
- Compresión de texturas cuando proceda.
- Liberación de recursos GPU.
- Pausa del renderizado en segundo plano.
- Renderizado bajo demanda para escenas estáticas.
- Cancelación de animaciones desmontadas.
- Web Workers para cálculos intensivos.
- Cachés limitadas.
- Recuperación ante pérdida de contexto WebGL.

No mantener múltiples motores WebGL activos sin necesidad.

No renderizar 118 escenas tridimensionales simultáneamente
dentro de la tabla periódica.

Utilizar previsualizaciones ligeras y activar el visor
tridimensional completo únicamente al solicitarlo.

CALIDAD GRÁFICA

Implementar cuatro perfiles:

1. Automática.
2. Ahorro.
3. Equilibrada.
4. Alta.

Ajustar según rendimiento medido:

- Resolución del render.
- Device Pixel Ratio.
- Cantidad de partículas.
- Segmentación geométrica.
- Antialiasing.
- Sombras.
- Efectos de iluminación.
- Complejidad de materiales.

No reducir indiscriminadamente la resolución hasta generar
modelos borrosos o pixelados.

Separar la resolución del lienzo 3D de la resolución de
etiquetas y controles.

Las etiquetas científicas y el texto deberán mantenerse
nítidos independientemente de la calidad gráfica.

Implementar recuperación gradual de calidad después de
una interacción exigente cuando resulte apropiado.

Proporcionar alternativas bidimensionales si WebGL falla.

================================================================
23. EXPERIENCIA TÁCTIL Y ACCESIBILIDAD
================================================================

Implementar:

- Pinch to zoom.
- Rotación mediante arrastre.
- Desplazamiento con dos dedos cuando corresponda.
- Doble toque para centrar.
- Selección precisa.
- Botones táctiles cómodos.
- Soporte para orientación vertical y horizontal.
- Respeto de safe-area-insets.
- Compatibilidad con teclado externo.
- Navegación por teclado.
- Estados de foco visibles.
- Etiquetas ARIA.
- Compatibilidad con reducción de movimiento.
- Contraste adecuado.
- Escalado de texto.
- Alternativas textuales a gráficos.

Utilizar objetivos táctiles de aproximadamente 44 x 44
píxeles CSS para controles principales.

En la tabla periódica compacta, proporcionar ampliación,
selección asistida o vista accesible alternativa.

Evitar conflictos entre los gestos del visor 3D y el
desplazamiento general de la página.

No depender de hover para funciones esenciales.

No bloquear el zoom de accesibilidad del navegador.

================================================================
24. FUNCIONAMIENTO OFFLINE Y PWA
================================================================

Convertir ELEMENT X en una Progressive Web App instalable.

Implementar:

- manifest.webmanifest.
- Iconos originales.
- Iconos adaptativos cuando proceda.
- Apple touch icon.
- Service Worker.
- Pantalla de carga ligera.
- Modo standalone.
- Caché versionada.
- Actualización segura.
- Página de recuperación offline.

Crear un administrador de descargas.

Permitir descargar por separado:

- Base de datos química.
- Academia.
- Modelos moleculares.
- Fotografías.
- Simuladores.
- Recursos avanzados.

Mostrar:

- Tamaño de descarga.
- Progreso.
- Espacio estimado.
- Estado de disponibilidad offline.
- Eliminación de recursos opcionales.
- Avisos de almacenamiento insuficiente.

No almacenar indiscriminadamente archivos gigantes.

Comprobar el comportamiento cuando el navegador elimine
datos locales o no permita almacenamiento persistente.

Implementar actualizaciones sin borrar el progreso.

La aplicación deberá seguir funcionando al añadirla a la
pantalla de inicio del iPad o iPhone.

================================================================
25. PRUEBAS CIENTÍFICAS OBLIGATORIAS
================================================================

Crear pruebas automatizadas para comprobar:

- Existencia de 118 elementos.
- Números atómicos únicos del 1 al 118.
- Símbolos únicos.
- Correspondencia entre símbolos y nombres.
- Coherencia de configuraciones electrónicas.
- Conteo electrónico de átomos neutros.
- Iones compatibles.
- Validación de números cuánticos.
- Fórmulas químicas.
- Masas molares.
- Balanceo químico.
- Conversiones.
- Unidades.
- Cargas.
- Conservación de átomos.
- Casos límite.
- Entradas inválidas.
- Valores desconocidos.

CASOS DE PRUEBA MÍNIMOS

H2O ≈ 18.015 g/mol.

CO2 ≈ 44.01 g/mol.

NaCl ≈ 58.44 g/mol.

Ca(OH)2 ≈ 74.09 g/mol.

Al2(SO4)3 ≈ 342.15 g/mol.

Validar tolerancias según la tabla de masas utilizada.

Balanceo:

2H2 + O2 → 2H2O

4Fe + 3O2 → 2Fe2O3

CH4 + 2O2 → CO2 + 2H2O

2Al + 6HCl → 2AlCl3 + 3H2

Configuración electrónica de referencia:

H: 1s¹
He: 1s²
C: 1s² 2s² 2p²
Na: [Ne] 3s¹
Cr: [Ar] 3d⁵ 4s¹
Fe: [Ar] 3d⁶ 4s²
Cu: [Ar] 3d¹⁰ 4s¹

Agregar pruebas para excepciones, elementos pesados y
límites de los modelos.

No considerar correctos resultados únicamente porque la
interfaz funciona visualmente.

================================================================
26. PRUEBAS DE INTERFAZ Y CONTROL DE CALIDAD
================================================================

Probar como mínimo las siguientes resoluciones CSS:

- 320 × 568.
- 375 × 667.
- 390 × 844.
- 430 × 932.
- 768 × 1024.
- 820 × 1180.
- 1180 × 820.
- 1024 × 1366.
- 1366 × 768.
- 1440 × 900.
- 1920 × 1080.

Probar cuando el entorno lo permita:

- Chromium.
- WebKit.
- Firefox.
- Safari real cuando esté disponible.

Ejecutar pruebas de:

- Navegación.
- Diseño adaptable.
- Cambio de tema.
- Apertura de elementos.
- Búsqueda.
- Filtros.
- Comparaciones.
- Visores tridimensionales.
- Rotación.
- Cambio repetido de modelos.
- Calculadoras.
- Constructor molecular.
- Laboratorio.
- Exámenes.
- Guardado del progreso.
- Importación y exportación.
- Funcionamiento offline.
- Actualización del Service Worker.

Capturar imágenes de las principales pantallas.

Inspeccionarlas visualmente.

Corregir:

- Textos cortados.
- Superposiciones.
- Desbordamientos.
- Elementos ilegibles.
- Botones inaccesibles.
- Espacios vacíos injustificados.
- Errores de escala.
- Modelos fuera de cámara.
- Imágenes rotas.
- Pixelación excesiva.
- Errores de contraste.
- Controles que desaparecen.

No confundir la emulación de una pantalla de iPad con una
prueba ejecutada físicamente en un iPad A16.

Reportar explícitamente el entorno real de pruebas.

================================================================
27. PROHIBICIONES ABSOLUTAS DE IMPLEMENTACIÓN
================================================================

Queda prohibido entregar:

- Botones decorativos sin funcionalidad.
- Enlaces vacíos.
- Páginas sin implementar presentadas como completas.
- Contenido Lorem ipsum.
- Datos científicos inventados.
- Estadísticas simuladas presentadas como reales.
- Modelos 3D sustituidos silenciosamente por imágenes.
- Resultados químicos hardcodeados para aparentar cálculo.
- Formularios que no procesan información.
- Dependencias comerciales obligatorias.
- Claves privadas incorporadas al frontend.
- Recursos esenciales alojados en servidores temporales.
- Pantallas de carga infinitas.
- Errores de compilación.
- Importaciones inexistentes.
- Funciones que solamente escriben en consola.
- Simulaciones que ignoran los controles del usuario.
- Contenido duplicado para cumplir cuotas.
- Afirmaciones falsas sobre pruebas superadas.
- Afirmaciones falsas sobre publicación.
- Afirmaciones falsas sobre exactitud científica.

Si una funcionalidad está incompleta, documentar su estado
real y continuar trabajando en ella.

No ocultar funcionalidades pendientes dentro de interfaces
que aparenten estar terminadas.

================================================================
28. PLAN DE EJECUCIÓN OBLIGATORIO
================================================================

Organizar el desarrollo en las siguientes fases.

FASE 0. Auditoría
- Inspección del repositorio.
- Arquitectura.
- Dependencias.
- Identificación de restricciones.
- Plan detallado.

FASE 1. Fundación
- Proyecto.
- Sistema de diseño.
- Navegación.
- Temas.
- Persistencia.
- Diseño adaptable.

FASE 2. Motor químico
- Base de datos de 118 elementos.
- Validación.
- Unidades.
- Fórmulas.
- Fuentes.
- Pruebas científicas.

FASE 3. Tabla periódica
- Distribución completa.
- Fichas.
- Búsqueda.
- Filtros.
- Mapas de calor.
- Comparador.

FASE 4. Visualización 3D
- Motor gráfico.
- Átomos.
- Núcleos.
- Isótopos.
- Iones.
- Orbitales.
- Optimización.

FASE 5. Química molecular
- Constructor.
- Estructuras de Lewis.
- VSEPR.
- Biblioteca molecular.
- Redes cristalinas.

FASE 6. Herramientas
- Calculadoras.
- Balanceador.
- Nomenclatura.
- Procedimientos matemáticos.

FASE 7. Laboratorio
- Instrumentos.
- Motor de simulaciones.
- Experimentos.
- Gráficas.
- Validación.

FASE 8. Academia
- Lecciones.
- Preguntas.
- Ejercicios.
- Tarjetas.
- Evaluaciones.

FASE 9. Aplicaciones avanzadas
- Bioquímica.
- Medicina.
- Universo elemental.
- Historia.
- Simulador de temperatura.

FASE 10. Aprendizaje personalizado
- Tutor local.
- Juegos.
- Progreso.
- Repetición espaciada.

FASE 11. PWA
- Instalación.
- Caché.
- Descargas.
- Actualizaciones.
- Recuperación offline.

FASE 12. Auditoría integral
- Pruebas.
- Optimización.
- Accesibilidad.
- Revisión visual.
- Revisión científica.
- Corrección de errores.

FASE 13. Distribución
- Compilación final.
- Documentación.
- Preparación de GitHub Pages.
- Preparación de Cloudflare Pages.
- Verificación de despliegue si está autorizado.

Dentro de cada fase:

1. Implementar.
2. Ejecutar pruebas.
3. Inspeccionar resultados.
4. Corregir problemas.
5. Actualizar documentación.
6. Registrar avance.
7. Continuar automáticamente.

No detener el trabajo al completar una fase si existen
otras fases pendientes y el entorno permite continuar.

================================================================
29. SISTEMA DE CONTINUIDAD ENTRE SESIONES
================================================================

Este proyecto es de gran escala.

Mantener desde el primer momento los archivos:

- docs/PROGRESS.md
- docs/ROADMAP.md
- docs/KNOWN_ISSUES.md
- docs/DECISIONS.md
- docs/TEST_RESULTS.md
- docs/NEXT_STEPS.md

Registrar en cada fase:

- Funcionalidades completadas.
- Funcionalidades parciales.
- Funcionalidades pendientes.
- Archivos modificados.
- Pruebas ejecutadas.
- Resultados.
- Errores encontrados.
- Dependencias pendientes.
- Próxima acción concreta.

Utilizar estados:

[ ] Pendiente.
[~] En desarrollo.
[x] Implementado y verificado.
[!] Bloqueado.

Mantener una matriz de trazabilidad entre los requisitos
de este prompt y su implementación.

Registrar cantidades reales de:

- Elementos.
- Propiedades verificadas.
- Moléculas.
- Simulaciones.
- Lecciones.
- Preguntas.
- Ejercicios.
- Calculadoras.
- Juegos.
- Pruebas.

No utilizar porcentajes arbitrarios de progreso.

Si se aproxima un límite de ejecución:

- Guardar todos los cambios.
- Actualizar los archivos de continuidad.
- Registrar el último estado estable.
- Identificar el siguiente paso exacto.
- Evitar dejar una compilación rota.
- Mantener el trabajo recuperable.

Al iniciar una nueva sesión:

1. Leer la especificación original.
2. Leer los archivos de continuidad.
3. Inspeccionar el código existente.
4. Verificar el estado real del proyecto.
5. Retomar desde la primera tarea pendiente.
6. Evitar repetir trabajo terminado.
7. Continuar hasta completar los requisitos.

No asumir que existe capacidad de ejecución después
de un límite de uso o de sesión.

================================================================
30. PRESUPUESTOS DE RENDIMIENTO
================================================================

Establecer objetivos iniciales de ingeniería:

- JavaScript inicial comprimido inferior a 350 KiB,
  excluyendo módulos cargados bajo demanda.
- Recursos iniciales esenciales inferiores a 2 MiB cuando
  sea viable.
- Visores tridimensionales cargados dinámicamente.
- Imágenes en formatos modernos y tamaños adaptados.
- Evitar tareas superiores a 50 ms en interacciones comunes.
- CLS inferior a 0.1 en las vistas principales.
- LCP objetivo inferior a 2.5 segundos en condiciones
  de prueba documentadas.
- INP objetivo inferior a 200 ms con datos suficientes.

Medir y registrar:

- Tamaño de compilación.
- Tamaño de cada módulo.
- Tiempo de carga.
- Fotogramas por segundo.
- Llamadas de dibujo.
- Número de triángulos.
- Consumo de memoria cuando sea medible.
- Recursos gráficos activos.

Realizar una prueba de estrés cambiando repetidamente
entre elementos, orbitales y moléculas.

Comprobar que los recursos gráficos no crezcan
indefinidamente.

Si un presupuesto no se cumple:

1. Identificar la causa.
2. Optimizar.
3. Volver a medir.
4. Documentar el resultado.

No sacrificar exactitud científica para alcanzar un
presupuesto de rendimiento.

================================================================
31. PUBLICACIÓN Y DISTRIBUCIÓN
================================================================

Preparar el proyecto para un repositorio denominado:

element-x

Configurar correctamente:

- Vite base path.
- Rutas compatibles con subdirectorios.
- Recursos estáticos.
- Manifest.
- Service Worker.
- Iconos.
- Navegación directa.
- Recarga de páginas internas.

Generar un workflow de GitHub Actions para GitHub Pages.

El workflow deberá:

- Instalar dependencias.
- Verificar tipos.
- Ejecutar pruebas.
- Compilar.
- Preparar el artefacto.
- Desplegar únicamente cuando exista autorización y
  configuración compatible.

Comprobar que la aplicación funcione bajo:

/element-x/

Evitar rutas absolutas incorrectas que produzcan una
pantalla blanca en GitHub Pages.

Preparar también instrucciones para Cloudflare Pages.

Incluir en README.md:

- Descripción.
- Tecnologías.
- Requisitos.
- Instalación.
- Ejecución local.
- Compilación.
- Pruebas.
- Estructura del proyecto.
- Publicación.
- Instalación en iPad.
- Funcionamiento offline.
- Fuentes científicas.
- Licencias.
- Limitaciones conocidas.

Si existe acceso autorizado para publicar, verificar la
URL final mediante una carga real.

Si no existe acceso, entregar la compilación lista para
publicar y explicar el único paso pendiente.

No inventar una dirección web publicada.

================================================================
32. CRITERIOS DE ACEPTACIÓN FINAL
================================================================

La aplicación solo podrá considerarse completa cuando:

[ ] Los 118 elementos estén presentes.
[ ] Las fichas científicas estén implementadas.
[ ] La información tenga procedencia documentada.
[ ] Los datos desconocidos estén diferenciados.
[ ] Los mapas de calor funcionen.
[ ] El comparador funcione.
[ ] El atlas atómico sea interactivo.
[ ] Los modelos tridimensionales sean manipulables.
[ ] Los orbitales tengan fundamento matemático.
[ ] El constructor molecular funcione.
[ ] Las estructuras de Lewis sean operativas.
[ ] Existan al menos 60 estructuras moleculares verificadas.
[ ] Los 30 experimentos estén implementados.
[ ] Las 40 calculadoras funcionen.
[ ] La academia contenga las lecciones solicitadas.
[ ] Los ejercicios tengan soluciones.
[ ] El banco de preguntas esté disponible.
[ ] Los diez juegos sean funcionales.
[ ] El tutor local reconozca sus consultas compatibles.
[ ] El progreso persista después de recargar.
[ ] La exportación e importación funcionen.
[ ] La aplicación sea adaptable.
[ ] El modo oscuro funcione.
[ ] El modo claro funcione.
[ ] El modo offline haya sido comprobado.
[ ] La PWA esté configurada.
[ ] La compilación de producción sea correcta.
[ ] Las pruebas automatizadas hayan sido ejecutadas.
[ ] Las pantallas principales hayan sido inspeccionadas.
[ ] Los errores encontrados hayan sido corregidos o
    documentados honestamente.
[ ] La distribución esté preparada.
[ ] Exista documentación suficiente para continuar el
    desarrollo.

No marcar un requisito como completado si solamente existe
su interfaz visual.

No declarar que el proyecto está terminado mientras existan
requisitos obligatorios pendientes.

================================================================
33. INFORME DE ENTREGA
================================================================

Al finalizar, entregar un informe en español con:

1. Resumen del trabajo realizado.
2. Arquitectura implementada.
3. Funcionalidades terminadas.
4. Funcionalidades parciales.
5. Cantidades reales de contenido.
6. Fuentes científicas utilizadas.
7. Pruebas ejecutadas y resultados.
8. Navegadores probados.
9. Dispositivos reales y emulados.
10. Rendimiento medido.
11. Tamaño de la aplicación.
12. Limitaciones técnicas.
13. Limitaciones científicas.
14. Errores pendientes.
15. Instrucciones de ejecución.
16. Instrucciones de instalación en iPad.
17. Estado de publicación.
18. URL verificada cuando exista.
19. Ubicación del código fuente.
20. Recomendaciones de mantenimiento.

================================================================
34. ORDEN FINAL DE EJECUCIÓN
================================================================

Comienza ahora el desarrollo integral de ELEMENT X.

Tienes autorización para tomar decisiones técnicas ordinarias
dentro del proyecto, crear archivos, instalar dependencias
compatibles, reorganizar módulos, ejecutar pruebas y corregir
errores dentro del alcance autorizado.

Utiliza todas las herramientas de desarrollo disponibles
que sean pertinentes.

Prioriza en este orden:

1. Exactitud científica.
2. Funcionalidad real.
3. Estabilidad.
4. Rendimiento.
5. Experiencia táctil.
6. Calidad visual.
7. Profundidad educativa.
8. Amplitud de contenido.

No reduzcas silenciosamente el alcance.

No abandones módulos complejos por comodidad.

No sustituyas cálculos científicos por animaciones decorativas.

No consideres que una aplicación bonita es suficiente
si sus herramientas no funcionan.

Inspecciona continuamente tu propio trabajo.

Detecta errores.
Corrige errores.
Comprueba resultados.
Optimiza los recursos.
Documenta el progreso.
Continúa con la siguiente tarea pendiente.

El resultado debe ser una plataforma educativa de química
que pueda utilizar diariamente un estudiante desde un iPad,
sin suscripciones y sin depender de una conexión permanente.

ELEMENT X debe ser científicamente responsable, visualmente
memorable, técnicamente sólida y genuinamente útil para
aprender química.

INICIA LA IMPLEMENTACIÓN AHORA.