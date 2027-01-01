"""Zeichnet Nährwerttabellen (mehrere Sprachen, gerade/schief/unscharf) für den Test der Texterkennung. Aufruf: bilder.py <ordner>"""
import json, os, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
out = sys.argv[1]; os.makedirs(out, exist_ok=True); random.seed(7)
FONT = next(f for f in ["/System/Library/Fonts/Supplemental/Arial.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"] if os.path.exists(f))
T = {
 "de": ("Nährwerte", "pro 100 g", "pro 30 g", ["Energie", "Fett", "davon gesättigte Fettsäuren", "Kohlenhydrate", "davon Zucker", "Ballaststoffe", "Eiweiß", "Salz"]),
 "fr": ("Valeurs nutritionnelles", "Pour 100 g", "Par 30 g", ["Énergie", "Matières grasses", "dont acides gras saturés", "Glucides", "dont sucres", "Fibres alimentaires", "Protéines", "Sel"]),
 "es": ("Información nutricional", "Por 100 g", "Por 30 g", ["Valor energético", "Grasas", "de las cuales saturadas", "Hidratos de carbono", "de los cuales azúcares", "Fibra alimentaria", "Proteínas", "Sal"]),
 "it": ("Valori nutrizionali", "per 100 g", "per 30 g", ["Energia", "Grassi", "di cui acidi grassi saturi", "Carboidrati", "di cui zuccheri", "Fibre", "Proteine", "Sale"]),
 "en": ("Typical values", "per 100 g", "per 30 g", ["Energy", "Fat", "of which saturates", "Carbohydrate", "of which sugars", "Fibre", "Protein", "Salt"]),
 "nl": ("Voedingswaarde", "per 100 g", "per 30 g", ["Energie", "Vetten", "waarvan verzadigde vetzuren", "Koolhydraten", "waarvan suikers", "Vezels", "Eiwitten", "Zout"]),
 "pl": ("Wartość odżywcza", "w 100 g", "w 30 g", ["Wartość energetyczna", "Tłuszcz", "w tym kwasy tłuszczowe nasycone", "Węglowodany", "w tym cukry", "Błonnik", "Białko", "Sól"]),
}
P = [dict(f=7.0, sat=1.3, c=58.7, su=0.7, fi=10.0, p=13.5, sa=0.02), dict(f=3.5, sat=2.3, c=4.7, su=4.7, fi=0, p=3.4, sa=0.13), dict(f=28.9, sat=9.6, c=52.9, su=31.8, fi=3.2, p=6.1, sa=0.59), dict(f=0.4, sat=0.1, c=12.9, su=9.9, fi=1.9, p=0.9, sa=1.25)]
soll = {}
for sp, (titel, h1, h2, W) in T.items():
    for pi, p in enumerate(P):
        for art, (dreh, blur, tausch) in {"gerade": (0, 0, False), "schief": (1.2, 0.8, False), "stark": (-3, 2.2, False), "portion_zuerst": (0.5, 0.6, True)}.items():
            kcal = round(4 * p["c"] + 9 * p["f"] + 4 * p["p"] + 2 * p["fi"]); kj = round(kcal * 4.184)
            n = lambda v, d=1: f"{v:.{d}f}".replace(".", "." if sp == "en" else ",") + " g"
            Z = [(f"{kj} kJ / {kcal} kcal", f"{round(kj*.3)} kJ / {round(kcal*.3)} kcal")] + [(n(p[k], 2 if k == "sa" else 1), n(p[k] * .3, 2 if k == "sa" else 1)) for k in ("f", "sat", "c", "su", "fi", "p", "sa")]
            im = Image.new("RGB", (1500, 900), (246, 244, 238)); d = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, 38); y = 90
            cols = (760, 1130) if not tausch else (1130, 760)
            for links, a, b in [(titel, h1, h2)] + [(w, *z) for w, z in zip(W, Z)]:
                d.text((70, y), links, font=f, fill=(25, 25, 30))
                for x, t in ((cols[0], a), (cols[1], b)): d.text((x, y), t, font=ImageFont.truetype(FONT, 34), fill=(25, 25, 30))
                d.line((60, y + 54, 1470, y + 54), fill=(150, 150, 150), width=2); y += 78
            im = im.rotate(dreh, resample=Image.BICUBIC, expand=True, fillcolor=(120, 110, 100)).filter(ImageFilter.GaussianBlur(blur)); name = f"{sp}_{pi}_{art}"
            im.save(f"{out}/{name}.png"); soll[name] = dict(kcal=kcal, p=p["p"], c=p["c"], su=p["su"], f=p["f"], sa=p["sa"])
json.dump(soll, open(f"{out}/soll.json", "w")); print(len(soll), "Bilder")
