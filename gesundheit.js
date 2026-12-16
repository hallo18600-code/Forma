// Life Maxxing – Apple Health (iPhone) und Health Connect (Android)
// Geht nur in der App aus dem App Store / Google Play (Capacitor). Im Browser gibt es keinen Zugriff,
// dort bleibt alles wie bisher (die Zeile im Profil wird gar nicht angezeigt).
// Benötigt in der Store-App das Plugin @capgo/capacitor-health (Name „Health“), siehe Kommentar unten.
// Gelesen wird nur: Schritte, Schlaf, Gewicht – geschrieben wird nichts. Alles bleibt auf dem Gerät.
// Selbst eingetragene Werte haben Vorrang: Hat man Schritte oder Schlaf eines Tages von Hand eingetragen,
// überschreibt der Abgleich sie nicht. Gewicht kommt nur dazu, wenn an dem Tag noch keins eingetragen ist.
//
// Einrichtung in der Store-App (einmalig, im Capacitor-Projekt):
//   npm install @capgo/capacitor-health && npx cap sync
//   iOS: in Xcode „HealthKit“ aktivieren; Info.plist: NSHealthShareUsageDescription
//        („Life Maxxing liest Schritte, Schlaf und Gewicht, um sie in deinem Verlauf zu zeigen.“)
//        und NSHealthUpdateUsageDescription (Pflichtfeld, auch wenn nichts geschrieben wird)
//   Android: minSdk 26; Datenschutz-Link als String „health_connect_privacy_policy_url“
//        (…/datenschutz.html) in strings.xml

const HEALTH_DAYS=14, HEALTH_GAP=15*60*1000;   // 14 Tage zurück abgleichen, höchstens alle 15 Minuten
const HEALTH_READ=["steps","sleep","weight"];
let healthBusy=false;

function healthPlugin(){
  try{
    const C=window.Capacitor; if(!C||!C.isNativePlatform||!C.isNativePlatform()) return null;
    if(!C.isPluginAvailable||!C.isPluginAvailable("Health")) return null;
    return (C.Plugins&&C.Plugins.Health)||(C.registerPlugin?C.registerPlugin("Health"):null);
  }catch(e){ return null; }
}
function healthName(){ try{ return window.Capacitor.getPlatform()==="android"?"Health Connect":"Apple Health"; }catch(e){ return "Apple Health"; } }
function healthOn(){ return !!state.profile.hsync&&!!healthPlugin(); }

// Zeile im Profil (nur in der Store-App)
function healthRow(){
  if(!healthPlugin()) return "";
  const p=state.profile, on=!!p.hsync, last=p.hsyncAt?fmtD(new Date(p.hsyncAt),{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"";
  const sub=on?(p.hsyncErr?"Kein Zugriff – bitte in den Einstellungen erlauben":last?"Schritte, Schlaf, Gewicht · zuletzt "+last:"Schritte, Schlaf, Gewicht"):"Schritte, Schlaf und Gewicht übernehmen";
  return `<button class="g-row" data-act="health-toggle" role="switch" aria-checked="${on}"><span class="bubble">❤️</span><div class="grow"><b class="notr">${healthName()}</b><div class="sub">${sub}</div></div>${tog(on)}</button>`;
}

async function healthToggle(){
  const p=state.profile, H=healthPlugin(); if(!H) return;
  if(p.hsync){ p.hsync=false; delete p.hsyncErr; save(); toast("Verbindung getrennt"); return; }
  try{
    const a=await H.isAvailable();
    if(!a||!a.available){ toast(healthName()+" ist auf diesem Gerät nicht verfügbar"); return; }
    const r=await H.requestAuthorization({read:HEALTH_READ, write:[]});
    // iOS verrät aus Datenschutzgründen nicht, ob Lesen erlaubt wurde – daher einfach abgleichen
    p.hsync=true; delete p.hsyncErr; p.hsyncAt=0; save();
    const n=await healthSync(true);
    if(r&&Array.isArray(r.readAuthorized)&&!r.readAuthorized.length&&Array.isArray(r.readDenied)&&r.readDenied.length&&!n){ p.hsyncErr=true; save(); }
    toast(n?"Verbunden · "+n+" Werte übernommen":"Verbunden");
  }catch(e){ p.hsync=false; save(); toast("Verbindung nicht möglich"); }
}

// Tagesschlüssel (JJJJ-MM-TT) in lokaler Zeit
function healthDay(t){ const d=new Date(t); return Number.isFinite(d.getTime())?iso(d):null; }

// Schlaf: alle Schlafphasen (ohne „im Bett“ und „wach“) zusammenfügen; Überschneidungen
// (z. B. Uhr und Handy messen gleichzeitig) zählen nur einmal. Zugeordnet wird dem Tag des Aufwachens.
function healthSleep(samples){
  const iv=[];
  (samples||[]).forEach(s=>{
    const parts=Array.isArray(s.stages)&&s.stages.length?s.stages.map(x=>({a:x.startDate,b:x.endDate,st:x.stage})):[{a:s.startDate,b:s.endDate,st:s.sleepState||"asleep"}];
    parts.forEach(x=>{ if(x.st==="inBed"||x.st==="awake") return; const a=Date.parse(x.a), b=Date.parse(x.b); if(Number.isFinite(a)&&Number.isFinite(b)&&b>a&&b-a<20*3600e3) iv.push([a,b]); });
  });
  iv.sort((x,y)=>x[0]-y[0]);
  const merged=[]; iv.forEach(x=>{ const l=merged[merged.length-1]; if(l&&x[0]<=l[1]) l[1]=Math.max(l[1],x[1]); else merged.push(x.slice()); });
  // Nächte: Lücken unter 4 Stunden gehören zur selben Nacht (kurzes Aufwachen)
  const nights=[]; merged.forEach(x=>{ const n=nights[nights.length-1]; if(n&&x[0]-n.end<4*3600e3){ n.ms+=x[1]-x[0]; n.end=x[1]; } else nights.push({ms:x[1]-x[0],end:x[1]}); });
  const out={}; nights.forEach(n=>{ const k=healthDay(n.end); if(k) out[k]=(out[k]||0)+n.ms; });
  Object.keys(out).forEach(k=>{ out[k]=Math.round(out[k]/3600e3*10)/10; });
  return out;
}

// Abgleich; gibt die Zahl der geänderten Werte zurück
async function healthSync(force){
  const H=healthPlugin(), p=state.profile;
  if(!H||!p.hsync||healthBusy) return 0;
  if(!force&&p.hsyncAt&&Date.now()-p.hsyncAt<HEALTH_GAP) return 0;
  healthBusy=true; let n=0;
  try{
    const now=new Date(), from=new Date(now.getFullYear(),now.getMonth(),now.getDate()-HEALTH_DAYS+1), today=todayIso();
    const range={startDate:from.toISOString(), endDate:now.toISOString()};
    // Schritte (Tagessummen, Doppelzählungen filtert das System selbst heraus)
    try{
      const r=await H.queryAggregated(Object.assign({dataType:"steps",bucket:"day",aggregation:"sum"},range));
      ((r&&r.samples)||[]).forEach(s=>{ const k=healthDay(s.startDate), v=Math.round(+s.value||0); if(!k||k>today||!(v>0)) return;
        const d=day(k); if(d.stepsSrc==="m"||d.steps>0&&d.stepsSrc!=="h") return; if(d.steps!==Math.min(200000,v)){ d.steps=Math.min(200000,v); n++; } d.stepsSrc="h"; });
    }catch(e){}
    // Schlaf (ab 18 Uhr am Vortag des ersten Tages, damit die erste Nacht vollständig ist)
    try{
      const r=await H.readSamples({dataType:"sleep",startDate:new Date(from.getTime()-6*3600e3).toISOString(),endDate:range.endDate,limit:2000,ascending:true});
      const by=healthSleep(r&&r.samples);
      Object.keys(by).forEach(k=>{ const h=by[k]; if(k<iso(from)||k>today||!(h>=0.5&&h<=14)) return;
        const d=day(k); if(d.sleepSrc==="m"||d.sleep!=null&&d.sleepSrc!=="h") return; if(d.sleep!==h){ d.sleep=h; n++; } d.sleepSrc="h"; });
    }catch(e){}
    // Gewicht: letzter Wert je Tag; nur Tage ohne eigenen Eintrag
    try{
      const r=await H.readSamples(Object.assign({dataType:"weight",limit:500,ascending:true},range)), last={};
      ((r&&r.samples)||[]).forEach(s=>{ const k=healthDay(s.endDate||s.startDate), kg=+s.value; if(k&&k<=today&&kg>=35&&kg<=220) last[k]=Math.round(kg*10)/10; });
      const have=new Set(state.weights.map(w=>w.date)), add=Object.keys(last).filter(k=>!have.has(k)&&!(state.hDel||{})[k]).map(k=>({date:k,kg:last[k],src:"h"}));
      if(add.length){ state.weights=state.weights.concat(add).sort((a,b)=>a.date<b.date?-1:1); p.weight=lastWeight(); if(typeof autoGoals==="function") autoGoals(); n+=add.length; }
    }catch(e){}
    p.hsyncAt=Date.now(); if(n) delete p.hsyncErr;
    save(); if(n&&!ui.modal) render();
  }catch(e){}
  healthBusy=false;
  return n;
}
// Beim Start und beim Zurückkehren in die App abgleichen
function healthAuto(){ try{ if(healthOn()) healthSync(false); }catch(e){} }
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") healthAuto(); });
