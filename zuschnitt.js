// Life Maxxing – Zuschnitt: aus Ernährung, Ziel und Tagesablauf (Fragebogen) wird ein eigener Plan.
// Hier steht an einem Ort, was sich je nach Antwort ändert: Makros, Mahlzeiten, Startliste beim Eintragen, „So isst du“ und wie gut der Tag dazu passt.

// ---------- Ernährung ----------
const PRIMAL_ART=["Klassisch","Animal-based","Low Carb"];
function gesAns(){ return ((state.coach||{}).answers||{}).gesundheit||{}; }
function primalArt(){ const g=gesAns(); return g.stil!=="Primal"?"":PRIMAL_ART.includes(g.art)?g.art:"Klassisch"; }
// Anteil Fett an den Kalorien. Standard 28 %, Whole Foods 32 %, Primal 40 % (Fleisch, Eier und Milchprodukte bringen mehr Fett mit),
// Animal-based 50 % (ohne Getreide und Kartoffeln kommen Kohlenhydrate nur aus Obst, Honig und Milch).
// Viel Ausdauer: etwas weniger Fett, dafür mehr Kohlenhydrate.
function fatShare(p){
  const s=gesAns().stil, base=s==="Primal"?primalArt()==="Animal-based"?.50:.40:s==="Whole Foods"?.32:.28;
  return base-(p.trainType==="Ausdauer"&&["3–4× pro Woche","5× oder öfter"].includes(p.trainFreq)?.03:0);
}
// Low Carb: Kohlenhydrate rund ein Fünftel der Kalorien, mindestens 100 g am Tag. null = keine Vorgabe
function carbCap(kcal){ return primalArt()==="Low Carb"?Math.max(100,Math.round(kcal*.2/4)):null; }

// ---------- Mahlzeiten am Tag ----------
const RHYTHM={
  alle:{l:"3 Mahlzeiten und Snacks",e:"🍽️",s:{breakfast:.25,lunch:.35,dinner:.30,snack:.10}},
  drei:{l:"3 Mahlzeiten, kaum Snacks",e:"🍳",s:{breakfast:.28,lunch:.37,dinner:.35,snack:0}},
  spaet:{l:"Ohne Frühstück",e:"⏳",s:{breakfast:0,lunch:.45,dinner:.43,snack:.12}},
  zwei:{l:"2 große Mahlzeiten",e:"🥩",s:{breakfast:0,lunch:.5,dinner:.5,snack:0}} };
function rhythm(){ return RHYTHM[state.profile.rhythm]?state.profile.rhythm:"alle"; }
function rhythmShare(){ return RHYTHM[rhythm()].s; }
function slotUsed(id){ return rhythmShare()[id]>0; }
function slotMark(id){
  const d=dietCtx(), st=gesAns().stil;
  if(st==="Primal") return {breakfast:d.noEgg?"🥩":"🍳",lunch:d.noRed?"🍗":"🥩",dinner:d.noFish?"🍖":"🐟",snack:"🫐"}[id];
  if(d.vegan) return {breakfast:"🥣",lunch:"🥗",dinner:"🍲",snack:"🍎"}[id];
  return {breakfast:"☕",lunch:"🍝",dinner:"🥗",snack:"🍎"}[id];
}

// ---------- Startliste beim Eintragen ----------
// Ohne Suchtext stehen hier Lebensmittel, die zu Ernährung und Mahlzeit passen. Alles, was der Bewertung nach nicht passt
// (Unverträglichkeit, „meiden“, Ernährungsform), fällt weg.
const START={
  Primal:{ breakfast:"ei rind g-speck g-butter g-griechischer-joghurt skyr beeren banane g-honig avocado g-vollmilch g-kaffee g-spiegelei g-ruhrei",
    lunch:"g-rindersteak rind huhn lachs ei kartoffel g-susskartoffel avocado g-butter g-olivenol g-salat g-tomate g-gurke kaese",
    dinner:"g-rindersteak lachs rind huhn g-hahnchenschenkel ei kartoffel g-susskartoffel brokkoli g-spinat g-champignons g-butter avocado",
    snack:"beeren apfel banane g-griechischer-joghurt skyr kaese mandeln g-walnusse g-datteln g-honig ei g-huttenkase g-zartbitterschokolade" },
  "Animal-based":{ breakfast:"ei rind g-butter g-griechischer-joghurt g-vollmilch beeren banane g-honig g-orange g-speck g-kaffee",
    lunch:"g-rindersteak rind ei lachs huhn g-butter kaese beeren g-mango avocado g-honig g-gurke",
    dinner:"g-rindersteak rind lachs g-hahnchenschenkel ei g-butter kaese g-ananas beeren avocado g-honig",
    snack:"g-griechischer-joghurt beeren g-mango banane apfel g-datteln kaese g-honig g-vollmilch ei g-weintrauben" },
  "Low Carb":{ breakfast:"ei g-speck rind g-butter avocado g-griechischer-joghurt kaese g-himbeeren g-ruhrei g-kaffee",
    lunch:"g-rindersteak rind huhn lachs ei avocado g-olivenol g-salat g-gurke brokkoli g-zucchini kaese g-butter",
    dinner:"g-rindersteak lachs rind g-hahnchenschenkel huhn brokkoli g-spinat g-champignons g-blumenkohl g-butter g-olivenol avocado",
    snack:"kaese mandeln g-walnusse ei g-griechischer-joghurt g-himbeeren g-oliven avocado g-huttenkase g-pekannusse" },
  Vegan:{ breakfast:"hafer g-sojadrink haferdrink banane beeren brot erdnuss g-chiasamen g-walnusse g-kaffee avocado",
    lunch:"tofu linsen g-kichererbsen reis g-quinoa-gekocht g-hummus brot kartoffel g-tomate avocado g-kidneybohnen brokkoli",
    dinner:"tofu g-kidneybohnen linsen g-vollkornnudeln-gekocht reis kartoffel brokkoli g-spinat g-paprika g-hummus g-olivenol",
    snack:"apfel banane beeren mandeln g-walnusse g-edamame g-hummus erdnuss g-datteln g-karotte g-kurbiskerne" },
  Vegetarisch:{ breakfast:"hafer skyr ei joghurt banane beeren brot quark g-kaffee g-vollmilch mandeln",
    lunch:"ei linsen g-feta g-mozzarella reis kartoffel brot g-kichererbsen g-tomate avocado tofu brokkoli",
    dinner:"ei tofu linsen g-vollkornnudeln-gekocht kartoffel kaese g-spinat brokkoli g-huttenkase g-hummus avocado",
    snack:"skyr apfel banane beeren mandeln g-huttenkase g-walnusse kaese quark g-karotte" },
  std:{ breakfast:"skyr hafer ei brot banane beeren joghurt quark kaese g-kaffee g-vollmilch g-honig",
    lunch:"huhn rind lachs reis kartoffel ei brokkoli g-tomate g-vollkornnudeln-gekocht avocado linsen g-salat",
    dinner:"lachs huhn g-rindersteak kartoffel ei brot g-paprika g-spinat avocado thunfisch g-huttenkase g-gurke",
    snack:"apfel banane beeren skyr mandeln g-huttenkase g-walnusse quark g-karotte g-zartbitterschokolade" } };
const START_SWEET=["g-honig","g-datteln","g-rosinen","g-zartbitterschokolade"];
let START_MEMO={k:"",v:null};
function planFits(f){ const s=scoreFood(f); return !(s.notes||[]).length&&!(s.perso||[]).some(x=>/Unverträglichkeit/.test(x.src||"")); }
function startFoods(slot,n){
  const g=gesAns(), a=primalArt(), M=START[a&&START[a]?a:g.stil]||START.std, k=JSON.stringify([slot,g,state.profile.goal,(state.coach.answers||{}).haut]);
  if(START_MEMO.k!==k){
    const sweet=dietCtx().noSugar, milk=spots(), by=id=>BASE_FOODS.find(f=>f.id===id), seen=new Set();
    const L=[...(M[slot]||M.lunch).split(" "),...Object.values(M).join(" ").split(" ")].filter(id=>!seen.has(id)&&seen.add(id)).map(by).filter(f=>f&&planFits(f)&&!(sweet&&START_SWEET.includes(f.id))&&!(milk&&f.id==="g-vollmilch"));
    // Butter, Honig und Ähnliches passen dazu, sind aber nichts für die ersten Plätze
    const low=f=>{ const s=scored(f).score; return s!=null&&s<50?1:0; }; L.sort((x,y)=>low(x)-low(y));
    START_MEMO={k,v:L.map(f=>f.id)};
  }
  return START_MEMO.v.slice(0,n||12).map(id=>BASE_FOODS.find(f=>f.id===id)).filter(Boolean);
}
function startLabel(){ const s=gesAns().stil; return s&&s!=="Nichts Bestimmtes"?"Passt zu "+s:"Alle Lebensmittel"; }

// ---------- „So isst du“ ----------
// Grundlage und was selten sein sollte, gekürzt um Unverträglichkeiten und alles, was jemand meidet
function eatPlan(){
  const d=dietCtx(), g=gesAns(), a=primalArt(), m=[].concat(g.meiden||[]), F=L=>L.filter(x=>x[1]!==false).map(x=>x[0]);
  const meat=!d.noRed, milk=!d.noMilk, egg=!d.noEgg, fish=!d.noFish, nuts=!d.noNuts;
  let yes, no;
  if(a==="Animal-based"){ yes=F([["🥩 Rindfleisch",meat],["🍗 Hähnchen"],["🥚 Eier",egg],["🐟 Fisch",fish],[spots()?"🧀 Joghurt & Käse":"🥛 Milchprodukte",milk],["🫐 Obst"],["🍯 Honig",!d.noSugar]]); no=["Getreide","Hülsenfrüchte","Soja","Samenöle","Fertigprodukte"]; }
  else if(a==="Low Carb"){ yes=F([["🥩 Rindfleisch",meat],["🥚 Eier",egg],["🐟 Fisch",fish],["🥬 Gemüse"],["🥑 Avocado"],["🧀 Käse",milk],["🌰 Nüsse",nuts]]); no=["Getreide","Zucker","Hülsenfrüchte","Kartoffeln","Samenöle"]; }
  else if(a){ yes=F([["🥩 Rindfleisch",meat],["🍗 Hähnchen",!meat],["🥚 Eier",egg],["🐟 Fisch",fish],["🥔 Kartoffeln"],["🫐 Obst"],["🥬 Gemüse"],["🧈 Butter",milk]]); no=["Getreide","Hülsenfrüchte","Soja","Samenöle","Fertigprodukte"]; }
  else if(d.vegan){ yes=F([["🫘 Hülsenfrüchte"],["🥢 Tofu",!d.noSoy],["🥣 Haferflocken",!d.noGluten],["🥬 Gemüse"],["🫐 Obst"],["🌰 Nüsse",nuts]]); no=["Fertigprodukte","Softdrinks","Süßes"]; }
  else if(d.veg){ yes=F([["🥚 Eier",egg],["🥛 Skyr",milk],["🫘 Hülsenfrüchte"],["🥣 Haferflocken",!d.noGluten],["🥬 Gemüse"],["🫐 Obst"],["🌰 Nüsse",nuts]]); no=["Fertigprodukte","Softdrinks","Süßes"]; }
  else if(g.stil==="Whole Foods"){ yes=F([["🥩 Rindfleisch",meat],["🍗 Hähnchen",!meat],["🥚 Eier",egg],["🐟 Fisch",fish],["🥔 Kartoffeln"],["🥬 Gemüse"],["🫐 Obst"],["🌰 Nüsse",nuts]]); no=["Fertigprodukte","Softdrinks","Süßes","Samenöle"]; }
  else { yes=F([["🍗 Hähnchen"],["🐟 Fisch",fish],["🥚 Eier",egg],["🥛 Skyr",milk],["🥔 Kartoffeln"],["🥣 Haferflocken",!d.noGluten],["🥬 Gemüse"],["🫐 Obst"]]); no=["Fertigprodukte","Softdrinks","Süßes"]; }
  m.filter(x=>x!=="Nichts"&&!no.includes(x)&&!(x==="Zucker"&&no.includes("Süßes"))).forEach(x=>no.push(x));
  // In jeder Sprache groß anfangen (die Wörter stehen im Wörterbuch teils klein)
  const up=x=>{ const m=x.match(/^(\p{Extended_Pictographic}\S*\s)(.*)$/u), E=m?m[1]:"", v=tr(m?m[2]:x); return `<span class="notr">${esc(E+cap(v))}</span>`; };
  return {yes:yes.slice(0,7).map(up),no:no.slice(0,7).map(up),raw:yes.concat(no)};
}
function planTitle(){ const s=gesAns().stil, a=primalArt(); return !s||s==="Nichts Bestimmtes"?"Dein Essen":a&&a!=="Klassisch"?`${s} · ${a}`:s; }
function eatCard(cls){
  const e=eatPlan(), chips=(L,c)=>`<div class="zs-chips ${c}">${L.map(x=>`<span>${x}</span>`).join("")}</div>`;
  return `<div class="card ${cls||""} zs"><h3>🍽️ So isst du</h3>${chips(e.yes,"y")}<div class="zs-l">Selten oder gar nicht</div>${chips(e.no,"n")}</div>`;
}

// ---------- Passt der Tag zur gewählten Ernährung? ----------
// Anteil der Kalorien aus Lebensmitteln ohne Hinweis „passt nicht zu …“ bzw. „du willst … meiden“. null = keine Vorgabe oder nichts eingetragen
// Unreinheiten: Trinkmilch hängt am ehesten damit zusammen, Joghurt und Käse weniger. Milch also nicht von selbst vorschlagen
function spots(){ return [].concat(((state.coach.answers||{}).haut||{}).stoert||[]).includes("Unreinheiten"); }
const FIT_STYLES=["Primal","Whole Foods","Vegetarisch","Vegan"];
// Name für Anzeigen: bei Animal-based und Low Carb die Art statt pauschal „Primal“
function fitName(){ const a=primalArt(), s=gesAns().stil; return a&&a!=="Klassisch"?a:FIT_STYLES.includes(s)?s:""; }
// Was nicht zur gewählten Ernährung passt: Hinweise der Bewertung, Unverträglichkeiten und die Primal-Art (Menge zählt). Leer = passt
const LC_FREE=/^(beeren|berries|protdairy|kefir|dairy|cheese|nuts|veg|skinveg|avocado)$/;
function missFit(p,g){
  const sc=scored(p), al=(sc.perso||[]).find(x=>/Unverträglichkeit/.test(x.src||"")), a=primalArt(); if(al) return al.t; if((sc.notes||[])[0]) return sc.notes[0];
  if(a==="Animal-based"||a==="Low Carb"){ if(/\breis\b|risotto|reisgericht/.test(NORM(p.name||""))) return "Reis – passt nicht zu "+a; }
  if(a==="Low Carb"&&!p.liquid){ const c=(+p.carbs||0)*g/100, k=rClassify(p); if(c>=25&&(+p.carbs||0)>=8&&!LC_FREE.test((k.cat||{}).id||"")) return `${Math.round(c)} g Kohlenhydrate – viel für Low Carb`; }
  return "";
}
function planDay2(s){
  const g=gesAns(), st=fitName(), some=k=>[].concat(g[k]||[]).some(x=>x!=="Nichts"&&x!=="Nein, alles okay"); if(!st&&!some("meiden")&&!some("intol")) return null;
  const d=state.days[s||state.date]; if(!d||!Array.isArray(d.meals)) return null;
  let all=0, ok=0; const bad=new Map();
  d.meals.forEach(m=>{ const p=m&&m.portion>0&&foods().find(x=>x.id===m.id); if(!p||p.hidden) return; const k=Math.max(5,line(p,m.portion).kcal||0), n=missFit(p,m.portion); all+=k; if(n) bad.set(p.id,{p,n}); else ok+=k; });
  if(!all) return null;
  return {st, pct:Math.round(ok/all*100), bad:[...bad.values()]};
}
function planWeek(){ let n=0, sum=0; for(let i=0;i<7;i++){ const x=planDay2(addDays(todayIso(),-i)); if(x){ n++; sum+=x.pct; } } return n>=3?{n,pct:Math.round(sum/n)}:null; }
function fitCard(f){
  if(!f) return "";
  return `<div class="fcard"><div class="fcard-h"><b>${f.st?`Passt zu ${f.st}`:"Passt zu deinem Plan"}</b><b class="notr">${f.pct} %</b></div><div class="mbar zs-bar"><i style="width:${f.pct}%"></i></div>
    ${f.bad.length?`<ul class="fpc">${f.bad.slice(0,5).map(x=>`<li class="c"><span>${esc(x.p.name)}</span> <span class="fsrc">${esc(x.n)}</span></li>`).join("")}</ul>`:`<p class="sub">Alles Eingetragene passt.</p>`}</div>`;
}
// ---------- Karte im Coach: der eigene Plan auf einen Blick ----------
function coachPlanCard(){
  const t=targets(), e=eatPlan(), w=planWeek(), st=fitName();
  return `<div class="section"><h2>Dein Plan</h2><button class="link" data-act="open" data-type="rz-ich">Ändern</button></div>
    <div class="card zs"><div class="zs-h"><b>${planTitle()}</b><span class="sub">${goalName()}</span></div>
      <div class="zs-m">${[["Eiweiß",t.protein],["Kohlenhydrate",t.carbs],["Fett",t.fat]].map(([n,v])=>`<div><b>${v} g</b><span>${n}</span></div>`).join("")}</div>
      <div class="zs-chips y">${e.yes.map(x=>`<span>${x}</span>`).join("")}</div>
      <details class="zs-no"><summary>Selten oder gar nicht</summary><div class="zs-chips n">${e.no.map(x=>`<span>${x}</span>`).join("")}</div></details>
      ${w?`<div class="zs-w">${st?`Letzte 7 Tage: ${w.pct} % ${st}`:`Letzte 7 Tage: ${w.pct} % nach Plan`}</div><div class="mbar zs-bar"><i style="width:${w.pct}%"></i></div>`:""}</div>`;
}
// ---------- Profil: Mahlzeiten am Tag ----------
function rhythmSheet(){
  const r=rhythm();
  return `<h2>Mahlzeiten</h2><p class="sub">So teilen wir deine Kalorien auf. Essensplan und Vorschläge richten sich danach.</p><div class="gap"></div>
    ${Object.entries(RHYTHM).map(([k,v])=>`<button class="choice pref ${k===r?"on":""}" aria-pressed="${k===r}" data-act="rhythm" data-v="${k}"><span>${v.e}</span><div class="grow"><b>${v.l}</b></div>${k===r?"<i>✓</i>":""}</button>`).join("")}
    <div class="gap"></div><button class="pill primary" data-act="close">Fertig</button>`;
}
// Ist heute ein Training dran? Abstand zur letzten Einheit passend zur eigenen Häufigkeit
function trainDue(){
  const f=TRAIN_PER_WEEK[state.profile.trainFreq]||0; if(!f) return false;
  const last=state.workouts.filter(w=>w.date<state.date).map(w=>w.date).sort().pop(); if(!last) return true;
  // Schon deutlich öfter trainiert als geplant (z. B. 6 der letzten 7 Tage): heute ist Pause in Ordnung
  const w=new Set(state.workouts.filter(x=>x.date<state.date&&x.date>=addDays(state.date,-7)).map(x=>x.date)).size; if(w>=(f>=5?6:Math.ceil(f)+1)) return false;
  return Math.round((parseIso(state.date)-parseIso(last))/864e5)>=Math.max(1,Math.floor(7/f));
}
// Konkrete Kleinigkeiten, die eine Lücke im Essensplan füllen (passend zur Ernährung, übliche Portionen, höchstens drei Stück bzw. Portionen)
// Nur Sachen, die man einfach so dazu isst (kein rohes Fleisch), zuerst das, was an Eiweiß, Kohlenhydraten oder Fett noch fehlt
function fillIdeas(gap,need){
  const w=need?[Math.max(0,need.p)*4,Math.max(0,need.c)*4,Math.max(0,need.f)*9]:[1,1,1], ws=w[0]+w[1]+w[2]||1, raw=id=>id!=="thunfisch"&&(RZ_IN.Fleisch.includes(id)||RZ_IN.Fisch.includes(id));
  const L=startFoods("snack",60).filter(f=>!raw(f.id)&&!/\(roh\)|, roh|Rind|Lamm|Leber|Hähnchen|Pute|Lachs|Kartoffel|Reis|öl$|Öl|Butter|Talg|Schmalz/.test(f.name)).map(f=>{ const a=sugDefault(f), l=line(f,a.portion), k=l.kcal; if(k<40) return null; const q=Math.max(1,Math.min(3,Math.round(gap/k))), m=[l.protein*4,l.carbs*4,l.fat*9], ms=m[0]+m[1]+m[2]||1; return {f,q,g:a.portion*q,u:a.u,d:Math.abs(gap-k*q)/gap+m.reduce((n,x,z)=>n+Math.abs(x/ms-w[z]/ws),0)*.5,k:Math.round(k*q)}; })
    .filter(x=>x&&x.g<=(x.k/x.g>5?60:400)&&x.k<=gap*1.25).sort((a,b)=>a.d-b.d).slice(0,3);
  return L.length?`<div class="zs-chips fill">${L.map(x=>`<span>${x.f.emoji||""} <span>${esc(x.f.name.replace(/ \(roh\)$/,""))}</span> · <span class="notr">${esc(amtTxt(x.f,x.u?{portion:x.g,u:x.u,q:x.q}:{portion:x.g}))}</span></span>`).join("")}</div>`:"";
}
