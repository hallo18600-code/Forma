"""Baut die Produktlisten aus Open Food Facts (beliebteste zuerst):
  foods.json          Deutschland (Aufbau unverändert)
  laender/<land>.json jedes weitere Land aus laender.js (nur eigene Produkte; bei kleinen Ländern lädt die App die Nachbarn dazu)
  laender/top.json    weltweit bekannteste Produkte, kommen in jedem Land dazu
  laender/welt.json   größere Welt-Liste für alle Länder ohne eigene Liste
Spalten 13 und 14 gibt es nur in laender/: Lebensmittel-Art nach Kategorie („?“ = unbekannt), Allergene (m g n e f).
Spalten: Code, Name, Marke, kcal, Protein, Carbs, Fett, Zucker, Ballaststoffe, Salz, ges. Fett, NOVA, [Bits: 1 = Kalorien unstimmig, 2 = ml, 4 = g, 8 = Ballaststoffe stecken in den Kohlenhydraten (z. B. USA)]
Es wird nichts geschätzt: fehlt ein Wert in Open Food Facts, bleibt er leer.
Ausnahme ohne Schätzung: fehlt Salz, steht aber Natrium da, gilt Salz = Natrium × 2,5 (so ist „Salz“ in der LMIV definiert).
Fehlen Protein, Kohlenhydrate oder Fett ganz, kommt das Produkt nicht in die Liste (sonst stünde dort fälschlich 0 g).
Daten: Open Food Facts, (c) Open Food Facts-Mitwirkende, ODbL 1.0."""
import html, json, os, re, shutil, sys, urllib.request, datetime

URL = "https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz"
SRC = os.environ.get("OFF_CSV", "off.csv.gz")
LIMIT = int(os.environ.get("LIMIT", "100000"))
# NUR=de baut nur foods.json, NUR=laender nur die übrigen Listen
NUR = os.environ.get("NUR", "")
# NUR_PRUEFEN=1: vorhandene foods.json nur neu filtern (ohne Download)
NUR_PRUEFEN = os.environ.get("NUR_PRUEFEN") == "1"

if not NUR_PRUEFEN and not os.path.exists(SRC):
    req = urllib.request.Request(URL, headers={"User-Agent": "FORMA-foodbuilder/1.0 (Hobbyprojekt, GitHub Actions)"})
    with urllib.request.urlopen(req) as r, open(SRC, "wb") as f:
        shutil.copyfileobj(r, f)

N = lambda c: f'TRY_CAST("{c}" AS DOUBLE)'
sql = f"""
SELECT code, product_name, brands,
  {N('energy-kcal_100g')} kcal, coalesce({N('energy-kj_100g')}, {N('energy_100g')}) kj, {N('proteins_100g')} p, {N('carbohydrates_100g')} c, {N('fat_100g')} f,
  {N('sugars_100g')} s, {N('fiber_100g')} fi, {N('salt_100g')} sa, {N('sodium_100g')} na, {N('saturated-fat_100g')} sf,
  TRY_CAST(nova_group AS INTEGER) nova, quantity
FROM read_csv('{SRC}', delim='\t', header=true, all_varchar=true, quote='', escape='', ignore_errors=true)
WHERE countries_tags LIKE '%en:germany%'
  AND regexp_matches(code, '^[0-9]{{8,14}}$')
  AND product_name IS NOT NULL AND trim(product_name) <> ''
  AND {N('energy-kcal_100g')} BETWEEN 0 AND 950
  AND coalesce({N('proteins_100g')},0) + coalesce({N('carbohydrates_100g')},0) + coalesce({N('fat_100g')},0) <= 105
ORDER BY coalesce(TRY_CAST(unique_scans_n AS INTEGER),0) DESC
LIMIT {LIMIT}
"""

# Plausibilitäts-Check: offensichtlich falsche Einträge aus Open Food Facts aussortieren
# (Makros zusammen über 100 g, Kalorien passen klar nicht zu den Makros, Teilwerte größer als das Ganze,
# unmögliche Salz-/Ballaststoffwerte, Nicht-Lebensmittel).
# Alkohol (7 kcal/g) und Zuckeralkohole/Süßstoffe (Erythrit, Xylit, Allulose) haben andere Kalorien, die bleiben drin.
SKIP = re.compile(r"(alkohol|bier|beer|wein|wine|sekt|prosecco|vodka|wodka|whisk|rum\b|gin\b|likör|likor|schnaps|spritz|cider|radler|champagne|lillet|aperol|bowle|pils|lager|kaugummi|gum|airwaves|wrigley|orbit\b|extra professional|chicle|bubblemint|zuckerfrei|sugar ?free|xylit|erythrit|polyol|allulos|stevia|süßstoff|sweetener)", re.I)
SALZIG = re.compile(r"(salz|\bsel\b|\bsal\b|\bsale\b|salt|zout|brühe|bouillon|stock|cube|würfel|fond|caldo|suppe|aromat|würz|gewürz|spice|seasoning|rub\b|bbq|topping|mix|mischung|garšviela|ételízesítő|gusto|backpulver|bakepulver|natron|soja|soy|miso|fisch|fish|maggi|ankerkraut|just spices|ostmann|fuchs|kotányi|santa maria|club house|süßstoff|süssstoff|elektrolyt|boillon)", re.I)
FASER = re.compile(r"(flavour|flohsamen|psyllium|inulin|ballast|fiber|faser|kleie|chia|lein)", re.I)
KEIN_ESSEN = re.compile(r"(kosmetiktüch|taschentüch|küchentüch|spülmittel|waschmittel|windeln|shampoo|duschgel|zahnpasta)", re.I)
def plausible(name, brand, kcal, p, c, f, s=None, fi=None, sa=None, sf=None):
    txt = f"{name} {brand}"
    if KEIN_ESSEN.search(txt): return False
    if sa is not None and (sa > 100 or (sa > 25 and not SALZIG.search(txt))): return False
    if fi is not None and fi > 50 and not FASER.search(txt): return False
    if None in (p, c, f): return False         # Protein, Kohlenhydrate oder Fett fehlen: Die App müsste 0 g anzeigen – lieber weglassen als schätzen
    if p + c + f > 100.5: return False
    # Protein (4 kcal/g) und Fett (9 kcal/g) liefern sicher Energie: deutlich weniger Kalorien sind unmöglich (Platzhalter- oder Tippfehler)
    if kcal < 0.5 * (p * 4 + f * 9) - 5: return False
    if SKIP.search(txt): return True
    calc = p * 4 + c * 4 + f * 9
    if kcal == 0 and calc >= 20: return False   # 0 kcal, aber deutlich Nährstoffe: Kalorien fehlen
    return not (max(kcal, calc) > 60 and abs(calc - kcal) > 80 and abs(calc - kcal) / max(kcal, calc) > 0.4)

r = lambda v: None if v is None else round(v, 1)

# ---------- Kalorien prüfen ----------
# Passen Kalorien und Makros (Protein/Carbs 4, Fett 9, Ballaststoffe 2 kcal/g) nicht zusammen, ist einer der Werte falsch.
#  - kJ-Angabe passt zu den Makros, kcal nicht: kcal aus kJ nehmen
#  - sonst unklar, welcher Wert stimmt: Produkt bleibt, wird aber markiert (App zeigt „bitte mit Packung vergleichen“)
# Rückgabe: (kcal, Markierung 0/1)
def pruefe_kcal(name, brand, kcal, kj, p, c, f, fi):
    if None in (p, c, f): return kcal, 0
    # Weniger Kalorien, als allein Protein und Fett liefern: sicher ein Fehler (gilt auch für Alkohol und Süßstoff-Produkte)
    if kcal < 0.75 * (p * 4 + f * 9) - 5: return kcal, 1
    if SKIP.search(f"{name} {brand}"): return kcal, 0
    calc = p * 4 + c * 4 + f * 9 + (fi or 0) * 2
    nah = lambda a, b, rel, absol: abs(a - b) <= max(absol, rel * max(a, b))
    if calc < 30 and kcal < 60 or nah(kcal, calc, 0.2, 40): return kcal, 0
    # Nur echte Angaben verwenden: passt die kJ-Angabe der Packung zu den Makros, die kcal-Angabe aber nicht, gilt die kJ-Angabe
    if kj and kj > 0 and calc >= 30:
        kk = kj / 4.184
        if nah(kk, calc, 0.12, 20) and not nah(kk, kcal, 0.12, 20): return round(kk), 0
    return kcal, 1

# ---------- Einheit: Milliliter oder Gramm ----------
# Aus der Packungsangabe („500 ml“, „1,5 l“, „250 g“) – nicht aus dem Namen geraten.
ML = re.compile(r"\d\s*(ml|cl|dl|l|ltr|liter|litre)\b", re.I)
GR = re.compile(r"\d\s*(g|gr|kg|gramm)\b", re.I)
def einheit(menge):
    """2 = Milliliter, 4 = Gramm, 0 = unbekannt (Bits in Spalte 12)"""
    m = (menge or "").lower()
    if ML.search(m): return 2
    if GR.search(m): return 4
    return 0

# ---------- Namen aufräumen ----------
# Nur Technik-Reste entfernen (HTML-Zeichen, doppelte Leerzeichen, Preisschilder) – es wird nichts dazugeschrieben.
PREIS = re.compile(r"\s*(\bab\s*)?\d+[.,]\d{2}\s*(€|eur\b|euro\b).*$|\s+\d+\s+\d{2}\s*€.*$|\s*\bprodukt bewerten\b.*$", re.I)
# Kein Produktname, sondern eine Notiz an andere Bearbeiter, ein Platzhalter, nur Ziffern oder ein einzelnes Zeichen: Man kann das
# Produkt weder finden noch einordnen. Beim Scannen fragt die App dann direkt bei Open Food Facts nach.
KEIN_NAME = re.compile(r"\b(do not|don't|stop) (add|adding|post|posting|put|change|translat\w*)\b|\bthis barcode\b|^(test|undefined|null|unbekannt|unknown( product)?|none|n/a|produkt|product|kein name|no name)$|^\W*$|^[\d\s./-]+$", re.I)
def sauber(t):
    t = t or ""
    for _ in range(2): t = html.unescape(t)
    t = re.sub(r"&(#?\w{0,6})?$", "", t) if re.search(r"&(#\d*|amp|quot|apos|lt|gt|nbsp|am|quo|qu)$", t) else t   # am Zeilenende abgeschnittenes HTML-Zeichen
    t = re.sub(r"\\+", "", t)
    return re.sub(r"\s+", " ", t).strip()
def guter_name(name):
    n = sauber(name); k = PREIS.sub("", n).strip(" -,|·(/")
    return k if len(k) >= 3 else n
def hat_namen(name):
    # Mindestens zwei Buchstaben hintereinander (beliebige Schrift) oder bekannte Kurznamen wie „M&M's“, „A C E“
    if KEIN_NAME.search(name): return False
    return len(re.findall(r"[^\W\d_]", name)) >= 2

# Ballaststoffe zählen auf EU-Packungen nicht zu den Kohlenhydraten. Sind alle Bestandteile zusammen mehr als 105 g pro 100 g,
# ist die Angabe unmöglich (oder nach US-Art gezählt) → Ballaststoffe leer lassen statt loben. Minuswerte sind Tippfehler → leer.
def ballast(p, c, f, fi, sa):
    if fi is None or fi < 0: return None
    return None if fi > 0 and p + c + f + fi + (sa or 0) > 105 else fi

def fertig(rows):
    """Gemeinsamer letzter Schritt: nur echte Werte (alte Schätzungen weg), Spalte 12 nur wenn nicht 0."""
    for x in rows:
        if x[11] is not None and x[11] < 0: x[11] = None
        if len(x) > 12 and not x[12]: del x[12:]
    print(sum(1 for x in rows if len(x) > 12 and x[12] & 1), "Produkte mit unstimmigen Kalorien markiert,",
          sum(1 for x in rows if len(x) > 12 and x[12] & 2), "in ml,", sum(1 for x in rows if len(x) > 12 and x[12] & 4), "in g")
# Zucker ist Teil der Kohlenhydrate, gesättigte Fette Teil des Fetts: Tippfehler in den Daten auf das Ganze kürzen
kuerze = lambda teil, ganz: teil if None in (teil, ganz) else min(teil, ganz)
rows = []
if NUR_PRUEFEN:
    alt = json.load(open("foods.json", encoding="utf-8"))
    for x in alt["rows"]:
        x[1] = guter_name(x[1]); x[2] = sauber(x[2])
        if None not in (x[4], x[5], x[6]): x[8] = ballast(x[4], x[5], x[6], x[8], x[9])
        bits = (x[12] if len(x) > 12 else 0) & 6          # Einheit behalten (kommt nur aus dem großen Build)
        del x[12:]
        x[3], warn = pruefe_kcal(x[1], x[2] or "", x[3], None, x[4], x[5], x[6], x[8])
        x.append(bits | (1 if warn else 0))
    rows = [x for x in alt["rows"] if hat_namen(x[1]) and plausible(x[1], x[2] or "", x[3], x[4], x[5], x[6], x[7], x[8], x[9], x[10])]
    for x in rows: x[7] = kuerze(x[7], x[5]); x[10] = kuerze(x[10], x[6])
    print(len(alt["rows"]) - len(rows), "fehlerhafte Einträge entfernt")
    fertig(rows)
    with open("foods.json", "w", encoding="utf-8") as fh:
        json.dump({**alt, "rows": rows}, fh, ensure_ascii=False, separators=(",", ":"))
    sys.exit(0)
import duckdb
db = duckdb.connect()
if NUR != "laender":
  for code, name, brands, kcal, kj, p, c, f, s, fi, sa, na, sf, nova, menge in db.execute(sql).fetchall():
      name, marke = guter_name(name), sauber(brands).split(",")[0].strip()
      if not hat_namen(name): continue
      # Salz fehlt, Natrium steht drauf: Salz = Natrium × 2,5 (gesetzliche Definition, LMIV Anhang I Nr. 11) – keine Schätzung
      kcal, warn = pruefe_kcal(name, brands or "", kcal, kj, p, c, f, fi)
      if sa is None and na is not None and na >= 0 and plausible(name, brands or "", kcal, p, c, f, s, fi, na * 2.5, sf): sa = na * 2.5
      if not plausible(name, brands or "", kcal, p, c, f, s, fi, sa, sf): continue
      row = [code, name[:70].strip(), marke[:30].strip(), round(kcal), r(p), r(c), r(f), r(kuerze(s, c)), r(ballast(p, c, f, fi, sa)), r(sa), r(kuerze(sf, f)), nova if nova and 1 <= nova <= 4 else None]
      row.append((1 if warn else 0) | einheit(menge))
      rows.append(row)
  fertig(rows)
  if len(rows) < 1000:
      sys.exit(f"Zu wenige Produkte ({len(rows)}). Spalten oder Filter prüfen.")
  with open("foods.json", "w", encoding="utf-8") as fh:
      json.dump({"v": 1, "src": "Open Food Facts (ODbL 1.0)", "built": datetime.date.today().isoformat(), "rows": rows}, fh, ensure_ascii=False, separators=(",", ":"))
  print(len(rows), "Produkte,", round(os.path.getsize("foods.json") / 1e6, 1), "MB")
if NUR == "de": sys.exit(0)

# ---------- Alle anderen Länder ----------
JSF = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "laender.js"), encoding="utf-8").read()
tabelle = lambda n: json.loads(re.search(r"const " + n + r"=(\{.*?\n\});", JSF, re.S).group(1))
LAENDER, OFF_KAT = tabelle("LAENDER"), tabelle("OFF_KAT")
KAT = {(t if ":" in t else "en:" + t): art for art, l in OFF_KAT.items() for t in l.split()}
MAX = 50000                                            # Produkte je Land höchstens (seltenere findet der Barcode-Scan online)
# Babynahrung, Nahrungsergänzung: eigene Regeln in der App, die Kategorie sagt dort nichts über die Art (gleich in offArt, foods-search.js)
KAT_NEIN = {"en:dietary-supplements", "en:baby-foods", "en:baby-milks", "en:bodybuilding-supplements", "en:food-additives"}
KEIN_LEBENSMITTEL = {"en:pet-food", "en:non-food-products", "en:open-beauty-facts", "en:cosmetics", "en:cat-food", "en:dog-food"}
ALLERG = {"en:milk": "m", "en:gluten": "g", "en:nuts": "n", "en:peanuts": "n", "en:eggs": "e", "en:fish": "f", "en:crustaceans": "f", "en:molluscs": "f"}
def art(tags):
    L = tags.split(",") if tags else []
    if "en:protein-powders" in L: return "whey"
    if "en:protein-bars" in L: return "proteinbar"
    if KAT_NEIN.intersection(L): return None
    return next((KAT[t] for t in reversed(L) if t in KAT), None)
def zeile(code, name, brands, kcal, kj, p, c, f, s, fi, sa, na, sf, nova, menge, kat, allerg):
    """Gleiche Prüfungen wie bei Deutschland. Wo dort deutsche Wörter helfen (Alkohol, Gewürz), hilft hier die Kategorie."""
    if kat and KEIN_LEBENSMITTEL.intersection(kat.split(",")): return None
    name, marke = guter_name(name), sauber(brands).split(",")[0].strip()
    if not hat_namen(name): return None
    if None in (p, c, f) or min(p, c, f) < 0 or (s is not None and s < 0) or (sf is not None and sf < 0): return None
    if sa is None and na is not None: sa = na * 2.5
    if sa is not None and sa < 0: return None
    a = art(kat); sonder = a in ("alcohol", "whey") or bool(SKIP.search(f"{name} {brands or ''}"))
    if sa is not None and (sa > 100 or (sa > 25 and a != "spice" and not SALZIG.search(name))): return None
    if s is not None and s > c + 1: return None                      # Zucker mehr als Kohlenhydrate: einer der Werte ist falsch
    if fi is not None and fi < 0: fi = None
    # USA, Kanada, Japan: Ballaststoffe stehen in den Kohlenhydraten. Erkennbar daran, dass die Kalorien nur ohne Extra-Zuschlag passen.
    calc = p * 4 + c * 4 + f * 9; drin = 0
    if fi is not None and c >= fi >= 3 and (abs(kcal - calc) < abs(kcal - calc - 2 * fi) or p + c + f + fi + (sa or 0) > 105): drin = 1
    if not drin: fi = ballast(p, c, f, fi, sa)
    if p + c + f > 100.5: return None
    if sonder: warn = 1 if kcal < 0.75 * (p * 4 + f * 9) - 5 else 0
    else: kcal, warn = pruefe_kcal("", "", kcal, kj, p, c, f, 0 if drin else fi)
    if kcal < 0.5 * (p * 4 + f * 9) - 5 or kcal > 950: return None
    if not sonder:
        if kcal == 0 and calc >= 20: return None
        if max(kcal, calc) > 60 and abs(calc - kcal) > 80 and abs(calc - kcal) / max(kcal, calc) > 0.4: return None
    al = "".join(sorted({ALLERG[t] for t in (allerg or "").split(",") if t in ALLERG}))
    row = [code, name[:70].strip(), marke[:30].strip(), round(kcal), r(p), r(c), r(f), r(kuerze(s, c)), r(fi), r(sa), r(kuerze(sf, f)), nova if nova and 1 <= nova <= 4 else None,
           (1 if warn else 0) | einheit(menge) | (8 if drin else 0), a or "?"]
    if al: row.append(al)
    return row

db.execute(f"""CREATE TEMP TABLE alle AS SELECT code, product_name, brands,
  {N('energy-kcal_100g')} kcal, coalesce({N('energy-kj_100g')}, {N('energy_100g')}) kj, {N('proteins_100g')} p, {N('carbohydrates_100g')} c, {N('fat_100g')} f,
  {N('sugars_100g')} s, {N('fiber_100g')} fi, {N('salt_100g')} sa, {N('sodium_100g')} na, {N('saturated-fat_100g')} sf,
  TRY_CAST(nova_group AS INTEGER) nova, quantity, categories_tags kat, allergens al,
  coalesce(TRY_CAST(unique_scans_n AS INTEGER),0) scans, length(coalesce(countries_tags,'')) - length(replace(coalesce(countries_tags,''),',','')) + 1 laenderzahl, ',' || coalesce(countries_tags,'') || ',' laender
FROM read_csv('{SRC}', delim='\t', header=true, all_varchar=true, quote='', escape='', ignore_errors=true)
WHERE regexp_matches(code, '^[0-9]{{8,14}}$') AND product_name IS NOT NULL AND trim(product_name) <> ''
  AND {N('energy-kcal_100g')} BETWEEN 0 AND 950 AND {N('proteins_100g')} IS NOT NULL AND {N('carbohydrates_100g')} IS NOT NULL AND {N('fat_100g')} IS NOT NULL""")
SP = "code, product_name, brands, kcal, kj, p, c, f, s, fi, sa, na, sf, nova, quantity, kat, al"
def liste(wo, n, folge):
    out, ab, da = [], 0, set()
    while len(out) < n:                                              # so lange nachladen, bis genug geprüfte Produkte da sind
        L = db.execute(f"SELECT {SP} FROM alle WHERE {wo} ORDER BY {folge} DESC, scans DESC, code LIMIT {n} OFFSET {ab}").fetchall()
        if not L: break
        ab += n
        for z in (zeile(*x) for x in L):
            if z and z[0] not in da: da.add(z[0]); out.append(z)   # ganz selten steht ein Code doppelt in den Daten
    return out[:n]
def schreibe(datei, rows):
    with open(f"laender/{datei}.json", "w", encoding="utf-8") as fh:
        json.dump({"v": 2, "src": "Open Food Facts (ODbL 1.0)", "built": datetime.date.today().isoformat(), "rows": rows}, fh, ensure_ascii=False, separators=(",", ":"))
os.makedirs("laender", exist_ok=True)
welt = liste("scans > 0", MAX, "scans"); schreibe("welt", welt); schreibe("top", welt[:5000])
summe = 0
for k, L in LAENDER.items():
    if k == "de": continue
    # Beliebtheit geteilt durch die Zahl der Länder: Was es vor allem hier gibt, steht vor Produkten, die es überall gibt
    rows = liste("contains(laender, ',en:" + L["t"] + ",')", MAX, "scans / laenderzahl")
    if len(rows) < 500: sys.exit(f"{k}: nur {len(rows)} Produkte. Spalten oder Filter prüfen.")
    schreibe(k, rows); mb = os.path.getsize(f"laender/{k}.json") / 1e6; summe += mb
    print(f"{k}: {len(rows)} Produkte, {mb:.1f} MB")
print(f"welt: {len(welt)}, alle Länder zusammen {summe:.0f} MB")
