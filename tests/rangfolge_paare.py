# Erweiterte, forschungsbasierte Rangfolge-Paare für tests/rangfolge.py  (Format wie PAARE)
# Quellen-Kürzel: DAIRY-MA = Aghasi 2019 Clin Nutr / Juhl 2018 Nutrients (Milch, v. a. Magermilch ↑ Akne; Joghurt/Käse kaum)
#  GL-RCT = Smith 2007 AJCN (niedrige glyk. Last bessert Akne); O3 = Jung 2014 Acta Derm Venereol (Omega-3 bessert Akne)
#  OLIVE = Latreille 2012 PLoS One (Olivenöl ↓ Lichtalterung); ROSACEA = Li 2017 JAAD (Alkohol ↑ Rosazea)
#  UPF = Hall 2019 Cell Metab (ultraverarbeitet → +500 kcal/Tag); ED = Rolls 2009/2017 (Energiedichte, Sättigung)
#  SATIETY = Holt 1995 Satiety Index (Kartoffel höchster Wert); SSB = Malik 2013 (Zuckergetränke ↑ Gewicht)
#  JUICE = Muraki 2013 BMJ (Saft vs. ganzes Obst); DIAAS = FAO 2013 / van Vliet 2015 / Wilkinson 2007 (tierisch > pflanzlich, Milch > Soja)
#  PROT = Morton 2018 BJSM (Protein ↑ Muskelmasse); IARC = IARC 2015 (verarbeitetes Fleisch); COCO = Neelakantan 2020 Circulation
#  GI = Atkinson 2021 Int. GI tables; CAROT = Whitehead 2012 (Obst/Gemüse → Hautfarbe); EFSA-LAK = EFSA 2010 Laktose-Schwellen
#  WHEY = Cengiz 2017 Health Promot Perspect (Whey ↑ Akne, Fallserie); DGE = DGE-Vollkorn-Empfehlung

PAARE_EXT = [
 # ---------------- Haut ----------------
 ["skin","Skyr Natur","Milch 1,5 %"],              # DAIRY-MA: Magermilch stärkste Assoziation, fermentiert schwächer
 ["skin","Naturjoghurt 1,5 %","Milch 1,5 %"],      # DAIRY-MA: Joghurt nicht signifikant
 ["skin","Griechischer Joghurt","Milch 1,5 %"],    # DAIRY-MA
 ["skin","Skyr Natur","Fruchtjoghurt"],            # GL-RCT: Zuckerzusatz erhöht glyk. Last
 ["skin","Hüttenkäse","Pudding"],                  # GL-RCT: Zucker+Stärke
 ["skin","Naturjoghurt 3,5 %","Milchshake"],       # DAIRY-MA + GL-RCT
 ["skin","Lachsfilet (roh)","Kabeljau (roh)"],     # O3: EPA/DHA
 ["skin","Hering (roh)","Hähnchenbrust (roh)"],    # O3
 ["skin","Forelle (roh)","Fischstäbchen"],         # O3 + UPF (paniert, frittiert)
 ["skin","Lachsfilet (roh)","Backfisch"],          # O3 + frittiert
 ["skin","Lachsfilet (roh)","Salami"],             # O3 vs. IARC/Salz
 ["skin","Ei","Leberkäse"],                        # IARC: verarbeitetes Fleisch
 ["skin","Hähnchenbrust (roh)","Chicken Nuggets"], # UPF
 ["skin","Linsen gekocht","Reis gekocht"],         # GI ~30 vs ~70 (GL-RCT)
 ["skin","Linsen gekocht","Nudeln gekocht"],       # GI/Ballaststoffe
 ["skin","Vollkornnudeln gekocht","Nudeln gekocht"],# GL-RCT/DGE
 ["skin","Vollkornbrot","Brötchen"],               # GL-RCT
 ["skin","Roggenbrot","Toastbrot"],                # GL-RCT
 ["skin","Porridge","Cornflakes"],                 # GI ~55 vs ~80
 ["skin","Müsli","Granola"],                       # Zucker/Fett zugesetzt
 ["skin","Quinoa gekocht","Couscous gekocht"],     # GI
 ["skin","Bulgur gekocht","Couscous gekocht"],     # GI ~48 vs ~65, Vollkorn
 ["skin","Kichererbsen","Toastbrot"],              # GI
 ["skin","Süßkartoffel","Kartoffelchips"],         # CAROT + frittiert
 ["skin","Kartoffeln gekocht","Pommes"],           # frittiert
 ["skin","Brokkoli","Kartoffelchips"],             # Gemüse vs. UPF
 ["skin","Karotte","Gummibärchen"],                # CAROT vs. Zucker
 ["skin","Paprika","Pommes"],                      # Vit. C/CAROT
 ["skin","Spinat","Toastbrot"],                    # CAROT/GI
 ["skin","Rote Bete","Limonade"],                  # SSB/GL
 ["skin","Erdbeeren","Marmelade"],                 # ganzes Obst vs. Zucker
 ["skin","Blaubeeren","Muffin"],                   # Polyphenole vs. GL
 ["skin","Kiwi","Eistee"],                         # Vit. C vs. Zucker
 ["skin","Apfel","Honig"],                         # Fruchtzucker in Faser vs. Zucker pur (GL)
 ["skin","Haferflocken","Honig"],                  # GL
 ["skin","Vollkornbrot","Honig"],                  # GL
 ["skin","Walnüsse","Salzstangen"],                # ALA vs. Weißmehl
 ["skin","Leinsamen","Cornflakes"],                # ALA/Ballaststoffe vs. GI
 ["skin","Chiasamen","Zucker"],                    # trivial, Absicherung
 ["skin","Mandeln","Schokoriegel"],                # Vit. E vs. Zucker
 ["skin","Zartbitterschokolade","Nutella"],        # weniger Zucker, Flavanole
 ["skin","Olivenöl","Kokosöl"],                    # OLIVE; COCO (keine Hautbelege, LDL ↑)
 ["skin","Olivenöl","Butter"],                     # OLIVE (MUFA aus Olivenöl, nicht andere Fette)
 ["skin","Avocado","Mayonnaise"],                  # MUFA ganz vs. verarbeitet
 ["skin","Hummus","Mayonnaise"],                   # Hülsenfrucht vs. Öl/Ei-Emulsion
 ["skin","Sauerkraut","Kartoffelchips"],           # fermentiertes Gemüse vs. UPF
 ["skin","Gemüse (gemischt)","Pizza Salami"],      # UPF
 ["skin","Griechischer Salat","Döner"],            # Fast Food
 ["skin","Tofu Natur","Limonade"],                 # Soja-Isoflavone nie schlechter als Zuckergetränk
 ["skin","Ei","Proteinriegel"],                    # UPF
 ["skin","Tee","Limonade"],                        # SSB
 ["skin","Wasser","Cola Zero"],                    # Wasser nie schlechter
 ["skin","Wasser","Wein"],                         # ROSACEA
 ["skin","Tee","Bier"],                            # Alkohol
 ["skin","Wasser","Schnaps"],                      # ROSACEA (Spirituosen ↑)
 ["skin","Tee","Aperol Spritz"],                   # Alkohol+Zucker
 ["skin","Kaffee","Energy Drink"],                 # Zucker
 # ---------------- Muskeln ----------------
 ["muscle","Hähnchenbrust (roh)","Tofu Natur"],    # DIAAS + Proteinmenge (23 vs ~12 g)
 ["muscle","Putenbrust (roh)","Seitan"],           # DIAAS: Weizengluten lysinarm
 ["muscle","Rindersteak (roh)","Tofu Natur"],      # DIAAS
 ["muscle","Lachsfilet (roh)","Tofu Natur"],       # DIAAS
 ["muscle","Magerquark","Tofu Natur"],             # Casein, Leucin
 ["muscle","Vollmilch","Sojadrink"],               # Wilkinson 2007: Milch > Soja für MPS
 ["muscle","Milch 1,5 %","Haferdrink"],            # ~3,4 vs ~1 g Protein
 ["muscle","Milch 1,5 %","Mandeldrink"],           # ~3,4 vs ~0,5 g Protein
 ["muscle","Skyr Natur","Sojadrink"],              # Protein
 ["muscle","Proteinpulver","Sojadrink"],           # PROT
 ["muscle","Proteinpulver","Müsliriegel"],         # PROT
 ["muscle","Ei","Hummus"],                         # DIAAS
 ["muscle","Ei","Falafel"],                        # DIAAS + frittiert
 ["muscle","Ei","Croissant"],                      # Protein
 ["muscle","Hähnchenbrust (roh)","Chicken Nuggets"],# UPF, weniger Protein
 ["muscle","Hähnchenbrust (roh)","Döner"],         # Protein/Fett
 ["muscle","Hähnchenbrust (roh)","Wiener Würstchen"],# IARC
 ["muscle","Hähnchenbrust (roh)","Erdnussbutter"], # Protein/kcal, DIAAS
 ["muscle","Rindersteak (roh)","Burger"],          # Fast Food
 ["muscle","Schweinefleisch (roh)","Speck"],       # IARC
 ["muscle","Putenbrust (roh)","Kochschinken"],     # IARC/Salz
 ["muscle","Kabeljau (roh)","Backfisch"],          # frittiert
 ["muscle","Garnelen","Fischstäbchen"],            # UPF
 ["muscle","Forelle (roh)","Backfisch"],           # frittiert
 ["muscle","Magerquark","Frischkäse"],             # 12 vs ~6 g Protein
 ["muscle","Magerquark","Pudding"],                # Protein
 ["muscle","Skyr Natur","Fruchtjoghurt"],          # Protein
 ["muscle","Hüttenkäse","Saure Sahne"],            # 12 vs ~3 g Protein
 ["muscle","Naturjoghurt 3,5 %","Kaffeesahne"],    # Sahne kein Proteinlieferant
 ["muscle","Parmesan","Frischkäse"],               # 35 vs 6 g Protein
 ["muscle","Linsen gekocht","Reis gekocht"],       # 9 vs 2,5 g Protein
 ["muscle","Kidneybohnen","Nudeln gekocht"],       # Protein/Ballaststoffe
 ["muscle","Quinoa gekocht","Couscous gekocht"],   # vollständigeres Aminoprofil
 ["muscle","Kichererbsen","Senf"],                 # Senf = Würzmittel
 ["muscle","Ei","Senf"],                           # Absicherung
 ["muscle","Rinderhack (roh)","Frikadelle"],       # Paniermehl/Fett
 ["muscle","Hähnchenbrust (roh)","Gyros"],         # Fett/Salz
 # ---------------- Abnehmen ----------------
 ["lose","Hähnchenbrust (roh)","Schnitzel"],       # paniert/frittiert, ED
 ["lose","Kabeljau (roh)","Backfisch"],            # ED
 ["lose","Garnelen","Fischstäbchen"],              # ED/UPF
 ["lose","Putenbrust (roh)","Leberkäse"],          # ED, Protein/kcal
 ["lose","Hähnchenbrust (roh)","Chicken Nuggets"], # UPF
 ["lose","Kartoffeln gekocht","Kartoffelpuffer"],  # SATIETY + frittiert
 ["lose","Kartoffeln gekocht","Kroketten"],        # SATIETY
 ["lose","Kartoffeln gekocht","Bratkartoffeln"],   # ED (Fett)
 ["lose","Kartoffeln gekocht","Nudeln gekocht"],   # SATIETY (Kartoffel 323 vs Pasta 119), ED
 ["lose","Porridge","Granola"],                    # ED
 ["lose","Overnight Oats","Granola"],              # ED
 ["lose","Haferflocken","Müsliriegel"],            # Zucker/UPF
 ["lose","Linsen gekocht","Nudeln gekocht"],       # Protein+Ballaststoffe
 ["lose","Kidneybohnen","Toastbrot"],              # Ballaststoffe/ED
 ["lose","Vollkornbrot","Toastbrot"],              # Ballaststoffe, Sättigung
 ["lose","Roggenbrot","Croissant"],                # ED
 ["lose","Skyr Natur","Naturjoghurt 3,5 %"],       # Protein pro kcal
 ["lose","Magerquark","Griechischer Joghurt"],     # Protein pro kcal
 ["lose","Magerquark","Frischkäse"],               # ED
 ["lose","Naturjoghurt 1,5 %","Pudding"],          # Zucker
 ["lose","Hüttenkäse","Gouda"],                    # ED 100 vs 350 kcal
 ["lose","Ei","Kekse"],                            # Protein vs. UPF
 ["lose","Spiegelei","Croissant"],                 # Protein
 ["lose","Gurke","Nudeln gekocht"],                # ED
 ["lose","Salat","Brötchen"],                      # ED
 ["lose","Brokkoli","Pommes"],                     # ED
 ["lose","Zucchini","Kartoffelsalat"],             # ED
 ["lose","Sauerkraut","Pommes"],                   # ED
 ["lose","Gemüsesuppe","Lasagne"],                 # ED (Suppe als Vorspeise, Rolls)
 ["lose","Tomatensuppe","Pizza Margherita"],       # ED
 ["lose","Linseneintopf","Käsespätzle"],           # ED
 ["lose","Chili con Carne","Burger"],              # ED/UPF
 ["lose","Beeren (gemischt)","Datteln"],           # ED 40 vs 280 kcal
 ["lose","Mandeln","Schokoriegel"],                # Nüsse ohne Gewichtszunahme (Meta-Analysen) vs. UPF
 ["lose","Nussmischung","Kartoffelchips"],         # UPF
 ["lose","Walnüsse","Kekse"],                      # UPF
 ["lose","Wasser","Apfelsaft"],                    # SSB/flüssige kcal
 ["lose","Wasser","Orangensaft"],                  # SSB
 ["lose","Wasser","Bier"],                         # Alkohol-kcal
 ["lose","Tee","Smoothie"],                        # flüssige kcal
 ["lose","Apfelschorle","Apfelsaft"],              # halbe kcal
 ["lose","Cola Zero","Limonade"],                  # Rogers 2016: LNCS vs. Zucker
 ["lose","Kaffee","Latte Macchiato"],              # kcal
 # ---------------- Energie ----------------
 ["energy","Linsen gekocht","Toastbrot"],          # GI
 ["energy","Linsen gekocht","Kartoffelpüree"],     # GI ~30 vs ~85
 ["energy","Vollkornnudeln gekocht","Kartoffelpüree"],# GI ~45 vs ~85
 ["energy","Vollkornnudeln gekocht","Nudeln gekocht"],# DGE, Ballaststoffe
 ["energy","Vollkornbrot","Brötchen"],             # GI
 ["energy","Roggenbrot","Croissant"],              # GI/Fett
 ["energy","Quinoa gekocht","Couscous gekocht"],   # GI
 ["energy","Bulgur gekocht","Couscous gekocht"],   # GI
 ["energy","Porridge","Cornflakes"],               # GI
 ["energy","Müsli","Granola"],                     # Zucker
 ["energy","Kichererbsen","Reiswaffel"],           # GI ~30 vs ~80
 ["energy","Apfel","Gummibärchen"],                # Zucker-Crash
 ["energy","Banane","Schokoriegel"],               # Zucker
 ["energy","Orange","Limonade"],                   # SSB
 ["energy","Haferflocken","Honig"],                # GI
 ["energy","Vollkornbrot","Marmelade"],            # Zucker
 ["energy","Süßkartoffel","Pommes"],               # frittiert
 ["energy","Brokkoli","Kartoffelchips"],           # UPF
 ["energy","Spinat","Toastbrot"],                  # Eisen/Folat
 ["energy","Nussmischung","Schokoriegel"],         # langsame Energie
 ["energy","Mandeln","Kekse"],                     # GI
 ["energy","Overnight Oats","Muffin"],             # GI
 ["energy","Linseneintopf","Pizza Salami"],        # GI/UPF
 ["energy","Ei","Croissant"],                      # Protein
 ["energy","Hähnchenbrust (roh)","Currywurst"],    # UPF
 ["energy","Lachsfilet (roh)","Fischstäbchen"],    # UPF
 ["energy","Rindersteak (roh)","Leberkäse"],       # Häm-Eisen vs. IARC
 ["energy","Wasser","Cola"],                       # SSB
 ["energy","Wasser","Bier"],                       # Alkohol
 ["energy","Tee","Wein"],                          # Alkohol
 ["energy","Tee","Eistee"],                        # Zucker
 ["energy","Kaffee","Energy Drink"],               # Koffein ohne Zucker
 # ---------------- alle Ziele ----------------
 ["*","Kartoffeln gekocht","Pommes"],              # frittiert/UPF
 ["*","Hähnchenbrust (roh)","Chicken Nuggets"],    # UPF
 ["*","Haferflocken","Cornflakes"],                # Vollkorn vs. UPF
 ["*","Vollkornbrot","Toastbrot"],                 # DGE
 ["*","Lachsfilet (roh)","Fischstäbchen"],         # UPF
 ["*","Kabeljau (roh)","Backfisch"],               # frittiert
 ["*","Rindersteak (roh)","Leberkäse"],            # IARC
 ["*","Ei","Donut"],                               # UPF
 ["*","Linsen gekocht","Toastbrot"],               # Protein/Ballaststoffe/GI
 ["*","Mandeln","Schokoriegel"],                   # UPF
 ["*","Naturjoghurt 3,5 %","Pudding"],             # Zucker
 ["*","Brokkoli","Kartoffelchips"],                # UPF
 ["*","Wasser","Limonade"],                        # SSB
]

UNR = {"haut":{"stoert":["Unreinheiten"]}}
ROT = {"haut":{"stoert":["Rötung"]}}
TRO = {"haut":{"stoert":["Trockenheit"]}}
UNR_ROT_TRO = {"haut":{"stoert":["Unreinheiten","Rötung","Trockenheit"]}}
LAK = {"gesundheit":{"intol":["Laktose"]}}
GLU = {"gesundheit":{"intol":["Gluten"]}}
VEGI = {"gesundheit":{"stil":"Vegetarisch"}}
VEGAN = {"gesundheit":{"stil":"Vegan"}}
PRIMAL = {"gesundheit":{"stil":"Primal"}}          # echter Optionswert in coach.js (nicht „Primal / Paleo“)
NORED = {"gesundheit":{"meiden":["Rotes Fleisch","Milchprodukte"]}}
MUEDE = {"gesundheit":{"energie":"Ständig müde"}}
TIEF = {"gesundheit":{"energie":"Tief nach dem Essen"}}
SCHLAF = {"schlaf":{"stunden":"Unter 6"}}
KOMBI = {"haut":{"stoert":["Unreinheiten","Rötung"]},"gesundheit":{"stil":"Vegetarisch","intol":["Laktose"]}}

# [Antworten, Ziel, besser, schlechter]
PROFIL_PAARE = [
 [UNR,"skin","Skyr Natur","Vollmilch"],            # DAIRY-MA
 [UNR,"skin","Magerquark","Milch 1,5 %"],          # DAIRY-MA (Magermilch am stärksten)
 [UNR,"skin","Naturjoghurt 1,5 %","Milch 1,5 %"],  # DAIRY-MA
 [UNR,"skin","Ei","Milch 1,5 %"],                  # DAIRY-MA
 [UNR,"skin","Lachsfilet (roh)","Vollmilch"],      # O3 + DAIRY-MA
 [UNR,"skin","Wasser","Milch 1,5 %"],              # DAIRY-MA
 [UNR,"skin","Wasser","Kakao"],                    # Milch + Zucker
 [UNR,"skin","Ei","Proteinpulver"],                # WHEY
 [UNR,"skin","Lachsfilet (roh)","Proteinpulver"],  # WHEY vs. O3
 [UNR,"skin","Haferflocken","Cornflakes"],         # GL-RCT
 [UNR,"skin","Vollkornbrot","Toastbrot"],          # GL-RCT
 [UNR,"skin","Linsen gekocht","Reis gekocht"],     # GL-RCT
 [UNR,"skin","Apfel","Fruchtjoghurt"],             # Zucker + Milch
 [UNR,"skin","Walnüsse","Vollmilchschokolade"],    # Zucker + Milch
 [UNR,"lose","Skyr Natur","Fruchtjoghurt"],        # Basis bleibt
 [UNR,"muscle","Hähnchenbrust (roh)","Milch 1,5 %"],# Protein
 [ROT,"skin","Wasser","Wein"],                     # ROSACEA
 [ROT,"skin","Tee","Bier"],                        # ROSACEA
 [ROT,"skin","Kaffee","Wein"],                     # Li 2018 JAMA Derm: Kaffee ↓ Rosazea
 [ROT,"skin","Apfelschorle","Sekt"],               # Weißwein/Sekt ↑
 [ROT,"skin","Tee","Aperol Spritz"],               # Alkohol
 [ROT,"skin","Lachsfilet (roh)","Hähnchenbrust (roh)"],# O3 entzündungshemmend
 [TRO,"skin","Lachsfilet (roh)","Kabeljau (roh)"], # O3 Hautbarriere
 [TRO,"skin","Hering (roh)","Hähnchenbrust (roh)"],# O3
 [TRO,"skin","Walnüsse","Salzstangen"],            # ALA
 [TRO,"skin","Avocado","Reiswaffel"],              # Fett/Vit. E
 [TRO,"skin","Leinöl","Margarine"],                # ALA
 [TRO,"skin","Mandeln","Kartoffelchips"],          # Vit. E
 [UNR_ROT_TRO,"skin","Skyr Natur","Milch 1,5 %"],  # Kombination
 [UNR_ROT_TRO,"skin","Lachsfilet (roh)","Vollmilch"],
 [UNR_ROT_TRO,"skin","Wasser","Wein"],
 [UNR_ROT_TRO,"skin","Naturjoghurt 3,5 %","Vollmilch"],
 [LAK,"muscle","Hähnchenbrust (roh)","Magerquark"],# EFSA-LAK: Symptome
 [LAK,"muscle","Rindersteak (roh)","Skyr Natur"],  # EFSA-LAK
 [LAK,"muscle","Ei","Vollmilch"],                  # EFSA-LAK
 [LAK,"muscle","Gouda","Milch 1,5 %"],             # gereift ≈ laktosefrei
 [LAK,"skin","Emmentaler","Vollmilch"],            # gereift ≈ laktosefrei
 [LAK,"energy","Emmentaler","Vollmilch"],
 [LAK,"lose","Wasser","Milch 1,5 %"],
 [LAK,"energy","Ei","Vollmilch"],
 [LAK,"skin","Lachsfilet (roh)","Milch 1,5 %"],
 [GLU,"energy","Kartoffeln gekocht","Vollkornbrot"],# Zöliakie/NCGS
 [GLU,"energy","Reis gekocht","Nudeln gekocht"],
 [GLU,"energy","Quinoa gekocht","Bulgur gekocht"],
 [GLU,"muscle","Quinoa gekocht","Seitan"],         # Seitan = reines Gluten
 [GLU,"muscle","Linsen gekocht","Seitan"],
 [GLU,"lose","Kartoffeln gekocht","Vollkornnudeln gekocht"],
 [GLU,"skin","Kartoffeln gekocht","Roggenbrot"],
 [VEGI,"muscle","Hähnchenbrust (roh)","Tofu Natur"],# Ernährungsform darf Fleisch nicht abwerten
 [VEGI,"muscle","Rindersteak (roh)","Seitan"],
 [VEGI,"muscle","Lachsfilet (roh)","Tofu Natur"],
 [VEGI,"muscle","Putenbrust (roh)","Linsen gekocht"],
 [VEGI,"muscle","Thunfisch Dose","Kichererbsen"],
 [VEGI,"lose","Hähnchenbrust (roh)","Falafel"],
 [VEGI,"skin","Lachsfilet (roh)","Tofu Natur"],
 [VEGAN,"muscle","Hähnchenbrust (roh)","Tofu Natur"],
 [VEGAN,"muscle","Ei","Seitan"],
 [VEGAN,"muscle","Skyr Natur","Sojadrink"],
 [VEGAN,"muscle","Magerquark","Haferdrink"],
 [PRIMAL,"muscle","Ei","Tofu Natur"],
 [PRIMAL,"muscle","Hähnchenbrust (roh)","Seitan"],
 [PRIMAL,"lose","Hähnchenbrust (roh)","Tofu Natur"],
 [PRIMAL,"muscle","Rindersteak (roh)","Proteinriegel"],
 [NORED,"muscle","Rindersteak (roh)","Tofu Natur"],# „meiden“ nur Hinweis
 [NORED,"muscle","Skyr Natur","Tofu Natur"],
 [MUEDE,"energy","Rindersteak (roh)","Hähnchenbrust (roh)"],# Häm-Eisen
 [MUEDE,"energy","Linsen gekocht","Reis gekocht"],  # Eisen/GI
 [MUEDE,"energy","Spinat","Gurke"],                 # Eisen/Folat
 [TIEF,"energy","Linsen gekocht","Toastbrot"],      # GI
 [TIEF,"energy","Vollkornbrot","Brötchen"],
 [TIEF,"energy","Haferflocken","Cornflakes"],
 [TIEF,"lose","Vollkornbrot","Toastbrot"],
 [SCHLAF,"energy","Tee","Bier"],                    # Alkohol ↓ Tiefschlaf
 [SCHLAF,"energy","Wasser","Wein"],
 [KOMBI,"skin","Skyr Natur","Vollmilch"],
 [KOMBI,"skin","Wasser","Wein"],
 [KOMBI,"muscle","Hähnchenbrust (roh)","Tofu Natur"],
 [KOMBI,"muscle","Ei","Vollmilch"],
]
