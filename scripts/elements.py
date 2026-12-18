"""Importa un conjunto congelado de datos desde el directorio indicado. Véase SCIENTIFIC_SOURCES."""
from pathlib import Path
import html
import json
import re
import sqlite3
import sys

source = Path(sys.argv[1])
db = sqlite3.connect(source / 'elements.db')
db.row_factory = sqlite3.Row
names = """Hidrógeno Helio
Litio Berilio Boro Carbono Nitrógeno Oxígeno Flúor Neón
Sodio Magnesio Aluminio Silicio Fósforo Azufre Cloro Argón
Potasio Calcio Escandio Titanio Vanadio Cromo Manganeso Hierro Cobalto Níquel Cobre Zinc Galio Germanio Arsénico Selenio Bromo Criptón
Rubidio Estroncio Itrio Circonio Niobio Molibdeno Tecnecio Rutenio Rodio Paladio Plata Cadmio Indio Estaño Antimonio Telurio Yodo Xenón
Cesio Bario Lantano Cerio Praseodimio Neodimio Prometio Samario Europio Gadolinio Terbio Disprosio Holmio Erbio Tulio Iterbio Lutecio
Hafnio Tántalo Wolframio Renio Osmio Iridio Platino Oro Mercurio Talio Plomo Bismuto Polonio Astato Radón
Francio Radio Actinio Torio Protactinio Uranio Neptunio Plutonio Americio Curio Berkelio Californio Einstenio Fermio Mendelevio Nobelio Lawrencio
Rutherfordio Dubnio Seaborgio Bohrio Hassio Meitnerio Darmstatio Roentgenio Copernicio Nihonio Flerovio Moscovio Livermorio Teneso Oganesón""".split()
assert len(names) == 118
# Núclidos de referencia elegidos explícitamente. No son pesos atómicos.
reference = dict(zip('Tc Pm Po At Rn Fr Ra Ac Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(),
    [97,145,209,210,222,223,226,227,237,244,243,247,247,251,252,257,258,259,266,267,268,269,270,269,277,281,282,285,286,289,290,293,294,294],strict=True))

def weights(filename):
    raw = (source / filename).read_text(encoding='utf8', errors='replace')
    rows = [re.findall('<td[^>]*>(.*?)</td>', r) for r in raw.split('</tr>')]
    return {r[1]: ''.join(html.unescape(r[3]).split()).replace('—','') for r in rows if len(r)>=4 and r[0].isdigit()}

full, abr = weights('ciaaw.html'), weights('abr.html')
pub = json.loads((source / 'pub.json').read_text())['Table']
out = []
for e in db.execute('select * from elements order by atomic_number'):
    z,s = e['atomic_number'],e['symbol']
    p = dict(zip(pub['Columns']['Column'],pub['Row'][z-1]['Cell']))
    assert int(p['AtomicNumber']) == z and s == p['Symbol']
    assert bool(abr[s]) != (s in reference)
    mass,_,unc = abr[s].partition('±')
    phase = db.execute('''select * from phasetransitions where atomic_number=?
        and (allotrope is null or allotrope!='red') and is_transition is null''',(z,)).fetchone()
    def transition(key):
        if not phase or phase['is_sublimation_point'] or z in [85,87] or z>=99: return None
        v = phase[key]
        return round(v,4) if v else None
    ie = db.execute('select * from ionizationenergies where atomic_number=? and ion_charge=0',(z,)).fetchone()
    isotopes = []
    for i in db.execute('''select * from isotopes where atomic_number=? and
        (abundance>0 or mass_number=? or (atomic_number,mass_number) in ((1,3),(6,14),(27,60),(53,131)))
        order by mass_number''',(z,reference.get(s))):
        half = f"{i['half_life']:g} {i['half_life_unit']}" if i['half_life'] else None
        isotopes.append(dict(a=i['mass_number'],abundance=i['abundance'],half=half,radioactive=bool(i['is_radioactive'])))
    assert isotopes, s
    state = {'Solid':'Sólido','Liquid':'Líquido','Gas':'Gas'}.get(p['StandardState'],'Sin datos') if z not in [85,87] and z<99 else 'Sin datos'
    out.append(dict(z=z,symbol=s,name=names[z-1],english=e['name'],period=e['period'],group=e['group_id'],block=e['block'],
        weight=full[s] or None,mass=float(mass) if mass else None,uncertainty=unc or None,ref=reference.get(s),
        config=e['electronic_configuration'],isotopes=isotopes,state=state,
        oxidation=p['OxidationStates'] if z<104 and p['OxidationStates'] else None,year=p['YearDiscovered'] or None,
        radius=e['atomic_radius'],covalent=e['covalent_radius_cordero'],electronegativity=e['en_pauling'],
        affinity=round(e['electron_affinity'],6) if e['electron_affinity'] and e['electron_affinity']>0 and z<99 else None,
        density=round(e['density'],9) if state!='Sin datos' else None,
        thermal=e['thermal_conductivity'],crust=e['abundance_crust'],
        melting=transition('melting_point'),boiling=transition('boiling_point'),
        ionization=round(ie['ionization_energy'],6) if ie and ie['ionization_energy'] else None,
        ionType=('Teórica' if ie['is_theoretical'] else 'Semiempírica' if ie['is_semi_empirical'] else 'Tabulada') if ie else None))
Path('src/data/elements.json').write_text('[\n'+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in out)+'\n]\n')
for k in out[0]:
    print(k,sum(e[k] is not None for e in out))
print('isotopes',sum(len(e['isotopes']) for e in out))
