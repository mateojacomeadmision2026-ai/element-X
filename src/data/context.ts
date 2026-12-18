// Notas editoriales breves. Las etimologías se refieren al nombre internacional
// o, cuando se indica, al símbolo. Ver docs/SCIENTIFIC_SOURCES.md.
const research = 'Se estudia en investigación básica. No se conoce una aplicación comercial.'
export const context: Record<string, [string, string]> = {
  H: [
    'Del griego, «formador de agua».',
    'El hidrógeno se emplea en la fabricación de amoníaco para fertilizantes.',
  ],
  He: [
    'Helios, el Sol en griego. Su firma espectral se detectó primero en la luz solar.',
    'El helio líquido enfría imanes superconductores en equipos de resonancia magnética.',
  ],
  Li: [
    'Del griego lithos, piedra.',
    'Los iones Li⁺ se desplazan entre los electrodos de muchas baterías recargables.',
  ],
  Be: [
    'Del nombre griego del berilo.',
    'Las aleaciones de cobre y berilio se usan en resortes de precisión.',
  ],
  B: [
    'Del nombre árabe del bórax.',
    'El óxido de boro forma parte del vidrio de borosilicato, resistente a cambios de temperatura.',
  ],
  C: [
    'Del latín carbo, carbón.',
    'El grafito conduce la electricidad y se utiliza en electrodos. El diamante se usa en herramientas de corte.',
  ],
  N: [
    'Del griego, «formador de nitro».',
    'El N₂ es materia prima del amoníaco. El nitrógeno líquido se utiliza como refrigerante.',
  ],
  O: [
    'Del griego, «formador de ácidos», por una antigua hipótesis de Lavoisier.',
    'En siderurgia, el oxígeno facilita la eliminación del exceso de carbono del hierro fundido. También tiene uso médico.',
  ],
  F: [
    'Del latín fluere, fluir.',
    'Algunas pastas dentales contienen fluoruros que ayudan a prevenir las caries.',
  ],
  Ne: [
    'Del griego neos, nuevo.',
    'Una descarga eléctrica en neón produce la luz roja anaranjada de algunos anuncios.',
  ],
  Na: [
    'El nombre inglés sodium procede de soda. El símbolo Na alude a natrium.',
    'El cloruro de sodio es la sal común. El sodio metálico también se utiliza para transferir calor.',
  ],
  Mg: [
    'Magnesia, región de Grecia.',
    'Forma aleaciones ligeras con aluminio. En la clorofila hay un ion de magnesio central.',
  ],
  Al: [
    'Del latín alumen, alumbre.',
    'Su baja densidad favorece su uso en transporte, envases y estructuras.',
  ],
  Si: [
    'Del latín silex, pedernal.',
    'El silicio de alta pureza forma la base de circuitos integrados y células solares.',
  ],
  P: [
    'Del griego, «portador de luz».',
    'Los fosfatos aportan fósforo a fertilizantes. También forman parte del ADN.',
  ],
  S: ['El símbolo S remite al latín sulfur.', 'El azufre se utiliza en la vulcanización del caucho.'],
  Cl: [
    'Del griego chloros, amarillo verdoso.',
    'Los compuestos de cloro se usan para desinfectar agua y fabricar PVC.',
  ],
  Ar: [
    'Del griego argos, inactivo.',
    'Protege al metal caliente del contacto con el aire durante la soldadura.',
  ],
  K: [
    'Potassium alude a la potasa. K procede de kalium.',
    'Las sales de potasio son nutrientes habituales en fertilizantes agrícolas.',
  ],
  Ca: ['Del latín calx, cal.', 'La piedra caliza, rica en CaCO₃, es materia prima del cemento.'],
  Sc: [
    'Scandia, nombre latino de Escandinavia.',
    'Pequeñas adiciones de escandio refuerzan algunas aleaciones de aluminio.',
  ],
  Ti: [
    'Los titanes de la mitología griega.',
    'Las aleaciones de titanio combinan resistencia y baja densidad en aeronaves e implantes.',
  ],
  V: [
    'Vanadis, nombre de la diosa nórdica Freyja.',
    'Se añade a aceros para mejorar su resistencia mecánica.',
  ],
  Cr: [
    'Del griego chroma, color, por sus compuestos coloreados.',
    'El cromo permite que se forme una capa protectora en el acero inoxidable.',
  ],
  Mn: [
    'Su etimología se relaciona con la magnesia negra. El origen exacto es discutido.',
    'El MnO₂ se usa en pilas alcalinas. El manganeso también forma parte de numerosos aceros.',
  ],
  Fe: [
    'El símbolo Fe deriva del latín ferrum.',
    'El acero es una aleación de hierro y carbono. En la hemoglobina, el hierro permite unir oxígeno de forma reversible.',
  ],
  Co: ['Del alemán Kobold, duende.', 'Las aleaciones con cobalto se emplean en imanes permanentes.'],
  Ni: [
    'Del alemán Kupfernickel, antiguo nombre de un mineral.',
    'Se emplea en recubrimientos y aceros resistentes a la corrosión.',
  ],
  Cu: [
    'El símbolo procede del latín cuprum, relacionado con Chipre.',
    'Su alta conductividad eléctrica permite fabricar cables y bobinas.',
  ],
  Zn: ['Del alemán Zink.', 'El galvanizado protege el acero con una capa de zinc.'],
  Ga: [
    'Gallia, nombre latino de Francia.',
    'El arseniuro de galio es un semiconductor utilizado en optoelectrónica.',
  ],
  Ge: [
    'Germania, nombre latino de Alemania.',
    'Sus compuestos se usan en fibras ópticas. El germanio también es semiconductor.',
  ],
  As: [
    'Se relaciona con arsenikon, nombre griego del oropimente.',
    'El arseniuro de galio se utiliza en dispositivos semiconductores.',
  ],
  Se: ['Selene, la Luna en griego.', 'Se emplea en la industria del vidrio para ajustar su color.'],
  Br: [
    'Del griego bromos, hedor.',
    'El bromuro de plata se ha utilizado en emulsiones fotográficas sensibles a la luz.',
  ],
  Kr: [
    'Del griego kryptos, oculto.',
    'Se utiliza como gas de relleno en ciertas lámparas y ventanas aislantes.',
  ],
  Rb: [
    'Del latín rubidus, rojo intenso, por sus líneas espectrales.',
    'Las transiciones del rubidio sirven de referencia en relojes atómicos.',
  ],
  Sr: [
    'Strontian, localidad de Escocia.',
    'Algunas sales de estroncio producen un color rojo intenso en pirotecnia.',
  ],
  Y: [
    'Ytterby, localidad sueca.',
    'El itrio interviene en cristales para láseres y materiales luminiscentes.',
  ],
  Zr: [
    'Del persa zargun, de color dorado.',
    'La zirconia es una cerámica resistente usada en odontología.',
  ],
  Nb: [
    'Níobe, hija de Tántalo en la mitología griega.',
    'Las aleaciones de niobio y titanio forman imanes superconductores.',
  ],
  Mo: [
    'Del griego molybdos, plomo.',
    'Se añade a aceros para aumentar su resistencia a altas temperaturas.',
  ],
  Tc: [
    'Del griego technetos, artificial.',
    'El tecnecio-99m, un estado nuclear metaestable, se utiliza en diagnóstico por imagen.',
  ],
  Ru: [
    'Ruthenia, nombre latino asociado a Rusia.',
    'Se utiliza en contactos eléctricos y resistencias de película gruesa.',
  ],
  Rh: [
    'Del griego rhodon, rosa.',
    'En catalizadores de automóviles ayuda a reducir los óxidos de nitrógeno.',
  ],
  Pd: [
    'El asteroide Palas.',
    'Participa en catalizadores que convierten contaminantes de los gases de escape.',
  ],
  Ag: [
    'El símbolo Ag alude al latín argentum.',
    'Se emplea en contactos eléctricos, joyería y espejos.',
  ],
  Cd: [
    'Del latín cadmia, nombre antiguo de la calamina.',
    'Se ha usado en baterías de níquel y cadmio. Su toxicidad limita su empleo.',
  ],
  In: [
    'Por la línea de color índigo de su espectro.',
    'El óxido de indio y estaño es un conductor transparente usado en pantallas.',
  ],
  Sn: [
    'El símbolo Sn procede del latín stannum.',
    'Se usa para recubrir acero en envases de hojalata y en soldaduras.',
  ],
  Sb: [
    'El símbolo deriva del latín stibium.',
    'Algunos de sus compuestos se utilizan en semiconductores.',
  ],
  Te: ['Del latín tellus, Tierra.', 'Se combina con cadmio en células solares de película delgada.'],
  I: [
    'Del griego iodes, violeta, por el color del vapor.',
    'Los yoduros y yodatos de la sal yodada aportan yodo para las hormonas tiroideas.',
  ],
  Xe: [
    'Del griego xenos, extraño.',
    'Se utiliza en lámparas de destello y propulsores iónicos espaciales.',
  ],
  Cs: [
    'Del latín caesius, azul celeste, por sus líneas espectrales.',
    'Una transición del cesio-133 define el segundo del Sistema Internacional.',
  ],
  Ba: [
    'Del griego barys, pesado.',
    'El sulfato de bario se utiliza como contraste en radiografías del aparato digestivo.',
  ],
  La: [
    'Del griego lanthanein, pasar inadvertido.',
    'Sus compuestos se usan en vidrios ópticos de alto índice de refracción.',
  ],
  Ce: ['Ceres, cuerpo del cinturón de asteroides.', 'El óxido de cerio se usa para pulir vidrio.'],
  Pr: [
    'Del griego, «gemelo verde».',
    'Forma parte de aleaciones con magnesio utilizadas en motores de aviación.',
  ],
  Nd: [
    'Del griego, «nuevo gemelo».',
    'Los imanes de neodimio, hierro y boro se usan en motores y altavoces.',
  ],
  Pm: [
    'Prometeo, figura de la mitología griega.',
    'Se ha utilizado en baterías especiales que aprovechan la desintegración radiactiva.',
  ],
  Sm: [
    'Por la samarskita, mineral en el que se identificó.',
    'Los imanes de samario y cobalto conservan su magnetismo a altas temperaturas.',
  ],
  Eu: [
    'En honor a Europa.',
    'Sus compuestos luminiscentes permiten verificar marcas de seguridad en billetes.',
  ],
  Gd: [
    'En honor al químico Johan Gadolin.',
    'Ciertos complejos de gadolinio se usan como agentes de contraste en resonancia magnética.',
  ],
  Tb: [
    'Ytterby, localidad sueca.',
    'Sus compuestos proporcionan emisión verde en materiales luminiscentes.',
  ],
  Dy: [
    'Del griego dysprositos, difícil de obtener.',
    'En ciertos imanes mejora la resistencia a la desmagnetización en caliente.',
  ],
  Ho: ['Holmia, nombre latino de Estocolmo.', 'El holmio se emplea en algunos láseres de uso médico.'],
  Er: [
    'Ytterby, localidad sueca.',
    'Las fibras ópticas dopadas con erbio amplifican señales de telecomunicaciones.',
  ],
  Tm: [
    'Thule, antiguo nombre asociado al extremo norte de Europa.',
    'Se ha empleado como fuente de radiación en equipos portátiles de rayos X.',
  ],
  Yb: ['Ytterby, localidad sueca.', 'El iterbio se utiliza en láseres de fibra óptica.'],
  Lu: [
    'Lutetia, nombre romano de París.',
    'Algunos compuestos de lutecio catalizan procesos de refinado de petróleo.',
  ],
  Hf: [
    'Hafnia, nombre latino de Copenhague.',
    'Su capacidad de absorber neutrones permite usarlo en barras de control de reactores.',
  ],
  Ta: ['Tántalo, figura de la mitología griega.', 'Se emplea en condensadores electrónicos compactos.'],
  W: [
    'Tungsten procede del sueco tung sten, piedra pesada. La W corresponde a wolfram.',
    'Su elevado punto de fusión permitió usarlo en filamentos de lámparas incandescentes.',
  ],
  Re: ['Rhenus, nombre latino del Rin.', 'Se utiliza en superaleaciones para turbinas de aviación.'],
  Os: ['Del griego osme, olor.', 'Se combina con otros metales para obtener aleaciones muy duras.'],
  Ir: ['Iris, diosa griega del arcoíris.', 'Resiste la corrosión y se usa en electrodos de bujías.'],
  Pt: [
    'Del español platina, diminutivo de plata.',
    'Se usa en joyería y como catalizador en sistemas de escape.',
  ],
  Au: [
    'El símbolo Au procede del latín aurum.',
    'Su resistencia a la oxidación favorece su uso en conectores electrónicos.',
  ],
  Hg: [
    'Por el planeta Mercurio.',
    'Se usó en termómetros y barómetros. Su toxicidad ha impulsado la sustitución de estos instrumentos.',
  ],
  Tl: [
    'Del griego thallos, brote verde, por una línea de su espectro.',
    'Se utiliza en algunos detectores de radiación, como los cristales de yoduro de sodio activados con talio.',
  ],
  Pb: [
    'El símbolo Pb procede del latín plumbum.',
    'Las baterías de plomo y ácido se usan en el arranque de automóviles.',
  ],
  Bi: [
    'Del alemán Wismut, de etimología discutida.',
    'Forma aleaciones de bajo punto de fusión que se usan en dispositivos de seguridad térmica.',
  ],
  Po: [
    'Polonia, país natal de Marie Curie.',
    'Se ha utilizado en dispositivos para eliminar electricidad estática.',
  ],
  At: [
    'Del griego astatos, inestable.',
    'El astato-211 se investiga en terapias dirigidas con partículas alfa.',
  ],
  Rn: [
    'Recibió su nombre por el radio, del que procede por desintegración.',
    'Se mide en edificios para evaluar la exposición a radiación natural.',
  ],
  Fr: ['En honor a Francia.', research],
  Ra: [
    'Del latín radius, rayo.',
    'Se ha empleado en radioterapia. Su radiactividad limita sus aplicaciones.',
  ],
  Ac: [
    'Del griego aktinos, rayo.',
    'El actinio-225 se investiga en terapias dirigidas con partículas alfa.',
  ],
  Th: [
    'Thor, dios de la mitología nórdica.',
    'Se ha añadido a aleaciones de magnesio para mejorar su comportamiento en caliente.',
  ],
  Pa: ['Del griego protos, primero, y actinio, al que precede en una cadena radiactiva.', research],
  U: [
    'Por el planeta Urano.',
    'Algunos óxidos de uranio se usan como combustible en centrales nucleares.',
  ],
  Np: ['Por el planeta Neptuno.', research],
  Pu: ['Por Plutón.', 'El calor del plutonio-238 alimenta generadores eléctricos de sondas espaciales.'],
  Am: ['Por América.', 'Algunos detectores de humo por ionización contienen americio-241.'],
  Cm: [
    'En honor a Marie y Pierre Curie.',
    'El curio se ha utilizado en instrumentos de análisis de rocas en misiones espaciales.',
  ],
  Bk: ['Berkeley, ciudad de California.', research],
  Cf: [
    'Por California y su universidad.',
    'Se usa como fuente de neutrones en instrumentos de análisis de materiales.',
  ],
  Es: ['En honor a Albert Einstein.', research],
  Fm: ['En honor a Enrico Fermi.', research],
  Md: ['En honor a Dmitri Mendeléyev.', research],
  No: ['En honor a Alfred Nobel.', research],
  Lr: ['En honor a Ernest O. Lawrence.', research],
  Rf: ['En honor a Ernest Rutherford.', research],
  Db: ['Dubná, ciudad de Rusia.', research],
  Sg: ['En honor a Glenn T. Seaborg.', research],
  Bh: ['En honor a Niels Bohr.', research],
  Hs: ['Hesse, estado de Alemania.', research],
  Mt: ['En honor a Lise Meitner.', research],
  Ds: ['Darmstadt, ciudad de Alemania.', research],
  Rg: ['En honor a Wilhelm C. Röntgen.', research],
  Cn: ['En honor a Nicolás Copérnico.', research],
  Nh: ['Nihon, nombre japonés de Japón.', research],
  Fl: ['Por el Laboratorio Fliórov de Reacciones Nucleares, en Dubná.', research],
  Mc: ['Por la región de Moscú.', research],
  Lv: ['Por el Laboratorio Nacional Lawrence Livermore.', research],
  Ts: ['Por Tennessee, estado de Estados Unidos.', research],
  Og: ['En honor al físico Yuri Oganesián.', research],
}
