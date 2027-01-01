// Life Maxxing – Lebensmittel-Bewertung (naturbelassen / primal), je Ziel eigene Logik.
// Ablauf: 1. Lebensmittel-Art am Namen erkennen  2. Grundwert je Ziel  3. Nährwerte feinjustieren
//         4. Verarbeitung & Ersatzstoffe abziehen  5. Persönliches (Vegan, Unverträglichkeiten, Fokus)
// Ausgabe: score + kurze Texte "gut" und "schlecht" (keine Punkte-Rechnung).

// Zielreihenfolge in allen Tabellen: [Muskeln, Abnehmen, Haut, Energie]
const R_GOALS=["muscle","lose","skin","energy"];

// Textvorsätze: "~" nur bei vielen Kalorien (ab 300 kcal), "+" nur bei viel Protein (ab 12 g), "%" nur bei viel Fett (ab 10 g).
// Mehrere Texte mit "|" trennen. w:1 = naturbelassenes Lebensmittel (Abzug, wenn stark verarbeitet). d:1 = Milchprodukt.
// f = eigene Erkennung, k = Stichwörter ("=" ganzes Wort, "^" Wortanfang), n = Ausnahmen.
const R_CATS=[
  {id:"alcohol",k:["=biere","birra","cerveza","=vin","bier","=pils","radler","=wein","rotwein","weisswein","rosewein","weinschorle","gluhwein","sekt","prosecco","champagner","wodka","vodka","whisky","whiskey","=gin","=rum","likor","schnaps","aperol","=cider","doppelkorn","kornbrand","weizenbier","weissbier","hefeweizen","=helles","pilsener","bockbier","=lager","=ouzo","tequila","=alkohol"],n:["alkoholfrei","weinbeere","weintraube","weinessig","bierschinken","bierwurst","biersalami","vinaigre","essig"],
   b:[10,8,6,8],g:["","","",""],x:["Bremst Regeneration & Muskelaufbau","Leere Kalorien, macht hungrig","Entzieht Wasser, Haut wirkt fahl","Stört den Schlaf, macht müde"]},
  {id:"softdrink",k:["orangina","pulco","ginger beer","capri","aloe vera drink","=soda","oasis","schorle zero","=cola","coca","pepsi","=coke","=afri","afri cola","afri-cola","africola","limo","fanta","sprite","=energy","energydrink","energy drink","red bull","monster","eistee","ice tea","icetea","=tonic","tonic water","bitter lemon","ginger ale","=spezi","mezzo","fassbrause","fuze","fuzetea","fuze tea","=7up","schweppes","mirinda","=mate","club mate","sportgetrank","isotonisch","brause","limonade","=h2o","eistee"],n:["mate tee","energy ball","energy bites"],
   b:[10,8,6,10],g:["","","",""],x:["Zucker ohne Nährstoffe","Flüssige Kalorien machen nicht satt","Zucker kann Unreinheiten fördern","Lässt den Blutzucker stark schwanken"]},
  {id:"vegjuice",k:["karottensaft","mohrensaft","gemusesaft","rote bete saft","rote beete saft","tomatensaft","selleriesaft","gemuse saft"],n:["in tomatensaft","im tomatensaft","in tomato juice","im eigenen saft"],w:1,
   b:[45,58,88,58],g:["Vitamine & Mineralstoffe","Wenig Kalorien für einen Saft","Viel Beta-Carotin (Vorstufe von Vitamin A)","Vitamine ohne viel Zucker"],x:["Kaum Protein","Ganzes Gemüse sättigt mehr","",""]},
  {id:"nectar",k:["nektar","nectar","fruchtnektar","fruchtsaftgetrank","saftgetrank","juice drink","fruchtgetrank","multivitamingetrank"],n:["nektarine"],
   b:[24,12,24,26],g:["","","Etwas Vitamin C","Schnelle Energie"],x:["Zugesetzter Zucker, kaum Nährstoffe","Zugesetzter Zucker, flüssige Kalorien","Zugesetzter Zucker – schlechter als echter Saft","Lässt den Blutzucker stark schwanken"]},
  {id:"juice",k:["=jus","zumo","succo","saft","smoothie","schorle","=juice","direktsaft","shot","ingwershot"],n:["zitronensaft","limettensaft","saftig","nektarine","dicksaft","in tomatensaft","im tomatensaft","in tomato juice","in own juice","im eigenen saft","in eigenem saft","au jus"],w:1,
   b:[44,30,46,56],g:["Schnelle Carbs & Kalium nach dem Training","","Vitamine & Antioxidantien aus Obst","Schnelle Energie & Vitamine"],x:["Kaum Protein","Flüssige Kalorien sättigen kaum","Fruchtzucker – in Maßen: ein Glas statt einer Flasche","Ohne Ballaststoffe geht der Zucker schnell ins Blut"]},
  {id:"plantmilk",f:(h,raw,c)=>!/(^| )(ayran|kefir|lassi|laban|buttermilch|dickmilch)( |$)/.test(h)&&(rHit(h,h.trim().split(/[^a-z0-9%&]+/),c.k)||/(hafer|mandel|reis|cashew|soja|erbsen|dinkel|oat|almond|hanf|haselnuss|hazelnut|nocciola|almendra|zobi)[ -]?(drink|milch|milk)/.test(h)||/(bevanda|napitak|leche de|lait d.?amande|boisson)/.test(h)),k:["hafermilch","haferdrink","hafer drink","oat drink","mandelmilch","mandeldrink","mandel drink","reisdrink","reismilch","cashewdrink","kokosdrink","erbsendrink","dinkeldrink"],
   b:[22,32,26,28],g:["","Wenig Kalorien","",""],x:["Fast kein Protein|Ersatzdrink, nicht naturbelassen","Ersatzdrink, nicht naturbelassen|Oft Zucker aus Getreide","Ersatzdrink mit Zusätzen & Öl","Kaum echte Nährstoffe|Ersatzdrink, nicht naturbelassen"]},
  {id:"ersatz",f:h=>(/(wilmersburger|vegan|veggie|vegetar|pflanzlich|plant.?based|fleischfrei|fleischlos|ohne fleisch|(chicken|meat|beef|fish)less|my veggie|aus erbsen|aus soja|aus weizen|aus sonnenblumen|inspired by)/.test(h)||/lupine/.test(h)&&/(joghurt|jogurt|yoghurt|yogurt|drink|quark|kase|creme)/.test(h)||/(sonnenblumen|erbsen|lupinen|weizen|jackfruit)[ -]?(hack|burger|wurst|schnitzel|nugget|gyros|filet)/.test(h))&&/(burger|wurst|schnitzel|hack|nugget|aufschnitt|salami|frikadell|bulette|chicken|steak|schinken|geschnetzelt|mortadella|filet|gyros|doner|kebab|bites|fischstabchen|thunfisch|lachs|salmon|fisch|garnel|lyoner|leberwurst|pastete|cevapcici|balls|mince)/.test(h)||/(vegan|pflanzlich|plant.?based)/.test(h)&&/(kase|cheese|joghurt|jogurt|quark|skyr|sahne|butter|mayo|cuisine|alternative|creme)/.test(h)||/(seitan|beyond meat|quorn|like meat|vegetarian butcher|sojaschnetzel|soja schnetzel|garden gourmet|veganz|planted|rugenwalder vegetar)/.test(h),
   b:[22,24,12,18],g:["","","",""],x:["Ersatzprodukt aus Isolaten & Zusätzen","Ersatzprodukt, nicht naturbelassen|Oft mehr Kalorien als gedacht","Stark verarbeitet, oft Soja & Pflanzenöl","Ersatzprodukt ohne echte Nährstoffe"]},
  {id:"proteinbar",f:h=>/(protein|eiweiss)/.test(h)&&/(riegel|\bbar\b|bars|keks|cookie|pudding|crisp|chips|waffel|pancake|\beis\b|creme|mousse|brownie|snack|schoko|spread|cereal|musli|pops|balls|bites)/.test(h)&&!/(drink|shake|pulver|powder)/.test(h),
   b:[52,38,28,34],g:["Viel Protein, praktisch für unterwegs","Proteinreich","",""],x:["Stark verarbeitet, oft Süßstoffe","Kalorienreicher als er wirkt|Stark verarbeitet","Milchprotein & Zusätze – ungünstig für die Haut","Kein Ersatz für echtes Essen"]},
  {id:"whey",f:h=>/(whey|proteinpulver|eiweisspulver|protein pulver|proteinshake|protein shake|isolat|isolate|casein|clear whey)/.test(h)||/(protein|eiweiss)/.test(h)&&/(drink|shake|pulver|powder|milk|milch)/.test(h),
   b:[78,70,52,56],g:["Viel Protein, schnell nach dem Training","Viel Protein, wenig Kalorien","","Hält lange satt"],x:["Isoliertes Pulver – echtes Essen ist besser","Getrunken sättigt weniger als gegessen","Molke kann bei manchen Unreinheiten fördern","Kaum Carbs für Energie"],d:1},
  {id:"darkchoc",f:(h,raw)=>/(schokolade|schoko|chocolate|chocolat|kakao|cacao|cocoa|fondente|noir)/.test(h)&&(/(^|\D)(6[5-9]|[7-9]\d|100) ?%/.test(raw)||/(zartbitter|edelbitter|bitterschokolade|rohkakao|kakaonibs|kakao nibs|backkakao|kakaopulver|cacao nibs|raw cacao|cacao en poudre|cocoa powder|cacao in polvere|cacao puro|kakao pur|reiner kakao|non sucre|unsweetened|ungesusst|sans sucre)/.test(h))&&!/(milch|keks|riegel|pudding|\beis\b|muffin|kuchen|creme|drink|trink|instant|musli|cookie|mousse|nuss|praline)/.test(h),
   b:[50,40,62,64],g:["Viel Kakao, weniger Zucker als Milchschoko","Weniger Zucker, kleine Menge reicht","Kakao liefert Antioxidantien","Kakao und Fett liefern gleichmäßige Energie|Etwas natürliches Koffein"],x:["Wenig Protein für die Kalorien","~Sehr kalorienreich","Etwas Zucker – in Maßen","Nur in kleinen Mengen"]},
  {id:"ricecake",k:["rice cake","galettes de riz","galette de riz","tortitas de arroz","reiswaffel","maiswaffel","linsenwaffel","linsen waffel","mais waffel","reis waffel","kichererbsenwaffel","erbsenwaffel","reiscracker","puffreis","dinkelwaffel","reis waffel","mais waffel"],
   b:[34,36,38,40],g:["Leichte Carbs vor dem Training","Wenig Kalorien pro Stück","Glutenfrei",""],x:["Kaum Protein & Nährstoffe","Gepufft: lässt den Blutzucker schnell steigen","Stark verarbeitet (gepufft)","Schnelle Carbs ohne Ballaststoffe"]},
  {id:"sugar",k:["confiture","confitura","=doce","=jam","conserve","fruit spread","sucre","cassonade","azucar","zucchero","=syrup","=sirop","grenadine","=zucker","rohrzucker","puderzucker","rubenzucker","haushaltszucker","kokosblutenzucker","vanillezucker","gelierzucker","kandis","sirup","agavendicksaft","birnendicksaft","marmelade","konfiture","fruchtaufstrich","gelee","=dulce","zuckerrubensirup","glukose","fruktose","dextrose","traubenzucker"],n:["ahornsirup","erable","maple","sirop de agave","weniger zucker","wenig zucker","ohne zucker","zuckerreduziert","zuckerfrei","ohne zuckerzusatz","sans sucre","sin azucar","senza zucchero","sugar free","no sugar","zero sugar","no added sugar","maiz","mais dulce","non sucre","unsweetened","non zuccherato","sin azucares","kakao","cacao","cocoa"],
   b:[10,8,6,12],g:["","","",""],x:["Purer Zucker ohne Nährstoffe","Purer Zucker, macht nicht satt","Zucker kann Unreinheiten fördern","Lässt den Blutzucker stark schwanken"]},
  {id:"sweets",k:["bienenstich","kaiserschmarr","vollmilch schokolade","milch schokolade","weisse schokolade","biscuit","biscoff","speculoos","madeleine","=sable","sables","tartelette","=cake","bueno","ferrero","rocher","toffifee","mon cheri","=mars","maltesers","toblerone","celebrations","tic tac","smint","mentos","knoppers","jaffa","prinzenrolle","magnum","=glace","glaces","gelato","helado","crema di nocciol","hazelnut spread","pate a tartiner","bionella","noisetta","custard","creme brulee","creme dessert","galette","=boudoirs","gocciole","baiocchi","abbracci","pan di stelle","=lion","schaumwaffel","kipferl","cinnamon roll","rollitos de canela","croissant","brioche","schokolade","schoko","chocolate","nutella","nougat","gummi","haribo","bonbon","lakritz","marshmallow","toffee","karamell","caramel","praline","marzipan","keks","cookie","biskuit","zwieback","platzchen","lebkuchen","stollen","kuchen","torte","muffin","donut","doughnut","brownie","croissant","plunder","strudel","krapfen","=berliner","waffel","pfannkuchen","crepe","pancake","=eis","eiscreme","speiseeis","eiskonfekt","fruchteis","wassereis","milcheis","stieleis","softeis","sahneeis","eis am stiel","kuvertur","pralinen","sorbet","pudding","dessert","tiramisu","mousse","milchreis","griesbrei","grießbrei","quarkballchen","quarkkeulchen","riegel","snickers","twix","bounty","kitkat","kit kat","duplo","hanuta","milka","ritter sport","kinder","m&m","smarties","oreo","leibniz","prinzen rolle","kekse","fruchtschnitte","mochi","baklava","schaumkuss","dickmann","vanilleeis","schokoeis","erdbeereis","fruchtgummi","weingummi","gummibar","goldbar","lolly","=drops","pastillen","schaumzucker","nussknacker"],n:["flammkuchen","zwiebelkuchen","jambon","schinken","sussholz","sukartoffel","susskartoffel","sußkartoffel","eisberg","eiswurfel","kuchenkrauter"],
   b:[12,8,8,12],g:["","","",""],x:["Viel Zucker, kaum Protein","Viele Kalorien, macht nicht satt","Zucker kann Unreinheiten fördern","Zucker macht danach oft müde"]},
  {id:"cereal",k:["corn flakes","=flakes","bran flakes","weetabix","tresor","=trix","cereales","cereals","=cereal","all bran","fitness","cornflakes","frosties","smacks","=pops","loops","crunchy","knuspermusli","knusper","granola","cerealien","fruhstucksflocken","choco","cini minis","nesquik","special k","chocapic","=crisp"],n:["erdnussbutter","peanut butter","nussmus","mandelmus","erdnussmus","cashewmus"],
   b:[20,14,12,18],g:["","","",""],x:["Gezuckerte Flocken, wenig Protein","Viel Zucker, macht nicht lange satt","Zucker & Weißmehl – ungünstig für die Haut","Schnelle Energie, schneller Absturz"]},
  {id:"chips",k:["pufuleti","saltletts","pretzel","=sticks","tyrrell","potato wedges","chips","flips","salzstangen","salzbrezel","=cracker","cracker","popcorn","nachos","tortilla chips","knabber","erdnussflips","crisps","pringles","chipsfrisch","snack mix","partymix","=tuc","bretzel"],n:["mozzarella","kase","cheese sticks"],
   b:[12,8,10,12],g:["","","",""],x:["Leere Kalorien ohne Protein","Sehr kalorienreich und macht kaum satt","Frittiert, viel Salz & Pflanzenöl","Fett & Salz machen träge"]},
  {id:"fastfood",k:["pizza","doner","kebab","durum","burger","pommes","fritten","currywurst","nuggets","chicken wings","hot dog","hotdog","kroketten","rosti","kartoffelpuffer","reibekuchen","falafel","frittiert","backfisch","fischstabchen","=nuggets","fast food","=mcdonald","big mac","whopper","flammkuchen","calzone","=tacos","burrito","quesadilla","fried"],n:["hofburger","wilmersburger","limburger","salzburger","regensburger","altenburger","coburger","freiburger","langenburger","luneburger","mecklenburger","neuburger","toggenburger","harzburger","oldenburger","strassburger","flensburger","bitburger","hachenburger","pommes de terre","pomme de terre","pizzasauce","pizza sauce","pizzatomaten","durum wheat","durum weizen","semola di grano duro","grano duro","ble dur","hartweizen"],
   b:[28,16,12,20],g:["","","",""],x:["Weißmehl und Frittierfett, wenig Nährstoffe","Hohe Kaloriendichte, schnell wieder hungrig","Frittiertes & Fertiges – ungünstig für die Haut","Schwer im Magen, macht träge"]},
  {id:"readymeal",k:["sandwich","clubsandwich","bouillon","=kub","=brodo","caldo","ramen","ramyun","nouilles instant","cassoulet","mousline","puree delice","velute","cream of","fertiggericht","fertig","zwiebelkuchen","=instant","instant","terrine","nudelsnack","5 minuten","mikrowelle","tiefkuhlgericht","lasagne","maultasche","cordon bleu","paniert","panade","=schnitzel","wiener schnitzel","kartoffelsalat","nudelsalat","fleischsalat","eiersalat","wurstsalat","thunfischsalat","geflugelsalat","krautsalat","coleslaw","bruhwurfel","suppenwurfel","gekornte","fix fur","=fix","tutensuppe","gemusebruhe","gemuse bruhe","=bruhe","klare bruhe","bruhpulver","noodle cup","cup noodle","minestrone","tortelli","cannelloni","asia nudeln","yum yum","cup noodles","ravioli","tortellini","tortelloni","cappelletti","agnolotti","girasoli","mezzelune","pelmeni","pierogi","dumpling","gyoza","wan tan","wantan","fruhlingsrolle","kasespatzle","schupfnudeln","schlemmerfilet","schlemmer filet","=schlemmer","frikadelle","bulette","fleischpflanzerl","cevapcici","=gyros"],n:["lasagneplatten","kaffee","coffee","espresso","cappuccino","kakao","haferflocken","oats","tee"],
   b:[32,26,18,26],g:["","","",""],x:["Fertigprodukt mit Zusätzen","Versteckte Kalorien in Soße & Panade","Viel Salz & Zusätze","Fertigprodukt, macht schnell müde"]},
  {id:"mixedmeal",k:["sushi","maki","nigiri","gulasch","chili con carne","eintopf","=suppe","suppe","curry","bolognese","auflauf","=bowl","risotto","ragout","geschnetzeltes","shakshuka","carbonara","omelett","ratatouille","pfanne","stew","=dal","=dhal"],n:["hummus","currypulver","currypaste","curry paste","currysauce","currywurst","aufstrich","streichcreme","pickle","gratinkase"],w:1,
   b:[62,62,64,66],g:["Warme Mahlzeit aus echten Zutaten","Sättigende warme Mahlzeit","Aus echten Zutaten statt Fertigprodukt","Ausgewogene warme Mahlzeit"],x:["","","",""]},
  {id:"sauce",k:["vinaigrette","mayonesa","majo","majonez","sriracha","harissa","=salsa","sos de soia","soy sauce","chilli oil","chili oil","maggi wurze","ketchup","mayonnaise","=mayo","remoulade","dressing","grillsauce","bbq","barbecue","=sauce","sosse","sauce","pesto","aufstrich","dip","aioli","tzatziki","hollandaise","currysauce","sojasauce","teriyaki","sweet chili","=chutney","salatcreme","streichcreme"],n:["tomatensauce","tomatensosse","passata","senf"],
   b:[28,20,20,28],g:["","","",""],x:["Fertigsoße mit Zucker & Öl","Versteckte Kalorien aus Öl & Zucker","Zucker, Salz & Pflanzenöl","Kaum Nährstoffe"]},
  {id:"margarine",k:["margarine","=rama","becel","=latta","belolive","halbfettmargarine","streichfett","pflanzenfett","=sanella","bratfett","frittierfett","palmfett","kokosfett gehartet","plattenfett","kaffeeweisser","coffee creamer","=creamer"],
   b:[10,10,6,10],g:["","","",""],x:["Industriefett statt echter Butter","Industriefett, viele Kalorien","Raffinierte Pflanzenfette – ungünstig für die Haut","Industriefett ohne Nährstoffe"]},
  {id:"seedoil",k:["sunflower oil","rapeseed oil","huile de tournesol","huile de colza","isio","canola","vegetable oil","sonnenblumenol","rapsol","distelol","maiskeimol","pflanzenol","speiseol","erdnussol","sojaol","traubenkernol","palmol","=bratol","frittierol","sonnenblumen ol","raps ol","sesamol","sesam ol"],
   b:[20,16,10,18],g:["","","",""],x:["Raffiniertes Samenöl, nicht naturbelassen","~Sehr kalorienreich|Raffiniertes Samenöl","Viel Omega-6, wenig Omega-3|Raffiniertes Samenöl","Raffiniertes Samenöl, nicht naturbelassen"]},
  {id:"coconut",k:["=coco","noix de coco","lait de coco","vita coco","kokos","coconut"],n:["kokosfett gehartet"],w:1,
   b:[50,46,64,60],g:["Natürliches Fett aus der Kokosnuss","Enthält MCT-Fette","Natürliches, unverarbeitetes Fett","MCT-Fette liefern schnell Energie"],x:["Kaum Protein","~Sehr kalorienreich – sparsam","Viel gesättigtes Fett – sparsam","Viel gesättigtes Fett – sparsam"]},
  {id:"goodfat",k:["lebertran","cod liver oil","linseed oil","flaxseed oil","pumpkin seed oil","hemp seed oil","walnut oil","avocado ol","oliven ol","lein ol","walnuss ol","kurbiskern ol","hanf ol","huile d'olive","huile d olive","aceite de oliva","extra vergine","vierge extra","huile de noix","olivenol","olive oil","olivenoel","=ghee","butterschmalz","avocadool","leinol","walnussol","hanfol","schmalz","=talg","rindertalg","mct ol","mct-ol","kurbiskernol","=olio","olive extra","kakaobutter","mct","=c8","extra virgin","virgen extra","virgem extra","extra vierge","huile olive","olijfolie","olijf olie","olijfo","azeite","aceite de oliva","oliveol","oliv olja","maslinovo","маслиново","оливков","huile d avocat","huile d'avocat","huile d’avocat","avocado oil","walnootolie","leinsaatol","leinsaat ol","lijnzaadolie","schwarzkummelol","cumin noir","klarowane"],n:["kokos","coconut","=coco"],w:1,
   b:[48,50,84,74],g:["Natürliches Fett zum Kochen","Natürliches Fett – sparsam gut","Ungesättigte Fettsäuren","Fett liefert lange Energie"],x:["Kein Protein","~Sehr kalorienreich – sparsam","",""]},
  {id:"peanut",k:["cacahuete","cacahuetes","mani ","erdnuss","peanut"],w:1,
   b:[60,44,50,64],g:["Viel Protein für eine Nuss","Sättigt gut – kleine Menge","","Fett und Protein liefern gleichmäßige Energie"],x:["Protein nicht ganz vollständig – mit Getreide kombinieren","~Sehr kalorienreich","Viel Omega-6","Sehr kalorienreich – kleine Menge"]},
  {id:"butter",k:["beurre","=burro","mantequilla","maslo 82","butter"],n:["buttermilch","butterkase","kakaobutter","sheabutter","nussbutter","mandelbutter","cashewbutter","peanut","erdnuss","cacahuete","arachide","almond","hazelnut","haselnuss","cashew","nut butter","pistachio","pistazie","macadamia","tahin","sesam","walnut","pecan","sunflower seed"],w:1,d:1,
   b:[44,40,52,54],g:["Naturbelassenes Fett","Natürliches Fett, macht satt","Natürliches Fett mit Vitamin A","Natürliche Fettquelle für lange Energie"],x:["Kein Protein","~Sehr kalorienreich – dünn streichen","Milchfett – in Maßen",""]},
  {id:"processedmeat",k:["snacki","kabanos","minisalami","geflugelwurst","putenwurst","hahnchenwurst","bratwurstchen","saftschinken","wurst","salami","schinken","=speck","speckwurfel","bacon","leberkase","fleischkase","=wiener","wurstchen","frankfurter","mortadella","lyoner","aufschnitt","chorizo","cabanossi","pastrami","corned","sulze","teewurst","mettwurst","landjager","kassler","kasseler","pfefferbeisser","=bierschinken","leberpastete","pastete","=mett","hot dog","peperoni salami","bresaola","prosciutto","serrano","=parma","coppa","nduja","=bratwurst","weisswurst","krakauer","bockwurst","=bifi","jerky","beef jerky","dorrfleisch","knacker","=pastrama","rillettes","=ham","saucisse","cipollata","sunca","schinkenbraten","terrine","leberkas"],n:["wurstsalat","nussknacker","nussbeisser","oro di parma","kaseaufschnitt","kase aufschnitt","kase-aufschnitt"],
   b:[40,32,22,28],g:["+Liefert Protein","","",""],x:["Verarbeitet: Salz, Nitrit & Zusätze","Viel Fett & Salz|Verarbeitet","Salz, Nitrit & Zusätze – ungünstig für die Haut","Schwer & salzig, macht träge"]},
  {id:"broth",k:["knochenbruhe","bone broth","rinderbruhe","huhnerbruhe","geflugelbruhe","rinderfond","kalbsfond","huhnerfond","fischfond","geflugelfond","wildfond","bratenfond","=fond"],n:["gemuse"],w:1,
   b:[62,88,95,72],g:["Kollagen & Aminosäuren","Wärmt & sättigt fast ohne Kalorien","Enthält Kollagen aus Knochen","Mineralien & Elektrolyte"],x:["Wenig Protein pro Portion","","",""]},
  {id:"organ",k:["leber","=herz","rinderherz","huhnerherz","geflugelherz","=niere","nieren","innereien","=bries","kalbsbries","markknochen","=mark","rindermark"],n:["leberwurst","leberkase","leberkas","leberpastete","=pate","pastete","ohne innereien","ohne hals","lebertran"],w:1,
   b:[92,88,95,94],g:["Sehr nährstoffreich, mit viel Protein","Viele Nährstoffe, wenig Kalorien","Sehr viel Vitamin A","Sehr viel B12 & Eisen"],x:["","","",""]},
  {id:"fattyfish",k:["maquereau","maquereaux","hareng","harengs","mackerel","saumon","truite","trout","sgombro","caballa","rillettes de thon","lachs","salmon","makrele","hering","matjes","sardine","sardelle","anchovis","sprotte","forelle","saibling","=aal","bismarck","rollmops","heilbutt","wildlachs","kaviar","rogen","fischrogen","makrelenfilet","heringsfilet","lachsfilet","lachsportion","lachsstuck","lachsscheiben"],n:["frischkase","aufstrich","creme","seelachs","paniert","panade","coated","breaded","backfisch","knusper","crispy","schlemmer","fischstabchen","nugget"],w:1,
   b:[90,84,97,90],g:["Viel Protein + Omega-3","Protein & gute Fette machen satt","Enthält Omega-3-Fettsäuren","Omega-3 & Protein für stabile Energie"],x:["","Etwas mehr Kalorien als magerer Fisch","",""]},
  {id:"leanfish",k:["=thon","atun","tonno","=tuna","merluza","cabillaud","crevette","gambas","thunfisch","tuna","kabeljau","seelachs","alaska","dorsch","zander","barsch","tilapia","pangasius","dorade","wolfsbarsch","scholle","seezunge","rotbarsch","=fisch","fischfilet","garnele","shrimp","krabbe","scampi","gamba","muschel","miesmuschel","auster","jakobsmuschel","hummer","languste","tintenfisch","calamari","oktopus","pulpo","meeresfruchte","schellfisch","karpfen","hecht","=wels","seehecht"],n:["austernpilz","austernsauce","paniert","panade","coated","breaded","backfisch","knusper","crispy","schlemmer","fischstabchen","nugget"],w:1,
   b:[94,94,82,76],g:["Sehr viel Protein, kaum Fett","Viel Protein, sehr wenig Kalorien","Protein, Jod & Zink","Leichtes Protein, liegt nicht schwer"],x:["","","Wenig Omega-3 – fetter Fisch ist besser","Kaum Carbs für Energie"]},
  {id:"poultry",n:["nugget","chicken wings","crispy","paniert","cordon","breaded","coated","=pane","=panes","knusper","planted","like chicken","vegan","vegetar","veggie"],k:["poulet","volaille","pollo","dinde","tacchino","hahnchen","huhn","hendl","=pute","puten","truthahn","chicken","geflugel","=ente","entenbrust","=gans","gansebrust","wachtel","perlhuhn","maishahnchen","poulet"],w:1,
   b:[95,94,74,76],g:["Hochwertiges Protein bei wenig Kalorien","Viel Protein, wenig Kalorien","Viel Protein, wenig Fett","Leichtes Protein"],x:["","","Weniger Hautnährstoffe als Fisch oder Ei","Allein kaum Energie aus Carbs"]},
  {id:"redmeat",k:["boeuf","bœuf","manzo","ternera","=veau","agneau","porc","rind","steak","=beef","lamm","kalb","wildschwein","hirsch","=reh","rehrucken","bison","entrecote","hufte","roastbeef","tatar","=hack","hackfleisch","gehacktes","rinderhack","schwein","kotelett","braten","=filet","=lende","=schulter","ziegenfleisch","zicklein","kaninchen","pferd","ochse","=rib","ribeye","rumpsteak","t-bone","tafelspitz","beinscheibe","schaufel","nacken"],n:["bratensosse","bratensauce","bratenfond","gebraten","kassler","kasseler","vegan","veggie","vegetar","plant","beyond","sonnenblumen","wonder","schlemmer","porridge","aus erbsen","lachs"],w:1,
   b:[92,80,82,86],g:["Protein, Eisen & Kreatin","Viel Protein, macht lange satt","Zink trägt zur Erhaltung normaler Haut bei","Vitamin B12 trägt zu einem normalen Energiestoffwechsel bei"],x:["","%Fettere Stücke: mehr Kalorien","",""]},
  // Edamame: ganze, unverarbeitete Bohne. Besser als verarbeitete Sojaprodukte, aber unter anderen Hülsenfrüchten
  {id:"soy",k:["edamame"],n:["dip","hummus","nudel","pasta","chips","snack","cracker","salat","bowl"],
   b:[60,64,54,62],g:["Pflanzliches Protein","Ballaststoffe & Protein sättigen","","Ganze Bohne: Protein & Ballaststoffe"],x:["Weniger Protein als Fleisch oder Skyr","","",""]},
  {id:"soy",k:["tofu","tempeh","=soja","soja","=soy","edamame","=miso","sojamilch","sojadrink","sojajoghurt","yuba","natto"],n:["sojasauce","sojasosse","sojasaus","soja saus","sauce soja","salsa di soia","salsa de soja","soy sauce","shoyu","tamari"],
   b:[50,50,42,48],g:["Pflanzliches Protein","Protein bei moderaten Kalorien","",""],x:["Je nach Produkt verarbeitet","Je nach Produkt verarbeitet","Je nach Produkt verarbeitet","Je nach Produkt verarbeitet"]},
  {id:"protdairy",k:["skyr","quark","huttenkase","korniger frischkase","cottage","high protein joghurt","protein joghurt","proteinjoghurt","griechischer joghurt","griechisch joghurt","=ymer","magerquark","speisequark","kwark","yopro"],w:1,d:1,
   b:[94,95,68,76],g:["Sehr viel Protein, kaum Kalorien","Viel Protein, macht lange satt","Viel Protein","Hält lange satt"],x:["","","Milchprodukt – kann bei manchen Unreinheiten fördern","Kaum Carbs für schnelle Energie"]},
  {id:"kefir",k:["kefir","ayran","dickmilch","sauermilch","buttermilch","butter milch","butter milk","=lassi","=laban"],w:1,d:1,
   b:[74,72,64,70],g:["Protein & fermentiert","Fermentiert & leicht","Fermentiert, mit lebenden Kulturen","Fermentiert, leicht verdaulich"],x:["Weniger Protein als Skyr","","Trotzdem ein Milchprodukt",""]},
  {id:"dairy",n:["kokosmilch","kokosnussmilch","coconut milk","lait de coco","kokosjoghurt","kokos joghurt","hafermilch","mandelmilch","reismilch","sojamilch","sojajoghurt","milchschokolade","milchreis","schokomilch"],k:["frischcreme","fromage blanc","fromage frais","=lait","leche entera","=leche","yaourt","yoghourt","=yogur","actimel","almighurt","=melk","creme entiere","creme legere","creme fleurette","smietana","philadelphia","=kiri","exquisa","=panna","nata montada","petit suisse","milch","joghurt","jogurt","yogurt","yoghurt","greek style yog","greek style natur","greek style plain","sahne","schmand","creme fraiche","frischkase","mascarpone","ricotta","=rahm","kaffeesahne","kondensmilch","schlagsahne","saure sahne","=milk"],w:1,d:1,
   b:[66,60,50,62],g:["Calcium & etwas Protein","Calcium & etwas Protein","Liefert Protein & Calcium","Protein & Carbs"],x:["","%Fettreich – auf Fettstufe achten","Milch kann bei manchen Unreinheiten fördern",""]},
  {id:"cheese",k:["fromage","formaggio","queso","parmigiano","emmental","vache qui rit","leerdamer","quesitos","saint agur","=comte","roquefort","reblochon","gruyere","pecorino","kase","cheese","gouda","emmentaler","parmesan","grana padano","pecorino","mozzarella","burrata","=feta","camembert","=brie","cheddar","halloumi","manchego","gorgonzola","raclette","tilsiter","edamer","butterkase","harzer","appenzeller","gruyere","comte","provolone","=schafskase","ziegenkase","hirtenkase","bergkase","edelpilz","leerdammer","maasdamer","babybel","limburger","romadur","=quarkkase"],w:1,d:1,
   b:[64,46,46,58],g:["Viel Protein & Calcium","+Viel Protein","Liefert Protein & Calcium","Fett + Protein sättigen lange"],x:["Viel Fett pro Gramm Protein","~Kalorien- & fettreich","Viel gesättigtes Fett & Salz",""]},
  {id:"egg",k:["œuf","œufs","oeuf","oeufs","=uova","huevo","huevos","=ei","=eier","eier","ruhrei","spiegelei","=eigelb","eiklar","eiweiss","freilandei","wachteleier","=egg","eggs","pochiert"],n:["eiweisspulver","eiweissbrot","eiweiss brot","eiweiss-brot","eiernudel","eierlikor","eierkuchen"],w:1,
   b:[92,90,90,90],g:["Komplettes Protein, natürlich","Sättigt stark bei wenig Kalorien","Biotin trägt zur Erhaltung normaler Haut und Haare bei","Protein + Fett: lange satt, kein Tief"],x:["","","",""]},
  {id:"avocado",k:["avocado","guacamole"],w:1,
   b:[60,64,95,84],g:["Gute Fette & Kalium","Ballaststoffe & Fett machen satt","Vitamin E & ungesättigte Fette","Gesunde Fette für lange Energie"],x:["Wenig Protein","Kalorienreich – eine halbe reicht","",""]},
  {id:"nuts",k:["noix","noisette","amande","almond","walnut","hazelnut","nocciol","mandorl","pistach","cashew","=nuts","nut mix","nussmix","kerne-mix","seeds mix","=nueces","almendra","walnuss","haselnuss","=nusse","nusskern","nussmischung","studentenfutter","trail mix","=seeds","pumpkin seed","sunflower seed","flaxseed","linseed","graines de","pepitas","semi di zucca","mandel","cashew","pistazie","macadamia","pekan","paranuss","kurbiskern","sonnenblumenkern","=chia","chiasamen","leinsamen","=sesam","hanfsamen","pinienkern","mandelmus","cashewmus","nussmus","=tahini","tahin","=nuts","edelnuss","=nuss"],n:["muskatnuss","kokosnuss","nougat","maronen","marone","esskastanie"],w:1,
   b:[66,58,88,80],g:["Gute Fette & etwas Protein","Sättigen – kleine Handvoll","Vitamin E & Zink","Fett und Protein liefern gleichmäßige Energie"],x:["Viele Kalorien für das Protein","~Sehr kalorienreich – Handvoll reicht","",""]},
  {id:"legume",k:["lentille","lentil","pois chiche","haricot","frijol","alubia","garbanzo","baked bean","=fagioli","ceci","lenticchie","linse","kichererbse","kidneybohne","kidney bean","=beans","=bohnen","schwarze bohnen","weisse bohnen","borlotti","cannellini","wachtelbohne","mungbohne","hummus","humus","lupine","=erbsenprotein","bohneneintopf","=dal"],n:["grune bohnen","brechbohnen","bohnen grun","prinzessbohnen","bohnenkraut","kaffeebohne"],w:1,
   b:[66,70,72,82],g:["Pflanzliches Protein & Carbs","Ballaststoffe & Protein sättigen","Ballaststoffe & Zink","Langsame Carbs für lange Energie"],x:["Protein nicht ganz vollständig – mit Getreide kombinieren","Viele Kohlenhydrate – Portion beachten","Kann blähen, wenn ungewohnt","Kann blähen – gut kochen"]},
  {id:"fermentedveg",k:["chucrut","choucroute","sauerkraut","kimchi","=kombucha","milchsauer","fermentiert"],w:1,
   b:[60,92,94,70],g:["Vitamine & Mineralstoffe","Kaum Kalorien, viel Geschmack","Fermentiert, oft mit lebenden Kulturen","Vitamin C & Ballaststoffe"],x:["Kaum Protein","","","Wenig Kalorien – keine Energiequelle"]},
  {id:"sweetpotato",k:["susskartoffel","batate","=yams","sweet potato"],w:1,
   b:[74,78,95,90],g:["Gute Carbs fürs Training","Sättigt bei moderaten Kalorien","Viel Beta-Carotin (Vorstufe von Vitamin A)","Langsame, gut verträgliche Carbs"],x:["Kaum Protein","","",""]},
  {id:"potato",k:["kartoffel","pommes de terre","pomme de terre","erdapfel","drillinge","pellkartoffel","salzkartoffel","bratkartoffel","maniok","cassava","pastinake","topinambur","=knolle","kartoffelpuree","kartoffelbrei","maronen","marone","esskastanie"],w:1,
   b:[62,78,76,78],g:["Gute Carbs fürs Training","Sättigt stark bei wenig Kalorien","Vitamin C & Kalium, glutenfrei","Stärke & Kalium als Energiequelle"],x:["Kaum Protein","","",""]},
  {id:"oats",k:["avoine","avena","=avoines","=oat","oatcake","oatmeal","porridge oats","flocons d'avoine","овесени","^hafer","porridge","haferbrei","haferflocken","=oats","overnight oats","haferkleie","=musli","bircher","fruchtmusli","fruchte musli","basis musli"],w:1,
   b:[80,78,80,92],g:["Gute Carbs + etwas Protein","Ballaststoffe halten lange satt","Zink & langsame Kohlenhydrate","Langsame Carbs – Energie über Stunden"],x:["","~Trocken viele Kalorien – Portion wiegen","",""]},
  {id:"rice",k:["^reis","basmati","jasminreis","naturreis","vollkornreis","wildreis","parboiled","risottoreis","sushireis","=rice"],w:1,
   b:[68,64,62,76],g:["Gute Carbs fürs Training","Glutenfrei & gut verträglich","Glutenfrei & gut verträglich","Gut verträgliche Stärke für Energie"],x:["Wenig Protein","~Trocken viele Kalorien – Portion wiegen","",""]},
  {id:"pseudograin",k:["sarrasin","ble noir","buckwheat","quinoa","hirse","buchweizen","amaranth","teff","sorghum"],w:1,
   b:[78,74,82,90],g:["Mehr Protein als Reis","Ballaststoffe & Protein sättigen","Glutenfrei & mineralstoffreich","Langsame Carbs & Magnesium"],x:["","~Trocken viele Kalorien – Portion wiegen","",""]},
  {id:"wholewheat",f:(h,raw,c)=>rHit(h,rWords(h),c.k)&&/(brot|brotchen|toast|nudel|pasta|spaghetti|penne|fusilli|farfalle|rigate|tagliatelle|linguine|noodles|bread|pane|=pain|knacke|cracker|mehl|flour|farine|farina|semmel|weckle|flocken|wrap|tortilla|bagel|bagutte|vollkorn|pumpernickel)/.test(h)&&!/(keks|kuchen|riegel|waffel|cookie|muffin|croissant|hafer|reis|musli|granola|flakes|knusper)/.test(h),k:["vollkorn","whole wheat","wholewheat","wholemeal","whole grain","wholegrain","integrale","integrali","=complet","=complete","volkoren","roggen","pumpernickel","sauerteig","knackebrot","dinkelvollkorn","schwarzbrot","kornerbrot","eiweissbrot","proteinbrot","=urkorn","emmer","einkorn"],w:1,
   b:[64,62,70,80],g:["Ballaststoffreiche Carbs","Sättigende Ballaststoffe","Ballaststoffe & Zink","Vollkorn hält länger satt als Weißmehl"],x:["Mehr Kohlenhydrate als Protein","Kalorienreich – Portion beachten","Kohlenhydratreich – Portion beachten","Enthält Gluten (nur bei Unverträglichkeit ein Thema)"]},
  {id:"refined",n:["konjac","konjak","shirataki","sesampasta","sesampaste","tahin"],k:["=pain","pain de mie","gressins","grissini","=pan","bauletto","biscotte","krisprolls","tartines craquantes","fette croccanti","farine","harina","semoule","=pates","coquillette","spaghettoni","maccheroni","tortiglioni","capellini","pipe rigate","risoni","nouilles","=noodles","glass noodles","=soba","pasta","=bread","=toast","brot","brotchen","semmel","schrippe","weckle","wecken","toast","baguette","ciabatta","brezel","breze","laugen","=wrap","wraps","tortilla","fladenbrot","=pita","bagel","=bun","buns","nudel","pasta","spaghetti","penne","fusilli","makkaroni","tagliatelle","farfalle","rigatoni","linguine","lasagneplatten","feuillete","blatterteig","gnocchi","couscous","bulgur","=mehl","weizenmehl","dinkelmehl","spatzle","knodel","kloss","grieß","griess","paniermehl","=focaccia","naan","=toastbrot"],w:1,lq:1,
   b:[46,34,36,46],g:["Schnelle Carbs nach dem Training","","","Schnelle Carbs"],x:["Weißmehl: wenig Nährstoffe","Weißmehl macht schnell wieder hungrig","Weißmehl lässt Blutzucker springen","Schnelle Energie, schnelles Tief"]},
  {id:"driedfruit",k:["getrocknet","trockenobst","trockenfrucht","dattel","rosine","sultanine","bananenchips","apfelchips","=cranberries","=dates","medjool","softfeige","trockenpflaume","aprikose getrocknet","mango getrocknet","gojibeere","goji"],w:1,
   b:[46,28,56,62],g:["Schnelle Carbs fürs Training","","Kalium, Eisen & Polyphenole","Schnelle, natürliche Energie"],x:["Kaum Protein","Sehr viel Zucker auf kleinem Raum","Konzentrierter Zucker","Nur kleine Mengen – viel Zucker"]},
  {id:"berries",k:["beere","erdbeer","himbeer","heidelbeer","blaubeer","brombeer","johannisbeer","stachelbeer","=acai","granatapfel","cranberry","holunder"],n:["kaffeebohne","essig"],w:1,
   b:[60,86,96,76],g:["Enthält Polyphenole","Wenig Zucker für Obst","Viele Antioxidantien","Natürlicher Zucker + Ballaststoffe"],x:["Kaum Protein","","",""]},
  {id:"banana",k:["banane","banana"],w:1,
   b:[68,64,78,88],g:["Perfekte Carbs vor dem Training","Süß & sättigend","Vitamin B6 & Kalium","Schnelle, natürliche Energie + Kalium"],x:["Kaum Protein","Mehr Zucker als andere Früchte","Recht viel Fruchtzucker",""]},
  {id:"vitc",k:["orange","mandarine","clementine","kiwi","grapefruit","zitrone","limette","pomelo","guave","=sanddorn"],w:1,
   b:[56,80,94,74],g:["Liefert viel Vitamin C","Wenig Kalorien, viel Wasser","Vitamin C trägt zur normalen Kollagenbildung bei","Natürlicher Zucker + Vitamin C"],x:["Kaum Protein","","",""]},
  {id:"fruit",k:["watermelon","wassermelone","=pomme","pommes ","compote","=apple","pineapple","=pina","=piña","=fruit","fruits","=frutta","myrtille","framboise","fraise","abricot","peche","cerise","=poire","apfel","apfelmus","birne","traube","kirsche","pfirsich","nektarine","aprikose","pflaume","zwetschge","zwetsche","melone","mango","ananas","papaya","feige","=obst","obstsalat","physalis","litschi","maracuja","passionsfrucht","rhabarber","quitte","kaki","sharon","drachenfrucht","=fruchte"],n:["apfelessig","essig","mangold","nektarinen saft","pommes de terre","pomme de terre"],w:1,
   b:[56,72,84,76],g:["Schnelle Carbs rund ums Training","Süß, aber mit Ballaststoffen","Vitamine & Antioxidantien","Natürlicher Zucker + Ballaststoffe"],x:["Kaum Protein","Fruchtzucker – in Maßen","",""]},
  {id:"skinveg",k:["epinard","spinach","potiron","courge","pumpkin","carrot","=carotte","carottes","pomodor","=tomato","tomatoes","=sugo","=polpa","arrabbiata","marinara","napoletana","pimiento","poivron","patate douce","karotte","mohre","=rube","rote bete","rote beete","rote rube","spinat","grunkohl","mangold","paprika","tomate","tomatenmark","passata","tomatensauce","tomatensosse","kurbis","hokkaido","butternut","brokkoli","broccoli","rotkohl","rucola","feldsalat","=kresse","wildkrauter","brunnenkresse","pak choi","=kale"],n:["kurbiskern"],w:1,
   b:[56,95,97,74],g:["Vitamine & Mineralstoffe","Viel Volumen, kaum Kalorien","Vitamine & Antioxidantien","Vitamine & Ballaststoffe"],x:["Kaum Protein","","","Wenig Kalorien – allein keine Energie"]},
  {id:"veg",k:["konjac","konjak","shirataki","asparagus","asperge","cornichon","pepinillo","olives","azeitona","aceituna","petits pois","=pois","haricots verts","gingembre","ginger shot","=ginger","brocoli","courgette","champignon","=funghi","legumes","verdure","gurke","zucchini","aubergine","blumenkohl","rosenkohl","kohlrabi","weisskohl","wirsing","spitzkohl","chinakohl","=kohl","=chou","=choux","sellerie","spargel","pilz","champignon","shiitake","austernpilz","zwiebel","schalotte","knoblauch","lauch","porree","fenchel","=salat","salatherz","eisberg","kopfsalat","romana","chicoree","radicchio","endivie","artischocke","okra","=gemuse","gemuse","grune bohnen","brechbohnen","prinzessbohnen","zuckerschoten","=erbsen","erbse","=mais","zuckermais","radieschen","rettich","rucola","ingwer","oliven","kapern","gewurzgurke","sprossen","keimlinge","bambus","pak choi","staudensellerie","fruhlingszwiebel"],n:["ingwertee","ingwer tee"],w:1,
   b:[52,94,90,70],g:["Vitamine & Mineralstoffe","Viel Volumen, kaum Kalorien","Vitamine & Antioxidantien","Vitamine & Ballaststoffe"],x:["Kaum Protein","","","Wenig Kalorien – allein keine Energie"]},
  {id:"honey",k:["=miel","=miele","erable","=maple","honig","honey","ahornsirup","maple"],w:1,
   b:[40,24,40,52],g:["Schnelle Carbs nach dem Training","Natürlich süßen – kleine Menge reicht","Natürlich süß, mit Antioxidantien","Natürlicher Zucker, besser als Haushaltszucker"],x:["Kaum Protein","Viele Kalorien – nur ein Teelöffel","In Maßen: ein Teelöffel statt drei","In Maßen, sonst Zucker-Tief"]},
  {id:"coffeemilk",k:["cappuccino","=latte","latte macchiato","milchkaffee","eiskaffee","frappuccino","frappe","flat white","chai latte","mocca","mokka","caffe latte","cafe au lait","=macchiato","kaffeegetrank","coffee drink"],d:1,
   b:[48,46,34,48],g:["","","","Macht wach"],x:["Milch & oft Zucker","Kalorien aus Milch & Sirup","Milch im Kaffee – bei Hautfokus lieber schwarz","Macht wach, ersetzt aber keinen Schlaf"]},
  {id:"coffee",n:["sandwich","kaffeeweisser","creamer","pocket coffee"],k:["=cafe","=caffe","nescafe","arabica","cafe moulu","caffe in grani","kaffee","espresso","cold brew","=americano","filterkaffee","=coffee","=lungo","=ristretto"],w:1,
   b:[66,78,58,66],g:["Koffein kann die Leistung steigern","Schwarz fast ohne Kalorien","","Macht wach – am besten vor 14 Uhr"],x:["","","Zu viel oder zu spät stört den Schlaf","Macht wach, ersetzt aber keinen Schlaf"]},
  {id:"tea",n:["feuillet"],k:["=tee","tee","teebeutel","gruner tee","grunter tee","grüntee","gruntee","krautertee","fruchtetee","pfefferminz","kamille","matcha","rooibos","schwarztee","=chai","=tea","ingwertee","mate tee","fencheltee","hagebutte"],w:1,
   b:[76,86,88,76],g:["Kalorienfreies Getränk","Ohne Kalorien","Antioxidantien, ohne Zucker","Sanfter Muntermacher"],x:["","","",""]},
  {id:"spice",k:["moutarde","mustard","senape","mostaza","levure","=hefe","backpulver","yeast","vinaigre","aceto","=basilic","herbes","fines herbes","pfeffer","gewurz","=zimt","kurkuma","curcuma","oregano","basilikum","petersilie","schnittlauch","dill","thymian","rosmarin","krauter","senf","essig","apfelessig","balsamico","vanille","muskat","kreuzkummel","kummel","koriander","chiliflocken","cayenne","=paprikapulver","knoblauchpulver","zitronensaft","limettensaft","hefeflocken","=aneth","ciboulette","=persil","=thym","=romarin","=origan","=cumin","=curcuma","=cannelle"],w:1,
   b:[50,80,76,62],g:["Würzt fast ohne Kalorien","Würzt fast ohne Kalorien","Würzt fast ohne Kalorien","Würzt fast ohne Kalorien"],x:["","","",""]},
  {id:"water",n:["kokoswasser","wassermelone","watermelon","tonic","mit geschmack","geschmack","flavour","flavor","touch","aroma"],k:["=eau","=acqua","=agua","perrier","evian","volvic","vittel","cristaline","san pellegrino","wasser","mineral","sprudel","heilwasser","quellwasser","=water","tafelwasser"],w:1,
   b:[90,96,96,90],g:["Trägt zu normalen körperlichen Funktionen bei (2 l am Tag)","Null Kalorien, füllt den Magen","Deckt den Flüssigkeitsbedarf","Schon wenig Durst macht müde"],x:["","","",""]}
];
// Nachtrag Dez 2026: Wörter, die in der Produktliste häufig vorkommen, aber nicht oder falsch erkannt wurden
// (Nudelformen, fremdsprachige Namen, zusammengesetzte Wörter, häufige Schreibfehler auf Packungen).
const R_MORE={
  alcohol:["apfelwein","apfelmost","federweisser","burgunder","riesling","edelpils","chardonnay","sauvignon","merlot","cabernet","primitivo","montepulciano","lambrusco","cremant","grappa","hard seltzer","lillet","campari","eierlikor"],
  softdrink:["schwip schwap","nestea","gatorade","powerade","durstloscher","isostar","almdudler","sodastream","sinalco","vitaminwater","vitamin water","bubble tea","=kola","zerup","waterdrop","sanbitter","oransoda"],
  juice:["smoothi","smothie"],
  sugar:["confettura","konfitura","marmellata","mermelada","melasse"],
  sweets:["magdalena","windbeutel","ben & jerry","nussschnecke","eclair","panettone","amaretti","cantucci","spekulatius","zimtstern","printen","dominostein","makrone","=macaron","=macarons","baiser","meringue","palatschinken","florentiner"],
  chips:["taralli","tarallini","salzsticks","nicnac"],
  fastfood:["pinsa","=frites","=fries","kartoffelecken","fischsticks","fish sticks"],
  readymeal:["lasagna","heringssalat","lachssalat","matjessalat","fischsalat","krabbensalat","garnelensalat","gyrossalat","farmersalat","waldorfsalat","kasesalat","schichtsalat","pastasalat","partysalat","eisalat","surimi"],
  mixedmeal:["goreng","tikka masala","pad thai","gratin","paella","quiche","couscoussalat","bulgursalat","reissalat","konigsberger klopse"],
  sauce:["mayonaise","majonaise","zaziki","tzaziki","=saus","sambal","gochujang","currypaste","curry paste","wurzpaste"],
  margarine:["magarine","margarina","kaffeweisser"],
  coconut:["leche de coco"],
  processedmeat:["salame","salsiccia","mortadelle","mortadela","wienerle","bratwurstl","bauchspeck","alpenspeck","=jambon","lardons","guanciale","pancetta","szynka","fruhstucksfleisch","mettende","salchich","krainer"],
  fattyfish:["makrel","forelfilet","matjesfilet","mathesfilet","=sprats","pilchard","sockeye"],
  leanfish:["fruits de mer","pengasius","tilipia","tonijn","prawn","octopus","frutti di mare","haddock","=squid"],
  poultry:["turkey","hanchen","brathendl"],
  redmeat:["=pork","wagyu","sparerib","spare rib"],
  soy:["misopaste"],
  protdairy:["topfen","kornige frischkase","kornig frischkase"],
  dairy:["schlagobers","halbrahm","vollrahm","saurrahm","yogourt","mleko","smetana","ghurt","almette","bresso","=buko"],
  cheese:["emmenthal","trentingrana","masdamer","provola","valbrie","fromaggio","mozarella","mozzarela","=gauda","tilsitter","camenbert","havarti","scamorza","burratina","fontina","taleggio","geramont","=bufala","biofeta"],
  nuts:["pistaci","pistatien","flax seed","seed mix","macademia","mandelkern"],
  legume:["chickpea","kidneybonen","saubohne","mungobohne","houmous","riesenbohne","dicke bohnen","ackerbohne","lentejas","pintobohne","bohnenkerne","split peas","black bean"],
  potato:["=potato","=potatoes","=potatos"],
  rice:["langkornreis","rundkornreis","duftreis","mittelkornreis","klebreis","langkorn","rundkorn","=riso","=arroz","arborio","carnaroli"],
  refined:["orecchiette","bucatini","kritharaki","hornli","hornchennudel","spirelli","spiralnudel","pappardelle","fettuccine","fettucine","fusili","fusilloni","capelli d'angelo","cheveux d'ange","=udon","=farina","=semola","=flour","conchiglie","cavatappi","casarecce","vermicelli","paccheri","mafaldine","speisestarke","maisstarke","polenta","piadina","haushaltmehl","haushaltsmehl","cous cous"],
  driedfruit:["=dattes","mischobst","backobst"],
  berries:["blueberr","strawberr","raspberr","blackberr"],
  fruit:["peaches","=apples","=pears","=grapes","cherries","lychee","litchi"],
  vitc:["mandarin segment"],
  skinveg:["ajvar","beetroot","barbabietol","=carote"],
  veg:["maiskolbchen","sonnenmais","goldmais","wachsbohne","blattsalat","rohkost","jalapeno","peperoni","pfefferoni","cucumber","mushroom","=peas","cauliflower","eggplant","artischoke","artichoke","schwarzwurzel","palmherz"],
  tea:["infusion","tisane","teemischung"],
  broth:["entenfond","krustentierfond","hummerfond","lammfond","hunerbruhe"]
};
// … und Wörter, bei denen eine Art NICHT gemeint ist
const R_MORE_N={
  sugar:["surgel","congel","null zucker","0 zucker"], leanfish:["aufstrich","creme de","brotaufstrich"], fattyfish:["salat"], darkchoc:[],
  processedmeat:["palatschinken","sandring","patisserie","ganduja","gianduja"], mixedmeal:["gratin-","gratin kase","gratin- und","pizzakase"], egg:["eier salat","ei salat"], dairy:["sojaghurt","soja ghurt","leche de coco","kokos-milch","kokos milch","coconut, milk"],
  cereal:["pistazienmus","almond butter"], spice:[], alcohol:["burgunderbraten","burgunderschinken","sauerkraut","weinkraut","rotkohl"], rice:["arroz con leche"], nuts:["milka"], potato:["sweet potato"], fruit:["mini-pflaumen tomaten"]
};
// Mikronährstoffe je Lebensmittel. Die Datenbank kennt keine Vitamine, deshalb steckt dieses Wissen hier.
// m/l/s/e = Plus/Minus für Muskeln/Abnehmen/Haut/Energie, tm/tl/ts/te = Gut-Text, bs/be = Schlecht-Text
const R_MICRO=[
  {k:["orangensaft","o-saft","blutorangensaft","grapefruitsaft","mandarinensaft","acerolasaft","sanddornsaft","acerola","orange juice","jus d'orange","zumo de naranja"],s:9,e:3,l:1,ts:"Viel Vitamin C & Folat",te:"Vitamin C & Kalium"},
  {k:["granatapfelsaft","aroniasaft","heidelbeersaft","blaubeersaft","johannisbeersaft","kirschsaft","holundersaft","cranberrysaft"],s:9,e:2,ts:"Enthält Polyphenole"},
  {k:["multivitaminsaft","multisaft","acerolakirsch"],s:5,ts:"Viele Vitamine auf einmal"},
  {k:["apfelsaft","traubensaft","birnensaft","ananassaft"],s:0,e:1,ts:"Etwas Vitamin C & Polyphenole"},
  {k:["karotte","mohre","karottensaft","mohrensaft"],s:7,ts:"Viel Beta-Carotin (Vorstufe von Vitamin A)"},
  {k:["susskartoffel","batate"],s:6,e:2,ts:"Beta-Carotin (Vorstufe von Vitamin A)",te:"Kalium & langsame Stärke"},
  {k:["kurbis","hokkaido","butternut"],s:6,ts:"Beta-Carotin (Vorstufe von Vitamin A)"},
  {k:["spinat","mangold"],s:6,e:4,ts:"Viel Vitamin A (als Beta-Carotin), C & E",te:"Eisen & Magnesium"},
  {k:["grunkohl","=kale","palmkohl"],s:8,e:4,ts:"Viel Vitamin A, C & K",te:"Eisen & Magnesium"},
  {k:["paprika"],s:6,ts:"Sehr viel Vitamin C – trägt zur normalen Kollagenbildung bei"},
  {k:["tomate","passata","tomatenmark"],s:4,ts:"Enthält Lycopin, ein Antioxidans"},
  {k:["brokkoli","broccoli","rosenkohl"],s:5,m:1,ts:"Vitamin C & Sulforaphan"},
  {k:["rote bete","rote beete","rote rube"],s:3,e:4,m:2,ts:"Enthält Antioxidantien",te:"Enthält Nitrat",tm:"Enthält Nitrat"},
  {k:["rucola","feldsalat","brunnenkresse","=kresse","postelein"],s:3,e:1,ts:"Vitamin K & Folat"},
  {k:["gurke","eisberg","kopfsalat","staudensellerie"],s:-5,e:-2,bs:"Viel Wasser, wenig Vitamine"},
  {k:["lachs","=salmon","saumon","makrele","hering","matjes","sardine","sardelle","anchovis","forelle","saibling","sprotte"],s:4,e:3,ts:"Omega-3 & Vitamin D",te:"Omega-3 & B12"},
  {k:["auster"],s:10,e:4,ts:"Zink trägt zur Erhaltung normaler Haut bei",te:"Zink & B12"},
  {k:["leber"],s:6,e:7,m:2,ts:"Sehr viel Vitamin A",te:"Sehr viel Eisen & B12"},
  {k:["eigelb"],s:4,ts:"Biotin & Vitamin A"},
  {k:["rind","steak","lamm","hirsch","wildschwein","bison","rehrucken","ochse"],s:3,e:4,m:3,ts:"Zink trägt zur Erhaltung normaler Haut bei",te:"Vitamin B12 trägt zu einem normalen Energiestoffwechsel bei",tm:"Kreatin, Eisen & Zink"},
  {k:["kabeljau","seelachs","pangasius","tilapia","schellfisch"],s:-3,bs:"Kaum Omega-3"},
  {k:["paranuss"],s:7,ts:"Selen trägt zur Erhaltung normaler Haare und Nägel bei"},
  {k:["walnuss"],s:5,e:2,ts:"Omega-3 aus Pflanzen"},
  {k:["mandel","haselnuss","sonnenblumenkern"],s:4,e:2,ts:"Vitamin E trägt dazu bei, die Zellen vor oxidativem Stress zu schützen",te:"Magnesium trägt zur Verringerung von Müdigkeit bei"},
  {k:["kurbiskern"],s:6,e:3,ts:"Zink trägt zur Erhaltung normaler Haut bei",te:"Magnesium & Eisen"},
  {k:["chia","leinsamen","hanfsamen"],s:5,e:2,ts:"Omega-3 aus Pflanzen"},
  {k:["cashew","pistazie","macadamia","pekan"],s:1,e:2,te:"Magnesium trägt zu einem normalen Energiestoffwechsel bei"},
  {k:["kokos","coconut"],s:3,e:2,ts:"Natürliches Fett aus der Kokosnuss",te:"MCT-Fette für schnelle Energie"},
  {k:["heidelbeer","blaubeer","acai","aronia","holunder","schwarze johannisbeer"],s:6,e:1,ts:"Enthält Anthocyane"},
  {k:["granatapfel"],s:4,ts:"Enthält Polyphenole"},
  {k:["himbeer","brombeer","erdbeer","johannisbeer"],s:3,ts:"Vitamin C & Antioxidantien"},
  {k:["kiwi","guave","sanddorn","acerola"],s:5,ts:"Sehr viel Vitamin C"},
  {k:["orange","mandarine","clementine","grapefruit","zitrone"],s:2,ts:"Vitamin C"},
  {k:["mango","papaya","aprikose","nektarine","pfirsich"],s:3,ts:"Beta-Carotin & Vitamin C"},
  {k:["banane"],e:3,m:2,te:"Kalium & schnelle Carbs",tm:"Kalium & Carbs fürs Training"},
  {k:["apfel","birne","traube","melone","ananas"],s:-1},
  {k:["datteln","dattel"],e:3,te:"Schnelle Energie & Kalium"},
  {k:["haferflocken","^hafer","haferkleie"],s:3,e:4,m:2,ts:"Zink und Biotin tragen zur Erhaltung normaler Haut bei",te:"Magnesium & B-Vitamine",tm:"Protein, Eisen & Zink"},
  {k:["quinoa","buchweizen","amaranth","hirse"],s:3,e:4,m:2,ts:"Zink & Magnesium",te:"Eisen & Magnesium",tm:"Mehr Protein als Reis"},
  {k:["naturreis","vollkornreis","wildreis"],s:2,e:2,ts:"Mehr Mineralstoffe als weißer Reis",te:"Mehr Ballaststoffe als weißer Reis"},
  {k:["linse","kichererbse","bohne"],s:1,e:4,te:"Eisen & Magnesium"},
  {k:["olivenol","olive oil","huile d'olive","olio"],s:5,ts:"Polyphenole & Vitamin E"},
  {k:["gruner tee","gruntee","matcha","grunter tee"],s:4,e:1,ts:"Enthält Catechine (EGCG)",te:"Enthält etwas Koffein"},
  {k:["kurkuma","ingwer"],s:2,ts:"Reich an Pflanzenstoffen"},
  {k:["knochenbruhe","bone broth","rinderfond","kalbsfond"],s:4,m:1,ts:"Enthält Kollagen"},
  {k:["sauerkraut","kimchi","kefir","kombucha"],s:3,e:1,ts:"Fermentiert, oft mit lebenden Kulturen"},
  {k:["ziegen","schafs","=feta","hirtenkase","buffel"],s:8,ts:"Schaf/Ziege oft besser verträglich"},
  {k:["kakao","cacao","zartbitter","edelbitter"],s:3,e:2,ts:"Enthält Flavanole",te:"Magnesium"},
  {k:["=ei","=eier","ruhrei","spiegelei","freilandei"],s:2,e:1,ts:"Biotin, Vitamin A & Protein"},
  {k:["huhn","hahnchen","pute","truthahn","geflugel"],s:-1,e:-1},
  {k:["kokoswasser"],l:6,e:4,tl:"Kaum Kalorien, viele Elektrolyte",te:"Elektrolyte & leichte Carbs"},
  {k:["kaffee","espresso"],m:2,e:2,tm:"Koffein kann die Leistung steigern"},
  {k:["krautertee","fruchtetee","pfefferminz","kamille","rooibos","fencheltee","hagebutte"],e:-6,te:"Koffeinfrei – gut für den Abend"},
  {k:["sauerteig"],m:2,l:2,s:3,e:2,ts:"Sauerteig: besser verträglich",te:"Sauerteig: lange geführter Teig"}
];
R_MICRO.forEach(x=>{ x.k=x.k.map(k=>{ const p=/^[=^]/.test(k)?k[0]:""; return p+NORM(p?k.slice(1):k); }); });
// Diese Arten sind naturbelassen, aber sie haben ihren Zucker von Natur aus (Obst & Co.)
const R_FRUITY=["juice","fruit","berries","banana","vitc","driedfruit","vegjuice","honey"];
// Gesunde, natürliche Fettquellen
const R_GOODFAT=["nuts","coconut","avocado","goodfat","butter","fattyfish","egg","darkchoc","organ","redmeat"];
// Stichwörter einmal normalisieren (wie die Produktnamen)
R_CATS.forEach(c=>{ c.k=(c.k||[]).concat(R_MORE[c.id]||[]); c.n=(c.n||[]).concat(R_MORE_N[c.id]||[]); });
R_CATS.forEach(c=>{ const nk=k=>{ const p=/^[=^]/.test(k)?k[0]:"", b=p?k.slice(1):k; return p+NORM(b); }; c.k=(c.k||[]).map(nk); c.n=(c.n||[]).map(nk); });

// Treffer-Stärke eines Stichworts: 2 = Hauptwort (ganzes Wort oder Wortende, z. B. Rinder„schinken“), 1 = nur Bestimmungswort (z. B. „Rinder“schinken)
function kwHit(h,words,k){
  if(k[0]==="=") return words.includes(k.slice(1))?2:0;
  if(k[0]==="^"){ const s=k.slice(1); return words.some(w=>w.startsWith(s))?2:0; }
  if(k.includes(" ")||k.includes("'")||k.includes("-")) return h.includes(k)?2:0;
  let best=0;
  for(const w of words){
    const i=w.lastIndexOf(k); if(i<0) continue;
    const rest=w.slice(i+k.length);
    if(rest===""||/^(e|n|en|er|es|s|ern|chen|ens|n?s)$/.test(rest)) return 2;
    best=1;
  }
  return best;
}
function rHit(h,words,list){ return list.some(k=>kwHit(h,words,k)>0); }
// In welchen Wörtern trifft eine Liste? (für die Träger-Regel)
function rHitWords(words,list,min){ const out=new Set(); words.forEach((w,i)=>{ if(list.some(k=>!k.includes(" ")&&kwHit(" "+w+" ",[w],k)>=min)) out.add(i); }); return out; }
function rWords(h){ return h.trim().split(/[^a-z0-9%&']+/).filter(Boolean); }
const R_FC=new Map();   // merken: Die Zucker-Gegenprobe fragt für dasselbe Produkt bis zu neunmal nach
function foodCat(item,skip){
  const k=String(item.name||"")+(skip&&skip.size?"\u0001"+[...skip].join():""); if(R_FC.has(k)) return R_FC.get(k);
  const r=foodCat2(item,skip); if(R_FC.size>5000) R_FC.clear(); R_FC.set(k,r); return r;
}
function foodCat2(item,skip){
  // "Thunfisch in Sonnenblumenöl", "Hähnchen mit Reis": zuerst nur den Teil vor "in/mit" prüfen
  const raw0=String(item.name||""), m=(" "+NORM(raw0)+" ").match(/^(.+?) (in|im|mit|auf|an) /);
  if(m&&m[1].trim().length>2){ const c=foodCat1(raw0.slice(0,Math.max(3,m[1].trim().length+1)),m[1]+" ",skip); if(c) return c; }
  return foodCat1(raw0,null,skip);
}
// skip = Arten, die schon als unpassend erkannt wurden (zweiter Versuch, z. B. "Butter-Spekulatius" ist keine Butter)
function foodCat1(raw,hh,skip){
  const h=(hh||(" "+NORM(raw)+" ")).replace(/\b(kartoffel|eier|fleisch|nudel|kraut|wurst|gurken|thunfisch|lachs|herings|geflugel|krabben|garnelen|farmer|party|pasta|couscous|bulgur|reis)[- ]salat/g,"$1salat").replace(/\bcurry[- ]wurst/g,"currywurst"), words=rWords(h);
  // Gleich starke Treffer: das "Trägerprodukt" gewinnt gegen die Geschmacksrichtung (Erdbeer-Joghurt = Joghurt, Blumenbrot Kokos = Brot)
  let best=null, bs=0, carrier=null, cs=0;
  for(const c of R_CATS){
    if(skip&&skip.has(c.id)) continue;
    if(c.n.length&&rHit(h,words,c.n)) continue;
    let s=0;
    if(c.f){ if(c.f(h,raw,c)) s=3; }
    else for(const k of c.k){ const v=kwHit(h,words,k); if(v>s) s=v; if(s===2) break; }
    if(!s) continue;
    if(!R_FLAVOR.has(c.id)&&s>cs){ cs=s; carrier=c; }
    if(s>bs||(s===bs&&R_FLAVOR.has(best.id)&&!R_FLAVOR.has(c.id))){ bs=s; best=c; if(s===3) break; }
  }
  // Essig ist Essig, auch mit Himbeere oder Rotwein im Namen (aber Essiggurken bleiben Gurken, Linsen-Balsamico-Aufstrich bleibt Aufstrich)
  if((!best||R_FLAVOR.has(best.id))&&!(skip&&skip.has("spice"))&&words.some(w=>/^(essig|vinaigre|aceto|vinegar|balsamico)$/.test(w)||/.essig$/.test(w))&&!/(dressing|sauce|vinaigrette|marinade)/.test(h)) return R_BYID.spice;
  // Geschmack (Obst, Nuss, Gewürz) gewinnt nicht gegen ein erkanntes Trägerprodukt, auch wenn das nur im Wort steckt
  // (z. B. "Buttermilchdrink Himbeere" = Buttermilch, "Garten-Limonade Orange" = Limo)
  if(best&&R_FLAVOR.has(best.id)&&carrier&&!best.f&&!carrier.f){
    // "Tortenpfirsiche": Pfirsich ist das Hauptwort, "Torte" nur Vorsilbe im selben Wort → bleibt Obst
    const fw=rHitWords(words,best.k,2), cw=rHitWords(words,carrier.k,1);
    if(!cw.size||[...cw].some(i=>!fw.has(i))) return carrier;
    return best;
  }
  if(best&&R_FLAVOR.has(best.id)&&carrier) return carrier;
  return best;
}
const R_FLAVOR=new Set(["fruit","berries","vitc","banana","coconut","spice","veg","skinveg","honey","nuts","peanut","driedfruit","avocado"]);
// Marken, die (fast) nur eine Art herstellen. Greift nur, wenn der Name nichts Eindeutiges sagt.
const R_BRANDS={
  sweets:["haribo","katjes","trolli","nimm2","storck","milka","lindt","lindor","lindt&sprungli","ferrero","kinder","mars","snickers","twix","m&m's","merci","toffifee","ritter sport","oreo","mentos","wick","ricola","em-eukal","fisherman's friend","magnum","ben & jerry's","haagen-dazs","cremissimo","langnese","loacker","manner","bahlsen","leibniz","de beukelaer","griesson","favorina","feodora","zotter","sarotti","hachez","after eight","skittles","maoam","hitschler","fini","daim","toblerone","knoppers","nutella","marabou","alpia","choceur","moser roth","schogetten","yogurette","duplo","hanuta","balisto","milky way","kitkat","lion","bounty","raffaello","mon cheri","rocher","giotto","red band","wikana","coppenrath","brandt","corny"],
  softdrink:["coca-cola","coca cola","pepsi","fanta","sprite","mirinda","mezzo mix","schweppes","red bull","monster","booster","rockstar","lipton","fuze tea","capri-sun","capri sun","punica","vio","bionade","fritz-kola","fritz","afri","durstloscher","sinalco","club-mate","river","flying power","effect","bullit","oettinger","orangina","vitamin well","bluna","freeway","almdudler"],
  alcohol:["krombacher","bitburger","warsteiner","veltins","radeberger","jever","beck's","becks","paulaner","erdinger","franziskaner","augustiner","hacker-pschorr","spaten","lowenbrau","konig ludwig","monchshof","gosser","heineken","corona","perlenbacher","schofferhofer","clausthaler","grimbergen","leffe","hasseroder","kostritzer","ottakringer","stiegl","astra","tsingtao","desperados","bacardi","jagermeister","smirnoff","absolut","aperol","martini","baileys"],
  juice:["tropicana","innocent","true fruits","granini","hohes c","valensina","rauch","happy day","albi","beckers bester","amecke","dittmeyer","pfanner","voelkel","rabenhorst","eckes"],
  water:["hella","volvic","evian","gerolsteiner","vilsa","rhonsprudel","teinacher","ensinger","vittel","saskia","adelholzener","apollinaris","bad brambacher","rhenser","selters","san pellegrino","perrier","fiji"],
  chips:["funny-frisch","pringles","lay's","lays","chio","lorenz","kelly's","zweifel","takis","doritos","tuc","pom-bar","crunchips","chipsfrisch","gardschips","kettle"],
  cereal:["kellogg's","kelloggs","mymuesli","barnhouse"],
  sauce:["lee kum kee","kikkoman","heinz","hela","develey","kuhne"],
  ersatz:["beyond meat","beyond burger","planted","planted.","like meat","garden gourmet","the vegetarian butcher","vegetarian butcher","quorn","endori","greenforce","billie green","mein veggie","vemondo","violife","simply v","veganz","wheaty","rugenwalder vegetarisch","taifun","my vay","food for future","vantastic","green legend","valsoia","juicy marbles","revo","revo foods"],
  margarine:["latta","rama","becel","sanella","deli reform","belolive"],
  plantmilk:["alpro","oatly","oat-ly!","provamel","rude health","isola bio","natumi"]
};
const R_BRAND_OF=new Map(); Object.entries(R_BRANDS).forEach(([id,l])=>l.forEach(b=>R_BRAND_OF.set(NORM(b).trim(),id)));
const R_BRAND_EXACT=new Set(["river","fritz","heinz","becks"]);
function brandCat(item){
  const b=NORM(item.brand||"").trim(); if(!b) return null;
  let id=R_BRAND_OF.get(b)||R_BRAND_OF.get(b.split(/[,;(]/)[0].trim());
  // Markenanfang zählt auch („Lindt & Sprüngli“). Nicht bei Allerweltsnamen: „River Valley“ (Obstkonserven) ist nicht „River“ (Cola),
  // „Fritz Mühlenbäckerei“ nicht „fritz“ (Limo), „Becks Cocoa“ nicht „Beck's“ (Bier).
  if(!id){ for(const [k,v] of R_BRAND_OF) if(k.length>=5&&!R_BRAND_EXACT.has(k)&&(b.startsWith(k+" ")||b===k)) { id=v; break; } }
  return id||null;
}
const R_BYID={}; R_CATS.forEach(c=>R_BYID[c.id]=c);
// Rückfall „Gericht“, wenn die Kategorie nicht passt (z. B. Speck, trockener Reis): gleiche Rechnung, aber ohne Lob-Texte
// wie „Warme Mahlzeit aus echten Zutaten“ bzw. ohne „Soße & Panade“, die dann oft nicht stimmen
const R_DISHX=Object.assign({},R_BYID.mixedmeal,{g:["","","",""],b:R_BYID.mixedmeal.b.map(v=>v-15)});   // unklare Zuordnung → vorsichtiger Grundwert
const R_READYX=Object.assign({},R_BYID.readymeal,{x:["Fertigprodukt mit Zusätzen","Fertigprodukt mit Zusätzen","Viel Salz & Zusätze","Fertigprodukt, macht schnell müde"]});
// Ortsnamen auf „-burger“ (Limburger Käse, Regensburger Wurst) sind kein Burger
const R_PLACEBURGER=/(limburger|salzburger|regensburger|altenburger|coburger|freiburger|langenburger|luneburger|mecklenburger|neuburger|toggenburger|harzburger|oldenburger|strassburger|flensburger|bitburger|hachenburger)/g;
// Getränke (Packung in ml) mit Obst im Namen („Orange“ von Solevita, „Johannisbeere“) sind Saft, Nektar oder Limo – kein ganzes Obst.
// Entschieden wird nur über Name, Marke und Verarbeitungsgrad, nicht über Zucker oder Kalorien:
// sonst würde die Zucker-Gegenprobe (weniger Zucker → andere Art) echten Saft auf Limo-Niveau drücken.
const R_NOTDRINK=/(\beis\b|eis am stiel|mangois|\bice\b|lolly|lollies|\bbars?\b|sticks|scheiben|slices|tidbits|stucke|chunks|kompott|compote|\bmus\b|puree|suppe|soup|sauce|sosse|senf|molke|joghurt|jogurt|yog|milch|kefir|bifidus|yakult|benecol|shake|yfood|kaltschale|cocktail|martini|malibu|bier|weizen|wein|hopfen|alkohol|likor|wurze|zitronenfix|zitronello|essig|sirup|syrup|konzentrat|dicksaft|drink|protein|eiweiss|mahlzeit|hul|\bbang\b|salz|most\b|\bmet\b)/;
// Fruchtjoghurt & Milchdesserts ohne „Joghurt“ im Namen (Froop, Fruchtzwerge, „Der große Baur“): Name/Marke oder typische Nährwerte
const R_FRUITDAIRY=/(froop|fruchtzwerg|obstgarten|frucht.?junior|fruchtigurt|fruchtgurt|fruttagurt|alpighurt|almighurt|bifidus|activia|grosse baur|kleine baur|\bnur ?3\b|mini.?max|fru fru|jovel|milkshake|dessert|brasse|specialite (laitiere|cremeuse)|cremig|sahnig|fruchtbecher|fruchte ?traum|genussmoment|pur auf|unser klassischer|\b(ehrmann|danone|zott|zottis|landliebe|weihenstephan|onken|andechser|arla|envia|milbona|baur|sachsenmilch|schardinger|sontner|elinas|mitakos|excellence|frischli|hochwald|milsani|elite|knickis|milprima|nom)\b)/;
const R_NOTDAIRY=/(fisch|filet|steak|lachs|sardin|pommes|kartoffel|potato|pomme de terre|brei|musli|musli|porridge|salat|suppe|sauce|tasty|yfood|mahlzeit|food in a|getreide|frozen|tiefgefroren|dose|scheiben)/;
function rFruitDairy(item,h,n){
  const hb=h+" "+NORM(item.brand||"")+" ";
  if(R_NOTDAIRY.test(hb)||n.kc>250||n.pr<2.5) return null;
  const named=R_FRUITDAIRY.test(hb), typical=n.pr<=6&&n.fa>=1.5&&n.fa<=8&&n.su>=8&&n.su<=20&&n.kc>=60&&n.kc<=160;
  if(!named&&!typical) return null;
  if(/(soja|sojade|\bsoy|soyog|vegan|hafer|\boat|kokos|coconut|mandel|almond|alpro|pflanzlich)/.test(hb)) return R_BYID.ersatz;
  return n.pr>=7&&n.fa<3?R_BYID.protdairy:R_BYID.dairy;
}
function rFruitDairyNamed(item,h,n){ return R_FRUITDAIRY.test(h+" "+NORM(item.brand||"")+" ")?rFruitDairy(item,h,n):null; }
const R_SWEETENED=/(\bzero\b|\blight\b|ohne zucker|zuckerfrei|zero sugar|sugar ?free|0 ?% zucker|sirup|syrup|sirop|sodastream|drink ?mix|drink ?cube|getrankepulver|drops|\bbcaa\b|\beaa\b|konjac)/;
const R_AROMA=/(geschmack|aroma|flavou?r|touch|zitron|limett|lemon|orange|apfel|frucht|fruit|beere|berry|minze|gurke|ingwer|holunder|pfirsich|mango|kirsch|vitamin|tonic|cola|limo|tee\b|tea\b|zero|light|salz|kaffee|cafe|coffee)/;
const R_TEABRAND=/ (teekanne|messmer|lord nelson|king's crown|westcliff|westminster|twinings|captains tea|pukka|yogi tea|bad heilbrunner|goldmannchen|milford|sidroga|h&s) /;
function rFruitDrink(item,h){
  const nv=+item.nova||0, b=" "+NORM(item.brand||"")+" ", hb=h+b;
  if((+item.kcal||0)<=5&&(+item.sugar||0)<0.5&&!/(zitron|limett|lemon|\blime)/.test(h)) return R_BYID.softdrink;   // Fruchtgeschmack ohne Zucker und Kalorien
  if(/(zero|light|zuckerfrei|zucker frei|ohne zucker|sugar ?free|sans sucre|\bdeit\b|\bdiet\b)/.test(hb)) return R_BYID.softdrink;
  if(/(direkt|100 ?%|\bpur\b|naturtrub|gepresst|pressed|muttersaft|schorle|tropicana|innocent|tru ?fruits|volkel|rabenhorst|beckers bester|\balbi\b|amecke|happy day|hohes c|valensina|\brauch\b|biotta)/.test(hb)) return R_BYID.juice;
  if((nv===1||nv===2)&&(+item.sugar||0)<1.5&&/(zitron|limett|lemon|\blime)/.test(h)) return null;   // reiner Zitronensaft zum Würzen
  if(nv===1||nv===2) return R_BYID.juice;
  // Wasser-/Limo-Marke oder -Wort → Limo
  if(/(wasser(?!melone)|\bwater\b|aqua|sprudel|spritz|sprizz|zisch|limo|lemonade|limeade|\biso\b|isoton|sport|focus|active|emotion|bubble|\bfiz|bizzl|\bplus\b|\bstill\b|\btea\b|calm|kick|qulle|brunnen|voslaur)/.test(hb)||["water","softdrink"].includes(brandCat(item))) return R_BYID.softdrink;
  if(nv===3||/punsch/.test(h)) return R_BYID.nectar;   // Zucker zugesetzt, ohne Zusatzstoffe
  if(nv===4) return R_BYID.softdrink;
  return R_BYID.juice;   // Verarbeitungsgrad unbekannt, keine Limo-Hinweise
}
// Passt die erkannte Art zu den Nährwerten? Sonst ist es eher ein Gericht/Snack (z. B. "Rindfleisch-Ravioli" mit 4 g Protein)
const R_DRIED=/(getrocknet|trocken|dried|\bdry\b|\bsoft|secch|seche|deshidrat|chips|scheiben|ringe|wurfel)/;
// „Tomaten in Tomatensaft“, „Ananas im eigenen Saft“: Der Saft ist nur Aufguss, kein Getränk
const rNoJuice=h=>h.replace(/ (in|im) (\w+ )?\w*(saft|juice)\b.*$/," ");
const R_DRINKW=/(limo|getrank|drink|h2o|schorle|wasser(?!melone)|\bwater\b|spritz|soda|radler|eistee|ice tea|\btea\b|\btee\b|sirup|nektar|nectar|saft|juice|smoothie|\bshot\b|geschmack|\btouch\b)/;
function rPlausible(cat,n,heavy,h){
  h=h||"";
  if(/(^| )(ayran|lassi)( |$)/.test(h)&&n.pr>=1.5&&n.su<=8&&(!cat||cat.id!=="kefir")) return R_BYID.kefir;
  // Kakaogetränk (Milch + Zucker + Kakao) wie gesüßte Milch, nicht als unbekannt
  if(!cat&&/(kakao mit milch|trinkschokolade|heisse schokolade|kakaogetrank|^ ?kakao ?$)/.test(h)&&n.kc<120) return R_BYID.dairy;
  if(!cat) return cat;
  const id=cat.id, dish=heavy?R_READYX:R_DISHX;
  // Reines Öl (fast nur Fett): Olive, Lein, Kürbiskern & Co. sind gutes Fett, der Rest raffiniertes Samenöl – egal in welcher Sprache
  if(n.fa>=88&&n.pr<2&&n.cb<3&&["goodfat","seedoil","sauce","nuts","peanut","veg","skinveg","spice","legume","fruit"].includes(id))
    return /(oliv|\bolio\b|azeite|lein|lin ?se?ed|flax|lijnzaad|walnu|\bnoix|noisette|haselnu|hazelnut|mandel|almond|pistaz|macadamia|kurbiskern|pumpkin seed|hanf|hemp|avocado|avocat|schwarzkumm|cumin noir|klarowane|ghee|schmalz|talg|mct|\bc8\b|kakaobutter|lebertran|argan)/.test(h)&&!/bratol|frittier/.test(h)?R_BYID.goodfat:/kokos|coco/.test(h)?R_BYID.coconut:id==="goodfat"&&!/(sesam|erdnuss|peanut|raps|sonnenblum|mais)/.test(h)?cat:R_BYID.seedoil;
  // Fleisch ohne Panade und Soße („Hähnchen-Schnitzel natur“, „Gulasch vom Rind“): nur der Zuschnitt, kein Fertiggericht
  if(["readymeal","mixedmeal","processedmeat"].includes(id)&&n.pr>=17&&n.cb<=2.5&&n.fa<=15&&/(schnitzel|gulasch|geschnetzel|steak|filet|roulade)/.test(h)&&!/(panier|panade|wurst|schinken|gepokelt|geraucher|cordon|gefullt|sauce|sosse|suppe|burger|vegan|veggie|vegetar|soja|fisch|lachs|matjes|hering)/.test(h)){
    if(/(\bputen|\bpute\b|hahnchen|huhn|geflugel|chicken|turkey|poulet)/.test(h)) return R_BYID.poultry;
    if(/(rind|schwein|kalb|lamm|hirsch|\breh|wild)/.test(h)) return R_BYID.redmeat;
  }
  if(id==="redmeat"&&/(\bputen|\bpute\b|hahnchen|\bhuhn|huhner|geflugel|chicken|turkey|poulet)/.test(h)&&!/(rind|schwein|kalb|lamm|wild|hirsch)/.test(h)&&n.cb<=8) return R_BYID.poultry;
  if(["poultry","redmeat"].includes(id)&&n.fa>=8&&/(wiener|mortadel|wurst|wurstch|salami|longhetti|knabbernossi|leberkas|jerky|\bsnack\b|\bpate\b|sausage|chipolata|spread)/.test(h)) return R_BYID.processedmeat;
  // Obst und Beeren haben von Natur aus kaum Eiweiß und Fett: sonst nur Geschmacksrichtung (Joghurt, Pflanzen-Joghurt, Riegel)
  if(["fruit","berries","vitc","banana"].includes(id)&&n.kc<200&&(n.pr>3||n.fa>2.4)&&!R_DRIED.test(h)&&!/(acai|sanddorn|granatapfel|passionsfrucht|maracuja|guave)/.test(h)){
    if(/(veggie|vegan|coco|kokos|plant|pflanz|soja)/.test(h)&&n.pr<4) return R_BYID.ersatz;
    const m=rFruitDairy({brand:""},h,n); return m||(n.pr>=3&&n.pr<=12&&n.fa<=6&&n.su>=4&&n.kc>=40&&!/(mer\b|puree)/.test(h)?R_BYID.dairy:"RETRY"); }
  // Nüsse mit deutlich zugesetztem Zucker (Creme, Riegel, umhüllt, gebrannt) sind Süßware. Von Natur aus haben Nüsse höchstens ca. 8 g Zucker.
  if(["nuts","peanut"].includes(id)&&n.su>12&&!/(studentenfutter|trail ?mix|frucht|fruit|cranberr|rosin|beere|berry|dattel|\bmix)/.test(h)) return R_BYID.sweets;
  if(["nuts","peanut"].includes(id)&&n.su>10&&/(riegel|\bbars?\b|kuchen|eis\b|ice ?cream|schoko|choco|creme|cream|spread|keks|cookie)/.test(h)) return R_BYID.sweets;
  if(id==="sweets"&&n.fa>=40&&n.su<=8&&n.pr>=10&&n.cb<20&&/(nuss|nocciol|mandel|almond|hazelnut|noisette|pista|cashew)/.test(h)&&!/(erdnuss|peanut)/.test(h)) return R_BYID.nuts;   // reines Nussmus („Crema di nocciole“)
  if(id==="chips"&&n.fa>=50&&n.su<=12&&/(kokos|coco)/.test(h)) return R_BYID.coconut;
  if(id==="coconut"&&n.su>12&&n.kc>300) return R_BYID.sweets;
  if(id==="coconut"&&/(yogh?urt|jog?h?urt|gurt\b|skyr|der grosse baur|froop|dessert)/.test(h)&&n.kc<250) return n.pr>=2.5?R_BYID.dairy:R_BYID.ersatz;
  if(id==="coconut"&&/(drink|barista)/.test(h)&&!/wasser|water/.test(h)&&n.kc<60) return R_BYID.plantmilk;
  if(id==="dairy"&&/(coco|kokos)/.test(h)&&n.pr<=2.5&&n.fa>=8&&!/(joghurt|yog|gurt)/.test(h)) return R_BYID.coconut;
  if(["veg","skinveg"].includes(id)&&n.fa>=10&&/(frischkase|kasecreme|schafskase|hirtenkase|\bfeta)/.test(h)) return dish;   // gefüllte Peperoni & Co.
  if(id==="rice"&&n.fa>=15&&n.kc>=400) return R_BYID.chips;
  if(id==="mixedmeal"&&/(pad thai|tikka masala|goreng|curry)/.test(h)&&/(sauce|sosse|paste|wurzer|gewurz|\bmix|\bfix) *$/.test(h)) return R_BYID.sauce;
  // Süßes und Knabberzeug aus Reis, Vollkorn, Linsen, Datteln
  if(["rice","legume","wholewheat","refined"].includes(id)&&n.su>=18&&(n.fa>=8||n.su>=25)) return R_BYID.sweets;
  if(id==="legume"&&n.fa>=12&&n.cb>=35&&n.kc>=400&&(n.pr<14||/(chip|snip|flip|crack|ring|pfoten|snack|puff)/.test(h))) return R_BYID.chips;   // geröstete Kichererbsen bleiben Hülsenfrucht
  if(id==="legume"&&n.fa>=30&&n.pr<15) return "RETRY";
  if(id==="driedfruit"&&n.fa>=15&&!/(studenten|nuss|nut|\bmix)/.test(h)) return /speck|bacon/.test(h)?dish:/(tomat|paprika|pomodor)/.test(h)?/(creme|bruschetta|pesto)/.test(h)?R_BYID.sauce:R_BYID.veg:n.su>=15?R_BYID.sweets:cat;
  if(id==="driedfruit"&&n.pr<=0.5&&(n.kc>=360&&n.cb>=85||n.su<5&&n.cb>=50)) return R_BYID.sweets;   // Dattel-Creme, Bonbons
  if(id==="darkchoc"&&/(waffel|batonnet|rollchen|magnum|glace|geback|torte)/.test(h)) return R_BYID.sweets;
  if(id==="sweets"&&n.su<=3&&n.fa<=8&&n.cb>=50&&/(waffel|galette)/.test(h)) return R_BYID.ricecake;
  if(id==="sweets"&&n.su<4&&n.fa<8&&n.cb>=50&&/(mehl|zwieback|griess|couscous|brezel|brot\b|\bbuns?\b)/.test(h)) return R_BYID.refined;
  if(["cereal","chips"].includes(id)&&n.fa>=35&&n.pr>=15&&n.su<12&&/(mus\b|butter|nuss|nut|kern|pistaz|almond|mandel)/.test(h)) return /(erdnuss|peanut|cacahu)/.test(h)?R_BYID.peanut:R_BYID.nuts;
  // Pflanzendrinks aus Hafer oder Reis ohne das Wort „Milch“
  if(id==="rice"&&/(essig|vinegar|vinaigre)/.test(h)) return R_BYID.spice;
  if(["oats","rice"].includes(id)&&n.kc<80&&n.pr<2&&n.cb<16&&!/(essig|vinegar|vinaigre|wein|wine|sake|musli|brei|porridge|gekocht|cooked|suppe)/.test(h)&&(/(drink|barista|calcium|ungesusst|unsweetened|glutenfrei|ohne zucker|mandel)/.test(h)||n.liq)) return R_BYID.plantmilk;
  // Vegane Kekse, Eis, Nougatcreme: Süßware; vegane Brötchen: Brot
  if(id==="ersatz"&&n.su>=15&&n.kc>=230) return R_BYID.sweets;
  if(id==="ersatz"&&n.pr<12&&n.cb>=38&&/(\bbuns?\b|brot\b|brotchen)/.test(h)) return R_BYID.refined;
  if(["processedmeat","sauce","poultry","redmeat"].includes(id)&&/(vegan|veggie|vegetari|vegane)/.test(h)&&/(chorizo|bacon|wurst|frankfurter|krakaur|salami|schinken|aufschnitt|pommersche|teewurst|leberkas|griller)/.test(h)) return R_BYID.ersatz;
  if(id==="processedmeat"&&n.cb>=35) return n.su>=15?R_BYID.sweets:n.kc>=380&&n.fa>=12?R_BYID.chips:"RETRY";
  if(["dairy","sauce"].includes(id)&&n.pr>=10&&n.kc<=125&&n.su<=5&&n.fa<=6&&/(korn|grain|cottage|curd|speisequ?ark|magertopfen)/.test(h)) return R_BYID.protdairy;
  if(id==="coconut"&&/(kokoswasser|coconut water|eau de coco|agua de coco)/.test(h)&&n.kc<40) return n.su<=3?R_BYID.water:R_BYID.juice;
  if(id==="refined"&&/(bulgur|freekeh|grunkern)/.test(h)) return R_BYID.wholewheat;   // Bulgur/Grünkern sind Vollkorn
  if(id==="coffeemilk"&&n.su>25) return R_BYID.sweets;   // Eiskaffee-/Cappuccinopulver: vor allem Zucker
  if(["mixedmeal","readymeal"].includes(id)&&/(omelett|omelette|ruhrei|spiegelei)/.test(h)&&n.pr>=8) return R_BYID.egg;
  // Knoblauch: wird grammweise wie ein Gewürz gegessen – nicht pro 100 g wie Gemüse bewerten
  if(id==="veg"&&/(^| )knoblauch|garlic|\bail\b/.test(h)&&!/(oliv|gurke|champignon|pilz|spinat|cornichon|brokkoli|bohne|\bmit\b)/.test(h)) return R_BYID.spice;
  // Kartoffelknödel/-klöße sind Kartoffeln, kein Weißmehl
  if(id==="refined"&&/(kartoffelknodel|kartoffelklos|kartoffelkloss|serviettenknodel aus kartoffel)/.test(h)) return R_BYID.potato;
  // Proteinquark/-pudding/-milchreis: Milchprodukt mit viel Protein, wenig Zucker – nicht Süßigkeit/Riegel
  if(["sweets","proteinbar","dessert","whey"].includes(id)&&/(quark|skyr|joghurt|jogurt|pudding|milchreis|grießbrei|griessbrei)/.test(h)&&n.pr>=7&&n.su<=6&&n.kc<150) return R_BYID.protdairy;
  // Würzmischungen sind Gewürze (nicht „Gyros“-Gericht oder Fertiggericht)
  if(id!=="spice"&&/(wurzmischung|gewurzmischung|streuwurze|seasoning|currypulver|curry powder|currypowder)/.test(h)&&n.pr<20) return R_BYID.spice;
  // Ganze Kaffeebohnen sind Kaffee, keine Hülsenfrucht
  if(id==="legume"&&/(kaffee|caffe|cafe|espresso|crema|arabica|robusta|coffee)/.test(h)) return R_BYID.coffee||cat;
  // Essig („Apple Cider Vinegar“) ist kein Alkohol
  if(id==="alcohol"&&/(vinegar|essig|vinaigre|aceto)/.test(h)) return R_BYID.spice;
  // Öle mit englischem Namen (Linseed oil) sind Fett, keine Nüsse
  if(["nuts","peanut"].includes(id)&&n.fa>85&&n.pr<3) return R_BYID.goodfat;
  // Fisch- und Käse-Sticks sind kein Knabberzeug
  if(id==="chips"&&/(fisch|fish|surimi|mozzarella|kase|cheese)/.test(h)&&n.pr>=8) return R_BYID.fastfood;
  // Proteinpulver mit Geschmacksnamen („Cheesecake“, „Cookies“, „Vanilla Pudding“): über 60 g Protein bei wenig Fett
  if(n.pr>=60&&n.fa<12&&n.kc>=300&&!["whey","leanfish","fattyfish","redmeat","poultry","organ","processedmeat","egg","soy","legume","spice","protdairy"].includes(id)) return R_BYID.whey;
  // Nur ein Bestandteil im Namen, das Produkt ist etwas anderes (zweiter Versuch ohne diese Art)
  if(id==="butter"&&n.fa<38) return "RETRY";                       // Butterkeks, Butter-Toast, Buttermilch-Drink
  if(id==="egg"&&(n.cb>=8||/(brot|brotchen|toast|knack|semmel)/.test(h))) return "RETRY";   // Eiweißbrot                           // Eiweißbrot
  // Tee mit vielen Kalorien: Werte fürs trockene Blatt (Matcha) sind ok, Gebäck/Zucker/Oliven ("dénoyautées") nicht
  if(id==="tea"&&n.kc>60) return n.pr>=40?R_BYID.whey:(n.su<5&&n.fa<6&&/(matcha|grun|schwarz|kraut|tee\b|tea\b)/.test(h)&&!/(geback|kranz|keks|feuillet|denoyaut|foutt|zucker|butter|buter|wurst)/.test(h))?cat:"RETRY";
  if(id==="organ"&&n.cb>10) return "RETRY";                        // "Herz"-Nudeln
  if(id==="alcohol"&&n.pr>=5) return "RETRY";
  if(id==="alcohol"&&n.kc>=360&&(n.su>=20||n.fa>=15)) return n.fa>=40&&n.su<15?R_BYID.sauce:R_BYID.sweets;   // Likör-Pralinen, Rum-Kugeln; Whisky-Cocktailsauce
  if(id==="sauce"&&n.pr>=12) return n.fa<10&&/(soja|\bsoy|shoyu|tamari|fischsauce|fish sauce|oyster|austern)/.test(h)?cat:/(aufstrich|spread|creme|pate)\b/.test(h)&&/(fisch|tuna|lachs|huhn|hahnchen|geflugel|fleisch|leber|pute)/.test(h)?R_READYX:"RETRY";
  if(id==="nuts"&&n.kc<120&&n.fa<6) return R_BYID.plantmilk;          // „Mandel natur“-Drink (Nüsse haben 550–700 kcal)
  if(id==="processedmeat"&&n.su>=30) return R_BYID.sweets;
  if(id==="sugar"&&n.pr>=8) return "RETRY";                            // „Frühstücksfleisch im Gelee“            // „Fruchtaufschnitt“ (Fruchtleder)
  if(id==="cereal"&&/(nugget|panade|paniert|schnitzel|backteig|filet|fisch)/.test(h)) return R_BYID.fastfood;
  if(id==="readymeal"&&/lasagn/.test(h)&&n.kc>300&&n.fa<5) return R_BYID.refined;   // trockene Lasagneplatten sind Nudeln, kein Fertiggericht
  if(id==="fastfood"&&/(\bpane\b|\bpains?\b|\bbrot|brotchen|\bbuns?\b|\brolls?\b|semmel|weckle|wrap|tortilla|durum|fladenbrot|\bpita)/.test(h)&&n.pr<12&&n.fa<12) return R_BYID.refined;   // Hot-Dog-Brötchen
  if(id==="cereal"&&/(bagutte|bagutte|\bpain\b|brotchen|\bbrot\b|bread)/.test(h)) return R_BYID.refined;   // „Mini baguttes aux céréales“   // Nuggets mit Cornflakes-Panade
  if(id==="ricecake"&&n.su>=15) return R_BYID.sweets;                  // Reiswaffeln mit Schokolade                         // „Sardines sauce tomate“: Fisch in Soße, keine Soße                        // Makrele „vin blanc“, Hähnchen in Weinsoße – Getränke haben kein Protein
  if(id==="softdrink"&&n.kc>150) return n.su>=20?R_BYID.sweets:"RETRY";   // „Sour Cola“-Fruchtgummi – kein Getränk
  if(id==="plantmilk"&&n.kc>150) return "RETRY";                     // „Hazelnut Milk Chocolate“ ist Schokolade, kein Drink
  if(id==="fastfood"&&(/pomme/.test(h)&&n.fa<3||n.kc<80)) return "RETRY";   // „compote de pommes“, Burger-Gurken, Pizzasoße       // „compote de pommes“ = Äpfel, keine Pommes
  if(id==="leanfish"&&n.fa>=8&&/(lachs|salmon|saumon|makrele|hering|forelle|sardin)/.test(h)&&!/seelachs/.test(h)) return R_BYID.fattyfish;   // Seelachs ist magerer Fisch
  if(id==="coffee"&&n.pr>=40) return R_BYID.whey;                     // Proteinpulver „Coffee“
  if(id==="coffee"&&n.su>=2&&n.su<=20&&n.pr>=1&&!/(pulver|instant|powder|bohne|gemahlen)/.test(h)) return R_BYID.coffeemilk;   // Eiskaffee mit Milch & Zucker
  if(id==="cereal"&&(/(tafel|tablette|riegel)/.test(h)||/(schokolade|chocolate|chocolat|cioccolat|chocolade)/.test(h)&&!/(flakes|flocken|musli|musli|muzli|granola|crunchy|knusper|pops|loops|cereal|crisp|kissen|chocapic|tresor|tresors|frosties|smacks)/.test(h)))
    return /(noir|dark|fondente|zartbitter|bitter|puro)/.test(h)&&n.su<=36?R_BYID.darkchoc:R_BYID.sweets;   // Tafelschokolade, keine Flocken
  if(id==="cereal"&&n.kc<130&&n.fa<5) return n.pr>=2.5?R_BYID.dairy:R_BYID.softdrink;   // fertiger Kakao-Drink (Nesquik, Banania)
  if(id==="honey"&&(n.fa>5&&n.cb<50||/(senf|mustard|moutarde|joghurt|jogurt|yoghurt|yogurt|almighurt|quark|skyr|dessert|creme|pudding|baur|pie\b)/.test(h))) return "RETRY";   // Honig-Senf-Sauce, Joghurt „Honig“                         // Honig-Senf-Sauce
  if(id==="coffee"&&(n.su>20||/(brot|keks|praline|schoko)/.test(h))) return "RETRY";
  if(id==="spice"&&!/(hefeflocken|levure|backpulver|senf|moutarde|mustard)/.test(h)&&!(/(essig|aceto|balsam|vinaigre|vinegar)/.test(h)&&n.fa<1&&n.su<25)&&(n.pr>13||n.fa>16||(n.su>8&&n.kc>60))
     &&!(n.kc>200&&n.su<15&&(n.fa<20&&n.pr<=13&&n.cb<70||n.fa<45&&n.pr<=25&&/(muskat|kummel|cumin|nelken|kardamom|koriander|anis|fenchel|pfeffer|paprika|curry)/.test(h))&&/(gewurz|\b(pfeffer|pulver|gemahlen|zimt|kurkuma|curcuma|curry|paprika|muskat|kummel|chili|oregano|thymian|rosmarin|majoran|basilikum|petersilie|dill|anis|nelken|kardamom|ingwer)\b)/.test(h)&&!/(cracker|knack|brot|chips|snack|riegel|nudel|spiral|pasta|penne|fusilli|salat|rusa)/.test(h))) return "RETRY"; // Shake, Kräuterquark, Vanilleeis
  if(id==="spice"&&/(senf|moutarde|mustard)/.test(h)&&(n.su>10||/(sauce|sosse|dressing|mayo|creme|aufstrich|honig|honey|agave|\bdip\b)/.test(h))) return R_BYID.sauce;   // süßer Senf, Honig-Senf
  if(id==="spice"&&/vanill/.test(h)&&(n.pr>=2||n.fa>=2)&&n.kc<150&&!/(schote|extrakt|aroma|gemahlen|zucker)/.test(h)) return "RETRY";   // Trinkmahlzeit „Vanille“
  if(id==="spice"&&n.fa>=20&&/knoblauch|garlic/.test(h)) return n.pr>=4?R_BYID.dairy:R_BYID.sauce;
  // Obst & Gemüse mit Getränke-Wörtern und wenig Kalorien: Limo, Schorle, aromatisiertes Wasser
  if(["fruit","berries","vitc","banana","veg","skinveg"].includes(id)&&n.kc<70&&R_DRINKW.test(rNoJuice(h))) return "RETRY";
  if(id==="banana"&&n.kc<60) return "RETRY";                         // Bananen-Milchdrink: echte Banane hat ca. 90 kcal
  if(["poultry","redmeat","leanfish","fattyfish"].includes(id)&&n.cb>8) return /(panier|panade|breaded|coated|crispy|knusper|backfisch|nugget|=pane)/.test(h)?R_BYID.fastfood:dish;
  if(id==="fastfood"&&n.kc<90&&/(passata|sugo|tomat|pizzasauce|pizza sauce)/.test(h)) return R_BYID.sauce;
  if(id==="cereal"&&/(chili|pfeffer|gewurz|spice|paprika)/.test(h)) return n.kc>300&&/(crunch|bites|snack|sticks|cracker|chips|knabber|brezel|saltletts)/.test(h)?R_BYID.chips:R_BYID.spice;
  if(id==="fermentedveg"&&n.kc>150&&n.cb>30) return R_BYID.readymeal;      // Instant-Nudeln "Kimchi"
  if(id==="coconut"&&(n.su>25||n.su>15&&n.cb>30)) return n.su<=25&&/(mix|nuss|cashew|mandel|\bnut)/.test(h)?"RETRY":R_BYID.sweets;  // Kokos-Gebäck; Nuss-Mix: als Nuss prüfen
  if(id==="coconut"&&n.kc<70&&n.su>6) return R_BYID.softdrink;    // Getränk mit Kokos (Kokoswasser hat weniger Zucker)
  if(id==="chips"&&n.fa<=6&&/(apfel|apple|\bpommes?\b|banane|mango|ananas|frucht|beere|obst|birne)/.test(h)&&!/frit/.test(h)) return n.kc>200||/chips/.test(h)?R_BYID.driedfruit:"RETRY"; // Apfelchips (zu wenig kcal → Prüfung „pro Portion“)
  if(id==="chips"&&n.kc<100&&n.su>=12&&/(fruity|doppelfrucht|polar|\bice\b|\beis\b)/.test(h)) return R_BYID.sweets;   // Wassereis-„Sticks“
  if(id==="chips"&&n.kc<100&&/(gurke|gurken|sellerie|karotte|mohre|jalapeno|peperoni|chili|pickle|milch|drink|latte|caffe|kaffee|oatly|barista|ananas|frucht|fruit|obst|mango|eis|\bice\b|polar|burger)/.test(h)) return "RETRY";                         // Gurken-Sticks, Milchdrink „Popcorn“
  if(id==="dairy"&&n.pr>=15&&n.fa>=15&&n.cb<5) return R_BYID.cheese;   // "Heumilch-Bergkäse", "Comté au lait cru"
  if(["dairy","protdairy"].includes(id)&&n.kc>300&&n.pr>=25&&n.fa<15&&n.su<30) return /(riegel|\bbar\b|snack|crisp)/.test(h)?R_BYID.proteinbar:R_BYID.whey; // Diät-/Protein-Shakepulver, Proteinriegel
  if(["dairy","protdairy","kefir"].includes(id)&&n.kc>300&&n.su>25) return R_BYID.sweets; // Vollmilch-Kuvertüre, Milchschoko
  if(id==="dairy"&&n.kc>300&&n.cb>30) return "RETRY";             // Milchbrei-Pulver, Riegel "Erdnuss & Vollmilch"
  if(id==="dairy"&&n.cb>25&&n.kc>200&&n.su<15) return "RETRY";   // "Greek Style"-Fladenbrot, Milchbrötchen
  if(id==="dairy"&&n.kc>180&&n.su>12&&n.cb>18&&n.pr<15) return R_BYID.sweets; // Sahneschnitte, Joghurt-Eis, gezuckerte Kondensmilch
  if(id==="oats"&&n.kc<150&&/(cuisine|creme|jogu|joghurt|yogurt|alternative|dessert)/.test(h)) return R_BYID.ersatz; // Hafer-Joghurt
  if(id==="rice"&&n.kc<120&&n.fa>5) return R_BYID.ersatz;         // Reis-Kochcreme
  if(["poultry","redmeat","leanfish","fattyfish"].includes(id)&&n.pr<(id==="fattyfish"&&n.fa>=8?9:11)) return dish;
  if(id==="organ"&&n.pr<10) return dish;
  if(id==="egg"&&n.pr<8) return dish;
  // „Quark“ im Namen reicht nicht: Ein gezuckertes Dessert mit wenig Protein (z. B. „Quarkiger Genuss“, 6 g Protein, 13 g Zucker) ist kein Protein-Milchprodukt
  if(id==="protdairy"&&(n.pr<6||(n.pr<8&&n.su>7))) return R_BYID.dairy;
  if(id==="cheese"&&n.pr<8&&n.su>12) return R_BYID.sweets;          // Käsekuchen-Eis, "Cheesecake"-Pralinen
  if(id==="cheese"&&n.pr<8&&n.kc<150) return dish;                  // Salat mit Mozzarella
  if(id==="cheese"&&n.pr<8) return n.kc>350&&n.fa>15&&n.cb>10?R_BYID.chips:n.cb>10&&n.fa<25?dish:R_BYID.dairy; // Käse-Snack; "Pasta 5-Käse" ist ein Gericht
  if(id==="cheese"&&n.cb>15&&/(sticks|panier|panade|crispy|breaded|nugget|knusper)/.test(h)) return R_BYID.fastfood;   // panierte Mozzarella-Sticks
  if(id==="cheese"&&n.cb>15) return n.cb>35?R_BYID.refined:dish; // Käsebrötchen, Käse-Snack
  if(id==="egg"&&n.cb>15) return dish; // Pfannkuchen-Streifen, Eierspätzle
  if(id==="sugar"&&n.pr>=5&&/(flakes|flocken|gepufft|pops|crisp|musli|kissen|ringe)/.test(h)) return R_BYID.cereal;
  if(id==="juice"&&n.kc>150) return n.su>40?R_BYID.sweets:"RETRY";  // "Saft-Goldbären", Sirup – kein Saft
  if(id==="tea"&&(n.su>=2.5||n.kc>=10)) return R_BYID.softdrink; // gesüßter Eistee (aufgebrühter Tee hat fast keine Kalorien)
  if(id==="coffee"&&n.kc<60&&n.su>=2&&n.pr<1) return R_BYID.softdrink; // Wasser/Limo "mit Kaffee"
  if(id==="oats"&&n.kc<120&&n.cb<15&&/(drink|barista|milch|milk|oatly|alpro)/.test(h)) return R_BYID.plantmilk; // Haferdrink
  if(id==="broth"&&n.kc>60) return R_BYID.readymeal;
  if(id==="nuts"&&n.fa<25&&n.pr<15) return n.su>20?R_BYID.sweets:dish;
  // Studentenfutter: Zucker aus Rosinen, naturbelassen – nur mit Schoko/Honig/Joghurt als Süßware
  if(["nuts","peanut","coconut","avocado"].includes(id)&&n.su>25&&!(/(studentenfutter|trail ?mix|nuss.?frucht|fruchte.?nuss|nut.?mix|fruit.?nut)/.test(h)&&!/(schoko|choco|joghurt|yogurt|honig|honey|karamell|caramel|gebrannt|kandiert|dragee)/.test(h))) return R_BYID.sweets;
  if(id==="darkchoc"&&n.su>36) return R_BYID.sweets; // 70 % hat ca. 30 g Zucker, erst darüber wie normale Schokolade
  if(id==="spice"&&n.su>15&&/(essig|aceto|balsam|vinaigre|vinegar)/.test(h)) return n.su>25?R_BYID.sauce:cat;
  if(id==="spice"&&n.su>15) return /(gewurz|salz|curry|paprika|pfeffer|pulver|seasoning|sauce|sosse|mirin|\brub\b)/.test(h)?R_BYID.sauce:R_BYID.sweets;   // Balsamico hat von Natur aus etwas Zucker
  if(id==="honey"&&(n.pr>=4||n.fi>=3)) return (n.fa>8||/(printen|keks|geback|kuchen|lebkuchen|riegel|snack|waffel)/.test(h))?R_BYID.sweets:R_BYID.cereal; // "Dinkel gepufft mit Honig" ist Frühstücksflocke, Honig-Printen sind Gebäck
  if(id==="chips"&&n.pr>=18) return R_BYID.processedmeat;
  if(id==="oats"&&n.su>15) return n.fa>=20&&n.kc>=430?R_BYID.sweets:R_BYID.cereal;   // Hafertaler/Haferkekse sind Gebäck
  if(id==="oats"&&/(brot|brotchen|toast|bread|semmel|weckle)\b/.test(h)) return /(vollkorn|whole ?grain|integral)/.test(h)||n.fi>=6?(R_BYID.wholewheat||R_BYID.refined):R_BYID.refined;   // „Haferbrot“ ist Brot, kein Müsli/Gericht
  if(id==="oats"&&n.cb<40&&n.kc>150) return dish;
  if(id==="veg"&&/oliv/.test(h)&&n.cb<15) return cat;               // Oliven sind von Natur aus fettreich (Oliven-Cracker nicht)
  if(["veg","skinveg"].includes(id)&&/(relish|relisj|sweet sour|ketchup|chutney)/.test(h)) return R_BYID.sauce; // Relish, Süß-sauer-Soße
  if(id==="driedfruit"&&n.su<12) return R_BYID.veg; // getrocknete Oliven/Tomaten: kein Zuckerobst // Oliven sind von Natur aus fettreich
  // Fruchtaufstrich/Konfitüre (ca. 100–150 kcal, viel Zucker) ist kein frisches Obst
  if(["fruit","berries","vitc"].includes(id)&&n.kc>80&&n.kc<=150&&n.su>=20&&!R_DRIED.test(h)&&!n.liq) return R_BYID.sugar;
  if(["veg","skinveg","fruit","berries","vitc","banana"].includes(id)&&n.kc>150){
    if(/(meerrettich|\bkren\b|wasabi)/.test(h)) return R_BYID.sauce;
    if((id==="veg"||id==="skinveg")&&/(edelsuss|rosenscharf|gemahlen|pulver|powder|gewurz|granul|getrocknet|flocken)/.test(h)&&!/(gerostet|snack|knabber|\bmit\b)/.test(h)&&n.fa<20) return R_BYID.spice;   // Paprikapulver            // Tafel-Meerrettich (mit Sahne/Öl)
    if(n.fa>15&&n.su>=20) return R_BYID.sweets;                        // Schokolade mit Frucht, Studentenfutter
    if(n.fa>15&&n.pr>=15&&n.su<10) return /(kern|seed|saat|samen|nuss|nut|graines|pepita)/.test(h)?R_BYID.nuts:"RETRY";   // Kürbiskerne; „Zwiebelfleisch“ ist Fleisch
    if(n.fa>15) return n.cb>=35?R_BYID.chips:R_BYID.sauce;           // Gemüsechips bzw. Meerrettich-Creme, Aufstrich
    if((id==="veg"||id==="skinveg")&&n.cb>=70&&n.fa<5&&n.pr<12) return R_BYID.refined;   // Maisstärke, Maismehl
    // Ballaststoffe fehlen in der Datenbank: Trockenobst trotzdem erkennen (viele kcal, kaum Fett/Protein, keine Süßware im Namen)
    const dried=R_DRIED.test(h)||(n.pr>=2.4&&n.fa<2&&n.kc>=200&&n.su<75)||(n.fi>=4&&n.fa<5&&n.pr<6)||(n.fiU&&n.kc>=280&&n.fa<=6&&n.pr<5&&!/(gumm|bonbon|konfitur|marmelade|gelee|aufstrich|sirup|kandiert|riegel|drops|lolli)/.test(h)), fruity=id!=="veg"&&id!=="skinveg";
    if(fruity&&dried) return R_BYID.driedfruit;
    if(fruity&&(n.su>40||n.su>30&&(n.kc<220||n.kc>=300))) return n.kc<300?R_BYID.sugar:R_BYID.sweets;   // Konfitüre bzw. Fruchtgummi, kein Trockenobst
    if(n.su>40||/kandiert/.test(h)) return R_BYID.sweets;              // kandierter Ingwer
    if(fruity&&n.fa<5&&n.cb>40) return R_BYID.driedfruit;
    return dish;
  }
  if(["potato","sweetpotato"].includes(id)&&n.kc>180&&n.su>20) return R_BYID.sweets;   // Maronencreme
  if(["potato","sweetpotato"].includes(id)&&n.kc>180) return n.fa>10?R_BYID.chips:dish;
  if(id==="avocado"&&n.kc>300) return n.fa>60?R_BYID.goodfat:dish;
  // Fisch/Fleisch „in Öl“ ohne Präposition (z. B. „Sardines Huile d'Olive“): das Öl ist nur Aufguss
  if(["goodfat","seedoil"].includes(id)&&n.fa<60) return n.pr>=10?"RETRY":R_BYID.sauce;
  if(id==="whey"&&n.pr<20) return R_BYID.proteinbar;
  if(id==="water"&&n.su>=1&&!/(kokos|coconut|\bcoco\b)/.test(h)) return R_BYID.softdrink;   // Wasser mit Zucker/Saft („Touch“, „Apfel“)
  if(id==="water"&&n.kc>15) return n.su>2?R_BYID.softdrink:n.kc>30?"RETRY":cat;   // „Kartoffeln in Wasser“ ist kein Wasser
  return cat;
}
// Nährwert-Bewertung je Ziel, 0–100, rein aus den Zahlen pro 100 g
const cl=(x,a,b)=>Math.max(a==null?0:a,Math.min(b==null?1:b,x));
function rNutri(n,id){
  const {kc,pr,cb,fa,su,fi}=n;
  if(kc<8||id==="coffee"||(kc<20&&["broth","tea","water","softdrink","spice","alcohol"].includes(id))) return null; // Wasser, Brühe, Tee, Kaffee (Werte oft fürs Pulver): Makros sagen nichts aus
  const ps=cl(pr*4/kc), cs=cl(cb*4/kc), fs=cl(fa*9/kc);
  const sr=cb>0?su/cb:0, fr=cb>0?fi/cb:0;
  const carbGood=cl(1-sr*1.4)*0.65+cl(fr*7)*0.35;
  const natFat=R_GOODFAT.includes(id);
  // Protein-Dichte zählt erst ab nennenswerter Menge (Brokkoli hat viel Protein pro kcal, aber kaum Protein absolut)
  // Gleiche Logik für gekocht/trocken: Menge über Protein ODER Energiedichte (Reis gekocht ≈ Reis trocken)
  const amt=cl((kc-20)/80), D=cl(ps/0.5)*Math.max(cl(pr/8),amt), C=cs*carbGood*Math.max(cl(cb/20),amt);
  const muscle=cl(0.9*(0.2*cl(pr/25)+0.8*D)+0.5*C-cl((su-10)/40,0,1.5)*0.4,-0.6,1)*100;
  const lose=cl(0.55*cl(1-(kc-40)/460,-0.5,1)+0.30*cl(ps/0.5)+0.15*cl(fi/8)-cl((su-5)/30,0,2)*0.3,-0.6,1)*100;
  // Weiche Übergänge statt harter Kanten (sonst: Joghurt mit 12,5 g Carbs → 31, mit 12,75 g → 16)
  const wc=cl((cs-0.4)/0.2);
  const skin=cl(0.5*(1-cl((su-5)/30,0,2))+0.35*(1-wc*(1-carbGood))+0.15*cl(fi/6)+(natFat?0.1*cl((fs-0.2)/0.2):0)-(natFat?0:cl(fs-0.6)*0.3),-0.6,1)*100;
  const energy=cl(0.55*C+0.3*(0.5*cl(ps/0.3)*Math.max(cl(pr/8),amt)+0.5*(natFat?cl(fs/0.5):0))+0.15*cl(fi/6)-cl((su-10)/30,0,2)*0.4,-0.6,1)*100;
  return [muscle,lose,skin,energy];
}
// Wie stark die Nährwerte innerhalb einer Art den Wert verschieben (Muskeln & Abnehmen stark, Haut schwächer – dort zählen Mikronährstoffe)
const R_K=[0.75,0.75,0.4,0.5];
// Weicher Rand: oben/unten keine harten Grenzen, damit nicht alles bei 98 oder 5 klebt
function rSoft(x){ if(x>88) return 88+10*(1-Math.exp(-(x-88)/10)); if(x<14) return 14-11*(1-Math.exp(-(14-x)/14)); return x; }
const rG=v=>v>=10?String(Math.round(v)):numIn(Math.round(v*10)/10);

// Kleines Thema je Text, damit nicht zweimal dasselbe gesagt wird
function rTopic(t){
  t=t.toLowerCase();
  if(/süßstoff/.test(t)) return "sweet";
  if(/ballaststoff/.test(t)) return "fiber";
  if(/protein/.test(t)) return "protein";
  if(/zucker/.test(t)) return "sugar";
  if(/kcal|kalorien/.test(t)) return "kcal";
  if(/salz/.test(t)) return "salt";
  if(/verarbeit|zusätz|fertig|industri|ersatz|isolat|naturbelassen|natürlich|echten zutaten/.test(t)) return "proc";
  if(/milch|molke/.test(t)) return "dairy";
  if(/gluten/.test(t)) return "gluten";
  if(/omega/.test(t)) return "omega";
  if(/haltung|bio[ -:]|wildfang|qualität|günstigmarke|msc|zucht/.test(t)) return "quality";
  if(/carbs|stärke|blutzucker/.test(t)) return "carbs";
  if(/vitamin|zink|eisen|magnes|selen|carotin/.test(t)) return "micro:"+t;
  return t;
}
// Art erkennen + Nährwerte aufbereiten (auch für die Median-Tabelle genutzt)
// Ergebnis hängt nur vom Produkt ab (Name, Marke, Nährwerte) → merken, damit Suche und Listen nicht stocken.
// Das Ergebnis wird nirgends verändert, nur gelesen.
// Kategorie bei Open Food Facts (item.kat): hilft bei Namen in fremden Sprachen. Regeln:
//  - Sie zählt nur, wenn die Nährwerte dazu passen (rKatOk).  - Sagt der Name nichts, gilt die Kategorie.
//  - Verwandte Arten: Der Name ist genauer und bleibt.  - Widerspruch: Kategorie, außer sie würde ein stark verarbeitetes Produkt zum Naturprodukt machen.
const R_FAM=["dairy protdairy kefir cheese","sweets cereal sugar proteinbar ricecake darkchoc chips oats driedfruit","refined wholewheat pseudograin rice ricecake","readymeal mixedmeal fastfood sauce chips refined soy ersatz","skinveg veg fermentedveg vegjuice sauce spice","fruit berries vitc banana driedfruit","juice nectar softdrink vegjuice water tea","nuts peanut","poultry redmeat organ","leanfish fattyfish","plantmilk ersatz soy coconut oats","butter margarine","coffee coffeemilk","processedmeat readymeal"].map(x=>new Set(x.split(" ")));
const R_WHOLE=new Set("vegjuice juice goodfat peanut organ fattyfish leanfish poultry redmeat protdairy kefir egg avocado nuts legume fermentedveg sweetpotato potato oats rice pseudograin wholewheat driedfruit berries banana vitc fruit skinveg veg honey mixedmeal".split(" "));
const R_PROCD=new Set("alcohol softdrink nectar ersatz proteinbar ricecake sugar sweets cereal chips fastfood readymeal sauce margarine processedmeat".split(" "));
function rKatOk(k,n){ const {kc,pr,cb,fa,su,fi}=n;
  if(["fruit","berries","vitc","banana"].includes(k)) return su<=22&&fa<=3&&pr<=2.5&&kc<=115;
  if(["veg","skinveg","fermentedveg"].includes(k)) return kc<=250&&cb<=20&&su<=12;
  if(["poultry","redmeat","leanfish","organ"].includes(k)) return pr>=12&&cb<=4;
  switch(k){
    case "fattyfish": return pr>=10&&cb<=5; case "egg": return pr>=8&&cb<=4&&kc<=400; case "legume": return cb+fi>=5&&fa<=16&&su<=10&&pr>=3&&kc<=420;
    case "nuts": case "peanut": return fa>=35&&kc>=480&&su<=12; case "goodfat": case "seedoil": return fa>=80; case "butter": return fa>=35&&cb<=4; case "margarine": return fa>=20;
    case "cheese": return pr>=3&&cb<=12&&kc>=50; case "protdairy": return pr>=6&&su<=15&&kc<=170; case "kefir": return pr>=2&&su<=9&&kc<=110; case "dairy": return kc<=450&&cb<=60;
    case "water": return kc<=2&&cb<=0.5; case "tea": case "coffee": return kc<=5||su<=4&&kc<=420; case "coffeemilk": return su<=70;
    case "honey": return su>=55; case "oats": return su<=8&&(kc>=300||kc<=130); case "rice": case "refined": case "wholewheat": case "pseudograin": return cb>=8&&su<=13;
    case "potato": case "sweetpotato": return fa<=4&&kc<=130; case "driedfruit": return cb>=40&&su>=20&&fa<=6; case "darkchoc": return su<=32&&fa>=28||su<=3&&fa>=8;
    case "juice": case "nectar": return kc<=85&&su<=18&&pr<2.5&&fa<=1.5; case "vegjuice": return kc<=50&&su<=10&&fa<=1.5; case "softdrink": case "alcohol": return pr<=4&&fa<=3; case "coconut": return fa>=1; case "plantmilk": return kc<=100;
    case "whey": return pr>=40||pr>=5&&kc<=120; case "soy": return pr>=3; case "avocado": return fa>=8; case "ricecake": return cb>=50; case "mixedmeal": return kc<=350; case "proteinbar": return pr>=8; case "sugar": return su>=25||kc<=60;
    case "sweets": return cb>=4; case "cereal": case "chips": return kc>=300; }
  return true; }
function rKat(k,cat,nut,heavy,h){
  const a0=cat&&cat.id;
  if(!Object.prototype.hasOwnProperty.call(R_BYID,k)) return cat;
  if(!cat&&["poultry","leanfish","fattyfish"].includes(k)&&nut.cb>=8&&nut.pr>=6) return R_BYID.fastfood;   // paniert
  if(["poultry","redmeat"].includes(k)&&nut.sa>=1.4&&(!cat||cat.id===k)) k="processedmeat";                // so viel Salz: gepökelt oder gewürzt, kein frisches Fleisch
  if(!cat&&k==="sweets"&&nut.kc<200&&nut.pr>=6) return R_BYID.proteinbar;                                  // Protein-Pudding & Co.
  // Skyr, Quark, Joghurt stehen oft auch unter „Desserts“: Der Name gilt. Nur Pudding & Co. bleiben Dessert.
  if(k==="sweets"&&["protdairy","kefir","dairy"].includes(a0)&&!(a0==="dairy"&&nut.su>=12)) return /(pudding|dessert|mousse|budino|flan|natilla)/.test(h||"")&&nut.pr>=6?R_BYID.proteinbar:cat;
  if(a0==="processedmeat"&&["poultry","redmeat","leanfish","fattyfish"].includes(k)) return cat;   // Name sagt Wurst oder Schinken
  if(!rKatOk(k,nut)) return cat;
  const K=R_BYID[k];
  const dish=x=>x.id==="mixedmeal"&&heavy?R_BYID.readymeal:x, a=cat&&cat.id;
  if(!cat) return dish(K);
  if(a===k) return cat;
  if(k==="cheese"&&a==="dairy"&&nut.kc>=90&&nut.su<=7||k==="darkchoc"&&a==="sweets"||k==="wholewheat"&&a==="refined"&&nut.fi>=5||k==="protdairy"&&a==="dairy"&&nut.pr>=8) return K;   // hier ist die Kategorie genauer
  if(R_FAM.some(f=>f.has(a)&&f.has(k))) return cat;
  if(R_WHOLE.has(k)&&R_PROCD.has(a)&&heavy) return cat;
  return dish(K); }
const R_CLS=new Map();
function rClassify(item){
  const k=[item.name,item.brand,item.kcal,item.protein,item.carbs,item.fat,item.sugar,item.fiber,item.salt,item.nova,item.processed?1:0,item.code,item.kat].map(v=>v==null?"":String(v)).join("\u0001");
  let r=R_CLS.get(k); if(r) return r;
  r=rClassify0(item); if(item.src==="bls") r=rBls(item,r); if(R_CLS.size>20000) R_CLS.clear(); R_CLS.set(k,r); return r;
}
// Burger-Patty aus reinem Rindfleisch, ohne Brot: praktisch keine Kohlenhydrate, Eiweiß und Fett wie Hackfleisch.
// Das ist rotes Fleisch und kein Fast Food. Käse, Aufschnitt, Geflügel, Fisch und Ersatzprodukte zählen nicht dazu.
function rPatty(h,n){
  const x=h.replace(R_PLACEBURGER," ");
  return /burger|\bpatt(y|ys|ie|ies)\b/.test(x)&&n.pr>=15&&n.cb<=1.5&&n.su<=1.5&&n.fa>=3&&n.fa<=27&&n.kc>=100
    &&!/(kase|cheese|chedda|gouda|scheibe|slice|toast|brot|\bbuns?\b|sauce|sosse|gewurz|salat|vega|vegg?i|tofu|tempeh|soja|pflanz|plant|beyond|alternativ|bacon|speck|schinken|leber|wurst|sausage|ryg|poll?o|chicken|hahnchen|huhn|geflugel|pute|turkey|fisch|fish|lachs|salmon|garnel|schwein|pork|hofburger)/.test(x);
}
function rClassify0(item){
  const pr=+item.protein||0, cb=+item.carbs||0, fa=+item.fat||0, fi=+item.fiber||0, sa=+item.salt||0;
  let su=+item.sugar||0;
  // Kalorien gegen Makros prüfen (Tippfehler in der Datenbank, z. B. Hackfleisch mit 47 kcal)
  let kc=+item.kcal||0; const calc=pr*4+cb*4+fa*9;
  // Nicht bei Süßstoffen, Zuckeralkoholen (zuckerfreie Bonbons) und Alkohol: dort zählen Kohlenhydrate bzw. Alkohol anders
  const hk=" "+NORM((item.name||"")+" "+(item.brand||""))+" ";
  const kcOwn=/(erythrit|stevia|sussstoff|sweetener|edulcorant|sucralose|allulose|xylit|birkenzucker|sukrin|aspartam|zuckerersatz|sans calorie)/.test(hk)||R_ALC.test(hk)&&!/(vinegar|essig|vinaigre|aceto)/.test(hk)||kc<calc&&R_POLYOL.test(hk);
  if(calc>30&&!kcOwn&&(kc<calc*0.6||kc>calc*1.6)) kc=Math.round(calc);
  const nova=+item.nova||0; let heavy=nova>=4||(!nova&&item.processed);
  const h=" "+NORM(item.name||"")+" ", words=rWords(h), nut={kc,pr,cb,fa,su,fi,sa,fiU:item.fiber==null||item.fiber==="",liq:item.liquid===true};
  const patty=rPatty(h,nut);   // Burger-Pattys aus reinem Fleisch
  let cat=patty?R_BYID.redmeat:foodCat(item); const cat0=cat?cat.id:"";
  const bc=brandCat(item), skip=new Set(); let drinkLike=false;
  // Marke hilft, wenn der Name nichts sagt oder nur eine Geschmacksrichtung nennt ("Original Taste" von Coca-Cola, "Pfirsiche" von Haribo)
  const brandUse=b=>{ let x=R_BYID[b];
    if(b==="plantmilk"&&/(joghurt|jogurt|yogurt|skyr|dessert|pudding|mousse|cuisine|greek|style|plain|creme|kase|cheese)/.test(h)) x=R_BYID.ersatz;
    if(b==="ersatz"&&nut.kc<80&&nut.fa<4&&/(drink|milch|milk|barista|kaffee|hafer|mandel|soja|reis)/.test(h)) x=R_BYID.plantmilk;
    if(b==="ersatz"&&nut.su>=20&&nut.kc>=250) x=R_BYID.sweets;        // vegane Schokolade, Nuss-Nougat-Creme
    // Mineralwasser einer Getränkemarke (z. B. „Vio Medium“): ohne Kalorien, Zucker und Aroma ist es Wasser
    if(b==="softdrink"&&nut.kc<1&&nut.su<0.5&&+item.nova===1&&!/(zero|light|cola|orange|lemon|zitron|ice|tea|tee|flavou?r|geschmack|aroma|limo|energy|mate|frucht|fruit|apfel|kirsch|beere|berry|mango|pfirsich)/.test(h)) x=R_BYID.water;
    if(b==="water"&&nut.kc>15) x=R_BYID.softdrink;   // Wassermarke, aber mit Kalorien (z. B. ACE-Getränk): kein Wasser
    return x; };
  if(bc){
    const fl=cat&&(R_FLAVOR.has(cat.id)||["coffee","driedfruit","tea","sauce","mixedmeal","readymeal"].includes(cat.id));
    if(!cat) cat=brandUse(bc);
    // Marke überstimmt nur eine Geschmacksrichtung – und nur, wenn die Nährwerte dazu passen (Hersteller machen oft mehr als eine Sache)
    else if(fl&&bc==="sweets"&&nut.su>=20&&!(cat.id==="honey"&&nut.su>=65)) cat=brandUse(bc);
    else if(fl&&["softdrink","alcohol","juice","water"].includes(bc)&&nut.kc<80&&!(bc==="water"&&["coffee","tea"].includes(cat.id))&&!(["coffee","tea"].includes(cat.id)&&nut.su<1)) cat=brandUse(bc);   // Lipton-Schwarztee bleibt Tee
    else if(fl&&bc==="chips"&&nut.fa>=15&&nut.cb>=35) cat=brandUse(bc);
    else if(["ersatz","plantmilk"].includes(bc)&&fl) cat=brandUse(bc);
    else if(fl&&bc==="sauce"&&(nut.su>=10||nut.fa>=10)) cat=brandUse(bc);                    // veganer Aufstrich/Käse mit Paprika, Leberwurst-Art …
    else if(["ersatz","plantmilk"].includes(bc)&&!/falafel/.test(h)&&["poultry","redmeat","processedmeat","leanfish","fattyfish","dairy","cheese","protdairy","egg","oats","rice","butter","fastfood"].includes(cat.id)) cat=brandUse(bc);
  }
  for(let t=0;t<4;t++){
    if(cat&&cat.id==="mixedmeal"&&heavy) cat=R_BYID.readymeal;
    // Gerichte mit Fleisch/Fisch (z. B. "Bauerntopf mit Hackfleisch", "Tagliatelle Wildlachs") als Gericht werten
    if(cat&&!patty&&R_ANIMAL.includes(cat.id)&&!["broth","organ","cheese"].includes(cat.id)&&/(sauce|sosse|topf\b|salatbox|schlemmerfilet|frikassee|a la |bordelaise|gratin|lasagne|tagliatelle|nudel|pasta|spaghetti|pizza|wrap|sandwich|burger|risotto|fertiggericht|mahlzeit|menu|suppe|eintopf)/.test(h.replace(R_PLACEBURGER,""))) cat=R_BYID[heavy?"readymeal":"mixedmeal"];
    const pc=rPlausible(cat,nut,heavy,h);
    // Getränk nur, wenn der Name auch nach Getränk klingt (sonst würde z. B. eine Banane mit zu niedrigen Kalorien zur Limo)
    if(pc==="RETRY"){ if(["fruit","berries","vitc","banana","veg","skinveg"].includes(cat.id)&&nut.kc<70&&R_DRINKW.test(rNoJuice(h))) drinkLike=true; skip.add(cat.id); cat=foodCat(item,skip); continue; }
    cat=pc; break;
  }
  if(item.kat) cat=rKat(item.kat,cat,nut,heavy,h);
  // „Wasser“ mit Süßstoff (Sirup ohne Zucker, Zero, Getränkepulver) ist wie Limo Zero, nicht wie pures Wasser
  if(cat&&cat.id==="water"&&nut.kc<=15&&R_SWEETENED.test(hk)) cat=R_BYID.softdrink;
  // Mineralwasser ohne das Wort „Wasser“ (… Quelle, Brunnen, Naturell, Medium): keine Nährwerte, kein Geschmack
  if(!cat&&nut.kc<=1&&nut.pr<=0.1&&nut.cb<=0.3&&nut.fa<=0.1&&sa<0.6&&(nova<=1)&&/(qulle|qull\b|brunnen|naturell|\bstill\b|\bmedium\b|spritzig|sprudel|\baqua\b)/.test(hk)&&!R_AROMA.test(hk)) cat=R_BYID.water;
  // Teemarken: aufgebrüht ohne Kalorien und Zucker
  if(nut.kc<=10&&nut.su<1&&nut.pr<1&&R_TEABRAND.test(" "+NORM(item.brand||"")+" ")&&!(cat&&["coffee","water","softdrink"].includes(cat.id))) cat=R_BYID.tea;
  // Trinkmahlzeiten (yfood, Huel): fertiger Mix aus Eiweiß, Öl und Zusätzen, kein Obst, Kaffee oder Milch
  if(/(\byfood|this is food|\bhul\b|drink your meal|trinkmahlzeit)/.test(hk)&&nut.kc>=70&&nut.pr>=3&&!/(riegel|\bbar\b)/.test(h)) cat=R_BYID.proteinbar;
  if(cat&&cat.id==="alcohol"&&nut.kc<130&&nut.kc<nut.pr*4+nut.cb*4+nut.fa*9+6&&/(burgunder|riesling|chardonnay|\bvin\b|wein)/.test(h)&&!/(weinschorle|gluhwein)/.test(h)) cat=foodCat(item,new Set(["alcohol"]));   // „Rotkohl mit Burgunder“: kein Alkohol
  // Multivitamin, A+C+E, unbekannte süße Getränke: Saft, Nektar oder Limo – nicht „unverarbeitet“ loben
  if(!cat&&nut.kc>=8&&nut.kc<=75&&nut.pr<1.2&&nut.fa<0.6&&nut.su>=2.5&&nut.su>=0.7*nut.cb&&(item.liquid===true||item.liquid!==false&&/(multi|vitamin|\ba ?\+? ?c ?\+? ?e\b|hohes c|drink|saft)/.test(hk))&&!R_NOTDRINK.test(h)) cat=rFruitDrink(item,h)||cat;
  // Milchprodukte ohne Art im Namen („Fruchtjunior“, Marke Landliebe): nur nach typischen Nährwerten und Marke
  if(!cat&&nut.kc>=40&&nut.kc<=160&&nut.cb>=3&&nut.pr<=12&&nut.sa<0.4) cat=rFruitDairyNamed(item,h,nut)||cat;
  // Götterspeise, Rote Grütze: Dessert mit zugesetztem Zucker, kein Obst
  if((!cat&&nut.su>=9||cat&&["fruit","berries","vitc","banana"].includes(cat.id))&&/(gotterspeise|wackelpudding|grutze)/.test(h)&&!/(hafer|gersten|buchweizen|dinkel)/.test(h)) cat=R_BYID.sweets;
  if(cat&&["fruit","berries","vitc","banana"].includes(cat.id)) cat=rFruitDairy(item,h,nut)||cat;
  // Ohne ml-Angabe: Ganz ohne Eiweiß, Fett und Ballaststoffe ist es kein Obst, sondern ein Getränk; Marken und Wörter helfen mit
  const drinkHint=cat&&["fruit","berries","vitc","banana"].includes(cat.id)&&nut.kc<75&&item.liquid!==false&&!/(kompott|compote|mus\b|puree|stucke|scheiben|gefroren|frozen|frisch|\bdose\b|\beis\b)/.test(h)&&(nut.kc>0&&nut.pr<0.05&&nut.fa<0.05&&!nut.fi||/(alkoholfrei|\bzero\b|\blight\b|\bdiet\b|nestea|gatorade|sodastream|schwip|\bmate\b|\biso\b|sparkling|\bcola\b|weizen|weisse &|sirup)/.test(hk)||["softdrink","water","juice","alcohol"].includes(bc)&&nut.kc<65);
  if((item.liquid===true||drinkHint)&&!R_NOTDRINK.test(h)&&(cat&&["fruit","berries","vitc","banana"].includes(cat.id)||!cat&&!drinkLike&&nut.kc<80&&nut.pr<1&&nut.su>=1&&/(berry|berries|cherry|peach|apple|lemon|\blime\b|grape|fruit|frucht|orange|mango)/.test(h))) cat=rFruitDrink(item,h)||cat;
  if(!cat&&drinkLike) cat=nut.su>=2||R_SWEETENED.test(hk)?R_BYID.softdrink:R_BYID.water;   // Limo/Schorle/aromatisiertes Wasser mit Obst im Namen
  // Alkoholfreies Bier, Radler 0,0 %: kein Alkohol, aber auch kein gesundes Getränk
  if(/(alkohol.?fre|alcohol.?free|\b0[,.]0( ?%|\b)|ohne alkohol|sans alcool|analcolic|sin alcohol|non.?alcoholic|clausthaler)/.test(h+(item.brand?" "+NORM(item.brand):""))&&((cat&&cat.id==="alcohol")||bc==="alcohol"||cat&&["fruit","berries","vitc","banana"].includes(cat.id)||/(bier|beer|radler|weizen|\bpils|helles|sekt|wein|\bgin\b)/.test(h))) cat=R_BYID.softdrink;
  // Gewürzsalz & Würzmischungen: „Pommes Gewürzsalz“ ist kein Obst, „Hackfleisch Gewürzsalz“ kein Gericht.
  // Erkennung über den Namen (ab 5 g Salz), damit mehr Salz das Produkt nicht in eine bessere Art schiebt
  if(cat&&sa>=5&&!["spice","sauce","readymeal","broth","processedmeat","cheese","fattyfish","leanfish","nuts","peanut","sweets","soy","chips"].includes(cat.id)&&/(gewurzsalz|wurzsalz|krautersalz|gewurzmischung|wurzmischung|gewurzzubereitung|seasoning|\brub\b|wurzer\b|\bgewurz\b|\bsalz\b|meersalz|steaksalz|pommessalz|frittensalz|\bpfeffer\b|pfeffermuhle)/.test(h)&&!/(\bin (meer)?salz|kapern|oliven|gerostet|\bmit\b[^,]*\bgewurz\b|snack|knabber)/.test(h)) cat=R_BYID.spice;   // Kapern in Meersalz bleiben Gemüse
  if(cat&&sa>=35&&["veg","skinveg","fruit","berries","vitc","legume","mixedmeal"].includes(cat.id)) cat=R_BYID.spice;   // Kräutersalz in jeder Sprache
  // Nicht erkannt: grob über die Nährwerte einordnen (reiner Zucker, Öl, Chips, Gebäck)
  if(!cat){
    const {kc,pr,cb,fa,su}=nut;
    if(sa>=30) cat=R_BYID.spice;                 // Salz & Würzsalz
    else if(fa>=85&&item.kat!=="?") cat=R_BYID.seedoil;
    else if(su>=25&&kc>=300) cat=R_BYID.sweets;
    // Fettes Knabberzeug (Röstzwiebeln, Cracker, Kekse): ohne harte Carb-/Zucker-Kante, sonst springt der Wert (8 ↔ 37)
    else if(kc>=430&&fa>=18&&cb>=25&&pr<14) cat=R_BYID[su>=15||/(schoko|chocolat|chocolate|cioccolat|kakao|cacao|praline|nougat|vollmilch)/.test(h)?"sweets":"chips"];
    else if(kc>=380&&cb>=55&&su>=12) cat=R_BYID.sweets;
  }
  if(kc<20&&cat&&!["tea","water","coffee","softdrink","alcohol","broth"].includes(cat.id)&&R_BYID.tea.k.some(k=>kwHit(h,words,k)===2)) cat=R_BYID.tea;
  // Getränke ohne Kalorien und Zucker (Zero-Sirup, Sportgetränk zero, Kalt-Aufguss): nicht wie Süßigkeit oder Saft werten
  if(nut.kc<10&&nut.su<1.5&&(!cat||["sweets","sugar","fastfood"].includes(cat.id)||["juice","nectar"].includes(cat.id)&&/(infus|aufguss|\btee\b|\btea\b)/.test(h))){
    if(/(infus|aufguss|tee|tea|krauter)/.test(h)) cat=R_BYID.tea;
    else if(R_DRINKW.test(h)||/(sirup|syrup|sirop|drops|energy|zero|sparkling|isoton|powerade|limo)/.test(h)) cat=R_BYID.softdrink;
  }
  const fi2=nut.fi, sa2=nut.sa;
  // Pures Fleisch, Fisch, Ei: Die Datenbank stuft abgepacktes Frischfleisch oft als „stark verarbeitet“ ein
  // (Schutzatmosphäre, Etikett). Ohne viel Salz, Zucker oder Würz-Hinweis im Namen ist es naturbelassen.
  if(heavy&&cat&&["poultry","redmeat","leanfish","fattyfish","egg","organ"].includes(cat.id)&&sa2<1.2&&su<3
     &&!/(marin|panier|gewurz|wurz|grill|bbq|barbecu|knusper|crispy|sauce|sosse|krauter|knoblauch|paprika|curry|teriyaki|honig|chili|gyros|kebab|doner|nugget|cordon|bacon|zubereit|gegart|sous vide)/.test(h)) heavy=false;
  // Reines Mineralwasser (ohne Kalorien, Zucker und Geschmack) ist nicht „stark verarbeitet“, auch wenn die Datenbank es so einstuft
  if(heavy&&cat&&cat.id==="water"&&kc<=1&&su<0.5&&!/(geschmack|aroma|flavou?r|touch|zitron|limett|lemon|orange|apfel|frucht|fruit|beere|berry|minze|gurke|ingwer|holunder|pfirsich|mango|kirsch|vitamin|tonic)/.test(h)) heavy=false;
  if(heavy&&cat&&["protdairy","dairy","kefir","cheese"].includes(cat.id)&&su<6&&sa2<(cat.id==="cheese"?4.5:2)
     &&!/(frucht|erdbeer|himbeer|kirsch|pfirsich|mango|vanill|schoko|choco|karamell|caramel|nuss|stracciatella|light|zero|leicht|schmelz|zubereitung|scheiblett|streich|creme|dessert|pudding|drink|shake|protein|aroma|geschmack)/.test(h)) heavy=false;
  // Wasser-Art: Wasser mit Geschmack oder etwas Saft (nicht Limo, Eistee, Cola) – für die Zucker-Abstufung bei Getränken
  const aq=!!cat&&["water","softdrink"].includes(cat.id)&&(cat0==="water"||bc==="water"||drinkLike||/(wasser(?!melone)|\bwater\b|\beau\b|acqua|agua|mineral)/.test(h))&&!R_LIMO.test(h);
  return {cat,nut,heavy,nova,h,words,aq};
}
// Lebensmittel aus dem Bundeslebensmittelschlüssel: Der Code (erster Buchstabe = Hauptgruppe) sagt sicher, worum es geht.
// Er überstimmt die Erkennung am Namen, wenn die nicht zur Gruppe passt (z. B. „Nektarine“ ist kein Nektar, „Apfelwein“ kein Obst).
const BLS_OK={ // Gruppe: erlaubte Arten aus der Namens-Erkennung
  B:"wholewheat refined", C:"wholewheat refined pseudograin rice cereal oats ricecake plantmilk ersatz chips", D:"refined chips", E:"wholewheat refined", F:"fruit juice berries driedfruit nectar vitc banana avocado spice",
  G:"veg skinveg vegjuice fermentedveg soy legume", H:"nuts legume soy ersatz plantmilk peanut coconut", K:"potato sweetpotato fastfood refined veg", M:"dairy kefir protdairy cheese ersatz", N:"softdrink juice nectar coffee coffeemilk tea water", P:"alcohol",
  Q:"margarine seedoil goodfat butter coconut sauce", R:"spice sauce", S:"sugar darkchoc honey", T:"leanfish fattyfish", U:"redmeat processedmeat", V:"poultry organ redmeat", W:"processedmeat ersatz",
  X:"veg skinveg legume potato sweetpotato rice oats egg fermentedveg leanfish fattyfish poultry redmeat organ broth", Y:"veg skinveg legume potato sweetpotato rice egg leanfish fattyfish poultry redmeat organ broth" };
const BLS_PROC=new Set(["softdrink","nectar","sweets","chips","fastfood","readymeal","ersatz","margarine","cereal","processedmeat"]);
function rBls(item,r){
  const L=String(item.code||"")[0], S=String(item.code||"").slice(0,2), h=NORM(item.name||""), t=re=>re.test(h), was=r.cat?r.cat.id:"", nut=r.nut; if(!BLS_OK[L]) return r;
  let id=BLS_OK[L].split(" ").includes(was)?was:"";
  if(L==="B") id=id||(t(/vollkorn|pumpernickel|schrot|knacke/)?"wholewheat":"refined");
  else if(L==="C"){ if(t(/fleischersatz|seitan/)) id="ersatz"; else if(t(/waffel/)) id=t(/schoko/)?"sweets":"ricecake"; else if(t(/muslimischung|musli |getreideflakes|cerealien|cornflakes/)) id=t(/cornflakes/)&&t(/ungesusst/)?"refined":t(/ungesusst/)?"oats":t(/schoko/)?"sweets":"cereal"; else if(t(/schokolade/)) id="sweets"; else if(t(/^reis|wildreis/)) id="rice"; else if(!id||id==="refined"&&t(/ganzes korn|vollkorn/)) id=t(/ganzes korn|vollkorn|schrot|grutze|flocken|kleie|keim|bulgur|^mais (roh|gekocht)|grunkern/)?"wholewheat":"refined"; }
  else if(L==="D"){ if(t(/kase|schinken|speck|zwiebel|pizza|quiche|pastete|wurst|fleisch/)&&!t(/kuchen|torte|sahnetorte|quarkta|susse?/)) id="readymeal"; else if(t(/cracker|salzstange|salzbrezel|flips|chips/)) id="chips"; else if(t(/zwieback|croissant|laugen/)&&!t(/schoko|nougat|pudding|marzipan|gefullt|uberzug|suss/)) id="refined"; else id="sweets"; }
  else if(L==="E") id=t(/(hahnen|huhner|enten|ganse|wachtel|puten)ei\b|\bei\b|eigelb|eiklar|vollei/)?"egg":t(/ravioli|tortellini|maultasche|fullung/)?"mixedmeal":t(/vollkorn/)?"wholewheat":"refined";
  else if(L==="F") id=t(/frittiert/)?"chips":t(/gezuckert|mit einer zuckerart|fruchtsosse|fruchtschnitte|riegel/)?"sweets":t(/nussmus/)?"nuts":t(/getrocknet/)?"driedfruit":t(/in fruchtsaft|eigenen saft/)?(["berries","vitc"].includes(id)?id:"fruit"):t(/nektar\b/)&&!t(/nektarine/)?"nectar":id==="spice"&&!t(/zitron|limett/)?"fruit":id||(t(/saft\b|saft /)?"juice":"fruit");
  else if(L==="G") id=t(/rostzwiebel/)?"chips":t(/saft/)&&!t(/eigenen saft/)?"vegjuice":t(/suppe/)?(t(/instant|pulver/)?"readymeal":"mixedmeal"):t(/aufstrich/)?"sauce":t(/gulasch|sahne|rahm|kuchenfertig/)?"mixedmeal":id||"veg";
  else if(L==="H") id=t(/glasnudel/)?"refined":t(/teigmantel/)?"chips":t(/oliven|sprossen|keimling/)?"veg":t(/aufstrich|sonnenblumenkernauf/)?"sauce":t(/kastanie|marone/)?"potato":t(/kokoswasser/)?"water":t(/bolognese|bratling/)?"ersatz":id||(t(/bohne|erbse|linse|lupine|hulsenfr/)?"legume":t(/soja|tofu/)?"soy":t(/wurst|aufschnitt|schnitzel|vegan/)?"ersatz":t(/erdnuss/)?"peanut":"nuts");
  else if(L==="K") id=S==="K7"?"veg":t(/chips|kartoffelsticks/)?"chips":S==="K8"||t(/taschen/)?"readymeal":S==="K3"||t(/pommes|kroketten|puffer|rosti|frittiert/)?"fastfood":t(/starke|gnocchi|mehl|tapioka/)?"refined":t(/batate|susskartoffel/)?"sweetpotato":"potato";
  else if(L==="M") id="M0M3M4M5M6".includes(S)?"cheese":t(/pflanzlich/)?"ersatz":t(/gezuckert|pudding|dessert|creme.*gesusst/)?"sweets":id||"dairy";
  else if(L==="N") id=t(/mit alkohol|mit rum|weinbrand/)?"alcohol":S==="N1"?"water":S==="N3"?"softdrink":S==="N6"||S==="N7"?"tea":S==="N5"?(nut.su>25?"sweets":"coffee"):id||"softdrink";
  else if(L==="P") id=t(/alkoholfrei|0,0 %/)?"softdrink":"alcohol";
  else if(L==="Q") id=t(/mayonnaise|remoulade|salatcreme/)?"sauce":t(/mischfett|pflanzencreme|streichfett|gehartet/)?"margarine":t(/kasealternative/)?"ersatz":t(/tahin/)?"nuts":t(/(schmalz|talg|huhnerfett|entenfett|gansefett|lebertran)/)?"goodfat":id||"seedoil";
  else if(L==="R") id=t(/pudding|zitronat|orangeat/)?"sweets":t(/bouillon|bruhe/)?"readymeal":t(/tomatenmark|tomaten passiert/)?"skinveg":t(/aufstrich|ketchup/)?"sauce":id||"spice";
  else if(L==="S") id=t(/bitterschokolade/)&&t(/gefullt|creme|nougat/)?"sweets":t(/kakaomasse|kakaopulver/)?"darkchoc":t(/kraut/)?"sugar":id||"sweets";
  else if(L==="T") id=t(/paniert|backteig|stabchen|frikadelle/)?(t(/frittiert|stabchen/)?"fastfood":"readymeal"):nut.fa>=6&&!t(/ in ol/)?"fattyfish":id||"leanfish";
  else if(L==="U") id=t(/sosse|sauce/)?"sauce":t(/fond\b/)?"broth":t(/suppe/)?"mixedmeal":t(/hufte\/schinkenspeck/)&&!t(/pokel/)?"redmeat":t(/paniert/)?"readymeal":t(/frikadelle|hacksteak|klosschen/)?"mixedmeal":t(/pokel|speck|corned|schinken(?!speck\))/)?"processedmeat":"redmeat";
  else if(L==="V") id=t(/pastete|terrine|wurst/)?"processedmeat":t(/knodel|doner/)?"mixedmeal":t(/leber|herz|niere|lunge|hirn|bries|milz|zunge|magen|kutteln|innereien/)?"organ":t(/hahnchen|huhn|pute|\bente|wildente|gans|wachtel|taube|strauss|fasan|poularde|rebhuhn|kapaun/)?"poultry":"redmeat";
  else if(L==="W") id=id||"processedmeat";
  else { // X, Y: Gerichte. Süß oder herzhaft entscheiden Name und Zuckermenge zusammen
    const su=nut.su||0, kc=nut.kc||0, hb=h.replace(/hamburger (?=national|speck|hack|pann|art)|gaisburger|salzburger|gebraten/g," "), tb=re=>re.test(hb);
    const herz=tb(/pesto|toast|schwein|rind|fleisch|schinken|speck|zwiebel|salami|\bpute|braten\b|hahnchen|huhn|fisch|lachs|garnele|krabbe|spinat|guacamole|leberp|pumpernickel|bratkartoffel|kartoffelpudding|kasepudding|ketchup/);
    if(tb(/doner|burger|pizza|pommes|currywurst|hot ?dog|langos/)) id="fastfood";
    else if(tb(/leberpastete/)) id="processedmeat";
    else if(tb(/guacamole/)) id="avocado";
    else if(tb(/mousselinesauce|barbecu|grillsauce|teufelssauce|cumberlandsauce|preiselbeersauce|dressing mit|marinade, salatsauce/)) id="sauce";
    else if(tb(/kompott|mus\b|mus (mit|ungesusst|roh)|apfelmus|fruchtsalat|obstsalat|fruchtmischung|im sud gekocht|carpaccio/)&&!tb(/milch|quark|joghurt|musli|flocken|brei|pudding|klosse|getrank|kartoffel|auflauf/)&&su<=(t(/ungesusst|sussstoff|apfelmus|\broh\b|im sud|carpaccio/)?13:9)&&!t(/ mit (rum|weisswein|rosinen und rum)/)&&kc<=75&&kc>0&&(nut.fa||0)<1&&(nut.pr||0)<1.6) id="fruit";
    else if(tb(/^\S*(quark|joghurt|milch)(?= |$)/)&&su>=5&&(nut.pr||0)>=2) id="dairy";
    else if(tb(/porridge|haferflocken|hirsebrei|frischkornbrei/)&&su<8.5) id="mixedmeal";
    else if(su>=7&&!herz&&!["veg","skinveg","legume"].includes(id)&&!tb(/musli|cornflakes|salat/)) id="sweets";
    else if(tb(/spinatauflauf|kartoffelpudding|pumpernickel|bratkartoffeln gesusst/)) id="mixedmeal";
    else if(tb(/paniert|frittiert|backteig/)&&kc>0&&kc<120) id="mixedmeal";
    else if(t(/wurst|wurstchen|leberkas|fleischkase/)&&!t(/eintopf|suppe|auflauf|salat mit/)) id="processedmeat";
    else if(t(/(creme\b|(?:^|[^r])eis\b|pudding|dessert|kompott|rote grutze|strudel|schmarr|milchreis|griessbrei|mousse|gesusst|eisbecher|fruchtkaltschale|gelee\b|konfiture|vanillesauce|vanillesosse|quarkspeise|gezuckert|zuckerreduziert|schokolad|zucker und zimt|zuckerart|karthauser|arme ritter|obstsalat|charlotte|sorbet)/)&&!t(/ungesusst|fleisch|fisch|lachs|salatcreme|salzig|kasepudding|schinken|salami|\bpute|\bente\b|\bgans\b|braten\b|hahnchen|wild(?!beer)|cremesuppe|(?:kase|krauter|pilz)creme|obstsalat(?!.*(zucker|sahne))/)) id=t(/musli/)?"cereal":"sweets";
    else if(t(/paniert|frittiert|ausbackteig|backteig/)) id="fastfood";
    else if(t(/sauce|sosse|suppe|eintopf|auflauf|gratin|gulasch|ragout|frikassee|salat|mit |gefullt|belegt|kloss|knodel|pfannkuchen|teigwaren|nudel/)&&!t(/\(mit fett und salz\)$/)) id=t(/salat/)&&!t(/teigwaren|nudel|mayonnaise/)&&["veg","skinveg","legume"].includes(id)?id:"mixedmeal";
    else if(id==="egg"&&!t(/\bei\b|eier|\bruhrei|spiegelei|omelett/)) id="leanfish";
    else if(id==="legume"&&t(/plinsen/)) id="mixedmeal";
    else id=id||"mixedmeal"; }
  const cat=R_BYID[id]; return cat?Object.assign({},r,{cat,heavy:BLS_PROC.has(id),aq:id==="water"?r.aq:false}):r;
}
let R_MICRO_HIT=null;
// Diät aus dem Fragebogen (alte Antworten werden umgedeutet)
function rDiet(){ const s=(state.coach.answers.gesundheit||{}).stil; return ({Alles:"Nichts Bestimmtes","Wenig Fleisch":"Ausgewogen"})[s]||s||"Nichts Bestimmtes"; }
function glu0(id,item,h){ return ["wholewheat","refined"].includes(id)&&!/(\bmais|maisst|corn|\breis|rice|kartoffel|potato|buchweizen|hirse|quinoa|tapioka|amaranth)/.test(h)||foodHas(item,"glu")&&!/glutenfrei/.test(h); }
// Alle vier Ziele auf einmal (für "Deine Ziele" in der Detailansicht)
function scoreAllGoals(item){ const o={}; R_GOALS.forEach(g=>o[g]=scoreFood(item,g).score); return o; }
// Supplements aus der Datenbank (Kapseln, Pulver, Brausetabletten) wie im Supplement-Bereich bewerten, nicht wie Essen
function rSupKind(item,h,cat){
  const pr=+item.protein||0, su=+item.sugar||0;
  if(/(saft|nektar|drink|getrank|water|wasser|schorle|limo|bonbon|riegel|joghurt|musli|tee |smoothie|mineral|kaugummi|sirup|sirop|capri|traubenzucker|dextro|pudding|dessert|quark|skyr|\beis\b|creme|cream)/.test(h)) return null;
  if(su>=50) return null;   // überwiegend Zucker: wie eine Süßigkeit bewerten, nicht wie ein Supplement
  if(cat&&cat.id==="whey"&&pr>=50) return "whey";
  // Getränke mit "Multivitamin", "Magnesium" o. Ä. im Namen sind Getränke, keine Supplements (außer Brausetabletten)
  if(cat&&["juice","nectar","softdrink","water","vegjuice","alcohol","tea","coffee","dairy","kefir","coffeemilk"].includes(cat.id)&&!/(kapsel|tablette|tabl|caps|pulver|powder|sticks)/.test(h)) return null;
  if(/(kreatin|creatin)/.test(h)) return "crea";
  if(/(kollagen|collagen)/.test(h)&&(pr>=60||+item.kcal<50)) return "col";
  if(/(vitamin ?d|vit\.? ?d3|( |^)d3( |$))/.test(h)) return "d3";
  if(/omega ?-?3/.test(h)&&/(kapsel|caps|softgel|krill|algen|fischol|epa|dha|vegan|tabl)/.test(h)) return "o3";
  if(/magnesium/.test(h)) return "mg";
  if(/(( |^)b ?12( |$)|vitamin b)/.test(h)) return "b12";
  if(/(multivitamin|vitamin [ace]( |$)|( |^)zink|selen|eisen ?tabl|calcium ?tabl|kapseln|tabletten|brausetabl|elektrolyt|nahrungserganzung)/.test(h)&&su<30) return "gen";
  return null;
}
// Emoji für Supplements aus der Datenbank (sonst sieht die Liste leer aus)
const R_SUP_EMO={crea:"💪",whey:"🥛",col:"✨",d3:"☀️",o3:"🐟",mg:"🌙",b12:"🌱",gen:"💊"};
// Passendes Bild zur erkannten Art (statt überall einer Kiste)
const R_CAT_EMO={alcohol:"🍺",softdrink:"🥤",vegjuice:"🥕",nectar:"🧃",juice:"🧃",plantmilk:"🥛",ersatz:"🌱",proteinbar:"🍫",whey:"🥛",darkchoc:"🍫",ricecake:"🍘",sugar:"🍬",sweets:"🍬",cereal:"🥣",chips:"🍟",fastfood:"🍔",readymeal:"🍱",mixedmeal:"🍲",sauce:"🫙",margarine:"🧈",seedoil:"🫗",coconut:"🥥",goodfat:"🫒",peanut:"🥜",butter:"🧈",processedmeat:"🥓",broth:"🍲",organ:"🥩",fattyfish:"🐟",leanfish:"🐟",poultry:"🍗",redmeat:"🥩",soy:"🌱",protdairy:"🥛",kefir:"🥛",dairy:"🥛",cheese:"🧀",egg:"🥚",avocado:"🥑",nuts:"🌰",legume:"🫘",fermentedveg:"🥬",sweetpotato:"🍠",potato:"🥔",oats:"🌾",rice:"🍚",pseudograin:"🌾",wholewheat:"🍞",refined:"🥖",driedfruit:"🍇",berries:"🫐",banana:"🍌",vitc:"🍊",fruit:"🍎",skinveg:"🥕",veg:"🥦",honey:"🍯",coffeemilk:"☕",coffee:"☕",tea:"🍵",spice:"🧂",water:"💧"};
function catEmoji(item){ try{ const c=rClassify(item).cat; return c&&R_CAT_EMO[c.id]||null; }catch(e){ return null; } }
function supEmoji(item){ const k=rSupKind(item," "+NORM(item.name||"")+" ",null); return k?R_SUP_EMO[k]:null; }
function rSupFood(item,kind,g,h){
  const r=supScore(kind,g), good=[...r.good], bad=[...r.bad]; let sc=r.score;
  const su=+item.sugar||0;
  // Pflanzliches Proteinpulver enthält kein Milcheiweiß: Molke-Hinweis passt nicht
  if(kind==="whey"&&/(vegan|pflanzlich|erbse|pea |soja|reisprotein|plant)/.test(h)){ for(let i=bad.length-1;i>=0;i--) if(/milcheiweiß|molke/i.test(bad[i])) bad.splice(i,1); if(g==="skin") bad.unshift("Isoliertes Pulver mit Zusätzen"); }
  if(su>=20){ sc-=12; bad.unshift("Als Gummi/Pulver mit viel Zucker"); }
  else if(/(brausetabl|zero|sussstoff|sucralose|aspartam)/.test(h)){ sc-=4; bad.push("Oft mit Süßstoffen"); }
  return { score:Math.max(40,Math.min(99,Math.round(sc))), good:good.slice(0,3), bad:bad.slice(0,3), reasons:[r.why], notes:r.notes||[] };
}
// Grundregel: Mehr Zucker darf ein Produkt nie besser machen. Bei Grenzfällen kippt sonst die Art-Erkennung über die Nährwerte
// (z. B. Butterkeks: bis 8 g Zucker „Chips“ → 10, mit 12 g „nicht erkannt“ → 39, mit 20 g „Süßigkeit“ → 25).
// Gegenprobe: dasselbe Produkt mit weniger Zucker (feste Stufen bis 0 g). Ist eine Variante schlechter bewertet, gilt ihr Wert.
// Bei Lebensmitteln, deren Zucker natürlich dazugehört (Obst, Honig, Milch …), zählt nur ein Wechsel in eine ganz andere Art.
const R_SUGAR_STEPS=[0,5,10,14,20,30,45,65];
// Zuckergetränke (Wasser mit Geschmack, Limo, Eistee): Obergrenze je Ziel nach Zucker pro 100 ml, stetig fallend.
// Stützpunkte: bis 0,5 g gilt als „zuckerfrei“, bis 2,5 g als „zuckerarm“ (EU-Verordnung 1924/2006),
// 5 und 8 g sind die Stufen der britischen Zuckersteuer, ab ca. 11 g normale Limo.
// 0,5 l mit 5 g/100 ml = 25 g Zucker – so viel, wie die WHO höchstens pro Tag an freiem Zucker empfiehlt (ideal unter 5 % der Energie).
const R_DRINK_SU=[[0.5,[100,100,100,100]],[1,[62,66,62,62]],[2.5,[44,48,42,44]],[5,[26,30,24,26]],[8,[14,15,11,14]],[11,[10,8,6,10]]];
function rDrinkSu(su,gi){ const T=R_DRINK_SU; if(su<=T[0][0]) return T[0][1][gi];
  for(let i=1;i<T.length;i++) if(su<=T[i][0]){ const a=T[i-1], b=T[i], k=(su-a[0])/(b[0]-a[0]); return a[1][gi]+k*(b[1][gi]-a[1][gi]); }
  return T[T.length-1][1][gi]; }
const R_LIMO=/(cola|limo|lemonade|eistee|ice ?tea|\btea\b|\btee\b|energy|tonic|bitter|ginger|\bmate\b|brause|spezi|sprite|fanta|7 ?up|schweppes|\bsoda\b|isoton|sportgetrank)/;
const R_NATSUGAR=new Set([...R_FRUITY,"veg","skinveg","dairy","kefir","protdairy","sugar","sweetpotato"]);
// Fehlen bei einem Datenbank-Produkt Zucker oder Salz, gibt es keinen Score (statt zu schätzen).
// Ausnahme: kaum Kohlenhydrate (≤ 0,5 g) – dann ist auch der Zucker sicher ≤ 0,5 g.
// Gleiches gilt für selbst angelegte Lebensmittel: Was nicht eingetragen wurde, wird nicht als 0 gewertet.
// ── Unstimmige Werte ──────────────────────────────────────────────
// Offensichtlich falsche Angaben (Tippfehler, Werte pro Portion statt pro 100 g, Natrium statt Salz, fehlende Kalorien):
// Dann gibt es keinen Score und das Produkt lässt sich erst eintragen, wenn die Werte mit der Packung bestätigt
// oder korrigiert wurden. Geschätzt wird nichts.
const R_IMPL_TXT={zero:"Alle Nährwerte stehen auf 0",kcal:"Kalorien passen nicht zu Eiweiß, Kohlenhydraten und Fett",amount:"Mengen sind unmöglich (z. B. mehr Zucker als Kohlenhydrate)",water:"Wasser hat keine Kalorien",salt:"Salz ist ungewöhnlich hoch für diese Art Lebensmittel",portion:"Kalorien sind viel zu niedrig – vermutlich pro Portion statt pro 100 g angegeben",dup:"Dieses Produkt steht mit anderen Werten noch einmal in der Datenbank"};
const R_ZERO_OK=/(special t|schale|\bstill\b|\bmedium\b|naturell|spritzig|perlig|flavdrop|drops|\b0 ?%|\btang\b|wasser|water|\beau\b|acqua|agua|mineral|qulle|brunnen|sprudel|pellegrino|perrier|tee|\btea\b|\bthe\b|infusion|tisane|kaffee|coffee|\bcafe\b|espresso|zero|light|diet|null zucker|sussstoff|sweetener|edulcorant|stevia|sukrin|salz|salt|\bsel\b|\bsale\b|\btuz\b|essig|vinegar|vinaigre|aceto|gewurz|aroma|arome|extrakt|extract|essenz|sirup|syrup|sirop|konzentrat|concentre|hefe|levure|backpulver|natron|gelatine|agar|pfeffer|pepper|zimt|krauter|herbes|soda|kaugummi|gum|kohlensaure|eis wurfel|ice cube)/;
const R_POLYOL=/(kaugummi|chewing|\bgum\b|mint|bonbon|drops|pastill|lutsch|mentos|ricola|wrigley|airwaves|orbit|\bextra\b|\bv6\b|tic tac|eukal|fisherman|dentyne|hollywood|stimorol|bez secera|zuckerfrei|zucker frei|sugar ?free|sans sucre|senza zucchero|sin azucar|sukkerfri|suikervrij|sockerfri|ohne zucker|no sugar|no added sugar|polyol|xylit|erythrit|maltit|isomalt|sorbit|stevia|allulose|ballaststoff|fiber|fibre|\blight\b|\bzero\b|protein|eiweiss)/;
const R_ALC=/(\bbier\b|\bbeer|biere|birra|cerveza|\bwein\b|wine|\bvin\b|vino|likor|liquur|schnaps|vodka|wodka|whisk|\brum\b|\bgin\b|sekt|prosecco|champagner|cider|cidre|alkohol|alcohol|spritz|aperol|amaretto|cognac|brandy|tequila|soju|burgunder|riesling|rosso|\brose\b|bianco|\bblanc\b|rouge|merlot|cabernet|chardonnay|sauvignon|pinot|\bcava\b|freixenet|tempranillo|rioja|chianti|primitivo|lambrusco|dornfelder|silvaner|trollinger|montepulciano|sangiovese|syrah|shiraz|malbec|zinfandel|vinho|spumante|\bbrut\b|secco|glühwein|gluhwein)/;
// Salz-Obergrenze je Art (g pro 100 g): darüber ist es fast immer ein Fehler (oft Natrium in mg als g oder Komma verrutscht)
const R_SALT_MAX={cheese:7,protdairy:3,dairy:2.5,veg:4,skinveg:4,legume:4,fruit:1.5,berries:1.5,banana:1.5,vitc:1.5,driedfruit:2,poultry:5,leanmeat:5,redmeat:5,leanfish:6,fattyfish:8,egg:3,oats:2,wholewheat:4,refined:5,ricecake:4,potato:4,rice:4,nuts:6,coconut:3,cereal:3.5,sweets:4,darkchoc:2,juice:1,plantmilk:1.5,whey:4,honey:1,sugar:2};
const R_SALT_OK=/(aroma|lauge|kandisin|sussstoff|sweetener|lakritz|salmiak|licorice|liquorice|\bdrop\b|marinade|peperoni|antipasti|eingelegt|bratensaft|\bjus\b|creme|aufstrich|spread|salz|salt|salted|gesalzen|sale |sel |pokel|feta|halloumi|roqufort|gorgonzola|parmesan|parmigiano|pecorino|grana|kapern|oliven|olive|sardell|anchov|hering|matjes|stockfisch|bacalao|baccala|kaviar|caviar|rogen|surimi|lake|brine|miso|kimchi|saurkraut|gurke|pickle|instant|bruhe|bouillon|suppe|soup|pulver|powder|seasoning|gewurz|wurz|rub|chips|cracker|brezel|bretzel|pretzel|salzstange|laugen|jerky|beef jerky|biltong|trocken|dried|getrocknet|serrano|parma|prosciutto|bresaola|bundner|schinken|ham|speck|bacon|salami|chorizo|nuss mix|edamame|algen|seaweed|nori|kombu|wakame|furikake|tapenade|pesto|paste|dip|sauce|sosse)/;
// Mindest-Kalorien je Art (kcal pro 100 g): darunter sind die Werte meist pro Portion angegeben
const R_KCAL_MIN={nuts:350,peanut:350,seedoil:700,goodfat:700,honey:200};
const R_KCAL_MIN_OK=/(rama|culinesse|braten|margarine|streich|geramont|kase|cheese|filegro|filet|fisch|backtaler|\bring\b|butter|vinaigre|vinegar|essig|balsam|\btea\b|\btee\b|baur|kapsel|capsule|1000|mehl|flour|farine|brot|bread|\bpain\b|rolle|\bepi\b|drink|milch|milk|lait|latte|leche|joghurt|yog|eis\b|ice|glace|creme|cream|mousse|aufstrich|spread|tartiner|protein|riegel|\bbar\b|light|leicht|halbfett|reduziert|reduced|reduite|allege|dressing|spray|sirup|syrup|mix|snack|musli|musli|granola|kerne in|gesalzen in|sauce|pesto|paste|marinade|honig senf|senf|mustard|in ol|im ol|getrocknet|gekocht|cooked)/;
let R_DUP=null;
function rDupIndex(){
  if(R_DUP||typeof FOODDB==="undefined"||!FOODDB.ok) return R_DUP;
  const m=new Map(); R_DUP=new Map();
  FOODDB.rows.forEach(r=>{ const k=NORM(r[1]||"")+"|"+NORM(r[2]||""); (m.get(k)||m.set(k,[]).get(k)).push(r); });
  m.forEach(list=>{ if(list.length<2) return; for(const a of list) for(const b of list){ if(a===b) continue; const d=Math.abs(a[3]-b[3]); if(d>Math.max(40,0.3*Math.max(a[3],b[3]))){ const o=R_DUP.get(String(a[0]))||[]; o.push(Math.round(b[3])); R_DUP.set(String(a[0]),o); } } });
  return R_DUP;
}
function rImplSig(it){ return [it.kcal,it.protein,it.carbs,it.fat,it.sugar,it.salt].map(v=>v==null||v===""?"":+v).join("|"); }
function rImplausible(item){
  if(!item||item.type!=="custom"||item.hidden||item.src==="bls") return [];
  if(item.ok&&item.ok===rImplSig(item)) return [];       // vom Nutzer mit der Packung bestätigt
  const num=v=>+v||0, k=num(item.kcal), p=num(item.protein), c=num(item.carbs), f=num(item.fat), fi=num(item.fiber), sa=item.salt==null||item.salt===""?null:+item.salt, su=item.sugar==null||item.sugar===""?null:+item.sugar, sat=item.sat==null||item.sat===""?null:+item.sat;
  const h=" "+NORM((item.name||"")+" "+(item.brand||""))+" ", out=[];
  let id=null; try{ const C=rClassify(item); id=C.cat&&C.cat.id; }catch(e){}
  if(k===0&&p===0&&c===0&&f===0) return !id||["water","softdrink","tea","coffee","spice","sugar","alcohol","sauce","broth"].includes(id)||/(gemahlen|ground|pulver|powder|granuliert|rosenscharf|edelsuss|hot sauce|chili sauce|picante|bouillon|bruhe|fenchel)/.test(h)||R_ZERO_OK.test(h)?[]:["zero"];
  if(p+c+f>102||su!=null&&su>c+1||sat!=null&&sat>f+1||sa!=null&&sa>100) out.push("amount");
  const calc=4*p+4*c+9*f+(item.fibIn?0:2*fi), alc=R_ALC.test(h)&&!/(alkoholfrei|alcohol free|sans alcool|analcol|0,0|0\.0)/.test(h);
  const sweet=/(erythrit|stevia|sussstoff|sweetener|edulcorant|sucralose|allulose|xylit|birkenzucker|sukrin|aspartam|zuckerersatz)/.test(h);
  if(!alc&&!sweet&&!["coffee","tea"].includes(id)&&!/(extrakt|extract|essenz)/.test(h)){
    const near=Math.abs(k-calc)<=Math.max(40,0.25*Math.max(k,calc));
    // Zuckeralkohole/Ballaststoffe haben weniger Kalorien als Zucker: weniger kcal als berechnet ist dort normal
    const lowOk=k<calc&&R_POLYOL.test(h)&&k>=0.35*calc&&k>=4*p+9*f*0.9-10;
    if(!near&&!lowOk&&(k>0||calc>=20)) out.push("kcal");
  }
  // Bier, Wein: So viele Kalorien haben 100 ml nie (Wert für die ganze Flasche eingetragen)
  if(alc&&calc<k*0.5&&(k>480||k>250&&!/(likor|liqueur|schnaps|vodka|wodka|whisk|\brum\b|\bgin\b|cognac|brandy|tequila|amaretto|grappa|korn\b)/.test(h)||k>130&&/(\bbeer|\bbier|biere|birra|cerveza|\bpils)/.test(h))) out.push("kcal");
  const hn=" "+NORM(item.name||"")+" ";
  if(id==="water"&&/(wasser|water|\beau\b|acqua|agua|qulle|sprudel)/.test(hn)||/\b(mineralwasser|mineral water|eau minerale|acqua minerale|agua mineral|tafelwasser|qullwasser)\b/.test(hn)){ if(k>20&&!/(tonic|geschmack|flavou?r|aroma|zitrone|lemon|frucht|fruit|kastanie|chestnut|melone|melon|kresse|\bin\b|\ben\b|\bim\b|\bmit\b)/.test(hn)) out.push("water"); }
  // Lachsersatz (Seelachs in Öl) ist stark gesalzen: dort bis 8,5 g erlaubt
  if(sa!=null&&R_SALT_MAX[id]!=null&&sa>R_SALT_MAX[id]+(id==="leanfish"&&f>=15?2.5:0)&&!R_SALT_OK.test(h)) out.push("salt");
  if(R_KCAL_MIN[id]&&k<R_KCAL_MIN[id]&&k>=10&&p<30&&!R_KCAL_MIN_OK.test(h)) out.push("portion");
  return [...new Set(out)];
}
// Gleiches Produkt (Name + Marke) steht mit deutlich anderen Kalorien noch einmal in der Datenbank:
// oft zwei Sorten (Pulver/fertig, Magerstufe/Sahnestufe), manchmal ein Tippfehler. Nur Hinweis, kein Sperren.
function rDupKcal(item){ if(!item||!String(item.id).startsWith("db-")||item.fix) return null; const d=rDupIndex(); return d&&d.get(String(item.bc||String(item.id).slice(3)))||null; }
function rImplTxt(list){ return (list||[]).map(x=>R_IMPL_TXT[x]||x); }
function rMissing(item){
  if(!item||item.type==="sup") return [];
  if(item.src!=="off"&&item.type!=="custom") return [];   // Basisdaten der App sind vollständig
  const no=v=>v==null||v===""||!Number.isFinite(+v), m=[];
  if(no(item.sugar)&&(+item.carbs||0)>0.5) m.push("Zucker");
  if(no(item.salt)&&!rPureSup(item)) m.push("Salz");
  return m;
}
// Reines Supplement (Kapseln, Tabletten, Pulver wie Creatin): Salz spielt dort keine Rolle → auch ohne Salzwert bewerten.
// Streng: kaum Kalorien, kein Getränk, und das Wort muss klar auf ein Supplement deuten (nicht „Multivitaminsaft“).
function rPureSup(item){
  if(!item||!((+item.kcal||0)<20)||item.liquid===true) return false;
  const h=" "+NORM((item.name||"")+" "+(item.brand||""))+" ";
  if(/(saft|juice|nektar|drink|getrank|limo|schorle|wasser|water|tee |sirup|bonbon|gummi|riegel|bar |pudding|joghurt|kaffee|coffee|espresso|lungo|nespresso|sussstoff|sweetener|stevia|liquid)/.test(h)) return false;
  if(!/(kapsel|capsule|tablette|tablet|softgel|pulver|powder|creatin|kreatin|creapure|monohydrat|magnesium|zink|zinc|vitamin d|vit\.? d|d3|b12|omega.?3|fischol|algenol|ashwagandha|kollagen|collagen|elektrolyt)/.test(h)) return false;
  try{ return !!rSupKind(item,h,rClassify(item).cat); }catch(e){ return false; }
}
// Bewertung merken: hängt nur vom Produkt, vom Ziel und vom Profil/Fragebogen ab. Gleiche Eingaben → gleiche Bewertung,
// ohne alles neu zu rechnen (Tages-Score, Hautanalyse und Listen bewerten dieselben Lebensmittel sehr oft).
// Ausnahme: Produkte, die wie Supplements bewertet werden – die hängen auch vom heutigen Tag ab (z. B. Schlaf, Jahreszeit).
const R_SC=new Map(); let R_SUPHIT=false;
function scoreFood(item,goal){
  let key=null;
  try{ key=JSON.stringify(item)+"\u0001"+(goal||"")+"\u0001"+JSON.stringify(state.profile)+"\u0001"+JSON.stringify(state.coach.answers); }catch(e){}
  if(key){ const h=R_SC.get(key); if(h) return structuredClone(h); }
  R_SUPHIT=false;
  const out=scoreFoodNow(item,goal);
  if(key&&!R_SUPHIT){ try{ const c=structuredClone(out); if(R_SC.size>4000) R_SC.clear(); R_SC.set(key,c); }catch(e){} }
  return out;
}
function scoreFoodNow(item,goal){
  const impl=rImplausible(item);
  if(impl.length) return {score:null,noScore:true,missing:[],implaus:impl,good:[],bad:[],notes:[],perso:[],reasons:[]};
  const miss=rMissing(item);
  if(miss.length) return {score:null,noScore:true,missing:miss,good:[],bad:[],notes:[],perso:[],reasons:[]};
  // Produkt aus einem anderen Land, Name und Kategorie sagen nichts Sicheres: nicht raten (z. B. könnte reines Öl Oliven- oder Sonnenblumenöl sein)
  if(item.kat&&!rPureSup(item)&&!rClassify(item).cat) return {score:null,noScore:true,unkind:true,missing:[],good:[],bad:[],notes:[],perso:[],reasons:[]};
  const out=scoreFood1(item,goal);
  // Niedrige Zahl immer mit Grund (z. B. Dinkelwaffel mit 12 g Protein: „Kaum Protein“ passt nicht, „gepufft“ schon)
  if(out.score!=null&&out.score<50&&!(out.bad||[]).length&&item.type!=="sup"){ const c=rClassify(item).cat, w=((c&&c.x)||[]).find(t=>t&&!/^[~%]|protein/i.test(t)); if(w) out.bad=[w]; }
  // Ebenso eine gute Zahl: eine Stärke der Art nennen, die keiner Schwäche widerspricht
  if(out.score!=null&&out.score>=70&&!(out.good||[]).length&&item.type!=="sup"){ const c=rClassify(item).cat, bk=new Set((out.bad||[]).flatMap(rKeys)), w=((c&&c.g)||[]).find(t=>t&&!/^[~%]|protein|kalorien/i.test(t)&&!rKeys(t).some(k=>bk.has(k))); if(w) out.good=[w]; }
  // Was in der Datenbank fehlt, wird angezeigt statt geschätzt
  if(item.src==="off"){ const u=[]; if(!(+item.nova)&&!item.processed) u.push("Verarbeitungsgrad"); if(item.fiber==null||item.fiber==="") u.push("Ballaststoffe"); if(u.length) out.unknown=u; }
  return out;
}
function scoreFood1(item,goal){
  if(item.src==="off"&&(item.sugar==null||item.sugar==="")) item=Object.assign({},item,{sugar:+item.carbs||0});
  const su=+item.sugar;
  if(!(su>=0.5)||item.type==="sup") return scoreFood0(item,goal);
  const c0=rClassify(item).cat, nat0=!!(c0&&R_NATSUGAR.has(c0.id));
  // Wasser & Limo: schon ab 0,5 g mit dem gleichen Getränk ohne Zucker vergleichen (mehr Zucker nie besser, auch wenn die Art wechselt)
  const drk=!!c0&&["water","softdrink"].includes(c0.id);
  if(su<6&&!drk) return scoreFood0(item,goal);
  const cb=+item.carbs||0, kc=+item.kcal||0; let low=Infinity;
  // Feste Stufen (für alle Produkte gleich, dicht dort, wo die Erkennung kippt)
  for(const s2 of R_SUGAR_STEPS){ if(s2>su-2&&!(drk&&s2===0)) break;
    const d=su-s2, v=Object.assign({},item,{sugar:s2,carbs:Math.max(0,cb-d),kcal:Math.max(0,Math.round(kc-4*d))});
    // Natürlich süß (Obst, Milch …): nur zählen, wenn weniger Zucker eine ganz andere Art ergibt (z. B. Limo statt Obst)
    if(nat0){ const c=rClassify(v).cat; if(!c||R_NATSUGAR.has(c.id)) continue; }
    if(nat0&&v.kcal<=5) continue;   // Saft ganz ohne Zucker ist nur noch Wasser – kein sinnvoller Vergleich
    const r=scoreFood0(v,goal); low=Math.min(low,r.base!=null?r.base:r.score);
  }
  const out=scoreFood0(item,goal);
  // Verglichen wird ohne persönliche Anpassung; die eigene Anpassung des Produkts bleibt danach erhalten
  if(low<out.base-0.5){
    out.score=Math.max(5,Math.min(98,Math.round(low+(out.score-Math.round(out.base)))));
    if(!out.bad.length) out.bad.push(su>=12?"Viel Zucker ("+rG(su)+" g)":"Etwas Zucker ("+rG(su)+" g)");
    out.good=out.good.filter(t=>!/zucker/i.test(t));
  }
  return out;
}
function scoreFood0(item,goal){
  // Untergewicht (BMI < 18,5) mit Ziel Abnehmen: nicht nach „wenig Kalorien“ bewerten, sondern wie Energie (WHO-BMI-Klassen)
  const P0=state.profile||{}, g0=goal||P0.goal, bmi0=(+P0.weight||0)/Math.pow((+P0.height||170)/100,2);
  const g=g0==="lose"&&bmi0>0&&bmi0<18.5?"energy":g0, gi=Math.max(0,R_GOALS.indexOf(g));
  R_MICRO_HIT=null;
  const C=rClassify(item), cat=C.cat, nut=C.nut, heavy=C.heavy, nova=C.nova, h=C.h, words=C.words;
  // Verarbeitungsgrad unbekannt (Datenbank-Produkt ohne NOVA): nichts über Verarbeitung behaupten
  const novaUnk=item.src==="off"&&!nova&&!item.processed, NOPROC=/(naturbelassen|unverarbeitet)/i;
  const PROC="Stark verarbeitet mit Zusätzen";
  const supK=typeof supScore==="function"&&item.src!=="bls"?rSupKind(item,h,cat):null;
  if(supK){ R_SUPHIT=true; return rSupFood(item,supK,g,h); }
  const {kc,pr,cb,fa,su,fi,sa}=nut;
  const id=cat?cat.id:"", pros=[], cons=[];
  const good=(t,w)=>{ if(t&&!(novaUnk&&NOPROC.test(t))) pros.push({t,w}); }, bad=(t,w)=>{ if(t) cons.push({t,w}); };
  let score;
  const catTexts=(s,fn,w0)=>String(s||"").split("|").forEach((t,i)=>{
    if(!t) return; const p=t[0];
    if(p==="~"){ if(kc<300) return; t=t.slice(1); }
    else if(p==="+"){ if(pr<12) return; t=t.slice(1); }
    else if(p==="%"){ if(fa<10) return; t=t.slice(1); }
    fn(t,w0-i);
  });
  const aniFat=id==="goodfat"&&fa>=60&&/(ghee|butterschmalz|butter ?reinfett|schmalz|talg|clarified butter|tallow|\blard\b)/.test(h)&&!/(gans|goose|ente)/.test(h)&&!(+item.sat>0&&+item.sat/fa<0.35);
  // 1) Grundwert der Art (Wissen: naturbelassen, Primal, typische Mikronährstoffe)
  if(cat){
    // Tierische Kochfette (Butterschmalz, Talg, Schweineschmalz) sind überwiegend gesättigt: wie Butter und Kokosöl einordnen, nicht wie Olivenöl
    score=aniFat&&gi>1?[0,0,60,66][gi]:cat.b[gi];
    catTexts(aniFat&&gi>1?"Natürliches Fett zum Kochen":cat.g[gi],good,11); catTexts(aniFat&&gi>1?"Viel gesättigtes Fett – sparsam":cat.x[gi],bad,11);
  } else {
    const B={1:[66,68,70,66],2:[56,54,56,58],3:[50,48,46,50],4:[30,26,22,28]};
    score=(B[nova]||(item.processed?[34,30,24,30]:[52,52,52,52]))[gi];
    if(nova===1) good("Unverarbeitet",10);
    if(heavy) bad(PROC,12);
  }
  // 2) Nährwerte dieses einen Produkts: besser/schlechter als typisch für seine Art
  const N=rNutri(nut,id);
  if(N){
    const med=(R_MED[id||("_"+(nova||0))]||R_MED._0)[gi];
    // Gerichte: Zutaten unbekannt, deshalb vorsichtiger. Nicht erkannt: Nährwerte sind das Einzige, was wir wissen → stärker gewichten
    const lim=!cat?28:["mixedmeal","readymeal"].includes(id)?12:18;
    score+=Math.max(-lim,Math.min(lim,R_K[gi]*(N[gi]-med)));
  }
  // 3) Texte aus den echten Nährwerten
  const ps=kc>0?pr*4/kc:0, cs=kc>0?cb*4/kc:0, fs=kc>0?fa*9/kc:0, sr=cb>0?su/cb:0, fr=cb>0?fi/cb:0;
  const carbGood=cl(1-sr*1.4)*0.65+cl(fr*7)*0.35, fruity=R_FRUITY.includes(id)||["veg","skinveg"].includes(id)&&!heavy, drink=kc<8||["coffee","tea","water"].includes(id);
  // Lob für Protein/Carbs nur bei echtem Essen (kein "viel Protein" für Donuts)
  const highGI=["potato","rice","ricecake","refined"].includes(id)&&!/(vollkorn|basmati|parboiled|wildreis|naturreis|vollreis)/.test(h);   // Stärke, die schnell ins Blut geht
  const junk=["sweets","chips","fastfood","sugar","softdrink","cereal","alcohol","sauce","margarine","seedoil"].includes(id), realFood=!cat||cat.w, okFood=!junk&&!(heavy&&!cat);
  if(!drink){
    if(g==="muscle"){
      if(okFood){
        if(pr>=20&&ps>=0.35) good("Sehr viel Protein ("+rG(pr)+" g)",15);
        else if(ps>=0.4&&pr>=7) good("Viel Protein, wenig Kalorien",14);
        else if(pr>=12) good("Viel Protein ("+rG(pr)+" g)",11);
      }
      if(realFood&&cb>=15&&cs>=0.45&&carbGood>=0.6&&!highGI) good("Gute, langsame Carbs",9);
      if(pr<5&&kc>=20) bad("Wenig Protein ("+rG(pr)+" g)",10);
      else if(["mixedmeal","readymeal"].includes(id)&&ps<0.2&&kc>=60&&pr<10){ score-=6; bad("Wenig Protein für ein Hauptgericht",10); }
      if(fs>0.65&&pr>=5&&pr<15&&ps<0.2&&!R_GOODFAT.includes(id)) bad("Viel Fett, wenig Protein",9);
    } else if(g==="lose"){
      const liq=["juice","nectar","vegjuice","softdrink","plantmilk"].includes(id);
      if(kc<=60&&realFood&&!liq) good("Nur "+kc+" kcal pro 100 g",13);
      else if(kc<=120&&realFood&&!liq) good("Wenig Kalorien ("+kc+" kcal)",10);
      if(okFood&&ps>=0.4&&pr>=7) good("Viel Protein – macht satt",12);
      if(fi>=5) good("Viele Ballaststoffe – sättigt",9);
      if(kc>=400) bad("Sehr kalorienreich ("+kc+" kcal)",13);
      else if(kc>=250) bad("Kalorienreich ("+kc+" kcal)",9);
    } else if(g==="skin"){
      if(fi>=5&&cat&&cat.w) good("Ballaststoffquelle",6);
      if(cb>=20&&cs>0.55&&carbGood<0.45&&!fruity) bad("Schnelle Carbs lassen Blutzucker springen",10);
    } else {
      if(realFood&&cb>=15&&cs>=0.45&&carbGood>=0.6&&!highGI) good("Langsame Carbs – Energie über Stunden",12);
      if(fs>=0.5&&R_GOODFAT.includes(id)) good("Gesunde Fette – lange Energie",10);
      if(okFood&&pr>=10) good("Protein hält länger satt",7);
      if(cb>=20&&carbGood<0.4&&!fruity) bad("Schnelle Carbs, schnelles Tief",9);
    }
    if(su>=12&&id==="darkchoc") bad("Enthält Zucker ("+rG(su)+" g) – in Maßen",10);
    else if(su>=12&&!fruity) bad(("Viel Zucker ("+rG(su)+" g)")+(g==="skin"?" – kann Unreinheiten fördern":g==="energy"?" – danach Tief":""),13);
  }
  // 4) Mikronährstoffe einzelner Lebensmittel (nur bei naturbelassenen)
  if(cat&&(cat.w||["darkchoc","vegjuice","fermentedveg","nectar"].includes(id))&&!heavy){
    const GK=["m","l","s","e"][gi], TK="t"+GK, BK="b"+GK;
    // Bester Treffer: Hauptwort vor Bestimmungswort (Rinder„fond“ = Fond, nicht Rind)
    let hit=null, hs=0; for(const x of R_MICRO){ if(/seelachs/.test(h)&&x.k.includes("lachs")) continue; const v=Math.max(...x.k.map(k=>kwHit(h,words,k))); if(v>hs){ hs=v; hit=x; if(v===2) break; } }
    // Fruchtjoghurt oder Käse "mit Heidelbeere": Die Frucht ist nur Geschmack, ihre Vitamine zählen nicht
    if(hit&&["dairy","protdairy","kefir","cheese","butter"].includes(id)&&!hit.k.some(k=>/ziegen|schafs|feta|hirten|buffel|kefir/.test(k))) hit=null;
    if(aniFat) hit=null;   // Rindertalg ist reines Fett: Zink, Eisen und Vitamin B12 stecken im Fleisch
    R_MICRO_HIT=hit;
    if(hit){ score+=hit[GK]||0; if(hit[TK]) good(hit[TK],12.5); if(hit[BK]) bad(hit[BK],8); }
  }
  // 5) Sonderfälle innerhalb einer Art
  // Zero/Light: Beim Abnehmen zählen vor allem die Kalorien, deshalb im Mittelfeld (besser als mit Zucker, Wasser bleibt besser)
  // Alkoholfreies Bier: weder Süßstoffe noch Limo-Zucker, die Kohlenhydrate kommen aus dem Malz
  const afBier=id==="softdrink"&&su<6&&kc<=40&&/(bier|\bbeer|\bpils|weizen|weissbier|radler|lager)/.test(h)&&/(alkoholfrei|alcohol free|sans alcool|sin alcohol|analcol|alcoholvrij|0,0|0\.0)/.test(h);
  if(afBier){ pros.length=0; cons.length=0; score=[36,44,32,36][gi]-su*[1.5,2,2,2][gi];
    good("Wenig Kalorien ("+kc+" kcal)",11); bad("Wasser pur ist noch besser",11); if(su>=2.5) bad("Etwas Zucker ("+rG(su)+" g)",12); }
  else if(id==="softdrink"&&su<1){ const zero=kc<10; score+=[8,zero?47:18,8,6][gi]; cons.length=0;
    if(g==="lose"&&zero){ good("Kaum Kalorien – bremst das Abnehmen nicht",13); good("Besser als die Variante mit Zucker",12); bad("Wasser ist noch besser: ohne Süßstoffe & Zusätze",12); }
    else bad("Süßstoffe und Zusätze, keine Nährstoffe",12); }
  // Zucker in Wasser & Limo stufenweise: je mehr Zucker pro 100 ml, desto tiefer (Stützpunkte siehe R_DRINK_SU).
  // Wasser mit Geschmack: unter purem Wasser, aber über Limo. Limo & Eistee: nie besser als die Zero-Variante.
  // Nur wenn die Kalorien fast nur aus dem Zucker kommen (nicht bei Drinks mit Milch, Öl oder Pflanzendrink)
  const sweetDrink=!afBier&&(id==="water"||id==="softdrink")&&su>=0.5&&!(id==="softdrink"&&su<1)&&kc-4*su<10;
  if(sweetDrink){
    if(su<5){ pros.length=0; cons.length=0;   // ab 5 g bleiben die Limo-Texte („Etwas Zucker“, „Flüssige Kalorien …“)
      if(su<2.5){ good("Wenig Zucker ("+rG(su)+" g)",12); bad("Wasser pur ist noch besser",11); }
      else { good("Weniger Zucker als normale Limo",10); bad("Etwas Zucker ("+rG(su)+" g)",12); }
    } else if(su<8) bad("Etwas Zucker ("+rG(su)+" g)",13);
  }
  if(g==="lose"&&kc>0&&kc<=100&&su<10&&!["alcohol","softdrink","water","seedoil","goodfat","margarine","butter","juice","nectar"].includes(id)&&!/(\bol\b|rapsol|olivenol|\boil\b|huile|\bolio\b|\baceite)/.test(h)&&score<45){ score=45+(100-kc)/10; if(!pros.length) good("Wenig Kalorien ("+kc+" kcal)",10); }
  // Leichte Suppen, Soßen und Fertiggerichte: beim Abnehmen zählen vor allem die Kalorien
  if(["sauce","readymeal","mixedmeal"].includes(id)&&g==="lose"&&kc<=100&&kc>0){ good("Wenig Kalorien ("+kc+" kcal)",12); bad(su>=5?"Auf zugesetzten Zucker achten":sa>1.5?"":"Fertigprodukt: oft viel Salz & Zusätze",9); }
  if(["juice","nectar"].includes(id)&&g==="lose"&&kc<=25){ score+=15; good("Mit Wasser verdünnt: wenig Kalorien",12); bad("Wasser pur ist noch besser",9); }
  if(id==="plantmilk"&&kc<=40&&su<=1&&g==="lose"){ score+=15; good("Kaum Kalorien, kein Zucker",12); }
  if(id==="softdrink"&&/(energy|red bull|monster)/.test(h)&&g==="energy") bad("Viel Koffein, danach oft ein Tief",13);
  // Saft: Mikronährstoffe gegen Zucker abwägen. Smoothie (mit Fruchtfleisch) und Direktsaft besser, Konzentrat etwas schlechter
  // Honig: Imkerhonig/roh/kaltgeschleudert ist naturbelassener als Industrie-Mischhonig
  if(id==="honey"){
    if(/(imker|roh|raw|kaltgeschleudert|wabenhonig|waben|naturbelassen|regional|heimisch|deutscher honig|aus deutschland)/.test(h)){ score+=[3,3,6,4][gi]; good("Imkerhonig: roh & naturbelassen",12.5); }
    else if(/(eu-?landern|nicht-eu|mischung|aus eu)/.test(h)){ score-=[1,1,3,2][gi]; bad("Mischhonig: oft stark erhitzt",7); }
    if(/manuka/.test(h)){ score+=[1,1,5,2][gi]; good("Manuka-Honig",12); }
  }
  if(id==="juice"){
    if(/smoothie/.test(h)){ score+=[2,3,5,4][gi]; good("Mit Fruchtfleisch: mehr Ballaststoffe",9); for(let i=cons.length-1;i>=0;i--) if(/ballaststoff/i.test(cons[i].t)) cons.splice(i,1); }
    if(/(direktsaft|frisch gepresst|naturtrub|100 ?%|nfc)/.test(h)){ score+=[1,0,3,2][gi]; good("Direktsaft: mehr Vitamine",8); }
    else if(/konzentrat/.test(h)){ score-=[1,0,3,2][gi]; bad("Aus Konzentrat: weniger Vitamine",7); }
  }
  // Milchprodukte mit zugesetztem Zucker (Milch hat von Natur aus ca. 5 g): Fruchtjoghurt, Kakao, Fruchtquark
  // Gemüse mit zugesetztem Zucker (Apfelrotkohl, Gurkensalat dänische Art): Abzug wie bei Milchprodukten
  if(["veg","skinveg"].includes(id)&&su>9&&!/getrocknet|pulver/.test(h)&&!(su<20&&/(rote bete|rote beete|beet|karotte|mohre|carrot|kurbis|pumpkin|mais|corn|zwiebel|onion|paprika|erbse|susskartoffel)/.test(h))){ const z=Math.min(15,(su-8)*1.5); score-=[z,z,z*1.2,z][gi]; bad("Zugesetzter Zucker ("+rG(su)+" g)",12); }
  // Obst in Sirup oder gezuckert (Dose, tiefgekühlt): zugesetzter Zucker zählt wie bei Milchprodukten
  if(["fruit","berries","vitc","banana"].includes(id)&&su>=10&&/(sirup|syrup|sirop|gezuckert|gesusst)/.test(h)&&!/ungesusst|ungezuckert/.test(h)){ score-=16; bad("Zugesetzter Zucker ("+rG(su)+" g)",12); }
  if(["dairy","kefir","protdairy"].includes(id)&&su>6.5){ const z=Math.min(18,(su-6)*1.5); score-=[z,z,z*1.2,z][gi]; bad("Zugesetzter Zucker ("+rG(su)+" g)",12); }
  // Sahne, Frischkäse, Crème fraîche: viel Fett, wenig Protein – nicht wie Milch oder Joghurt bewerten
  // weicher Übergang bei 7–9 g Protein (sonst: 7,8 g → −16, 8,0 g → 0)
  // Saure Sahne, Schmand, Kaffeesahne: vor allem Fett, kaum Protein → nicht auf Milch-Niveau
  if(id==="dairy"&&kc<=150&&fa>=8&&pr<4){ score+=[-16,-10,-4,-8][gi]; bad(g==="muscle"?"Kaum Protein, vor allem Fett":"Vor allem Fett",11); }
  if(id==="dairy"&&kc>150&&fa*9/kc>0.6&&pr<9){ const k=cl((9-pr)/2); score+=[-16,-14,-6,-8][gi]*k; if(k>=0.5) bad(g==="lose"?"Viel Fett, viele Kalorien":"Viel Fett, wenig Protein",11); }
  // Pflanzliches Proteinpulver: kein Milcheiweiß, also auch kein Molke-Hinweis für die Haut
  if(id==="whey"&&/(vegan|pflanzlich|erbse|pea |soja|reisprotein|plant)/.test(h)){ const i=cons.findIndex(x=>/Molke/.test(x.t)); if(i>=0) cons.splice(i,1); if(g==="skin") bad("Isoliertes Pulver mit Zusätzen",9); }
  // Studienlage Haut: Trinkmilch (v. a. fettarme) hängt am deutlichsten mit Unreinheiten zusammen;
  // fermentierte Produkte (Joghurt, Kefir, Skyr, Quark) deutlich weniger. Vollfett ist naturbelassener.
  const ferm=id==="kefir"||id==="protdairy"||/(joghurt|jogurt|yog|yaourt|skyr|quark|kefir|dickmilch|ayran)/.test(h);
  // Fett-Regel nur für Trinkmilch (Studien betreffen Milch) – nicht für Sahne, Frischkäse, Schmand
  const milkDrink=!/(sahne|cream|frischkase|schmand|creme|mascarpone|ricotta|butter)/.test(h)&&(/(milch|milk|lait|latte)/.test(h)||kc<90);
  if((id==="dairy"||id==="kefir")&&!ferm&&milkDrink){
    const low=fa<2||/(fettarm|mager|entrahmt|0,1|0,3|1,5|light|leicht)/.test(h), full=!low&&(fa>=3||/(vollmilch|vollfett|3,5|3,8|4,0)/.test(h));
    if(full){ score+=[2,0,4,3][gi]; if(g!=="lose"&&!heavy) good(g==="skin"?"Vollfett: besser für die Haut als fettarm":"Vollfett: naturbelassener",g==="skin"?13:10); }
    else if(low){ score+=[-1,2,-6,-2][gi]; if(g==="skin") bad("Fettarme Milch: für die Haut am ungünstigsten",11); else if(g==="lose") good("Fettarm: weniger Kalorien",9); }
    if(g==="skin"&&!heavy) bad("Trinkmilch kann Unreinheiten fördern",10);
  }
  if((id==="dairy"||id==="kefir")&&ferm&&!heavy&&su<=6){ score+=[2,0,8,3][gi]; if(g==="skin") good("Fermentiert: für die Haut verträglicher als Milch",11); }
  // Naturbelassenes Lebensmittel, aber stark verarbeitet (z. B. Fruchtjoghurt mit Zusätzen)
  if(cat&&cat.w&&heavy){ score-=nova>=4?14:9; bad(PROC,14); }
  if(sa>1.5&&id!=="spice") { score-=Math.min(10,(sa-1.5)*4); bad((g==="skin"?"Viel Salz – kann aufschwemmen":"Viel Salz")+" ("+rG(sa)+" g)",9); }
  // Primal-Blick: Soja, Süßstoffe, Pflanzenöle im Namen
  if(!["soy","ersatz","sauce","plantmilk"].includes(id)&&/(soja|\bsoy\b)/.test(h)){ score-=8; bad("Enthält Soja – nicht naturbelassen",10); }
  // Süßstoff nur bei klaren Hinweisen ("ohne Zucker" oder "light" allein heißt nicht Süßstoff)
  if(heavy&&/(zero|sussstoff|sussungsmittel|sucralose|aspartam|acesulfam|steviol)/.test(h)&&!["softdrink","plantmilk"].includes(id)){ score-=4;
    if(su<5) good("Weniger Zucker als die normale Variante",8); bad("Ohne Süßstoffe wäre es noch besser",9); }
  if(!["seedoil","margarine"].includes(id)&&/(sonnenblumenol|rapsol|palmol|pflanzenol)/.test(h)){ score-=5; bad("Mit raffiniertem Pflanzenöl",8); }
  rateQuality(item,id,h,(v,t,w)=>{ score+=v; (v>0?good:bad)(t,w); });
  // Zuckerstufe für Wasser & Limo zuletzt, damit sie auch mit Abzügen (z. B. stark verarbeitet) gilt
  if(sweetDrink){ const t=rDrinkSu(su,gi);
    if(id==="water") score=Math.min(score,t);
    else if(C.aq) score=Math.max(score,t);
    else score=Math.max(score,Math.min(t,cat.b[gi]+[8,47,8,6][gi]-Math.min(3,2*su))); }   // knapp unter Zero
  score=rSoft(score);
  // 6) Persönliches aus dem Fragebogen – alles landet sichtbar unter „Für dich“ (mit Grund, woher es kommt)
  const ctx={aniFat,item,g,id,cat,heavy,nova,h,kc,pr,cb,fa,su,fi,sa,drink,okFood,junk,fruity,ps,highGI,novaUnk};
  const pers=rPersonal(ctx), notes=pers.notes;
  const preP=score; score+=pers.delta;
  rTextCheck(pros,cons,{kc,kcL:+item.kcal||0,pr,fa,su,cb,sa,saKnown:item.salt!=null&&item.salt!=="",fiber:item.fiber,h,id,heavy});
  if(pros.some(x=>/pro stück/i.test(x.t))) for(let i=cons.length-1;i>=0;i--) if(/kalorienreich/i.test(cons[i].t)) cons.splice(i,1);
  // 7) Immer mindestens zwei sachliche Gründe aus den echten Nährwerten
  const out=rFill(pros,cons,Math.min(98,score),ctx); out.notes=notes; out.perso=pers.list; if(pers.fits) out.fits=pers.fits;
  if(item.warn) out.warn=1;
  out.base=Math.max(5,Math.min(98,preP));   // ohne persönliche Anpassung (für die Zucker-Gegenprobe)
  // Kein Widerspruch zwischen „Für dich“ und allgemeinen Gründen
  const pk=new Set(pers.list.map(x=>rTopic(x.t)));
  out.good=out.good.filter(t=>!pk.has(rTopic(t))||!pers.list.some(x=>x.v<0&&rTopic(x.t)===rTopic(t)));
  out.bad=out.bad.filter(t=>!pk.has(rTopic(t))||!pers.list.some(x=>x.v>0&&rTopic(x.t)===rTopic(t)));
  return out;
}
// Persönliche Anpassung: jede Antwort im Fragebogen, die zum Lebensmittel passt, wirkt mit kleinem, begründetem Wert.
// Unverträglichkeiten wirken stark (Sicherheit). Alles andere zusammen höchstens −14 bis +10, damit die Zahl ehrlich bleibt.
// Samenöl (Sonnenblumen-, Raps-, Soja-, Maiskeim-, Distel-, Traubenkernöl …), nur am Namen und an der Art erkannt – Zutatenlisten gibt es hier nicht.
// 2 = steht im Namen, 1 = in dieser Art Produkt üblich, 0 = kein Hinweis (heißt nicht „frei davon“)
const R_SO=/(sonnen[ -]?blumen(kern)?|raps(kern)?|soja|mais(keim)?|distel|saflor|traubenkern|baumwollsaat|reiskeim|canola|rape ?seed|sunflower|soy ?bean|soya|corn|safflower|grape ?seed|cotton ?seed|rice bran|zonneblo(e)?m|raapzaad|koolzaad|druivenpit)[ -]?(ol(?!i[vo])|oil|olie)|huiles? (vegetales? )?(de |d.)?(tournesol|colza|soja|mais|carthame|pepins? de raisin)|olio (di )?(semi|girasole|colza|soia|mais|vinaccioli)|aceite (vegetal )?(de )?(girasol|colza|soja|maiz|semillas)/;
const R_SO_NOT=/\b(ohne|keine?|frei von|sans|without|no|senza|sin|zonder)\b[^,;()]{0,25}(ol|oil|olie|huile|olio|aceite)\b/;
function rSeedOil(item,id){
  const n=NORM(item.name||""); if(R_SO_NOT.test(n)) return 0;
  if(R_SO.test(n)) return 2;
  if(/oliv|avocado|kokos|coconut|butter(?!milch)|ghee|schmalz|talg|\bpalm/.test(n)) return id==="margarine"?1:0;
  if(id==="seedoil") return /pflanzen|vegeta|speise|brat|frit|plantaardig/.test(n)?1:2;
  if(/\bpommes\b/.test(n)) return /pommes frites/.test(n)||!/\b(de|des|aux|et|la|les) pommes|pommes (de|avec|sans|et)\b|compote|puree|\bjus\b/.test(n)?1:0;   // französisch „pommes“ = Äpfel
  return id==="margarine"||id==="chips"||id!=="cereal"&&/mayo|remoulade|aioli|salatcreme|\bfritten\b|french fries|fischstabchen|nuggets?\b|backfisch/.test(n)?1:0;
}
// Ernährungsform & „meiden“ ändern die Zahl nicht (nur Hinweis), damit z. B. Fleisch für Vegetarier nicht „ungesund“ wirkt.
function rPersonal(c,AA){
  const {item,g,id,heavy,h,kc,pr,su,fi,sa,drink,okFood,fruity,aniFat}=c;
  const A=(AA!==undefined?AA:state.coach.answers)||{}, ea=A.gesundheit||{}, ha=A.haut||{}, hr=A.haare||{}, sl=A.schlaf||{}, au=A.aussehen||{}, P=state.profile||{};
  const notes=[], NOTE=t=>{ if(!notes.includes(t)) notes.push(t); };
  const hard=[], soft=[];
  const add=(L,v,t,src)=>{ v=Math.round(v); if(!v||L.some(x=>x.t===t)) return; L.push({t,v,src}); };
  const MEATC=["fattyfish","leanfish","poultry","redmeat","organ","broth","processedmeat"], ANIC=MEATC.concat(["egg","protdairy","kefir","dairy","cheese","butter","whey"]);
  const plant=["ersatz","plantmilk","soy"].includes(id)||(id==="whey"&&/(vegan|erbse|pea |reisprotein|rice protein|soja|soy|hanf|hemp|pflanzlich|plant)/.test(h));   // pflanzliches Proteinpulver ist kein Milcheiweiß
  const meat=!plant&&(MEATC.includes(id)||foodHas(item,"meat")), animal=meat||!plant&&(ANIC.includes(id)||foodHas(item,"lak")||foodHas(item,"egg"));
  const micro=R_MICRO_HIT?[R_MICRO_HIT.ts,R_MICRO_HIT.te,R_MICRO_HIT.tm,R_MICRO_HIT.tl].filter(Boolean).join(" "):"";
  const nat=!heavy&&(!c.cat||c.cat.w);
  // Ernährungsform & meiden: nur Hinweis
  if(ea.stil==="Vegan"&&animal) NOTE("Tierisch – passt nicht zu deiner veganen Ernährung");
  else if(ea.stil==="Vegetarisch"&&meat) NOTE(!MEATC.includes(id)&&/gelatine|gummi|fruchtgumm|marshmallow/.test(h)?"Enthält Gelatine – nicht vegetarisch":"Enthält Fleisch oder Fisch – passt nicht zu deiner vegetarischen Ernährung");
  if((ea.stil==="Whole Foods"||ea.stil==="Primal")&&heavy) NOTE("Stark verarbeitet – passt nicht zu "+ea.stil);
  if(ea.stil==="Primal"&&(plant||/(soja|\bsoy\b|tofu)/.test(h))) NOTE("Ersatzprodukt – passt nicht zu Primal");
  else if(ea.stil==="Primal"&&(["legume","wholewheat","oats"].includes(id)||id==="refined"&&!/(glasnudel|starke|kartoffel|gnocchi|konjak|reis)/.test(h))) NOTE(id==="legume"?"Hülsenfrucht – passt nicht zu Primal":"Getreide – passt nicht zu Primal");
  else if(ea.stil==="Primal"&&!heavy){ const x=rNotPrimal(id,h); if(x) NOTE(x+" – passt nicht zu Primal"); }
  if((ea.stil==="Whole Foods"||ea.stil==="Primal")&&!heavy&&(id==="margarine"||rSeedOil(item,id)>1)) NOTE("Samenöl – passt nicht zu "+ea.stil);
  const meiden=(ea.meiden||[]).filter(x=>x!=="Nichts");
  if(meiden.includes("Zucker")&&su>=8&&!R_FRUITY.includes(id)) NOTE("Viel Zucker – du willst Zucker meiden");
  if(meiden.includes("Milchprodukte")&&(["protdairy","kefir","dairy","cheese","butter","whey","coffeemilk"].includes(id)||foodHas(item,"lak"))&&!plant) NOTE("Du willst Milchprodukte meiden");
  if(meiden.includes("Gluten")&&glu0(id,item,h)) NOTE("Du willst Gluten meiden");
  if(meiden.includes("Soja")&&(["soy","ersatz"].includes(id)||/(soja|\bsoy\b|tofu|tempeh)/.test(h))) NOTE("Du willst Soja meiden");
  if(meiden.includes("Schweinefleisch")&&/(schwein|speck|bacon|salami|leberkase|mett|kassler|kasseler|lyoner|leberwurst|chorizo|serrano|prosciutto|parma|bratwurst|currywurst|fleischwurst|schinken|wiener|frankfurter)/.test(h)&&!/(rinder|rinds|puten|pute |gefl|hahnchen|truthahn|lachsschinken vom rind)/.test(h)) NOTE("Enthält (meist) Schweinefleisch");
  if(meiden.includes("Rotes Fleisch")&&(id==="redmeat"||id==="processedmeat"||!plant&&/(gulasch|con carne|bolognese|rind|schwein|cevapcici|hackfleisch|hackbraten|frikadelle|doner|burger|carbonara|lasagne)/.test(h)&&!/(vegan|veggie|vegetar|chicken|hahnchen|pute|fisch|fish|gemuse)/.test(h))) NOTE("Du willst rotes Fleisch meiden");
  if(meiden.includes("Alkohol")&&id==="alcohol") NOTE("Du willst Alkohol meiden");
  if(meiden.includes("Koffein")&&(foodHas(item,"caf")||id==="coffee"||id==="coffeemilk")&&!/(entkoffeiniert|koffeinfrei)/.test(h)) NOTE("Du willst Koffein meiden");
  if(meiden.includes("Samenöle")){ const o=rSeedOil(item,id); if(o) NOTE(o>1?"Du willst Samenöle meiden":"Enthält oft Samenöl – bitte Zutaten prüfen"); }
  if(meiden.includes("Fertigprodukte")&&heavy) NOTE("Du willst Fertigprodukte meiden");
  // Unverträglichkeiten (stark)
  const intol=ea.intol||[];
  const lak=["protdairy","kefir","dairy","cheese","whey","coffeemilk"].includes(id)||foodHas(item,"lak")&&!plant;
  const glu=["wholewheat","refined"].includes(id)&&!/(\bmais|maisst|corn|\breis|rice|kartoffel|potato|buchweizen|hirse|quinoa|tapioka|amaranth)/.test(h)||foodHas(item,"glu");   // Maisstärke, Reisnudeln: glutenfrei
  const nutA=["nuts","peanut"].includes(id)||foodHas(item,"nut");
  const lakArm=id==="cheese"&&/(gouda|emmental|parmesan|parmigiano|grana|bergkase|cheddar|gruyere|comte|pecorino|tilsiter|edamer|leerdam|appenzeller|manchego|gereift|alter |alt )/.test(h)||id==="butter"||/(ghee|butterschmalz)/.test(h);
  // Joghurt/Kefir/Skyr: lebende Kulturen verbessern die Laktoseverdauung (zugelassene EFSA-Aussage) → milder
  const lakFerm=/(joghurt|jogurt|yog|yaourt|skyr|kefir|dickmilch|ayran)/.test(h)||id==="kefir";
  if(intol.includes("Laktose")&&lak&&!/(laktosefrei|lactosefrei)/.test(h)){ if(lakArm) NOTE("Gereift bzw. reines Milchfett: meist fast laktosefrei"); else if(lakFerm) add(hard,-12,"Joghurtkulturen verbessern die Laktoseverdauung – kleine Mengen meist verträglich","Unverträglichkeit: Laktose"); else add(hard,-25,"Kann Laktose enthalten","Unverträglichkeit: Laktose"); }
  if(intol.includes("Gluten")&&glu&&!/glutenfrei/.test(h)) add(hard,-25,"Kann Gluten enthalten","Unverträglichkeit: Gluten");
  else if(intol.includes("Gluten")&&id==="oats"&&!/glutenfrei/.test(h)) add(hard,-12,"Nur als glutenfrei gekennzeichneten Hafer wählen","Unverträglichkeit: Gluten");
  if(intol.includes("Nüsse")&&nutA) add(hard,-30,"Kann Nüsse enthalten","Unverträglichkeit: Nüsse");
  if(intol.includes("Ei")&&!plant&&!["honey","sugar","fruit","ricecake"].includes(id)&&!/(eifrei|ohne ei |vegan|reiswaffel|maiswaffel|linsenwaffel)/.test(h)&&(id==="egg"||foodHas(item,"egg")||R_EGG.test(h))) add(hard,-30,"Kann Ei enthalten","Unverträglichkeit: Ei");
  if(intol.includes("Fisch")&&!plant&&!/(vegan|veggie|vegetar)/.test(h)&&(["fattyfish","leanfish"].includes(id)||R_FISH.test(h))) add(hard,-30,"Kann Fisch oder Meeresfrüchte enthalten","Unverträglichkeit: Fisch");
  // Haut (beim Ziel Haut voll, sonst halb)
  const hp=[].concat(ha.stoert||[]), hk=g==="skin"?1:0.5, H=(v,t,src)=>add(soft,v*hk,t,"Haut: "+src);
  const dairyAni=["protdairy","kefir","dairy","cheese","whey","coffeemilk"].includes(id)&&!plant;
  if(hp.includes("Unreinheiten")){
    // Trinkmilch stärker als fermentierte Produkte (Joghurt, Skyr, Quark, Kefir)
    const fermD=["protdairy","kefir"].includes(id)||/(joghurt|jogurt|yog|yaourt|skyr|quark|kefir|dickmilch|ayran)/.test(" "+NORM(item.name||"")+" ");
    if(dairyAni&&!["cheese"].includes(id)) H(fermD?-3:-8,fermD?"Milchprodukt: bei Unreinheiten in Maßen":"Milch kann Unreinheiten verstärken","Unreinheiten");
    else if(su>=12&&!R_FRUITY.includes(id)) H(-6,"Zucker kann Unreinheiten verstärken","Unreinheiten");
    else if(["refined","cereal","ricecake"].includes(id)&&c.cb>=20) H(-4,"Schnelle Kohlenhydrate können Unreinheiten fördern","Unreinheiten");
    if(/zink|omega/i.test(micro)||["fattyfish","organ"].includes(id)) H(5,"Liefert Zink & Omega-3","Unreinheiten");
  }
  if(hp.includes("Rötung")){
    if(id==="alcohol") H(-8,"Alkohol verstärkt Rötungen","Rötung");
    if(/omega/i.test(micro)||id==="fattyfish") H(5,"Enthält Omega-3-Fettsäuren","Rötung");
  }
  if((hp.includes("Trockenheit")||ha.bild==="Trocken")&&((R_GOODFAT.includes(id)&&!["butter","coconut","redmeat"].includes(id))||/omega|vitamin e/i.test(micro))&&!heavy&&!aniFat) H(5,"Ungesättigte Fettsäuren","trocken");
  if((hp.includes("Wirkt stumpf")||hp.includes("Pigmentflecken"))&&(["berries","skinveg","vitc","vegjuice"].includes(id)||/antioxid|vitamin c|carotin|polyphenol/i.test(micro))&&!heavy) H(5,"Enthält Antioxidantien",hp.includes("Wirkt stumpf")?"wirkt stumpf":"Pigmentflecken");
  if(hp.includes("Erste Fältchen")&&(["broth","fattyfish","vitc"].includes(id)||/kollagen|vitamin c/i.test(micro))&&!heavy) H(5,"Kollagen & Vitamin C","Fältchen");
  if((hp.includes("Glänzt / große Poren")||ha.bild==="Fettig")&&["refined","sweets","fastfood","chips","cereal"].includes(id)) H(-5,"Schnelle Carbs können fettige Haut fördern","fettig");
  // Haare: Haarwurzeln brauchen Protein, Eisen und Zink (Mangel fördert Ausfall)
  // Ernährung hilft nur bei diffusem Ausfall oder trockenem Haar, nicht bei Geheimratsecken/kreisrunden Stellen
  const hairPattern=["Geheimratsecken / Scheitel","Kahle runde Stellen"].includes(hr.ausfall);
  const hairNeed=(hr.stoert==="Fallen viel aus"&&!hairPattern)||hr.stoert==="Trocken / Spliss";
  if(hairNeed&&nat&&(["redmeat","organ","egg","fattyfish","legume","nuts","poultry","leanfish"].includes(id)||/eisen|zink|biotin/i.test(micro))&&(pr>=6||/eisen|zink|biotin/i.test(micro)))
    add(soft,4,"Liefert Protein, Eisen oder Zink","Haare: "+(hr.stoert==="Fallen viel aus"?"fallen aus":"trocken"));
  // Schlaf: Alkohol stört den Tiefschlaf, Koffein wirkt 5–6 Stunden
  const sleepBad=sl.ein&&sl.ein!=="Geht schnell"||sl.stunden==="Unter 6"||sl.morgen==="Gerädert";
  if(sleepBad&&id==="alcohol") add(soft,-6,"Alkohol stört den Tiefschlaf","Schlaf: "+(sl.ein&&sl.ein!=="Geht schnell"?sl.ein.toLowerCase():"zu wenig erholt"));
  // Aussehen
  const az=au.ziel||[];
  if((au.bloat==="Oft"||(au.abend||[]).includes("Alkohol"))&&id==="alcohol") add(soft,-5,"Alkohol kann das Gesicht aufquellen lassen","Aussehen: aufgedunsen");
  if(az.includes("Weniger Bauchfett")&&(id==="alcohol"||id==="softdrink"&&su>=4)) add(soft,-5,id==="alcohol"?"Alkohol bremst den Fettabbau":"Zuckergetränke können Bauchfett fördern","Aussehen: weniger Bauchfett");
  const fokus=foodFocus();
  if(az.includes("Mehr Muskeln")&&g!=="muscle"&&!fokus.includes("Mehr Protein")&&okFood&&!drink&&pr>=15) add(soft,4,"Viel Protein für den Muskelaufbau","Aussehen: mehr Muskeln");
  // Gesundheit
  if(ea.gemuese==="Selten"&&["veg","skinveg","legume","berries","fermentedveg"].includes(id)&&!heavy) add(soft,5,"Holt nach, was dir an Gemüse fehlt","Gemüse: selten");
  if(ea.wasser==="Unter 1 Liter"&&["water","tea"].includes(id)&&kc<8&&su<1) add(soft,6,"Zählt voll zu deiner Trinkmenge","Trinken: unter 1 Liter");
  if(ea.trink==="Täglich"&&id==="softdrink"&&kc<10&&su<1&&g!=="skin") add(soft,3,"Guter Umstieg weg vom Zucker","Zuckergetränke: täglich");
  if(ea.alk==="Mehrmals pro Woche"&&id==="alcohol") add(soft,-5,"Mehrmals pro Woche summiert sich","Alkohol: mehrmals pro Woche");
  if(ea.bauch==="Oft"){
    if(/(sorbit|xylit|maltit|isomalt|zuckeralkohol)/.test(h)) add(soft,-4,"Zuckeralkohole können blähen","Bauch: oft aufgebläht");
    if(["kefir","fermentedveg"].includes(id)&&!heavy) add(soft,3,"Fermentiert, mit lebenden Kulturen","Bauch: oft aufgebläht");
    if(id==="legume"){ NOTE("Hülsenfrüchte können blähen: langsam steigern, gut einweichen"); add(soft,-3,"Kann bei empfindlichem Bauch blähen","Bauch: oft aufgebläht"); }
    else if(/(zwiebel|knoblauch|lauch|porree|apfel|birne|mango|wassermelone|honig|blumenkohl|champignon|pilze|weizen)/.test(h)&&!/(apfelessig|ohne zwiebel)/.test(h)) add(soft,-4,"Kann bei empfindlichem Bauch blähen","Bauch: oft aufgebläht");
  }
  // Eisen: vegetarisch/vegan nur pflanzliche Quellen (und stärker, Bedarf ~1,8× höher); Frauen vor den Wechseljahren mehr
  const vegi=ea.stil==="Vegetarisch"||ea.stil==="Vegan";
  const plantIron=nat&&(["legume","soy","oats","pseudograin","seeds"].includes(id)||/spinat|linse|kichererb/.test(h));
  const ironFood=nat&&(["redmeat","organ","legume"].includes(id)||/eisen/i.test(micro))||vegi&&plantIron;
  if(ea.energie==="Ständig müde"&&ironFood) add(soft,3,"Eisen trägt zur Verringerung von Müdigkeit bei","Energie: ständig müde");
  else if(vegi&&P.sex==="w"&&(P.age||30)<51&&plantIron) add(soft,4,"Pflanzliches Eisen – mit Vitamin C (z. B. Paprika) besser aufgenommen","Profil: Frau, "+ea.stil.toLowerCase());
  else if(P.sex==="w"&&(P.age||30)<51&&ironFood) add(soft,2,"Eisenreich – Frauen brauchen mehr Eisen","Profil: Frau");
  if(ea.energie==="Tief nach dem Essen"&&g!=="energy"&&c.cb>=20&&!fruity&&!drink&&["refined","cereal","sweets","ricecake"].includes(id)) add(soft,-4,"Schnelle Carbs – danach oft ein Tief","Energie: Tief nach dem Essen");
  // Profil: Fisch, Alter, Training
  // Omega-3: wer kaum Fisch isst – vegetarisch/vegan pflanzlich (ALA aus Lein, Walnuss, Chia)
  // (Ernährungsform ändert die Zahl von Fleisch/Fisch nicht – nur Hinweis, siehe oben)
  if(P.fish==="wenig"&&!intol.includes("Fisch")&&id==="fattyfish"&&!heavy) add(soft,5,"Omega-3, das dir sonst fehlt","Profil: wenig Fisch");
  if(vegi&&!heavy&&/(leinol|leinsamen|walnuss|walnut|chia|hanfsamen|hanfol|rapsol|flax|linseed)/.test(h)) add(soft,3,"Pflanzliches Omega-3 (ALA)","Profil: "+ea.stil.toLowerCase());
  // Ab 50 lässt die Muskelproteinsynthese nach (PROT-AGE): proteinreiche Lebensmittel (≥ 8 g je 100 kcal) wichtiger
  const age=+P.age||0, protDense=pr>=10&&kc>0&&pr/kc>=0.08;
  if(age>=50&&okFood&&!drink&&protDense) add(soft,(age>=65?6:5)+(g==="muscle"?1:0),"Ab 50 wichtig: proteinreich essen hilft, die Muskeln zu erhalten","Profil: Alter");
  const often=["3–4× pro Woche","5× oder öfter"].includes(P.trainFreq);
  if(often&&["Ausdauer","Beides"].includes(P.trainType)&&["oats","rice","potato","sweetpotato","pseudograin","wholewheat","banana"].includes(id)&&!heavy&&g!=="lose")
    add(soft,4,"Füllt die Speicher fürs Ausdauertraining","Training: "+P.trainType);
  if(often&&["Ausdauer","Beides"].includes(P.trainType)&&["oats","rice","potato","sweetpotato","pseudograin","wholewheat","banana"].includes(id)&&!heavy&&g==="lose")
    add(soft,2,"Kohlenhydrate rund ums Training","Training: "+P.trainType);
  if(often&&P.trainType==="Krafttraining"&&g!=="muscle"&&!fokus.includes("Mehr Protein")&&!az.includes("Mehr Muskeln")&&okFood&&!drink&&pr>=15) add(soft,3,"Viel Protein für den Muskelaufbau","Training: Kraft");
  // Fokus (aus mehreren Antworten abgeleitet, siehe foodFocus)
  const addedSu=su>5&&!R_FRUITY.includes(id)&&!(["dairy","kefir","protdairy"].includes(id)&&su<=6);
  const FS={"Weniger Zucker":"Fokus: weniger Zucker","Zucker & Haut":"Fokus: Zucker & Haut","Mehr Protein":"Fokus: mehr Protein","Weniger Fertiges":"Fokus: weniger Fertiges","Weniger Salz":"Fokus: weniger Salz","Mehr Ballaststoffe":"Fokus: Ballaststoffe","Sättigung":"Fokus: Sättigung","Koffein am Abend":"Fokus: Schlaf & Koffein"};
  if(fokus.includes("Weniger Zucker")&&addedSu) add(soft,-Math.min(12,su*0.6),"Viel Zucker ("+rG(su)+" g)",FS["Weniger Zucker"]);
  else if(fokus.includes("Zucker & Haut")&&addedSu) add(soft,-Math.min(10,su*0.5),"Zucker kann Unreinheiten fördern",FS["Zucker & Haut"]);
  if(fokus.includes("Mehr Protein")&&pr>=10&&okFood) add(soft,Math.min(8,pr*0.3),"Viel Protein ("+rG(pr)+" g)",FS["Mehr Protein"]);
  if(fokus.includes("Weniger Fertiges")&&heavy) add(soft,-8,"Fertigprodukt",FS["Weniger Fertiges"]);
  if(fokus.includes("Weniger Salz")&&sa>0.8) add(soft,-Math.min(10,(sa-0.5)*6),"Salzig ("+rG(sa)+" g)",FS["Weniger Salz"]);
  if(fokus.includes("Mehr Ballaststoffe")&&fi>=4) add(soft,Math.min(6,fi*0.6),"Ballaststoffe ("+rG(fi)+" g)",FS["Mehr Ballaststoffe"]);
  if(fokus.includes("Sättigung")&&kc<=250&&((pr>=10&&okFood)||fi>=6)) add(soft,5,"Macht lange satt",FS["Sättigung"]);
  // Abnehmen bei Übergewicht (BMI ≥ 27): Energiedichte zählt (Rolls) – nur feste Lebensmittel
  const bmi=(+P.weight||0)/Math.pow((+P.height||170)/100,2);
  if(g==="lose"&&bmi>=27&&okFood&&!drink){ if(kc>=400&&fi<6&&pr<20) add(soft,-3,"Hohe Energiedichte – auf die Portion achten","Profil: Abnehmen"); else if(kc<=100&&(pr>=8||fi>=2)) add(soft,2,"Wenig Kalorien, macht trotzdem satt","Profil: Abnehmen"); }
  if(fokus.includes("Koffein am Abend")&&(foodHas(item,"caf")||id==="coffee")&&!/(entkoffeiniert|koffeinfrei)/.test(h)) add(soft,sleepBad?-6:-4,"Koffein: nach 15 Uhr meiden",FS["Koffein am Abend"]);
  // Gleiches Thema nur einmal (stärkster Wert gewinnt)
  const byTopic=new Map(); soft.forEach(x=>{ const k=rTopic(x.t)+(x.v>0?"+":"-"), o=byTopic.get(k); if(!o||Math.abs(x.v)>Math.abs(o.v)) byTopic.set(k,x); });
  const softL=[...byTopic.values()];
  let sd=softL.reduce((s,x)=>s+x.v,0);
  // Begrenzung gilt für das, was die Fragebogen-Antworten ändern (Profil-Werte wie Training zählen getrennt)
  if(AA===undefined&&Object.keys(A).length){ const keep=state.coach.answers; let s0; try{ state.coach.answers={}; s0=rPersonal(c,{}).sd; } finally{ state.coach.answers=keep; } sd=s0+Math.max(-14,Math.min(10,sd-s0)); }
  else sd=Math.max(-14,Math.min(10,sd));
  const list=hard.concat(softL).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,4);
  const fits=!notes.length&&!hard.length&&nat&&rFits(ea.stil,id,item,h,c)?ea.stil:"";
  return {delta:hard.reduce((s,x)=>s+x.v,0)+sd, sd, list, notes, fits};
}
// Getreide, Hülsenfrüchte und Zucker, die nur im Namen eines Gerichts stecken („Spaghetti Bolognese“, „Erbsensuppe“, „Pfannkuchen“, „Bier“).
// Reis zählt nicht: Er gilt bei Primal als in Ordnung. Leer = nichts gefunden.
const R_NOGRAIN=/(glasnudel|reisnudel|konjak\w*|shirataki|zucchininudel|reis (mehl|gries)\w*|reismehl|bologneser fenchel|mandel ?mehl|kokos ?mehl|kastanien ?mehl|brotfrucht|buchweizen\w*( mehl| gries\w*)?|kartoffel ?(knodel|kloss|klosse|kuchen|puffer)|reibekuchen|reis ?waffel|pizza ?(gewurz|kase|tomate|sauce|sosse)\w*|brot ?(aufstrich|gewurz|belag)|(bologne\w*|carbonara|lasagne) ?(sauce|sosse)|(sauce|sosse|sugo) (alla )?bolognese|unpaniert\w*|nicht paniert)/g;
const R_GRAIN=/(nudel|teigwaren|\bpasta\b|spaghetti|bolognese|carbonara|penne|fusilli|farfalle|tagliatelle|makkaroni|maccheroni|tortellini|tortelloni|ravioli|cannelloni|lasagne|maultasche|spatzle|\bramen\b|\budon\b|couscous|bulgur|hirse|gerste|graupen|grunkern|dinkel|roggen|weizen|hafer(?!l)|musli|porridge|cornflakes|gries|brot(?!wurst)|brotchen|semmel|toast|brezel|breze|baguette|ciabatta|croissant|sandwich|\bwraps?\b|burrito|\btacos?\b|doner|hot ?dog|burger(?! ?(patt|vom))|pizza|calzone|flammkuchen|quiche|langos|pfannkuchen|eierkuchen|crepe|pancake|schmarr|strudel|kuchen|torte|muffin|keks|cookie|biskuit|zwieback|waffel|cracker|knacke|\bteig|teigmantel|teigtasche|mehl(?!ig)|paniert|knodel|\bkloss|klosse|seitan|popcorn|polenta)/;
const R_PULSE=/(linse(?!nw)|kichererb|falafel|hummus|chili (con|sin) carne|kidney|bohne|erbse|\bdh?al\b|erdnuss|peanut|lupine)/;
function rNotPrimal(id,h){
  h=h.replace(R_PLACEBURGER," ");
  if(id==="alcohol") return /(\bbier|bier\b|\bbeer\b|\bpils|radler|weizen|helles|lager|\bmalz)/.test(h)?"Getreide":"";
  if(["sweets","sugar"].includes(id)&&!/reis/.test(h)&&!R_GRAIN.test(h.replace(R_NOGRAIN," "))) return "Zugesetzter Zucker";
  if(R_PULSE.test(h.replace(/(grune?r? bohne|bohnen?,? grun|brechbohne|prinzessbohne|stangenbohne|buschbohne|wachsbohne|schnittbohne|kaffee ?bohne|kakao ?bohne|vanille|zucker ?erbse|erbsenschote|bohnenkraut|ohne bohnen|schokolinse|mungbohnenstark)\w*/g," "))) return "Hülsenfrucht";
  return R_GRAIN.test(h.replace(R_NOGRAIN," "))?"Getreide":"";
}
// Nicht bei Produkten aus anderen Ländern (item.kat): Zusätze wie „gesüßt“ erkennt die App dort nicht sicher am Namen.
// Positiver Hinweis („Passt zu Primal“): nur bei einfachen, naturbelassenen Lebensmitteln, nie bei Gerichten oder Unklarem. Ändert den Score nicht.
const R_FIT="poultry redmeat organ broth fattyfish leanfish egg protdairy kefir dairy cheese butter fruit berries banana vitc driedfruit veg skinveg fermentedveg avocado potato sweetpotato honey nuts coconut goodfat".split(" ");
const R_FIT_WHOLE=R_FIT.concat("legume oats rice pseudograin".split(" "));
function rFits(stil,id,item,h,c){
  if(item.kat||!["Primal","Whole Foods"].includes(stil)||c.nova>=4||item.processed||"XY".includes(String(item.code||"-")[0])&&!(["poultry","redmeat","organ","fattyfish","leanfish","egg"].includes(id)&&!/( mit (?!fett)| auf | in (?!butter)|mantel|mariniert|spiess|russisch)/.test(h))) return false;
  if(!(stil==="Primal"?R_FIT:R_FIT_WHOLE).includes(id)) return false;
  if(["dairy","kefir","protdairy"].includes(id)&&c.su>6.5) return false;   // gesüßt (Kakao, Fruchtjoghurt)
  if(/(knodel|kloss|puree|puffer|chips|salat (mit|aus)|gezuckert|gesusst|kandiert|paniert|frittiert|backteig|teig|sauce|sosse|aufstrich|zubereitung|mischung|studentenfutter|riegel|schmelz|pokel|sussungsmittel|sussstoff|dillcreme|tomatencreme)/.test(h.replace(/un(gesusst|gezuckert)/g,""))) return false;
  if(id==="veg"&&/(\bmais\b|zuckermais|erbse)/.test(h)) return stil!=="Primal";
  const a=stil==="Primal"&&typeof primalArt==="function"?primalArt():"";
  if(a==="Low Carb") return c.cb<=12||["veg","skinveg","nuts","avocado"].includes(id);
  if(a==="Animal-based") return !["veg","skinveg","fermentedveg","nuts","potato","sweetpotato"].includes(id)||/(gurke|kurbis|zucchini|olive)/.test(h);
  return true;
}
// Ergänzt sachliche Gründe aus den Nährwerten, bis mindestens zwei da sind.
// Gute Zahl → zuerst Stärken, schlechte Zahl → zuerst Schwächen; im Mittelfeld (45–79) möglichst beides,
// damit klar ist, warum es nicht höher oder tiefer liegt. Jeder Kandidat wird über rateOut geprüft (keine Doppelungen).
function rFill(pros,cons,score,c){
  const {g,id,cat,heavy,nova,kc,pr,cb,fa,su,fi,sa,drink,okFood,junk,fruity,novaUnk}=c, it=c.item, fib=it.fiber!=null&&it.fiber!=="", sat=+it.sat, hasSalt=it.salt!=null&&it.salt!=="";
  const P=[], C=[], p=t=>{ if(!(novaUnk&&/(naturbelassen|unverarbeitet)/i.test(t))) P.push({t,w:1}); }, n=t=>C.push({t,w:1});
  const hiCarb=["rice","refined","ricecake","cereal","potato","sweetpotato","oats","pseudograin","wholewheat"].includes(id);
  if(drink){
    if(kc<8&&su<1&&["water","tea","coffee"].includes(id)) p("Ohne Kalorien & Zucker");
    if(kc<8&&su<1&&id==="water") p("Deckt den Flüssigkeitsbedarf");
    if(su>=4&&kc<100) n("Zucker in flüssiger Form ("+rG(su)+" g pro 100 ml)");
    if(id==="softdrink"&&kc<10&&su<1) n("Süßstoffe und Zusätze");
    if(id==="coffee"&&g==="energy") n("Koffein wirkt nur kurz, bei viel davon folgt ein Tief");
    if(kc<8&&!["water","tea"].includes(id)) n("Keine nennenswerten Nährstoffe");
  } else {
    if(okFood&&pr>=15) p("Viel Protein ("+rG(pr)+" g)"); else if(okFood&&pr>=8) p("Liefert Protein ("+rG(pr)+" g)");
    if(fib&&fi>=6) p("Viele Ballaststoffe ("+rG(fi)+" g)"); else if(fib&&fi>=3&&!junk) p("Enthält Ballaststoffe ("+rG(fi)+" g)");
    if(cb>=5&&su<=2&&!junk) p("Kaum Zucker ("+rG(su)+" g)");
    if(kc<=80&&kc>0&&(!cat||cat.w)&&g==="lose") p("Nur "+kc+" kcal pro 100 g");
    if(R_GOODFAT.includes(id)&&!heavy&&fa>=10) p("Natürliche Fette");
    if(hasSalt&&sa<=0.1&&kc>0&&id!=="spice"&&!R_SALTY.includes(id)) p("Kaum Salz");
    if(su>=12&&!fruity) n("Viel Zucker ("+rG(su)+" g)");
    if(sa>1.2&&id!=="spice") n("Viel Salz ("+rG(sa)+" g)");
    if(kc>=450&&!R_GOODFAT.includes(id)) n("Sehr kalorienreich ("+kc+" kcal)");
    else if(kc>=300&&g==="lose") n("Kalorienreich ("+kc+" kcal)");
    if(sat>=12&&!R_GOODFAT.includes(id)&&!["cheese","redmeat","egg"].includes(id)&&(heavy||junk)) n("Viele gesättigte Fette ("+rG(sat)+" g)");
    if(junk) n(["sweets","chips"].includes(id)?"Snack mit wenig Nährstoffen":"Kaum Nährstoffe");
    // Ziel-Bezug: was fürs Ziel fehlt
    if(g==="muscle"&&pr<3&&kc>=40) n("Kaum Protein ("+rG(pr)+" g)");
    else if(g==="muscle"&&pr<10&&!(kc>0&&pr*4/kc>=0.3)) n("Wenig Protein ("+rG(pr)+" g)");
    if(g==="lose"&&pr<8&&(!fib||fi<3)&&kc>=60) n("Macht nicht lange satt");
    if(g==="lose"&&kc>=150&&kc<300) n("Portion im Blick behalten ("+kc+" kcal)");
    if(g==="skin"&&cb>=40&&(!fib||fi<3)) n("Viel Stärke, wenig Ballaststoffe");
    if(g==="skin"&&["rice","refined","ricecake","cereal"].includes(id)) n("Wenig Vitamine & Mineralstoffe");
    if(g==="energy"&&pr<5&&(!fib||fi<3)&&cb>=15&&!R_GOODFAT.includes(id)) n("Ohne Protein & Ballaststoffe hält es nicht lange vor");
    if(g==="energy"&&cb>=15&&!junk&&(hiCarb||fruity||su/cb<0.5)) p("Liefert Kohlenhydrate als Energie");
    if(g==="lose"&&kc>0&&kc<=150&&!junk) p("Moderate Kalorien ("+kc+" kcal)");
    if(okFood&&pr>=4&&pr<8&&g!=="muscle") p("Etwas Protein ("+rG(pr)+" g)");
    if(fa<1&&kc>0&&["lose","muscle"].includes(g)&&!junk) p("Kaum Fett");
    if(g==="muscle"&&hiCarb&&!heavy&&cb>=15) p("Kohlenhydrate füllen die Speicher fürs Training");
    if(fib&&fi<1&&cb>=40) n("Kaum Ballaststoffe");
    else if(fib&&fi<1.5&&cb>=15&&!fruity) n("Wenig Ballaststoffe ("+rG(fi)+" g)");
    const fs=kc>0?fa*9/kc:0, ps=kc>0?pr*4/kc:0;
    if(g==="muscle"&&pr>=10&&fs>0.5&&fa*9>pr*4) n("Mehr Kalorien aus Fett als aus Protein");
    if(["skin","energy"].includes(g)&&c.highGI) n("Hoher glykämischer Index: Blutzucker steigt schnell");
    if(g==="energy"&&cb<8&&kc<150&&!R_GOODFAT.includes(id)) n("Wenig Kohlenhydrate – liefert kaum schnelle Energie");
    else if(g==="energy"&&cb<5&&kc>=150&&!["goodfat","butter","coconut"].includes(id)) n("Kaum Kohlenhydrate: Energie nur aus Fett & Protein");
    if(g==="lose"&&id==="dairy"&&kc<90&&/(milch|drink|\bmilk)/.test(c.h)) n("Getrunkene Kalorien sättigen weniger");
    if(su>=5&&su<12&&!fruity&&!["dairy","kefir","protdairy"].includes(id)) n("Etwas Zucker ("+rG(su)+" g)");
    if(nova===3&&!heavy&&!["mixedmeal"].includes(id)) n("Verarbeitetes Produkt");
    if(!cat) n("Art nicht sicher erkannt – nur nach Nährwerten bewertet");
  }
  if(cat&&cat.w&&!heavy){ p("Naturbelassen"); p("Frisch & unverarbeitet"); } else if(nova===1&&!junk) p("Unverarbeitet");
  // Verarbeitungsgrad unbekannt: statt „naturbelassen“ nur, was Art und echte Nährwerte sicher zeigen
  if(novaUnk){
    if(["coffee","tea"].includes(id)&&su<=1&&!/(cream|sahne|creme|milch|latte|cappuccino|kakao)/.test(c.h)) p("Pur getrunken ohne Zucker");
    if(["dairy","kefir","protdairy","cheese"].includes(id)) p("Liefert Calcium");
    if(it.sugar!=null&&su<=1&&cb>=1) p("Kaum Zucker ("+rG(su)+" g)");
    if(hasSalt&&sa<=0.1) p("Kaum Salz ("+rG(sa)+" g)");
  }
  if(drink&&kc<8) p("Kaum Kalorien");
  if(["mixedmeal","readymeal"].includes(id)) n(it.src!=="off"&&!it.bc?"Gericht: Nährwerte hängen stark vom Rezept ab":id==="readymeal"?"Fertiggericht – selbst gekocht meist nährstoffreicher":"Produktart unklar – Score nur aus den Nährwerten");
  if(/(frittiert|fritiert|falafel|pommes frites|fritten|fried|backfisch|nugget|paniert|wiener schnitzel)/.test(c.h)&&!drink&&fa>=8) n("Meist frittiert: viel Fett aus Bratöl");   // nur mit echtem Bratfett, rohe Putenschnitzel/Apfelsaft nicht
  if(heavy||nova>=4) n("Stark verarbeitet mit Zusätzen");
  if(fruity&&!heavy&&!drink) p("Vitamine & Mineralstoffe");
  let out=rateOut(score,pros,cons);
  // Schwellen gelten für die angezeigte (gerundete) Zahl: 69,7 wird als 70 gezeigt und braucht dann auch eine Stärke
  const sc=Math.round(score);
  const tryAdd=(L,dst,key)=>{ const before=out[key].length;
    const other=new Set(out[key==="good"?"bad":"good"].map(rTopic).filter(t=>!t.startsWith("micro")));
    while(L.length){ const x=L.shift(); if(other.has(rTopic(x.t))) continue; dst.push(x); const o=rateOut(score,pros,cons);
      if(o[key].length>before&&o.good.length+o.bad.length>out.good.length+out.bad.length){ out=o; return true; }
      dst.pop(); }
    return false; };
  const addP=()=>tryAdd(P,pros,"good"), addC=()=>tryAdd(C,cons,"bad");
  if(sc>=70&&!out.good.length) addP();
  if(sc<50&&!out.bad.length) addC();
  if(sc>=45&&sc<75){ if(!out.good.length) addP(); if(!out.bad.length) addC(); }
  for(let i=0;i<4&&out.good.length+out.bad.length<2;i++){
    const ok=sc>=55?(addP()||addC()):(addC()||addP()); if(!ok) break; }
  // „Stark verarbeitet“ und gleichzeitig „natürlich/naturbelassen“ loben widerspricht sich: solche Stärken ganz streichen (auch als Kandidat)
  if(out.bad.some(t=>rTopic(t)==="proc")&&pros.some(x=>rTopic(x.t)==="proc")){
    for(let i=pros.length-1;i>=0;i--) if(rTopic(pros[i].t)==="proc") pros.splice(i,1);
    out=rateOut(score,pros,cons); if(sc>=70&&!out.good.length) addP(); }
  if(sc<50&&!out.bad.length) addC();
  return out;
}
// Typische Nährwert-Bewertung je Art (Median aus 100.000 Produkten), Reihenfolge: Muskeln, Abnehmen, Haut, Energie
// Allergien nach dem Namen: übliche Gerichte mit Ei bzw. Fisch und Meeresfrüchten (h = normalisierter Name mit Leerzeichen)
const R_EGG=/( ei | eier| eigelb| eiklar| egg|omelet|ruhrei|spiegelei|pfannkuchen|eierkuchen|pancake|crepe|kaiserschmarr|spatzle|quiche|tortilla espan|carbonara|mayonnais|mayo |remoulade|hollandaise|baiser|meringue|biskuit|tiramisu|kuchen|muffin|waffel|brownie|donut|berliner|krapfen|croissant|paniert|schnitzel|frikadelle|hackbraten|bulette|cevapcici|knodel|klosse|maultasche|ravioli|tortellini|kroketten|kartoffelpuffer|reibekuchen|lasagne|kartoffelsalat|nudelsalat|burger|nuggets|backfisch|fischstabchen|mousse|eierlikor)/;
const R_FISH=/( fisch|fisch |fischst|backfisch|lachs|forelle|thunfisch|tuna|salmon|kabeljau|dorsch|seelachs|hering|matjes|makrele|sardine|sardelle|anchov|zander|scholle|pangasius|heilbutt|rotbarsch|garnele|shrimp|prawn|krabbe|krebs|hummer|muschel|tintenfisch|calamar|surimi|kaviar|sushi|austern|meeresfr|poke bowl|worcester)/;
const R_MED={_0:[38,44,80,15],_1:[51,42,85,36],_2:[1,-7,73,0],_3:[37,47,82,15],_4:[29,44,79,12],alcohol:[1,54,73,0],avocado:[10,48,100,28],banana:[11,49,51,12],berries:[9,55,57,9],broth:[42,85,85,9],butter:[1,-27,95,15],cereal:[30,14,65,24],cheese:[56,36,82,14],chips:[28,9,87,29],coconut:[7,40,95,19],coffeemilk:[16,59,57,5],dairy:[20,56,80,6],darkchoc:[6,-14,77,16],driedfruit:[-28,-15,-15,-38],egg:[58,62,95,30],ersatz:[42,53,87,22],fastfood:[47,46,85,28],fattyfish:[75,61,95,30],fermentedveg:[9,69,85,10],fruit:[5,50,48,4],goodfat:[0,-28,95,15],honey:[-59,-38,-50,-60],juice:[3,53,46,1],kefir:[17,66,75,6],leanfish:[86,77,85,15],legume:[56,58,95,37],margarine:[1,-10,73,0],mixedmeal:[35,53,83,18],nectar:[1,50,42,0],nuts:[38,4,100,37],oats:[53,39,90,49],organ:[85,76,94,26],peanut:[43,8,93,25],plantmilk:[8,60,72,7],potato:[32,57,84,28],poultry:[87,77,85,15],processedmeat:[50,42,81,13],protdairy:[78,79,85,15],proteinbar:[78,49,85,23],pseudograin:[55,36,90,50],readymeal:[37,51,82,20],redmeat:[81,66,95,29],refined:[53,37,83,44],rice:[46,26,77,38],ricecake:[45,20,75,36],sauce:[10,34,75,5],seedoil:[0,-28,73,0],skinveg:[10,66,67,9],softdrink:[0,52,45,0],soy:[65,68,87,19],spice:[31,56,85,13],sugar:[-41,-16,-30,-55],sweetpotato:[23,50,75,18],sweets:[-8,-18,30,-20],tea:[87,75,85,32],veg:[11,62,81,8],vegjuice:[5,62,54,5],vitc:[2,54,49,1],water:[3,58,85,1],whey:[90,46,85,16],wholewheat:[57,42,97,55]};
// Feste Texte einer Art passen nicht zu jedem Produkt (z. B. "kaum Fett" bei Thunfisch in Öl).
// Was die Nährwerte dieses Produkts widerlegen, fliegt raus; Zucker-Texte werden bei wenig Zucker neutral umformuliert.
const R_SUGAR_FIX=[[/^Viel Zucker, kaum Protein$/,"Wenig Nährstoffe, kaum Protein"],[/^Viel Zucker, macht nicht lange satt$/,"Schnelle Carbs, macht nicht lange satt"],
  [/^Gezuckerte Flocken, wenig Protein$/,"Verarbeitete Flocken, wenig Protein"],[/^Zucker & Weißmehl – ungünstig für die Haut$/,"Weißmehl – ungünstig für die Haut"],
  [/^Zucker kann Unreinheiten fördern$/,"Schnelle Carbs können Unreinheiten fördern"],[/^Zucker macht danach oft müde$/,"Schnelle Carbs machen danach oft müde"],
  [/^Viel Zucker, viele Kalorien$/,"Viele Kalorien, wenig Nährstoffe"]];
// Arten, die praktisch immer salzig sind: „0 g Salz“ in der Datenbank ist dort ein Datenfehler, kein Lob wert
const R_SALTY=["processedmeat","cheese","chips","fastfood","sauce","readymeal","fermentedveg","broth"];
function rTextCheck(pros,cons,n){
  const glut=/(weizen|dinkel|roggen|gerste|grunkern|emmer|einkorn|kamut|brot|pasta|nudel|couscous|bulgur)/.test(n.h);
  const fib=n.fiber!=null&&n.fiber!=="";
  const badPro=t=>{ t=t.toLowerCase();
    if(/(wenig|kaum) kalorien(?! pro stück)|nur \d+ kcal|kaum kalorien|viel volumen/.test(t)&&n.kc>120) return true;
    if(/(ohne kalorien|null kalorien|kalorienfrei|fast ohne kalorien)/.test(t)&&n.kc>(n.id==="spice"?200:20)) return true;
    if(/sehr viel protein/.test(t)&&n.pr<15) return true;
    if(/(viel protein|proteinreich|liefert protein|mehr protein als)/.test(t)&&n.pr<8) return true;
    if(/etwas protein/.test(t)&&n.pr<3) return true;
    if(/protein/.test(t)&&!/etwas protein/.test(t)&&(n.pr<3||n.pr<8&&n.kc>0&&n.pr*4/n.kc<0.12)) return true;
    if(/kaum fett/.test(t)&&n.fa>5) return true;
    if(/moderaten kalorien/.test(t)&&n.kc>200) return true;
    if(/wenig zucker/.test(t)&&n.su>10) return true;
    if(/ballaststoff/.test(t)&&fib&&+n.fiber<3) return true;   // EU: „Ballaststoffquelle“ erst ab 3 g
    if(/glutenfrei/.test(t)&&glut) return true;
    return false; };
  for(let i=pros.length-1;i>=0;i--) if(badPro(pros[i].t)||n.heavy&&/naturbelassen/i.test(pros[i].t)) pros.splice(i,1);
  // Widerspruch vermeiden: „wenig Vitamine“ als Schwäche → kein „Vitamine“-Lob
  if(cons.some(c=>/wenig vitamine/i.test(c.t))) for(let i=pros.length-1;i>=0;i--) if(/^vitamine/i.test(pros[i].t)) pros.splice(i,1);
  // Ballaststoffe nur loben, wenn sie auf der Packung stehen (keine Schätzung)
  if(!fib) for(let i=pros.length-1;i>=0;i--){ const t0=pros[i].t; if(!/ballaststoff/i.test(t0)) continue;
    const t=t0.replace(/ (&|\+|und) Ballaststoffe\b/,"").replace(/^Ballaststoffe (&|\+|und) /,"");
    if(/ballaststoff/i.test(t)||t.length<4) pros.splice(i,1); else pros[i]={t:t.charAt(0).toUpperCase()+t.slice(1),w:pros[i].w}; }
  for(let i=pros.length-1;i>=0;i--) if(/^Vitamine ohne viel Zucker/.test(pros[i].t)&&n.su>=5) pros.splice(i,1);
  // Kalorien laut Packung passen nicht zu den Makros (Wert wurde korrigiert): keine genaue Zahl nennen, die nicht auf der Packung steht
  if(Math.abs((n.kcL||0)-n.kc)>5){ const fx=t=>t.replace(/^Nur \d+ kcal pro 100 g$/,"Wenig Kalorien").replace(/ \(\d+ kcal\)/,"");
    pros.forEach((x,i)=>{ pros[i]={t:fx(x.t),w:x.w}; }); cons.forEach((x,i)=>{ cons[i]={t:fx(x.t),w:x.w}; }); }
  // Vorab: Texte der Art, die bei diesem einen Produkt nicht ganz stimmen, passend umschreiben (oder streichen)
  const lowSalt=n.saKnown&&n.sa<=1.2;   // gleiche Grenze wie „Viel Salz“ mit Zahl
  for(let i=cons.length-1;i>=0;i--){ let t=cons[i].t; const t0=t;
    if(lowSalt&&/(salz|salzig)/i.test(t)&&!/\d/.test(t)) t=t.replace(/^Fertigprodukt: oft viel Salz & Zusätze$/,"Fertigprodukt mit Zusätzen").replace(/^Viel Salz & Zusätze$/,"Fertigprodukt mit Zusätzen")
      .replace(/, viel Salz & Pflanzenöl/,", mit Pflanzenöl").replace(/^Schwer & salzig, /,"Schwer, ").replace(/^Verarbeitet: Salz, Nitrit & Zusätze$/,"Verarbeitet: Nitrit & Zusätze")
      .replace(/^Salz, Nitrit & Zusätze/,"Nitrit & Zusätze").replace(/^Viel Fett & Salz$/,"Viel Fett").replace(/Zucker, Salz & Pflanzenöl/,"Zucker & Pflanzenöl").replace(/^Viel Salz & /,"");
    // Zucker/Salz/Öl nur nennen, wenn die Werte das hergeben (Sojasoße: kein Öl, kaum Zucker)
    if(/^(Zucker, Salz & Pflanzenöl|Zucker & Pflanzenöl)$/.test(t)||/^Fertigsoße mit Zucker & Öl$/.test(t)){
      const L=[n.su>=5?"Zucker":"", !lowSalt&&/Salz/.test(t)?"Salz":"", n.fa>=3?(/Pflanzenöl/.test(t)?"Pflanzenöl":"Öl"):""].filter(Boolean);
      const lst=L.length>1?L.slice(0,-1).join(", ")+" & "+L[L.length-1]:L[0]||"";
      t=/^Fertigsoße/.test(t)?(lst?"Fertigsoße mit "+lst:"Fertigsoße"):lst; }
    if(/^Etwas Zucker – in Maßen$/.test(t)&&n.su<2) t="";
    // „Zucker & …“ nur, wenn auch Zucker drin ist (ungesüßte Cornflakes)
    if(/^Zucker & (verarbeitetes Getreide|Weißmehl)/.test(t)&&n.su<5){ t=t.replace(/^Zucker & /,""); t=t.charAt(0).toUpperCase()+t.slice(1); }
    if(/^Wenig Protein für die Kalorien$/.test(t)&&n.pr>=15) t="";
    if(n.fa<8&&/^Viel Fett/.test(t)) t=/^Viel Fett & Salz$/.test(t)?(lowSalt?"":"Viel Salz"):"";
    if(/^Viel Fett, wenig Protein$/.test(t)&&n.pr>=10) t="Viel Fett im Verhältnis zum Protein";
    if(n.pr>=8&&/(kaum|ohne|fast kein) Protein/i.test(t)) t=t.replace(/, kaum Protein$/,"").replace(/ ohne Protein$/,"").replace(/^(Kaum|Fast kein) Protein.*$/,"");
    if(n.pr>=10&&/, wenig Protein$/.test(t)) t=t.replace(/, wenig Protein$/,"");
    if(/mehr Kalorien als magerer Fisch/.test(t)&&n.kc<150) t="";
    if(/(Versteckte Kalorien|mehr Kalorien als gedacht|Kalorienreicher als|Kalorien aus Milch)/i.test(t)&&pros.some(x=>/(wenig|kaum) kalorien|nur \d+ kcal/i.test(x.t))) t="";
    if(/Frittiert/i.test(t)&&/(cracker|salzstange|brezel|bretzel|pretzel|grissini|knacke|popcorn|zwieback|sticks|\btuc\b)/.test(n.h)) t=t.replace(/Frittiert/,"Gebacken");
    if(/nur ein teelöffel|viele kalorien/i.test(t)&&n.kc<60) t="";
    if(n.su<1&&/^(Purer )?Zucker ohne Nährstoffe/.test(t)) t="Kaum Nährstoffe";
    if(n.su<1&&/^Purer Zucker, macht nicht satt$/.test(t)) t="Macht nicht satt";
    if(/nur ein teelöffel/i.test(t)&&n.kc<200) t="";
    if(/^Gezuckerte Flocken/.test(t)&&n.su<10) t=t.replace(/^Gezuckerte Flocken/,"Verarbeitete Flocken");
    // Pizza, Burger, Döner sind Fast Food, aber nicht frittiert
    if(/frittier/i.test(t)&&(n.fa<8||!/(fritt|fritier|fried|pommes|fritten|nugget|chicken wings|wings|kroketten|rosti|puffer|reibekuchen|falafel|backfisch|fischstabchen|schnitzel|panier|crispy|chips|donut|krapfen|berliner)/.test(n.h)))
      t=t.replace(/^Weißmehl und Frittierfett/,n.fa>=10&&!lowSalt?"Weißmehl, viel Fett & Salz":"Weißmehl").replace(/^Verarbeitetes Getreide und Frittierfett/,n.fa>=10&&!lowSalt?"Verarbeitetes Getreide, viel Fett & Salz":"Verarbeitetes Getreide").replace(/^Frittiertes & Fertiges/,"Fast Food & Fertiges").replace(/^Frittiert, /,"");
    if(t!==t0){ if(t) cons[i]={t:t.charAt(0).toUpperCase()+t.slice(1),w:cons[i].w}; else cons.splice(i,1); }
  }
  for(let i=cons.length-1;i>=0;i--){ const t=cons[i].t, l=t.toLowerCase();
    if(/^kein protein/.test(l)&&n.pr>=3||/^(kaum|fast kein) protein/.test(l)&&n.pr>=8||/^wenig protein$/.test(l)&&n.pr>=12) { cons.splice(i,1); continue; }
    if(/weißmehl/.test(l)&&/(vollkorn|whole ?grain|wholegrain|integral|weetabix|corn|\bmais|hafer|\boat|reis|rice|buchweizen|hirse|quinoa|dinkel ?voll)/.test(n.h)){ cons[i]={t:t.replace(/Zucker & Weißmehl/,"Zucker & verarbeitetes Getreide").replace(/Weißmehl/,"Verarbeitetes Getreide"),w:cons[i].w}; continue; }
    if(/^wenig kalorien/.test(l)&&n.kc>120){ cons.splice(i,1); continue; }
    if(/^wenig protein für ein hauptgericht/.test(l)&&n.pr>=10){ cons.splice(i,1); continue; }
    if(/zucker/.test(l)&&n.su!=null&&n.su!==""&&+n.su<1&&!/(zugesetzt|süßstoff|zuckeralkohol|ohne zucker|weniger zucker|blutzucker)/.test(l)){ const f=R_SUGAR_FIX.find(([re])=>re.test(t)); if(f) cons[i]={t:f[1],w:cons[i].w}; else cons.splice(i,1); continue; }
    if(/salz|nitrit/.test(l)&&n.saKnown&&n.sa<0.6&&!R_SALTY.includes(n.id)){ cons.splice(i,1); continue; }
    if(/kaum carbs/.test(l)&&n.cb>=12){ cons.splice(i,1); continue; }
    if(/schnelle carbs/.test(l)&&pros.some(x=>/langsame.*carbs/i.test(x.t))){ cons.splice(i,1); continue; }
    if(/viel zucker/.test(l)&&n.su!=null&&n.su!==""&&+n.su<8){ cons.splice(i,1); continue; }
    if(/zucker aus getreide/.test(l)&&(n.su<1||!/(hafer|oat|reis|rice|dinkel|gerste|avena|riso|getreide)/.test(n.h))){ cons.splice(i,1); continue; }
    if(/mehr kalorien als gedacht/.test(l)&&n.kc<80){ cons.splice(i,1); continue; }
    if(/versteckte kalorien/.test(l)&&n.kc<100||/(viele kalorien|kalorienreich|kaloriendichte|nur ein teelöffel)/.test(l)&&n.kc<120&&!["honey","sugar"].includes(n.id)||/flüssige kalorien/.test(l)&&n.kc<25&&n.id!=="softdrink"){ cons.splice(i,1); continue; }
    if(/zucker/.test(l)&&!/zugesetzt|süßstoff|zuckeralkohol/.test(l)&&n.su<12&&!["sugar","softdrink","nectar","honey","juice","driedfruit"].includes(n.id)){
      const f=R_SUGAR_FIX.find(([re])=>re.test(t)); if(f) cons[i]={t:f[1],w:cons[i].w}; else if(/^viel zucker/.test(l)) cons.splice(i,1);
    }
  }
}
// Höchstens 3 gute und 3 schlechte Punkte, wichtigste zuerst, jedes Thema nur einmal
// Wichtige Wörter eines Textes (für "sagt nicht zweimal dasselbe")
const R_STOP=new Set(["fur","die","der","das","und","mit","haut","energie","lange","lang","gut","gute","guter","viel","viele","wenig","sehr","top","kaum","eine","einen","nach","beim","oder","ohne","dein","deine","bei","als","pro","kann","fur","ist","nur","noch"]);
function rKeys(t){ return NORM(t).split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!R_STOP.has(w)&&!/^\d/.test(w)).map(w=>w.slice(0,4)); }
function rateOut(score,pros,cons){
  const pick=(l,block)=>{ const seen=new Set(), keys=new Set(block||[]), out=[];
    l.sort((a,b)=>b.w-a.w).forEach(x=>{ const k=rTopic(x.t), ks=rKeys(x.t);
      if(seen.has(k)||out.length>=3||ks.some(w=>keys.has(w))) return;
      seen.add(k); ks.forEach(w=>keys.add(w)); out.push(x.t); });
    return out; };
  const bad=pick(cons);
  // Kein Widerspruch: wenn "Wenig Protein" schlecht ist, nicht gleichzeitig Protein loben
  const good=pick(pros,bad.some(t=>/(wenig|kaum|kein|fast kein) protein/i.test(t))?["prot"]:[]);
  return { score:Math.max(5,Math.min(98,Math.round(score))), good, bad, reasons:[] };
}
// Gut/Schlecht-Liste für die Anzeige (gleich für Essen und Pflege)
function rateList(sc){
  const g=sc.good||[], b=sc.bad||[];
  if(!g.length&&!b.length) return `<p class="sub">${esc((sc.reasons||[]).join(" "))}</p>`;
  return `<div class="rpc">${g.map(t=>`<div class="rp"><i>✓</i><span>${esc(noKc(t))}</span></div>`).join("")}${b.map(t=>`<div class="rc"><i>✕</i><span>${esc(noKc(t))}</span></div>`).join("")}</div>`;
}

// Qualität: Bio, Weide, Freiland, Wildfang leicht besser; einfache Haltung (nur wenn auf der Packung) leicht schlechter.
// Kein Abzug wegen des Markennamens: nur bewerten, was am Produkt steht.
// Nur kleine Unterschiede (max. ±4), weil Haltung am Namen nicht sicher erkennbar ist.
const R_ANIMAL=["poultry","redmeat","processedmeat","organ","broth","fattyfish","leanfish","egg","protdairy","kefir","dairy","cheese","butter"];
const R_BIO_BRANDS=["rewe bio","edeka bio","biobio","bio bio","alnatura","gut bio","gutbio","k-bio","k bio","dmbio","dm bio","naturgut","natur gut","dennree","andechser","sobbeke","zuruck zum ursprung","enerbio","demeter","bioland","naturland","nur nur natur","schrozberger","uplander","glaserne molkerei","bio wertkost","bio sonne","bio organic","biotrend","ja! bio","spar natur pur","naturkind","alnavit","berchtesgadener land bio"];
const R_BUDGET=["ja!","=ja","gut & gunstig","gut&gunstig","gut und gunstig","k-classic","k classic","kaufland classic","=tip","jeden tag","s-budget","muhlenhof","metzgerfrisch","meine metzgerei","gut ponholz","gut drei eichen","penny","=milsani","=milbona","=dulano","=aldi","aldi sud","aldi nord","=lidl","gutes land","chef select","=alesto","=freshona","=solevita","=crownfield","=cucina","goldahren","golden seafood","=almare","=kaufland"];
function rateQuality(item,id,h,add){
  const bn=" "+NORM(item.brand||"")+" ", all=h+bn, ani=R_ANIMAL.includes(id), fish=id==="fattyfish"||id==="leanfish";
  const bw=bn.trim().split(/[^a-z0-9!&-]+/).filter(Boolean);
  const bio=/(^|[^a-z])(bio|organic|oko|demeter|bioland|naturland)([^a-z]|$)/.test(all)||R_BIO_BRANDS.some(b=>bn.includes(" "+b)||bn.trim()===b);
  const weide=/(weide|grasgefuttert|gras gefuttert|heumilch|grass fed|heu-milch|alpenmilch bio)/.test(all);
  const free=/(freiland|auslauf|haltungsform 3|haltungsform 4|haltungsform 5|haltungsstufe 3|haltungsstufe 4|aussenklima|strohschwein|neuland|premium-haltung|faire haltung|fair & gut)/.test(all);
  const wild=fish&&/(wildlachs|wildfang|wild caught|wild gefangen|^ wild|alaska)/.test(all);
  const msc=fish&&/(msc|nachhaltig gefangen|nachhaltiger fang)/.test(all);
  const low=/(stallhaltung|bodenhaltung|kafighaltung|kleingruppe|haltungsform 1|haltungsform 2|haltungsstufe 1|haltungsstufe 2|aquakultur|zuchtlachs|aus zucht)/.test(all);
  const budget=R_BUDGET.some(b=>b[0]==="="?bw.includes(b.slice(1)):bn.includes(b));
  if(ani){
    let v=0, t=[];
    if(bio){ v+=3; t.push(id==="egg"?"Bio-Eier: beste Haltung":fish?"Bio: kontrollierte Herkunft":"Bio: bessere Haltung & Futter"); }
    if(weide){ v+=bio?1:3; t.push("Weidehaltung: mehr Omega-3"); }
    if(free&&!bio){ v+=3; t.push(id==="egg"?"Freiland: bessere Haltung":"Bessere Haltung (Stufe 3+)"); }
    if(wild){ v+=3; t.push("Wildfang statt Zucht"); }
    else if(msc&&!bio){ v+=1; t.push("MSC: nachhaltiger Fang"); }
    if(v){ add(Math.min(4,v),t[0],40); return; }
    if(low){ add(-3,id==="egg"?"Einfache Haltung (Bodenhaltung)":fish?"Aus Zucht (Aquakultur)":"Einfache Haltung (Stufe 1–2)",40); return; }
    // Kein Abzug nur wegen des Markennamens (Günstigmarke): rechtlich riskant (Herabsetzung, §§ 823/824 BGB, UWG) –
    // bewertet wird nur, was auf dem Produkt steht (Bio, Haltung, MSC, Nährwerte, Verarbeitung)
  } else if(bio&&!["sweets","softdrink","alcohol","chips","fastfood","sugar","cereal","ersatz","plantmilk","margarine","seedoil","readymeal","sauce","proteinbar"].includes(id)){
    add(2,"Bio: weniger Pestizide",20);
  }
}
