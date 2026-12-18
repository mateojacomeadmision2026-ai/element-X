"""Generate the offline library. Requires RDKit 2025.09.6 and a writable cache directory."""
import json
import math
from pathlib import Path
import subprocess
import sys
import time

from rdkit import Chem
from rdkit.Chem import rdDepictor, rdMolDescriptors

groups = {
    "Esenciales": {
        962: "Agua", 280: "Dióxido de carbono", 297: "Metano", 222: "Amoníaco",
        977: "Oxígeno", 947: "Nitrógeno", 783: "Hidrógeno", 784: "Peróxido de hidrógeno",
        24823: "Ozono", 402: "Sulfuro de hidrógeno", 1119: "Dióxido de azufre",
        281: "Monóxido de carbono", 948: "Óxido nitroso", 24526: "Cloro", 807: "Yodo",
        223: "Ion amonio", 943: "Ion nitrato", 944: "Ácido nítrico", 1118: "Ácido sulfúrico",
    },
    "Geometría": {
        6356: "Trifluoruro de boro", 24295: "Pentafluoruro de fósforo",
        17358: "Hexafluoruro de azufre", 123324: "Tetrafluoruro de xenón",
        24555: "Tetrafluoruro de azufre", 24637: "Trifluoruro de cloro",
    },
    "Orgánica": {
        702: "Etanol", 241: "Benceno", 176: "Ácido acético", 1176: "Urea",
        887: "Metanol", 6324: "Etano", 6325: "Eteno", 6326: "Etino", 6334: "Propano",
        8058: "Hexano", 6403: "2,2-dimetilbutano", 180: "Acetona", 712: "Metanal",
        753: "Glicerol", 996: "Fenol", 1140: "Tolueno", 1049: "Piridina", 243: "Ácido benzoico",
        3283: "Éter dietílico", 1032: "Ácido propanoico", 244: "Alcohol bencílico", 700: "Etanolamina",
        785: "Hidroquinona", 311: "Ácido cítrico", 107689: "Ácido L-láctico",
    },
    "Biomoléculas": {
        79025: "α-D-glucopiranosa", 64689: "β-D-glucopiranosa", 439709: "β-D-fructofuranosa",
        5988: "Sacarosa", 190: "Adenina", 597: "Citosina", 135398634: "Guanina", 1135: "Timina",
        1174: "Uracilo", 54670067: "Vitamina C", 1054: "Vitamina B6 · piridoxina", 445354: "Vitamina A · retinol",
        5280450: "Ácido linoleico", 5280343: "Quercetina", 969516: "Curcumina",
    },
    "Aminoácidos": {
        750: "Glicina", 5950: "L-alanina", 6287: "L-valina", 6306: "L-isoleucina", 6057: "L-tirosina",
        6322: "L-arginina", 5862: "L-cisteína", 6137: "L-metionina", 6140: "L-fenilalanina", 5962: "L-lisina",
        6106: "L-leucina", 6274: "L-histidina", 6288: "L-treonina", 6267: "L-asparagina", 6305: "L-triptófano",
        145742: "L-prolina", 5951: "L-serina", 5960: "Ácido L-aspártico", 33032: "Ácido L-glutámico",
        5961: "L-glutamina",
    },
    "Cotidianas": {2519: "Cafeína", 2244: "Aspirina", 1983: "Paracetamol", 6989: "Timol"},
}

# Geometrías didácticas en Å. Sus longitudes son ilustrativas y no se atribuyen al SDF.
x, y, z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
nx, ny, nz = (-1, 0, 0), (0, -1, 0), (0, 0, -1)
ring = [x, (-.5, math.sqrt(.75), 0), (-.5, -math.sqrt(.75), 0)]
theta = math.radians(52.25)
ideal = {
    783: ('H', 'H', .741, [x]),
    962: ('O', 'H', .958, [(math.sin(theta), math.cos(theta), 0), (-math.sin(theta), math.cos(theta), 0)]),
    6356: ('B', 'F', 1.31, ring), 24295: ('P', 'F', 1.55, ring + [z, nz]),
    17358: ('S', 'F', 1.56, [x, nx, y, ny, z, nz]), 123324: ('Xe', 'F', 1.94, [x, nx, y, ny]),
    24555: ('S', 'F', 1.58, ring[1:] + [z, nz]), 24637: ('Cl', 'F', 1.68, [x, z, nz]),
}

cache = Path(sys.argv[1])
(cache / 'sdf').mkdir(exist_ok=True, parents=True)
def fetch(part, path):
    if not path.is_file():
        url = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/' + part
        result = subprocess.run(['curl', '--retry', '2', '--max-time', '30', '-fsSL', url],
                                capture_output=True, check=True)
        path.write_bytes(result.stdout)
        time.sleep(.45)
    return path

ids = [c for entries in groups.values() for c in entries]
registry = {}
for i in range(0, len(ids), 20):
    key = ','.join(map(str, ids[i:i+20]))
    path = fetch(key + '/property/Title,SMILES,InChIKey,MolecularFormula/JSON', cache / (key+'.json'))
    for record in json.loads(path.read_text())['PropertyTable']['Properties']:
        registry[record['CID']] = record

def build(cid, name, family):
    ref = registry[cid]
    if cid in ideal:
        center, ligand, length, directions = ideal[cid]
        m = Chem.RWMol()
        m.AddAtom(Chem.Atom(center))
        conf = Chem.Conformer(1+len(directions))
        for j, v in enumerate(directions, 1):
            m.AddAtom(Chem.Atom(ligand))
            m.AddBond(0, j, Chem.BondType.SINGLE)
            conf.SetAtomPosition(j, [t*length for t in v])
        m.AddConformer(conf)
        # El perfil orgánico estándar de RDKit excluye el Cl hipervalente de ClF3.
        if cid == 24637:
            m.GetAtomWithIdx(0).SetNoImplicit(True)
            m.UpdatePropertyCache(strict=False)
        else:
            Chem.SanitizeMol(m)
    else:
        path = fetch(str(cid)+'/record/SDF?record_type=3d', cache/'sdf'/f'{cid}.sdf')
        m = Chem.MolFromMolFile(str(path), removeHs=False)
        assert m and int(m.GetProp('_Name')) == cid and m.GetConformer().Is3D(), cid
    coords = m.GetConformer().GetPositions()
    assert len(Chem.GetMolFrags(m)) == 1 and len(coords) <= 80, cid
    assert rdMolDescriptors.CalcMolFormula(m) == ref['MolecularFormula'], (cid,rdMolDescriptors.CalcMolFormula(m),ref)
    assert Chem.MolToInchiKey(m) == ref['InChIKey'], (cid,ref)
    assert all(a.GetNumImplicitHs()==0 for a in m.GetAtoms()), cid
    Chem.Kekulize(m, clearAromaticFlags=True)
    rdDepictor.Compute2DCoords(m)
    flat = m.GetConformer().GetPositions()
    atoms = []
    for a, xyz, uv in zip(m.GetAtoms(), coords, flat, strict=True):
        atoms.append([a.GetSymbol(), *[round(float(t),4) for t in xyz], a.GetFormalCharge(),
                      *[round(float(t),3) for t in uv[:2]]])
    bonds = []
    for b in m.GetBonds():
        i, j, order = b.GetBeginAtomIdx(), b.GetEndAtomIdx(), b.GetBondTypeAsDouble()
        assert order in [1,2,3] and .5 < math.dist(coords[i], coords[j]) < 3, cid
        bonds.append([i, j, int(order)])
    return dict(cid=cid, name=name, family=family, key=ref['InChIKey'], formula=ref['MolecularFormula'],
                ideal=cid in ideal, atoms=atoms, bonds=bonds)

result = [build(c,n,g) for g,items in groups.items() for c,n in items.items()]
assert len({r['key'] for r in result}) == len(ids)
target = Path(__file__).resolve().parents[1] / 'src/data/molecules.json'
target.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(result),'estructuras',sum(not r['ideal'] for r in result),'con SDF')
