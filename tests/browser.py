"""Läuft die App in Chrome UND in WebKit (Technik von Safari/iPhone)? Dazu Lesbarkeit und Beschriftungen mit axe-core.

Lokal (im Repo-Ordner):  python3 -m http.server 8765 &   npm i --no-save axe-core@4   python3 tests/browser.py
Ohne axe-core läuft nur der Rest.
"""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get("APP_URL", "http://localhost:8765/index.html")
AXE = os.environ.get("AXE", "node_modules/axe-core/axe.min.js")
SEED = r"""()=>{ state=fresh(); state.onboarded=true; state.obDone=true; Object.assign(state.profile,{adult:true,termsOk:TERMS_V,name:"Max",sex:"m",age:30,height:180,weight:84,target:78,goal:"lose",activity:1.55,trainFreq:"3–4× pro Woche",trainType:"Krafttraining"});
 const T=todayIso(); for(let i=20;i>=0;i--){ const s=addDays(T,-i), d=state.days[s]=blankDay(); d.water=6; d.sleep=7-(i%3)*.5; d.skin=5+(i%4); d.steps=7000+i*100;
  d.meals=[["skyr",200,"breakfast"],["hafer",60,"breakfast"],["huhn",200,"lunch"],["reis",180,"lunch"],["ei",120,"dinner"]].map(x=>({uid:uid(),id:x[0],portion:x[1],slot:x[2]}));
  if(i%2==0) state.weights.push({date:s,kg:+(84+i*.08).toFixed(1)}); } state.profile.weight=lastWeight(); state.wrap={m:wrPrevMonth(),done:wrPrevMonth(),shown:0};   // Rückblick-Hinweis blendet sich ein und aus, stört die Kontrast-Messung
 save(); clearTimeout(ui.wrT); ui.wrBanner=null; render(); }"""
VIEWS = [(t, f"ui.dash=null;ui.modal=null;state.tab='{t}';render()") for t in ["heute", "coach", "sport", "verlauf", "profil"]]
VIEWS += [("mahlzeit", "state.tab='heute';ui.addSlot='breakfast';ui.dash='meal';render()")]
VIEWS += [(m + a, f"ui.dash=null;openModal('{m}'{','+repr(a) if a else ''})") for m, a in [("scan", ""), ("product", "skyr"), ("product", "cola"), ("details", ""), ("rem", ""), ("dayscore", ""),
    ("rueckblick", ""), ("pref", "gesundheit:stil"), ("goal", ""), ("body", ""), ("weigh", ""), ("stack", ""), ("custom", ""), ("steps", ""), ("entries", ""), ("gym", ""), ("reset", ""), ("privacy", ""),
    ("impressum", ""), ("quellen", ""), ("lang", ""), ("micok", ""), ("dish-save", ""), ("area", "haut"), ("area", "schlaf"), ("area", "haare"), ("area", "aussehen"), ("area", "gesundheit"), ("ph-add", ""), ("rezepte", "")]]
VIEWS += [("rezept", "ui.dash=null;openModal('rezepte');ui.rzSlot='dinner';openModal('rezept',rzList('dinner').L[0].r.id)")]
LOGIK = r"""async()=>{ const F=[], ok=(n,c)=>{ if(!c) F.push(n); }, keep=JSON.stringify(state);
 const back=()=>{ state=normalize(JSON.parse(keep)); state.date=todayIso(); ui.modal=null; ui.dash=null; R_SC.clear(); };
 // Makros passen immer zu den Kalorien, auch mit eigenem Richtwert
 for(const sex of ["m","w"]) for(const h of [150,165,180,195]) for(const w of [45,60,80,110,150]) for(const goal of ["lose","muscle","skin","energy"]) for(const own of [0,1200,1500,2000]){
  Object.assign(state.profile,{sex,height:h,weight:w,goal,target:goal==="lose"?w-5:w+3,kcalOwnOn:!!own,kcalOwn:own}); const t=targets(), s=t.protein*4+t.carbs*4+t.fat*9; if(Math.abs(s-t.kcal)>15||t.carbs<0||t.fat<20||t.protein<30) ok(`Makros ${sex} ${h} ${w} ${goal} ${own}: ${s} statt ${t.kcal}`,false); } back();
 // Vegan/vegetarisch: keine Fleischgerichte als bessere Alternative
 for(const stil of ["Vegan","Vegetarisch"]){ state.coach.answers={gesundheit:{stil}}; R_SC.clear(); for(const f of BASE_FOODS.filter(f=>f.type==="food")){ const a=altCandidates(f).filter(x=>altFits(scoreFood(x))); a.forEach(x=>ok(`${stil}: ${f.name} → ${x.name}`,!/(Gulasch|Chili con|Hähnchen|Pute|Rind|Lachs|Hühner|Schinken)/.test(x.name))); } } back();
 // Unverträglichkeiten werden bei naheliegenden Lebensmitteln erkannt
 for(const [intol,L] of [["Gluten",["Schnitzel","Fischstäbchen","Burger","Döner","Sojasauce","Brownie","Salzstangen"]],["Laktose",["Pizza Margherita","Lasagne","Pfannkuchen","Nutella"]],["Nüsse",["Pesto","Müsli","Nutella"]]]){ state.coach.answers={gesundheit:{intol:[intol]}}; R_SC.clear();
  L.forEach(n=>{ const f=BASE_FOODS.find(x=>x.name===n); ok(`${intol}: ${n} ohne Hinweis`,!f||(scoreFood(f).perso||[]).some(p=>/Unverträglichkeit/.test(p.src||""))); }); } back();
 // Jede Skript-Datei wird vorab geladen (sonst lädt der erste Start alles nacheinander)
 const pre=new Set([...document.querySelectorAll('link[rel=preload][as=script]')].map(x=>x.href)); [...document.querySelectorAll('body script[src]')].filter(x=>!x.src.includes("/i18n/")).forEach(x=>ok("Nicht vorab geladen: "+x.src,pre.has(x.src)));
 // Training: startet mit den Werten vom letzten Mal, Steigerung in kleinen Schritten, geänderter Plan gilt
 { const W=state.workouts, e=defaultRoutines()[0].days[0].exercises[0], mk=(kg,reps)=>state.workouts=[{id:"t",date:addDays(todayIso(),-2),exercises:[{id:e.id,sets:[{kg,reps,done:true},{kg,reps,done:true}]}]}], S=x=>(x||[]).map(setTxt).join(" ");
   state.workouts=[]; ok("Plan-Start ohne Verlauf",S(planSets(e))===S(e.sets)&&!nextStep(e.id)); mk(45,8); ok("Plan-Start nimmt letztes Mal",planSets(e).every(s=>s.kg===45&&s.reps===8&&!s.done)); ok("Steigerung +1 Wdh",nextStep(e.id)[0].kg===45&&nextStep(e.id)[0].reps===9);
   mk(45,10); ok("Steigerung Gewicht",nextStep(e.id)[0].kg===47.5&&nextStep(e.id)[0].reps<10); ok("Geänderter Plan gilt",S(planSets(Object.assign({ed:todayIso()},e)))===S(e.sets)); state.workouts=W; }
 // Wochenrückblick: der angefangene heutige Tag zieht den Schnitt nicht runter
 { const D=state.days, f=foods().find(x=>!x.hidden), mk=g=>Object.assign(blankDay(),{meals:[{uid:uid(),id:f.id,slot:"lunch",portion:g}]}), t=todayIso(), ws=weekStart(t);
   state.days={[t]:mk(10)}; const solo=rbStats("w",0); ok("Rückblick nur heute",solo.logged===1&&solo.kcal!=null); if(ws<t){ state.days={[ws]:mk(1000),[t]:mk(10)}; const x=rbStats("w",0); ok("Rückblick zählt angefangenen Tag mit",x.logged===2&&Math.abs(x.kcal-line(f,1000).kcal)<2); } state.days=D; }
 // Rekorde: mehr Gewicht zählt, das erste Mal nicht.
 { const W=state.workouts, mk=(id,d,kg,reps)=>({id,date:addDays(todayIso(),d),exercises:[{id:"bp",sets:[{kg,reps,done:true}]}]});
   state.workouts=[mk("a",-9,40,8),mk("b",-6,42.5,6),mk("c",-3,42.5,5)]; ok("Rekorde",woRecords("a").length===0&&woRecords("b").length===1&&woRecords("c").length===0); state.workouts=W; }
 // Süße Gerichte zählen als Süßes, ungesüßtes Obst als Obst, Eintöpfe nicht als Fast Food
 for(const [n,c] of [["Himbeereis","sweets"],["Zabaione (mit Alkohol)","sweets"],["Karamellsauce","sweets"],["Rhabarberkompott mit Süßstoff","fruit"],["Apfelmus ungesüßt","fruit"],["Spinatauflauf/Spinatpudding","mixedmeal"],["Porridge gesüßt, mit Wasser","mixedmeal"],["Cheeseburger","fastfood"],["Kartoffelchips/Stapelchips, diverse Sorten","chips"],["Cappuccino Instantpulver, gesüßt","sweets"],["Hamburger National (Steckrüben-Kartoffel-Eintopf mit Poularde)","mixedmeal"]]){ const r=BLSDB.rows.find(x=>x[1]===n); ok(`${n} nicht als ${c} erkannt`,r&&rClassify(blsItem(r)).cat.id===c); }
 // Bundeslebensmittelschlüssel
 ok("BLS nicht geladen",BLSDB.ok&&BLSDB.rows.length>6000); ok("Reh Rücken nicht gefunden",blsSearch("rehrücken",8).some(x=>/^Reh Rücken/.test(x.name)));
 BLSDB.rows.forEach(r=>{ const it=blsItem(r), s=scoreFood(it); if(s.score==null||!(s.score>=5&&s.score<=98)) ok("BLS ohne Score: "+it.name,false); if(it.protein+it.carbs+it.fat>102||it.sugar>it.carbs+1.1) ok("BLS Werte: "+it.name,false); }); R_SC.clear();
 // Datensicherung: hin und zurück gleich, kaputte Einträge fliegen raus, Export eines alten Tages
 const b=checkImport(JSON.stringify({app:"Life Maxxing",data:state})); ok("Sicherung",b&&b.weights.length===state.weights.length&&Object.keys(b.days).length===Object.keys(state.days).length);
 const k=checkImport(JSON.stringify({profile:{adult:true},workouts:[null,{},{date:"x"}],weights:[{date:"2026-99-99",kg:5}],measures:[null]})); ok("Kaputte Einträge",k&&!k.workouts.length&&!k.weights.length&&!k.measures.length);
 // Speicher voll: Training bleibt offen
 back(); const si=Storage.prototype.setItem; ui.workout={name:"T",t0:Date.now()-6e5,exercises:[{id:"plank",sets:[{kg:0,reps:0,sec:30,done:true}]}]}; render(); Storage.prototype.setItem=function(){ throw new Error("voll"); };
 const x=document.createElement("button"); x.dataset.act="finish-wo"; document.getElementById("app").append(x); x.click(); ok("Training bei vollem Speicher verloren",ui.workout&&!state.workouts.length); Storage.prototype.setItem=si; ui.workout=null; stopTick();
 // Rezepte: alle Zutaten vorhanden, nie deutlich über dem Ziel, Ernährungsform eingehalten, Summe im Tagebuch stimmt, Rückgängig
 back(); RZ.forEach(r=>r.z.forEach(z=>ok(`Rezept ${r.id}: ${z[0]} fehlt`,rzFood(z[0]))));
 for(const stil of ["Ausgewogen","Vegan","Vegetarisch"]) for(const intol of [[],["Laktose"],["Gluten"],["Nüsse"],["Laktose","Gluten","Nüsse"]]) for(const n of [0,1,4]){
  state.coach.answers={gesundheit:{stil,intol}}; day().meals=Array.from({length:n},()=>({uid:uid(),id:"reis",slot:"lunch",portion:500})); const D=dietCtx();
  for(const s of ["breakfast","lunch","dinner","snack"]){ const {z,L}=rzList(s); ok(`Rezepte leer: ${stil} ${intol} ${s} ${z.T}`,L.length);
   L.forEach(x=>{ ok("Rezept zu groß: "+x.r.id,x.s.kcal-z.T<=Math.max(40,z.T*.1)+1); ok("Rezept passt nicht zur Ernährung: "+x.r.id,rzOk(x.r,D)&&!(stil==="Vegan"&&x.L.some(i=>["ei","lachs","huhn","rind","quark","skyr"].includes(i.f.id)))); }); } }
 back(); { ui.rzSlot="dinner"; const x=rzList("dinner").L[0], k=totals().kcal, n=day().meals.length, u=rzAdd(x.r.id); ok("Rezept-Summe im Tagebuch",Math.abs(totals().kcal-k-x.s.kcal)<1&&day().meals.length===n+u.length); ui.rzSlot=null; } back();
 // Texterkennung: Tausenderpunkt, Schokolade ist kein Kakao, Eier im Rührei nicht doppelt, Belag im Wort, roh ≠ gekocht, Diktat ohne Kommas, Liter
 { const P=x=>smartParse(x).items.map(i=>[i.name.split(" ")[0],i.grams]), eq=(x,...w)=>ok("Text: "+x+" → "+JSON.stringify(P(x)),JSON.stringify(P(x))===JSON.stringify(w));
   eq("1.000 g Quark",["Magerquark",1000]); eq("1,5 Liter Wasser",["Wasser",1500]); eq("2 x 0,5 l Bier",["Bier",1000]); eq("Bier 0,5",["Bier",500]); eq("1/2 Bier",["Bier",250]); eq("eine Tafel Schokolade",["Vollmilchschokolade",100]);
   eq("Rührei aus 3 Eiern",["Rührei",165]); eq("zwei Käsebrote",["Mischbrot",90],["Emmentaler",50]); eq("Leberkässemmel",["Brötchen",60],["Leberkäse",100]); eq("halbe Pizza",["Pizza",150]);
   eq("80 g Reis trocken",["Reis",80]); ok("Reis trocken mit Kalorien von gekochtem",smartParse("80 g Reis trocken").items[0].kcal>300); ok("Nudeln trocken",(smartParse("100 g Nudeln trocken").items[0]||{}).kcal>300);
   eq("zwei Eier 200 g Skyr eine Banane",["Ei",120],["Skyr",200],["Banane",120]); eq("Reis 150 g Hähnchen 200 g",["Reis",150],["Hähnchenbrust",200]); eq("Döner mit allem",["Döner",350]); eq("6er Chicken Nuggets",["Chicken",108]);
   const m=smartParse("morgens 2 Eier mittags Pizza abends Salat").items.map(i=>i.slot).join(); ok("Tageszeiten ohne Kommas: "+m,m==="breakfast,lunch,dinner"); }
 // Übliche Menge richtet sich nach dem Gericht, nicht nach der Soße im Namen (kein Esslöffel Pizza)
 for(const [n,g] of [["Pizza Hawaii (mit Tomatensauce, Mozzarella, Ananas, Schinken)",350],["Gurkensalat mit Essigmarinade",150],["Schweinebraten ohne Sauce",150],["Pommes frites mit Ketchup",150]]){ const r=BLSDB.rows.find(x=>x[1]===n), u=r&&unitsFor(blsItem(r)).find(x=>x.d); ok(`Übliche Menge ${n}: ${u&&u.g}`,u&&u.g===g); }
 // „Rückgängig“ nimmt immer den letzten Eintrag zurück, nie einen früheren
 { back(); const n=()=>day().meals.length, hit=(act,d)=>{ const x=document.createElement("button"); x.dataset.act=act; Object.assign(x.dataset,d||{}); document.getElementById("app").append(x); x.click(); };
   state.tab="heute"; ui.rzSlot="dinner"; const n0=n(); hit("rz-add",{id:rzList("dinner").L[0].r.id}); const n1=n(); ui.addSlot="lunch"; hit("quick-add",{id:"banane"}); ok("Eintragen mit Rückgängig",n()===n1+1&&!!ui.undo); hit("undo-meal"); ok("Rückgängig trifft den letzten Eintrag",n()===n1&&n1>n0&&!day().meals.some(m=>m.id==="banane"&&m.slot==="lunch")); ui.toast=null; ui.rzSlot=null; back(); }
 // Kaputte Tagebuch-Werte: ohne Menge weg, ohne Mahlzeit sichtbar machen, keine NaN
 { const x=normalize({profile:{},days:{"2026-01-01":{meals:[{id:"ei"},{id:"ei",portion:"abc"},{id:"ei",portion:-5},{id:"ei",portion:"60"},{id:"ei",portion:1e9,slot:"lunch",uid:"a"}],steps:"viele",sleep:{}}},customs:[{id:"c-1",kcal:"viel"}]}), d=x.days["2026-01-01"];
   ok("Tagebuch bereinigt",d.meals.length===2&&d.meals[0].portion===60&&d.meals[0].slot==="snack"&&!!d.meals[0].uid&&d.meals[1].portion===10000&&d.steps===undefined&&d.sleep===undefined&&x.customs[0].kcal===0); }
 ok("Barcode-Prüfziffer",bcOk("4006381333931")&&!bcOk("4006381333932")&&bcOk("96385074")&&bcOk("036000291452"));
 ok("Plank zählt Sekunden",isTimed({id:"plank",sets:[{kg:0,reps:0,sec:0}]}));
 back(); save(); render(); return F.slice(0,12); }"""

def run():
    bad = []
    axe = open(AXE, encoding="utf-8").read() if os.path.exists(AXE) else None
    with sync_playwright() as p:
        for eng in ("chromium", "webkit"):
            b = getattr(p, eng).launch()
            for theme in ("light", "dark"):
                c = b.new_context(viewport={"width": 390, "height": 844}, locale="de-DE", has_touch=True, service_workers="block", bypass_csp=True)
                g = c.new_page(); errs = []
                g.on("pageerror", lambda e: errs.append(str(e)))
                g.goto(URL); g.wait_for_function("()=>BLSDB.ok&&FOODDB.ok", timeout=60000); g.evaluate(SEED)
                if theme == "light":
                    for f in g.evaluate(LOGIK): bad.append(f"{eng}: {f}")
                g.evaluate(f"()=>{{state.profile.theme='{theme}';applyTheme();render()}}")
                if axe and eng == "chromium": g.evaluate(axe)
                for n, js in VIEWS:
                    g.evaluate("()=>{" + js + "}"); g.wait_for_timeout(350)
                    o = g.evaluate("()=>{const a=document.getElementById('app').getBoundingClientRect();const t=document.getElementById('app').innerText;return [document.documentElement.scrollWidth>innerWidth+1,/undefined|NaN|\\[object/.test(t)]}")
                    if o[0]: bad.append(f"{eng} {theme} {n}: breiter als der Bildschirm")
                    if o[1]: bad.append(f"{eng} {theme} {n}: undefined/NaN im Text")
                    if axe and eng == "chromium":
                        for v in g.evaluate("async()=>(await axe.run(document,{runOnly:['color-contrast','button-name','label','link-name','image-alt','aria-allowed-attr','aria-valid-attr-value','aria-required-children','nested-interactive','duplicate-id-aria']})).violations.map(v=>v.id+': '+v.nodes.slice(0,2).map(x=>x.html.slice(0,110)).join(' | '))"):
                            bad.append(f"{theme} {n}: {v}")
                if theme == "light":   # Fenster schnell zu und wieder auf: darf die App nie verlassen (Zurück-Verlauf, vor allem Safari)
                    try:
                        for _ in range(8):
                            for js in ("ui.dash=null;openModal('scan')", "ui.modal=null;render()", "ui.addSlot='breakfast';ui.dash='meal';render()", "ui.dash=null;render()"): g.evaluate("()=>{" + js + "}"); g.wait_for_timeout(15)
                        g.wait_for_timeout(1200); g.evaluate("()=>state.tab")
                        if g.url.split("#")[0].split("?")[0] != URL: bad.append(f"{eng}: App durch schnelles Tippen verlassen")
                        g.evaluate("()=>openModal('scan')"); g.wait_for_timeout(700); g.evaluate("()=>history.back()"); g.wait_for_timeout(500)
                        if g.evaluate("()=>!!ui.modal") or g.url.split("?")[0] != URL: bad.append(f"{eng}: Zurück schließt das Fenster nicht")
                    except Exception as e: bad.append(f"{eng}: App durch schnelles Tippen verlassen ({str(e)[:60]})")
                if errs: bad.append(f"{eng} {theme}: JavaScript-Fehler {errs[:3]}")
                c.close()
            b.close()
    print("=== Chrome + WebKit (Safari), hell/dunkel,", len(VIEWS), "Ansichten", "+ axe-core" if axe else "(ohne axe-core)")
    for x in dict.fromkeys(bad): print("    ❌", x)
    print("ERGEBNIS:", "❌ Fehler gefunden" if bad else "✅ Alle Prüfungen bestanden"); sys.exit(1 if bad else 0)
run()
