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
VIEWS += [("sichern", "ui.dash=null;ui.modal=null;ui.bk={ph:true,file:null};openModal('backup');bkPrep()")]
VIEWS += [("rz-zutaten", "ui.dash=null;rzMem().have=['huhn','reis'];openModal('rz-zutaten')"), ("rezept-zutaten", "ui.dash=null;ui.rzSlot='dinner';openModal('rezepte')"), ("rezept-wert", "ui.dash=null;ui.rzRate=true;openModal('rezept',rzList('dinner').L[0].r.id);rzMem().have=[]")]
VIEWS += [("rezept", "ui.dash=null;openModal('rezepte');ui.rzSlot='dinner';openModal('rezept',rzList('dinner').L[0].r.id)")]
VIEWS += [("live", "ui.dash=null;ui.modal=null;ui.workout={name:'T',t0:Date.now(),exercises:[{id:'bp',sets:[{kg:60,reps:6,done:true},{kg:60,reps:6,done:false}]},{id:'plank',sets:[{kg:0,reps:0,sec:30,done:false}]}]};addWarm(ui.workout.exercises[0]);ui.rest=60;render()"), ("uebungsmenue", "openModal('ex-menu',{d:null,e:0})"), ("tauschen", "ui.swap={d:null,e:0};openModal('ex-swap')"),
    ("planmenue", "ui.workout=null;ui.rest=0;ui.swap=null;ui.plan=JSON.parse(JSON.stringify(defaultRoutines()[0]));openModal('ex-menu',{d:0,e:1})"), ("kalender", "ui.plan=null;ui.modal=null;ui.dash='calendar';ui.cal='month';render()"), ("kalender-jahr", "ui.cal='year';render()"), ("nachtragen", "ui.cal='month';openModal('wo-day','2026-01-05')")]
LOGIK = r"""async()=>{ const F=[], ok=(n,c)=>{ if(!c) F.push(n); }, keep=JSON.stringify(state);
 const back=()=>{ state=normalize(JSON.parse(keep)); state.date=todayIso(); ui.modal=null; ui.dash=null; R_SC.clear(); };
 // Suche und Text: Alltagswörter der Primal-Zielgruppe
 { back(); await new Promise(async r=>{ for(let i=0;i<200&&!(BLSDB.ok&&FOODDB.ok);i++) await new Promise(q=>setTimeout(q,100)); r(); });
   const first=q=>{ ui.query=q; const h=document.createElement("div"); h.innerHTML=scanResults(); ui.query=""; const b=h.querySelector(".ynm b"); return b?b.textContent:""; };
   if(BLSDB.ok) [["sonnenblumenöl",/^Sonnenblumenöl/],["rapsöl",/^Rapsöl/],["leber",/^Rind Leber, roh/],["rinderleber",/^Rind Leber, roh/],["ribeye",/^Rind Hochrippe, roh/],["talg",/Rindertalg/],["olivenöl",/^Olivenöl/],["leberkäse",/^Leberkäse/],["beef",/^Rindersteak/],["eier",/^Ei$/]].forEach(([q,re])=>ok("Suche „"+q+"“ zeigt zuerst "+first(q),re.test(first(q))));
   if(BLSDB.ok&&FOODDB.ok) [["2 eier",/^Ei$/],["200 g skyr",/^Skyr Natur/],["halbe avocado",/^Avocado/],["schrimps",/^Garnelen/],["linsen",/^Linsen gekocht/],["schokolade",/^Vollmilchschokolade/],["ente",/^Ente/],["topfen",/^Magerquark/],["erdäpfel",/^Kartoffeln gekocht/],["vogerlsalat",/^Feldsalat/],["tomatensaft",/^Tomatensaft/],["zwiebelrostbraten",/Rostbraten/],["kinderriegel",/kinder riegel/i],
     ["döner teller",/^Döner/],["schweinsbraten",/^Schweinebraten/],["jogurt",/^Naturjoghurt/],["rinderhüfte",/^Rind Hüfte/],["hirse",/^Hirse/]].forEach(([q,re])=>ok("Suche „"+q+"“ zeigt zuerst "+first(q),re.test(first(q))));
   { let n=0, e=0; try{ await jsonRows('{"rows":[["1","A"],["2","B"]',L=>n+=L.length); }catch(x){ e=1; } ok("Halbe Datenbank wird still übernommen",e===1&&n===0); await jsonRows('{"rows":[["1","A"],["2","B"]]}',L=>n+=L.length); ok("Datenbank lesen",n===2); }
   const parts=t=>smartParse(t).items.map(i=>i.name).join(" + ");
   ok("„3 Eier in Butter gebraten“ verliert die Eier: "+parts("3 Eier in Butter gebraten"),parts("3 Eier in Butter gebraten")==="Ei + Butter");
   if(BLSDB.ok&&FOODDB.ok){ const pg=t=>smartParse(t).items.map(i=>i.name.replace(/ \(roh\)|,? roh| gekocht/g,"")+" "+i.grams).join(" + ");   // Text → Lebensmittel und Gramm
     [["Haferflocken mit Milch, keine Butter","Haferflocken 50 + Vollmilch 150"],["Kaffee mit etwas Milch und ohne Zucker","Kaffee 200 + Vollmilch 30"],["Brot mit Butter, aber ohne Käse, und ein Ei","Vollkornbrot 45 + Butter 8 + Ei 60"],["Burger ohne Käse und Pommes","Burger 220 + Pommes 150"],["Kaffee ohne Zucker und Milch","Kaffee 200"],
      ["zweihundertfünfzig Gramm Magerquark","Magerquark 250"],["fünfhundert Milliliter Milch","Vollmilch 500"],["ein Pfund Hackfleisch","Hackfleisch 500"],["zwei bis drei Eier","Ei 150"],["zwei halbe Brötchen","Brötchen 60"],["eine Halbe Bier","Bier 500"],["30 g Whey in Wasser","Proteinpulver 30 + Wasser 250"],["Cola ohne Zucker","Cola Zero 330"],
      ["zwei gekochte Eier","Ei 120"],["Sushi","Sushi 200"],["zwei Eiweiß und ein Ei","Hühnerei Eiklar 66 + Ei 60"]].forEach(([t,w])=>ok("„"+t+"“ → "+pg(t)+" statt "+w,pg(t)===w));
     const m=t=>smartParse(t).miss.join("|"); ok("Unbekanntes Wort still verloren",/kantine/.test(m("Kantine Schnitzel mit Kartoffelsalat"))||/kantine/.test(m("Schnitzel Kantine"))); ok("„beim Bäcker“ stört",pg("beim Bäcker eine Butterbrezel").startsWith("Brezel 90")&&!m("beim Bäcker eine Butterbrezel"));
     // Gerichte aus dem Bundeslebensmittelschlüssel: die Menge kommt vom Gericht, nicht von Soße, Brühe oder Zucker im Namen
     const du=n=>{ const r=BLSDB.rows.find(x=>x[1].startsWith(n)), d=r&&unitsFor(blsItem(r)).find(u=>u.d); return d?d.g:0; };
     [["Kartoffelsuppe mit Gemüsebrühe",250],["Quarkklöße mit",60],["Tomatensuppe mit Fleischbrühe",250],["Pizza Margherita (mit",300],["Risotto gedünstet mit Gemüsebrühe",250],["Lachs gebraten, in Grundsauce",100]].forEach(([n,g])=>ok("Standardmenge "+n+": "+du(n)+" g",du(n)>=g)); }
   { back(); Object.assign(state.profile,{goal:"lose",kcalOwnOn:false}); state.adapt={week:weekStart(todayIso()),from:2020,to:2110,ratio:1.04,ok:true,seen:false}; const a=adaptNote(), h=detailsSheet(); state.profile.kcalOwnOn=true; state.profile.kcalOwn=1800;
     ok("Eigener Richtwert: Tempo oder „Richtwert angepasst“ ohne Wirkung sichtbar",/Abnehm-Tempo/.test(h)&&!/Abnehm-Tempo/.test(detailsSheet())&&!!a&&!adaptNote());
     // Hautanalyse: deutlicher, aber noch unsicherer Unterschied ist nicht „kein klarer Unterschied“
     back(); state.days={}; const T=todayIso(); for(let i=13;i>=0;i--){ const d=state.days[addDays(T,-i)]=blankDay(), sw=x=>x%3===0; d.meals=[["hafer",150],["reis",400],["huhn",250]].concat(sw(i)?[["schoko",150]]:[]).map(x=>({uid:uid(),id:x[0],portion:x[1],slot:"lunch"})); d.skin=sw(i+1)?5:7; }
     const c=(skinInfo().cov||[]).find(x=>x.id==="sugar"); ok("Hautanalyse: sichtbarer Unterschied wird als keiner gemeldet",!!c&&c.ok&&c.hint&&!/Kein klarer Unterschied bei:[^.]*Zucker/.test(skinCard())); back(); }
   { const B=window.BLS_TR; window.BLS_TR={s:{"Rind Hochrippe":"Beef rib (ribeye)","Tomate":"Tomato"},p:{roh:"raw","gebraten ohne Fett (Pfanne)":"pan-fried without fat",Konserve:"canned"}};
     ok("BLS-Namen in anderen Sprachen",trBls("Rind Hochrippe, roh")==="Beef rib (ribeye, raw)"&&trBls("Tomate roh")==="Tomato (raw)"&&trBls("Tomate mit Sauce")===null&&trBls("Tomatensuppe")===null); window.BLS_TR=B; }
   ok("Thunfisch in Öl bleibt ein Lebensmittel",!/ \+ /.test(parts("Thunfisch in Öl")));
   if(BLSDB.ok){ ok("„100 g Leber“ ist nicht Leberkäse",/^Rind Leber/.test(parts("100 g Leber"))); ok("Rapsöl ist nicht Olivenöl",/^Rapsöl/.test(parts("1 EL Rapsöl")));
     const f=n=>blsItem(BLSDB.rows.find(x=>x[1]===n)), t=scoreFood(f("Rinderfett/Rindertalg"),"skin"), b=scoreFood(f("Butterschmalz"),"skin");
     ok("Tierisches Kochfett steht bei Haut über Olivenöl oder wird als ungesättigt gelobt",t.score<scoreFood(foods().find(x=>x.name==="Olivenöl"),"skin").score-15&&b.score<80&&!/Ungesättigt|Zink/.test(JSON.stringify([t.good,b.good,t.perso]))); }
   state.coach.answers.gesundheit={stil:"Primal"}; R_SC.clear();
   const note=n=>scoreFood(foods().find(x=>x.name===n),"muscle").notes.some(x=>/Getreide/.test(x));
   ok("Primal: Getreide-Hinweis bei Brot und Haferflocken, nicht bei Kartoffeln",note("Vollkornbrot")&&note("Toastbrot")&&note("Haferflocken")&&!note("Kartoffeln gekocht")); back(); }
 // Startroutine: ohne Haut-Problem keine Skincare
 { back(); state.coach.answers={gesundheit:{stil:"Ausgewogen"},haut:{stoert:["Nichts Bestimmtes"]}}; state.profile.goal="lose"; state.profile.areas=[]; ok("Skincare in der Routine ohne Haut-Problem",!buildRoutine().some(r=>r.id==="ob-haut"));
   state.coach.answers.haut={stoert:["Unreinheiten"]}; ok("Skincare fehlt trotz Unreinheiten",buildRoutine().some(r=>r.id==="ob-haut")); back(); }
 // Makros passen immer zu den Kalorien, auch mit eigenem Richtwert
 for(const sex of ["m","w"]) for(const h of [150,165,180,195]) for(const w of [45,60,80,110,150]) for(const goal of ["lose","muscle","skin","energy"]) for(const own of [0,1200,1500,2000]){
  Object.assign(state.profile,{sex,height:h,weight:w,goal,target:goal==="lose"?w-5:w+3,kcalOwnOn:!!own,kcalOwn:own}); const t=targets(), s=t.protein*4+t.carbs*4+t.fat*9; if(Math.abs(s-t.kcal)>15||t.carbs<0||t.fat<20||t.protein<30) ok(`Makros ${sex} ${h} ${w} ${goal} ${own}: ${s} statt ${t.kcal}`,false); } back();
 // Vegan/vegetarisch: keine Fleischgerichte als bessere Alternative
 for(const stil of ["Vegan","Vegetarisch"]){ state.coach.answers={gesundheit:{stil}}; R_SC.clear(); for(const f of BASE_FOODS.filter(f=>f.type==="food")){ const a=altCandidates(f).filter(x=>altFits(scoreFood(x))); a.forEach(x=>ok(`${stil}: ${f.name} → ${x.name}`,!/(Gulasch|Chili con|Hähnchen|Pute|Rind|Lachs|Hühner|Schinken)/.test(x.name))); } } back();
 // Unverträglichkeiten werden bei naheliegenden Lebensmitteln erkannt
 for(const [intol,L] of [["Gluten",["Schnitzel","Fischstäbchen","Burger","Döner","Sojasauce","Brownie","Salzstangen"]],["Laktose",["Pizza Margherita","Lasagne","Pfannkuchen","Nutella"]],["Nüsse",["Pesto","Müsli","Nutella"]],["Ei",["Ei","Rührei","Mayonnaise","Pfannkuchen","Kuchen"]],["Fisch",["Lachsfilet (roh)","Garnelen","Thunfisch Dose","Sushi"]]]){ state.coach.answers={gesundheit:{intol:[intol]}}; R_SC.clear();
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
 // Training speichern: nur erledigte Sätze, Aufwärmsätze zählen nirgends mit, unterstützte Übungen: weniger Hilfe = Rekord
 { const W=state.workouts, D=state.days; state.workouts=[]; state.days={}; const w={name:"T",t0:Date.now()-6e5,exercises:[{id:"bp",sets:[{kg:60,reps:6,done:true},{kg:60,reps:6,done:false}]},{id:"sq",sets:[{kg:80,reps:6,done:false}]},{id:"pull_assist",sets:[{kg:20,reps:8,done:true}]}]};
   addWarm(w.exercises[0]); w.exercises[0].sets[0].done=true; woStore(w); const x=state.workouts[0]; ok("Training speichern",x&&x.sets===2&&x.volume===360&&x.exercises.length===2&&x.exercises[0].warm.length===1&&x.exercises[0].warm[0].kg===30&&lastSet("sq")==="–"&&lastDone("bp").sets.length===1);
   const mk=(d,kg)=>({id:"a"+d,date:addDays(todayIso(),d),exercises:[{id:"pull_assist",sets:[{kg,reps:10,done:true}]}]}); state.workouts=[mk(-9,30),mk(-6,25),mk(-3,40)]; ok("Unterstützung: weniger ist besser",woRecords("a-6").length===1&&!woRecords("a-3").length&&nextStep("pull_assist")[0].kg===37.5&&exSessions("pull_assist")[0].vol===0);
   ok("Gelöschte Routinen bleiben gelöscht",normalizeRoutines([]).length===0&&normalizeRoutines(undefined).length===1); state.workouts=W; state.days=D; }
 // Gym-Import: Datum in allen App-Sprachen, lbs je Zeile, Dauer nur wenn sie dasteht, kaputte Zeilen gezählt, ähnliche Namen nicht falsch zugeordnet
 { const H='"title","start_time","end_time","exercise_title","set_type","weight_kg","reps"\n', h=d=>{ const r=gymParse(H+`"X","${d}","${d}","Bench Press (Barbell)","normal",80,5\n`); return r&&r.workouts[0]&&r.workouts[0].date; };
   for(const [t,d] of [["26 März 2025, 18:05","2025-03-26"],["21 août 2024, 18:00","2024-08-21"],["3 juil. 2024, 18:00","2024-07-03"],["3 juin 2024, 18:00","2024-06-03"],["3 ene 2024, 18:00","2024-01-03"],["3 giu 2024, 18:00","2024-06-03"],["3 mrt. 2024, 18:00","2024-03-03"],["Mar 28, 2025, 5:29 PM","2025-03-28"]]) ok("Hevy-Datum "+t,h(t)===d);
   const f=gymParse("Date,Exercise,Category,Weight,Weight Unit,Reps,Distance,Distance Unit,Time\n2023-05-02,Bench Press,Chest,135.0,lbs,8,,,\n2023-05-02,Step Ups 16\" Box,Legs,20,kgs,8,,,\n2023-05-02,Squat,Legs,-5,kgs,8,,,\n"), L=f&&f.workouts[0]&&[...f.workouts[0].ex.values()]; ok("FitNotes lbs",L&&L.length===2&&L[0][0].kg===61.23&&f.workouts[0].min===0&&f.bad===1);
   const o=gymParse('Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Seconds\n2020-12-30 18:51:52,"E",1h 5m,"Squat (Barbell)",1,100,5,0\n'); ok("Strong ohne Einheit",o.unit===false&&o.workouts[0].min===65&&[...gymLbs(o).workouts[0].ex.values()][0][0].kg===45.36);
   for(const [n,id] of [["Incline Dumbbell Bench Press","bp_inc_db"],["Barbell Row","row"],["Machine Fly","pecdeck"],["Walking",null],["Pistol Squat",null],["Upright Row (Dumbbell)",null],["Side Plank",null],["Seated Machine Curl","preacher_machine"],["Calf Press on Leg Press","calf"],["Stiff Leg Deadlift (Barbell)","rdl"],["Chin Up (Weighted)","chin"]]) ok("Zuordnung "+n+" → "+gymMatch(n),gymMatch(n)===id); }
 // Gewichtsziel nach einem Richtungswechsel: Fortschritt ab dem Wendepunkt, nicht sofort 100 %
 { const T=todayIso(), g=(goal,target,L)=>{ state.profile.goal=goal; state.profile.target=target; state.weights=L.map(([d,kg])=>({date:addDays(T,d),kg})); return +(weightView().match(/Fortschritt (\d+) %/)||[])[1]; };
   ok("Fortschritt Wende",g("lose",75,[[-300,70],[-100,90],[0,84]])===40&&g("muscle",82,[[-300,84],[-100,78],[0,79]])===25&&g("lose",78,[[-60,86],[0,77.5]])===100&&g("muscle",80,[[-60,70],[0,73]])===30); back(); }
 // Monats-Story: „Schnell hinzugefügt“ ist kein Top-Lebensmittel, „Tage mit Score“ zählt nur Tage mit Score
 { const m=wrPrevMonth(), L=wrMonthDays(m); state.days={}; state.weights=[]; state.workouts=[]; state.customs=[{id:"q-1",type:"custom",hidden:true,name:"Schnell",v:2,kcal:100,protein:1,carbs:1,fat:1}];
   L.slice(0,5).forEach((s,i)=>{ state.days[s]=Object.assign(blankDay(),{meals:[{uid:uid(),id:"q-1",slot:"lunch",portion:100}].concat(i<3?[{uid:uid(),id:"skyr",slot:"lunch",portion:200}]:[])}); });
   const x=wrData(m); ok("Monats-Story",x&&x.logged===5&&x.scoreN===3&&x.top.length===1&&x.top[0].n===3&&x.streak===5); back(); }
 // Süße Gerichte zählen als Süßes, ungesüßtes Obst als Obst, Eintöpfe nicht als Fast Food
 for(const [n,c] of [["Himbeereis","sweets"],["Zabaione (mit Alkohol)","sweets"],["Karamellsauce","sweets"],["Rhabarberkompott mit Süßstoff","fruit"],["Apfelmus ungesüßt","fruit"],["Spinatauflauf/Spinatpudding","mixedmeal"],["Porridge gesüßt, mit Wasser","mixedmeal"],["Cheeseburger","fastfood"],["Kartoffelchips/Stapelchips, diverse Sorten","chips"],["Cappuccino Instantpulver, gesüßt","sweets"],["Hamburger National (Steckrüben-Kartoffel-Eintopf mit Poularde)","mixedmeal"]]){ const r=BLSDB.rows.find(x=>x[1]===n); ok(`${n} nicht als ${c} erkannt`,r&&rClassify(blsItem(r)).cat.id===c); }
 // Bundeslebensmittelschlüssel
 ok("BLS nicht geladen",BLSDB.ok&&BLSDB.rows.length>6000); ok("Reh Rücken nicht gefunden",blsSearch("rehrücken",8).some(x=>/^Reh Rücken/.test(x.name)));
 BLSDB.rows.forEach(r=>{ const it=blsItem(r), s=scoreFood(it); if(s.score==null||!(s.score>=5&&s.score<=98)) ok("BLS ohne Score: "+it.name,false); if(it.protein+it.carbs+it.fat>102||it.sugar>it.carbs+1.1) ok("BLS Werte: "+it.name,false); }); R_SC.clear();
 // Datensicherung: hin und zurück gleich, kaputte Einträge fliegen raus, Export eines alten Tages
 const b=checkImport(JSON.stringify({app:"Life Maxxing",data:state})); ok("Sicherung",b&&b.weights.length===state.weights.length&&Object.keys(b.days).length===Object.keys(state.days).length);
 const k=checkImport(JSON.stringify({profile:{adult:true},workouts:[null,{},{date:"x"}],weights:[{date:"2026-99-99",kg:5}],measures:[null]})); ok("Kaputte Einträge",k&&!k.workouts.length&&!k.weights.length&&!k.measures.length);
 // Fremde Datei: Grenzen wie bei der Eingabe (Mindest-Kalorien, Untergewicht, Alter), kein HTML über Zahlenfelder, keine fremden Freigaben
 { const I=(p,x)=>checkImport(JSON.stringify({app:"Life Maxxing",data:Object.assign({profile:Object.assign({adult:true,age:30,sex:"w",height:170,weight:60,target:40,goal:"lose"},p)},x)}));
   let d=I({kcalOwn:300,lang:"constructor",hsync:true,micOk:"2026-01-01"},{weights:[{date:"2026-12-02",kg:50},{date:"2026-12-01",kg:60},{date:"2026-12-03",kg:5}],measures:[{date:"2026-12-01",chest:'9" autofocus x="'}]});
   ok("Import: Grenzen",d.profile.target>=18.5*1.7*1.7&&d.profile.kcalOwn===1200&&d.profile.weight===50&&d.weights.length===2&&d.profile.lang===undefined); ok("Import: Freigaben übernommen",!d.profile.hsync&&!d.profile.micOk); ok("Import: Text im Zahlenfeld",d.measures[0].chest===0);
   ok("Import: unter 18",!I({age:15}).profile.adult&&!I({adult:"ja"}).profile.adult); ok("Import: __proto__",checkImport('{"profile":{"adult":true,"__proto__":{"termsOk":9}}}').profile.termsOk===undefined); }
 // Untergewicht: weder gelernter Bedarf noch eigener Wert liegen unter dem Bedarf laut Formel; Story lobt kein Abnehmen ins Untergewicht
 for(const goal of ["lose","skin","energy","muscle"]) for(const own of [false,true]){ Object.assign(state.profile,{sex:"m",height:180,weight:55,target:60,goal,kcalOwnOn:own,kcalOwn:1500}); state.adapt={ratio:.85}; ok("Untergewicht unter Bedarf: "+goal,targets().kcal>=tdeeFormula()-6); }
 { const m=wrPrevMonth(), ds=wrMonthDays(m); Object.assign(state.profile,{height:180,goal:"lose"}); state.days={}; ds.slice(0,9).forEach(s=>state.days[s]=Object.assign(blankDay(),{sleep:7})); state.weights=[{date:ds[0],kg:62},{date:ds[8],kg:56}]; ok("Story lobt Untergewicht",wrData(m).under===true); state.weights=[{date:ds[0],kg:90},{date:ds[8],kg:88}]; ok("Story: normales Abnehmen",wrData(m).under===false); } back();
 // „Unter 18“ im erneuten Fragebogen: kein Weg zurück in die App
 { state.onboarded=false; state.obRedo=true; state.step=0; state.profile.adult=false; render(); ok("Altersfrage mit Schließen",!document.querySelector('[data-act="ob-close"]')); obBack(); ok("Altersfrage umgangen",!state.onboarded); } back();
 // Übungsnamen wie __proto__ in Gym-Dateien
 { state.workouts=[]; state.customEx=[]; gymApply(gymParse('title,start_time,exercise_title,set_type,weight_kg,reps\nA,2026-12-01 10:00,__proto__,normal,50,5')); ok("Gym-Import __proto__",typeof state.workouts[0].exercises[0].id==="string"); } back();
 // Import passt nicht in den Speicher: alte Daten bleiben. Alles löschen: auch die aufgehobene Kopie ist weg
 { const old=state, n=state.weights.length, press=a=>{ const x=document.createElement("button"); x.dataset.act=a; document.getElementById("app").append(x); x.click(); }, st=Storage.prototype.setItem;
   ui.importData=checkImport(JSON.stringify({profile:{adult:true}})); let k=0; Storage.prototype.setItem=function(a,b){ if(a===KEY&&!k++) throw new Error("voll"); return st.call(this,a,b); }; press("import-go"); Storage.prototype.setItem=st; ok("Import bei vollem Speicher",state===old&&state.weights.length===n);
   localStorage.setItem(KEY+"-kaputt","{}"); localStorage.setItem(LIVE_KEY,"{}"); ui.resetTxt="LÖSCHEN"; press("reset-go"); await new Promise(r=>setTimeout(r,200)); ok("Alles löschen lässt Reste",localStorage.getItem(KEY+"-kaputt")===null&&localStorage.getItem(LIVE_KEY)===null&&JSON.parse(localStorage.getItem(KEY)||'{"weights":[]}').weights.length===0); } back();
 // Speicher voll: Training bleibt offen
 back(); const si=Storage.prototype.setItem; ui.workout={name:"T",t0:Date.now()-6e5,exercises:[{id:"plank",sets:[{kg:0,reps:0,sec:30,done:true}]}]}; render(); Storage.prototype.setItem=function(){ throw new Error("voll"); };
 const x=document.createElement("button"); x.dataset.act="finish-wo"; document.getElementById("app").append(x); x.click(); ok("Training bei vollem Speicher verloren",ui.workout&&!state.workouts.length); Storage.prototype.setItem=si; ui.workout=null; stopTick();
 // Einordnung (Dez 2026): Art hängt am Lebensmittel, nicht am Wort im Namen
 { const M=(name,kcal,protein,carbs,fat,sugar,salt,x)=>Object.assign({id:"db-q",type:"custom",src:"off",name,brand:"",kcal,protein,carbs,fat,sugar,salt},x||{}), K=i=>{ const c=rClassify(i).cat; return c&&c.id; };
  [["Sirup Orange ohne Zucker",2,0,0,0,0,0,"softdrink"],["Tomaten in Tomatensaft",23,1.2,3.4,.3,3,.3,"skinveg"],["Hähnchen Schnitzel",110,23,0,2,0,.2,"poultry"],["Haselnusscreme",579,7,45,39,18,0,"sweets"],["Pumpernickel",177,4.4,32,1.1,6,.7,"wholewheat"],
   ["Soy Sauce",67,13.3,6.7,0,0,16,"sauce"],["Kartoffel Salat",150,1.6,14,9.8,2.2,1,"readymeal"],["Gewürzgurken süß-sauer",31,.5,6.8,.1,6.7,1,"veg"],["Grapefruit alkoholfrei",24,.5,5,.5,4,0,"softdrink"],["Aceite de cacahuete",828,0,0,92,0,0,"seedoil"],["Aceite de oliva",828,0,0,92,0,0,"goodfat"],
   ["Quelle Medium",0,0,0,0,0,0,"water"],["Veganes Kokosgurt Mango",122,.8,11,8.2,7.5,.1,"ersatz"],["Orange",47,1,9,.2,8,0,"vitc"],["Mandeln",600,21,6,52,4,0,"nuts"]].forEach(t=>ok("Einordnung "+t[0]+": "+K(M(...t.slice(0,7)))+" statt "+t[7],K(M(...t.slice(0,7)))===t[7]));
  ok("Saft verliert nichts durch die Zucker-Gegenprobe",scoreFood(M("Apfelsaft",46,.1,11,.1,10,0),"skin").score>=40);
  const D=(i,k)=>{ const u=unitsFor(i).find(x=>x.d); return u&&u.k===k; }; ok("Portion Öl löffelweise",D(M("Erdnussöl",828,0,0,92,0,0),"el")); ok("Portion trockenes Porridge",unitsFor(M("Porridge",364,12,60,7,1,0)).find(x=>x.d).g<=60); ok("Reiswaffel als Stück",D(BASE_FOODS.find(f=>f.id==="g-reiswaffel"),"stueck"));
  ok("Bier mit 660 kcal ist unstimmig",rImplausible(M("Thai Beer",660,0,0,0,0,0)).includes("kcal"));
  const sn=q=>{ const o=ui.query; ui.query=q; const h=scanResults(); ui.query=o; return h; }; ok("Suche Leberkässemmel",/Leberkäse/.test(sn("Leberkässemmel"))); ok("Suche mit Handy-Apostroph",NORM("Kellogg’s")==="kellogg's"&&qTokens("gut und günstig quark").length===3); }
 // Rezepte: alle Zutaten vorhanden, nie deutlich über dem Ziel, Ernährungsform eingehalten, Summe im Tagebuch stimmt, Rückgängig
 back(); RZ.forEach(r=>r.z.forEach(z=>ok(`Rezept ${r.id}: ${z[0]} fehlt`,rzFood(z[0]))));
 for(const stil of ["Ausgewogen","Vegan","Vegetarisch"]) for(const intol of [[],["Laktose"],["Gluten"],["Nüsse"],["Ei"],["Fisch"],["Laktose","Gluten","Nüsse","Ei","Fisch"]]) for(const n of [0,1,4]){
  state.coach.answers={gesundheit:{stil,intol}}; day().meals=Array.from({length:n},()=>({uid:uid(),id:"reis",slot:"lunch",portion:500})); const D=dietCtx();
  for(const s of ["breakfast","lunch","dinner","snack"]){ const {z,L}=rzList(s); ok(`Rezepte leer: ${stil} ${intol} ${s} ${z.T}`,L.length);
   L.forEach(x=>{ ok("Rezept zu groß: "+x.r.id,x.s.kcal-z.T<=Math.max(40,z.T*.1)+1); ok("Rezept trotz Allergie "+intol+": "+x.r.id,!(intol.includes("Ei")&&x.L.some(i=>i.f.id==="ei"))&&!(intol.includes("Fisch")&&x.L.some(i=>/lachs|kabeljau|thunfisch|garnelen/.test(i.f.id)))&&!(intol.includes("Laktose")&&rzHas(x.r,"Milch"))); ok("Rezept passt nicht zur Ernährung: "+x.r.id,rzOk(x.r,D)&&!(stil==="Vegan"&&x.L.some(i=>["ei","lachs","huhn","rind","quark","skyr"].includes(i.f.id)))); }); } }
 back(); { ui.rzSlot="dinner"; const x=rzList("dinner").L[0], k=totals().kcal, n=day().meals.length, u=rzAdd(x.r.id); ok("Rezept-Summe im Tagebuch",Math.abs(totals().kcal-k-x.s.kcal)<1&&day().meals.length===n+u.length); ui.rzSlot=null; } back();
 // Rezepte: jede Zutat richtig einsortiert, Fotos da, Beilage tauschen, merken, ausblenden, Vorlieben, Hautanalyse, Abwechslung
 { const tier=new Set(["huhn","lachs","rind","g-rindersteak","g-hahnchenschenkel","g-kabeljau","thunfisch","g-garnelen","ei","skyr","quark","joghurt","g-vollmilch","g-butter","g-feta","g-parmesan","g-mozzarella","g-huttenkase","g-sahne","g-kartoffelpuree","g-griechischer-joghurt","g-honig"]);
  RZ.forEach(r=>{ if(r.z.some(z=>tier.has(z[0]))) ok("Rezept nicht vegan, aber so markiert: "+r.id,!rzOk(r,{veg:true,vegan:true})); ok("Rezept ohne Eiweiß-Teil oder Beilage: "+r.id,r.z.some(z=>z[2]!=="v")); ok("Beilage: "+r.id,!r.sw||RZ_SIDES[r.sw]===r.a[0]&&r.z.some(z=>z[0]===r.sw)); });
  const pics=await Promise.all(RZ.map(r=>fetch("rezepte/"+r.id+".webp",{method:"HEAD"}).then(x=>x.ok,()=>false))); RZ.forEach((r,i)=>ok("Rezeptfoto fehlt: "+r.id,pics[i]));
  back(); day().meals=[]; ui.rzSlot="lunch"; const g=id=>rzList("lunch").L.find(x=>x.r.id===id), a=g("hreis"); rzSwap("hreis"); const b=g("hreis"); ok("Beilage tauschen",a&&b&&a.L.some(i=>i.f.id==="reis")&&!b.L.some(i=>i.f.id==="reis")&&b.L.some(i=>i.f.id==="kartoffel")&&b.r.a[0]===RZ_SIDES.kartoffel&&Math.abs(a.s.kcal-b.s.kcal)<90);
  state.coach.answers={gesundheit:{intol:["Gluten"]}}; for(let i=0;i<9;i++){ rzSwap("hreis"); const x=g("hreis"); ok("Beilage mit Gluten",x&&!x.L.some(i=>/nudel/.test(i.f.id))); } state.coach.answers={};
  const n=rzList("lunch").L.length, un=rzHide("hreis"); ok("Rezept ausblenden",!g("hreis")&&rzList("lunch").L.length===n-1); un(); ok("Ausblenden rückgängig",!!g("hreis")); ok("Rezept merken",rzFav("hreis")&&RZ_FILTER.fav[1](g("hreis"))&&!rzFav("hreis"));
  const s=normalize(JSON.parse(JSON.stringify(Object.assign({},state,{rz:"kaputt"})))), st=state; state=s; ok("Kaputte Rezept-Auswahl",Array.isArray(rzMem().fav)&&rzList("dinner").L.length>0); state=st;
  RZ.forEach(r=>{ const x=rzFit(r,600,40,25); if(x) x.L.forEach(i=>ok("Menge unrealistisch: "+r.id+" "+i.f.id+" "+i.g,i.g>0&&i.g<=600&&!(i.f.id==="ei"&&i.q>4))); });
  back(); state.days={}; state.rz=null; const seq=[]; for(let i=9;i>=0;i--){ state.date=addDays(todayIso(),-i); ui.rzSlot="dinner"; const id=rzList("dinner").L[0].r.id; seq.push(id); rzAdd(id); } ok("Rezepte: zweimal hintereinander "+seq,seq.every((x,i)=>!i||x!==seq[i-1])&&new Set(seq).size>=5); ui.rzSlot=null; back(); }
 // Zutaten zu Hause, Merkmale, Gesamtbewertung
 { back(); state.days={}; state.rz=null; ui.rzAll=false; ui.rzF=null; const sl=["breakfast","lunch","dinner","snack"];
  RZ.forEach(r=>{ r.z.forEach(z=>ok("Zutat ohne Auswahl: "+z[0],!!RZ_NAME[z[0]]||RZ_BASIS.includes(z[0]))); }); RZ_PICK.forEach(g=>g[1].forEach(x=>ok("Auswahl ohne Rezept: "+x[0],RZ.some(r=>r.z.some(z=>RZ_NAME[z[0]]===RZ_NAME[x[0]])||r.sw&&RZ_SIDES[x[0]]))));
  for(const s of sl) for(const x of rzList(s).L){ const T=Object.fromEntries(x.tr.map(t=>[t.k,t])), sat=x.L.reduce((a,i)=>a+(i.f.sat||0)*i.g/100,0), fib=x.L.reduce((a,i)=>a+(i.f.fiber||0)*i.g/100,0);
   ok("Merkmal Eiweiß "+x.r.id,!!T.prot===(x.s.p>=12&&x.s.p*4>=x.s.kcal*.2)); if(T.fat) ok("Merkmal Fette "+x.r.id,x.s.f-sat>=x.s.f*.66); ok("Merkmal Ballaststoffe "+x.r.id,!!T.fib===(fib>=8)); if(T.omega) ok("Merkmal Omega-3 "+x.r.id,x.L.some(i=>i.f.id==="lachs"));
   const G=rzGoals(x); ok("Ziel-Bewertung "+x.r.id,G[state.profile.goal]===x.score&&Object.values(G).every(n=>n==null||n>=0&&n<=100)); ok("Fehlt ohne Auswahl",x.need===null); }
  rzHaveToggle("huhn"); rzHaveToggle("brokkoli"); rzHaveToggle("reis"); let v=rzList("dinner"); ok("Zutaten: bestes Rezept passt nicht",v.own===1&&v.L[0].need.miss.length<=1&&v.L.every(x=>x.need.hit.length>0)&&v.L.some(x=>x.need.miss.length===0));
  rzHaveToggle("reis"); rzHaveToggle("kartoffel"); v=rzList("dinner"); { const x=v.L.find(x=>x.r.id==="hbrok"||x.r.sw&&x.L.some(i=>i.f.id==="kartoffel")); ok("Zutaten: vorhandene Beilage nicht genommen",!!x); }
  state.rz.have=["g-radieschen"]; ok("Zutaten: Snack leer",rzList("snack").L.length>0); ui.rzAll=true; ok("Coach-Filter beachtet Zutaten nicht",rzList("dinner").own===0); ui.rzAll=false; state.rz.have=["quatsch",5,"ei","ei"]; ok("Zutaten säubern",rzMem().have.join()==="ei");
  state.rz.have=[]; for(const s of sl){ ui.rzSlot=s; for(const k of Object.keys(RZ_FILTER)){ ui.rzF=[k]; const h=rzSheet(); ok("Filter leer: "+s+" "+k,/rz-card big/.test(h)); } } ui.rzF=null; ui.rzSlot=null; state.rz=null; back(); }
 // Erinnerung ans Sichern: erst ab 21 Tagen, wegtippbar, nach dem Sichern weg
 { back(); delete state.bk; delete state.bkSeen; const D=state.days; state.days={}; ok("Sichern-Hinweis zu früh",!bkNote()); for(let i=0;i<25;i++){ const d=state.days[addDays(todayIso(),-i)]=blankDay(); d.skin=5; } ok("Sichern-Hinweis fehlt",/Daten sichern/.test(bkNote())); state.bkSeen=todayIso(); ok("Sichern-Hinweis nicht wegtippbar",!bkNote()); delete state.bkSeen; state.bk=todayIso(); ok("Sichern-Hinweis trotz Sicherung",!bkNote()); state.days=D; back(); }
 // Bildschirm bleibt im Training und beim Rezept an, danach wieder aus (mit nachgestellter Schnittstelle)
 { let on=0; const old=Object.getOwnPropertyDescriptor(navigator,"wakeLock"), wt=()=>new Promise(r=>setTimeout(r,60)); ui.workout=null; ui.modal=null; render(); for(let i=0;i<50&&(wakeBusy||wakeL);i++) await wt(); Object.defineProperty(navigator,"wakeLock",{configurable:true,value:{request:async()=>{ on++; let f=[]; return {addEventListener:(_,x)=>f.push(x),release:async()=>{ on--; f.forEach(x=>x()); }}; }}});
   ui.workout={name:"T",t0:Date.now(),exercises:[]}; render(); render(); await wt(); ok("Bildschirm-an im Training",on===1); ui.workout.t0-=2e7; render(); await wt(); ok("Bildschirm-an endet bei vergessenem Training",on===0); ui.workout=null; stopTick();
   openModal("rezept",RZ[0].id); await wt(); ok("Bildschirm-an beim Rezept",on===1); ui.modal=null; render(); await wt(); ok("Bildschirm wieder aus",on===0);
   if(old) Object.defineProperty(navigator,"wakeLock",old); else delete navigator.wakeLock; }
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
 // Neues Handy: Sicherung schon am Startbildschirm laden, ohne Fragebogen
 { const alt=state, voll=JSON.parse(JSON.stringify(alt)); voll.profile.adult=true; voll.onboarded=true; state=fresh(); ui.modal=null; render(); ok("Start: Sicherung laden",!!document.querySelector('.wl-cta [data-act="import-pick"]'));
   ui.importData=normalize(voll); ui.importPh=[]; ui.importLost=0; openModal("import"); ok("Start: nichts zu ersetzen",!document.querySelector('[data-act="backup"]')&&!!document.querySelector('[data-act="import-go"]'));
   document.querySelector('[data-act="import-go"]').click(); ok("Start: Sicherung übernommen",state.onboarded&&state.tab==="heute"&&state.workouts.length===alt.workouts.length); state=alt; ui.modal=null; save(); render(); }
 ok("Plank zählt Sekunden",isTimed({id:"plank",sets:[{kg:0,reps:0,sec:0}]}));
 // Coach: eigene Zusammenhänge – echter Unterschied wird erkannt, Zufall nicht; Protein-Loch am Wochenende; stehende Kraft
 back(); { const T=todayIso(), h=i=>((i*7919+13)%101)/101, C=[{id:"coffee",dir:-1,eff:.5}], L=e=>Array.from({length:50},(_,i)=>{ const c=+(h(i)<.4); return {d:i,z:i%7>4?1:0,y:7.3-(e&&c?1.2:0)+(h(i*3+5)-.5)*1.2,x:{coffee:c}}; });
   ok("Zusammenhang nicht erkannt",linkTest(L(1),C).length===1); ok("Zufall als Zusammenhang gezeigt",!linkTest(L(0),C).length);
   state.days={}; state.workouts=[]; state.weights=[]; state.profile.goal="energy"; const tp=targets().protein, g=f=>Math.round(tp*f/.232);
   for(let i=56;i>0;i--){ const s=addDays(T,-i), w=parseIso(s).getDay(), we=w===0||w===6, late=h(i)<.4, d=state.days[s]=blankDay(), prev=h(i+1)<.4; d.sleep=(prev?6:7.5)+(h(i*5)>.5?.5:0);
     d.meals=[["huhn",g(we?.4:1.05),"lunch"],["reis",we?1500:1200,"dinner"],["apfel",100,"breakfast"]].concat(late?[["g-kaffee",200,"snack"]]:[]).map(x=>({uid:uid(),id:x[0],portion:x[1],slot:x[2]}));
     if(i%3===0) state.workouts.push({id:"w"+i,date:s,exercises:["bp_inc_smith","legpress"].map(id=>({id,sets:[{kg:50,reps:8,done:true}]}))}); }
   ok("Später Kaffee nicht im Schlaf-Tipp",coachAdvice("schlaf").items.some(x=>/^Nach Kaffee/.test(x.detail))); ok("Protein am Wochenende",protWeLow(coachData(),tp)&&!doneHabits("gesundheit").includes("Protein")); ok("Stehende Kraft",(strengthTrend()||{}).flat); }
 // Kalorienbedarf: gleiches Essen, Gewicht sinkt gleichmäßig → echter Verbrauch auf 5 % genau, halbe Tage stören nicht
 back(); { const T=todayIso(), f=tdeeFormula(), tr=f*1.08; state.days={}; state.weights=[]; for(let i=56;i>0;i--){ const s=addDays(T,-i), d=state.days[s]=blankDay(); d.meals=[{uid:uid(),id:"reis",slot:"lunch",portion:f*.9/1.17*(i%6?1:.6)}]; state.weights.push({date:s,kg:+(84+(f*.9-tr)/7700*(56-i)+(i%2?.4:-.4)).toFixed(1)}); }
   const a=adaptAnalyze(); ok("Bedarf ungenau: "+a.obs+" statt "+Math.round(tr),a.ok&&Math.abs(a.obs-tr)/tr<.05); }
 // Fragebogen: abbrechen mit unmöglicher Zahl, „Antworten ändern“ löscht nichts, „Gewohnheiten“ bewirkt etwas
 back(); { const act=(a,o)=>{ const x=document.createElement("button"); x.dataset.act=a; Object.assign(x.dataset,o||{}); document.getElementById("app").append(x); x.click(); };
   act("ob-redo"); state.profile.height=1.65; act("ob-close"); ok("Abgebrochener Fragebogen lässt kaputte Größe zurück",state.profile.height===180&&state.onboarded);
   state.coach.answers={gesundheit:{stil:"Vegan",meiden:["Nichts"],energie:"Konstant",gemuese:"Selten",bauch:"Selten",intol:["Nüsse"],wasser:"1–2 Liter",trink:"Nie",alk:"Selten oder nie"}}; openModal("area","gesundheit"); act("coach-reset",{topic:"gesundheit"}); ok("Antworten ändern löscht Unverträglichkeiten",(state.coach.answers.gesundheit||{}).intol[0]==="Nüsse"&&document.querySelector('[data-act="coach-ready"]')); act("coach-ready"); ok("Fertig zeigt Vorschlag",!document.querySelector('[data-act="coach-answer"]'));
   state.profile.areas=["Gewohnheiten"]; state.coach.answers={}; ok("Gewohnheiten ohne Wirkung",buildRoutine().some(r=>r.id==="ob-wasser")&&buildRoutine().some(r=>r.id==="ob-bewegen")); }
 // Fenster: überall ein Schließen-Knopf, Seite dahinter gesperrt, Wischen nach unten schließt – aber kein halb ausgefülltes Formular
 back(); { const warte=ms=>new Promise(r=>setTimeout(r,ms)), root=document.getElementById("app"), zu=t=>root.querySelector(".sheet:not(.out) [data-act=close][aria-label]");
   for(const t of ["scan","details","rem","dayscore","goal","body","weigh","stack","custom","steps","entries","gym","reset","privacy","impressum","quellen","legal","lang","micok","rezepte","rueckblick","ph-add","goaldate"]){ openModal(t); ok("Kein Schließen-Knopf: "+t,zu()); ok("Seite hinter dem Fenster nicht gesperrt: "+t,root.querySelector(":scope > .screen").inert); ui.modal=null; render(); }
   ok("Seite nach dem Schließen noch gesperrt",!root.querySelector(":scope > .screen").inert);
   const wisch=async dy=>{ const el=root.querySelector(".sheet:not(.out) h2"), ev=(n,y)=>{ const e=new Event(n,{bubbles:true}), t=[{clientX:100,clientY:y}]; e.touches=n==="touchend"?[]:t; e.changedTouches=t; el.dispatchEvent(e); }; ev("touchstart",200); ev("touchmove",215); ev("touchmove",200+dy); await warte(200); ev("touchend",200+dy); await warte(320); };
   openModal("goal"); await wisch(60); ok("Kurzer Wisch schließt schon",ui.modal); await wisch(260); ok("Wischen schließt das Fenster nicht",!ui.modal);
   openModal("custom"); document.getElementById("c-name").value="Test"; await wisch(300); ok("Wischen verwirft halb ausgefülltes Formular",ui.modal&&ui.modal.type==="custom"); ui.modal=null; render();
   // Rollposition: aus einer Unterseite zurück an dieselbe Stelle
   state.tab="profil"; render(); const sc=()=>root.querySelector(".scroll"); sc().scrollTop=300; ui.dash="stats"; render(); ui.dash=null; render(); ok("Rollposition nach Unterseite verloren",Math.abs(sc().scrollTop-300)<2); state.tab="heute"; render(); ok("Neuer Tab beginnt nicht oben",sc().scrollTop===0); }
 // Nahtstellen: Wischen verwirft auch nach einem Neuaufbau nichts Eingetipptes, Pause verschiebt die Sätze nicht, Import ohne Altersangabe fragt nach dem Alter, gleiche Trainings nie doppelt
 back(); { const root=document.getElementById("app"), warte=ms=>new Promise(r=>setTimeout(r,ms)), klick=(a,o)=>{ const x=document.createElement("button"); x.dataset.act=a; Object.assign(x.dataset,o||{}); root.append(x); x.click(); };
   const wisch=async()=>{ root.querySelector(".sheet:not(.out) .sheet-card").scrollTop=0; const el=root.querySelector(".sheet:not(.out) h2"), ev=(n,y)=>{ const e=new Event(n,{bubbles:true}), t=[{clientX:100,clientY:y}]; e.touches=n==="touchend"?[]:t; e.changedTouches=t; el.dispatchEvent(e); }; ev("touchstart",200); ev("touchmove",215); ev("touchmove",500); ev("touchend",500); await warte(260); };
   ui.fDraft=null; openModal("custom"); document.getElementById("c-name").value="Test"; klick("slot-set",{v:"dinner"}); await wisch(); ok("Wischen verwirft Formular nach Umschalten der Mahlzeit",ui.modal&&ui.modal.type==="custom"&&document.getElementById("c-name").value==="Test");
   ui.modal=null; ui.fDraft=null; render(); openModal("custom"); await wisch(); ok("Leeres Formular lässt sich nicht wegwischen",!ui.modal);
   ui.woEdit={id:null,date:todayIso(),name:"T",min:0,exercises:[{id:"bp",sets:[{kg:80,reps:5,done:true}]}]}; openModal("wo-edit"); klick("wo-add-set",{e:"0"}); await wisch(); ok("Wischen verwirft nachgetragenes Training",ui.modal&&ui.modal.type==="wo-edit"); ui.modal=null; ui.woEdit=null;
   ui.workout={name:"T",t0:Date.now(),exercises:[{id:"bp",sets:[{kg:60,reps:6,done:false},{kg:60,reps:6,done:false}]}]}; ui.rest=0; render(); await warte(250); const y=()=>root.querySelectorAll('[data-act="toggle-set"]')[1].getBoundingClientRect().top, y0=y(); ui.rest=60; ui.restEnd=Date.now()+6e4; render(); ok("Pausen-Anzeige verschiebt die Sätze um "+Math.round(y()-y0)+" px",Math.abs(y()-y0)<3); ui.workout=null; ui.rest=0; ui.restEnd=0; stopTick(); render();
   const D=JSON.parse(keep); delete D.profile.adult; ui.importData=checkImport(JSON.stringify(D)); openModal("import"); klick("import-go"); ok("Import ohne Altersangabe landet nicht bei der Altersfrage",!state.onboarded&&state.obRedo&&state.step===0&&!!root.querySelector("[data-act=ob-adult]")&&state.weights.length>0); dispatchEvent(new PopStateEvent("popstate")); ok("Zurück an der Altersfrage führt zur Startseite",state.step===0);
   back(); render(); const W=state.workouts; state.workouts=[{id:"a",imp:"other:26.03.2024|",date:"2024-03-26",name:"Training",exercises:[{id:"upright",sets:[{kg:12,reps:10,done:true}]}]}]; ok("Schon übernommenes Training kommt doppelt",gymApply(gymParse("Date;Exercise;Weight (kg);Reps\n26.03.2024;Upright Row (Dumbbell);12;10\n")).added===0); state.workouts=W; }
 // Datenbank in Häppchen gelesen = am Stück gelesen
 { const t=await (await fetch("bls.json")).text(), L=[]; await jsonRows(t,x=>L.push(...x)); ok("Datenbank in Häppchen anders gelesen",JSON.stringify(L)===JSON.stringify(JSON.parse(t).rows)); const t2='{"rows": [["a",1],["b",2]]}', M=[]; await jsonRows(t2,x=>M.push(...x)); ok("Datenbank in anderer Schreibweise",M.length===2); }
 // Tagebuch: Wischen wechselt den Tag, aber nicht am Rand, schräg, langsam, in die Zukunft oder unter einem Fenster
 { back(); state.tab="heute"; render(); const T0=todayIso(), ev=(n,x,y)=>{ const e=new Event(n,{bubbles:true}), p=[{clientX:x,clientY:y}]; e.touches=n==="touchend"?[]:p; e.changedTouches=p; (document.querySelector(".scroll .card")).dispatchEvent(e); }, sw=(x0,x1,y1)=>{ ev("touchstart",x0,300); ev("touchmove",(x0+x1)/2,300+((y1||300)-300)/2); ev("touchmove",x1,y1||300); ev("touchend",x1,y1||300); return state.date; };
   ok("Wischen: Zukunft",sw(300,150)===T0); ok("Wischen: Rand",sw(20,250)===T0&&sw(innerWidth-10,60)===T0); ok("Wischen: schräg",sw(100,220,390)===T0&&sw(100,190,460)===T0); ok("Wischen: zu kurz",sw(100,150)===T0);
   ok("Wischen: Tag zurück",sw(100,250)===addDays(T0,-1)); ok("Wischen: Tag vor",sw(300,150)===T0); openModal("weigh"); ok("Wischen unter Fenster",sw(100,250)===T0); ui.modal=null; state.tab="verlauf"; render(); ok("Wischen nur im Tagebuch",sw(100,250)===T0); state.tab="heute"; }
 // Deutliches Untergewicht: Hinweis bei jedem Ziel, genau einmal, sonst nicht
 { back(); const S=(g,w)=>{ Object.assign(state.profile,{goal:g,weight:w,height:180,target:g==="lose"?60:70}); return safetyNote(); };
   for(const g of ["lose","muscle","skin","energy"]){ const h=S(g,54); ok("Untergewicht "+g,(h.match(/class="warn"/g)||[]).length===1&&/ärztlich|Ärzt/.test(h)); } ok("Kein Hinweis bei Normalgewicht",!S("muscle",68)&&!S("energy",60.5)); }
 // Richtwert-Fenster: Zähler und Text passen zur Rechnung in bedarf.js
 { back(); const T0=todayIso(), det=()=>{ openModal("details"); return document.querySelector(".sheet").innerText; }, fill=(n,ws)=>{ state.days={}; state.weights=[]; state.adapt={week:weekStart(T0),ratio:1,ok:false}; for(let i=1;i<=n;i++) day(addDays(T0,-i)).meals=[{uid:uid(),id:"reis",portion:1900,slot:"lunch"}]; ws.forEach(i=>state.weights.unshift({date:addDays(T0,-i),kg:84+i*.01})); };
   fill(4,[1,3]); let t=det(); ok("Bedarf: Zähler",/4 \/ 10/.test(t)&&/2 \/ 6/.test(t)&&/teilweise/.test(t)); fill(12,[1,2,3,4,5,9]); t=det(); ok("Bedarf: Abstand der Wiegungen",/10 \/ 10/.test(t)&&/6 \/ 6/.test(t)&&/bisher sind es 8/.test(t));
   fill(20,[1,4,7,10,13,17]); ok("Bedarf: genug Einträge",adaptAnalyze().ok&&/Ab Montag/.test(det())); state.adapt={week:weekStart(T0),ratio:1.03,ok:true,obs:2900,kgWeek:-.1}; ok("Bedarf: 8 Wochen",/bis zu 8 Wochen/.test(det())); ui.modal=null; render(); await new Promise(r=>setTimeout(r,500)); }
 // „Kalorien anzeigen“ aus: nirgends mehr kcal-Zahlen (außer im Richtwert-Fenster und in Eingabefeldern)
 { back(); state.profile.calories=false; const seen=n=>{ render(); const t=document.getElementById("app").innerText; ok("kcal trotz „aus“: "+n,!/kcal/.test(t)&&!/undefined|NaN/.test(t)); };
   for(const t of ["heute","coach","sport","verlauf","profil"]){ state.tab=t; seen(t); } state.tab="heute"; ui.addSlot="lunch"; ui.dash="meal"; seen("Mahlzeit"); ui.dash=null;
   openModal("scan"); seen("Vorschläge"); ui.query="cola"; seen("Suche"); ok("Suche zeigt Eiweiß",/g Eiweiß/.test(document.getElementById("scan-results").innerText)); ui.query=""; ui.scanView="ai"; ui.aiText="2 Eier und 100 g Reis"; aiParse(); seen("Text"); { const i=document.querySelector(".aig"), a=document.getElementById("ai-k0").textContent; i.value="500"; i.dispatchEvent(new Event("input",{bubbles:true})); ok("Text: Eiweiß zieht nach",document.getElementById("ai-k0").textContent!==a); } ui.scanView="list"; ui.aiText=""; ui.aiRes=null;
   for(const id of ["skyr","cola","mandeln","hafer","oliveoel"]){ if(!foods().some(f=>f.id===id)) continue; openModal("product",id); seen("Produkt "+id); ui.amtOpen=true; seen("Menge "+id); amtSync(foods().find(f=>f.id===id)); ok("Menge ohne kcal",!/kcal/.test(document.getElementById("app").innerText)); }
   ensureDb("db-"+FOODDB.rows.find(r=>r[1]==="Nutella")[0]); openModal("product",state.customs[state.customs.length-1].id); seen("Nutella");
   openModal("rezepte"); seen("Rezepte"); openModal("rezept",rzList(ui.rzSlot).L[0].r.id); seen("Rezept"); openModal("dayscore"); seen("Tages-Score"); openModal("rueckblick"); seen("Rückblick");
   for(const g of ["lose","muscle","energy"]) for(const w of [70,84,110]) for(const kc of [100,260,600]){ state.profile.goal=g; state.profile.weight=w; state.weights.forEach((x,i)=>x.kg=w+(i%2)*.1); Object.values(state.days).forEach(d=>d.meals.forEach(m=>m.portion=kc)); ui.modal=null; state.tab="coach"; seen("Coach "+g+w); for(const a of ["aussehen","gesundheit","schlaf","haut","haare"]){ const A=state.coach.answers[a]={}; let j=w+kc; for(let q=0;q<4;q++) coachQuiz(a).forEach(x=>{ if(A[x.k]===undefined){ const o=x.opts[(a==="aussehen"&&/fett/i.test(x.q)?2:j++)%x.opts.length]; A[x.k]=x.multi?[o]:o; } });
     const R=JSON.stringify(coachAdvice(a)); ok("Coach-Tipp mit kcal: "+a+" "+(R.match(/.{40} kcal.{20}/)||""),!/ kcal/.test(R)); ok("Leerer Coach-Tipp: "+a+" "+(R.match(/"title":"[^"]*","detail":"","product"/)||""),!/"detail":"","product"/.test(R)); openModal("area",a); seen("Coach "+a+" "+g+w+" "+kc); } }
   ok("Tipps ohne leeren Text",!document.getElementById("app").innerText.includes("„“")); state.profile.calories=true; ui.modal=null; }
 // Suche: gleiches Produkt in mehreren Packungen nur einmal, jeder Barcode bleibt auffindbar
 { back(); const K=(n,b)=>dupKey(n,b).n, S=(a,b)=>K(a[0],a[1])===K(b[0],b[1])&&dupSame({k:dupKey(a[0],a[1]),v:a[2]},{k:dupKey(b[0],b[1]),v:b[2]}), c=[42,0,10.6,0,10.6,0];
   ok("Packungsgröße zählt nicht",S(["Coca-Cola 0,33l","Coca-Cola",c],["Coca Cola 6 x 1,5 L","Coca-Cola GmbH",c])&&S(["Energy Drink","Red Bull",c],["Red Bull Energy Drink 250 ml","Red Bull",c])&&S(["Tomatenmark","REWE Bio",c],["Bio Tomatenmark","REWE Bio",c]));
   ok("Verschiedene Produkte bleiben",!S(["Milch 1,5%","ja!",c],["Milch 3,5%","ja!",c])&&!S(["Cola","Pepsi",c],["Cola","Afri",c])&&!S(["Cola","ja!",c],["Cola","ja!",[0,0,0,0,0,0]])&&!S(["Frischkäse","Edeka",c],["Bio Frischkäse","Edeka Bio",c])&&!S(["Wurst","ja!",c],["Wurst","Jagdhof",c])&&!S(["Joghurt 0,1 %","ja!",c],["Joghurt","ja!",c]));
   dbLast=null; const T=dbTop("coca cola",90), G=dbGroup(T); ok("Cola zusammengefasst",G.length<T.length*.6&&T.every(i=>dbGet(FOODDB.rows[i][0])&&dbGet(FOODDB.rows[i][0]).bc===FOODDB.rows[i][0]));
   ensureDb("db-"+FOODDB.rows[G[0]][0]); ok("Schon benutzte Cola nicht doppelt",!dbGroup(T,foods().filter(p=>p.src==="off")).includes(G[0])); ui.query="coca cola"; ok("Treffer nur einmal",(h=>new Set(h).size===h.length)([...scanResults().matchAll(/data-act="open" data-type="product" data-id="([^"]+)"/g)].map(x=>x[1]))); ui.query=""; }
 // Gym-Import rückgängig: alles wie vorher, eigene Trainings und benutzte Übungen bleiben
 { back(); const D=addDays(todayIso(),-3), csv=x=>"title,start_time,exercise_title,set_type,weight_kg,reps\nA,"+D+" 10:00,"+x+",normal,50,5\nA,"+D+" 10:00,Komische Maschine,normal,20,8\nB,"+addDays(D,-1)+" 10:00,Zweite Maschine,normal,20,8"; state.workouts=[{id:"eig",date:addDays(D,-1),name:"X",exercises:[]}]; state.customEx=[]; day(D).checks={sport:1}; day(addDays(D,-1)).checks={sport:1}; const w0=JSON.stringify([state.workouts,state.customEx,state.days]);
   gymTake(gymParse(csv("Bench Press (Barbell)")),false); ok("Gym-Import",state.workouts.length===3&&gymUndoInfo().n===2&&state.customEx.length===2); gymTake(ui.gymRaw,true); ok("Gym-Import lbs",state.workouts.length===3); gymUndo(); ok("Gym-Import rückgängig",JSON.stringify([state.workouts,state.customEx,state.days])===w0&&!gymUndoInfo());
   gymTake(gymParse(csv("Bench Press (Barbell)")),false); const x=state.customEx[0].id; state.routines[0].days[0].exercises.push({id:x,sets:[]}); state.gymU.d=addDays(todayIso(),-8); ok("Rückgängig nach 8 Tagen",!gymUndoInfo()); state.gymU.d=todayIso(); gymUndo(); ok("Übung im Plan bleibt",state.customEx.length===1&&state.customEx[0].id===x); }
 // Wiegen: Rückfrage bei unplausiblem Sprung, zweiter Tipp speichert trotzdem
 { back(); const T0=todayIso(); state.weights=[{date:addDays(T0,-2),kg:84}]; const j=(kg,d)=>!!weightJump(kg,d||T0);
   ok("Gewichtssprung",j(48)&&j(94)&&j(8.4*5)&&!j(82)&&!j(86.5)&&!j(80.9)&&!j(84)); ok("Gewichtssprung nach Monaten",!weightJump(70,addDays(T0,120))&&!!weightJump(48,addDays(T0,400))); ok("Gewichtssprung rückwärts",!!weightJump(48,addDays(T0,-4)));
   openModal("weigh"); const go=v=>{ document.getElementById("w-new-kg").value=v; document.querySelector("[data-act=save-weight]").click(); }; go("48"); ok("Rückfrage beim Wiegen",ui.modal&&state.weights.length===1&&/84,0 kg/.test(document.querySelector(".sheet .warn").textContent)); go("48"); ok("Zweiter Tipp speichert",!ui.modal&&lastWeight()===48);
   openModal("weigh"); go("47"); ok("Korrektur vergleicht mit anderem Tag",!!ui.modal); go("83,5"); ok("Korrektur ohne Rückfrage",!ui.modal&&lastWeight()===83.5); }
 // Sicherung mit Fotos: hin und zurück, kaputte Fotos, abgeschnittene Datei, alte Dateien, Speicher voll, Teilen
 { back(); await phClearAll(); const c=document.createElement("canvas"); c.width=60; c.height=80; const jpg=await new Promise(r=>c.toBlob(r,"image/jpeg",.8)), T0=todayIso();
   await phImport([{id:"ph-a",date:addDays(T0,-9),t:1,blob:jpg},{id:"ph-b",date:T0,t:2,blob:jpg}]);
   const mk=(t,n)=>new File([t],n||"x.json"), full=bkFile(await phParts(),2), txt=await full.text(), J=JSON.parse(txt); ok("Sicherung: kein gültiges JSON",J.photos.length===2&&J.data.weights.length===state.weights.length);
   let r=await bkRead(full); ok("Sicherung mit Fotos",r.data&&r.photos.length===2&&!r.lost&&r.photos[0].blob.size===jpg.size&&r.data.bk&&r.data.weights.length===state.weights.length);
   r=await bkRead(mk(txt.slice(0,-40))); ok("Abgeschnittene Sicherung",r.data&&r.photos.length===1&&r.lost===1);
   r=await bkRead(mk(txt.replace('"ph-b","date":"'+T0,'"ph-b","date":"2999-01-01'))); ok("Foto mit falschem Datum",r.photos.length===1&&r.lost===1);
   r=await bkRead(mk(JSON.stringify(J,null,2))); ok("Umformatierte Sicherung",r.data&&r.photos.length===2);
   r=await bkRead(mk(JSON.stringify({app:"Life Maxxing",version:1,exported:"2026-01-02T00:00:00Z",data:state},null,2))); ok("Alte Sicherung",r.data&&!r.photos.length&&!r.lost&&r.data.bk==="2026-01-02");
   ok("Fremde Datei",!(await bkRead(mk("abc"))).data&&!(await bkRead(mk('{"app":"Life Maxxing","version":2,"x":1,"photos":[\n]}'))).data);
   const png=btoa("\x89PNG....................."), rec={id:"x<y",date:T0,b:J.photos[0].b}; ok("Foto-Prüfung",phCheck(rec).id==="xy"&&!phCheck({...rec,b:png})&&!phCheck({...rec,b:"###"})&&!phCheck({...rec,id:""})&&!phCheck(null));
   const big=Uint8Array.from(atob(rec.b),x=>x.charCodeAt(0)); for(let i=2;i<big.length;i++) if(big[i]===0xFF&&big[i+1]===0xC0){ big[i+5]=big[i+7]=0xFF; break; } ok("Riesiges Bild",!phJpg(big));
   // Fotos passen nicht: alles bleibt wie vorher
   const press=(a,d)=>{ const el=document.createElement("button"); el.dataset.act=a; Object.assign(el.dataset,d||{}); document.getElementById("app").appendChild(el); el.click(); el.remove(); }, W=async f=>{ for(let i=0;i<100&&!f();i++) await new Promise(r=>setTimeout(r,20)); };
   r=await bkRead(full); r.data.profile.name="Neu"; r.photos[0].id="ph-neu"; ui.importData=r.data; ui.importPh=r.photos; const put=IDBObjectStore.prototype.put; IDBObjectStore.prototype.put=function(){ throw new DOMException("voll","QuotaExceededError"); };
   press("import-go"); await W(()=>/Die Fotos passen/.test(ui.toast)); IDBObjectStore.prototype.put=put; ok("Import: Fotos passen nicht",state.profile.name!=="Neu"&&JSON.parse(localStorage.getItem(KEY)).profile.name!=="Neu"&&PH.length===2);
   ui.importData=r.data; ui.importPh=r.photos; press("import-go"); await W(()=>ui.toast==="Daten importiert"); ok("Import mit Fotos",state.profile.name==="Neu"&&PH.length===3);
   // Teilen: nur melden, was wirklich passiert ist
   const mm=window.matchMedia, nv={share:navigator.share,canShare:navigator.canShare}; window.matchMedia=q=>/coarse/.test(q)?{matches:true}:mm.call(window,q); let how="AbortError"; const def=(k,v)=>Object.defineProperty(navigator,k,{value:v,configurable:true,writable:true});
   def("canShare",()=>true); def("share",async()=>{ if(how) throw new DOMException("x",how); }); delete state.bk; ui.toast=null; await bkSend(full); ok("Teilen abgebrochen",!state.bk&&!ui.toast); how=""; await bkSend(full); ok("Teilen gemeldet",state.bk===T0&&ui.toast==="Daten gesichert");
   window.Capacitor={isNativePlatform:()=>true,Plugins:{}}; def("canShare",()=>false); delete state.bk; await bkSend(full); ok("Store-App ohne Teilen",!state.bk&&/nicht möglich/.test(ui.toast));
   let got=""; window.Capacitor.Plugins={Filesystem:{writeFile:async()=>{},appendFile:async o=>{ got+=atob(o.data); },getUri:async()=>({uri:"file://x"})},Share:{share:async()=>{}}}; await bkSend(full); ok("Store-App mit Plugins",state.bk===T0&&got.length===full.size);
   delete window.Capacitor; def("canShare",nv.canShare); def("share",nv.share); window.matchMedia=mm; ui.toast=null; await phClearAll(); }
 // Coach-Liste: „In deiner Routine ✓“ und „Offen“ nie gleichzeitig
 { back(); state.tab="coach"; ui.modal=null; state.coach.answers={haut:{stoert:["Unreinheiten"]}}; state.coach.routine=[{id:"ob-haut",topic:"haut",title:"X",detail:""}]; const R=[...new DOMParser().parseFromString(renderCoach(),"text/html").querySelectorAll('[data-type="area"].meal-row')];
   ok("Coach-Liste widerspricht sich",R.length>3&&!R.some(r=>/In deiner Routine/.test(r.textContent)&&r.querySelector(".tagp.open"))&&/Noch Fragen offen/.test(R.find(r=>r.dataset.id==="haut").textContent)&&!!R.find(r=>r.dataset.id==="haare").querySelector(".tagp.open")); }
 // Schritte: Verlauf und Wochenrückblick rechnen gleich, der laufende Tag zählt nicht mit
 { back(); const T0=todayIso(), kpi=()=>new DOMParser().parseFromString(stepsCard(),"text/html").querySelector(".kpi b").textContent.replace(/\D/g,""), set=o=>{ state.days={}; Object.entries(o).forEach(([n,v])=>{ (state.days[addDays(T0,-n)]=blankDay()).steps=v; }); }; state.date=T0;
   set({0:500,1:8000,2:9000,7:10000,8:99999}); ok("Schritte ohne laufenden Tag",kpi()==="9000"); set({0:500}); ok("Schritte nur heute",kpi()==="500");
   const so=addDays(weekStart(T0),-1); state.days={}; for(let i=0;i<7;i++) (state.days[addDays(so,-i)]=blankDay()).steps=6000+i*500; state.date=so; ok("Schritte wie im Wochenrückblick",kpi()===String(Math.round(rbStats("w",-1).steps))); }
 // Tipp auf den Hintergrund: halb ausgefülltes Formular bleibt offen, leeres schließt, ✕ schließt immer
 { back(); const bg=()=>document.querySelector("#app > .sheet:not(.out)").click(), inp=(id,v)=>{ document.getElementById(id).value=v; };
   openModal("custom"); inp("c-name","Mein Müsli"); bg(); ok("Hintergrund verwirft Formular",!!ui.modal&&document.getElementById("c-name").value==="Mein Müsli"); document.querySelector(".sheet-x").click(); ok("✕ schließt Formular",!ui.modal); ui.fDraft=null;
   openModal("steps"); bg(); ok("Hintergrund schließt leeres Formular",!ui.modal); openModal("steps"); inp("st-input","1234"); bg(); ok("Hintergrund verwirft Schritte",!!ui.modal); ui.modal=null;
   openModal("scan"); ui.scanView="list"; render(); bg(); ok("Hintergrund schließt die Suche",!ui.modal); }
 // Menge: Stückware ab 1 in ganzen Schritten, ½ und 1½ gehen weiter; Teller in halben
 { back(); ui.addSlot="snack"; openModal("product","ei"); ui.unit="stueck"; ui.qty=1; ui.amtOpen=true; render(); const t=v=>{ document.querySelector('.qbtn[data-v="'+v+'"]').click(); return ui.qty; }, I=()=>document.getElementById("qty-in");
   ok("Ei in ganzen Schritten",t(1)===2&&t(1)===3&&t(-1)===2&&t(-1)===1&&t(-1)===.5&&t(1)===1); I().value="1,5"; I().dispatchEvent(new Event("input",{bubbles:true})); const g=unitsFor(foods().find(x=>x.id==="ei")).find(u=>u.k==="stueck").g;
   ok("1½ Eier über das Feld",ui.qty===1.5&&ui.portion===Math.round(g*1.5)&&document.getElementById("qty-g").textContent.includes(ui.portion)); ok("Von 1½ auf ganze Stücke",t(1)===2&&I().value==="2"); I().value=""; I().dispatchEvent(new Event("input",{bubbles:true})); ok("Leeres Anzahl-Feld ändert nichts",ui.qty===2);
   ok("Teller in halben Schritten",qtyStep({k:"teller",g:300},1,1)===1.5&&qtyStep({k:"scheibe",g:50},1.5,-1)===1&&qtyStep({k:"riegel",g:40},2,-1)===1); }
 // Nach „Hinzufügen“ aus der Suche zurück zur leeren Suche, sonst schließen
 { back(); state.date=todayIso(); const q=s=>document.querySelector("#app > .sheet:not(.out) "+s), n=()=>(day().meals||[]).length; ui.addSlot="lunch"; ui.dash="meal"; ui.scanView="list"; ui.query="lachs"; openModal("scan"); openModal("product","skyr"); const a=n(); q('[data-act="log-food"]').click();
   ok("Zurück zur Suche",ui.modal&&ui.modal.type==="scan"&&ui.scanView==="list"&&!ui.query&&q('[data-act="query"]').value===""&&n()===a+1&&ui.addSlot==="lunch"); ok("Rückgängig nach Suche",!!document.querySelector(".toast-undo")); document.querySelector(".toast-undo").click(); ok("Rückgängig entfernt",n()===a); q(".yfertig").click(); ok("Fertig schließt",!ui.modal&&ui.dash==="meal");
   openModal("product","skyr"); q('[data-act="log-food"]').click(); ok("Ohne Suche schließt das Fenster",!ui.modal&&n()===a+1); ui.dash=null; ui.toast=null; ui.undo=null; }
 // „Nochmal trainieren“: gleiche Übungen, letzte Gewichte, altes Training bleibt unverändert
 { back(); const S=(kg,reps)=>({kg,reps,done:true}), D=n=>addDays(todayIso(),-n); state.workouts=[{id:"a1",date:D(9),name:"Push",min:0,sets:3,exercises:[{id:"bp",sets:[S(60,8),S(60,7),{kg:60,reps:0,done:false}]},{id:"plank",sets:[{kg:0,reps:0,sec:40,done:true}]}]},{id:"a2",date:D(2),name:"X",sets:1,exercises:[{id:"bp",sets:[S(65,6)]}]}]; const w0=JSON.stringify(state.workouts);
   openModal("wo-detail","a1"); document.querySelector('[data-act="wo-again"]').click(); const W=ui.workout; ok("Nochmal trainieren",!!W&&!ui.modal&&W.name==="Push"&&W.exercises.map(e=>e.id).join()==="bp,plank"&&W.exercises[0].sets.length===2&&W.exercises[0].sets.every(s=>s.kg===65&&s.reps===6&&!s.done)&&W.exercises[1].sets[0].sec===40&&JSON.stringify(state.workouts)===w0); ui.workout=null; stopTick();
   state.workouts[0].exercises=[]; ok("Leeres Training ohne Knopf",!/wo-again/.test(woDetail("a1"))); }
 // „Samenöle meiden“: nur Hinweis (Zahl bleibt), am Namen erkannt, keine Zusage „frei von“
 { back(); const g=n=>({id:"so-"+n,type:"custom",name:n,kcal:300,protein:5,carbs:20,sugar:2,fat:20,salt:.5}), f=(n,id)=>rSeedOil(g(n),id||"");
   ok("Samenöl im Namen",["Sonnenblumenöl","Sardinen in Rapsöl","Sunflower oil","Huile de colza","Thon à l'huile de tournesol","Olio di semi di girasole","Aceite de girasol","Zonnebloemolie","Traubenkernöl","Raps-Öl"].every(n=>f(n)===2));
   ok("Kein Samenöl",["Olivenöl","Thunfisch in Olivenöl","Purée de pommes de terre","Compote de pommes","Sonnenblumenkerne","Sojadrink","Mais","Rapshonig","Brot ohne Rapsöl","Butter","Mayonnaise mit Avocadoöl","Soja Oliven Aufstrich"].every(n=>f(n)===0)); ok("Samenöl üblich",f("Mayonnaise")===1&&f("Pommes")===1&&f("Pflanzenöl","seedoil")===1&&f("Butter Mischfett","margarine")===1);
   const A=state.coach.answers, it=g("Thunfisch in Sonnenblumenöl"), G=A.gesundheit; A.gesundheit={meiden:["Nichts"]}; const a=scoreFood(it); A.gesundheit={meiden:["Samenöle"]}; const b=scoreFood(it); A.gesundheit=G;
   ok("Samenöle: Hinweis ohne andere Zahl",a.score===b.score&&!a.notes.includes("Du willst Samenöle meiden")&&b.notes.includes("Du willst Samenöle meiden")); }
 // Fragebogen: Körperdaten auf einer Seite, „Wo trainierst du?“ nur bei Kraft, passender Startplan
 { back(); const K=JSON.stringify(state), P0=()=>{ state=fresh(); state.profile.adult=true; state.profile.termsOk=TERMS_V; state.onboarded=false; ui.modal=null; return state.profile; }, at=id=>{ state.step=obSteps().findIndex(s=>s.id===id); render(); }, q=s=>document.querySelector("#app "+s), typ=(k,v)=>{ const i=q('[data-act="ob-num"][data-k="'+k+'"]'); i.value=v; i.dispatchEvent(new Event("input",{bubbles:true})); }, nx=()=>q('[data-act="ob-next"]');
   let p=P0(); at("body"); typ("age","17"); ok("Unter 18 gesperrt",nx().disabled&&/erst ab 18/.test(q("#ob-hint").textContent)); typ("age","30"); typ("height","1,65"); ok("Größe in m gesperrt",nx().disabled&&/in cm/.test(q("#ob-hint").textContent)); typ("height","180"); typ("weight","80,5"); ok("Körperdaten",!nx().disabled&&/BMI 24,8/.test(q("#ob-hint").textContent)); q('[data-act="ob-nudge"][data-k="weight"][data-d="0.5"]').click(); ok("Gewicht +",p.weight===81&&p.age===30&&p.height===180); ui.obAt=0; nx().click(); ok("Weiter nach Körperdaten",obSteps()[state.step].id==="goal"&&state.ob.age&&state.ob.weight);
   p.goal="muscle"; p.trainFreq="3–4× pro Woche"; at("trainType"); ok("Ort erst nach Kraft",!q('[data-k="trainPlace"]')); q('[data-v="Ausdauer"]').click(); ok("Ausdauer ohne Ort und Gym-App",!q('[data-k="trainPlace"]')&&!obSteps().some(s=>s.id==="prevApp")); q('[data-v="Krafttraining"]').click(); q('[data-k="trainPlace"][data-v="Zuhause"]').click(); ok("Ort Zuhause",p.trainPlace==="Zuhause"&&suggestPlanId()==="home"&&!qNeeded(coachQuiz("aussehen").find(x=>x.k==="gym"),{ziel:["Mehr Muskeln"]}));
   p.trainType="Ausdauer"; ok("Ort zählt nur bei Kraft",suggestPlanId()!=="home"); p.trainType="Beides"; obFinish(); ok("Startplan Zuhause",state.routines.length===1&&isHomePlan(state.routines[0]));
   state.onboarded=false; at("trainType"); q('[data-k="trainPlace"][data-v="Gym"]').click(); const h=state.routines[0]; state.workouts=[{id:"w",date:todayIso(),name:h.name+" · "+h.days[0].name,exercises:[]}]; obFinish(); ok("Benutzter Plan bleibt",state.routines[0]===h); state.workouts=[]; obFinish(); ok("Unbenutzter Startplan passt sich an",state.routines[0].id==="tl");
   p=P0(); p.trainFreq="3–4× pro Woche"; p.trainType="Krafttraining"; ok("Ohne Angabe wie bisher",suggestPlanId()==="tl"); state.coach.answers.aussehen={gym:"Zuhause"}; ok("Alte Coach-Antwort gilt",suggestPlanId()==="home"); at("trainType"); ok("Alte Antwort vorausgewählt",q('[data-k="trainPlace"][data-v="Zuhause"]').classList.contains("on")); q('[data-k="trainPlace"][data-v="Gym"]').click(); ok("Gym schlägt alte Antwort",suggestPlanId()==="tl");
   at("gesundheit-intol"); q('[data-v="Nein, alles okay"]').click(); ok("Fisch auf derselben Seite",nx().disabled); q('[data-k="fish"][data-v="oft"]').click(); ok("Fisch gespeichert",!nx().disabled&&p.fish==="oft"&&state.ob.fish===1); state.coach.answers.gesundheit.stil="Vegan"; render(); ok("Vegan ohne Fisch-Frage",!q('[data-k="fish"]'));
   state=JSON.parse(K); ui.toast=null; render(); }
 // Hevy-Pläne übernehmen: nur echte, aktuelle Pläne; Startplan wird ersetzt, eigene Routinen bleiben; Rückgängig räumt auf
 { back(); const K=JSON.stringify(state), D=n=>addDays(todayIso(),-n), rows=[], W=(name,n,...ex)=>ex.forEach(([e,kg,reps,s])=>{ for(let i=0;i<(s||1);i++) rows.push(`"${name}",${D(n)} 10:00,"${e}",normal,${kg},${reps}`); }), B="Bench Press (Barbell)", T3="Triceps Pushdown", press=a=>{ openModal("gym","hevy"); document.querySelector('[data-act="'+a+'"]').click(); };
   for(const n of [300,290,280]) W("Alter Plan",n,[B,40,8]); for(const n of [24,17,10]){ W("Push 💪",n,[B,80-n,8,3],[T3,25,12,2]); W("Pull",n-1,["Komische Zugmaschine",50,10,2],["Bicep Curl (Dumbbell)",12,10]); W("Legs",n-2,["Squat (Barbell)",100,5,3]); } W("Push 💪",3,[T3,30,10]); W("Evening workout",5,[B,20,5]); W("Evening workout",4,[B,20,5]); W("Einmal",2,[B,20,5]);
   const csv="title,start_time,exercise_title,set_type,weight_kg,reps\n"+rows.join("\n"), reset=()=>{ state.workouts=[]; state.customEx=[]; state.routines=defaultRoutines(); delete state.planPicked; delete state.gymU; ui.gymRes=ui.gymRaw=null; ui.gymPlanOk=false; };
   reset(); gymTake(gymParse(csv),false); let L=gymPlanOffer(); ok("Pläne erkannt",L.map(d=>d.name).join()==="Push 💪,Pull,Legs"); ok("Übungen vom letzten vollen Training",L[0]&&L[0].exercises.map(e=>e.id+":"+e.sets.length+"x"+e.sets[0].kg).join()==="bp:3x70,tri:2x25");
   press("gym-plan"); let r=state.routines[0]; ok("Startplan ersetzt",state.routines.length===1&&r.name==="Mein Plan"&&r.days.length===3&&ui.gymPlanOk&&!document.querySelector('[data-act="gym-plan"]')&&!gymPlanOffer().length&&!planSuggest());
   gymTake(ui.gymRaw,true); ok("lbs: Plan mit neuen Gewichten",state.routines.length===1&&Math.abs(state.routines[0].days[0].exercises[0].sets[0].kg-31.75)<.01&&ui.gymPlanOk); gymUndo(); ok("Import rückgängig: Startplan zurück",JSON.stringify(state.routines)===JSON.stringify(defaultRoutines())&&!state.customEx.length&&!state.workouts.length&&!state.planPicked);
   reset(); state.routines=[{id:"mein",name:"Mein eigener",days:[]}]; gymTake(gymParse(csv),false); gymPlanTake(); ok("Eigene Routine bleibt",state.routines.length===2&&state.routines[1].id==="mein"); gymUndo(); ok("Rückgängig lässt eigene Routine",state.routines.length===1&&state.routines[0].id==="mein");
   reset(); gymTake(gymParse(csv),false); gymPlanTake(); state.routines[0].days[0].name="Brust"; gymUndo(); ok("Geänderter Plan und seine Übung bleiben",state.routines.length===1&&state.routines[0].days[0].name==="Brust"&&state.customEx.length===1);
   reset(); state.workouts=[{id:"e",date:D(1),name:"Push Pull Legs · Push",exercises:[]}]; gymTake(gymParse(csv),false); gymPlanTake(); ok("Benutzter Startplan bleibt",state.routines.length===2&&state.routines[1].id==="ppl");
   reset(); gymTake(gymParse("title,start_time,exercise_title,set_type,weight_kg,reps\nPush,"+D(400)+" 10:00,"+B+",normal,50,5\nPush,"+D(390)+" 10:00,"+B+",normal,50,5"),false); ok("Alte Pläne nicht anbieten",!gymPlanOffer().length); state=JSON.parse(K); ui.gymRes=ui.gymRaw=null; ui.gymPlanOk=false; ui.modal=null; ui.toast=null; }
 // Letzte Gegenprüfung: Nahtstellen zwischen den neuen Funktionen
 { back(); const K=JSON.stringify(state), D=n=>addDays(todayIso(),-n), rows=[24,17,10].flatMap(n=>["Push,"+D(n)+" 10:00,Bench Press (Barbell),normal,50,5","Pull,"+D(n-1)+" 10:00,Bench Press (Barbell),normal,50,5"]);
   state.workouts=[]; state.customEx=[]; state.routines=defaultRoutines(); delete state.planPicked; delete state.gymU; ui.gymRes=ui.gymRaw=null; ui.gymPlanOk=false;
   gymTake(gymParse("title,start_time,exercise_title,set_type,weight_kg,reps\n"+rows.join("\n")),false); ok("Hevy „Push“/„Pull“ trotz gleichnamigem Startplan anbieten",gymPlanOffer().length===2); gymPlanTake(); ok("Danach nicht noch einmal",!gymPlanOffer().length&&state.routines.length===1);
   state=JSON.parse(K); ui.gymRes=ui.gymRaw=null; ui.gymPlanOk=false; const p=state.profile, at=id=>{ state.step=obSteps().findIndex(s=>s.id===id); }, set=(id,v)=>obSteps().find(s=>s.id===id).set(v);
   state.onboarded=false; state.ob={}; set("sex","m"); at("body"); obBack(); set("sex","w"); ok("Zurück macht Startwerte nicht zur Antwort",p.height===166&&p.weight===64); set("goal","lose"); at("target"); obBack(); set("goal","muscle"); ok("Zurück: Wunschgewicht passt zum neuen Ziel",p.target>p.weight);
   at("body"); obNext(); const w0=p.weight; set("sex","m"); ok("Weiter macht sie zur Antwort",p.weight===w0&&p.height===166);
   state=JSON.parse(K); state.ob={}; state.profile.height=181; state.tab="profil"; ui.modal=null; ui.dash=null; render(); document.querySelector('[data-act="ob-redo"]').click(); obSteps().find(s=>s.id==="sex").set("m"); ok("Fragebogen neu: eingetragene Größe bleibt",state.profile.height===181);
   state=JSON.parse(K); render(); }
 { back(); const pg=t=>smartParse(t).items.map(i=>i.name.replace(/ \(roh\)|,? roh| gekocht/g,"")+" "+i.grams).join(" + ");
   if(BLSDB.ok&&FOODDB.ok) [["Shake mit 30 g Whey und 300 ml Milch","Proteinpulver 30 + Vollmilch 300"],["Statt Reis hatte ich Quinoa, dazu Hähnchenbrust","Quinoa 150 + Hähnchenbrust 150"],["Statt Kaffee gab es heute einen Tee","Tee 250"],["Quinoa statt Reis","Quinoa 150"]].forEach(([t,w])=>ok("Text „"+t+"“: "+pg(t),pg(t)===w));
   if(BLSDB.ok) ok("Gewürzgurke ist ein Stück, kein Teelöffel Gewürz: "+pg("eine Gewürzgurke"),/ 40$/.test(pg("eine Gewürzgurke"))); }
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
                if theme == "light":   # Sicherung aus einer anderen Sprache: gilt sofort, nicht erst nach dem nächsten Start
                    g.evaluate("()=>{ const d=JSON.parse(JSON.stringify(state)); d.profile.lang='fr'; ui.importData=normalize(d); ui.importPh=[]; openModal('import'); document.querySelector('[data-act=\"import-go\"]').click(); }"); g.wait_for_timeout(1500)
                    if g.evaluate("()=>LANG") != "fr": bad.append(f"{eng}: Sprache aus der Sicherung gilt nicht sofort")
                if errs: bad.append(f"{eng} {theme}: JavaScript-Fehler {errs[:3]}")
                c.close()
            b.close()
    print("=== Chrome + WebKit (Safari), hell/dunkel,", len(VIEWS), "Ansichten", "+ axe-core" if axe else "(ohne axe-core)")
    for x in dict.fromkeys(bad): print("    ❌", x)
    print("ERGEBNIS:", "❌ Fehler gefunden" if bad else "✅ Alle Prüfungen bestanden"); sys.exit(1 if bad else 0)
run()
