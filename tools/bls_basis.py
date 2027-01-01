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
g-saurkraut=Sauerkraut abgetropft, roh|g-walnusse=Walnuss|g-haselnusse=Haselnuss|g-cashewkerne=Cashewkern|g-sonnenblumenkerne=Sonnenblumenkern|g-kurbiskerne=Kürbiskern|g-leinsamen=Leinsamen
g-brombeeren=Brombeere roh|g-zitrone=Zitrone roh|g-grapefruit=Grapefruit roh|g-pflaumen=Pflaume roh|g-aprikose=Aprikose roh|g-granatapfel=Granatapfel roh|g-feigen=Feige roh
g-spargel=Spargel roh|g-rosenkohl=Rosenkohl roh|g-lauch=Porree/Lauch, roh|g-kohlrabi=Kohlrabi roh|g-radieschen=Radieschen roh|g-rucola=Rucola roh|g-feldsalat=Feldsalat/Rapunzel, roh
g-knoblauch=Knoblauch roh|g-honig=Honig|g-olivenol=Olivenöl|g-leinol=Leinöl|g-kokosol=Kokosöl|g-butter=Süßrahmbutter|g-kartoffelpuree=Kartoffelpüree mit Milch 1,5 % Fett
brot=Vollkornbrot|cola=Colagetränk koffeinhaltig|joghurt=Joghurt mild, mind. 3,5 % Fett|erdnuss=Erdnussbutter/Erdnusscreme|haferdrink=Haferdrink ungesüßt|granola=Knuspermüsli (Granola) gesüßt, gebacken|schoko=Vollmilchschokolade
pommes=Pommes frites|chips=Kartoffelchips/Stapelchips, diverse Sorten|salami=Salami|salat=Griechischer Salat|g-brotchen=Weizenbrötchen|g-roggenbrot=Roggenbrot|g-mischbrot=Roggenmischbrot|g-toastbrot=Weizentoastbrot/Buttertoastbrot|g-vollkorntoast=Weizenvollkorntoastbrot
g-vollkornbrotchen=Vollkornbrötchen|g-croissant=Croissant (Hefeblätterteig/Plunderteig)|g-knackebrot=Roggenvollkornknäckebrot|g-reiswaffel=Reiswaffeln ungesalzen|g-fruchtjoghurt=Joghurt mild, max. 3,8 % Fett, mit Fruchtzubereitung, gesüßt
g-naturjoghurt-1-5=Joghurt fettarm, mind. 1,5 % bis max. 1,8 % Fett|g-huttenkase=Körniger Frischkäse mind. 20 % Fett i. Tr.|g-frischkase=Frischkäsezubereitung Natur, mind. 60 % Fett i. Tr.
g-parmesan=Parmesan mind. 30 % Fett i. Tr.|g-camembert=Camembert mind. 50 % Fett i. Tr.|g-margarine=Pflanzenmargarine Vollfett, angereichert mit Vitaminen|g-sahne=Schlagsahne mind. 30 % Fett|g-schmand=Sauerrahm/Schmand, mind. 20 % Fett
g-saure-sahne=Sauerrahm/Saure Sahne, mind. 10 % Fett|g-creme-fraiche=Sauerrahm/Creme fraiche, 30 % Fett|g-kaffeesahne=Kaffeesahne mind. 10 % Fett|g-sojadrink=Sojadrink ungesüßt|g-mandeldrink=Mandeldrink ungesüßt
g-wiener-wurstchen=Wiener Würstchen|g-leberkase=Leberkäse|g-bratwurst=Bratwurst gebraten|g-fleischwurst=Fleischwurst|g-kochschinken=Schwein Kochschinken, Kochpökelware|g-leberwurst=Delikatess Leberwurst/Feine Leberwurst/Gutsleberwurst|g-speck=Schwein Frühstücksspeck, Rohpökelware, geräuchert
g-hackfleisch=Rind/Schwein, Hackfleisch gemischt, roh|g-schnitzel=Schweineschnitzel paniert, gebraten|g-falafel=Falafel (Kichererbsenbällchen) frittiert|g-hummus=Hummus/Kichererbsenmus|g-fischstabchen=Fischstäbchen (Alaska-Seelachs) paniert, tiefgefroren, gebraten ohne Fett (Ofen)
g-spiegelei=Spiegelei gebraten|g-ruhrei=Rührei gebraten|g-omelett=Omelett gebraten|g-mais=Zuckermais Konserve, abgetropft|g-erbsen=Erbse grün, gekocht|g-grune-bohnen=Bohne grün, gekocht|g-rotkohl=Rotkohl roh
g-oliven=Oliven grün, gesäuert, abgetropft|g-erdnusse=Erdnuss geröstet|g-pistazien=Pistazie geröstet ohne Fett|g-chiasamen=Chia-Samen|g-zartbitterschokolade=Bitterschokolade|g-nutella=Nuss-Nougat-Creme|g-gummibarchen=Fruchtgummi (Gummibonbon)
g-marmelade=Konfitüre extra|g-zucker=Zucker weiß (Raffinadezucker/Weißzucker)|g-eis=Vanilleeis|g-kasekuchen=Käsekuchen/Quarkkuchen (Mürbeteig)|g-kuchen=Kuchen aus Rührmasse/Rührkuchen|g-donut=Donut (Hefeteig) frittiert, mit Schokoladenglasur|g-brownie=Brownies|g-pudding=Vanillepudding, Flammeri, zubereitet aus Pulver und Milch 3,5 % Fett
g-kaffee=Kaffee (Getränk)|g-espresso=Espresso (Getränk)|g-cappuccino=Cappuccino (Getränk) mit Milch 3,5 % Fett|g-latte-macchiato=Latte macchiato (Getränk) mit Milch 3,5 % Fett|g-tee=Schwarztee (Getränk)|g-apfelsaft=Apfelsaft|g-orangensaft=Orangensaft
g-bier=Pilsner Bier|g-eistee=Eistee mit Zitronen-/Pfirsichgeschmack, gesüßt|g-limonade=Zitronenlimonade|g-sekt=Qualitätsschaumwein, Sekt, trocken|g-radler=Radler (Pilsner Bier mit Zitronenlimonade)
g-kakao=Milchmischgetränk 3,5 % Fett, mit Kakao/Schokolade, gesüßt|g-milchshake=Milchshake 3,5 % Fett, aromatisiert, gesüßt|g-ketchup=Tomatenketchup|g-senf=Senf mittelscharf|g-sojasauce=Sojasauce/Sojasoße|g-mayonnaise=Mayonnaise (Fertigprodukt)|g-pesto=Pesto verde
g-burger=Hamburger|g-cheeseburger=Cheeseburger|g-doner=Döner Kebab, Fladenbrot gefüllt mit Grillfleisch (Kalb/Rind), Rohkost und Sauce|g-currywurst=Currywurst mit Curryketchup|g-gulasch=Gulasch einfach (mit Rindfleisch)
g-lasagne=Lasagne al forno, Teigwaren geschichtet mit Bechamel- und Bologneser Sauce, mit Käse überbacken|g-spaghetti-bolognese=Eierteigwaren mit Bologneser Sauce|g-spaghetti-carbonara=Eierteigwaren mit Carbonara Sauce|g-bolognese-sosse=Bologneser Sauce mit Rinderhackfleisch
g-chili-con-carne=Chili con carne (mit Rinderhackfleisch)|g-gemusesuppe=Gemüsesuppe|g-huhnersuppe=Hühnersuppe mit Hühnerfleisch und Suppengemüse|g-tomatensuppe=Tomatensuppe gebunden|g-kartoffelsuppe=Kartoffelsuppe mit Gemüsebrühe, gebunden|g-linseneintopf=Linsen-Eintopf mit Suppengemüse und Kartoffeln
g-kartoffelsalat=Kartoffelsalat mit Mayonnaise|g-kartoffelpuffer=Kartoffelpuffer/Reibekuchen, gebraten|g-kartoffelknodel=Kartoffelklöße halb und halb|g-kroketten=Kartoffelkroketten|g-bratkartoffeln=Bratkartoffeln aus Pellkartoffeln, mit Zwiebeln|g-gnocchi=Gnocchi gekocht
g-ravioli=Eier-Frischteigwaren Ravioli (Fleischfüllung) gekocht|g-kasespatzle=Eier-Frischteigwaren Spätzle mit Käse (Käsespätzle)|g-frikadelle=Frikadellen gebraten|g-gyros=Gyros (Schweinefleisch) gebraten
g-risotto=Risotto mit Butter und Parmesan|g-milchreis=Milchreis gesüßt, mit Milch 3,5 % Fett|g-griessbrei=Grießbrei einfach, gesüßt|g-kaiserschmarrn=Kaiserschmarren (mit Milch 3,5 % Fett) gebraten|g-pfannkuchen=Pfannkuchen/Eierkuchen, ungesüßt, mit Milch 3,5 % Fett, gebraten
g-apfelmus=Apfelmus|g-studentenfutter=Studentenfutter|g-salzstangen=Salzbrezeln/Salzstangen (Laugendauergebäck)|g-weisse-bohnen=Gartenbohne reif, gekocht|g-schwarze-bohnen=Gartenbohne reif, gekocht|g-edamame=Sojabohne unreif (Edamame) roh|g-zuckerschoten=Zuckererbse gekocht|g-staudensellerie=Bleichsellerie roh|g-chinakohl=Chinakohl roh|g-grunkohl=Grünkohl gekocht|g-fruhlingszwiebel=Frühlingszwiebel/Lauchzwiebel, roh
g-gewurzgurken=Gurke gesäuert (Gewürzgurke) abgetropft|g-sesam=Sesam|g-pekannusse=Pekannuss|g-kokosraspel=Kokos Fruchtfleisch, geraspelt, getrocknet|g-pizza-margherita=Pizza Margherita (mit Tomatensauce, Mozzarella)"""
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
