"""Baut bls.json aus dem Bundeslebensmittelschlüssel (BLS) 4.0, Max Rubner-Institut, Lizenz CC BY 4.0.

Download: https://blsdb.de/download (ZIP, darin BLS_4_0_Daten_2025_DE.xlsx)
Aufruf:   python3 tools/build_bls.py <Pfad zur xlsx>      (braucht openpyxl)

Werte werden nicht verändert, nur ausgewählt und gerundet. Weggelassen werden Doppelungen
(„tiefgefroren“, wenn es das gleiche Lebensmittel ohne gibt), Backzutaten, Zusatzstoffe und Babynahrung.
Zeile: [Code, Name, kcal, Eiweiß, Kohlenhydrate, Fett, Zucker, Ballaststoffe, Salz, ges. Fett, Alkohol, {Nährstoff: Menge}]
Nährstoffe: nur ab 15 % der EU-Referenzmenge (NRV, VO (EU) 1169/2011 Anhang XIII) pro 100 g.
"""
import json, re, sys
import openpyxl

NRV = {  # Spalte: (Kürzel, Referenzmenge, Faktor BLS-Einheit → Einheit der Referenz)
    "VITAA": ("A", 800, 1), "VITD": ("D", 5, 1), "VITE": ("E", 12, 1), "VITK": ("K", 75, 1), "VITC": ("C", 80, 1),
    "THIA": ("B1", 1.1, 1), "RIBF": ("B2", 1.4, 1), "NIAEQ": ("B3", 16, 1), "PANTAC": ("B5", 6, 1), "VITB6": ("B6", 1.4, .001),
    "BIOT": ("B7", 50, 1), "FOL": ("B9", 200, 1), "VITB12": ("B12", 2.5, 1),
    "K": ("Kal", 2000, 1), "CA": ("Ca", 800, 1), "MG": ("Mg", 375, 1), "P": ("P", 700, 1), "FE": ("Fe", 14, 1),
    "ZN": ("Zn", 10, 1), "ID": ("I", 150, 1), "CU": ("Cu", 1, .001), "MN": ("Mn", 2, .001),
}
num = lambda v: float(v) if isinstance(v, (int, float)) else None
def rd(v, n=1):
    if v is None: return None
    v = round(v, n); return int(v) if v == int(v) else v

ws = openpyxl.load_workbook(sys.argv[1], read_only=True).worksheets[0]
it = ws.iter_rows(values_only=True); head = next(it)
col = {str(h).split()[0]: i for i, h in enumerate(head) if h and "Datenherkunft" not in h and "Referenz" not in h}
rows = [r for r in it if r[0]]
norm = lambda s: re.sub(r"[\s,]+", " ", s.lower()).strip()
bare = lambda s: norm(re.sub(r",? tiefgefroren", "", s))
names = {norm(r[1]) for r in rows}
out, drop = [], 0
for r in rows:
    n = " ".join(str(r[1]).split())
    if (re.search(r"für Gebäck/Torten|\(E \d|, E \d|Beikost|Säugling|Suppeneinlage$|Fettgewebe|Schwarte\b|^Back(pulver|hefe)|Sahnestandmittel|pektin|Glutamat|^Tafelsüße|Vanillinzucker"
                  r"|lecithin|Glutenfertig|Mehlmischung eiweiß|eiweißarm|natriumarm|Getränkepulver malz|Sheabutter|Ziehmargarine|[Tt]eig(waren)?\b.*\broh$|boden\b|masse\b.*roh$", n)
            or (r[0][0] == "N" and re.search(r"\bZucker", n) and r[0][1] in "4567")
            or ("tiefgefroren" in n and (bare(n) in names or bare(n) + " roh" in names))):
        drop += 1; continue
    g = lambda k: num(r[col[k]])
    mic = {}
    for c, (k, ref, f) in NRV.items():
        v = g(c)
        if v is not None and v * f >= ref * .15: mic[k] = rd(v * f, 2 if ref < 20 else 0)
    o3 = sum(g(c) or 0 for c in ("F20:5CN3", "F22:6CN3"))
    if o3 >= .04: mic["O3"] = rd(o3, 2)          # EPA + DHA in g (ab 40 mg/100 g: „Omega-3-Quelle“, VO (EU) 1924/2006)
    out.append([r[0], n, int(g("ENERCC")), rd(g("PROT625")), rd(g("CHO")), rd(g("FAT")), rd(g("SUGAR")), rd(g("FIBT")),
                rd(g("NACL"), 2), rd(g("FASAT")), rd(g("ALC")) or 0, mic])
doc = {"source": "Bundeslebensmittelschlüssel (BLS) 4.0, Max Rubner-Institut (2025), CC BY 4.0, https://blsdb.de – Auswahl, gerundet", "rows": out}
json.dump(doc, open("bls.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(rows), "Einträge,", drop, "weggelassen,", len(out), "übernommen")
