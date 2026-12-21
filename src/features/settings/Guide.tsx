export default function Guide() {
  return (
    <section className="reading">
      <h3>Explora la materia. Comprende el universo.</h3>
      <p>
        Toca una casilla para abrir su ficha y la estrella para guardar el elemento. En la tabla puedes
        moverte con las flechas, abrir con Intro y cerrar con Esc. Usa ⌘ K o Ctrl K para buscar.
      </p>
      <p>
        El número superior es el número atómico Z. Los decimales inferiores, si hay espacio, son pesos
        atómicos relativos abreviados. Un entero entre corchetes identifica un isótopo de referencia. La
        vista Lista ofrece botones más grandes.
      </p>
      <h3>Compara y filtra</h3>
      <p>
        Pulsa los colores de la leyenda para reunir categorías. Combínalas con los filtros de grupo,
        período y estado. En Familias también puedes elegir mapas de propiedades. Las rayas indican datos
        ausentes.
      </p>
      <p>
        El modelo de estados usa transiciones a 1 atm. Ignora ionización, mezclas y transformaciones
        entre alótropos. En carbono y arsénico se omite la extrapolación por sublimación. A 25 °C se usa
        el estado tabulado.
      </p>
      <h3>Del átomo al orbital</h3>
      <p>
        En Estructura, toca un subnivel para ver su análogo en hidrógeno. Practica la configuración
        colocando flechas en las cajas. En Orbitales puedes fijar una vista con Comparar y ajustar la
        segunda. Las figuras se encuadran por separado. Compara las distancias en la gráfica radial.
      </p>
      <p>
        En el Atlas 3D, el botón Rendimiento muestra los FPS durante la animación, el tamaño real del
        lienzo y las llamadas de dibujo. Solo núcleo permite explorar el corte y la transparencia.
      </p>
      <h3>Moléculas y galerías</h3>
      <p>
        En Moléculas abre Biblioteca y elige VSEPR para explorar diez formas. Toca un átomo para estudiar
        su entorno. Con Nuevo, añade C y pulsa Completar H para crear metano. Guarda antes de salir.
        Archivo permite intercambiar un modelo en JSON o exportar SDF.
      </p>
      <p>
        Las fotos acreditadas proceden de{' '}
        <a href="https://images-of-elements.com/" target="_blank" rel="noreferrer">
          Images of Chemical Elements
        </a>
        . Se descargan al abrirlas. La sección Galería permite guardarlas todas con conexión. Consulta
        los{' '}
        <a href="./gallery-credits.txt" target="_blank" rel="noreferrer">
          créditos por archivo
        </a>
        .
      </p>
      <h3>Calculadoras científicas</h3>
      <p>
        En <a href="#calculos">Cálculos</a> hay 40 herramientas. Busca por nombre o elige una en la lista
        por temas. En vertical usa el selector superior. En{' '}
        <a href="#calculos/limitante">Reactivo limitante</a>, escribe la ecuación sin coeficientes y las
        cantidades separadas por espacios en el mismo orden. Comprueba la ecuación y los pasos del
        cálculo.
      </p>
      <p>
        En <a href="#calculos/unidades">Unidades</a> elige primero la magnitud. En temperaturas distingue
        valores absolutos de diferencias. Para <a href="#calculos/ph">pH</a> usa la concentración del ion
        en equilibrio. El historial conserva los datos con las unidades utilizadas al pulsar Calcular.
      </p>
      <h3>Laboratorio virtual</h3>
      <p>
        Las 30 prácticas se agrupan por tema. Prueba <a href="#laboratorio/saturacion">Saturación</a> y
        enfría KCl. En <a href="#laboratorio/concentracion">Cambios de concentración</a> mueve el nivel
        del segundo vaso. Anota el estado y pulsa Calcular lectura en el cuaderno para comprobar la
        molaridad.
      </p>
      <p>
        En <a href="#laboratorio/ph">Escala de pH</a> compara diluciones sucesivas con una muestra
        neutra. En <a href="#laboratorio/neutralizacion">Neutralización</a> prueba los dos lados de la
        equivalencia y en <a href="#laboratorio/indicadores">Indicadores</a> guarda un color de
        referencia y cambia el pH.
      </p>
      <p>
        En <a href="#laboratorio">Prácticas</a>, elige un experimento y arrastra el instrumento o usa los
        controles. Pulsa Anotar para comparar resultados en el cuaderno. Recupera una lectura para
        repetirla o descarga el CSV. La copia del perfil incluye el cuaderno.
      </p>
      <p>
        En <a href="#laboratorio/precipitacion">Precipitación</a>, arrastra el nivel de la probeta. En{' '}
        <a href="#laboratorio/masa">Conservación de la masa</a>, compara las dos lecturas de la balanza
        con el mismo avance. En <a href="#laboratorio/conductividad">Conductividad</a>, mueve las placas
        o el termómetro. Puedes tocar las gráficas para probar otros valores.
      </p>
      <p>
        En <a href="#laboratorio/estados">Cambios de estado</a>, compara fusión y solidificación. Usa el
        cronómetro en la <a href="#laboratorio/calentamiento">curva de calentamiento</a> y toca cada
        tramo para estudiarlo. En <a href="#laboratorio/calorimetria">Calorimetría</a>, arrastra el
        termómetro de la muestra para cambiar el sentido del flujo de calor.
      </p>
      <p>
        Compara las reacciones <a href="#laboratorio/exotermicas">exotérmicas</a> y{' '}
        <a href="#laboratorio/endotermicas">endotérmicas</a> con Invertir reacción. En{' '}
        <a href="#laboratorio/velocidad">Velocidad</a> usa el reloj y pulsa Tres órdenes para comparar
        las curvas. En <a href="#laboratorio/activacion">Arrhenius</a> elige dos datos para ajustar la
        pendiente.
      </p>
      <p>
        Prueba las dos rutas de <a href="#laboratorio/catalizadores">Catálisis</a>, compara los flujos de{' '}
        <a href="#laboratorio/equilibrio">Equilibrio químico</a> y comprime el gas en{' '}
        <a href="#laboratorio/lechatelier">Le Châtelier</a>. Estas prácticas permiten descargar los
        puntos de la gráfica elegida.
      </p>
      <p>
        En <a href="#laboratorio/redox">Redox</a> sigue la transferencia de electrones. Pulsa Ver pila
        para abrir el mismo par en <a href="#laboratorio/pilas">Pilas</a>. En{' '}
        <a href="#laboratorio/difusion">Difusión</a> mueve la sonda y en{' '}
        <a href="#laboratorio/osmosis">Ósmosis</a> compensa la presión.
      </p>
      <p>
        Compara las leyes de <a href="#laboratorio/boyle">Boyle</a>,{' '}
        <a href="#laboratorio/charles">Charles</a>, <a href="#laboratorio/gaylussac">Gay-Lussac</a> y{' '}
        <a href="#laboratorio/avogadro">Avogadro</a>. Los botones Mitad y Doble se refieren al mismo
        estado inicial.
      </p>
      <p>
        En <a href="#lewis">Lewis y resonancia</a>, prueba NO3- o CO3^2- y avanza hasta el paso 7.
        Compara los dibujos con el híbrido. Para estudiar sales, abre <a href="#redes">Redes iónicas</a>{' '}
        y selecciona el entorno de cada ion.
      </p>
      <h3>Convenciones y fuentes</h3>
      <p>
        Se sitúan La y Ac en el grupo 3 y se separan las series 57–71 y 89–103. Otros esquemas colocan Lu
        y Lr en el grupo 3. El grupo 12 se agrupa visualmente con los metales de transición. Las
        categorías de Po, At y los superpesados dependen de la convención.
      </p>
      <p>
        Los esquemas atómicos son didácticos. Las trayectorias circulares y el tamaño del núcleo no
        reproducen la distribución cuántica real.
      </p>
      <ul>
        <li>
          <a href="https://ciaaw.org/atomic-weights.htm" target="_blank" rel="noreferrer">
            CIAAW 2024
          </a>{' '}
          · Pesos atómicos estándar e intervalos.
        </li>
        <li>
          <a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/" target="_blank" rel="noreferrer">
            PubChem
          </a>{' '}
          · Estados, oxidación y fechas de referencia.
        </li>
        <li>
          <a href="https://pypi.org/project/mendeleev/1.4.0/" target="_blank" rel="noreferrer">
            Mendeleev 1.4.0
          </a>{' '}
          · Configuraciones, isótopos y propiedades tabuladas.
        </li>
        <li>
          <a href="https://periodic-table.rsc.org/" target="_blank" rel="noreferrer">
            Royal Society of Chemistry
          </a>{' '}
          · Nombres y aplicaciones.
        </li>
        <li>
          <a href="https://dlmf.nist.gov/18.39" target="_blank" rel="noreferrer">
            NIST DLMF
          </a>{' '}
          · Modelo de hidrógeno.
        </li>
      </ul>
      <p>
        Para instalar, abre en Safari, pulsa Compartir y elige Añadir a pantalla de inicio. Abre la app
        instalada con conexión antes de utilizarla sin red.
      </p>
    </section>
  )
}
