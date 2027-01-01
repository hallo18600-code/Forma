"""Prüfung „Rangfolge“: Bewertungen müssen zur Studienlage passen – je Ziel und je Coach-Antwort.

Feste Vergleichspaare (besser > schlechter), bei denen die Forschung eindeutig ist, z. B.:
  - Haut: fermentierte Milchprodukte (Skyr, Quark, Joghurt) sind unproblematischer als Trinkmilch,
    fettarme Milch ist am ungünstigsten; Saft (schneller Zucker) schlechter als ganzes Obst und als Skyr;
    Omega-3-Fisch besser als magerer Fisch; Vollkorn besser als Weißmehl.
  - Muskeln: mehr hochwertiges Protein schlägt wenig Protein; frisches Fleisch schlägt Wurst.
  - Abnehmen: viel Volumen/Protein pro Kalorie schlägt kalorienreiche, getrunkene oder frittierte Kalorien.
  - Energie: langsame Kohlenhydrate und echte Nährstoffe schlagen Zucker und Energy Drinks.
Geprüft wird mit mehreren Profilen (ohne Fragebogen, Haut mit Unreinheiten, vegetarisch, Frau/Mann),
denn die Reihenfolge muss bei jeder Individualität stimmen.

Lokal starten (im Repo-Ordner):
  python3 -m http.server 8765 &
  python3 tests/rangfolge.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rangfolge_paare import PAARE_EXT, PROFIL_PAARE   # recherchierte Paare mit Quellen
import rangfolge_profile as RP                          # Paare je Profil (Alter, Geschlecht, Gewicht, Training …)
from playwright.sync_api import sync_playwright

URL = os.environ.get("APP_URL", "http://localhost:8765/index.html")

# [Ziel(e), besser, schlechter]  – Ziel "*" = alle vier
PAARE = [
 # Haut
 ["skin","Skyr Natur","Vollmilch"], ["skin","Magerquark","Milch 1,5 %"], ["skin","Naturjoghurt 3,5 %","Vollmilch"],
 ["skin","Naturjoghurt 1,5 %","Milch 1,5 %"], ["skin","Griechischer Joghurt","Vollmilch"], ["skin","Hüttenkäse","Milch 1,5 %"],
 ["skin","Vollmilch","Milch 1,5 %"], ["skin","Naturjoghurt 3,5 %","Fruchtjoghurt"], ["skin","Ei","Vollmilch"],
 ["skin","Skyr Natur","Apfelsaft"], ["skin","Apfel","Apfelsaft"], ["skin","Orange","Orangensaft"], ["skin","Wasser","Apfelsaft"],
 ["skin","Apfelsaft","Cola"], ["skin","Lachsfilet (roh)","Hähnchenbrust (roh)"], ["skin","Hering (roh)","Kabeljau (roh)"],
 ["skin","Vollkornbrot","Toastbrot"], ["skin","Haferflocken","Cornflakes"], ["skin","Süßkartoffel","Pommes"],
 ["skin","Blaubeeren","Gummibärchen"], ["skin","Zartbitterschokolade","Vollmilchschokolade"], ["skin","Walnüsse","Kartoffelchips"],
 ["skin","Olivenöl","Margarine"], ["skin","Avocado","Margarine"], ["skin","Skyr Natur","Pudding"], ["skin","Ei","Salami"],
 ["skin","Brokkoli","Pommes"], ["skin","Tee","Cola"],
 # Muskeln
 ["muscle","Skyr Natur","Vollmilch"], ["muscle","Magerquark","Naturjoghurt 3,5 %"], ["muscle","Hähnchenbrust (roh)","Salami"],
 ["muscle","Ei","Bratwurst"], ["muscle","Rindersteak (roh)","Leberkäse"], ["muscle","Thunfisch Dose","Fischstäbchen"],
 ["muscle","Hüttenkäse","Frischkäse"], ["muscle","Proteinpulver","Proteinriegel"], ["muscle","Linsen gekocht","Nudeln gekocht"],
 ["muscle","Haferflocken","Cornflakes"], ["muscle","Kichererbsen","Reiswaffel"], ["muscle","Lachsfilet (roh)","Fischstäbchen"],
 ["muscle","Griechischer Joghurt","Fruchtjoghurt"],
 ["*","Edamame","Kartoffelchips"], ["lose","Edamame","Tofu Natur"], ["skin","Edamame","Tofu Natur"], ["*","Linsen gekocht","Edamame"],   # ganze Bohne vor verarbeitetem Soja
 # Abnehmen
 ["lose","Magerquark","Sahne"], ["lose","Gurke","Kartoffelchips"], ["lose","Wasser","Cola"], ["lose","Cola Zero","Cola"],
 ["lose","Apfel","Apfelsaft"], ["lose","Skyr Natur","Fruchtjoghurt"], ["lose","Kartoffeln gekocht","Pommes"],
 ["lose","Haferflocken","Granola"], ["lose","Ei","Croissant"], ["lose","Brokkoli","Nudeln gekocht"],
 ["lose","Hähnchenbrust (roh)","Bratwurst"], ["lose","Beeren (gemischt)","Gummibärchen"], ["lose","Tee","Apfelschorle"],
 # Energie
 ["energy","Haferflocken","Cornflakes"], ["energy","Banane","Gummibärchen"], ["energy","Vollkornbrot","Toastbrot"],
 ["energy","Kartoffeln gekocht","Pommes"], ["energy","Wasser","Energy Drink"], ["energy","Lachsfilet (roh)","Salami"],
 ["energy","Linsen gekocht","Brötchen"], ["energy","Ei","Donut"], ["energy","Apfel","Apfelsaft"],
 # alle Ziele
 ["*","Vollmilch","Milchshake"], ["*","Skyr Natur","Pudding"], ["*","Naturjoghurt 3,5 %","Fruchtjoghurt"],
 ["*","Rindfleisch-Patty","Burger"], ["*","Rindfleisch-Patty","Cheeseburger"], ["*","Rindfleisch-Patty","Bratwurst"], ["lose","Rindersteak (roh)","Rindfleisch-Patty"],   # reines Fleisch ist kein Fast Food
 ["*","Honig","Zucker"], ["*","Rindersteak (roh)","Salami"], ["*","Kartoffeln gekocht","Kartoffelchips"], ["*","Haferflocken","Granola"],
]

PROFILE = {
 "ohne Fragebogen": {"answers": {}, "sex": "m"},
 "Frau ohne Fragebogen": {"answers": {}, "sex": "w"},
 "Haut: Unreinheiten": {"answers": {"haut": {"stoert": ["Unreinheiten"], "bild": "Gemischt"}}, "sex": "m"},
 "Haut: Unreinheiten + Rötung (Frau)": {"answers": {"haut": {"stoert": ["Unreinheiten", "Rötung"], "bild": "Fettig"}}, "sex": "w"},
 "vegetarisch": {"answers": {"gesundheit": {"stil": "Vegetarisch"}}, "sex": "w"},
 "Primal": {"answers": {"gesundheit": {"stil": "Primal"}}, "sex": "m"},
}

JS = r"""async ([PAARE,PROFILE,PP,PERS,BASIS])=>{
 const fails=[], G=["muscle","lose","skin","energy"]; let n=0;
 const byName=nm=>foods().find(f=>f.name===nm);
 for(const [pn,pr] of Object.entries(PROFILE)){
  state.coach.answers=JSON.parse(JSON.stringify(pr.answers)); state.profile.sex=pr.sex;
  R_SC.clear();
  for(const [gs,a,b] of PAARE){
   const A=byName(a), B=byName(b); if(!A||!B){ fails.push("Lebensmittel fehlt: "+(A?b:a)); continue; }
   for(const g of (gs==="*"?G:[gs])){ n++;
    const sa=scoreFood(A,g,state.coach.answers).score, sb=scoreFood(B,g,state.coach.answers).score;
    if(!(sa>sb)) fails.push(`[${pn}] ${g}: ${a} (${sa}) sollte besser sein als ${b} (${sb})`);
   }
  }
 }
 // Profil-spezifische Paare (z. B. Laktose-Unverträglichkeit, Unreinheiten, vegan)
 for(const [ans,g,a,b] of PP){ R_SC.clear(); state.coach.answers=JSON.parse(JSON.stringify(ans)); n++;
  const A=byName(a), B=byName(b); if(!A||!B){ fails.push("Lebensmittel fehlt: "+(A?b:a)); continue; }
  const sa=scoreFood(A,g,state.coach.answers).score, sb=scoreFood(B,g,state.coach.answers).score;
  if(!(sa>sb)) fails.push(`[${JSON.stringify(ans)}] ${g}: ${a} (${sa}) sollte besser sein als ${b} (${sb})`); }
 // Profil-Paare: Basisprofil + _profile, Rest = Antworten
 const keep=JSON.parse(JSON.stringify(state.profile));
 for(const [spec,g,a,b] of PERS){ const sp=JSON.parse(JSON.stringify(spec)), pf=sp._profile||{}; delete sp._profile;
  state.profile=Object.assign(JSON.parse(JSON.stringify(keep)),BASIS,pf); state.coach.answers=sp; R_SC.clear(); n++;
  const A=byName(a), B=byName(b); if(!A||!B){ fails.push("Lebensmittel fehlt: "+(A?b:a)); continue; }
  const sa=scoreFood(A,g).score, sb=scoreFood(B,g).score;
  if(!(sa>sb)) fails.push(`[${JSON.stringify(spec)}] ${g}: ${a} (${sa}) sollte besser sein als ${b} (${sb})`); }
 state.profile=keep; R_SC.clear();
 return {n, fails:[...new Set(fails)]};
}"""

def main():
    ok = True
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(locale="de-DE")
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(500)
        pg.evaluate("()=>{ seedDemo(); state.customs.push({id:'c-patty',type:'custom',name:'Rindfleisch-Patty',brand:'',kcal:254,protein:18,carbs:.5,fat:20,sugar:0,salt:1.1,processed:false}); }")   # Patty ohne Brot, Werte wie üblich auf der Packung
        r = pg.evaluate(JS, [PAARE + PAARE_EXT, PROFILE, PROFIL_PAARE, RP.PROFIL_PAARE_NEU, RP.BASIS_PROFIL])
        print(f"=== Rangfolge: {r['n']} Vergleiche geprüft")
        for f in r["fails"]: print("    ❌", f); ok = False
        if not r["fails"]: print("    ✅ alles in Ordnung")
        if errs: print("    ❌ JS-Fehler:", errs[:3]); ok = False
        b.close()
    print("\nERGEBNIS:", "✅ Alle Prüfungen bestanden" if ok else "❌ Fehler gefunden")
    sys.exit(0 if ok else 1)

main()
