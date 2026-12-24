"""Works out, from each library compound's structure, the facts the tree view's filters use:
molecular mass and which functional groups it contains. Needs RDKit (pip install rdkit).
Run from the repository root:  python3 scripts/build-compound-filters.py
Writes v7_map/data/compound_filters.bin (mass x10 as uint16, then one byte of group flags per compound)
and v7_map/data/compound_filters.json, which names the groups and gives their counts."""
import json, hashlib, struct
from rdkit import Chem, RDLogger
from rdkit.Chem import Descriptors

RDLogger.DisableLog("rdApp.*")
GROUPS = [  # bit, key, name shown, SMARTS
    ("carbonyl", "Carbonyl C=O", "[#6]=[OX1]"),  # any carbon, so ring carbonyls such as caffeine's count
    ("alcohol", "Alcohol O–H", "[OX2H][CX4]"),
    ("phenol", "Phenol", "[OX2H]c"),
    ("acid", "Carboxylic acid", "[CX3](=O)[OX2H1,OX1-]"),
    ("ester", "Ester", "[#6][CX3](=O)[OX2H0][#6]"),
    ("amine", "Amine", "[NX3;!$(N[#6]=[O,S,N]);!$(N[S,P]=O);!$(N[!#6;!#1])][#6]"),
    ("aromatic", "Aromatic ring", "a"),
    ("halogen", "Halogen", "[F,Cl,Br,I]"),
]
library = json.load(open("v7_map/data/library.json"))
patterns = [Chem.MolFromSmarts(s) for _, _, s in GROUPS]
mass, flags, counts, failed = [], bytearray(), [0] * len(GROUPS), 0
for smiles in library["smiles"]:
    mol = Chem.MolFromSmiles(smiles)
    if mol is None:
        failed += 1; mass.append(0); flags.append(0); continue
    bits = 0
    for i, pattern in enumerate(patterns):
        if mol.HasSubstructMatch(pattern): bits |= 1 << i; counts[i] += 1
    mass.append(min(65535, round(Descriptors.MolWt(mol) * 10))); flags.append(bits)
assert failed == 0, f"{failed} structures could not be read"
data = struct.pack(f"<{len(mass)}H", *mass) + bytes(flags)
open("v7_map/data/compound_filters.bin", "wb").write(data)
known = [m for m in mass if m]
json.dump({"N": len(mass), "binary": "compound_filters.bin", "binarySha256": hashlib.sha256(data).hexdigest(),
           "librarySha256": hashlib.sha256(open("v7_map/data/library.json", "rb").read()).hexdigest(),
           "massScale": 10, "massMin": min(known) / 10, "massMax": max(known) / 10,
           "groups": [{"key": k, "name": n, "smarts": s, "count": c} for (k, n, s), c in zip(GROUPS, counts)]},
          open("v7_map/data/compound_filters.json", "w"), indent=1, ensure_ascii=False)
print(len(mass), "compounds", counts, min(known) / 10, max(known) / 10)
