# Profil-spezifische Rangfolge-Paare (Vorschlag). Format: [antworten, ziel, besser, schlechter]
# "_profile" = Felder, die vor dem Test auf das Basisprofil gelegt werden; Rest = state.coach.answers.
# Basisprofil (vom Test zu setzen): BASIS_PROFIL unten. Kennzeichnung: # NEU = scheitert heute, kodiert neue Regel; # WACHE = hält heute, darf nicht kippen.
# Quellen: PROTAGE = Bauer 2013 JAMDA (PROT-AGE, 1,0–1,2 g/kg ab 65), Moore 2015 J Gerontol (ältere brauchen ~0,40 g/kg/Mahlzeit), DGE 2017 (65+: 1,0 g/kg)
#  EFSA-FE = EFSA 2015 DRV Eisen (Frauen prämenopausal 16 mg, postmenopausal 11 mg); IOM 2001 (Vegetarier ×1,8 Eisenbedarf)
#  FODMAP = Black 2022 Gut (NMA: Low-FODMAP beste Diät bei Reizdarm-Symptomen); Halmos 2014 Gastroenterology
#  EFSA-YOG = EFSA 2010;8(10):1763 (lebende Joghurtkulturen verbessern Laktoseverdauung – zugelassene Angabe); EFSA 2010 Laktose ≤12 g meist vertragen
#  OATS = EFSA/Codex: Hafer von Natur aus glutenfrei, oft kontaminiert; „glutenfrei“-Hafer meist vertragen (Pinto-Sanchez 2017 Gastroenterology)
#  CAF = Gardiner 2023 Sleep Med Rev (Koffein ↓ Schlafdauer ~45 min, Einschlafen später; Kaffee ≥8,8 h vor dem Schlaf meiden); Drake 2013
#  ALC-SLEEP = Ebrahim 2013 Alcohol Clin Exp Res; ED = Rolls 2017; BMI = WHO (<18,5 Untergewicht)
#  ACSM = Thomas 2016 (ACSM/AND/DC: Ausdauer 6–10 g KH/kg); GL-ACNE = Smith 2007 AJCN; WHEY = nur Fallserien (Cengiz 2017) → schwach
#  HAIR = Almohanna 2019 Dermatol Ther (Eisen/Zink/Protein bei diffusem Ausfall; nicht bei androgenetischem)
#  OMEGA-ALA = EFSA 2009/2012 (ALA-Angabe zugelassen); COCO = Neelakantan 2020 Circulation

BASIS_PROFIL = {"sex":"m","age":30,"height":178,"weight":76,"activity":1.55,"trainFreq":"Gar nicht","trainType":None,"fish":"oft"}

A55   = {"_profile":{"age":55}}
A62   = {"_profile":{"age":62}}
A72W  = {"_profile":{"sex":"w","age":72,"weight":60,"height":162}}
WF    = {"_profile":{"sex":"w","age":28,"weight":60,"height":168}}
WPM   = {"_profile":{"sex":"w","age":58,"weight":66,"height":166}}
VW    = {"_profile":{"sex":"w","age":28,"weight":60,"height":168,"fish":"wenig"},"gesundheit":{"stil":"Vegetarisch"}}
VWM   = {"_profile":{"sex":"w","age":28,"weight":60,"height":168,"fish":"wenig"},"gesundheit":{"stil":"Vegetarisch","energie":"Ständig müde"}}
VG    = {"_profile":{"sex":"w","age":30,"weight":58,"height":165,"fish":"wenig"},"gesundheit":{"stil":"Vegan"}}
UW    = {"_profile":{"sex":"w","age":20,"weight":48,"height":168}}          # BMI 17
OB    = {"_profile":{"weight":104}}                                         # BMI 33
END5  = {"_profile":{"trainFreq":"5× oder öfter","trainType":"Ausdauer","activity":1.725}}
SED   = {"_profile":{"activity":1.2,"trainFreq":"Gar nicht"}}
SLP   = {"schlaf":{"ein":"Dauert","kaffee":"Oft"}}
SLP2  = {"schlaf":{"ein":"Wach in der Nacht","stunden":"Unter 6","morgen":"Gerädert"}}
BLO   = {"gesundheit":{"bauch":"Oft"}}
LAKx  = {"gesundheit":{"intol":["Laktose"]}}
GLUx  = {"gesundheit":{"intol":["Gluten"]}}
UNRx  = {"haut":{"stoert":["Unreinheiten"]}}
TROx  = {"haut":{"stoert":["Trockenheit"]}}
HAIRD = {"haare":{"stoert":"Fallen viel aus","ausfall":"Überall dünner"}}

PROFIL_PAARE_NEU = [
 # --- Alter ≥50: Protein/Leucin (PROTAGE) – auch beim Ziel Muskeln, nur proteindichte Lebensmittel (g/100 kcal), nicht Nüsse/Hafer
 [A62,"lose","Hähnchenbrust (roh)","Gurke"],          # NEU  (heute 92 vs 94)
 [A62,"lose","Magerquark","Paprika"],                 # NEU  (heute 94 vs 94)
 [A55,"lose","Skyr Natur","Gurke"],                   # NEU  (heute 94 vs 94)
 [A72W,"lose","Hähnchenbrust (roh)","Gurke"],        # WACHE (+4 ab 65 auch ohne Fragebogen)  (heute 95 vs 94)
 [A72W,"muscle","Hähnchenbrust (roh)","Haferflocken"],# WACHE: Hafer ist keine Proteinquelle  (heute 94 vs 89)
 [A72W,"muscle","Skyr Natur","Tofu Natur"],           # WACHE: Leucin/DIAAS  (heute 93 vs 57)
 [A72W,"skin","Ei","Walnüsse"],                       # NEU  (heute 94 vs 95)
 # --- Eisen: Frauen < 51 auch beim Ziel Abnehmen; vegetarisch stärker pflanzliches Eisen; kein Fleisch-Eisen-Bonus bei Vegetariern
 [WF,"lose","Kidneybohnen","Kartoffeln gekocht"],     # WACHE  (heute 83 vs 81)
 [WF,"lose","Linsen gekocht","Kartoffeln gekocht"],   # WACHE  (heute 88 vs 81)
 [VW,"skin","Linsen gekocht","Kartoffeln gekocht"],   # NEU (heute Gleichstand)  (heute 77 vs 77)
 [VW,"lose","Kichererbsen","Reis gekocht"],           # NEU  (heute 81 vs 81)
 [VW,"muscle","Tofu Natur","Seitan"],                 # WACHE  (heute 57 vs 40)
 [VWM,"energy","Linsen gekocht","Rindersteak (roh)"], # WACHE: Fleisch soll keinen Eisen-Bonus für Vegetarier bekommen  (heute 98 vs 97)
 [WPM,"lose","Brokkoli","Linsen gekocht"],            # WACHE: nach 50 kein Frauen-Eisenbonus  (heute 96 vs 88)
 # --- Vegan/vegetarisch mit wenig Fisch: Omega-3 aus ALA statt Fisch-Bonus
 [VG,"energy","Leinöl","Kokosöl"],                    # WACHE (ALA vs. gesättigt)  (heute 74 vs 60)
 [VG,"lose","Chiasamen","Mandeln"],                   # WACHE  (heute 76 vs 66)
 [VG,"energy","Walnüsse","Cashewkerne"],              # NEU  (heute 82 vs 82)
 [VG,"skin","Walnüsse","Cashewkerne"],                # WACHE  (heute 92 vs 89)
 # --- Untergewicht (BMI < 18,5) mit Ziel Abnehmen: keine Belohnung für „wenig kcal“
 [UW,"lose","Vollkornbrot","Gurke"],                  # NEU  (heute 72 vs 94)
 [UW,"lose","Haferflocken","Cola Zero"],              # WACHE  (heute 78 vs 55)
 [UW,"lose","Nussmischung","Reiswaffel"],             # WACHE  (heute 61 vs 36)
 # --- Übergewicht + Abnehmen: Energiedichte (ED)
 [OB,"lose","Apfel","Nussmischung"],                  # WACHE  (heute 75 vs 61)
 [OB,"lose","Kartoffeln gekocht","Mandeln"],          # WACHE  (heute 81 vs 66)
 [OB,"lose","Gemüsesuppe","Studentenfutter"],         # WACHE  (heute 72 vs 53)
 # --- Ausdauer häufig: Kohlenhydrate (ACSM), auch beim Abnehmen in kleinerem Umfang
 [END5,"energy","Kartoffeln gekocht","Gurke"],        # WACHE  (heute 91 vs 66)
 [END5,"lose","Haferflocken","Proteinriegel"],        # WACHE  (heute 78 vs 22)
 [END5,"muscle","Reis gekocht","Salzstangen"],        # WACHE  (heute 69 vs 22)
 [SED,"energy","Linsen gekocht","Reis gekocht"],      # WACHE: kein Carb-Bonus ohne Training  (heute 93 vs 74)
 # --- Schlaf: Koffein & Alkohol
 [SLP,"energy","Tee","Kaffee"],                       # WACHE  (heute 76 vs 64)
 [SLP,"lose","Wasser","Cola Zero"],                   # WACHE  (heute 94 vs 51)
 [SLP,"skin","Apfelschorle","Energy Drink"],          # WACHE  (heute 47 vs 5)
 [SLP2,"energy","Wasser","Espresso"],                 # WACHE  (heute 90 vs 64)
 [SLP2,"energy","Tee","Bier"],                        # WACHE  (heute 76 vs 5)
 # --- Bauch oft aufgebläht: FODMAP (nur Verträglichkeit, kein Heilversprechen)
 [BLO,"lose","Tomate","Zwiebel"],                     # NEU  (heute 94 vs 95)
 [BLO,"skin","Karotte","Mango"],                      # WACHE  (heute 96 vs 89)
 [BLO,"energy","Kartoffeln gekocht","Toastbrot"],     # WACHE  (heute 87 vs 46)
 [BLO,"lose","Gurke","Zwiebel"],                      # NEU  (heute 94 vs 95)
 [BLO,"lose","Paprika","Zwiebel"],                    # NEU  (heute 94 vs 95)
 [BLO,"skin","Blaubeeren","Birne"],                   # WACHE  (heute 96 vs 89)
 [BLO,"skin","Kiwi","Apfel"],                         # WACHE  (heute 96 vs 88)
 [BLO,"lose","Karotte","Knoblauch"],                  # WACHE  (heute 93 vs 90)
 [BLO,"energy","Haferflocken","Toastbrot"],           # WACHE  (heute 95 vs 46)
 # --- Laktose: Joghurt (lebende Kulturen) milder als Trinkmilch
 [LAKx,"skin","Naturjoghurt 1,5 %","Vollmilch"],      # NEU  (heute 27 vs 31)
 [LAKx,"lose","Naturjoghurt 1,5 %","Milch 1,5 %"],    # NEU  (heute 48 vs 49)
 [LAKx,"muscle","Griechischer Joghurt","Vollmilch"],  # WACHE  (heute 47 vs 43)
 # --- Gluten: Hafer milder als Weizen (Hinweis „glutenfrei gekennzeichnet“)
 [GLUx,"lose","Haferflocken","Vollkornbrot"],         # WACHE  (heute 53 vs 47)
 [GLUx,"energy","Haferflocken","Brötchen"],           # WACHE  (heute 70 vs 22)
 # --- Unreinheiten: glykämische Last; Whey nur moderat abwerten (Evidenz schwach)
 [UNRx,"skin","Kartoffeln gekocht","Toastbrot"],      # WACHE  (heute 77 vs 36)
 [UNRx,"skin","Haferflocken","Cornflakes"],           # WACHE  (heute 92 vs 12)
 [UNRx,"muscle","Proteinpulver","Linsen gekocht"],    # NEU (heute Deckel 75 auch bei Ziel Muskeln)  (heute 75 vs 82)
 # --- Trockenheit: Barriere-Fette = ungesättigt (Fisch, Nüsse, Saaten, Olive), nicht Butter/Kokos/Rind
 [TROx,"skin","Leinöl","Kokosöl"],                    # WACHE  (heute 89 vs 72)
 [TROx,"skin","Walnüsse","Butter"],                   # WACHE  (heute 97 vs 57)
 [TROx,"skin","Lachsfilet (roh)","Rindersteak (roh)"],# WACHE (Rind heute „Gute Fette“)  (heute 98 vs 90)
 # --- Haare (diffuser Ausfall): Eisen/Zink/Protein
 [HAIRD,"lose","Linsen gekocht","Reis gekocht"],      # WACHE  (heute 92 vs 81)
 [HAIRD,"skin","Ei","Reiswaffel"],                    # WACHE  (heute 95 vs 38)
]

