"""Prüfung der Länder: Produktlisten (jede Datei, jede Zeile), Land-Erkennung, Suche, Bewertung und das Lesen der Nährwerttabelle.
  python3 -m http.server 8765 &
  python3 tests/laender.py
"""
import json, os, re, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get("APP_URL", "http://localhost:8765/index.html")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = []; fail = lambda t: (F.append(t), print("FEHLER", t))
js = open(f"{ROOT}/laender.js", encoding="utf-8").read()
tab = lambda n: json.loads(re.search(r"const " + n + r"=(\{.*?\n\});", js, re.S).group(1))
LAENDER, KAT = tab("LAENDER"), tab("OFF_KAT")

# ---------- 1) Jede Zeile jeder Liste ----------
n = 0
for k in [*LAENDER, "welt", "top"]:
    if k == "de": continue
    p = f"{ROOT}/laender/{k}.json"
    if not os.path.exists(p): fail(f"{k}: Liste fehlt"); continue
    R = json.load(open(p, encoding="utf-8"))["rows"]; seen = set(); art = 0
    if len(R) < 500: fail(f"{k}: nur {len(R)} Produkte")
    for x in R:
        n += 1; d = f"{k} {x[0]} {x[1]}"
        if len(x) not in (14, 15): fail(f"Spalten: {d}"); break
        if not re.fullmatch(r"\d{8,14}", x[0]) or x[0] in seen: fail(f"Code doppelt/falsch: {d}")
        seen.add(x[0])
        if not x[1] or len(x[1]) > 70: fail(f"Name: {d}")
        if any(v is None for v in x[3:7]): fail(f"Pflichtwert fehlt: {d}")
        if any(v is not None and v < 0 for v in x[3:11]): fail(f"Negativ: {d}")
        if x[3] > 950 or x[4] + x[5] + x[6] > 100.8: fail(f"Unmögliche Menge: {d}")
        if x[7] is not None and x[7] > x[5] + 0.05: fail(f"Zucker > Kohlenhydrate: {d}")
        if x[10] is not None and x[10] > x[6] + 0.05: fail(f"Gesättigt > Fett: {d}")
        if x[9] is not None and x[9] > 100: fail(f"Salz: {d}")
        if x[11] not in (None, 1, 2, 3, 4): fail(f"NOVA: {d}")
        if x[13] != "?" and x[13] not in KAT: fail(f"Art {x[13]}: {d}")
        if len(x) == 15 and not re.fullmatch(r"[efgmn]+", x[14]): fail(f"Allergene: {d}")
        calc = 4 * x[4] + 4 * x[5] + 9 * x[6]
        if x[3] < 0.5 * (4 * x[4] + 9 * x[6]) - 6: fail(f"Zu wenig Kalorien: {d}")
        art += x[13] != "?"
        if len(F) > 25: sys.exit("Zu viele Fehler")
print(f"Listen: {n} Zeilen geprüft")
if os.environ.get("NUR_LISTEN"): sys.exit(1 if F else 0)

def tabelle(kopf, zeilen, x=(0, 400, 700), b=60, schief=0, zusammen=True):
    """Baut die Ausgabe der Texterkennung nach: Zellen mit Rahmen (Spalten bei x)"""
    L = []
    for i, z in enumerate([kopf] + zeilen):
        for j, t in enumerate(z):
            if t is None: continue
            l = x[j]; y = 40 * i + schief * l / 700
            E = [] ; at = l
            for w in t.split(" "): E.append({"text": w, "boundingBox": {"left": at, "top": y, "width": 12 * len(w), "height": 24}}); at += 12 * len(w) + 8
            L.append({"text": t, "confidence": 1, "boundingBox": {"left": l, "top": y, "width": at - l, "height": 24}, "elements": E})
    return [{"text": "", "lines": L}]
DE = [["Energie", "1532 kJ", "460 kJ"], [None, "365 kcal", "110 kcal"], ["Fett", "7,0 g", "2,1 g"], ["davon gesättigte Fettsäuren", "1,3 g", "0,4 g"], ["Kohlenhydrate", "58,7 g", "17,6 g"], ["davon Zucker", "0,7 g", "0,2 g"], ["Ballaststoffe", "10,0 g", "3,0 g"], ["Eiweiß", "13,5 g", "4,1 g"], ["Salz", "0,02 g", "0,01 g"]]
WERT = {"kcal": 365, "p": 13.5, "c": 58.7, "su": 0.7, "f": 7, "sa": 0.02}
tausch = lambda i, z: [z if j == i else r for j, r in enumerate(DE)]
wort = lambda w: [[a] + r[1:] for a, r in zip(w, DE)]
FAELLE = [
 ("deutsch, 2 Spalten", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], DE), WERT),
 ("Portion zuerst", tabelle(["Nährwerte", "pro 30 g", "pro 100 g"], [[r[0], r[2], r[1]] for r in DE]), WERT),
 ("leicht schief", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], DE, schief=9), WERT),
 ("französisch", tabelle(["Valeurs nutritionnelles", "pour 100 g", "par portion 30 g"], wort(["Énergie", None, "Matières grasses", "dont acides gras saturés", "Glucides", "dont sucres", "Fibres alimentaires", "Protéines", "Sel"])), WERT),
 ("spanisch", tabelle(["Información nutricional", "por 100 g", "por 30 g"], wort(["Valor energético", None, "Grasas", "de las cuales saturadas", "Hidratos de carbono", "de los cuales azúcares", "Fibra alimentaria", "Proteínas", "Sal"])), WERT),
 ("italienisch", tabelle(["Valori nutrizionali", "per 100 g", "per 30 g"], wort(["Energia", None, "Grassi", "di cui acidi grassi saturi", "Carboidrati", "di cui zuccheri", "Fibre", "Proteine", "Sale"])), WERT),
 ("englisch", tabelle(["Typical values", "per 100 g", "per 30 g"], [[a] + [c and c.replace(",", ".") for c in r[1:]] for a, r in zip(["Energy", None, "Fat", "of which saturates", "Carbohydrate", "of which sugars", "Fibre", "Protein", "Salt"], DE)]), WERT),
 ("polnisch", tabelle(["Wartość odżywcza", "w 100 g", "w 30 g"], wort(["Wartość energetyczna", None, "Tłuszcz", "w tym kwasy tłuszczowe nasycone", "Węglowodany", "w tym cukry", "Błonnik", "Białko", "Sól"])), WERT),
 ("niederländisch", tabelle(["Voedingswaarde", "per 100 g", "per 30 g"], wort(["Energie", None, "Vetten", "waarvan verzadigde vetzuren", "Koolhydraten", "waarvan suikers", "Vezels", "Eiwitten", "Zout"])), WERT),
 ("schwedisch", tabelle(["Näringsvärde", "per 100 g", "per 30 g"], wort(["Energi", None, "Fett", "varav mättat fett", "Kolhydrat", "varav sockerarter", "Fiber", "Protein", "Salt"])), WERT),
 ("eine Spalte, kJ/kcal zusammen", tabelle(["Nährwerte", "je 100 g"], [["Brennwert", "1532 kJ / 365 kcal"]] + [r[:2] for r in DE[2:]]), WERT),
 ("„< 0,5 g“ Zucker bleibt leer", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], tausch(5, ["davon Zucker", "< 0,5 g", "< 0,1 g"])), {**WERT, "su": None}),
 ("„0,79“ statt „0,7 g“ bleibt leer", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], tausch(5, ["davon Zucker", "0,79", "0,2 g"])), {**WERT, "su": None}),
 ("Fett „7,09“ statt „7,0 g“: nichts übernehmen", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], tausch(2, ["Fett", "7,09", "2,1 g"])), None),
 ("nur Portion: nichts übernehmen", tabelle(["Nährwerte", "pro Portion"], [r[:2] for r in DE]), None),
 ("USA ohne 100-g-Spalte", tabelle(["Nutrition Facts", "Amount per serving"], [["Calories", "365"], ["Total Fat", "7g"], ["Total Carbohydrate", "58g"], ["Protein", "13g"]]), None),
 ("Komma übersehen (135 g Eiweiß)", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], tausch(7, ["Eiweiß", "135 g", "4,1 g"])), None),
 ("Komma übersehen (Fett 70 g)", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], tausch(2, ["Fett", "70 g", "2,1 g"])), None),
 ("Eiweiß nicht lesbar", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], tausch(7, ["Eiweiß", None, None])), None),
 ("Zucker größer als Kohlenhydrate", tabelle(["Nährwerte", "pro 100 g", "pro 30 g"], tausch(5, ["davon Zucker", "70 g", "0,2 g"])), None),
 ("leer", [], None),
]
ZONEN = {"Europe/Berlin": "de", "Europe/Vienna": "at", "Europe/Zurich": "ch", "Europe/Paris": "fr", "Europe/London": "gb", "America/New_York": "us", "America/Indiana/Knox": "us", "America/Argentina/Salta": "ar", "Australia/Perth": "au", "Asia/Tokyo": "jp", "Europe/Kyiv": "ua", "Atlantic/Canary": "es", "Africa/Nairobi": "welt"}
with sync_playwright() as p:
    kw = {"executable_path": "/usr/bin/google-chrome"} if os.path.exists("/usr/bin/google-chrome") else {}
    b = p.chromium.launch(**kw)
    # ---------- 2) Land aus der Zeitzone ----------
    for z, soll in ZONEN.items():
        cx = b.new_context(timezone_id=z, locale="en-US", service_workers="block"); pg = cx.new_page()
        pg.route("**/*.json", lambda r: r.abort()); pg.goto(URL); ist = pg.evaluate("landGuess()")
        if ist != soll: fail(f"Zeitzone {z}: {ist} statt {soll}")
        cx.close()
    # ---------- 3) Tabelle lesen ----------
    cx = b.new_context(locale="de-DE", timezone_id="Europe/Berlin", service_workers="block", bypass_csp=True); pg = cx.new_page(); er = []
    pg.on("pageerror", lambda e: er.append(str(e))); pg.goto(URL)
    warte = lambda: pg.wait_for_function("typeof FOODDB!=='undefined'&&FOODDB.ok", timeout=60000)
    warte()
    for name, B, soll in FAELLE:
        r = pg.evaluate("b=>packParse(b)", B); ist = r["v"] if r["ok"] else None
        if ist != soll: fail(f"Tabelle „{name}“: {r}")
    if pg.evaluate("packBtn('c')") != "": fail("Foto-Knopf im Browser sichtbar")
    # ---------- 4) Jedes Land in der App ----------
    pg.evaluate("()=>{ state.onboarded=true; state.coach.answers={}; }")
    if pg.evaluate("land()") != "de" or pg.evaluate("FOODDB.rows.some(x=>x.length>13)"): fail("Deutschland nutzt nicht foods.json")
    for k in [*LAENDER, "welt"]:
        if k == "de": continue
        pg.evaluate("k=>landSet(k)", k); warte()
        r = pg.evaluate(r"""()=>{ const F=[]; let none=0,n=0; const N=Math.min(FOODDB.own,2500);
          for(let i=0;i<N;i++){ const it=dbItem(FOODDB.rows[i]), s=scoreFood(it,"muscle"), c=rClassify(it).cat; n++;
            if(s.score==null){ none++; if(!s.noScore) F.push("kein Grund: "+it.name); continue; }
            if(!(s.score>=0&&s.score<=100)) F.push("Score "+s.score+": "+it.name);
            if(!c&&!rPureSup(it)) F.push("Score ohne erkannte Art: "+it.name);
            if(rMissing(it).length||rImplausible(it).length) F.push("Score trotz fehlender/unstimmiger Werte: "+it.name); }
          return {F:F.slice(0,5),none:none/n,own:FOODDB.own,ges:FOODDB.rows.length,dop:FOODDB.rows.length-new Set(FOODDB.rows.map(x=>x[0])).size}; }""")
        for t in r["F"]: fail(f"{k}: {t}")
        if r["dop"]: fail(f"{k}: {r['dop']} doppelte Codes")
        if r["ges"] < 7000: fail(f"{k}: nur {r['ges']} Produkte geladen")
    # ---------- 5) Bewertung: gleiche Art in jeder Sprache ----------
    G = lambda name, kat, **w: pg.evaluate("i=>{const s=scoreFood(i,'skin'),c=rClassify(i).cat;return {s:s.score,u:!!s.unkind,c:c&&c.id}}", dict(id="db-1", type="custom", src="off", name=name, brand="", kat=kat, **w))
    oel = dict(kcal=884, protein=0, carbs=0, fat=100, sugar=0, salt=0)
    o, s_, x = G("Ελαιόλαδο", "goodfat", **oel), G("Olej rzepakowy", "seedoil", **oel), G("Ulje", "?", **oel)
    if o["c"] != "goodfat" or s_["c"] != "seedoil" or o["s"] <= s_["s"]: fail(f"Öle: {o} {s_}")
    if x["s"] is not None or not x["u"]: fail(f"Unbekanntes Öl bekommt Score: {x}")
    y = G("Skyr High Protein Erdbeere", "sweets", kcal=53, protein=8, carbs=4.2, fat=.4, sugar=3.6, salt=0)
    if y["c"] not in ("protdairy", "dairy"): fail(f"Skyr: {y}")
    if G("Szynka wieprzowa", "redmeat", kcal=110, protein=19, carbs=1, fat=3, sugar=.5, salt=2.2)["c"] != "processedmeat": fail("Schinken gilt als frisches Fleisch")
    # Falsche Kategorie (Limo als „Obst“ einsortiert, Hähnchen als „Obst“): zählt nicht
    if G("Xyz", "fruit", kcal=200, protein=20, carbs=2, fat=10, sugar=1, salt=1)["c"] == "fruit": fail("Unpassende Kategorie übernommen")
    # Allergene laut Packung in fremder Sprache
    al = pg.evaluate("()=>[foodHas({name:'Ciasteczka',allg:'gm'},'glu'),foodHas({name:'Ciasteczka',allg:'gm'},'lak'),foodHas({name:'Ciasteczka'},'glu'),foodHas({name:'Lait sans lactose',allg:'m'},'lak'),foodHas({name:'Ciasteczka',allg:'gm'},'nut')]")
    if al != [True, True, False, False, False]: fail(f"Allergene: {al}")
    # Ballaststoffe in den Kohlenhydraten (USA): nicht als „unstimmig“ melden
    # Online-Scan: Angaben übernehmen, ohne Kategorie und mit unbekanntem Namen kein Score, mit Kategorie schon
    def off(route):
        c = route.request.url.split("/product/")[1].split(".")[0]; N = {"energy-kcal_100g": 118, "proteins_100g": 17, "carbohydrates_100g": 3.5, "fat_100g": 4, "sugars_100g": 3.5, "salt_100g": 0.1}
        P = {"11111111": {"product_name": "Twaróg półtłusty", "nutriments": N}, "22222222": {"product_name": "Twaróg półtłusty", "nutriments": N, "categories_tags": ["en:dairies", "en:cheeses", "en:quarks"], "allergens_tags": ["en:milk"]},
             "33333333": {"product_name": "Magerquark", "nutriments": N}, "44444444": {"product_name": "X1", "nutriments": {**N, "energy-kcal_100g": 30}}}[c]
        route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"status": 1, "product": P}))
    pg.route("https://world.openfoodfacts.org/**", off)
    r = pg.evaluate("async()=>{ const o=[]; for(const c of ['11111111','22222222','33333333','44444444']){ const i=await offLookup(c); if(!i){ o.push(null); continue; } const s=scoreFood(i,'muscle'); o.push([i.kcal,i.kat,i.allg||'',s.score==null?'-':s.score>70?'gut':s.score]); } return o; }")
    if r != [[118, "?", "", "-"], [118, "protdairy", "m", "gut"], [118, "?", "", "gut"], None]: fail(f"Online-Scan: {r}")
    # ---------- 6) Suche in Frankreich, Umschalten, Merken, Offline ----------
    pg.evaluate("landSet('fr')"); warte()
    # So wie beim Tippen: bekannte Marke des Landes in die Suche, oben muss diese Marke stehen
    MARKEN = dict(fr="président", gb="warburtons", ie="brennans", es="hacendado", it="mulino bianco", pl="mlekovita", nl="campina", be="delhaize", at="ja natürlich", ch="migros", lu="luxlait", pt="continente", mt="lidl", se="arla",
      no="tine", dk="arla", fi="valio", cz="madeta", sk="rajo", hu="spar", ro="zuzu", bg="верея", gr="δελτα", cy="χαραλαμπίδης", hr="dukat", si="mercator", rs="imlek", lt="rimi", lv="rimi", ee="tere", ua="яготинське", tr="ülker",
      us="chobani", ca="president's choice", mx="bimbo", br="sadia", ar="la serenísima", cl="colun", co="alpina", au="woolworths", nz="anchor", jp="明治", sg="fairprice", th="ซีพี", ph="nestlé", hk="vitasoy", my="nestlé", tw="統一", kr="오뚜기",
      il="תנובה", ae="almarai", sa="almarai", za="woolworths", ma="jaouda", tn="délice", dz="soummam", welt="nutella")
    MARKEN["in"] = "amul"; MARKEN["is"] = "ms"
    for k, q in MARKEN.items():
        pg.evaluate("k=>landSet(k)", k); warte()
        r = pg.evaluate("""q=>{ const h=document.createElement('div'), t=performance.now(); ui.query=q; h.innerHTML=scanResults(); ui.query=''; const R=[...h.querySelectorAll('.yrow')].map(x=>x.querySelector('.ynm').textContent);
          const N=s=>NORM(s).replace(/[^\\p{L}\\p{N}]/gu,''); return {n:R.length,top:R.slice(0,3),hit:R.slice(0,8).filter(x=>N(x).includes(N(q))).length,ms:Math.round(performance.now()-t)}; }""".replace("\\\\", "\\"), q)
        if r["hit"] < 2: fail(f"Suche {k} „{q}“: {r}")
        if r["ms"] > 1500: fail(f"Suche {k} zu langsam: {r['ms']} ms")
    if set(MARKEN) | {"de"} != set(LAENDER) | {"welt"}: fail(f"Land ohne Such-Test: {set(LAENDER) ^ set(MARKEN)}")
    pg.evaluate("landSet('fr')"); warte()
    for q in ["harrys", "st moret", "bonne maman"]:
        if pg.evaluate("q=>dbTop(q,5).length", q) < 3: fail(f"Frankreich: „{q}“ nicht gefunden")
    # Unbekanntes Land in den Daten (Import): wird verworfen
    if pg.evaluate("()=>[landOk('fr'),landOk('welt'),landOk('xx'),landOk('__proto__')]") != [True, True, False, False]: fail("landOk")
    if er: fail(f"JS-Fehler: {er[:3]}")
    cx.close()
    # Service Worker: Land gewählt → neu laden ohne Netz → Liste da, alte Liste gelöscht
    cx = b.new_context(locale="fr-FR", timezone_id="Europe/Paris", bypass_csp=True); pg = cx.new_page(); pg.goto(URL)
    warte(); pg.wait_for_function("navigator.serviceWorker.controller", timeout=60000)
    pg.reload(); warte()
    if pg.evaluate("land()") != "fr": fail("Frankreich nicht erkannt")
    pg.evaluate("landSet('pl')"); warte(); pg.wait_for_timeout(1500)
    keys = pg.evaluate("caches.open('forma-data').then(c=>c.keys()).then(k=>k.map(x=>x.url.split('/').slice(-2).join('/')))")
    if any("laender/fr" in k for k in keys) or not any("laender/pl" in k for k in keys): fail(f"Speicher: {keys}")
    pg.wait_for_timeout(300); cx.set_offline(True); pg.reload(); warte()
    if pg.evaluate("[land(),FOODDB.own>20000]") != ["pl", True]: fail(f"Offline: {pg.evaluate('[land(),FOODDB.own]')}")
    cx.close()
    # Deutscher Bestandsnutzer im Urlaub behält die deutsche Liste
    cx = b.new_context(locale="de-DE", timezone_id="Europe/Madrid", service_workers="block", bypass_csp=True); pg = cx.new_page(); pg.goto(URL)
    if pg.evaluate("()=>{ state.onboarded=true; delete state.profile.land; return land(); }") != "de": fail("Urlaub: Liste gewechselt")
    b.close()
print("Länder: alles in Ordnung" if not F else f"{len(F)} Fehler"); sys.exit(1 if F else 0)
