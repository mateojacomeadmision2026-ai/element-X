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
      </ul>
      <p>
        Para instalar, abre en Safari, pulsa Compartir y elige Añadir a pantalla de inicio. Abre la app
        instalada con conexión antes de utilizarla sin red.
      </p>
    </section>
  )
}
