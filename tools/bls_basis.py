"""Grundlebensmittel der App, für die es im BLS 4.0 genau dasselbe Lebensmittel gibt: Nährwerte und Mikronährstoffe von dort.
Liest bls.json (tools/build_bls.py) und schreibt bls-basis.js. Aufruf im Repo-Ordner: python3 tools/bls_basis.py
Fehlt im BLS ein Wert (z. B. Ballaststoffe bei Lachs), bleibt der bisherige Wert der App stehen."""
import json
MAP = """hafer=Hafer Flocken|banane=Banane roh|ei=Hühnerei roh|huhn=Hähnchen Brustfilet, roh|reis=Reis poliert, gekocht|lachs=Lachs roh
quark=Speisequark Magerstufe, Magerquark < 10 % Fett i. Tr.|linsen=Linse reif, gekocht|kartoffel=Kartoffel geschält, gekocht|nudeln=Teigwaren eifrei, gekocht
apfel=Apfel roh|beeren=Heidelbeere roh|brokkoli=Broccoli roh|avocado=Avocado roh|mandeln=Mandel süß|rind=Rind Hackfleisch, roh|kaese=Gouda 48 % Fett i. Tr.|tofu=Tofu
thunfisch=Thunfisch im eigenen Saft, Konserve, abgetropft|skyr=Skyr, Frischkäse < 10 % Fett i. Tr.|g-vollkornnudeln-gekocht=Vollkornteigwaren eifrei, gekocht
g-couscous-gekocht=Couscous (Hartweizen) gekocht|g-bulgur-gekocht=Bulgur (Hartweizen) gekocht|g-quinoa-gekocht=Quinoa weiß, gekocht|g-putenbrust=Pute Brust, ohne Haut, roh
g-rindersteak=Rind Steak (Rücken) roh|g-forelle=Forelle roh|g-kabeljau=Dorsch/Kabeljau, roh|g-hering=Hering roh|g-garnelen=Garnele/Granat/Krabbe, roh
g-vollmilch=Vollmilch frisch, 3,5 % Fett, pasteurisiert|g-milch-1-5=Milch fettarm, frisch, 1,5 % Fett, pasteurisiert|g-emmentaler=Emmentaler mind. 45 % Fett i. Tr.
g-mozzarella=Mozzarella mind. 45 % Fett i. Tr.|g-feta=Feta mind. 45 % Fett i. Tr.|g-birne=Birne roh|g-orange=Orange roh|g-mandarine=Mandarine roh|g-weintrauben=Weintraube weiß, roh
g-erdbeeren=Erdbeere roh|g-himbeeren=Himbeere roh|g-kiwi=Kiwi roh|g-ananas=Ananas roh|g-mango=Mango roh|g-wassermelone=Wassermelone roh|g-pfirsich=Pfirsich roh|g-kirschen=Süßkirsche roh
g-datteln=Dattel getrocknet|g-rosinen=Rosine/Sultanine (Weinbeere getrocknet)|g-tomate=Tomate roh|g-gurke=Gurke roh|g-paprika=Gemüsepaprika rot, roh|g-karotte=Karotte/Möhre, roh
g-blumenkohl=Blumenkohl roh|g-zucchini=Zucchini roh|g-aubergine=Aubergine roh|g-spinat=Spinat roh|g-salat=Kopfsalat roh|g-zwiebel=Speisezwiebel roh|g-champignons=Champignon roh
g-kichererbsen=Kichererbse reif, gekocht|g-kidneybohnen=Kidneybohne reif, gekocht|g-kurbis=Kürbis Hokkaido (C. maxima) roh|g-rote-bete=Rote Rübe/Rote Bete, roh
g-saurkraut=Sauerkraut abgetropft, roh|g-walnusse=Walnuss|g-haselnusse=Haselnuss|g-cashewkerne=Cashewkern|g-sonnenblumenkerne=Sonnenblumenkern|g-leinsamen=Leinsamen
g-brombeeren=Brombeere roh|g-zitrone=Zitrone roh|g-grapefruit=Grapefruit roh|g-pflaumen=Pflaume roh|g-aprikose=Aprikose roh|g-granatapfel=Granatapfel roh|g-feigen=Feige roh
g-spargel=Spargel roh|g-rosenkohl=Rosenkohl roh|g-lauch=Porree/Lauch, roh|g-kohlrabi=Kohlrabi roh|g-radieschen=Radieschen roh|g-rucola=Rucola roh|g-feldsalat=Feldsalat/Rapunzel, roh
g-knoblauch=Knoblauch roh|g-honig=Honig|g-olivenol=Olivenöl|g-leinol=Leinöl|g-kokosol=Kokosöl|g-butter=Süßrahmbutter|g-kartoffelpuree=Kartoffelpüree mit Milch 1,5 % Fett"""
R = {r[1]: r for r in json.load(open("bls.json", encoding="utf-8"))["rows"]}
out = {}
for p in MAP.replace("\n", "|").split("|"):
    k, n = p.split("=")
    if n not in R: print("fehlt:", p, [x for x in R if x.lower().startswith(n.split()[0].lower()[:6])][:6]); continue
    r = R[n]; out[k] = [r[0]] + r[2:10] + [r[11]]
open("bls-basis.js", "w", encoding="utf-8").write(
    "// Erzeugt mit tools/bls_basis.py – nicht von Hand ändern.\n"
    "// Nährwerte pro 100 g aus dem Bundeslebensmittelschlüssel (BLS) 4.0, Max Rubner-Institut, CC BY 4.0, gerundet.\n"
    "// [BLS-Code, kcal, Eiweiß, Kohlenhydrate, Fett, Zucker, Ballaststoffe, Salz, ges. Fett, {Mikronährstoffe ab 15 % NRV}]\n"
    "const BLS_BASE=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    'BASE_FOODS.forEach(f=>{ const b=BLS_BASE[f.id]; if(!b) return; f.bls=b[0];\n'
    '  ["kcal","protein","carbs","fat","sugar","fiber","salt","sat"].forEach((k,i)=>{ if(b[i+1]!=null) f[k]=b[i+1]; }); if(b[9]&&Object.keys(b[9]).length) f.mic=b[9]; if(/^(Arla|Kölln)$/.test(f.brand)) f.brand="Natur"; });\n')
print(len(out), "Grundlebensmittel")
