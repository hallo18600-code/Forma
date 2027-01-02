// Life Maxxing – Barcode-Scanner, Kamera, Text- und Spracheingabe und Scan-Ansichten
const cam={s:null,t:null,r:null};
// Barcode-Bibliothek (ZXing) nur laden, wenn das Gerät keinen eingebauten Scanner hat – und erst beim Scannen.
// Immer die mitgelieferte Kopie (vendor/zxing.min.js) – es werden keine Daten an Dritte übertragen.
const ZX_LOCAL="vendor/zxing.min.js";
let zxLoad=null;
function loadScript(src){ return new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>{ s.remove(); no(new Error("load")); }; document.head.appendChild(s); }); }
function loadZXing(){
  if(window.ZXing) return Promise.resolve();
  if(!zxLoad) zxLoad=loadScript(ZX_LOCAL).catch(e=>{ zxLoad=null; throw e; });
  return zxLoad;
}
function stopCam(){ if(cam.t){ clearInterval(cam.t); cam.t=null; } if(cam.r){ try{ cam.r.reset(); }catch(e){} cam.r=null; } if(cam.s){ cam.s.getTracks().forEach(t=>t.stop()); cam.s=null; } }
// Kamera schon erlaubt? Dann beim Öffnen direkt starten (spart einen Tipp bei jedem Produkt)
function camAuto(){ try{ navigator.permissions.query({name:"camera"}).then(s=>{ if(s.state==="granted"&&!cam.s&&!cam.r&&ui.modal&&ui.modal.type==="scan"&&ui.scanView==="barcode") startCam(); }).catch(()=>{}); }catch(e){} }
async function startCam(){
  stopCam(); ui.camMsg="";
  try{
    const v=document.getElementById("bc-video");
    if("BarcodeDetector" in window){
      const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});
      if(!v.isConnected||cam.s){ st.getTracks().forEach(t=>t.stop()); return; }   // Fenster inzwischen zu: Kamera wieder aus
      cam.s=st; v.srcObject=st; await v.play();
      const det=new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"]});
      cam.t=setInterval(async()=>{ try{ const r=await det.detect(v); if(r.length){ const c=r[0].rawValue; stopCam(); bcLookup(c,true); } }catch(e){} },400);
    } else if(await loadZXing().then(()=>!!window.ZXing,()=>false)){
      const hints=new Map(); hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS,[ZXing.BarcodeFormat.EAN_13,ZXing.BarcodeFormat.EAN_8,ZXing.BarcodeFormat.UPC_A,ZXing.BarcodeFormat.UPC_E]);
      cam.r=new ZXing.BrowserMultiFormatReader(hints);
      await cam.r.decodeFromConstraints({video:{facingMode:"environment"}},v,res=>{ if(res){ const c=res.getText(); stopCam(); bcLookup(c,true); } });
      if(!v.isConnected){ stopCam(); return; }
    } else throw new Error("nodet");
  }catch(e){ stopCam(); ui.camMsg=e&&e.message==="nodet"?"Scanner konnte nicht geladen werden. Gib den Code unten ein.":"Kein Kamerazugriff. Gib den Code unten ein."; render(); }
}
let offPart=null;   // zuletzt gefundenes, aber unvollständiges Produkt: Name und bekannte Werte für das Formular
async function offLookup(code,signal){
  offPart=null;
  const r=await fetch("https://world.openfoodfacts.org/api/v2/product/"+code+".json?fields=product_name,product_name_de,generic_name_de,brands,nutriments,nova_group,quantity,product_quantity_unit,categories_tags,allergens_tags",{signal,credentials:"omit",referrerPolicy:"no-referrer"});
  if(!r.ok){ if(r.status===404) return null; throw new Error("http"); }   // überlastet/gestört ist nicht „gibt es nicht“
  const j=await r.json(); if(j.status!==1||!j.product) return null;
  const n=j.product.nutriments||{};
  // Fehlende Angaben bleiben leer (nicht 0): sonst sähe z. B. ein Produkt ohne Zuckerangabe zuckerfrei aus
  const opt=k=>n[k]==null||n[k]===""||!Number.isFinite(+n[k])?undefined:+n[k], g=k=>opt(k)||0;
  let kcal=opt("energy-kcal_100g"); if(kcal==null){ const kj=opt("energy-kj_100g")??opt("energy_100g"); if(kj!=null) kcal=Math.round(kj/4.184); }
  // Deutscher Name zuerst. Notizen anderer Bearbeiter („Do NOT add English …“), Platzhalter und reine Ziffern sind kein Produktname (wie build_foods.py)
  const noName=/\b(do not|don't|stop) (add|adding|post|posting|put|change|translat\w*)\b|this barcode|^(test|undefined|null|unbekannt|unknown( product)?|none|n\/a|produkt|product)$|^[\d\s.\/-]*$/i;
  const name=[j.product.product_name_de,j.product.product_name,j.product.generic_name_de].map(x=>String(x||"").replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&amp;/g,"&").replace(/\s+/g," ").trim().slice(0,120)).find(x=>x&&!noName.test(x))||"";
  // Gleiche Plausibilitäts-Prüfung wie bei der eingebauten Liste (build_foods.py): offensichtlich falsche Einträge nicht übernehmen
  const p=opt("proteins_100g"), c=opt("carbohydrates_100g"), f=opt("fat_100g");
  // Fehlen Kalorien, Protein, Kohlenhydrate oder Fett, wird nichts übernommen (sonst stünde dort fälschlich 0) – dann legt man es selbst an
  if(name&&(kcal==null||p==null||c==null||f==null)&&[kcal,p,c,f].every(x=>x==null||(x>=0&&x<=950))){ const br=String(j.product.brands||"").split(",")[0].trim(), t=x=>x==null?"":String(Math.round(x*10)/10).replace(".",LANG==="en"?".":",");
    offPart={"c-name":(br&&!NORM(name).includes(NORM(br))?br+" ":"")+name,"c-kcal":t(kcal),"c-p":t(p),"c-c":t(c),"c-f":t(f),"c-s":t(opt("sugars_100g")),"c-sa":t(opt("salt_100g"))}; offPart["c-name"]=offPart["c-name"].slice(0,70); }
  if(!name||kcal==null||p==null||c==null||f==null||kcal<0||p<0||c<0||f<0) return null;
  const calc=p*4+c*4+f*9, mind=p*4+f*9, brand=String(j.product.brands||"").split(",")[0].trim().slice(0,60);
  // 0 kcal trotz deutlicher Nährstoffe oder weniger Kalorien, als allein Protein und Fett liefern: sicher ein Fehler
  if((kcal===0&&calc>=20)||kcal<0.5*mind-5) return null;
  const sonder=/(alkohol|bier|beer|wein|wine|sekt|likör|schnaps|vodka|wodka|whisk|kaugummi|zuckerfrei|sugar ?free|xylit|erythrit|allulos|süßstoff)/i.test(name+" "+brand);
  if(kcal>950||p+c+f>100.5||g("salt_100g")>100) return null;
  // Kalorien gegen Makros (wie build_foods.py): kJ statt kcal eingetragen → umrechnen; kJ-Angabe passt besser → nehmen; sonst markieren
  const fib=opt("fiber_100g"), calc2=calc+(fib||0)*2, near=(a,b)=>Math.abs(a-b)<=Math.max(20,0.12*Math.max(a,b));
  let warn;
  if(!sonder&&calc2>=30&&!(Math.abs(kcal-calc2)<=Math.max(40,0.2*Math.max(kcal,calc2)))){
    const kk=g("energy-kj_100g")/4.184;
    if(kcal>=120&&kcal/calc2>=3.8&&kcal/calc2<=4.6) kcal=kcal/4.184;
    else if(kk>0&&near(kk,calc2)&&!near(kk,kcal)) kcal=kk;
    else warn=1;
  }
  if(!sonder&&Math.max(kcal,calc)>60&&Math.abs(calc-kcal)>80&&Math.abs(calc-kcal)/Math.max(kcal,calc)>0.4) return null;
  if(kcal<0.75*mind-5) warn=1;
  const su=opt("sugars_100g"), sat=opt("saturated-fat_100g");
  // Milliliter oder Gramm laut Packungsangabe („500 ml“, „250 g“), nicht aus dem Namen geraten
  const qu=String(j.product.quantity||"")+" "+String(j.product.product_quantity_unit||"");
  const liquid=/\d\s*(ml|cl|dl|l|ltr|liter|litre)\b|^\s*ml\s*$/i.test(qu)||/\bml\b/i.test(j.product.product_quantity_unit||"")?true:/\d\s*(g|gr|kg|gramm)\b/i.test(qu)||/^g$/i.test(j.product.product_quantity_unit||"")?false:undefined;
  const it={id:"off-"+code,type:"custom",src:"off",name,brand:brand||"Open Food Facts",emoji:"📦",kcal:Math.round(kcal),protein:p,carbs:c,fat:f,sugar:su==null?undefined:Math.min(su,c),fiber:fib,salt:opt("salt_100g"),sat:sat==null?undefined:Math.min(sat,f),processed:(+j.product.nova_group||0)>=4,nova:+j.product.nova_group||undefined,warn,liquid,bc:code};
  // Art und Allergene laut Open Food Facts: helfen bei Namen in fremden Sprachen
  it.kat=offArt(j.product.categories_tags)||"?";   // „?“: Erkennt die App auch den Namen nicht, gibt es keinen Score (nicht raten)
  { const al=[...new Set((j.product.allergens_tags||[]).map(t=>OFF_AL[t]).filter(Boolean))].sort().join(""); if(al) it.allg=al; }
  if(fib>=3&&c>=fib&&Math.abs(kcal-calc)<Math.abs(kcal-calc2)) it.fibIn=1;   // USA, Kanada, Japan: Ballaststoffe stecken in den Kohlenhydraten
  it.emoji=(typeof supEmoji==="function"&&(supEmoji(it)||catEmoji(it)))||"📦";
  return it;
}
// Prüfziffer (EAN-8, UPC-A, EAN-13): erkennt Tippfehler beim Eingeben von Hand
function bcOk(c){ if(![8,12,13].includes(c.length)) return true; let s=0; for(let i=c.length-2,w=3;i>=0;i--,w=4-w) s+=+c[i]*w; return (10-s%10)%10===+c[c.length-1]; }
let bcRun=0;
async function bcLookup(code,cam1){   // cam1: von der Kamera gelesen, Prüfziffer dort schon geprüft (kurze UPC-E-Codes rechnen anders)
  code=String(code||"").replace(/\D/g,""); stopCam();
  if(code.length<8){ toast("Code zu kurz"); return; }
  const run=++bcRun, here=()=>run===bcRun&&ui.modal&&ui.modal.type==="scan"&&ui.scanView==="barcode";
  let f=foods().find(x=>x.bc===code);
  if(!f){ const d=dbGet(code); if(d){ ensureDb(d.id); f=foods().find(x=>x.id===d.id); } }
  let netErr=false;
  if(!f&&!cam1&&!bcOk(code)&&ui.bcWarn!==code){ ui.bcWarn=code; const i=document.getElementById("bc-input"); toast("Bitte Code prüfen, eine Ziffer stimmt nicht"); const n=document.getElementById("bc-input"); if(i&&n) n.value=code; return; }
  if(!f&&webOk()){ if(navigator.onLine===false) netErr=true; else { toast("Suche Produkt…"); { const n=document.getElementById("bc-input"); if(n) n.value=code; }
    // Höchstens 10 Sekunden warten (schlechter Empfang im Supermarkt). Fenster inzwischen zu oder neu gescannt: Ergebnis verwerfen
    const ab=new AbortController(), tm=setTimeout(()=>ab.abort(),10000);
    try{ const it=await offLookup(code,ab.signal); if(!here()) return; if(it){ f=foods().find(x=>x.id===it.id); if(!f){ state.customs.push(it); save(); f=it; } } }catch(e){ netErr=true; } finally{ clearTimeout(tm); }
    if(!here()) return; } }
  if(f){ openModal("product",f.id); ui.amtFor=null; render(); return; }
  ui.newBc=code; ui.newBack="barcode"; const part=netErr?null:offPart; offPart=null; ui.fDraft=part; ui.scanView="newfood"; toast(part?"Angaben unvollständig, bitte ergänzen":netErr?"Offline – Produkt nicht gefunden. Leg es kurz an.":"Nicht gefunden, leg es kurz an"); render();
}
// In der Store-App gibt es keinen eigenen Mikrofon-Knopf: Dafür bräuchte sie weitere Berechtigungen (ohne sie beendet das iPhone die App). Diktieren geht dort über die Tastatur.
function speechApi(){ return istStoreApp()?null:window.SpeechRecognition||window.webkitSpeechRecognition||null; }
// Spracheingabe: Text wird angehängt und sofort erkannt. Zweites Tippen beendet das Zuhören.
function aiMic(){
  const SR=speechApi(); if(!SR) return;
  if(ui.listening&&ui.rec){ try{ ui.rec.stop(); }catch(e){} return; }
  const ta=document.getElementById("ai-text"); if(ta) ui.aiText=ta.value;
  const r=new SR(); r.lang=LOC; r.interimResults=false; ui.rec=r; ui.listening=true; render();
  r.onresult=e=>{ const t=[...e.results].map(x=>x[0].transcript).join(" ").trim(); if(!t) return; const old=(ui.aiText||"").trim(); ui.aiText=old?old+", "+t:t; aiParse(); };
  r.onend=r.onerror=()=>{ ui.listening=false; ui.rec=null; render(); };
  try{ r.start(); }catch(e){ ui.listening=false; ui.rec=null; render(); }
}
// Text auswerten: läuft komplett auf dem Gerät (texterkennung.js), ohne KI-Server.
// Eigene Änderungen (Gramm, anderes Lebensmittel, gelöscht) bleiben erhalten, solange der Textteil gleich bleibt.
function aiParse(){
  const t=(ui.aiText||"").trim(); ui.aiOv=ui.aiOv||{};
  if(!t){ ui.aiRes=null; ui.aiMiss=[]; ui.aiIgn=[]; ui.aiOpen=null; return; }
  const r=smartParse(t);
  ui.aiRes=r.items;
  r.items.forEach(it=>{ const o=ui.aiOv[it.key]; if(!o) return;
    if(o.food&&o.food.id!==it.ref) teSwap(it,o.food);
    if(o.grams!=null){ it.grams=o.grams; it.u=null; it.q=null; it.txt=""; if(it.water) it.glasses=Math.max(1,Math.round(o.grams/250)); } });
  ui.aiRes=r.items.filter(it=>!(ui.aiOv[it.key]||{}).del);
  if(!ui.aiRes.length) ui.aiRes=null;
  ui.aiMiss=r.miss; ui.aiIgn=r.ign; if(ui.aiOpen!=null&&!(ui.aiRes||[])[ui.aiOpen]) ui.aiOpen=null;
}
function aiTyped(v){
  ui.aiText=v; clearTimeout(ui.aiT);
  ui.aiT=setTimeout(()=>{ aiParse(); const box=document.getElementById("ai-res"); if(box) box.innerHTML=aiResults(); },220);
}
// Beispieltexte passend zu Ernährung und Unverträglichkeiten. x = was drin ist (Schlüssel aus dietCtx, die das ausschließen)
const AI_EXS=[
  {t:"3 Eier in Butter, 200 g Ribeye und ein Glas Milch",s:["Primal"],x:["noEgg","noMilk","noRed","spots"]},
  {t:"3 Eier in Butter und 200 g Ribeye",s:["Primal"],x:["noEgg","noMilk","noRed","ohneSpots"]},
  {t:"2 Eier und eine Avocado",s:["Primal","Whole Foods"],x:["noEgg"]},
  {t:"2 Eier und ein Toast mit Butter",s:["std","Vegetarisch"],x:["noEgg","noMilk","noGluten"]},
  {t:"Teller Spaghetti Bolognese",s:["std"],x:["noRed","noGluten","noEgg"]},
  {t:"200 g Tofu mit Reis und Brokkoli",s:["Vegan"],x:["noSoy"]},
  {t:"Linseneintopf und ein Apfel",s:["Vegan","Vegetarisch"],x:[]},
  {t:"Skyr mit Heidelbeeren und Honig",s:["Primal","Whole Foods","std","Vegetarisch"],x:["noMilk","noSugar"]},
  {t:"250 g Rinderhack mit Käse und ein Apfel",s:["Animal-based"],x:["noRed","noMilk"]},
  {t:"200 g Ribeye und 2 Bananen",s:["Animal-based"],x:["noRed"]},
  {t:"3 Eier in Butter",s:["Low Carb","Animal-based"],x:["noEgg","noMilk"]},
  {t:"200 g Lachs mit Brokkoli",s:["Low Carb"],x:["noFish"]},
  {t:"200 g Rindersteak mit Spinat",s:["Low Carb"],x:["noRed"]},
  {t:"Hähnchenschenkel mit Avocado",s:["Low Carb"],x:["veg"]},
  {t:"200 g Lachs mit Kartoffeln",s:["Primal","Whole Foods","std"],x:["noFish"]},
  {t:"250 g Hähnchenbrust mit Reis",s:["std","Whole Foods"],x:["veg"]},
  {t:"200 g Rindersteak mit Spinat",s:["Primal","Whole Foods"],x:["noRed"]},
  {t:"Hähnchenschenkel mit Süßkartoffel",s:["Primal"],x:["veg"]},
  {t:"2 Bananen und ein Apfel",s:["Primal","Whole Foods","std","Vegetarisch","Vegan"],x:[]},
  {t:"Reis mit Brokkoli",s:["Vegan","Vegetarisch","std"],x:[]}];
function aiEx(){ const d=Object.assign({},dietCtx(),{spots:spots(),ohneSpots:!spots()}), a=primalArt(), st=a&&a!=="Klassisch"?a:(((state.coach||{}).answers||{}).gesundheit||{}).stil, k=["Primal","Animal-based","Low Carb","Whole Foods","Vegetarisch","Vegan"].includes(st)?st:"std"; return AI_EXS.filter(e=>e.s.includes(k)&&!e.x.some(f=>d[f])).slice(0,3).map(e=>e.t); }
const aiExChips=()=>`<div class="opts">${aiEx().map(x=>{ const v=tr(x); return `<button class="chip" data-act="ai-ex" data-v="${esc(v)}">${esc(x)}</button>`; }).join("")}</div>`;
// Beispielname in den Formularen: bei Primal und Whole Foods nichts Verarbeitetes vorschlagen
function foodExName(){ const d=dietCtx(); return d.primal?(d.noRed?"Honig vom Imker":"Rinderhack vom Metzger"):d.noGluten?"Kartoffelsuppe":"Overnight Oats"; }
const aiK=i=>Math.round(i.kcal*i.grams/100), aiP=i=>Math.round(i.protein*i.grams/100);
function aiRow(i,k){
  const open=ui.aiOpen===k, alts=!i.water&&(i.altFoods||[]).length>0;
  // Nur neu erkannte Zeilen kurz einblenden (nicht bei jedem Tastendruck alle)
  ui.aiSeen=ui.aiSeen||new Set(); const fresh=!ui.aiSeen.has(i.key+i.ref); ui.aiSeen.add(i.key+i.ref);
  const gu=i.water||(unitsFor(i.food).find(x=>x.k==="g")||{}).ml?"ml":"g";
  const sub=i.water?`<span class="notr">${i.glasses} ${esc(uName("glas",i.glasses))}</span> · <span>zählt zum Wasser</span>`
    :`${i.txt?`<span class="notr">${esc(i.txt)}</span> · `:""}<span id="ai-k${k}">${showKcal()?aiK(i):aiP(i)}</span> ${showKcal()?"kcal":"g Protein"}`;
  const main=`<span class="ai-emo">${i.water?"💧":esc(i.emoji)}</span><span class="ai-txt"><b>${esc(i.name)}</b><span class="sub">${sub}</span>${!i.water&&i.food?(m=>m?`<span class="sub ai-warn">⚠︎ <span>${esc(m)}</span></span>`:"")(missFit(i.food,i.grams)):""}</span>${alts?`<span class="ai-chev" aria-hidden="true">${CHEV_DOWN}</span>`:""}`;
  return `<div class="ai-row ${open?"open":""} ${fresh?"new":""}">
    ${alts?`<button class="ai-main" data-act="ai-alt" data-i="${k}" aria-expanded="${open}" aria-label="${esc(i.name)}: andere Auswahl">${main}</button>`:`<div class="ai-main">${main}</div>`}
    <label class="ai-g"><input class="aig" type="text" inputmode="decimal" value="${i.grams}" data-act="ai-g" data-i="${k}" aria-label="Menge in ${gu}" autocomplete="off"><span class="notr">${gu}</span></label>
    <button class="x" data-act="ai-del" data-i="${k}" aria-label="${esc(i.name)} entfernen">✕</button>
  </div>
  ${open?`<div class="ai-alts"><span class="sub">Stattdessen</span><div class="opts">${i.altFoods.map(f=>`<button class="chip" data-act="ai-swap" data-i="${k}" data-id="${esc(f.id)}">${esc(f.emoji||"🍽️")} <span class="notr">${esc(f.name)}</span></button>`).join("")}</div></div>`:""}`;
}
function aiResults(){
  const r=ui.aiRes, txt=(ui.aiText||"").trim(), miss=ui.aiMiss||[], ign=ui.aiIgn||[];
  if(!txt) return `<div class="ai-ex"><span class="sub">Zum Beispiel</span>${aiExChips()}</div>`;
  const missH=miss.length?`<div class="ai-miss"><span class="sub">Nicht erkannt – einzeln suchen:</span><div class="opts">${miss.map(m=>{ const o=teOrig(txt,m); return `<button class="chip" data-act="ai-find" data-v="${esc(o)}">🔍 <span class="notr">${esc(o)}</span></button>`; }).join("")}</div></div>`:"";
  const ignH=ign.length?`<p class="sub ai-ign">Ohne Kalorien weggelassen: <span class="notr">${esc([...new Set(ign.map(w=>cap(teOrig(txt,w))))].join(", "))}</span></p>`:"";
  if(!r) return `<p class="sub ai-empty">Noch nichts erkannt.</p>${missH}${ignH}${miss.length?"":`<div class="ai-ex"><span class="sub">Zum Beispiel</span>${aiExChips()}</div>`}`;
  const food=r.filter(i=>!i.water), kc=food.reduce((t,i)=>t+aiK(i),0), pr=Math.round(food.reduce((t,i)=>t+i.protein*i.grams/100,0));
  // Mahlzeiten aus dem Text („Frühstück: …, Mittag: …“) als Überschriften, sonst eine Liste
  const groups=r.some(i=>i.slot&&i.slot!==ui.addSlot);
  let list="", cur;
  r.forEach((i,k)=>{ const sl=i.slot||ui.addSlot; if(groups&&sl!==cur){ cur=sl; const S=SLOTS.find(x=>x.id===sl); list+=`<div class="ai-slot">${slotMark(sl)||""} ${S?S.name:""}</div>`; } list+=aiRow(i,k); });
  return `<div class="ai-list ${groups?"grouped":""}">${list}</div>${missH}${ignH}
    <div class="ai-sum">${showKcal()?`<span><b id="ai-tot">${kc}</b> kcal</span>`:""}<span><b id="ai-pro">${pr}</b> g Protein</span></div>
    <div class="yfoot"><button class="yfertig" data-act="ai-add">${r.length===1?"Hinzufügen":`Alle ${r.length} hinzufügen`}</button></div>`;
}
function aiView(){
  const SR=speechApi();
  return `${yHead("Sprache/Text","list")}
    <p class="sub">Schreib oder sprich, was du gegessen hast. Mengen, Portionen und Tippfehler erkennt die App selbst.</p>
    <div class="aibox ${SR?"mic":""}"><textarea id="ai-text" class="aitext" data-act="ai-type" aria-label="Essen beschreiben" rows="3" placeholder="${esc(T("z. B.")+" "+T(aiEx()[0]||"2 Bananen und ein Apfel"))}" autocomplete="off" autocapitalize="sentences" enterkeyhint="done">${esc(ui.aiText||"")}</textarea>
      ${SR?`<button class="ai-mic ${ui.listening?"on":""}" data-act="ai-mic" aria-label="${ui.listening?"Zuhören beenden":"Sprechen"}" aria-pressed="${!!ui.listening}">🎤</button>`:""}</div>
    ${ui.listening?`<p class="sub ai-listen">Hört zu…</p>`:""}
    <div id="ai-res">${aiResults()}</div>`;
}
function yHead(title,back){ return `<div class="yhead">${back?`<button class="yback" aria-label="Zurück" data-act="scan-view" data-v="${back}">‹</button>`:`<span></span>`}<b>${title}</b><button class="sheet-x" data-act="close" aria-label="Schließen">✕</button></div>`; }
function barcodeView(){
  return `${yHead("Barcode","list")}
    <div class="bcbox"><video id="bc-video" playsinline muted></video><div class="bcframe"></div>${ui.camMsg?`<p class="bcmsg">${ui.camMsg}</p>`:""}</div>
    <button class="pill dark w-full" data-act="cam-start">Kamera starten</button>
    <div class="field"><label for="bc-input">Oder Code eingeben</label><input id="bc-input" aria-label="Barcode-Nummer" inputmode="numeric" placeholder="EAN, 8 oder 13 Ziffern"></div>
    <button class="pill primary w-full mt-3" data-act="bc-lookup">Suchen</button>
    <p class="sub mt-3">Produktdaten kommen von Open Food Facts. Fehlt ein Produkt, legst du es selbst an.</p>`;
}
function moreView(){
  return `${yHead("Was möchtest du erstellen?","list")}
    ${[["quick","⚡","Schnell hinzufügen","Tracke Kalorien und Nährwerte ohne ein neues Lebensmittel zu erstellen"],["bc","🥕","Neues Lebensmittel mit Barcode",dietCtx().primal?"Einzelnes Lebensmittel mit den Werten von der Packung":"Einzelnes Lebensmittel (z. B. Cornflakes, Kellogg's)"],["nobc","🥕","Neues Lebensmittel ohne Barcode",dietCtx().primal?"Einzelnes Lebensmittel, z. B. vom Metzger oder Markt":"Einzelnes Lebensmittel (z. B. Brötchen)"]].map(([k,e,t,d])=>`<button class="ycard" data-act="more-go" data-v="${k}"><span>${e}</span><div><b>${t}</b><div class="sub">${d}</div></div></button>`).join("")}`;
}
function quickFields(v){ v=v||{};
  return `<div class="field"><label for="q-name">Name (optional)</label><input id="q-name" placeholder="Restaurant-Mittag" maxlength="70" value="${fdv("q-name",v["q-name"])}"></div>
    ${[["q-kcal","Kalorien (kcal)"],["q-p","Protein (g)"],["q-c","Kohlenhydrate (g)"],["q-f","Fett (g)"]].map(([i,l])=>`<div class="field"><label for="${i}">${l}</label><input id="${i}" inputmode="decimal" autocomplete="off" value="${fdv(i,v[i])}"></div>`).join("")}`; }
// Eintrag aus „Schnell hinzufügen“ nachträglich ändern: Er gilt für die ganze Mahlzeit, also ohne Menge und ohne Score
function quickEditSheet(id){
  const m=day().meals.find(x=>x.uid===id), p=m&&foods().find(x=>x.id===m.id); if(!p) return `<p>Nicht gefunden.</p>`;
  const f=m.portion/100, n=x=>numIn(Math.round((+x||0)*f*10)/10);
  return `<h2>Eintrag bearbeiten</h2>${slotSeg()}
    ${quickFields({"q-name":p.name==="Schnell hinzugefügt"?"":p.name,"q-kcal":numIn(Math.round((+p.kcal||0)*f)),"q-p":n(p.protein),"q-c":n(p.carbs),"q-f":n(p.fat)})}
    <div class="gap"></div><button class="pill primary" data-act="quick-save">Speichern</button>
    <div class="gap"></div><button class="pill w-full t-bad" data-act="del-meal2">Eintrag löschen</button>`;
}
// Eingaben lesen und prüfen. null = etwas fehlt oder passt nicht (der Hinweis steht dann schon da)
function quickRead(){
  formDraft();
  const g=id=>Math.min(10000,Math.max(0,+(document.getElementById(id).value||"").replace(DE_THOUS,x=>x.replace(/[.,]/g,"")).replace(",",".")||0)), kcal=g("q-kcal"), p=g("q-p"), c=g("q-c"), f=g("q-f");
  if(!kcal){ toast("Kalorien fehlen"); return null; }
  const calc=4*p+4*c+9*f, sig=[kcal,p,c,f].join("|");
  if(calc>0&&Math.abs(kcal-calc)>Math.max(40,0.25*Math.max(kcal,calc))&&ui.quickWarn!==sig){ ui.quickWarn=sig; toast(T("Bitte nochmal prüfen")+": "+T("Kalorien passen nicht zu Eiweiß, Kohlenhydraten und Fett")); return null; }
  ui.quickWarn=null;
  return {name:(document.getElementById("q-name").value||"").trim().replace(/[<>]/g,"").slice(0,70)||"Schnell hinzugefügt",kcal,protein:p,carbs:c,fat:f};
}
const quickNew=v=>Object.assign({id:"q-"+uid(),type:"custom",hidden:true,name:v.name,brand:"Schnell",emoji:"⚡",v:2,kcal:v.kcal,protein:v.protein,carbs:v.carbs,fat:v.fat,processed:false});
function quickView(){
  return `${yHead("Schnell hinzufügen","more")}
    ${quickFields()}
    <div class="yfoot"><button class="yfertig" data-act="save-quick">Hinzufügen</button></div>`;
}
function newFoodView(){
  const bc=ui.newBc!=null;
  return `${yHead("Neues Lebensmittel",ui.newBack||"more")}
    ${bc?`<div class="field"><label for="c-bc">Barcode</label><input id="c-bc" inputmode="numeric" value="${fdv("c-bc",ui.newBc)}"></div>`:""}
    <div class="field"><label for="c-name">Name</label><input id="c-name" placeholder="${foodExName()}" maxlength="70" value="${fdv("c-name")}"></div>
    ${customFields()}
    <div class="yfoot"><button class="yfertig" data-act="save-custom">Speichern und eintragen</button></div>`;
}
// Treffer zur Suche: eigene Lebensmittel, dann Bundeslebensmittelschlüssel, dann Markenprodukte; was nur mitten im Wort passt, danach
function scanFind(q,pool,hs,own,bare){
  if(!bare){ const x=qAmt(q); if(x) return scanFind(x,pool,hs,own,true); }
  const ts=qTokens(q); if(!ts.length) return [];
  // Andere Sprache oder Mundart: auch das deutsche Wort suchen („eggs“ → Ei, „Erdäpfel“ → Kartoffel). In der deutschen App nur, wenn das Wort selbst nichts findet („beef“).
  let qd=qGerman(q); const reg=!!qd&&LANG==="de"&&qRegio(teN(q))!==teN(q); if(qd&&!reg&&LANG==="de"&&own(ts).length) qd="";
  const td=qd?qTokens(qd):null, rk=p=>qd?Math.min(foodRank(p,q),foodRank(p,qd)):foodRank(p,q), all=p=>p.name+" "+(p.brand||"")+" "+(p.al||[]).join(" ")+" "+trName(p);
  const strong=p=>qStrong(all(p),ts)||(td&&qStrong(all(p),td))||(ts.length===1&&foodRank(p,q)<=1.8);
  const mine=rankSort([...new Set((reg?[]:own(ts)).concat(td?own(td):[]))],q,qd), found=mine.filter(strong).slice(0,12), late=mine.filter(p=>!strong(p)).slice(0,6);
  let fzLate=[], more=false; const lim=ui.scanMax||30;
  if(ts.length<=3&&!found.some(p=>rk(p)<=4)){   // Tippfehler: wenigste Fehler zuerst
    const raw=NORM(q).split(/\s+/).filter(Boolean), ex=raw.length===ts.length?raw:ts;   // passt der Wortstamm, entscheidet das ganze Wort („schrimps“: Shrimps vor Schrippe)
    const fz=pool.map((p,i)=>[p,found.includes(p)?99:ts.reduce((a,w,k)=>a+(hs[i].includes(w)?0:qFuzz(w,hs[i])<9?Math.min(3,qFuzz(ex[k],hs[i])):9),0)]).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]), min=fz.length?fz[0][1]:0, L=fz.filter(x=>x[1]<=Math.max(1,min)).map(x=>x[0]).filter(p=>!late.includes(p)).slice(0,8);
    const real=L.length?isRealWord(q):0; if(real===2||(real&&min>1)) fzLate=L; else { if(min>1) found.push(...splitFind(q,pool)); found.push(...L.filter(p=>!found.includes(p))); } }   // „Butterbrot“: Butter und Brot vor „Buttercroissant“
  if(q.length>=2&&BLSDB.ok){ // BLS-Grundnahrungsmittel nach den eigenen Lebensmitteln, vor den Markenprodukten
    const key=p=>NORM(p.name).replace(/[^a-z0-9]+/g," ").trim(), have=new Set(found.map(p=>p.id)), nm=new Set(found.map(key)), lm=Math.round(8*lim/30);
    let b=reg?[]:blsSearch(q,lm), bt=ts; if(!b.length&&qd){ b=blsSearch(qd,lm); bt=td; }
    b=b.filter(p=>!have.has(p.id)&&!nm.has(key(p))); more=b.length>=lm;
    b.forEach(p=>(qStrong(p.name,bt.map(t=>t.length>=7?t:t.length>=5?t.replace(/n$/,""):t))||bt.length===1?found:late).push(p));
    let cut=blsCut(q); if(!cut.length&&qd) cut=blsCut(qd); if(cut.length&&!found.some(p=>rk(p)<=1)){ const ci=new Set(cut.map(p=>p.id)); found.splice(0,found.length,...cut,...found.filter(p=>!ci.has(p.id))); } }
  // „2 Eier“, „200 g Skyr“: die Menge gehört nicht zum Namen
  if(!bare&&!found.length){ const x=qBare(q); if(x){ const L=scanFind(x,pool,hs,own,true); if(L.length) return L; } }
  if(q.length>=2&&FOODDB.ok){ const ids=new Set(found.map(p=>p.id)), top=dbTop(q,lim*3), G=dbGroup(top,found.filter(p=>p.src==="off")); found.push(...G.slice(0,lim).map(i=>dbItem(FOODDB.rows[i])).filter(p=>!ids.has(p.id))); if(G.length>lim||top.length>=lim*3) more=true;
    // Ribeye und Entrecôte sind dasselbe Stück: auch Produkte zeigen, die nur den anderen Namen tragen (nur Fleisch, kein Wein und keine Soße)
    if(/^(rib ?eye|(rinder ?)?entrecote)( steaks?)?$/.test(NORM(q).replace(/-/g," ").trim())){ const have=new Set(found.map(p=>p.id)); ["rib eye","ribeye","entrecote"].forEach(t=>dbGroup(dbTop(t,20),[]).map(i=>dbItem(FOODDB.rows[i])).filter(p=>p.protein>=15&&p.carbs<=2&&p.liquid!==true&&!have.has(p.id)).forEach(p=>{ have.add(p.id); found.push(p); })); } }
  if(!found.length&&!fzLate.length&&q.length>=3) found.push(...(splitFind(q,pool).concat(late.length?[]:qRelax(q,qd,own))));
  const out=found.concat([...late,...fzLate].filter(p=>!found.includes(p))); out.more=more; return out;
}
function scanResults(){
  const q=ui.query.trim().toLowerCase(), mode="text";
  const pool=mode==="care"?CARE:mode==="sup"?SUPS:foods().filter(p=>!p.hidden);
  // Ohne Suchtext: oben die schlauen Vorschläge (vorschlaege.js), darunter die Grundlebensmittel ohne Doppelte
  // Filter „Alle“: oft Gegessenes oben · Filter „Favoriten“: Favoriten oben (vorschlaege.js). Beim Suchen nichts davon.
  const top=q?"":scanTop(), seen=q||!top?null:scanTopIds();
  const hs=q?pool.map(hay):[], own=t=>pool.filter((p,i)=>t.every(w=>hs[i].includes(w)));
  const found=q?scanFind(q,pool,hs,own):startFoods(ui.addSlot,20).filter(p=>!seen||!seen.has(p.id)).slice(0,12);
  const near=q&&found.length&&found[0].src==="bls"&&typeof blsNear==="function"&&blsNear(qAmt(q)||q)?`<p class="sub li">Nicht in der Datenbank. Am ähnlichsten:</p>`:"";
  const more=found.more?`<button class="pill ghost w-full mt-3" data-act="scan-more">Mehr anzeigen</button>`:"";
  // Zeile zeigt genau die Portion, die „+“ einträgt (1 Ei, 1 Glas …), nicht pauschal 100 g
  const row=p=>{ const sc=scored(p).score, a=sugDefault(p), l=line(p,a.portion); return `<div class="yrow"><button class="grow ynm" data-act="open" data-type="product" data-id="${p.id}"><b>${favOn(p.id)?`<i class="yfav-dot" aria-hidden="true">★</i>`:""}${esc(p.name)}</b><div class="sub">${p.brand&&!["Standard","Natur","Frisch","Küche","Bäcker"].includes(p.brand)?`<span>${esc(p.brand)}</span> · `:""}<span class="notr">${esc(amtTxt(p,a))}</span></div></button>${p.kcal?kcOrP(l.kcal,l.protein):""}${scoreChip(sc)}${mode==="text"?`<button class="yplus" data-act="quick-add" data-id="${p.id}" aria-label="${esc(p.name)} hinzufügen">+</button>`:""}</div>`; };
  const hint=(mode==="text"&&q.length>=2&&!FOODDB.ok)?`<p class="sub">Produktdatenbank nicht geladen (foods.json fehlt oder lädt noch). Es werden nur Basis-Einträge durchsucht.</p>`:"";
  return top+(q.length>=2?dishBlock(q):"")+hint+near+(found.map(row).join("")||`<p class="sub li">Nichts gefunden.</p><button class="pill ghost w-full" data-act="more-go" data-v="nobc">Eigenes Lebensmittel anlegen</button>`)+more;
}
function scanSheet(){
  const v=ui.scanView||"list", slot=SLOTS.find(s=>s.id===ui.addSlot), title=slot?slot.name:"Suche";
  if(v==="barcode") return barcodeView();
  if(v==="ai") return aiView();
  if(v==="more") return moreView();
  if(v==="quick") return quickView();
  if(v==="newfood") return newFoodView();
  const q=ui.query.trim().toLowerCase(), mode="text";
  return `${yHead(title+dayTag())}
    <div class="ytiles"><button class="ytile" data-act="scan-view" data-v="barcode"><i>${BC_ICON}</i>Barcode</button><button class="ytile" data-act="scan-view" data-v="ai"><i>💬</i>Sprache/Text</button><button class="ytile" data-act="scan-view" data-v="more"><i>⋯</i>Mehr</button></div>
    <div class="field ysearch"><input value="${esc(ui.query)}" data-act="query" placeholder="${slot?slot.id==="snack"?"Was hattest du als Snack?":"Was hattest du zum "+slot.name+"?":"Suchen"}"></div>
    <div id="scan-tabs">${q?"":scanTabs()}</div>
    <div id="scan-results">${scanResults()}</div>
    <p class="sub mt-3">Daten: Bundeslebensmittelschlüssel 4.0 (Max Rubner-Institut, CC BY 4.0) und Open Food Facts (ODbL)</p>
    <div class="yfoot"><button class="yfertig" data-act="close">Fertig</button></div>`;
}
