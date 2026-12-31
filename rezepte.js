// Life Maxxing – „Was passt heute noch?“: Rezepte, deren Mengen an die übrigen Kalorien und das fehlende Eiweiß angepasst werden.
// Texte selbst geschrieben, Fotos von Pexels (rezepte/QUELLEN.txt). Nährwerte werden aus den Zutaten (BASE_FOODS) gerechnet, nichts ist geschätzt.
//
// Zutat: [Lebensmittel-ID, Menge für 1 Portion in g, Rolle]
// Foto und Zutaten müssen zusammenpassen: was man auf dem Bild sieht, steht im Rezept und umgekehrt. ov = steht über Nacht im Kühlschrank
// Rollen: p = Eiweiß-Teil, c = Beilage, f = Fett/Topping, v = Gemüse/Obst (bleibt gleich). Jede Rolle wird getrennt größer oder kleiner.
const RZ=[
 {id:"porridge",n:"Porridge mit Blaubeeren und Walnüssen",t:10,s:["breakfast"],z:[["hafer",55,"c"],["g-vollmilch",200,"p"],["banane",60,"v"],["beeren",60,"v"],["g-walnusse",12,"f"]],a:["Haferflocken mit der Milch aufkochen.","Bei kleiner Hitze 5 Minuten rühren, bis der Brei cremig ist.","Mit Blaubeeren, Bananenscheiben und Walnüssen belegen."]},
 {id:"bananen",n:"Porridge mit gebratener Banane",t:10,s:["breakfast"],z:[["hafer",70,"c"],["banane",120,"v"],["mandeln",12,"f"],["g-kokosol",4,"f"]],a:["Haferflocken mit der dreifachen Menge Wasser aufkochen.","Bei kleiner Hitze 5 Minuten rühren, bis der Brei cremig ist.","Banane längs halbieren, in Kokosöl kurz anbraten und mit gehackten Mandeln darauf geben."]},
 {id:"kiwibowl",n:"Porridge mit Kiwi und Walnüssen",t:10,s:["breakfast"],z:[["hafer",55,"c"],["g-sojadrink",200,"p"],["g-kiwi",120,"v"],["g-walnusse",10,"f"],["g-kurbiskerne",8,"f"],["g-chiasamen",5,"v"]],a:["Haferflocken mit dem Sojadrink aufkochen.","Bei kleiner Hitze 5 Minuten rühren, bis der Brei cremig ist.","Mit Kiwischeiben, Walnüssen, Kürbiskernen und Chiasamen belegen und mit etwas Zimt bestreuen."]},
 {id:"oats",n:"Overnight Oats mit Brombeeren",t:5,ov:1,s:["breakfast"],z:[["hafer",55,"c"],["g-vollmilch",120,"p"],["joghurt",100,"p"],["g-leinsamen",10,"f"],["g-chiasamen",5,"f"],["g-brombeeren",100,"v"]],a:["Haferflocken, Leinsamen, Chiasamen, Milch und Joghurt in einem Glas verrühren.","Über Nacht in den Kühlschrank stellen.","Morgens umrühren und mit Brombeeren belegen."]},
 {id:"skyr",n:"Skyr-Bowl mit Erdbeeren und Mandeln",t:5,s:["breakfast","snack"],z:[["skyr",250,"p"],["g-erdbeeren",120,"v"],["g-granatapfel",30,"v"],["hafer",30,"c"],["mandeln",12,"f"]],a:["Skyr in eine Schale geben und glatt rühren.","Erdbeeren waschen und in Stücke schneiden.","Mit Haferflocken, Granatapfelkernen und Mandeln bestreuen."]},
 {id:"huettenkaese",n:"Hüttenkäse mit Erdbeeren",t:10,s:["breakfast","snack"],z:[["g-huttenkase",200,"p"],["g-erdbeeren",120,"v"],["hafer",25,"c"],["g-walnusse",8,"f"],["g-honig",8,"c"]],a:["Haferflocken und gehackte Walnüsse mit dem Honig in der Pfanne kurz rösten.","Hüttenkäse in eine Schale geben.","Mit Erdbeeren und den gerösteten Haferflocken belegen."]},
 {id:"pancakes",n:"Bananen-Pfannkuchen mit Blaubeeren",t:15,s:["breakfast"],z:[["ei",2,"p","st"],["banane",120,"c"],["hafer",40,"c"],["beeren",60,"v"],["g-butter",5,"f"]],a:["Banane zerdrücken und mit Eiern und Haferflocken verrühren.","Kleine Pfannkuchen in Butter bei mittlerer Hitze von jeder Seite 2–3 Minuten braten.","Mit Blaubeeren servieren."]},
 {id:"ruehrei",n:"Rührei mit Vollkornbrot",t:10,s:["breakfast","dinner"],z:[["ei",3,"p","st"],["brot",2,"c","st"],["g-vollmilch",20,"v"],["g-butter",8,"f"]],a:["Eier mit der Milch verquirlen und mit Salz und Pfeffer würzen.","Butter in der Pfanne schmelzen und die Eier bei mittlerer Hitze stocken lassen.","Mit Petersilie bestreuen und mit dem Brot servieren."]},
 {id:"omelett",n:"Omelett mit Pilzen und Feta",t:15,s:["breakfast","lunch","dinner"],z:[["ei",3,"p","st"],["g-champignons",60,"v"],["g-feta",40,"f"],["g-gurke",80,"v"],["g-tomate",80,"v"],["g-butter",6,"f"],["g-feldsalat",30,"v"]],a:["Eier verquirlen und mit Salz und Pfeffer würzen.","Pilze in Butter anbraten, Eier darübergeben und stocken lassen.","Mit Feta, Gurke, Tomate und Feldsalat servieren."]},
 {id:"eier",n:"Eier-Teller mit Gemüse und Walnüssen",t:15,s:["breakfast","lunch","snack"],z:[["ei",2,"p","st"],["g-gurke",100,"v"],["g-karotte",60,"v"],["g-tomate",60,"v"],["g-rucola",30,"v"],["g-walnusse",15,"f"]],a:["Eier 7–9 Minuten kochen, abschrecken und schälen.","Gurke und Karotte in Stifte schneiden.","Mit Rucola, Tomaten, halbierten Eiern und Walnüssen anrichten."]},
 {id:"avobrot",n:"Vollkornbrot mit Avocado und Ei",t:15,s:["breakfast","dinner"],z:[["brot",2,"c","st"],["avocado",80,"f"],["ei",2,"p","st"],["g-sonnenblumenkerne",8,"f"]],a:["Eier 9 Minuten kochen, abschrecken und schälen.","Brot toasten und mit Avocado belegen.","Eier halbieren, darauflegen und mit Kernen, Salz und Pfeffer bestreuen."]},
 {id:"nussbrot",n:"Vollkornbrot mit Erdnussbutter und Banane",t:5,s:["breakfast","snack"],z:[["brot",2,"c","st"],["erdnuss",25,"p"],["banane",100,"v"]],a:["Brot toasten und mit Erdnussbutter bestreichen.","Banane in Scheiben schneiden und darauflegen.","Mit etwas Zimt bestreuen."]},
 {id:"steakei",n:"Steak mit Spiegeleiern und Kartoffeln",t:25,s:["breakfast","lunch","dinner"],z:[["g-rindersteak",150,"p"],["ei",2,"p","st"],["kartoffel",150,"c"],["g-rucola",30,"v"],["g-tomate",60,"v"],["g-olivenol",10,"f"],["g-champignons",50,"v"],["g-weisse-bohnen",40,"v"]],a:["Kartoffeln würfeln, Pilze halbieren und beides in der Hälfte des Olivenöls etwa 15 Minuten goldbraun braten.","Steak in der heißen Pfanne von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen.","Eier im restlichen Öl braten, bis das Eiweiß fest ist, Bohnen erwärmen und alles mit Rucola und Tomaten servieren."]},
 {id:"shakshuka",n:"Shakshuka",t:25,s:["breakfast","lunch","dinner"],z:[["ei",3,"p","st"],["g-tomate",300,"v"],["g-paprika",100,"v"],["g-zwiebel",50,"v"],["g-olivenol",8,"f"]],a:["Zwiebel und Paprika klein schneiden und in Olivenöl anbraten.","Gehackte Tomaten dazugeben, mit Kreuzkümmel, Salz und Paprikapulver würzen und 10 Minuten köcheln lassen.","Eier hineinschlagen und zugedeckt garen, bis das Eiweiß fest ist. Mit Petersilie bestreuen."]},
 {id:"lachs",n:"Lachs mit Kartoffeln und grünen Bohnen",t:25,s:["lunch","dinner"],z:[["lachs",150,"p"],["kartoffel",250,"c"],["g-grune-bohnen",150,"v"],["g-olivenol",8,"f"]],a:["Kartoffeln und Bohnen in Salzwasser garen.","Lachs in Olivenöl von jeder Seite 3–4 Minuten braten, bis er innen nicht mehr glasig ist.","Kartoffeln kurz in der Pfanne anrösten und alles zusammen servieren."]},
 {id:"lachsspargel",n:"Lachs mit grünem Spargel",t:20,s:["lunch","dinner"],z:[["lachs",160,"p"],["g-spargel",200,"v"],["kartoffel",100,"c"],["g-butter",8,"f"],["g-zitrone",15,"v"]],a:["Kartoffeln in Salzwasser garen.","Lachs und Spargel in Butter 8–10 Minuten braten, bis der Lachs innen nicht mehr glasig ist.","Mit Zitronensaft, Salz und Pfeffer würzen und zusammen servieren."]},
 {id:"kabeljau",n:"Kabeljau mit Karottenpüree und Kartoffeln",t:30,s:["lunch","dinner"],z:[["g-kabeljau",200,"p"],["kartoffel",200,"c"],["g-karotte",120,"v"],["g-zuckerschoten",80,"v"],["g-radieschen",40,"v"],["g-olivenol",10,"f"],["g-zitrone",10,"v"]],a:["Kartoffeln, Karotten und Zuckerschoten in Salzwasser garen.","Kabeljau in der Hälfte des Olivenöls von jeder Seite 3–4 Minuten braten, bis er sich leicht zerteilen lässt.","Die Hälfte der Karotten mit dem restlichen Öl, Zitronensaft und Salz pürieren. Alles mit Radieschen anrichten."]},
 {id:"garnelen",n:"Gebratener Reis mit Garnelen",t:20,s:["lunch","dinner"],z:[["g-garnelen",180,"p"],["reis",200,"c"],["g-paprika",80,"v"],["g-zucchini",60,"v"],["g-fruhlingszwiebel",30,"v"],["g-knoblauch",5,"v"],["g-olivenol",8,"f"],["g-sesam",3,"f"]],a:["Reis nach Packung kochen.","Paprika, Zucchini, Frühlingszwiebel und Knoblauch in Olivenöl 5 Minuten anbraten.","Garnelen dazugeben, 3–4 Minuten braten, bis sie rosa sind, mit dem Reis mischen und mit Sesam bestreuen."]},
 {id:"thunbowl",n:"Thunfisch-Bowl mit Ei und Kichererbsen",t:15,s:["lunch","dinner"],z:[["thunfisch",120,"p"],["ei",1,"p","st"],["g-kichererbsen",100,"c"],["g-salat",60,"v"],["g-gewurzgurken",50,"v"],["g-rotkohl",50,"v"],["g-zwiebel",30,"v"],["g-olivenol",10,"f"]],a:["Ei 9 Minuten kochen, abschrecken und schälen.","Kichererbsen abspülen, Thunfisch abtropfen lassen, Zwiebel und Gewürzgurken würfeln.","Alles mit Salat und Rotkohl anrichten und mit Olivenöl, Salz und Pfeffer würzen."]},
 {id:"steaksalat",n:"Steak auf buntem Salat",t:20,s:["lunch","dinner"],z:[["g-rindersteak",180,"p"],["kartoffel",120,"c"],["g-salat",80,"v"],["g-tomate",120,"v"],["g-zwiebel",30,"v"],["g-olivenol",12,"f"]],a:["Kartoffeln garen und halbieren.","Steak in der heißen Pfanne von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen.","Salat, Tomate und Zwiebel mit Olivenöl mischen und das Steak in Streifen darauflegen."]},
 {id:"steakofen",n:"Steak mit Ofenkartoffeln",t:40,s:["lunch","dinner"],z:[["g-rindersteak",200,"p"],["kartoffel",300,"c"],["g-tomate",100,"v"],["g-olivenol",10,"f"]],a:["Kartoffeln in Spalten schneiden und mit Olivenöl und Salz mischen.","Bei 200 °C etwa 30 Minuten im Ofen rösten.","Steak in der heißen Pfanne von jeder Seite 2–4 Minuten braten, 5 Minuten ruhen lassen und mit den Tomaten servieren."]},
 {id:"rindbowl",n:"Rinderhack mit Reis und Spiegelei",t:20,s:["lunch","dinner"],z:[["rind",120,"p"],["reis",180,"c"],["ei",1,"p","st"],["g-paprika",60,"v"],["g-knoblauch",5,"v"],["g-sojasauce",8,"v"]],a:["Reis nach Packung kochen.","Hackfleisch ohne Öl krümelig braten, bis es durch ist, dann Paprika und Knoblauch mitbraten und mit Sojasauce würzen.","Ei braten, bis das Eiweiß fest ist, und alles auf dem Reis anrichten."]},
 {id:"suess",n:"Gefüllte Süßkartoffel mit Hackfleisch",t:50,s:["lunch","dinner"],z:[["g-susskartoffel",300,"c"],["rind",120,"p"],["g-grunkohl",60,"v"],["g-zwiebel",40,"v"],["g-champignons",60,"v"],["g-grune-bohnen",80,"v"],["joghurt",40,"f"]],a:["Süßkartoffel einstechen und bei 200 °C etwa 45 Minuten im Ofen backen.","Hackfleisch ohne Öl mit gewürfelter Zwiebel krümelig braten, bis es durch ist, dann Pilze und Grünkohl mitbraten. Bohnen in Salzwasser garen.","Süßkartoffel aufschneiden, füllen und mit gewürztem Joghurt beträufeln."]},
 {id:"rindbrokkoli",n:"Rindfleisch mit Brokkoli",t:20,s:["lunch","dinner"],z:[["g-rindersteak",180,"p"],["brokkoli",250,"v"],["g-paprika",80,"v"],["g-zwiebel",50,"v"],["g-knoblauch",5,"v"],["g-olivenol",12,"f"],["g-sesam",3,"f"]],a:["Rindfleisch in dünne Streifen schneiden und in heißem Olivenöl scharf anbraten, dann herausnehmen.","Brokkoli, Paprika, Zwiebel und Knoblauch mit einem Schuss Wasser 6–8 Minuten garen.","Fleisch wieder dazugeben, mit Salz, Pfeffer und Chili würzen und mit Sesam bestreuen."]},
 {id:"rindreis",n:"Rindfleisch-Pfanne mit Süßkartoffel und Paprika",t:25,s:["lunch","dinner"],z:[["g-rindersteak",150,"p"],["g-susskartoffel",220,"c"],["g-paprika",150,"v"],["g-zwiebel",50,"v"],["g-olivenol",8,"f"]],a:["Süßkartoffel klein würfeln und in der Hälfte des Olivenöls etwa 12 Minuten braten, dann herausnehmen.","Rindfleisch würfeln und im restlichen Öl scharf anbraten.","Paprika und Zwiebel 5 Minuten mitbraten, Süßkartoffel dazugeben und würzen."]},
 {id:"roellchen",n:"Hackröllchen mit Kartoffelpüree",t:35,s:["lunch","dinner"],z:[["rind",150,"p"],["g-kartoffelpuree",250,"c"],["g-rotkohl",80,"v"],["g-zwiebel",30,"v"],["g-zitrone",15,"v"]],a:["Hackfleisch mit gewürfelter Zwiebel, Salz, Pfeffer und Kreuzkümmel verkneten und zu Röllchen formen.","In der heißen Pfanne ohne Öl rundum etwa 10 Minuten braten, bis sie durch sind.","Mit Kartoffelpüree, Rotkohl und Zitrone servieren."]},
 {id:"frikadelle",n:"Frikadelle mit Ofenkartoffeln",t:40,s:["lunch","dinner"],z:[["rind",150,"p"],["kartoffel",250,"c"],["g-gurke",80,"v"],["g-tomate",60,"v"],["g-paprika",60,"v"],["g-zwiebel",20,"v"],["quark",50,"p"],["g-olivenol",8,"f"]],a:["Kartoffeln in Spalten schneiden, mit Olivenöl und Salz mischen und bei 200 °C etwa 30 Minuten rösten.","Hackfleisch mit gewürfelter Zwiebel, Salz und Pfeffer verkneten, flach formen und von jeder Seite etwa 5 Minuten braten, bis es durch ist.","Mit Gurke, Tomate, Paprika und gewürztem Quark servieren."]},
 {id:"bolo",n:"Vollkornnudeln Bolognese",t:30,s:["lunch","dinner"],z:[["rind",120,"p"],["g-vollkornnudeln-gekocht",220,"c"],["g-tomate",200,"v"],["g-zwiebel",40,"v"],["g-karotte",40,"v"],["g-parmesan",10,"f"],["g-olivenol",5,"f"]],a:["Nudeln nach Packung kochen.","Hackfleisch in Olivenöl krümelig braten, bis es durch ist, dann Zwiebel und Karotte mitbraten.","Gehackte Tomaten dazugeben, 15 Minuten köcheln lassen und mit Parmesan servieren."]},
 {id:"hreis",n:"Hähnchen-Paprika-Pfanne",t:25,s:["lunch","dinner"],z:[["huhn",160,"p"],["reis",180,"c"],["g-paprika",120,"v"],["g-lauch",50,"v"],["g-olivenol",8,"f"],["g-sesam",2,"f"]],a:["Reis nach Packung kochen.","Hähnchen in Streifen schneiden und in Olivenöl braten, bis es innen nicht mehr rosa ist.","Paprika und Lauch dazugeben, 5 Minuten mitbraten, würzen, mit dem Reis anrichten und mit Sesam bestreuen."]},
 {id:"brokkolireis",n:"Hähnchen mit Brokkoli",t:25,s:["lunch","dinner"],z:[["huhn",180,"p"],["reis",180,"c"],["brokkoli",200,"v"],["g-olivenol",8,"f"],["g-sojasauce",10,"v"],["g-honig",5,"v"],["g-sesam",3,"f"]],a:["Reis nach Packung kochen.","Hähnchen in Streifen schneiden und in Olivenöl braten, bis es innen nicht mehr rosa ist. Sojasauce und Honig kurz mit einkochen.","Brokkoli 5 Minuten dämpfen, alles mit dem Reis anrichten und mit Sesam bestreuen."]},
 {id:"ananas",n:"Hähnchen-Bowl mit Ananas und Avocado",t:20,s:["lunch","dinner"],z:[["huhn",180,"p"],["g-ananas",150,"c"],["avocado",80,"f"],["g-tomate",100,"v"],["g-salat",60,"v"],["g-olivenol",5,"f"]],a:["Hähnchen mit Salz und Paprikapulver würzen und in Olivenöl braten, bis es innen nicht mehr rosa ist.","Ananas in Scheiben schneiden und in derselben Pfanne kurz anbraten.","Mit Avocado, Tomaten und Salat anrichten."]},
 {id:"haehnchensalat",n:"Hähnchen-Linsen-Salat mit Feta",t:20,s:["lunch","dinner"],z:[["huhn",180,"p"],["linsen",80,"c"],["g-feta",40,"f"],["g-salat",80,"v"],["g-gurke",120,"v"],["g-karotte",40,"v"],["g-olivenol",10,"f"]],a:["Hähnchen würzen und in etwas Olivenöl braten, bis es innen nicht mehr rosa ist.","Salat und Gurke klein schneiden, Karotte raspeln und alles mit den gekochten Linsen und dem übrigen Olivenöl mischen.","Feta würfeln und mit dem Hähnchen darauflegen."]},
 {id:"haehnchen",n:"Hähnchen mit Ofengemüse",t:40,s:["lunch","dinner"],z:[["huhn",180,"p"],["kartoffel",200,"c"],["brokkoli",120,"v"],["g-karotte",100,"v"],["g-olivenol",10,"f"]],a:["Kartoffeln und Karotten in Stifte schneiden, mit der Hälfte des Olivenöls und Salz mischen und bei 200 °C etwa 30 Minuten rösten.","Brokkoli die letzten 15 Minuten mitgaren.","Hähnchen mit Rosmarin würzen und im restlichen Öl braten, bis es innen nicht mehr rosa ist."]},
 {id:"hummushuhn",n:"Hähnchenschenkel mit Hummus",t:40,s:["lunch","dinner"],z:[["g-hahnchenschenkel",180,"p"],["g-hummus",80,"c"],["g-kichererbsen",80,"c"],["g-salat",60,"v"],["g-olivenol",5,"f"],["g-zitrone",10,"v"]],a:["Hähnchen (ohne Knochen gewogen) mit Olivenöl, Salz und Paprikapulver einreiben.","Bei 200 °C etwa 35 Minuten im Ofen garen, bis das Fleisch innen nicht mehr rosa ist.","Mit Hummus, Kichererbsen und Salat anrichten und mit Zitronensaft beträufeln."]},
 {id:"ofenkartoffel",n:"Ofenkartoffeln mit Kräuterquark",t:45,s:["lunch","dinner"],z:[["kartoffel",350,"c"],["quark",200,"p"],["g-olivenol",10,"f"],["g-knoblauch",3,"v"]],a:["Kartoffeln halbieren, mit Olivenöl, Salz und Rosmarin mischen.","Bei 200 °C etwa 35 Minuten im Ofen rösten.","Quark mit Knoblauch, Kräutern, Salz und einem Schuss Wasser glatt rühren und dazu servieren."]},
 {id:"grsalat",n:"Griechischer Salat",t:10,s:["lunch","dinner"],z:[["g-feta",80,"p"],["g-tomate",150,"v"],["g-gurke",100,"v"],["g-paprika",80,"v"],["g-zwiebel",30,"v"],["g-oliven",30,"f"],["g-olivenol",8,"f"]],a:["Tomate, Gurke, Paprika und Zwiebel klein schneiden.","Mit Oliven und Olivenöl mischen.","Feta darüberlegen und mit Oregano bestreuen."]},
 {id:"caprese",n:"Tomate mit Mozzarella",t:5,s:["lunch","dinner","snack"],z:[["g-mozzarella",125,"p"],["g-tomate",250,"v"],["g-oliven",15,"f"],["g-olivenol",8,"f"]],a:["Tomaten und Mozzarella in Scheiben schneiden.","Abwechselnd auf einen Teller legen.","Mit Oliven, Olivenöl, Salz, Pfeffer und frischem Basilikum servieren."]},
 {id:"suppe",n:"Kürbissuppe mit Kürbiskernen",t:35,s:["lunch","dinner"],z:[["g-kurbis",350,"c"],["kartoffel",100,"c"],["g-zwiebel",50,"v"],["g-sahne",30,"f"],["g-kurbiskerne",15,"p"],["g-butter",5,"f"]],a:["Kürbis, Kartoffel und Zwiebel klein schneiden und in Butter anbraten.","Mit Wasser bedecken, 20 Minuten köcheln lassen und fein pürieren.","Sahne unterrühren, mit Salz und Muskat würzen und mit Kürbiskernen bestreuen."]},
 {id:"linsen",n:"Linsensuppe",t:30,s:["lunch","dinner"],z:[["linsen",300,"p"],["g-karotte",100,"v"],["g-zwiebel",50,"v"],["g-tomate",100,"v"],["g-olivenol",10,"f"],["g-staudensellerie",50,"v"],["g-zitrone",15,"v"]],a:["Zwiebel, Karotte und Sellerie klein schneiden und in Olivenöl anbraten.","Linsen, Tomate und Wasser dazugeben und 20 Minuten köcheln lassen.","Pürieren und mit Zitronensaft, Salz, Pfeffer und Kreuzkümmel würzen."]},
 {id:"bohnensuppe",n:"Bohnensuppe mit Gemüse",t:30,s:["lunch","dinner"],z:[["g-kidneybohnen",110,"p"],["g-weisse-bohnen",90,"p"],["kartoffel",120,"c"],["g-karotte",100,"v"],["g-tomate",200,"v"],["g-paprika",70,"v"],["g-olivenol",10,"f"]],a:["Kartoffel, Karotte und Paprika klein schneiden und in Olivenöl anbraten.","Tomaten, Bohnen und Wasser dazugeben und 20 Minuten köcheln lassen.","Mit Salz, Pfeffer und Paprikapulver würzen und mit Petersilie bestreuen."]},
 {id:"linsencurry",n:"Linsen-Curry",t:30,s:["lunch","dinner"],z:[["linsen",220,"p"],["reis",150,"c"],["g-tomate",120,"v"],["g-spinat",50,"v"],["g-zwiebel",50,"v"],["g-kokosol",10,"f"]],a:["Reis nach Packung kochen.","Zwiebel in Kokosöl anbraten, Currypulver kurz mitrösten, dann Linsen, Tomaten und etwas Wasser dazugeben.","15 Minuten köcheln lassen, Spinat unterrühren, salzen und mit dem Reis servieren."]},
 {id:"curry",n:"Kichererbsen-Curry",t:30,s:["lunch","dinner"],z:[["g-kichererbsen",200,"p"],["reis",150,"c"],["g-tomate",150,"v"],["brokkoli",60,"v"],["g-zucchini",60,"v"],["g-zwiebel",60,"v"],["g-knoblauch",5,"v"],["g-kokosol",10,"f"]],a:["Reis nach Packung kochen.","Zwiebel und Knoblauch in Kokosöl anbraten und Currypulver kurz mitrösten.","Tomaten, Kichererbsen, Brokkoli und Zucchini dazugeben, 15 Minuten köcheln lassen, salzen und mit dem Reis servieren."]},
 {id:"chili",n:"Bohnen-Chili mit Mais",t:30,s:["lunch","dinner"],z:[["g-schwarze-bohnen",200,"p"],["g-mais",80,"c"],["g-tomate",250,"v"],["g-paprika",100,"v"],["g-zwiebel",50,"v"],["g-olivenol",10,"f"]],a:["Zwiebel und Paprika in Olivenöl anbraten.","Bohnen, Mais und Tomaten dazugeben und 20 Minuten köcheln lassen.","Mit Salz, Chili und Paprikapulver abschmecken."]},
 {id:"kicher",n:"Kichererbsen-Salat mit Tomaten",t:10,s:["lunch","dinner"],z:[["g-kichererbsen",200,"p"],["g-tomate",150,"v"],["g-paprika",80,"v"],["g-zitrone",15,"v"],["g-olivenol",10,"f"],["g-hummus",25,"f"]],a:["Kichererbsen abspülen und abtropfen lassen.","Tomaten und Paprika klein schneiden und untermischen.","Mit Olivenöl, Zitronensaft, Salz und Kreuzkümmel würzen. Hummus mit etwas Wasser verrühren und darübergeben."]},
 {id:"bowl",n:"Süßkartoffel-Bowl mit Kichererbsen",t:35,s:["lunch","dinner"],z:[["g-susskartoffel",180,"c"],["g-kichererbsen",120,"p"],["g-quinoa-gekocht",100,"c"],["avocado",60,"f"],["g-spinat",40,"v"],["g-zitrone",10,"v"],["g-hummus",30,"f"],["g-tomate",40,"v"]],a:["Süßkartoffel würfeln und bei 200 °C etwa 25 Minuten im Ofen rösten.","Quinoa nach Packung kochen.","Alles mit Kichererbsen, Spinat, Tomate, Avocado und Hummus anrichten und mit Zitronensaft beträufeln."]},
 {id:"tofupfanne",n:"Tofu-Pfanne mit Aubergine und Paprika",t:25,s:["lunch","dinner"],z:[["tofu",220,"p"],["g-aubergine",200,"v"],["g-paprika",150,"v"],["g-olivenol",12,"f"]],a:["Tofu würfeln und in der Hälfte des Olivenöls goldbraun braten, dann herausnehmen.","Aubergine und Paprika im restlichen Öl weich braten.","Tofu dazugeben und mit Salz, Pfeffer und Paprikapulver würzen."]},
 {id:"tofubowl",n:"Tofu-Bowl mit Avocado und Mais",t:25,s:["lunch","dinner"],z:[["tofu",180,"p"],["reis",150,"c"],["avocado",60,"f"],["g-mais",50,"v"],["g-radieschen",40,"v"],["g-rotkohl",50,"v"],["g-olivenol",5,"f"],["g-zwiebel",20,"v"]],a:["Reis nach Packung kochen.","Tofu würfeln und in Olivenöl goldbraun braten.","Radieschen, Zwiebel, Rotkohl und Avocado schneiden. Reis in eine Schale geben und alles mit dem Mais darauf anrichten."]},
 {id:"tofuerdnuss",n:"Tofu-Bowl mit Erdnuss-Sauce",t:25,s:["lunch","dinner"],z:[["tofu",180,"p"],["reis",150,"c"],["brokkoli",120,"v"],["avocado",40,"f"],["g-tomate",60,"v"],["g-gurke",50,"v"],["g-mais",30,"v"],["erdnuss",20,"f"],["g-zitrone",10,"v"]],a:["Reis nach Packung kochen.","Tofu würfeln und ohne Öl in einer beschichteten Pfanne goldbraun braten. Brokkoli 5 Minuten dämpfen.","Erdnussbutter mit Zitronensaft und etwas heißem Wasser glatt rühren und über Tofu, Gemüse, Avocado und Reis geben."]},
 {id:"quark",n:"Quark mit Himbeeren und Knusper-Hafer",t:10,s:["snack","breakfast"],z:[["quark",200,"p"],["g-himbeeren",100,"v"],["hafer",20,"c"],["g-kurbiskerne",8,"f"],["g-kokosraspel",5,"f"],["g-honig",8,"c"]],a:["Haferflocken, Kürbiskerne und Kokosraspel mit dem Honig in der Pfanne kurz rösten.","Quark mit einem Schuss Mineralwasser cremig rühren.","Himbeeren und die Knusper-Haferflocken darauf verteilen."]},
 {id:"joghurt",n:"Griechischer Joghurt mit Kiwi und Cashewkernen",t:5,s:["snack","breakfast"],z:[["g-griechischer-joghurt",150,"p"],["g-kiwi",100,"v"],["g-brombeeren",60,"v"],["hafer",15,"c"],["g-cashewkerne",12,"f"],["g-kokosraspel",5,"f"]],a:["Joghurt in eine Schale geben.","Kiwi schälen und in Scheiben schneiden.","Mit Brombeeren, Haferflocken, Cashewkernen und Kokosraspeln belegen."]},
 {id:"joghurtbeeren",n:"Griechischer Joghurt mit Beeren und Walnüssen",t:5,s:["breakfast","snack"],z:[["g-griechischer-joghurt",180,"p"],["g-himbeeren",60,"v"],["g-brombeeren",60,"v"],["beeren",40,"v"],["g-walnusse",12,"f"]],a:["Joghurt in eine Schale geben.","Beeren waschen und darauf verteilen.","Mit gehackten Walnüssen bestreuen."]},
 {id:"chia",n:"Chia-Pudding mit Mango",t:5,ov:1,s:["breakfast","snack"],z:[["g-chiasamen",25,"f"],["g-vollmilch",150,"p"],["joghurt",80,"p"],["g-mango",120,"c"]],a:["Chiasamen mit der Milch verrühren und nach 10 Minuten noch einmal umrühren.","Über Nacht in den Kühlschrank stellen.","Mit Joghurt und Mango schichten."]},
 {id:"chiabeeren",n:"Chia-Pudding mit Blaubeeren und Kokos",t:5,ov:1,s:["breakfast","snack"],z:[["g-chiasamen",25,"f"],["g-sojadrink",220,"p"],["beeren",130,"c"],["g-kokosraspel",10,"f"]],a:["Chiasamen mit dem Sojadrink verrühren und nach 10 Minuten noch einmal umrühren.","Über Nacht in den Kühlschrank stellen.","Mit Kokosraspeln und Blaubeeren belegen."]},
 {id:"beerenbowl",n:"Beeren-Bowl mit Chiasamen",t:10,s:["breakfast","snack"],z:[["banane",150,"c"],["beeren",100,"v"],["g-brombeeren",80,"v"],["g-chiasamen",20,"f"],["g-kokosraspel",8,"f"]],a:["Banane, die Hälfte der Beeren und einen Schuss Wasser fein pürieren.","In eine Schale geben.","Mit den übrigen Beeren, Chiasamen und Kokosraspeln bestreuen."]},
 {id:"datteln",n:"Datteln mit Erdnussbutter und Banane",t:5,s:["snack"],z:[["g-datteln",30,"c"],["banane",60,"c"],["erdnuss",15,"f"],["g-cashewkerne",8,"f"],["mandeln",5,"f"],["g-pekannusse",8,"f"]],a:["Banane in Stücke schneiden.","Datteln entkernen.","Mit der Erdnussbutter zum Dippen und den Nüssen servieren."]},
 {id:"apfel",n:"Ofenapfel mit Walnüssen und Rosinen",t:35,s:["snack"],z:[["apfel",200,"c"],["g-walnusse",12,"f"],["g-rosinen",12,"c"]],a:["Vom Apfel den Deckel abschneiden und das Kerngehäuse herauslösen.","Walnüsse hacken, mit Rosinen und Zimt mischen und einfüllen.","Bei 180 °C etwa 25 Minuten im Ofen backen, bis der Apfel weich ist."]},
 {id:"hummus",n:"Gemüsesticks mit Hummus",t:10,s:["snack"],z:[["g-hummus",60,"p"],["g-karotte",80,"v"],["g-staudensellerie",80,"v"],["g-tomate",60,"v"],["g-knackebrot",1,"c","st"]],a:["Karotte und Sellerie in Streifen schneiden.","Mit Tomaten und Knäckebrot auf einen Teller legen.","Mit dem Hummus zum Dippen servieren."]},
 {id:"obst",n:"Obstsalat",t:10,s:["snack","breakfast"],z:[["g-kiwi",100,"c"],["g-erdbeeren",100,"c"],["apfel",100,"c"]],a:["Obst waschen, schälen und klein schneiden.","Mischen und sofort servieren."]},
 {id:"eiavo",n:"Spiegeleier mit Avocado und Rucola",t:10,s:["breakfast","lunch","dinner"],z:[["ei",3,"p","st"],["avocado",80,"f"],["g-rucola",50,"v"],["g-paprika",40,"v"],["g-olivenol",6,"f"]],a:["Paprikastreifen in Olivenöl anbraten, Eier dazugeben und braten, bis das Eiweiß fest ist.","Avocado in Scheiben schneiden.","Alles mit Rucola anrichten und mit Salz und Pfeffer würzen."]},
 {id:"eibrot",n:"Spiegeleier mit Avocado, Tomate und Brot",t:10,s:["breakfast","dinner"],z:[["ei",2,"p","st"],["brot",1,"c","st"],["avocado",50,"f"],["g-tomate",60,"v"],["g-rucola",40,"v"],["g-olivenol",5,"f"]],a:["Eier in Olivenöl braten, bis das Eiweiß fest ist.","Avocado und Tomaten schneiden.","Mit Rucola und Brot anrichten."]},
 {id:"lachssalat",n:"Lachs auf buntem Salat mit Avocado",t:20,s:["lunch","dinner"],z:[["lachs",160,"p"],["g-salat",80,"v"],["avocado",70,"f"],["g-tomate",80,"v"],["g-paprika",60,"v"],["g-radieschen",30,"v"],["g-olivenol",10,"f"]],a:["Lachs in Olivenöl von jeder Seite 3–4 Minuten braten, bis er innen nicht mehr glasig ist.","Salat, Tomate, Paprika, Radieschen und Avocado klein schneiden.","Mit etwas Olivenöl, Salz und Pfeffer mischen und den Lachs darauflegen."]},
 {id:"lachspilz",n:"Lachs mit Ofenkartoffeln und Champignons",t:40,s:["lunch","dinner"],z:[["lachs",160,"p"],["kartoffel",250,"c"],["g-champignons",120,"v"],["g-zitrone",10,"v"],["g-olivenol",10,"f"]],a:["Kartoffeln in Spalten schneiden, mit den Pilzen, etwas Olivenöl und Salz mischen und bei 200 °C etwa 30 Minuten rösten.","Lachs in Olivenöl von jeder Seite 3–4 Minuten braten, bis er innen nicht mehr glasig ist.","Mit Zitronensaft, Salz und Pfeffer würzen."]},
 {id:"gulasch",n:"Rindereintopf mit Kartoffeln",t:40,s:["lunch","dinner"],z:[["g-rindersteak",160,"p"],["kartoffel",250,"c"],["g-tomate",100,"v"],["g-zwiebel",60,"v"],["g-fruhlingszwiebel",15,"v"],["g-olivenol",8,"f"]],a:["Rindfleisch und Zwiebel würfeln und in heißem Olivenöl scharf anbraten.","Kartoffelwürfel, Tomaten, Paprikapulver und Wasser dazugeben und 25 Minuten köcheln lassen.","Mit Salz und Pfeffer würzen und mit Frühlingszwiebel bestreuen."]},
 {id:"rindsuppe",n:"Rindfleisch-Suppe mit Gemüse",t:35,s:["lunch","dinner"],z:[["g-rindersteak",150,"p"],["kartoffel",150,"c"],["g-karotte",120,"v"],["g-zucchini",120,"v"],["g-olivenol",8,"f"]],a:["Rindfleisch würfeln und in heißem Olivenöl scharf anbraten.","Karotte und Kartoffel würfeln, mit Wasser dazugeben und 20 Minuten köcheln lassen.","Zucchini dazugeben, 5 Minuten mitgaren und mit Salz und Pfeffer würzen."]},
 {id:"steakspargel",n:"Steak mit Spargel und Kartoffeln",t:35,s:["lunch","dinner"],z:[["g-rindersteak",200,"p"],["kartoffel",200,"c"],["g-spargel",200,"v"],["g-olivenol",10,"f"]],a:["Kleine Kartoffeln in Salzwasser garen und in etwas Olivenöl anrösten.","Spargel im restlichen Öl 8–10 Minuten braten.","Steak in der heißen Pfanne von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen."]},
 {id:"garnsalat",n:"Garnelen auf Spinat mit Avocado",t:15,s:["lunch","dinner"],z:[["g-garnelen",180,"p"],["g-spinat",60,"v"],["avocado",80,"f"],["g-paprika",40,"v"],["mandeln",12,"f"],["g-zitrone",10,"v"],["g-olivenol",10,"f"]],a:["Garnelen und Paprikawürfel in Olivenöl 3–4 Minuten braten, bis die Garnelen rosa sind.","Spinat waschen und mit Avocadoscheiben auf einen Teller legen.","Garnelen darübergeben und mit Mandelblättchen, Zitronensaft und Salz servieren."]},
 {id:"eibowl",n:"Quinoa-Bowl mit Ei und Champignons",t:25,s:["lunch","dinner"],z:[["ei",2,"p","st"],["g-quinoa-gekocht",150,"c"],["g-champignons",100,"v"],["g-gurke",80,"v"],["g-tomate",80,"v"],["g-olivenol",8,"f"]],a:["Quinoa nach Packung und Eier 7–9 Minuten kochen.","Champignons halbieren und in Olivenöl braten.","Gurke und Tomate schneiden, alles in einer Schale anrichten und mit Salz und Pfeffer würzen."]},
 {id:"quinoagem",n:"Quinoa-Bowl mit buntem Gemüse",t:25,s:["lunch","dinner"],z:[["g-quinoa-gekocht",250,"p"],["brokkoli",100,"v"],["g-paprika",80,"v"],["g-tomate",80,"v"],["g-karotte",60,"v"],["g-gurke",60,"v"],["g-staudensellerie",40,"v"],["g-olivenol",12,"f"]],a:["Quinoa nach Packung kochen.","Brokkoli in etwas Olivenöl rösten.","Das übrige Gemüse klein schneiden, Karotte raspeln und alles mit Olivenöl, Salz und Pfeffer anrichten."]},
 {id:"avofeta",n:"Avocado-Salat mit Feta und Vollkornbrot",t:10,s:["lunch","dinner"],z:[["g-feta",70,"p"],["brot",2,"c","st"],["avocado",80,"f"],["g-tomate",100,"v"],["g-rucola",50,"v"],["g-oliven",20,"f"],["g-olivenol",5,"f"]],a:["Avocado und Tomaten klein schneiden.","Mit Rucola, Oliven, Olivenöl, Salz und Pfeffer mischen.","Feta darüberbröseln und mit dem Brot servieren."]},
 {id:"steakspinat",n:"Steak mit Spiegeleiern und Spinat",t:15,s:["breakfast","lunch","dinner"],z:[["g-rindersteak",150,"p"],["ei",2,"p","st"],["g-spinat",120,"v"],["g-olivenol",8,"f"]],a:["Steak in der Hälfte des Olivenöls von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen.","Spinat in derselben Pfanne zusammenfallen lassen.","Eier im restlichen Öl braten, bis das Eiweiß fest ist, und alles mit dem aufgeschnittenen Steak servieren."]},
 {id:"ruehravo",n:"Rührei mit Avocado",t:10,s:["breakfast","lunch","dinner","snack"],z:[["ei",3,"p","st"],["avocado",90,"f"],["g-olivenol",5,"f"]],a:["Eier mit Salz und Pfeffer verquirlen.","In Olivenöl bei kleiner Hitze unter Rühren stocken lassen.","Avocado in Stücke schneiden und dazulegen."]},
 {id:"tofubrot",n:"Tofu-Pilz-Pfanne mit Spinat und Brot",t:20,s:["breakfast","lunch","dinner"],z:[["tofu",180,"p"],["g-champignons",100,"v"],["g-spinat",60,"v"],["g-tomate",60,"v"],["brot",1,"c","st"],["g-hummus",25,"f"],["g-olivenol",8,"f"]],a:["Tofu würfeln, mit Kurkuma, Salz und Pfeffer würzen und in Olivenöl goldbraun braten.","Champignons in Scheiben und Tomaten in Stücken 5 Minuten mitbraten, dann den Spinat zusammenfallen lassen.","Brot mit Hummus bestreichen und dazu servieren. Mit Petersilie bestreuen."]},
 {id:"edamame",n:"Edamame mit Meersalz",t:8,s:["snack"],z:[["g-edamame",130,"p"]],a:["Tiefgekühlte Edamame 5 Minuten in Salzwasser kochen und abgießen.","Mit etwas Meersalz bestreuen und die Bohnen aus der Hülse drücken.","Die Menge gilt für die Bohnen ohne Hülse. Mit Hülse etwa doppelt so viel nehmen."]},
 {id:"kichersnack",n:"Knusprige Kichererbsen aus dem Ofen",t:35,s:["snack"],z:[["g-kichererbsen",130,"p"],["g-olivenol",5,"f"]],a:["Kichererbsen abspülen und gut trocken tupfen.","Mit Olivenöl, Paprikapulver, Salz und Pfeffer mischen.","Bei 200 °C etwa 30 Minuten rösten, bis sie knusprig sind. Zwischendurch wenden."]},
 {id:"kiwismoothie",n:"Beeren-Smoothie-Bowl mit Kiwi und Erdbeeren",t:10,s:["breakfast","snack"],z:[["banane",150,"c"],["beeren",130,"v"],["g-kiwi",70,"v"],["g-erdbeeren",80,"v"],["g-orange",30,"v"],["g-kokosraspel",8,"f"]],a:["Banane mit den meisten Blaubeeren cremig pürieren. Mit gefrorenem Obst wird die Bowl fester.","In eine Schale füllen und mit Kiwi, Erdbeeren, Orange und den restlichen Blaubeeren belegen.","Mit Kokosraspeln und etwas Minze bestreuen."]},
 {id:"steakpilz",n:"Steak mit Champignons und Salat",t:20,s:["breakfast","lunch","dinner"],z:[["g-rindersteak",180,"p"],["g-champignons",120,"v"],["g-feldsalat",40,"v"],["g-rucola",20,"v"],["g-tomate",80,"v"],["g-olivenol",12,"f"]],a:["Steak in der Hälfte des Olivenöls von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen.","Champignons in Scheiben schneiden und mit den Tomaten im restlichen Öl braten.","Steak aufschneiden, mit Feldsalat, Rucola, Pilzen und Tomaten anrichten und mit Salz und Pfeffer würzen."]},
 {id:"kohlburger",n:"Cheeseburger im Kohlblatt",t:20,s:["lunch","dinner"],z:[["rind",150,"p"],["kaese",25,"f"],["quark",40,"p"],["g-chinakohl",80,"v"],["g-salat",20,"v"],["g-tomate",70,"v"]],a:["Hackfleisch mit Salz und Pfeffer flach formen und ohne Öl von jeder Seite etwa 4 Minuten braten, bis es durch ist. Käse darauf schmelzen lassen.","Quark mit Kräutern und Salz verrühren, Tomaten in Scheiben schneiden.","Alles mit Salat in große Blätter Chinakohl legen und wie einen Burger zusammenklappen."]},
 {id:"baellchen",n:"Hähnchenbällchen mit Grillgemüse",t:35,s:["lunch","dinner"],z:[["huhn",180,"p"],["g-zucchini",120,"v"],["g-aubergine",80,"v"],["g-paprika",80,"v"],["g-tomate",80,"v"],["g-olivenol",15,"f"]],a:["Hähnchen im Mixer fein zerkleinern, mit Salz, Pfeffer und Oregano würzen und zu Bällchen formen.","Zucchini, Aubergine und Paprika schneiden, mit der Hälfte des Olivenöls und Salz mischen und grillen oder braten. Tomaten kurz mitgaren.","Bällchen im restlichen Öl rundum etwa 10 Minuten braten, bis sie innen nicht mehr rosa sind."]},
 {id:"lachsgurke",n:"Lachs mit Avocado und Gurke",t:15,s:["lunch","dinner"],z:[["lachs",150,"p"],["avocado",70,"f"],["g-gurke",100,"v"],["g-radieschen",50,"v"],["g-salat",40,"v"],["g-olivenol",8,"f"]],a:["Lachs in Olivenöl von jeder Seite 3–4 Minuten braten, bis er innen nicht mehr glasig ist, dann in Stücke teilen.","Gurke, Radieschen und Avocado in Scheiben schneiden.","Alles auf dem Salat anrichten und mit Salz und Pfeffer würzen."]},
 {id:"pfirsich",n:"Pfirsich-Salat mit Käse und Walnüssen",t:10,s:["breakfast","snack"],z:[["g-pfirsich",220,"c"],["kaese",30,"p"],["g-walnusse",12,"f"],["g-gurke",40,"v"]],a:["Pfirsich in Spalten, Gurke in Scheiben und Käse in Würfel schneiden.","Alles auf einem Teller mischen.","Mit gehackten Walnüssen und frischem Basilikum bestreuen."]},
 {id:"birne",n:"Ofenbirne mit Hüttenkäse und Honig",t:25,s:["snack"],z:[["g-birne",180,"c"],["g-huttenkase",120,"p"],["g-honig",8,"c"],["g-butter",4,"f"]],a:["Birne halbieren, das Kerngehäuse herauslösen und eine kleine Form mit Butter einfetten.","Hüttenkäse auf die Hälften geben und bei 180 °C etwa 20 Minuten backen, bis die Birne weich ist.","Mit Honig beträufeln und mit Zimt bestreuen."]},
 {id:"joghurtpekan",n:"Griechischer Joghurt mit Honig und Pekannüssen",t:5,s:["breakfast","snack"],z:[["g-griechischer-joghurt",200,"p"],["g-pekannusse",15,"f"],["g-honig",10,"c"]],a:["Joghurt auf einen Teller geben und glatt streichen.","Pekannüsse grob hacken und darüberstreuen.","Mit Honig beträufeln."]},
 {id:"huettenlauch",n:"Hüttenkäse mit Frühlingszwiebel",t:5,s:["breakfast","snack"],z:[["g-huttenkase",200,"p"],["g-fruhlingszwiebel",20,"v"],["g-olivenol",6,"f"]],a:["Hüttenkäse in eine Schale geben.","Frühlingszwiebel in feine Ringe schneiden und darüberstreuen.","Mit Olivenöl beträufeln und mit Salz und Pfeffer würzen."]},
 {id:"huettenbeeren",n:"Hüttenkäse mit Blaubeeren und Himbeeren",t:5,s:["breakfast","snack"],z:[["g-huttenkase",200,"p"],["beeren",70,"v"],["g-himbeeren",40,"v"]],a:["Hüttenkäse in eine Schale geben.","Blaubeeren und Himbeeren darauf verteilen. Gefrorene Beeren vorher kurz antauen lassen."]},
 {id:"garnknobi",n:"Knoblauch-Garnelen",t:15,s:["snack"],z:[["g-garnelen",180,"p"],["g-olivenol",10,"f"],["g-knoblauch",6,"v"],["g-zitrone",15,"v"]],a:["Knoblauch fein hacken und in Olivenöl kurz anbraten.","Garnelen dazugeben und 3–4 Minuten braten, bis sie rosa sind.","Mit Salz, Petersilie und Zitronensaft würzen."]},
 // Fleisch und Fisch mit Obst oder Milchprodukten (Animal-based)
 {id:"steakananas",n:"Steak mit gebratener Ananas",t:20,s:["breakfast","lunch","dinner"],z:[["g-rindersteak",200,"p"],["g-ananas",180,"c"],["g-olivenol",10,"f"],["g-feldsalat",30,"v"]],a:["Steak in der Hälfte des Olivenöls von jeder Seite 3–4 Minuten braten, dann 5 Minuten ruhen lassen.","Ananas in dicke Scheiben schneiden und im restlichen Öl goldbraun braten.","Mit Feldsalat anrichten und mit Salz und Pfeffer würzen."]},
 {id:"steakmango",n:"Steak mit Mango-Salsa",t:20,s:["lunch","dinner"],z:[["g-rindersteak",200,"p"],["g-mango",130,"c"],["g-paprika",50,"v"],["g-tomate",30,"v"],["g-salat",20,"v"],["g-olivenol",12,"f"]],a:["Mango und Paprika fein würfeln, mit der Hälfte des Olivenöls, Petersilie und Salz mischen.","Steak im restlichen Öl von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen.","Mango-Salsa auf dem Steak verteilen und mit Salat und Tomate servieren."]},
 {id:"huhnorange",n:"Ofen-Hähnchen mit Orangen und Oliven",t:40,s:["lunch","dinner"],z:[["huhn",200,"p"],["g-orange",160,"c"],["g-oliven",40,"f"],["g-olivenol",10,"f"],["g-paprika",80,"v"],["g-zwiebel",30,"v"]],a:["Orangen mit Schale heiß waschen und in Spalten schneiden, Paprika und Zwiebel grob schneiden.","Alles mit Hähnchen, Oliven, Olivenöl, Salz und Pfeffer in eine Form geben.","Bei 200 °C etwa 30 Minuten im Ofen garen, bis das Hähnchen innen nicht mehr rosa ist. Die Orangenschale nicht mitessen."]},
 {id:"kaesehuhn",n:"Hähnchen in Käse-Sahne-Sauce",t:25,s:["lunch","dinner"],z:[["huhn",200,"p"],["g-sahne",60,"f"],["kaese",30,"f"],["g-tomate",60,"v"],["g-butter",5,"f"],["g-zitrone",15,"v"]],a:["Hähnchen mit Salz und Paprikapulver würzen und in Butter braten, bis es innen nicht mehr rosa ist.","Sahne mit einem Schuss Wasser dazugeben, Käse darin schmelzen lassen und 3 Minuten köcheln lassen.","Tomaten halbieren und darauflegen, mit Zitronen- oder Limettensaft beträufeln und mit Dill bestreuen."]},
 {id:"lachsmango",n:"Lachs auf Spinat mit Mango-Sauce",t:20,s:["lunch","dinner"],z:[["lachs",170,"p"],["g-mango",130,"c"],["g-spinat",120,"v"],["g-rucola",10,"v"],["g-butter",10,"f"]],a:["Mango mit einem Schuss Wasser und etwas Salz fein pürieren und kurz erwärmen.","Lachs in der Hälfte der Butter von jeder Seite 3–4 Minuten braten, bis er innen nicht mehr glasig ist.","Spinat in der restlichen Butter zusammenfallen lassen, Lachs darauflegen und mit Mango-Sauce und Rucola anrichten."]},
 // Wenig Kohlenhydrate, viel Fett (Low Carb)
 {id:"steakbutter",n:"Steak in Rosmarin-Butter",t:15,s:["lunch","dinner"],z:[["g-rindersteak",220,"p"],["g-butter",20,"f"],["g-olivenol",5,"f"]],a:["Steak in Olivenöl von jeder Seite 2–4 Minuten scharf braten.","Hitze klein stellen, Butter und Rosmarin dazugeben und das Steak 1 Minute mit der flüssigen Butter übergießen.","5 Minuten ruhen lassen, aufschneiden und mit Salz, Pfeffer und der Butter aus der Pfanne servieren."]},
 {id:"steakbrokkoli",n:"Steak mit Brokkoli in Sahnesauce",t:25,s:["lunch","dinner"],z:[["g-rindersteak",200,"p"],["brokkoli",250,"v"],["g-zwiebel",15,"v"],["g-sahne",60,"f"],["g-butter",15,"f"]],a:["Brokkoli in Salzwasser 5–6 Minuten kochen und in der Hälfte der Butter schwenken.","Steak mit viel Pfeffer einreiben, in der restlichen Butter von jeder Seite 3–4 Minuten braten und 5 Minuten ruhen lassen.","Sahne in der Pfanne kurz einkochen und salzen. Steak aufschneiden und mit der Sauce, dem Brokkoli und feinen Zwiebelstreifen anrichten."]},
 {id:"lachsgrill",n:"Lachs mit gegrilltem Gemüse",t:25,s:["lunch","dinner"],z:[["lachs",180,"p"],["g-zucchini",120,"v"],["g-paprika",100,"v"],["g-champignons",80,"v"],["g-zitrone",15,"v"],["g-olivenol",15,"f"]],a:["Zucchini, Paprika und Champignons schneiden, mit der Hälfte des Olivenöls und Salz mischen und in der Grillpfanne etwa 10 Minuten braten.","Lachs im restlichen Öl von jeder Seite 3–4 Minuten braten, bis er innen nicht mehr glasig ist.","Etwas von der Paprika fein hacken und auf den Lachs geben. Mit Zitronensaft und Pfeffer würzen."]},
 {id:"steakzucchini",n:"Steak mit Zucchini und Kräuteröl",t:20,s:["lunch","dinner"],z:[["g-rindersteak",200,"p"],["g-zucchini",150,"v"],["g-rucola",20,"v"],["g-salat",20,"v"],["g-tomate",50,"v"],["joghurt",40,"f"],["g-olivenol",20,"f"]],a:["Basilikum und Petersilie fein hacken und mit der Hälfte des Olivenöls und Salz verrühren.","Zucchini längs in Scheiben schneiden und im restlichen Öl braten, dann das Steak von jeder Seite 2–4 Minuten braten und 5 Minuten ruhen lassen.","Zucchini mit Joghurt bestreichen und mit Steak, Rucola, Salat, Tomaten und dem Kräuteröl anrichten."]},
 // Herzhaftes Frühstück ohne Ei und ohne Milchprodukte
 {id:"thunsalat",n:"Thunfisch-Salat mit Gurke und Tomate",t:10,s:["breakfast","lunch","dinner"],z:[["thunfisch",150,"p"],["g-salat",60,"v"],["g-gurke",80,"v"],["g-tomate",80,"v"],["g-karotte",30,"v"],["g-zitrone",15,"v"],["g-olivenol",18,"f"]],a:["Salat, Gurke, Tomaten und Karotte klein schneiden.","Mit Olivenöl, Zitronensaft, Salz und Pfeffer mischen.","Thunfisch abtropfen lassen und in groben Stücken darauflegen."]},
 {id:"lachsavo",n:"Lachs mit Avocado und grünem Salat",t:15,s:["breakfast","lunch","dinner"],z:[["lachs",150,"p"],["avocado",80,"f"],["g-salat",40,"v"],["g-rucola",20,"v"],["g-tomate",60,"v"],["g-zitrone",15,"v"],["g-olivenol",6,"f"]],a:["Lachs mit Salz und Paprikapulver würzen und in Olivenöl von jeder Seite 3–4 Minuten braten, bis er innen nicht mehr glasig ist.","Avocado in Spalten schneiden und mit Salat, Rucola und Tomaten anrichten.","Lachs darauflegen, mit Zitronensaft beträufeln und mit Dill bestreuen. Dazu passen ein paar Tropfen Balsamico."]},
 {id:"steaktomate",n:"Steak mit gebratenen Tomaten",t:15,s:["breakfast","lunch","dinner"],z:[["g-rindersteak",180,"p"],["g-tomate",150,"v"],["g-olivenol",12,"f"]],a:["Steak in der Hälfte des Olivenöls von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen.","Kleine Tomaten im restlichen Öl braten, bis die Haut aufplatzt.","Steak aufschneiden, mit Rosmarin, Salbei, Salz und Pfeffer würzen und mit den Tomaten servieren."]}
];
// Was steckt drin? (für Ernährungsform, Unverträglichkeiten und die Zeile „Enthält“)
const RZ_IN={
  Milch:["kaese","g-vollmilch","skyr","joghurt","g-butter","g-feta","g-parmesan","g-mozzarella","g-huttenkase","g-sahne","g-kartoffelpuree","quark","g-griechischer-joghurt"], Ei:["ei"],
  Gluten:["hafer","g-vollkorntoast","brot","g-knackebrot","g-vollkornnudeln-gekocht","g-sojasauce"], Nüsse:["g-walnusse","mandeln","g-cashewkerne","g-pekannusse"], Erdnüsse:["erdnuss"],
  Fisch:["lachs","g-kabeljau","thunfisch"], Krebstiere:["g-garnelen"], Soja:["tofu","g-sojasauce","g-sojadrink","g-edamame"], Sesam:["g-hummus","g-sesam"], Sellerie:["g-staudensellerie"], Fleisch:["huhn","g-rindersteak","rind","g-hahnchenschenkel"], Rot:["g-rindersteak","rind"], Honig:["g-honig"] };
const rzHas=(r,k)=>r.z.some(x=>RZ_IN[k].includes(x[0]));
const RZ_EN={ kartoffel:"Kartoffeln", "g-tomate":"Tomaten", ei:"Eier" };   // Mehrzahl klingt in der Zutatenliste natürlicher
// ---------- Angepasst an die Antworten aus dem Fragebogen ----------
const RZ_LEG=["linsen","g-edamame","g-kichererbsen","g-kidneybohnen","g-weisse-bohnen","g-schwarze-bohnen","g-hummus","erdnuss"], RZ_GRAIN=["hafer","brot","g-knackebrot","g-vollkornnudeln-gekocht"];
const RZ_FERT=["brot","g-knackebrot","g-vollkornnudeln-gekocht","tofu","g-sojadrink","g-sojasauce","g-hummus","erdnuss","g-kartoffelpuree","g-gewurzgurken"];
function rzAsk(){
  const A=state.coach.answers||{}, g=A.gesundheit||{}, h=A.haut||{}, l=A.aussehen||{}, arr=x=>[].concat(x||[]), m=arr(g.meiden), st=arr(h.stoert), p=state.profile;
  return { stil:g.stil||"", primal:g.stil==="Primal", art:primalArt(), proc:g.stil==="Whole Foods"||m.includes("Fertigprodukte"), sugar:m.includes("Zucker"),
    tief:g.energie==="Tief nach dem Essen", muede:g.energie==="Ständig müde", veg:g.gemuese==="Selten"&&primalArt()!=="Animal-based", bauch:g.bauch==="Oft",
    pickel:st.includes("Unreinheiten"), haut:st.some(x=>["Trockenheit","Wirkt stumpf","Erste Fältchen"].includes(x)), salz:l.bloat==="Oft"||arr(l.abend).includes("Salziges / Fast Food"),
    satt:p.goal==="lose"||arr(l.ziel).includes("Weniger Bauchfett"), kraft:p.goal==="muscle"||arr(l.ziel).includes("Mehr Muskeln"), frueh:(A.schlaf||{}).aufzeit==="Vor 6 Uhr", eisen:p.sex==="w"&&(+p.age||30)<50 };
}
// Passt das Gericht nicht zur gewählten Ernährung? Primal: kein Getreide, keine Hülsenfrüchte, kein Soja. Unverarbeitet: keine verarbeiteten Hauptzutaten
// Animal-based und Low Carb: auch kein Reis, Mais und Quinoa. Low Carb: keine Kartoffeln
const RZ_REIS=["reis","g-mais","g-quinoa-gekocht"], RZ_KART=["kartoffel","g-kartoffelpuree","g-susskartoffel"];
const rzClash=(r,A)=>A.primal&&r.z.some(z=>RZ_GRAIN.includes(z[0])||RZ_LEG.includes(z[0])||RZ_IN.Soja.includes(z[0]))||(A.art==="Animal-based"||A.art==="Low Carb")&&r.z.some(z=>RZ_REIS.includes(z[0]))||A.art==="Low Carb"&&r.z.some(z=>RZ_KART.includes(z[0]))||A.proc&&r.z.some(z=>RZ_FERT.includes(z[0])&&(z[2]==="p"||z[2]==="c"||z[1]>=50));
// Unpassende fallen weg, solange mindestens zwei andere übrig bleiben (z. B. Primal mit vielen Allergien)
function rzStyle(L,A){ if(!A.primal&&!A.proc) return L; const G=L.filter(x=>!rzClash(x.r||x,A)); return G.length>=2?G:L; }
// Punkte für und gegen ein Gericht aus den Antworten (c: kleiner ist besser), dazu die Gründe zum Anzeigen
// Fleisch und Fisch zum Frühstück: ohne Primal eher weiter hinten
const RZ_FHERZ=["steakei","steakananas","steaktomate","lachsavo","thunsalat"];
function rzFor(x,slot,A){
  const r=x.r, tr=x.tr||(x.tr=rzTraits(x)), T=k=>tr.some(t=>t.k===k), g=ids=>x.L.reduce((n,i)=>n+(ids.includes(i.f.id)?i.g:0),0), W=[], milk=g(RZ_IN.Milch.filter(k=>k!=="g-butter"&&k!=="g-parmesan")), salt=x.L.reduce((n,i)=>n+(+i.f.salt||0)*i.g/100,0);
  let c=0; const add=(n,t)=>{ c+=n; if(t&&n<0) W.push([n,t]); };
  if(A.primal){ if(rzHas(r,"Fleisch")||rzHas(r,"Fisch")||rzHas(r,"Ei")||rzHas(r,"Krebstiere")) add(-1); if(g(["reis","g-mais","g-quinoa-gekocht"])>40) add(2.4);
    if(A.art==="Animal-based"){ if(milk>=60&&!A.pickel) add(-.6); if(r.z.some(z=>RZ_FRUIT.includes(z[0]))) add(-1,"Mit Obst, passt zu Animal-based"); const v=g(RZ_GREEN.filter(i=>!RZ_FRUIT.includes(i))); if(v>150) add(Math.min(1.8,(v-150)/90)); if(g(RZ_KART)>60) add(4.2); }
    if(A.art==="Low Carb"){ if(x.s.c<=20) add(-1.3,"Wenig Kohlenhydrate"); else if(x.s.c>35) add(Math.min(3,(x.s.c-35)/14)); } }
  if(A.proc&&!r.z.some(z=>RZ_FERT.includes(z[0]))) add(-.8,"Nur unverarbeitete Zutaten");
  if(A.tief&&slot!=="snack"){ if(T("slow")) add(-1.5,"Langsame Carbs, weil du nach dem Essen oft müde bist"); else if(x.s.c>=50&&x.s.b<8) add(.9); }
  if(A.muede||A.eisen){ const fe=rzMic(x.L,"Fe"); if(fe>=.25) add(A.muede?-.9:-.4,A.muede?"Eisen trägt zur Verringerung von Müdigkeit bei":""); }
  if(A.veg){ const v=x.L.reduce((n,i)=>n+(RZ_GREEN.includes(i.f.id)&&!RZ_FRUIT.includes(i.f.id)?i.g:0),0); if(v>=200) add(-1.1,"Viel Gemüse, davon isst du bisher wenig"); else if(v<80&&slot!=="snack"&&slot!=="breakfast") add(.7); }
  if(A.bauch){ const leg=g(RZ_LEG), kohl=g(["g-zwiebel","g-lauch","g-rotkohl","g-grunkohl","brokkoli"]); if(leg>=60) add(1.6); if(kohl>=60) add(.7); if(leg<20&&kohl<30&&x.s.b<12) add(-.7,"Ohne Hülsenfrüchte, Kohl und Zwiebeln, die oft blähen"); }
  if(A.pickel){ if(milk>=60) add(1); else if(slot==="breakfast"||slot==="snack") add(-.5,"Ohne Milchprodukte, wegen deiner Unreinheiten"); if(g(["g-honig","g-datteln"])>=15) add(.5); }
  if(A.haut){ if(T("omega")||T("fat")) add(-.7,"Gute Fette, weil deine Haut eher trocken oder fahl ist"); }
  if(A.salz&&slot!=="snack"){ if(salt<=.8) add(-.7,"Wenig Salz"); else if(salt>2) add(1); }
  if(A.satt&&slot!=="snack"&&x.s.g>=350&&x.s.kcal/x.s.g<1.15) add(-.5);
  if(A.kraft&&x.s.p>=35) add(-.4);
  if(A.frueh&&slot==="breakfast"){ if(r.t<=10) add(-.7,"Schnell gemacht, weil du früh aufstehst"); else if(r.t>15) add(.9); }
  if(A.sugar&&g(["g-datteln","g-rosinen"])>=12) add(1.2);
  return {c,W:W.sort((a,b)=>a[0]-b[0]).map(w=>w[1])};
}
// Woran die Ideen angepasst sind, in kurzen Worten
function rzMeList(){
  const A=rzAsk(), g=(state.coach.answers||{}).gesundheit||{}, L=[], arr=x=>[].concat(x||[]), N={"Laktose":"Ohne Laktose","Gluten":"Ohne Gluten","Nüsse":"Ohne Nüsse","Ei":"Ohne Ei","Fisch":"Ohne Fisch"}, M={"Zucker":"Wenig Zucker","Milchprodukte":"Ohne Milchprodukte","Gluten":"Ohne Gluten","Soja":"Ohne Soja","Rotes Fleisch":"Ohne rotes Fleisch","Schweinefleisch":"Ohne Schweinefleisch","Fertigprodukte":"Unverarbeitet"};
  if(A.stil&&A.stil!=="Nichts Bestimmtes") L.push(A.art&&A.art!=="Klassisch"?A.art:A.stil); arr(g.intol).forEach(k=>N[k]&&L.push(N[k])); arr(g.meiden).forEach(k=>M[k]&&L.push(M[k]));
  if(A.veg) L.push("Mehr Gemüse"); if(A.tief) L.push("Langsame Carbs"); if(A.muede) L.push("Mehr Eisen"); if(A.bauch) L.push("Weniger Blähendes"); if(A.pickel) L.push("Weniger Milch"); if(A.haut) L.push("Gute Fette"); if(A.salz) L.push("Wenig Salz"); if(A.frueh) L.push("Schnelles Frühstück");
  return [...new Set(L)];
}
function rzMeBar(){
  const L=rzMeList(); return `<button class="rz-me" data-act="open" data-type="rz-ich"><span class="grow">${L.length?`<b>Für dich:</b> ${L.slice(0,4).map(t=>`<span>${t}</span>`).join(" · ")}${L.length>4?` <span class="notr">+${L.length-4}</span>`:""}`:"<b>Noch nicht an dich angepasst</b>"}</span><span class="link">${L.length?"Ändern":"Anpassen"}</span></button>`;
}
// Blatt „Passt zu dir“: dieselben Fragen wie im Fragebogen, Änderungen gelten sofort überall
function rzMeSheet(){
  const G=(state.coach.answers||{}).gesundheit||{}, Q=coachQuiz("gesundheit"), n=rzMem().nope.length;
  return `<button class="link rz-back" data-act="open" data-type="rezepte" data-keep="1">‹ <span>Alle Ideen</span></button><h2>Passt zu dir</h2><p class="sub">Danach richten sich Ideen, Essensplan und Bewertungen. Dein Ziel und deine Haut-, Schlaf- und Aussehen-Antworten zählen auch mit.</p>
    ${["stil","art","intol","meiden","gemuese","energie","bauch"].filter(k=>k!=="art"||primalArt()).map(k=>{ const q=Q.find(x=>x.k===k), on=[].concat(k==="art"?primalArt():G[k]||[]); return q?`<b class="rz-gt">${q.q}</b><div class="yfilter rz-mq">${q.opts.map(o=>`<button class="${on.includes(o)?"on":""}" data-act="rz-me" data-k="${k}" data-v="${esc(o)}" aria-pressed="${on.includes(o)}">${(q.emo||{})[o]?`<span aria-hidden="true">${q.emo[o]}</span>`:""}<span>${o}</span></button>`).join("")}</div>`:""; }).join("")}
    <button class="rz-have" data-act="open" data-type="rz-zutaten" data-pick="no"><span class="grow"><b>Zutaten, die du nicht magst</b><span class="sub">${n?`${n} ausgeschlossen`:"Keine ausgeschlossen"}</span></span><span class="chev">›</span></button>
    <div class="rz-foot"><button class="pill primary" data-act="open" data-type="rezepte" data-keep="1">Fertig</button></div>`;
}
function rzMeSet(k,v){
  const A=state.coach.answers.gesundheit||(state.coach.answers.gesundheit={}), q=coachQuiz("gesundheit").find(x=>x.k===k); if(!q||!q.opts.includes(v)) return;
  if(q.multi) A[k]=toggleMulti(A[k],v,q.none,q.pick); else if(A[k]===v&&!["stil","art"].includes(k)) delete A[k]; else A[k]=v;
  if(k==="stil"&&["Vegan","Vegetarisch"].includes(v)||k==="intol"&&[].concat(A.intol||[]).includes("Fisch")) state.profile.fish="wenig";
}
function rzOk(r,d){
  d=d||dietCtx(); { const no=rzMem().nope; if(no.length&&r.z.some(z=>RZ_NAME[z[0]]&&no.includes(RZ_NAME[z[0]].id))) return false; }
  if(d.veg&&["Fleisch","Fisch","Krebstiere"].some(k=>rzHas(r,k))) return false;
  if(d.vegan&&["Milch","Ei","Honig"].some(k=>rzHas(r,k))) return false;
  if(d.noEgg&&rzHas(r,"Ei")||d.noFish&&(rzHas(r,"Fisch")||rzHas(r,"Krebstiere"))) return false;
  if(d.noRed&&rzHas(r,"Rot")||d.noMilk&&rzHas(r,"Milch")||d.noSoy&&rzHas(r,"Soja")||d.noNuts&&(rzHas(r,"Nüsse")||rzHas(r,"Erdnüsse"))||d.noGluten&&rzHas(r,"Gluten")||d.noSugar&&rzHas(r,"Honig")) return false;
  return true;
}
// Eigene Auswahl: gemerkte Rezepte, ausgeblendete, getauschte Beilagen und was zuletzt gekocht wurde
function rzMem(){ const o=x=>x&&typeof x==="object"&&!Array.isArray(x), A=x=>Array.isArray(x)?x:[]; let m=state.rz; if(!o(m)) m=state.rz={};
  const known=id=>RZ.some(r=>r.id===id); m.fav=A(m.fav).filter(known); m.no=A(m.no).filter(known); m.have=A(m.have).filter((x,i,L)=>typeof x==="string"&&RZ_NAME[x]&&L.indexOf(x)===i); m.nope=A(m.nope).filter((x,i,L)=>typeof x==="string"&&RZ_NAME[x]&&RZ_NAME[x].id===x&&L.indexOf(x)===i); delete m.side; m.log=A(m.log).filter(x=>o(x)&&known(x.id)&&typeof x.d==="string").slice(-60); return m; }
// ---------- „Was hast du da?“: Zutaten zum Antippen ----------
// [id, kurzer Name, Emoji, weitere Zutaten, die damit auch als vorhanden gelten]
const RZ_PICK=[
  ["Fleisch, Fisch und Ei",[["huhn","Hähnchen","🍗",["g-hahnchenschenkel"]],["rind","Hackfleisch","🥩"],["g-rindersteak","Steak","🥩"],["lachs","Lachs","🐟"],["g-kabeljau","Kabeljau","🐟"],["thunfisch","Thunfisch","🐟"],["g-garnelen","Garnelen","🦐"],["ei","Eier","🥚"]]],
  ["Tofu und Hülsenfrüchte",[["tofu","Tofu","🥢"],["g-kichererbsen","Kichererbsen","🫛"],["linsen","Linsen","🫘"],["g-kidneybohnen","Kidneybohnen","🫘"],["g-weisse-bohnen","Weiße Bohnen","🫘"],["g-schwarze-bohnen","Schwarze Bohnen","🫘"],["g-edamame","Edamame","🫛"],["g-hummus","Hummus","🥣"],["g-sojadrink","Sojadrink","🥛"]]],
  ["Beilagen und Getreide",[["reis","Reis","🍚"],["kartoffel","Kartoffeln","🥔",["g-kartoffelpuree"]],["g-susskartoffel","Süßkartoffel","🍠"],["g-vollkornnudeln-gekocht","Vollkornnudeln","🍝"],["g-quinoa-gekocht","Quinoa","🌾"],["hafer","Haferflocken","🥣"],["brot","Vollkornbrot","🍞",["g-vollkorntoast","g-knackebrot"]]]],
  ["Gemüse",[["g-tomate","Tomaten","🍅"],["g-paprika","Paprika","🫑"],["brokkoli","Brokkoli","🥦"],["g-karotte","Karotten","🥕"],["g-gurke","Gurke","🥒"],["g-gewurzgurken","Gewürzgurken","🥒"],["g-salat","Salat","🥬",["g-rucola","g-feldsalat","g-chinakohl"]],["g-spinat","Spinat","🥬"],["avocado","Avocado","🥑"],["g-champignons","Champignons","🍄"],["g-grune-bohnen","Grüne Bohnen","🫛"],["g-lauch","Lauch","🥬",["g-fruhlingszwiebel"]],["g-zucchini","Zucchini","🥒"],["g-zuckerschoten","Zuckerschoten","🫛"],["g-staudensellerie","Staudensellerie","🥬"],["g-grunkohl","Grünkohl","🥬"],["g-aubergine","Aubergine","🍆"],["g-kurbis","Kürbis","🎃"],["g-mais","Mais","🌽"],["g-spargel","Spargel","🌱"],["g-rotkohl","Rotkohl","🥬"],["g-radieschen","Radieschen","🌱"],["g-oliven","Oliven","🫒"]]],
  ["Obst",[["banane","Banane","🍌"],["apfel","Apfel","🍎"],["beeren","Blaubeeren","🫐"],["g-erdbeeren","Erdbeeren","🍓"],["g-himbeeren","Himbeeren","🍓"],["g-brombeeren","Brombeeren","🫐"],["g-kiwi","Kiwi","🥝"],["g-mango","Mango","🥭"],["g-ananas","Ananas","🍍"],["g-granatapfel","Granatapfel","🍎"],["g-orange","Orange","🍊"],["g-pfirsich","Pfirsich","🍑"],["g-birne","Birne","🍐"],["g-datteln","Datteln","🌴",["g-rosinen"]]]],
  ["Milch und Käse",[["skyr","Skyr","🥛"],["quark","Quark","🥛"],["joghurt","Joghurt","🥛",["g-griechischer-joghurt"]],["g-huttenkase","Hüttenkäse","🧀"],["g-feta","Feta","🧀"],["g-mozzarella","Mozzarella","🧀"],["kaese","Gouda","🧀"],["g-parmesan","Parmesan","🧀"],["g-vollmilch","Milch","🥛"],["g-sahne","Sahne","🥛"]]],
  ["Nüsse und Kerne",[["g-walnusse","Walnüsse","🌰",["g-pekannusse"]],["mandeln","Mandeln","🌰"],["g-cashewkerne","Cashewkerne","🥜"],["erdnuss","Erdnussbutter","🥜"],["g-chiasamen","Chiasamen","🌱",["g-leinsamen"]],["g-kokosraspel","Kokosraspel","🥥"],["g-kurbiskerne","Kürbiskerne","🎃",["g-sonnenblumenkerne"]]]] ];
const RZ_NAME={}; RZ_PICK.forEach(([,L])=>L.forEach(([id,n,e,al])=>[id,...(al||[])].forEach(x=>RZ_NAME[x]={id,n,e})));
// Kurzer Name einer Zutat (Rucola bleibt Rucola, auch wenn sie bei „Salat“ mitzählt)
const rzShort=f=>RZ_NAME[f.id]&&RZ_NAME[f.id].id===f.id?RZ_NAME[f.id].n:esc(f.name.replace(/ gekocht$| \(roh\)$/,""));
// Hat fast jeder zu Hause und wird nie als „fehlt“ gezählt
const RZ_BASIS=["g-olivenol","g-kokosol","g-butter","g-zwiebel","g-knoblauch","g-zitrone","g-honig","g-sojasauce","g-sesam"];
const rzHave=()=>ui.rzAll?[]:rzMem().have;
// Was fehlt für dieses Rezept? w = Gewicht (fehlendes Fleisch zählt mehr als ein paar Radieschen)
function rzNeed(r,H){
  const seen=new Set(), hit=[], miss=[]; let w=0, all=0;
  r.z.forEach(([id,n,role])=>{ const x=RZ_NAME[id]; if(!x||RZ_BASIS.includes(id)||seen.has(x.id)) return; seen.add(x.id); const g=role==="p"?2:role==="c"?1.5:n>=60?1:.5; all+=g; if(H.includes(x.id)) hit.push(x); else { miss.push(x); w+=g; } });
  return {hit,miss,w:all?w/all:0};
}

// Gekocht gewogen → wie viel trocken? (Verhältnis der kcal-Werte roh/gekocht aus dem BLS)
const RZ_DRY={reis:.33,"g-vollkornnudeln-gekocht":.37,"g-quinoa-gekocht":.29,linsen:.38};
const rzFood=id=>BASE_FOODS.find(f=>f.id===id);
const rzStep=g=>g<20?1:g<60?5:10;
// Zutatenliste mit Faktoren je Rolle → [{f,g,u,q}], gerundet auf küchentaugliche Mengen
const RZ_OEL=["g-olivenol","g-kokosol","g-butter"];
function rzItem([id,n,role,st],k){
  const f=rzFood(id), x=n*k;
  if(st){ const u=unitsFor(f).find(y=>y.d&&y.k!=="g")||{g:60,k:"g"}, q=Math.min(id==="ei"?4:3,Math.max(1,Math.round(x))); return {f,g:Math.round(u.g*q),u:u.k,q,role}; }
  const s=rzStep(x), g=Math.max(s,Math.round(x/s)*s); return {f,g:RZ_IN.Fleisch.includes(id)||RZ_IN.Fisch.includes(id)?Math.min(250,g):RZ_KART.includes(id)?Math.min(550,g):RZ_REIS.includes(id)||id==="g-vollkornnudeln-gekocht"?Math.min(400,g):RZ_OEL.includes(id)?Math.min(35,g):RZ_FRUIT.includes(id)&&id!=="avocado"?Math.min(350,g):g,role};   // Fleisch und Fisch höchstens 250 g pro Portion, Kartoffeln 550 g, Reis und Nudeln gekocht 400 g, Öl und Butter 35 g, Obst 350 g
}
function rzScale(r,k){ return r.z.map(z=>rzItem(z,k[z[2]]||1)); }
function rzSum(L){ return L.reduce((a,x)=>{ const l=line(x.f,x.g); a.kcal+=l.kcal; a.p+=l.protein; a.c+=l.carbs; a.f+=l.fat; a.b+=(+x.f.fiber||0)*x.g/100; a.g+=x.g; return a; },{kcal:0,p:0,c:0,f:0,b:0,g:0}); }
const rzRange=(a,b,s)=>{ const o=[]; for(let x=a;x<b;x+=s) o.push(x); return o; }, RZ_K={p:rzRange(.6,1.65,.1),c:rzRange(.3,1.75,.1),f:rzRange(.5,1.45,.3),v:[1]};
// Große Portionen (ab 850 kcal, z. B. bei viel Sport): mehr Beilage, etwas mehr Gemüse und Fett
// Zwei große Mahlzeiten am Tag (ab 1.100 kcal): noch etwas mehr, aber weiter dasselbe Gericht
const RZ_KC={p:rzRange(.8,2.05,.1),c:rzRange(.6,2.95,.1),f:rzRange(.5,3.1,.3),v:[1.6]};
const RZ_KB={p:RZ_K.p,c:rzRange(.6,2.45,.1),f:rzRange(.5,2.1,.3),v:[1.4]};
// Beste Mengen für Ziel-kcal T, Ziel-Eiweiß P und Fett-Rahmen Fm: nah an den kcal, genug Eiweiß, aber immer noch dasselbe Gericht.
// Jede Rolle wird einmal je Stufe gerechnet, danach nur noch addiert (schnell, auch bei vielen Rezepten).
function rzFit(r,T,P,Fm){
  const K=T>1100||T>650&&["Animal-based","Low Carb"].includes(primalArt())?RZ_KC:T>850?RZ_KB:RZ_K;
  const by={}; for(const role of ["p","c","f","v"]){ const Z=r.z.filter(z=>z[2]===role); by[role]=(Z.length?K[role]:[1]).map(k=>({k,s:rzSum(Z.map(z=>rzItem(z,k)))})); }
  const v=by.v[0].s; let best=null;
  for(const p of by.p) for(const c of by.c) for(const f of by.f){
    const kcal=p.s.kcal+c.s.kcal+f.s.kcal+v.kcal, pr=p.s.p+c.s.p+f.s.p+v.p, ft=p.s.f+c.s.f+f.s.f+v.f;
    const cost=Math.abs(kcal-T)/T*10+Math.max(0,P-pr)/Math.max(10,P)*3+Math.max(0,pr-Math.max(25,P*1.12))/Math.max(25,P)*3+(Fm?Math.max(0,ft-Fm*1.15)/Math.max(15,Fm)*1.2:0)+(p.k-c.k)**2*.5+(f.k-1)**2*.4+(p.k-1)**2*.15;
    if(!best||cost<best.cost) best={k:{p:p.k,c:c.k,f:f.k,v:K.v[0]},kcal,cost};
  }
  // Kleiner als das Ziel ist in Ordnung (Portion bleibt realistisch), deutlich größer nie
  if(best.kcal-T>Math.max(40,T*.1)) return null;
  const L=rzScale(r,best.k); return {r,L,s:rzSum(L),cost:best.cost};
}
// Mahlzeit schon gegessen? Ein Apfel zum Abendessen zählt noch nicht als Abendessen (unter 40 % des üblichen Anteils)
function rzDone(slot,d){ const sh=(slotShare(slot)||.1)*targets().kcal; return ((state.days[d||state.date]||{}).meals||[]).filter(m=>m.slot===slot).reduce((n,m)=>{ const f=foods().find(x=>x.id===m.id); return n+(f?line(f,m.portion).kcal:0); },0)>=sh*.4; }
// Höchstmenge pro Mahlzeit. Wächst mit dem Bedarf, damit auch 3.500 kcal am Tag aufgehen
const rzCap=(slot,k)=>slot!=="snack"&&rhythm()==="zwei"?Math.min(Math.max(850,k*.52),1900):slot!=="snack"&&rhythm()==="spaet"?Math.min(Math.max(850,k*.47),k*.5):slot==="snack"?rhythm()==="alle"?Math.min(Math.max(350,k*.14),k*.2):Math.min(Math.max(350,k*.24),k*.28):Math.min(Math.max(slot==="breakfast"?700:850,k*(slot==="breakfast"?.29:.35)),k*.45);
// Anteil einer Mahlzeit am Tag: Standard aus SLOTS, ab 7 vollständigen Tagen so, wie du wirklich isst (z. B. kleines Frühstück)
let SHARE_MEMO={k:"",v:null};
function slotShare(id){
  const t=todayIso(), D=[]; for(let i=1;i<=28;i++){ const d=state.days[addDays(t,-i)]; if(d&&Array.isArray(d.meals)&&d.meals.length>1) D.push(d); }
  const goal=targets().kcal, k=t+goal+rhythm()+"|"+D.map(d=>d.meals.length+":"+d.meals.reduce((n,m)=>n+(+m.portion||0),0)).join();
  if(SHARE_MEMO.k!==k){
    const std=Object.assign({},rhythmShare()), sum={breakfast:0,lunch:0,dinner:0,snack:0}, F=new Map(); let n=0;
    D.forEach(d=>{ const o={breakfast:0,lunch:0,dinner:0,snack:0}; let all=0; d.meals.forEach(m=>{ if(!F.has(m.id)) F.set(m.id,foods().find(f=>f.id===m.id)); const f=F.get(m.id); if(!f) return; const c=line(f,m.portion).kcal; o[m.slot]+=c; all+=c; }); if(all<goal*.7||all>goal*1.5) return; n++; for(const s in o) sum[s]+=o[s]/all; });
    const w=n<7?0:Math.min(.85,n/20), v={}; for(const s in std) v[s]=Math.max(s==="snack"?.04:.03,Math.min(s==="snack"?.35:.55,std[s]*(1-w)+(n?sum[s]/n:0)*w)); if(w){ const a=Object.values(v).reduce((x,y)=>x+y,0); for(const s in v) v[s]/=a; } else Object.assign(v,std);
    SHARE_MEMO={k,v,own:w>0&&Object.keys(std).some(s=>Math.abs(v[s]-std[s])>=.05)};
  }
  return SHARE_MEMO.v[id];
}
// Welche Mahlzeit ist dran? Die nächste offene ab der Uhrzeit, sonst ein Snack
const rzHour=()=>new Date().getHours()+new Date().getMinutes()/60;
function rzNextSlot(){
  const h=rzHour(), from=h<10.5?0:h<15?1:2, M=["breakfast","lunch","dinner"];
  for(let i=from;i<3;i++) if(!rzDone(M[i])&&slotShare(M[i])>=.08) return M[i];
  return "snack";
}
// Ziel für eine Mahlzeit: Anteil an dem, was heute übrig ist – aufgeteilt auf alle Mahlzeiten, die noch kommen. Nie unrealistisch groß.
function rzTarget(slot){
  const t=targets(), tot=totals(), left=Math.round(t.kcal-tot.kcal), pLeft=Math.max(0,t.protein-tot.protein), fLeft=Math.max(0,t.fat-tot.fat), M=["breakfast","lunch","dinner"];
  const sh=s=>slotShare(s)||(s===slot?SLOTS.find(x=>x.id===s).share:0), next=rzNextSlot(), i0=next==="snack"?3:M.indexOf(next);
  const open=[...M.filter((m,i)=>i>=i0),"snack"].filter(m=>m===slot||!rzDone(m)); if(!open.includes(slot)) open.push(slot);
  const part=sh(slot)/open.reduce((n,m)=>n+sh(m),0), done=left<120;
  const cap=rzCap(slot,t.kcal);
  const T=done?(slot==="snack"?150:300):Math.max(120,Math.min(cap,left*part));
  return {T:Math.round(T), P:Math.min(T>850?75:60,pLeft*part), F:Math.min(fLeft*part,T*.55/9), left, pLeft:Math.round(pLeft), done};
}
// ---------- Persönlich: was die App aus deinen Einträgen weiß ----------
// likes: wie oft welche Zutat in den letzten 60 Tagen · recent: Hauptzutaten von gestern und vorgestern · trained: heute trainiert
// milk/sugar: Auffälligkeit aus der eigenen Hautanalyse
function rzYou(){
  const base=state.date, likes=new Map(), recent=new Map();
  for(let i=1;i<=60;i++){ const d=state.days[addDays(base,-i)]; if(!d||!Array.isArray(d.meals)) continue; new Set(d.meals.map(m=>m&&m.id)).forEach(id=>{ likes.set(id,(likes.get(id)||0)+1); if(i<=2&&!recent.has(id)) recent.set(id,i); }); }
  let milk=false, sugar=false; try{ (skinInsights()||[]).forEach(x=>{ if(x.diff<0&&!x.combo){ if(x.id==="dairy") milk=true; if(x.id==="sugar") sugar=true; } }); }catch(e){}
  return {likes,recent,milk,sugar,trained:state.workouts.some(w=>w.date===base)};
}
const rzHash=s=>{ let h=7; for(const c of s) h=(h*31+c.charCodeAt(0))%9973; return h/9973; };
const rzMain=r=>{ const m=r.z.find(i=>i[2]==="p"); return m&&m[0]; };
// Score des ganzen Gerichts, gerechnet wie der Tages-Score (nach Kalorien gewichtet)
function rzScore(L){ let w=0,n=0; L.forEach(i=>{ const s=scored(i.f).score; if(s==null) return; const k=Math.max(DS_MIN_W,line(i.f,i.g).kcal); w+=s*k; n+=k; }); return n?Math.round(w/n):null; }
// Anteil an der Tagesmenge (EU-Referenzwert) aus den Zutaten mit BLS-Angaben – Mindestwert, da der BLS-Auszug nur größere Mengen nennt
function rzMic(L,k){ return L.reduce((a,i)=>a+((i.f.mic||{})[k]||0)*i.g/100,0)/MIC[k][1]; }
// ---------- Was steckt drin? Merkmale mit festen Grenzen, gerechnet aus den Zutaten ----------
// Viel Eiweiß: ab 20 % der Kalorien (EU-Grenze für „hoher Proteingehalt“) · Langsame Carbs: mindestens die Hälfte aus Vollkorn, Hafer,
// Hülsenfrüchten, Quinoa oder Süßkartoffel · Gute Fette: mindestens zwei Drittel ungesättigt · Ballaststoffe: ab 8 g (Richtwert 30 g am Tag, DGE)
const RZ_SLOW=["hafer","brot","g-vollkorntoast","g-knackebrot","g-vollkornnudeln-gekocht","g-quinoa-gekocht","linsen","g-kichererbsen","g-kidneybohnen","g-hummus","g-susskartoffel"];
const RZ_GREEN=RZ_PICK.filter(g=>g[0]==="Gemüse"||g[0]==="Obst").flatMap(g=>g[1].flatMap(x=>[x[0],...(x[3]||[])])).filter(x=>!["g-oliven","g-datteln","g-rosinen"].includes(x));
const RZ_FRUIT=RZ_PICK.find(g=>g[0]==="Obst")[1].flatMap(x=>[x[0],...(x[3]||[])]);
const RZ_TR={ prot:["Viel Eiweiß","💪","var(--c-protein)"], slow:["Langsame Carbs","🌾","var(--c-carbs)"], fat:["Gute Fette","🥑","var(--c-fat)"], fib:["Ballaststoffe","🫘","#a0703c"], veg:["Viel Gemüse","🥦","#4c9a3f"], omega:["Omega-3","🐟","#2f8fa8"] };
function rzTraits(x){
  const L=x.L, s=x.s, T=targets(), pc=v=>Math.round(v*100), O=[], sum=k=>L.reduce((a,i)=>a+(+i.f[k]||0)*i.g/100,0), short=i=>rzShort(i.f);
  const from=(ids,k)=>L.filter(i=>ids?ids.includes(i.f.id):true).map(i=>[short(i),(+i.f[k]||0)*i.g]).sort((a,b)=>b[1]-a[1]).filter(a=>a[1]>0).slice(0,2).map(a=>`<span class="rz-nm">${a[0]}</span>`).join(" + ");
  const add=(k,sub,v)=>O.push({k,t:RZ_TR[k][0],e:RZ_TR[k][1],c:RZ_TR[k][2],sub,v:Math.max(.06,Math.min(1,v))});
  if(s.p>=12&&s.p*4>=s.kcal*.2) add("prot",`<span>${Math.round(s.p)} g</span> · <span>${pc(s.p/T.protein)} % vom Tagesziel</span>`,s.p/T.protein);
  const slow=L.reduce((a,i)=>a+(RZ_SLOW.includes(i.f.id)?i.f.carbs*i.g/100:0),0);
  if(slow>=18&&slow>=s.c*.5) add("slow",from(RZ_SLOW,"carbs"),slow/s.c);
  const unk=L.some(i=>i.f.sat==null&&i.f.fat*i.g/100>2), uns=s.f-sum("sat");
  if(!unk&&s.f>=8&&s.f*9>=s.kcal*.2&&uns>=s.f*.66) add("fat",from(null,"fat"),uns/s.f);
  if(L.some(i=>i.f.id==="lachs"&&i.g>=80)) add("omega",'<span class="rz-nm">Lachs</span>',1);
  const fib=sum("fiber"); if(fib>=8) add("fib",`<span>${de(Math.round(fib))} g</span> · <span>${pc(fib/30)} % vom Richtwert</span>`,fib/30);
  const g=L.filter(i=>RZ_GREEN.includes(i.f.id)), gg=g.reduce((a,i)=>a+i.g,0), fruit=g.filter(i=>RZ_NAME[i.f.id]&&RZ_PICK[4][1].some(y=>y[0]===RZ_NAME[i.f.id].id)).reduce((a,i)=>a+i.g,0);
  if(gg>=200){ add("veg",`<span>${de(Math.round(gg/10)*10)} g</span>`,gg/550); if(fruit>gg/2) O[O.length-1].t="Viel Obst"; }
  return O;
}
// Bewertung des ganzen Gerichts für alle vier Ziele (gleiche Rechnung wie rzScore)
function rzGoals(x){
  const o={}; R_GOALS.forEach(g=>{ let w=0,n=0; x.L.forEach(i=>{ const s=scoreAllGoals(i.f)[g]; if(s==null||!Number.isFinite(+s)) return; const k=Math.max(DS_MIN_W,line(i.f,i.g).kcal); w+=s*k; n+=k; }); o[g]=n?Math.round(w/n):null; });
  if(x.score!=null) o[state.profile.goal]=x.score; return o;
}
// Ballaststoffe sind gut, aber über 25 g auf einmal oder 50 g am Tag machen eher Blähungen
const rzFib=(b,day)=>Math.max(0,b-22)*.09+Math.max(0,b+day-48)*.05;
let RZ_MEMO={k:"",v:null};
// Passende Rezepte, beste zuerst: Kalorien und Eiweiß treffen, Zutaten gut fürs Ziel, Vorlieben, Training und Hautanalyse
// berücksichtigt, jeden Tag etwas gemischt, nicht zweimal dasselbe hintereinander
function rzList(slot){
  const z=rzTarget(slot), d=dietCtx(), A=rzAsk(), m=rzMem(), Y=rzYou(), eaten=day().meals.map(x=>x.id), fib=day().meals.reduce((n,x)=>n+(+(rzFood(x.id)||{}).fiber||0)*x.portion/100,0), late=slot==="dinner"&&state.date===todayIso()&&rzHour()>=20;
  const key=[slot,z.T,Math.round(z.P),Math.round(z.F),state.date,state.profile.goal,JSON.stringify(d),eaten.join(),JSON.stringify(m),[...Y.likes].length,[...Y.recent.keys()].join(),Y.milk,Y.sugar,Y.trained,late,JSON.stringify(A),LANG,!!ui.rzAll].join("|");
  if(RZ_MEMO.k===key) return RZ_MEMO.v;
  const ok=RZ.filter(r=>!m.no.includes(r.id)).filter(r=>rzOk(r,d));
  const fit=L=>L.map(r=>rzFit(r,z.T,z.P,z.F)).filter(Boolean);
  let F=fit(ok.filter(r=>r.s.includes(slot)));
  // Mit eigener Zutaten-Auswahl: nur Rezepte, für die etwas davon da ist. Passt in dieser Mahlzeit keins, auch aus den anderen
  const H=rzHave(); let own=0;
  if(H.length){ const da=x=>rzNeed(x.r,H).hit.length>0; let G=F.filter(da); if(!G.length){ G=fit(ok.filter(r=>!r.s.includes(slot))).filter(da); own=G.length?2:0; } else own=1; if(G.length) F=G; else own=3; }
  // Viel zu kleine nur zeigen, wenn es nichts Passenderes gibt; bei sehr wenig übrig helfen die Snacks aus
  const gut=F.filter(x=>x.s.kcal>=z.T*.6); if(gut.length&&(!H.length||gut.length>=3)) F=gut;
  if(!F.length) F=fit(ok.filter(r=>r.s.includes("snack")));
  if(!F.length) F=fit(RZ.filter(r=>r.s.includes("snack")&&rzOk(r,d)));
  F=rzStyle(F,A); F.forEach(x=>{ x.score=rzScore(x.L); });
  // Nur gesunde Vorschläge: unter 55 Punkten fällt weg, solange noch genug andere passen
  { const ok55=F.filter(x=>x.score==null||x.score>=55); if(ok55.length>=3) F=ok55; }
  F.forEach(x=>{ x.need=H.length&&own!==3?rzNeed(x.r,H):null; x.tr=rzTraits(x); x.me=rzFor(x,slot,A); });
  F.forEach(x=>{
    const r=x.r, main=rzMain(r), ids=r.z.filter(i=>i[2]!=="v"||i[1]>=80).map(i=>i[0]), liked=ids.filter(i=>(Y.likes.get(i)||0)>=3);
    x.liked=liked.length;
    const last=m.log.filter(l=>l.id===r.id&&((state.days[l.d]||{}).meals||[]).some(e=>e.uid===l.u)).map(l=>l.d).sort().pop(), ago=last?Math.round((parseIso(state.date)-parseIso(last))/864e5):99;
    x.rank=x.cost+x.me.c-(x.score==null?60:x.score)/22
      -Math.min(3,liked.length)*.25-(m.fav.includes(r.id)?.7:0)
      +(main&&eaten.includes(main)?1.2:0)+(main&&Y.recent.has(main)?.9/Y.recent.get(main):0)+(ago>=0&&ago<=1?2:ago<=4?1:0)
      +(Y.milk&&rzHas(r,"Milch")?1:0)+(Y.sugar&&rzHas(r,"Honig")?.8:0)
      -(d.fishRare&&rzHas(r,"Fisch")?.5:0)-(Y.trained&&x.s.p>=30&&x.s.c>=40?.5:0)
      +(slot==="breakfast"&&RZ_FHERZ.includes(r.id)&&!A.primal?1.2:0)+(late&&r.t>25?.8:0)+(slot==="snack"&&r.t>15?.4:0)+(r.ov?1.5:0)
      +rzFib(x.s.b,fib)
      +(x.need?x.need.w*9-Math.min(4,x.need.hit.length)*.5:0)
      +rzHash(state.date+slot+r.id)*.9;
  });
  const v={z,d,Y,own,L:F.sort((a,b)=>a.rank-b.rank)}; RZ_MEMO={k:key,v}; return v;
}
// Warum passt das? Kurze Gründe aus den eigenen Daten, wichtigste zuerst
function rzWhy(x,v,n){
  const {z,d,Y}=v, r=x.r, W=[], p=Math.round(x.s.p), g=state.profile.goal, h=(k,a)=>rzMic(x.L,k)>=a;
  if(x.me) W.push(...x.me.W.slice(0,2));   // zuerst, was mit den eigenen Antworten zu tun hat
  if(z.pLeft>=20&&p>=15&&!z.done) W.push(p>=z.pLeft?"Deckt dein restliches Eiweiß für heute":`Bringt ${p} von ${z.pLeft} g Eiweiß, die heute noch fehlen`);
  if(Y.trained&&p>=30&&x.s.c>=40) W.push("Eiweiß und Kohlenhydrate nach deinem Training");
  if(Y.milk&&!rzHas(r,"Milch")) W.push("Ohne Milchprodukte, die in deiner Hautanalyse auffallen");
  if(d.fishRare&&!d.noFish&&rzHas(r,"Fisch")) W.push("Fisch isst du bisher eher selten");
  if(x.liked>=2) W.push("Mit Zutaten, die du oft isst");
  if(g==="lose"&&x.s.g>=350&&x.s.kcal<=700&&x.s.kcal/x.s.g<1.15) W.push(`Große Portion: ${de(Math.round(x.s.g/10)*10)} g`);
  if(g==="muscle"&&p>=35) W.push("Proteine tragen zur Zunahme an Muskelmasse bei");
  if(g==="skin"&&h("Zn",.3)) W.push("Zink trägt zur Erhaltung normaler Haut bei"); else if(g==="skin"&&h("C",.3)) W.push("Vitamin C trägt zu einer normalen Kollagenbildung für die Haut bei");
  if(g==="energy"&&h("Fe",.3)) W.push("Eisen trägt zur Verringerung von Müdigkeit bei"); else if(g==="energy"&&h("Mg",.3)) W.push("Magnesium trägt zur Verringerung von Müdigkeit bei");
  if(r.t<=10&&!r.ov) W.push(`In ${r.t} Minuten fertig`);
  if(!W.length&&x.score>=80) W.push("Wenig verarbeitete Zutaten");
  return [...new Set(W)].slice(0,n);
}
const rzImg=(r,c,eager)=>`<img class="${c}" src="rezepte/${r.id}.webp" alt="" width="960" height="720" ${eager?"":`loading="lazy" `}decoding="async">`;
const rzTime=r=>r.ov?"Über Nacht":`${r.t} Min.`;
const rzMeta=x=>`<span>${rzTime(x.r)}</span>${showKcal()?` · <span>${de(x.s.kcal)} kcal</span>`:""} · <span>${Math.round(x.s.p)} g Eiweiß</span>`;
// Zeile auf „Heute“
function rzRow(){
  if(state.date!==todayIso()) return "";
  // Gibt es für heute einen Plan, steht hier das nächste Gericht daraus
  epSync(); if(epMem().d[todayIso()]){ const D=epDay(todayIso()), nx=rzNextSlot(), k=EP_M.slice(EP_M.indexOf(nx)).find(q=>D.X[q])||EP_M.find(q=>D.X[q]), x=D.X[k];
    if(x) return `<button class="dsrow" data-act="open" data-type="rz-plan" data-today="1">${rzImg(x.r,"rz-th",1)}<div class="grow"><span class="ep-l"><span>Dein Plan</span> · <span>${EP_N[k]}</span></span><b>${x.r.n}</b><div class="sub">${rzMeta(x)}</div></div><span class="chev">›</span></button>`; }
  // Für heute ist alles gegessen: die nächste geplante Mahlzeit zeigen
  { const nd=epDays().find(q=>q>todayIso()&&Object.keys(epDay(q).X).length); if(nd){ const D=epDay(nd), k=EP_M.find(q=>D.X[q]), x=D.X[k]; return `<button class="dsrow" data-act="open" data-type="rz-plan">${rzImg(x.r,"rz-th",1)}<div class="grow"><span class="ep-l"><span>${epLab(nd,1)}</span> · <span>${EP_N[k]}</span></span><b>${x.r.n}</b><div class="sub">${rzMeta(x)}</div></div><span class="chev">›</span></button>`; } }
  return rzIdeaRow();
}
// Beide Wege auf „Heute“: erst der Plan, darunter einzelne Rezepte
function rzRows(){
  if(state.date!==todayIso()) return ""; const p=rzRow(), one=p.includes('data-type="rz-plan"'), d=dietCtx(), r=RZ.find(x=>x.id==="steakofen"&&rzOk(x,d))||RZ.find(x=>x.s.includes("dinner")&&rzOk(x,d))||RZ[0];
  return (one?p:`<button class="dsrow" data-act="open" data-type="rz-plan">${rzImg(r,"rz-th",1)}<div class="grow"><b>Essensplan</b><div class="sub">Ein Tipp, und du weißt, was du isst</div></div><span class="chev">›</span></button>`)+(one?rzIdeaRow():p);
}
function rzIdeaRow(){
  const s=rzNextSlot(), z=rzTarget(s), pic={breakfast:"eier",lunch:"ananas",dinner:"lachs",snack:"skyr"}[s], d=dietCtx(), alt=RZ.find(r=>r.id===pic&&rzOk(r,d))||RZ.find(r=>r.s.includes(s)&&rzOk(r,d))||RZ[RZ.length-1];
  return `<button class="dsrow" data-act="open" data-type="rezepte">${rzImg(alt,"rz-th",1)}<div class="grow"><b>Was passt heute noch?</b><div class="sub">${showKcal()&&!z.done?`Rezepte für deine übrigen ${de(z.left)} kcal`:"Rezepte passend zu deinem Tag"}</div></div><span class="chev">›</span></button>`;
}
const rzT=k=>x=>x.tr.some(t=>t.k===k);
const RZ_FILTER={ prot:["Viel Eiweiß",rzT("prot"),"💪"], slow:["Langsame Carbs",rzT("slow"),"🌾"], fat:["Gute Fette",rzT("fat"),"🥑"], veg:["Viel Gemüse",x=>x.tr.some(t=>t.k==="veg"&&t.t==="Viel Gemüse"),"🥦"], fib:["Ballaststoffe",rzT("fib"),"🫘"], fast:["Bis 15 Min.",x=>x.r.t<=15&&!x.r.ov,"⏱️"], fish:["Mit Fisch",x=>rzHas(x.r,"Fisch"),"🐟"], fav:["Gemerkt",x=>rzMem().fav.includes(x.r.id),"❤️"] };
const rzFs=()=>(Array.isArray(ui.rzF)?ui.rzF:ui.rzF?[ui.rzF]:[]).filter(k=>RZ_FILTER[k]);
const rzHeart=(id,c)=>{ const on=rzMem().fav.includes(id); return `<button class="rz-fav ${c||""} ${on?"on":""}" data-act="rz-fav" data-id="${id}" aria-pressed="${on}" aria-label="${on?"Nicht mehr merken":"Rezept merken"}"><svg width="20" height="20" viewBox="0 0 24 24" fill="${on?"currentColor":"none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1z"/></svg></button>`; };
function rzCard(x,v,big){
  const why=big?rzWhy(x,v,2):[], N=x.need, tr=x.tr.slice(0,3);
  return `<div class="rz-card ${big?"big":""}"><button class="rz-open" data-act="open" data-type="rezept" data-id="${x.r.id}"><span class="rz-ph">${rzImg(x.r,"rz-pic",big)}${x.score!=null?`<span class="score ${scoreClass(x.score)}" aria-label="Score ${x.score}">${x.score}</span>`:""}${!big&&tr.length?`<span class="rz-ics">${tr.map(t=>`<i style="--tc:${t.c}" role="img" aria-label="${t.t}">${t.e}</i>`).join("")}</span>`:""}</span><span class="rz-tx">${big?`<em>Passt am besten</em>`:""}<b>${x.r.n}</b><span class="sub">${big?rzMeta(x):`<span>${rzTime(x.r)}</span> · <span>${showKcal()?de(x.s.kcal)+" kcal":Math.round(x.s.p)+" g Eiweiß"}</span>`}</span>${N?`<span class="rz-need ${N.miss.length?"":"ok"}">${N.miss.length===0?"Alles da":N.miss.length<=(big?3:1)?`<span>Fehlt:</span> ${N.miss.map(m=>`<span class="rz-nm">${m.n}</span>`).join(", ")}`:`<span>${N.miss.length} Zutaten fehlen</span>`}</span>`:""}${big&&tr.length?`<span class="rz-tags">${tr.map(t=>`<span class="rz-tag" style="--tc:${t.c}"><i aria-hidden="true">${t.e}</i><span>${t.t}</span></span>`).join("")}</span>`:""}${why.map(w=>`<span class="rz-why">${w}</span>`).join("")}</span></button>${rzHeart(x.r.id)}</div>`;
}
// Leiste „Was hast du da?“ über den Ideen
function rzHaveBar(H){
  const P=H.map(id=>RZ_NAME[id]), pics=(P.length?P:[dietCtx().veg?RZ_NAME.tofu:RZ_NAME.huhn,RZ_NAME.brokkoli,RZ_NAME.reis]).slice(0,3);
  return `<button class="rz-tile ${P.length?"on":""}" data-act="open" data-type="rz-zutaten"><span class="rz-pics" aria-hidden="true">${pics.map(x=>`<i>${x.e}</i>`).join("")}</span><b>${P.length?"Deine Zutaten":"Was hast du da?"}</b><span class="sub">${P.length?P.slice(0,2).map(x=>`<span class="rz-nm">${x.n}</span>`).join(", ")+(P.length>2?` <span class="notr">+${P.length-2}</span>`:""):"Rezepte aus deinen Zutaten"}</span></button>`;
}
function rzPlanBar(){
  const D=epDays().filter(d=>Object.keys(epDay(d).X).length); return `<button class="rz-tile ${D.length?"on":""}" data-act="open" data-type="rz-plan"><span class="rz-pics" aria-hidden="true"><i>🗓️</i><i>🛒</i></span><b>Essensplan</b><span class="sub">${D.length>1?`Noch ${D.length} Tage geplant`:D.length?"1 Tag geplant":"Mit Einkaufsliste"}</span></button>`;
}
// Auswahl-Blatt: nur Zutaten, die in passenden Rezepten vorkommen (Ernährungsform und Unverträglichkeiten beachtet)
function rzPickSheet(){
  const m=rzMem(), nope=ui.rzPick==="no", H=nope?m.nope:m.have, slot=ui.rzSlot||(ui.rzSlot=rzNextSlot()), d=dietCtx(), can=new Set(), keep=m.nope;
  m.nope=[]; RZ.forEach(r=>{ if(rzOk(r,d)) r.z.forEach(z=>{ if(RZ_NAME[z[0]]) can.add(RZ_NAME[z[0]].id); }); }); m.nope=keep;
  const v=rzList(slot), n=v.own===3?0:v.L.length;
  return `<h2>${nope?"Was magst du nicht?":"Was hast du da?"}</h2>
    <div class="seg rz-seg">${[["have","Habe ich"],["no","Mag ich nicht"]].map(([k,t])=>`<button class="${(k==="no")===nope?"on":""}" data-act="rz-pick" data-v="${k}" aria-pressed="${(k==="no")===nope}">${t}</button>`).join("")}</div>
    <p class="sub mt-3">${nope?"Rezepte damit schlägt die App nicht mehr vor, auch nicht im Essensplan.":"Öl, Butter, Zwiebeln, Knoblauch und Gewürze zählen immer als vorhanden."}</p>
    ${RZ_PICK.map(([t,L])=>{ const K=L.filter(x=>can.has(x[0])||H.includes(x[0])); return K.length?`<b class="rz-gt">${t}</b><div class="rz-pick ${nope?"no":""}">${K.map(([id,nm,e])=>`<button class="${H.includes(id)?"on":""} ${!nope&&m.nope.includes(id)?"dim":""}" data-act="rz-have" data-v="${id}" aria-pressed="${H.includes(id)}"><i aria-hidden="true">${e}</i><span>${nm}</span></button>`).join("")}</div>`:""; }).join("")}
    <div class="rz-foot">${H.length?`<button class="pill ghost" data-act="rz-have0">Leeren</button>`:""}<button class="pill primary" data-act="open" data-type="rezepte" data-keep="1">${nope||!H.length?"Fertig":n===0?"Andere Ideen zeigen":n===1?"1 Rezept zeigen":`${n} Rezepte zeigen`}</button></div>`;
}
function rzHaveToggle(id){
  const m=rzMem(), k=ui.rzPick==="no"?"nope":"have", o=k==="have"?"nope":"have"; if(!RZ_NAME[id]) return;
  m[k]=m[k].includes(id)?m[k].filter(x=>x!==id):[...m[k],id]; if(m[k].includes(id)) m[o]=m[o].filter(x=>x!==id); ui.rzAll=false; ui.rzMore=false; ui.rzF=null;
}
// Gesamtbewertung wie bei Lebensmitteln: Ring, Einstufung, alle Ziele und die einzelnen Zutaten
function rzRate(x){
  if(x.score==null) return "";
  const n=x.score, c=qClass(n), r=52, C=2*Math.PI*r, G=rzGoals(x), I=x.L.map(i=>({i,s:scored(i.f).score,k:line(i.f,i.g).kcal})).filter(a=>a.s!=null&&a.k>=10).sort((a,b)=>b.s-a.s||b.k-a.k), nm=a=>`<span class="rz-nm">${rzShort(a.i.f)}</span>`;
  return `<details class="fcard rz-rate" ${ui.rzRate?"open":""}><summary><span class="fring ${c}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" class="trk"/><circle cx="60" cy="60" r="${r}" class="val" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-n/100)).toFixed(1)}"/></svg><span class="fring-t"><b>${n}</b></span></span>
    <span class="grow"><span class="sub">Gesamtbewertung</span><b class="${c}">${dsLabel(n)}</b>${I.length>1?`<span class="sub"><span>Top:</span> ${nm(I[0])}</span>${I[I.length-1].s<I[0].s?`<span class="sub"><span>Schwächste:</span> ${nm(I[I.length-1])}</span>`:""}`:""}</span><span class="chev">›</span></summary>
    <b class="fcard-t mt-3">Deine Ziele</b>${R_GOALS.slice().sort((a,b)=>(b===state.profile.goal)-(a===state.profile.goal)).map(g=>G[g]==null?"":`<div class="fgoal ${g===state.profile.goal?"main":""}"><span>${GOAL_SHORT[g]}</span><i class="${qClass(G[g])}"><u style="width:${G[g]}%"></u></i><b class="${qClass(G[g])}">${G[g]}</b></div>`).join("")}
    <b class="fcard-t mt-3">Zutaten</b>${I.map(a=>`<div class="rz-is">${nm(a)}<span class="score ${scoreClass(a.s)}">${a.s}</span></div>`).join("")}
    <p class="sub">Durchschnitt der Zutaten, gewichtet nach Kalorien.</p></details>`;
}
function rzTraitTiles(x){ return x.tr.length?`<div class="rz-trs">${x.tr.slice(0,x.tr.length>3?4:x.tr.length).map(t=>`<div class="rz-tr" style="--tc:${t.c}"><i aria-hidden="true">${t.e}</i><b>${t.t}</b><span class="sub">${t.sub}</span><u><s style="width:${Math.round(t.v*100)}%"></s></u></div>`).join("")}</div>`:""; }
function rzSheet(){
  const slot=ui.rzSlot||(ui.rzSlot=rzNextSlot()), v=rzList(slot), z=v.z, m=rzMem(), H=rzHave();
  // Mehrere Merkmale gleichzeitig: angeboten wird nur, was zusammen noch etwas findet
  const run=fs=>v.L.filter(x=>fs.every(k=>RZ_FILTER[k][1](x))), fs=rzFs().filter(k=>k==="fav"?m.fav.length:run([k]).length), L=run(fs), n=ui.rzMore?L.length:5;
  const chips=Object.keys(RZ_FILTER).filter(k=>fs.includes(k)||(k==="fav"?m.fav.length:k!=="fish"&&(c=>c>0&&c<L.length)(run([...fs,k]).length)));
  return `<h2>Was passt heute noch?</h2>
    <p class="sub">${z.done?"Dein Richtwert für heute ist erreicht. Wenn du noch Hunger hast, hier etwas Leichtes.":showKcal()?`Noch ${de(z.left)} kcal und ${z.pLeft} g Eiweiß übrig`:`Noch ${z.pLeft} g Eiweiß übrig`}</p>
    ${rzMeBar()}
    <div class="seg rz-seg">${SLOTS.map(s=>`<button class="${s.id===slot?"on":""}" data-act="rz-slot" data-v="${s.id}" aria-pressed="${s.id===slot}">${{breakfast:"Frühstück",lunch:"Mittag",dinner:"Abend",snack:"Snack"}[s.id]}</button>`).join("")}</div>
    <div class="rz-two">${rzHaveBar(H)}${rzPlanBar()}</div>
    ${chips.length?`<div class="yfilter rz-chips">${chips.map(k=>`<button class="${fs.includes(k)?"on":""}" data-act="rz-filter" data-v="${k}" aria-pressed="${fs.includes(k)}"><span aria-hidden="true">${RZ_FILTER[k][2]}</span><span>${RZ_FILTER[k][0]}</span></button>`).join("")}</div>`:""}
    ${v.own===3?`<p class="sub rz-hint">Mit diesen Zutaten passt gerade kein Rezept. Hier sind andere Ideen.</p>`:v.own===2?`<p class="sub rz-hint">Für diese Mahlzeit ist nichts dabei. Das hier passt zu deinen Zutaten.</p>`:""}
    ${L.length?rzCard(L[0],v,true)+(L.length>1?`<div class="rz-grid">${L.slice(1,n).map(x=>rzCard(x,v)).join("")}</div>`:""):`<p class="sub li">${fs.includes("fav")?"Keines deiner gemerkten Rezepte passt gerade zu dieser Mahlzeit.":"Dafür gibt es gerade kein passendes Rezept. Probier eine andere Mahlzeit."}</p>`}
    ${L.length>n?`<button class="pill ghost w-full mt-3" data-act="rz-more">Mehr Ideen</button>`:m.no.length?`<button class="link rz-undo" data-act="rz-allback">Ausgeblendete Rezepte wieder zeigen</button>`:""}`;
}
// Welches Gericht ist offen? Aus dem Essensplan (ui.rzCtx) oder aus den Ideen
function rzCur(id){
  const c=ui.rzCtx; if(c){ const D=epDay(c.d), x=D.X[c.s]; return x&&x.r.id===id?{x,v:{z:{pLeft:0,done:true},d:dietCtx(),Y:rzYou()},slot:c.s}:null; }
  const slot=ui.rzSlot||(ui.rzSlot=rzNextSlot()), v=rzList(slot), x=v.L.find(y=>y.r.id===id); return x?{x,v,slot}:null;
}
// Eigene Mengen (ui.rzEd: Zutat → g bzw. Stück). Nährwerte, Merkmale und Bewertung werden sofort neu gerechnet
const rzEdOf=x=>!ui.rzCtx&&ui.rzEd&&ui.rzEd.id===x.r.id?ui.rzEd.g:{};
function rzEdit(x){
  const E=rzEdOf(x); if(!Object.keys(E).length) return x;
  const L=x.L.map(i=>{ const n=E[i.f.id]; return n==null?i:i.u&&i.u!=="g"?Object.assign({},i,{q:n,g:Math.round(i.g/i.q*n)}):Object.assign({},i,{g:n}); }), M=L.filter(i=>i.g>0), y=Object.assign({},x,{all:L,L:M,s:rzSum(M)}); y.score=M.length?rzScore(M):null; y.tr=M.length?rzTraits(y):[]; return y;
}
function rzStepBy(id,dir){
  const c=rzCur((ui.modal||{}).payload); if(!c) return; const x=c.x, i=(x.all||x.L).find(y=>y.f.id===id); if(!i) return;
  // Im Plan: die Mengen werden gespeichert und gelten ab jetzt fest
  const y=ui.rzCtx&&epMem().d[ui.rzCtx.d][ui.rzCtx.s]; if(y){ if(!y.g){ y.g={}; x.L.forEach(k=>y.g[k.f.id]=k.u&&k.u!=="g"?k.q:k.g); } const pc=i.u&&i.u!=="g", now=y.g[id], st=pc?1:dir<0?rzStep(now-1):rzStep(now); y.g[id]=Math.max(0,Math.min(pc?8:1000,Math.round((now+dir*st)/st)*st)); if(!Object.values(y.g).some(n=>n>0)) y.g[id]=pc?1:st; save(); return; }
  if(!ui.rzEd||ui.rzEd.id!==x.r.id) ui.rzEd={id:x.r.id,g:{},on:true};
  const pc=i.u&&i.u!=="g", now=ui.rzEd.g[id]!=null?ui.rzEd.g[id]:pc?i.q:i.g, st=pc?1:dir<0?rzStep(now-1):rzStep(now), n=Math.max(0,Math.min(pc?8:1000,Math.round((now+dir*st)/st)*st));
  if(n===(pc?i.q:i.g)) delete ui.rzEd.g[id]; else ui.rzEd.g[id]=n;
}
const rzMeals=(x,slot)=>x.L.map(i=>Object.assign({uid:uid(),id:i.f.id,slot,portion:i.g},i.u&&i.u!=="g"?{u:i.u,q:i.q}:{}));
// Was bleibt nach diesem Gericht vom Tag übrig?
function rzAfter(x){
  const t=targets(), tot=totals(), k=Math.round(t.kcal-tot.kcal-x.s.kcal), p=Math.round(t.protein-tot.protein-x.s.p); if(state.date!==todayIso()) return "";
  return `<p class="sub rz-after">${showKcal()?(k>=0?`<span>Danach übrig: ${de(k)} kcal</span>`:`<span>Danach ${de(-k)} kcal über dem Richtwert</span>`)+" · ":""}${p>0?`<span>noch ${p} g Eiweiß</span>`:"<span>Eiweiß-Ziel erreicht</span>"}</p>`;
}
function rzDetail(id){
  const cur=rzCur(id), plan=ui.rzCtx; if(!cur) return plan?epSheet():rzSheet();
  const v=cur.v, base=cur.x, x=rzEdit(base), ed=ui.rzEd&&ui.rzEd.id===id&&ui.rzEd.on, chg=x!==base||!!x.fixed, r=x.r, N=ed?1:ui.rzP||1, inn=["Milch","Ei","Gluten","Nüsse","Erdnüsse","Fisch","Krebstiere","Soja","Sesam","Sellerie"].filter(k=>rzHas(r,k)), why=rzWhy(x,v,3);
  const amt=i=>{ const g=i.g*N; return i.u&&i.u!=="g"?amtTxt(i.f,{portion:g,u:i.u,q:i.q*N}):de(g)+(i.f.liquid||i.f.id==="g-vollmilch"||i.f.id==="g-sojadrink"?" ml":" g"); };
  const tile=(a,b,c)=>`<div${c?` style="--tc:var(--c-${c})"`:""}><b>${a}</b><span>${b}</span></div>`;
  const facts=`${rzRate(x)}${rzTraitTiles(x)}
    <div class="rz-bar" aria-hidden="true">${[["protein",x.s.p*4],["carbs",x.s.c*4],["fat",x.s.f*9]].map(([k,n])=>`<i style="flex:${Math.max(1,Math.round(n))};background:var(--c-${k})"></i>`).join("")}</div>
    <div class="rz-mac ${showKcal()?"":"k3"}">${showKcal()?tile(de(x.s.kcal),"kcal"):""}${tile(Math.round(x.s.p)+" g","Eiweiß","protein")}${tile(Math.round(x.s.c)+" g","Kohlenh.","carbs")}${tile(Math.round(x.s.f)+" g","Fett","fat")}</div>
    ${!plan||plan.d===todayIso()?rzAfter(x):""}
    ${why.length?`<div class="rz-box">${why.map(w=>`<span class="rz-why">${w}</span>`).join("")}</div>`:""}`;
  return `<button class="link rz-back" data-act="open" data-type="${plan?"rz-plan":"rezepte"}" data-keep="1">‹ <span>${plan?"Essensplan":"Alle Ideen"}</span></button>
    <div class="rz-ph rz-top">${rzImg(r,"rz-hero",1)}${rzHeart(r.id)}</div>
    <h2 class="mt-3">${r.n}</h2><p class="sub">${r.ov?"<span>5 Min. am Abend vorher</span>":`<span>${r.t} Min.</span>`}${plan?`${showKcal()?` · <span>${de(x.s.kcal)} kcal</span>`:""} · <span>${epLab(plan.d,1)}</span> · <span>${EP_N[plan.s]}</span>`:""}</p>
    ${plan?"":facts}
    <div class="row space mt-3"><b>Zutaten</b>${ed?`<b class="rz-live">${showKcal()?de(x.s.kcal)+" kcal · ":""}${Math.round(x.s.p)} g <span>Eiweiß</span></b>`:plan?"":`<div class="seg rz-pers" role="group" aria-label="Portionen">${[1,2,3,4].map(n=>`<button class="${n===N?"on":""}" data-act="rz-pers" data-v="${n}" aria-pressed="${n===N}" aria-label="${n===1?"1 Portion":n+" Portionen"}">${n}×</button>`).join("")}</div>`}</div>
    ${ed?(x.all||x.L).map(i=>`<div class="rz-z ed ${i.g?"":"off"}"><span class="rz-nm">${RZ_EN[i.f.id]||esc(i.f.name)}</span><span class="rz-st"><button data-act="rz-step" data-id="${i.f.id}" data-v="-1" aria-label="Weniger" ${i.g?"":"disabled"}>−</button><b class="notr">${i.u&&i.u!=="g"?i.q+"×":de(i.g)+" g"}</b><button data-act="rz-step" data-id="${i.f.id}" data-v="1" aria-label="Mehr">+</button></span></div>`).join(""):x.L.map(i=>`<div class="rz-z"><span>${RZ_EN[i.f.id]&&(!i.u||LANG==="de"&&i.q*N>1)?RZ_EN[i.f.id]:esc(i.f.name)}${x.need&&RZ_NAME[i.f.id]&&x.need.miss.includes(RZ_NAME[i.f.id])?`<span class="rz-miss">Fehlt</span>`:""}</span><b><span class="notr">${esc(amt(i))}</span>${RZ_DRY[i.f.id]?` <small>ca. ${Math.max(5,Math.round(i.g*N*RZ_DRY[i.f.id]/5)*5)} g trocken</small>`:""}</b></div>`).join("")}
    <div class="row space rz-edr"><button class="link" data-act="rz-ed">${ed?"Fertig":"Mengen ändern"}</button>${chg?`<button class="link" data-act="rz-ed0">Zurücksetzen</button>`:""}</div>
    ${ed?"":epCook(plan,x)}
    <b class="rz-h">So geht’s</b><ol class="rz-ol">${r.a.map(s=>`<li>${s}</li>`).join("")}</ol>
    ${inn.length?`<p class="sub"><span>Enthält:</span> ${inn.map(k=>`<span>${k}</span>`).join(", ")}</p>`:""}
    <p class="sub">Gewürze sind nicht mitgerechnet. Bei Allergien bitte die Packungen prüfen.</p>
    ${!plan||plan.d===todayIso()?`<button class="pill primary w-full mt-3" data-act="rz-add" data-id="${r.id}" ${x.L.length?"":"disabled"}>${plan?"Gegessen":"1 Portion eintragen"}</button>`:""}${plan?`<button class="pill ghost w-full mt-3" data-act="ep-swap" data-d="${plan.d}" data-s="${plan.s}">Anderes Rezept</button><details class="fcard ep-fold rz-facts"><summary><b class="grow">Nährwerte und Bewertung</b><span class="chev">›</span></summary>${facts}</details><button class="link rz-undo" data-act="ep-skip" data-d="${plan.d}" data-s="${plan.s}">Diese Mahlzeit weglassen</button>`:""}
    <button class="link rz-undo" data-act="rz-hide" data-id="${r.id}">Nicht mehr vorschlagen</button>`;
}
// Merken, Ausblenden, Beilage tauschen
function rzFav(id){ const m=rzMem(), on=m.fav.includes(id); m.fav=on?m.fav.filter(x=>x!==id):[id,...m.fav]; return !on; }
function rzHide(id){ const m=rzMem(); if(!m.no.includes(id)) m.no.push(id); m.fav=m.fav.filter(x=>x!==id); return ()=>{ rzMem().no=rzMem().no.filter(x=>x!==id); }; }
// 1 Portion ins Tagebuch: jede Zutat einzeln, damit Nährwerte, Score und Zusammenhänge stimmen
function rzAdd(id){
  if(ui.rzCtx) return epAdd(ui.rzCtx.d,ui.rzCtx.s);
  const c=rzCur(id); if(!c) return null; const N=rzMeals(rzEdit(c.x),c.slot); if(!N.length) return null;
  day().meals.push(...N); rzMem().log.push({id,d:state.date,u:N[0].uid}); return N.map(m=>m.uid);
}
// Fotos einmal im Hintergrund laden (zusammen ca. 3,5 MB), damit sie auch ohne Netz da sind. Fehlt doch eines: leere Fläche statt „kaputtes Bild“-Symbol.
document.addEventListener("toggle",e=>{ if(e.target.classList&&e.target.classList.contains("rz-rate")) ui.rzRate=e.target.open; },true);
document.addEventListener("error",e=>{ const i=e.target; if(i&&i.tagName==="IMG"&&/^rz-/.test(i.className)) i.style.visibility="hidden"; },true);
setTimeout(async()=>{ try{ if(!window.caches||!navigator.serviceWorker||!navigator.serviceWorker.controller||navigator.onLine===false||(navigator.connection||{}).saveData) return;
  for(const r of RZ){ const u="rezepte/"+r.id+".webp"; if(!await caches.match(u)) await fetch(u); } }catch(e){} },8000);
