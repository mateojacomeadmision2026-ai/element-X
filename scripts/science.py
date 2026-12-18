"""Añade propiedades de Mendeleev 1.4.0 a los registros seleccionados por elements.py."""
import hashlib
import json
from pathlib import Path
import sqlite3
import sys

data = Path(__file__).resolve().parents[1] / 'src/data'
db_path = Path(sys.argv[1]) / 'elements.db'
if hashlib.sha256(db_path.read_bytes()).hexdigest() != '8a6312b57603e22c58ab28005bb8cacfbff721bc859eea8ddc2b784c17ffd717':
    raise ValueError('Revisa la versión de elements.db')
db = sqlite3.connect(f'file:{db_path}?mode=ro', uri=True)
output = []
for element in json.loads((data / 'elements.json').read_text()):
    z = element['z']
    symbol, heat = db.execute('SELECT symbol,specific_heat_capacity FROM elements WHERE atomic_number=?', (z,)).fetchone()
    assert symbol == element['symbol']
    energies = []
    for charge, energy, error, semi, theory in db.execute("""
        SELECT ion_charge,ionization_energy,uncertainty,is_semi_empirical,is_theoretical
        FROM ionizationenergies WHERE atomic_number=? AND ion_charge<4
        AND ionization_energy IS NOT NULL ORDER BY ion_charge
    """, (z,)):
        kind = 'Teórica' if theory else 'Semiempírica' if semi else 'Tabulada'
        energies.append(dict(charge=charge, energy=energy, error=error, kind=kind))
    isotopes = []
    for iso in element['isotopes']:
        a = iso['a']
        i, mass, error, abundance_error = db.execute("""
            SELECT id,mass,mass_uncertainty,abundance_uncertainty
            FROM isotopes WHERE atomic_number=? AND mass_number=?
        """, (z, a)).fetchone()
        # No inferir intensidades de las mantisas de la base. Omitir límites superiores.
        modes = [row[0] for row in db.execute("""
            SELECT mode FROM isotopedecaymodes WHERE isotope_id=?
            AND coalesce(is_allowed_not_observed,0)=0 AND relation IN ('=','~')
            ORDER BY id
        """, (i,))] if iso['radioactive'] else []
        isotopes.append(dict(a=a,mass=mass,error=error,abundanceError=abundance_error,modes=modes))
    output.append(dict(z=z,heat=heat,energies=energies,isotopes=isotopes))
db.close()
(data / 'science.json').write_text(json.dumps(output, ensure_ascii=False, separators=(',',':'))+'\n')
print('Capacidades, energías, masas, con vías',
      sum(x['heat'] is not None for x in output), sum(len(x['energies']) for x in output),
      sum(len(x['isotopes']) for x in output),sum(bool(i['modes']) for x in output for i in x['isotopes']))
