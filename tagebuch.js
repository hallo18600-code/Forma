// Life Maxxing – Tagebuch: Heute-Ansicht, Mahlzeiten, Lebensmittel-Details
function renderHeute(){
  const t=targets(), tot=totals(), goalK=t.kcal, remain=Math.max(0, goalK-tot.kcal), over=Math.round(tot.kcal-goalK);
  const d=day();
  return `<div class="scroll pad">
    <div class="topbar center">
      <button class="navd" data-act="shift" data-d="-1" aria-label="Tag zurück">‹</button>
      <div class="t-c"><h1 class="t-l">${labelDate(state.date)}</h1><div class="sub">${state.date===todayIso()?fmtD(parseIso(state.date),{weekday:"short",day:"numeric",month:"short"})+" · ":""}${goalName()}${state.date!==todayIso()?` · <button class="link" data-act="today">zurück</button>`:""}</div></div>
      <button class="navd" data-act="shift" data-d="1" aria-label="Tag vor" ${state.date>=todayIso()?"disabled":""}>›</button>
    </div>
    <div class="card">
      <div class="sum">
        <div class="side"><div class="num">${showKcal()?tot.kcal.toLocaleString(LOC):"–"}</div><div class="lbl">Gegessen</div></div>
        <div class="ring">${ringSvg(goalK?tot.kcal/goalK:0)}<div class="mid"><b>${showKcal()?(over>0?over:remain).toLocaleString(LOC):"–"}</b><span>${showKcal()?(over>0?"kcal drüber":"kcal übrig"):"Kalorien aus"}</span></div></div>
        <div class="side"><div class="num">${showKcal()?goalK.toLocaleString(LOC):"–"}</div><div class="lbl">Ziel</div></div>
      </div>
      <div class="macros">
        ${[["Eiweiß", tot.protein, t.protein, "protein"],["Kohlenhydrate", tot.carbs, t.carbs, "carbs"],["Fett", tot.fat, t.fat, "fat"]].map(([name,val,goal,col])=>`<div class="mac" style="--mc:var(--c-${col})"><span>${name}</span><div class="dotbar"><i style="width:${Math.min(100,goal?val/goal*100:0)}%"></i><b style="left:${Math.min(96,goal?val/goal*100:0)}%"></b></div><b>${Math.round(val)} / ${goal} g</b></div>`).join("")}
      </div>
    </div>
    ${dayScoreRow()}
    ${adaptNote()||bkNote()}
    <div class="section"><h2>Mahlzeiten</h2>${ekHead()}<button class="link" data-act="open" data-type="custom">Mehr</button></div>
    <div class="card meals">
      ${SLOTS.filter(slot=>slotUsed(slot.id)||d.meals.some(m=>m.slot===slot.id)).map(slot=>{
        const items=d.meals.filter(m=>m.slot===slot.id);
        const k=items.reduce((n,m)=>{ const p=foods().find(x=>x.id===m.id); return n+(p?line(p,m.portion).kcal:0); },0);
        const goal=Math.round(goalK*slotShare(slot.id));
        return `<div class="meal-row">
          <div class="bubble">${slotMark(slot.id)}</div>
          <button class="grow" data-act="meal-open" data-slot="${slot.id}">
            <div class="meal-name">${slot.name} <span class="chev">›</span></div>
            <div class="sub">${showKcal()?k.toLocaleString(LOC)+(goal?" / "+goal.toLocaleString(LOC):"")+" kcal":items.length+(items.length===1?" Eintrag":" Einträge")}</div>
            ${showKcal()?`<div class="mbar"><i style="width:${Math.min(100,goal?k/goal*100:0)}%"></i></div>`:""}
          </button>
          <button class="plus dark" data-act="open" data-type="scan" data-slot="${slot.id}" aria-label="${slot.name}: Essen hinzufügen">+</button>
        </div>`;
      }).join("")}
      ${SLOTS.filter(slot=>!slotUsed(slot.id)&&!d.meals.some(m=>m.slot===slot.id)).map(slot=>`<button class="link meal-more" data-act="open" data-type="scan" data-slot="${slot.id}">+ <span>${slot.name}</span></button>`).join("")}
    </div>
    ${rzRows()}
    ${dayBlock()}
  </div>`;
}
// "Dein Tag": Wasser, Schritte, Schlaf, Hautbild, Training, Routine, Supplements an einem Ort
function dayBlock(){
  const d=day(), p=state.profile, stepGoal=p.stepGoal||10000;
  const wo=state.workouts.filter(w=>w.date===state.date);
  const rt=rDone(state.date), sups=state.stack.filter(x=>d.taken[x]).length;
  const sl=d.sleep, slTxt=sl==null?"Noch nicht eingetragen":de(sl,1)+" h"+(sl>=7?" ✓":"");
  const sk=skinVal(state.date);
  const checks=[d.meals.length>0, d.water>=p.waterTarget, (d.steps||0)>=stepGoal, sl!=null&&sl>=7, sk!=null, ...(rt.n>0?[rt.c===rt.n]:[]), ...(state.stack.length?[sups===state.stack.length]:[])];   // ohne Supplements oder Routine zählt die Zeile nicht mit, sonst wäre „alles erledigt“ unerreichbar
  const done=checks.filter(Boolean).length;
  const bar=pct=>`<div class="mbar"><i style="width:${Math.min(100,Math.max(0,pct*100))}%"></i></div>`;
  // Drei Kacheln zum Antippen: Training, Routine, Supplements. Darunter alles, was man eintippt
  const tile=(e,n,t,p,at,x)=>`<button class="dt ${p>=1?"on":""}" ${at}><span class="dt-e" aria-hidden="true">${p>=1?"✓":e}</span><b>${n}</b><span class="sub">${t}${x?` <span class="rfire">${x}</span>`:""}</span>${bar(p)}</button>`;
  return `<div class="section"><h2>Dein Tag</h2><span class="sub">${done}/${checks.length} erledigt</span></div>
    <div class="dt3">${tile("🏋️","Training",wo.length?"Erledigt":trainDue()?"Heute dran":"Ruhetag okay",wo.length?1:0,`data-act="tab" data-v="sport"`)}${tile("✅","Routine",rt.n?rt.c+" / "+rt.n:"Anlegen",rt.n?rt.c/rt.n:0,`data-act="dash" data-id="routine"`,rStreak()>=3?"🔥 "+rStreak():"")}${tile("💊","Supplements",state.stack.length?sups+" / "+state.stack.length:"Vorschlag",state.stack.length?sups/state.stack.length:0,`data-act="open" data-type="${state.stack.length?"stack":"area"}" data-id="sups-list"`)}</div>
    <div class="card meals">
      <div class="meal-row">
        <div class="bubble">💧</div>
        <div class="grow"><div class="meal-name">Wasser</div><div class="sub">${d.water} / ${p.waterTarget} Gläser</div><div class="glasses">${Array.from({length:p.waterTarget},(_,i)=>`<i class="${i<d.water?"on":""}"></i>`).join("")}</div></div>
        <div class="row"><button class="plus" data-act="water-sub" aria-label="Ein Glas weniger" ${d.water>0?"":"disabled"}>−</button>
        <button class="plus dark" data-act="water-add" aria-label="Ein Glas mehr">+</button></div>
      </div>
      <div class="meal-row">
        <div class="bubble">👟</div>
        <div class="grow"><div class="meal-name">Schritte</div><div class="sub">${(d.steps||0).toLocaleString(LOC)} / ${stepGoal.toLocaleString(LOC)}</div>${bar((d.steps||0)/stepGoal)}</div>
        <button class="plus dark" data-act="open" data-type="steps" aria-label="Schritte eintragen">+</button>
      </div>
      <div class="meal-row">
        <div class="bubble">🌙</div>
        <div class="grow"><div class="meal-name">Schlaf</div><div class="sub">${slTxt}</div>${sl!=null?bar(sl/8):""}</div>
        <div class="row"><button class="plus" data-act="sleep-adj" data-v="-0.5" aria-label="Eine halbe Stunde weniger">−</button>
        <button class="plus dark" data-act="sleep-adj" data-v="0.5" aria-label="Eine halbe Stunde mehr">+</button></div>
      </div>
      <div class="meal-row">
        <div class="bubble">✨</div>
        <div class="grow"><div class="meal-name">${state.date===todayIso()?"Heutiges Hautbild":"Hautbild"}</div><div class="sub">${sk==null?"Noch nicht bewertet":sk+" / 10"}</div>${sk!=null?bar(sk/10):""}</div>
        <div class="row"><button class="plus" data-act="skin-adj" data-v="-1" aria-label="Hautbild einen Punkt schlechter">−</button>
        <button class="plus dark" data-act="skin-adj" data-v="1" aria-label="Hautbild einen Punkt besser">+</button></div>
      </div>
    </div>`;
}
function renderMealPage(){
  const slot=SLOTS.find(x=>x.id===ui.addSlot)||SLOTS[0], d=day();
  const items=d.meals.filter(m=>m.slot===slot.id).map(m=>({m,p:foods().find(x=>x.id===m.id)})).filter(x=>x.p);
  const tot=items.reduce((a,{m,p})=>{ const l=line(p,m.portion); a.kcal+=l.kcal; a.protein+=l.protein; a.carbs+=l.carbs; a.fat+=l.fat; return a; },{kcal:0,protein:0,carbs:0,fat:0});
  const f=v=>numIn(Math.round(v*10)/10)+" g";
  const goal=Math.round(targets().kcal*slotShare(slot.id));
  return `<div class="calhead"><button class="navd" data-act="dash-close" aria-label="Zurück">‹</button><h1>${slot.name}${dayTag()}</h1><span class="tap-sp"></span></div>
    <div class="card mhead">
      <div class="row gap-3"><span class="bubble mbig s-${slot.id}">${slotMark(slot.id)}</span>
        <div class="grow">${showKcal()?`<div><b class="t-xl">${tot.kcal.toLocaleString(LOC)}</b> <span class="sub">${goal?"/ "+goal.toLocaleString(LOC)+" ":""}kcal</span></div><div class="mbar"><i style="width:${Math.min(100,goal?tot.kcal/goal*100:0)}%"></i></div>`:`<b class="t-l">${items.length+(items.length===1?" Eintrag":" Einträge")}</b>`}</div></div>
      <div class="m3"><div><b>${f(tot.protein)}</b><span>Eiweiß</span></div><div><b>${f(tot.carbs)}</b><span>Kohlenhydrate</span></div><div><b>${f(tot.fat)}</b><span>Fett</span></div></div>
    </div>
    <div class="card meals mt-3">${items.map(({m,p})=>`<button class="mrow" data-act="meal-edit" data-uid="${m.uid}"><div class="grow"><b>${esc(p.name)}</b><div class="sub">${p.hidden?`${Math.round(line(p,m.portion).protein)} g Protein`:`${p.brand?esc(p.brand)+", ":""}<span class="notr">${esc(amtTxt(p,m))}</span>`}${typeof rImplausible==="function"&&rImplausible(p).length?` · <span class="t-bad">⚠️ Werte prüfen</span>`:""}</div></div>${showKcal()?`<span>${line(p,m.portion).kcal} kcal</span>`:""}<i aria-hidden="true">›</i></button>`).join("")||`<div class="leer">Noch nichts eingetragen.</div>`}</div>
    <button class="yfertig" data-act="open" data-type="scan" data-slot="${slot.id}">${items.length?"Mehr hinzufügen":"Essen hinzufügen"}</button>
    ${items.filter(x=>!x.p.hidden).length>=2?`<button class="pill ghost w-full mt-3" data-act="open" data-type="dish-save">Als Mahlzeit speichern</button>`:""}`;
}
// Felder für ein eigenes Lebensmittel: Werte pro 100 g von der Packung, nichts ist vorausgefüllt (keine erfundenen Zahlen).
// Zucker und Salz sind freiwillig – ohne sie gibt es keinen Score (gleiche Regel wie bei Produkten aus der Datenbank).
// Eingaben bleiben stehen, wenn ein Hinweis kommt (z. B. „Name fehlt“): formDraft() merkt sie sich vor dem Neuaufbau.
const FORM_IDS=["c-name","c-bc","c-kcal","c-p","c-c","c-s","c-f","c-sa","c-g","q-name","q-kcal","q-p","q-c","q-f"];
function formDraft(){ const d={}; FORM_IDS.forEach(id=>{ const el=document.getElementById(id); if(el) d[id]=el.value; }); ui.fDraft=d; }
function fdv(id,fallback){ const v=(ui.fDraft||{})[id]; return esc(v!=null?v:(fallback||"")); }
function customFields(){
  const f=(id,l,mode)=>`<div class="field"><label for="${id}">${l}</label><input id="${id}" inputmode="${mode||"decimal"}" autocomplete="off" value="${fdv(id)}"></div>`;
  return packBtn("c")+f("c-kcal","kcal / 100 g")+f("c-p","Protein / 100 g")+f("c-c","Kohlenhydrate / 100 g")+f("c-s","davon Zucker / 100 g (freiwillig)")+f("c-f","Fett / 100 g")+f("c-sa","Salz / 100 g (freiwillig)")
    +`<p class="sub">Werte von der Packung. Ohne Zucker und Salz gibt es keinen Score.</p>`
    +`<div class="field"><label for="c-g">Gegessene Menge (g)</label><input id="c-g" inputmode="decimal" autocomplete="off" value="${fdv("c-g","100")}"></div>`;
}
// Mahlzeit umstellen (Eintrag verschieben bzw. im Formular wählen)
function slotSeg(){ return `<div class="seg rz-seg" role="group" aria-label="Mahlzeit">${SLOTS.map(s=>`<button class="${s.id===ui.addSlot?"on":""}" data-act="slot-set" data-v="${s.id}" aria-pressed="${s.id===ui.addSlot}">${{breakfast:"Frühstück",lunch:"Mittag",dinner:"Abend",snack:"Snack"}[s.id]}</button>`).join("")}</div>`; }
function customSheet(){
  return `<h2>Eigenes Lebensmittel</h2>
    ${slotSeg()}
    <div class="field"><label for="c-name">Name</label><input id="c-name" placeholder="${foodExName()}" maxlength="70" value="${fdv("c-name")}"></div>
    ${customFields()}
    <div class="gap"></div><button class="pill primary" data-act="save-custom">Speichern und eintragen</button>`;
}
// Fehlen Zucker oder Salz in der Datenbank, kann man die Werte von der Packung ergänzen (echte Angaben statt Schätzung)
function fillForm(it,sc){
  const per=it.liquid?"100 ml":"100 g";
  if(ui.fillFor!==it.id) return `<button class="pill ghost w-full ffill-btn" data-act="fill-open" data-id="${esc(it.id)}">Werte von der Packung ergänzen</button>`;
  const d=ui.fillDraft||{}, f=(id,l,v)=>`<div class="field"><label for="${id}">${l} / ${per}</label><input id="${id}" inputmode="decimal" autocomplete="off" value="${esc(v||"")}"></div>`;
  return `<div class="ffill">${sc.missing.includes("Zucker")?f("fill-s","davon Zucker",d.s):""}${sc.missing.includes("Salz")?f("fill-sa","Salz",d.sa):""}
    <p class="sub">Nur eintragen, was auf der Packung steht.</p>
    <button class="pill primary w-full" data-act="fill-save" data-id="${esc(it.id)}">Speichern</button></div>`;
}
// Unstimmige Werte: Gründe zeigen, Werte bestätigen oder von der Packung korrigieren
function implCard(it,sc){
  const per=it.liquid?"100 ml":"100 g", open=ui.fixFor===it.id, d=ui.fixDraft||{};
  const v=x=>x==null||x===""?"":numIn(x);
  const f=(id,l,val)=>`<div class="field"><label for="${id}">${l} / ${per}</label><input id="${id}" inputmode="decimal" autocomplete="off" value="${esc(val)}"></div>`;
  return `<div class="fcard fhint"><b class="fcard-t">Werte prüfen</b>
    <p class="sub">Hier stimmt offensichtlich etwas nicht. Deshalb gibt es keinen Score, und das Produkt lässt sich erst eintragen, wenn die Werte geprüft sind.</p>
    <ul class="fpc">${rImplTxt(sc.implaus).map(x=>`<li class="c">${esc(x)}</li>`).join("")}</ul>
    ${open?`<div class="ffill">${packBtn("fx")}${f("fx-k","Kalorien (kcal)",d.k!=null?d.k:v(it.kcal))}${f("fx-p","Eiweiß (g)",d.p!=null?d.p:v(it.protein))}${f("fx-c","Kohlenhydrate (g)",d.c!=null?d.c:v(it.carbs))}${f("fx-s","davon Zucker (g)",d.s!=null?d.s:v(it.sugar))}${f("fx-f","Fett (g)",d.f!=null?d.f:v(it.fat))}${f("fx-sa","Salz (g)",d.sa!=null?d.sa:v(it.salt))}
      <p class="sub">Nur eintragen, was auf der Packung steht (pro ${per}).</p>
      <button class="pill primary w-full" data-act="fix-save" data-id="${esc(it.id)}">Speichern</button></div>`
    :`<button class="pill primary w-full ffill-btn" data-act="fix-open" data-id="${esc(it.id)}">Werte von der Packung eintragen</button>
      <button class="pill ghost w-full ffill-btn" data-act="impl-ok" data-id="${esc(it.id)}">Stimmt genau so mit der Packung überein</button>`}
  </div>`;
}
// Eigene Lebensmittel: Werte nachträglich ändern (Tippfehler beim Anlegen)
function editCard(it){
  const per=it.liquid?"100 ml":"100 g", d=ui.fixDraft||{}, v=x=>x==null||x===""?"":numIn(x);
  const f=(id,l,val)=>`<div class="field"><label for="${id}">${l} / ${per}</label><input id="${id}" inputmode="decimal" autocomplete="off" value="${esc(val)}"></div>`;
  if(ui.fixFor!==it.id) return `<button class="pill ghost w-full ffill-btn" data-act="fix-open" data-id="${esc(it.id)}">Werte ändern</button>`;
  return `<div class="fcard"><b class="fcard-t">Werte ändern</b><div class="ffill">${f("fx-k","Kalorien (kcal)",d.k!=null?d.k:v(it.kcal))}${f("fx-p","Eiweiß (g)",d.p!=null?d.p:v(it.protein))}${f("fx-c","Kohlenhydrate (g)",d.c!=null?d.c:v(it.carbs))}${f("fx-s","davon Zucker (g)",d.s!=null?d.s:v(it.sugar))}${f("fx-f","Fett (g)",d.f!=null?d.f:v(it.fat))}${f("fx-sa","Salz (g)",d.sa!=null?d.sa:v(it.salt))}
    <p class="sub">Gilt auch für alle Einträge mit diesem Lebensmittel.</p>
    <button class="pill primary w-full" data-act="fix-save" data-id="${esc(it.id)}">Speichern</button></div></div>`;
}
function fv(x,g){ if(x==null) return "–"; return numIn(Math.round(x*(g/100)*10)/10)+" g"; }
function fMacros(it,g){
  return (showKcal()?[[Math.round((it.kcal||0)*g/100)+" kcal","Kalorien"]]:[]).concat([[fv(it.carbs||0,g),"Kohlenhydrate"],[fv(it.protein||0,g),"Eiweiß"],[fv(it.fat||0,g),"Fett"]]).map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join("");
}
function fTable(it,g){
  const row=(l,v,sub)=>`<div class="frow${sub?" sub2":""}"><span>${l}</span><b>${v}</b></div>`;
  return (showKcal()?row("Kalorien",Math.round((it.kcal||0)*g/100)+" kcal"):"")+row("Eiweiß",fv(it.protein||0,g))+row("Kohlenhydrate",fv(it.carbs||0,g))+row("davon Zucker",fv(it.sugar,g),1)+row("Ballaststoffe",fv(it.fiber,g),1)+row("Fett",fv(it.fat||0,g))+row("davon gesättigte Fettsäuren",fv(it.sat,g),1)+row("Salz",fv(it.salt,g));
}
// Farbstufe für Ring und Balken (eigene Klassen, die Score-Badges haben einen Hintergrund)
function qClass(n){ return scoreClass(n).replace("s-","q-"); }
// Bewertungs-Ring (SVG), Farbe nach Wert
function rateRing(n,none){
  if(n==null) return `<div class="fring q-none"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="trk"/></svg><div class="fring-t"><b>–</b><small>von 100</small></div></div><div class="flabel q-none">${none||"Angaben fehlen"}</div>`;
  const r=52, c=2*Math.PI*r, off=c*(1-Math.max(0,Math.min(100,n))/100), cls=qClass(n);
  const lab=n>=85?"Sehr gut":n>=75?"Gut":n>=50?"Okay":n>=30?"Mäßig":"Schlecht";
  // Zahl im Ring, Einstufung als eigenes Etikett darunter
  return `<div class="fring ${cls}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" class="trk"/><circle cx="60" cy="60" r="${r}" class="val" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg><div class="fring-t"><b>${n}</b><small>von 100</small></div></div><div class="flabel ${cls}">${lab}</div>`;
}
const GOAL_SHORT={muscle:"Muskeln",lose:"Abnehmen",skin:"Haut & Look",energy:"Energie"};
// Vitamine & Mineralstoffe (nur Bundeslebensmittelschlüssel): Anteil an der EU-Referenzmenge (NRV) pro 100 g, ab 15 %
const MIC={A:["Vitamin A",800,"µg"],D:["Vitamin D",5,"µg"],E:["Vitamin E",12,"mg"],K:["Vitamin K",75,"µg"],C:["Vitamin C",80,"mg"],B1:["Vitamin B1",1.1,"mg"],B2:["Vitamin B2",1.4,"mg"],B3:["Niacin",16,"mg"],B5:["Pantothensäure",6,"mg"],B6:["Vitamin B6",1.4,"mg"],B7:["Biotin",50,"µg"],B9:["Folat",200,"µg"],B12:["Vitamin B12",2.5,"µg"],Kal:["Kalium",2000,"mg"],Ca:["Calcium",800,"mg"],Mg:["Magnesium",375,"mg"],P:["Phosphor",700,"mg"],Fe:["Eisen",14,"mg"],Zn:["Zink",10,"mg"],I:["Jod",150,"µg"],Cu:["Kupfer",1,"mg"],Mn:["Mangan",2,"mg"]};
function micCard(it){
  if(!(it.src==="bls"||it.bls)||!it.mic) return "";
  const L=Object.entries(it.mic).filter(([k])=>MIC[k]).map(([k,v])=>({n:MIC[k][0],v,u:MIC[k][2],p:Math.round(v/MIC[k][1]*100)})).sort((a,b)=>b.p-a.p).slice(0,6), o=it.mic.O3;
  if(!L.length&&!o) return "";
  return `<div class="fcard"><b class="fcard-t">Vitamine & Mineralstoffe <span class="sub">· pro ${it.liquid?"100 ml":"100 g"}</span></b>
    <div class="ftable">${L.map(x=>`<div class="frow"><span>${x.n}</span><b class="notr">${de(x.v,x.v<10&&x.v%1?(x.v<1?2:1):0)} ${x.u} · ${x.p} %</b></div>`).join("")}${o?`<div class="frow"><span>Omega-3 (EPA + DHA)</span><b class="notr">${de(o,2)} g</b></div>`:""}</div>
    <p class="sub">Prozent der Tagesmenge für Erwachsene (EU-Referenzwert).</p></div>`;
}
// Kleine Menge von etwas Süßem („1 TL Honig“): Die Zahl gilt je 100 g, ein Teelöffel davon fällt kaum ins Gewicht. Der Score bleibt, wie er ist.
function smallAmt(it){
  const sc=scored(it); if(sc.score==null||sc.score>=50||(sc.notes||[]).length||(+it.kcal||0)<200) return "";
  let c=null; try{ c=rClassify(it).cat; }catch(e){} if(!c||!["honey","sugar","driedfruit"].includes(c.id)) return "";
  const us=unitsFor(it), u=us.find(x=>x.k===ui.unit)||us[us.length-1], g=Math.round(ui.portion||0), k=Math.round((+it.kcal||0)*g/100); if(!(g>0)||k>40) return "";
  const one=u.k!=="g"&&(ui.qty||1)<=1; if(!showKcal()) return "In kleinen Mengen unkritisch.";
  return `<span class="notr">${esc(u.k==="g"?g+" "+gName(us,null,true):qtyTxt(ui.qty||1)+" "+uName(u.k,ui.qty||1,true))}</span> <span>${one?"hat":"haben"} ${k} kcal.</span> <span>In kleinen Mengen unkritisch.</span>`;
}
function foodSheet(it,sc){
  amtInit(it);
  const slot=SLOTS.find(s=>s.id===ui.addSlot), g=Math.round(ui.portion||100), main=state.profile.goal;
  const src=it.src==="off"?"Quelle: Open Food Facts":it.src==="bls"?"Quelle: Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut (CC BY 4.0), gerundet":it.type==="custom"?"Eigene Angaben":it.bls?"Quelle: Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut (CC BY 4.0), gerundet":"Basisdaten";
  const all=scoreAllGoals(it), order=[main].concat(GOALS.map(x=>x.id).filter(x=>x!==main));
  const intol=((state.coach.answers.gesundheit||{}).intol||[]).some(x=>x!=="Nein, alles okay");
  const list=(arr,cls)=>arr.map(t=>`<li class="${cls}">${esc(noKc(t))}</li>`).join("");
  const fav=favOn(it.id);
  return `<div class="yhead"><button class="yback" aria-label="Zurück" data-act="${ui.altBack?"alt-back":ui.editUid?"close":ui.from&&ui.from.type==="scan"?"back-scan":"back-from"}">‹</button><b>${slot?slot.name+dayTag():"Lebensmittel"}</b><button class="yfav ${fav?"on":""}" data-act="fav" data-id="${it.id}" aria-pressed="${fav}" aria-label="${fav?"Aus den Favoriten":"Zu den Favoriten"}">${fav?"★":"☆"}</button></div>
    ${ui.editUid?slotSeg():""}
    <div class="fhead"><span class="femo">${esc(it.emoji||"🍽️")}</span><div class="grow"><h2>${esc(it.name)}</h2>${it.brand?`<div class="sub">${esc(it.brand)}</div>`:""}</div></div>
    ${rateRing(sc.score,(sc.implaus||[]).length?"Werte unstimmig":"")}
    ${sc.fits?`<p class="ffit"><span aria-hidden="true">✓</span> <span>Passt zu ${esc(sc.fits)}</span></p>`:""}
    <p class="sub fsmall" id="fsmall">${smallAmt(it)}</p>
    ${(sc.implaus||[]).length?implCard(it,sc):sc.noScore?`<div class="fcard fhint"><b class="fcard-t">Kein Score</b><p class="sub">${sc.unkind?"Die App erkennt nicht sicher, was das für ein Lebensmittel ist. Wir raten nicht, deshalb gibt es hier keine Bewertung. Die Nährwerte kannst du trotzdem eintragen.":`${esc(sc.missing.join(" und "))} ${sc.missing.length>1?"fehlen":"fehlt"} ${it.src==="off"?"in der Datenbank":"in deinen Angaben"}. Wir schätzen nichts, deshalb gibt es hier keine Bewertung.`}</p>${sc.unkind?"":it.src==="off"||it.type==="custom"&&!it.hidden?fillForm(it,sc):""}</div>`:`<div class="fcard"><div class="fcard-h"><b>Deine Ziele</b><span class="sub">${esc(persoTags().slice(1,3).join(" · "))}</span></div>
      ${order.map(id=>{ const v=all[id]; return `<div class="fgoal ${id===main?"main":""}"><span>${GOAL_SHORT[id]}</span><i class="${qClass(v)}"><u style="width:${v}%"></u></i><b class="${qClass(v)}">${v}</b></div>`; }).join("")}
    </div>`}
    ${(sc.good||[]).length?`<div class="fcard"><b class="fcard-t">Stärken</b><ul class="fpc">${list(sc.good,"p")}</ul></div>`:""}
    ${(sc.bad||[]).length?`<div class="fcard"><b class="fcard-t">Schwächen</b><ul class="fpc">${list(sc.bad,"c")}</ul></div>`:""}
    ${(sc.perso||[]).length?`<div class="fcard"><div class="fcard-h"><b>Für dich</b><span class="sub">aus deinen Antworten</span></div><ul class="fpc">${sc.perso.map(x=>`<li class="${x.v>0?"p":"c"}">${esc(x.t)} <span class="fsrc">${x.v>0?"+":"−"}${Math.abs(x.v)} · ${esc(x.src)}</span></li>`).join("")}</ul></div>`:""}
    ${(sc.notes||[]).length?`<div class="fcard fhint"><b class="fcard-t">Hinweis</b><ul class="fpc">${list(sc.notes,"n")}</ul><p class="sub">Ändert die Bewertung nicht. Die zeigt nur, wie gesund es ist und wie gut es zu deinem Ziel passt.</p></div>`:""}
    ${it.type==="custom"&&!it.src&&!it.hidden&&!(sc.implaus||[]).length?editCard(it):""}
    ${typeof altCard==="function"?altCard(it,sc):""}
    ${intol?`<p class="sub fnote">Unverträglichkeiten erkennt die App nur am Namen. Bitte Zutaten prüfen.</p>`:""}
    ${((state.coach.answers.gesundheit||{}).meiden||[]).includes("Samenöle")&&(it.src==="off"||it.type==="custom")&&!(sc.notes||[]).some(t=>/Samenöl/.test(t))?`<p class="sub fnote">Samenöle erkennt die App nur am Namen. Bitte Zutaten prüfen.</p>`:""}
    ${sc.score!=null&&it.type!=="sup"?`<p class="sub fnote">Einschätzung der App nach eigenen Regeln aus den Nährwerten${it.src==="off"?" (Open Food Facts)":""}. Kein Test und keine Aussage über die Marke.</p>`:""}
    <div class="fcard"><b class="fcard-t">Makros <span class="sub">· <span id="fgram">${g}</span> g</span></b>
      <div class="fmacros ${showKcal()?"":"k3"}" id="fmacros">${fMacros(it,g)}</div>
      <div class="ftable" id="ftable">${fTable(it,g)}</div>
    </div>
    ${micCard(it)}
    <p class="sub fnote">${src}${it.src==="off"&&(it.fix||it.ok)&&!(sc.implaus||[]).length?" · mit der Packung geprüft":""}${it.fill&&Object.keys(it.fill).length?" · "+(it.fill.sugar!=null&&it.fill.salt!=null?"Zucker und Salz von dir ergänzt":it.fill.sugar!=null?"Zucker von dir ergänzt":"Salz von dir ergänzt"):""}${(sc.unknown||[]).length?" · Keine Angabe: "+sc.unknown.join(", "):""}</p>
    ${sc.warn&&!(sc.implaus||[]).length?`<p class="sub fnote">⚠️ Kalorien und Makros passen hier nicht ganz zusammen. Bitte mit der Packung vergleichen.</p>`:""}
    ${(()=>{ const d=typeof rDupKcal==="function"&&!(sc.implaus||[]).length&&!it.ok?rDupKcal(it):null; return d?`<p class="sub fnote">ℹ️ Dieses Produkt steht auch mit anderen Werten in der Datenbank${showKcal()?` (${[...new Set(d)].slice(0,2).join(" bzw. ")} kcal)`:""}. Bitte kurz mit der Packung vergleichen.</p>`:""; })()}
    <div class="amt ${ui.amtOpen?"open":""}" ${ui.amtOpen?`data-once="amt"`:""}>
      <button class="amt-grab" data-act="amt-toggle" aria-label="Menge"></button>
      <div class="amt-compact" id="amt-compact">${amtCompact(it)}</div>
      <div class="amt-body" id="amt-body">${amtBody(it)}</div>
      ${ui.editUid?`<button class="yfertig static" data-act="save-meal">Speichern</button><button class="pill w-full t-bad" data-act="del-meal2">Eintrag löschen</button>`:(sc.implaus||[]).length?`<button class="yfertig static off" data-act="impl-hint" data-id="${it.id}">Erst Werte prüfen</button>`:ui.altBack&&ui.altBack.rep?`<button class="yfertig static" data-act="alt-replace" data-id="${it.id}">Ersetzen</button>`:`<button class="yfertig static" data-act="log-food" data-id="${it.id}">Hinzufügen</button>`}
    </div>`;
}
