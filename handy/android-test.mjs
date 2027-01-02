// Bedient die Android-Test-App im Simulator mit echten Berührungen (über die Entwickler-Schnittstelle des WebViews)
// und prüft, was es nur in der echten App gibt: Zurück-Taste, Tastatur, Teilen, Erinnerungen, Kamera, große Schrift, Neustart.
import {execSync} from "node:child_process"; import fs from "node:fs";
const ID=JSON.parse(fs.readFileSync("capacitor.config.json","utf8")).appId, adb=c=>execSync("adb "+c,{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim(), zz=ms=>new Promise(r=>setTimeout(r,ms));
const bad=[], info=[], ok=(n,b,x)=>{ console.log((b?"✅ ":"❌ ")+n+(x!=null?" · "+x:"")); if(!b) bad.push(n); };
let nr=0; const bild=n=>{ const f=`bild/a${String(++nr).padStart(2,"0")}-${n}.png`; fs.writeFileSync(f,execSync("adb exec-out screencap -p",{maxBuffer:5e7})); };
const fokus=()=>{ try{ return adb("shell dumpsys window").match(/mCurrentFocus=.*/g).pop(); }catch(e){ return ""; } };
let ws, n=0, offen=new Map(), fehler=[], abs=0;
async function verbinden(){
  for(let i=0;i<40;i++){ try{
    const pid=adb("shell pidof "+ID); adb(`forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
    const L=await (await fetch("http://127.0.0.1:9222/json")).json(), s=L.find(x=>x.type==="page"); if(!s) throw 0;
    ws=new WebSocket(s.webSocketDebuggerUrl); await new Promise((r,f)=>{ ws.onopen=r; ws.onerror=f; });
    ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id){ const o=offen.get(d.id); offen.delete(d.id); o&&o(d); } else if(d.method==="Runtime.exceptionThrown") fehler.push((d.params.exceptionDetails.exception||{}).description||d.params.exceptionDetails.text); };
    await cdp("Runtime.enable"); for(let k=0;k<60;k++){ if(await J("typeof state!=='undefined'&&BLSDB.ok&&FOODDB.ok")) return; await zz(500); } return;
  }catch(e){ await zz(1000); } }
  throw Error("Keine Verbindung zur App");
}
const cdp=(method,params={})=>new Promise((r,f)=>{ const id=++n; if(!ws||ws.readyState!==1) return f(Error("App ist zu")); setTimeout(()=>{ if(offen.delete(id)) f(Error("Keine Antwort: "+method)); },20000); offen.set(id,r); ws.send(JSON.stringify({id,method,params})); });
async function J(expr){ const r=await cdp("Runtime.evaluate",{expression:expr,awaitPromise:true,returnByValue:true}); if(r.result.exceptionDetails) throw Error(expr.slice(0,80)+": "+(r.result.exceptionDetails.exception||{}).description); return r.result.result.value; }
// Echte Berührung auf ein Element (wird vorher in den sichtbaren Bereich gerollt)
async function tipp(sel,i=0,warte=700){
  const p=await J(`(()=>{ const e=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(x=>x.offsetParent!==null||x.getClientRects().length)[${i}]; if(!e) return null; e.scrollIntoView({block:"center"}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; })()`);
  if(!p){ ok("Knopf gefunden: "+sel,false); return false; }
  await zz(150); await cdp("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[p]}); await cdp("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}); await zz(warte); return true;
}
const zurueck=async(w=900)=>{ adb("shell input keyevent 4"); await zz(w); };
const vorn=()=>fokus().includes(ID), breit=()=>J("document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.scroll,.sheet')].every(e=>e.scrollWidth<=e.clientWidth+1)");
// Knopf in einem Systemfenster antippen (Erlaubnis usw.)
async function system(rx){ adb("shell uiautomator dump /sdcard/u.xml"); const x=adb("shell cat /sdcard/u.xml"), m=[...x.matchAll(/<node [^>]*>/g)].map(a=>a[0]).find(a=>rx.test((a.match(/text="([^"]*)"/)||[])[1]||"")); if(!m) return false; const b=m.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number); adb(`shell input tap ${(b[0]+b[2])>>1} ${(b[1]+b[3])>>1}`); await zz(1500); return true; }
async function teil(name,f){ try{ await f(); }catch(e){ ok(name+" läuft durch",false,String(e.message).slice(0,200)); try{ bild("fehler-"+name.replace(/\W/g,"")); }catch(x){} } finally{ try{ for(let i=0;i<2&&!vorn();i++) await zurueck(); if(!vorn()){ start(); await zz(2500); } if(ws.readyState!==1) await verbinden(); await J("ui.modal=null;ui.dash=null;ui.wr=null;ui.exInfo=null;if(typeof stopCam==='function')stopCam();state.tab='heute';render()"); await zz(900); }catch(e){} } }
const start=()=>adb(`shell monkey -p ${ID} -c android.intent.category.LAUNCHER 1`);

await verbinden();
await teil("Startzeit",async()=>{ const t=await J("Math.round((performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0)"); info.push("Erstes Bild nach "+t+" ms"); ok("Startzeit gemessen",t>0,t+" ms"); });
await J("state.profile.adult=true,seedDemo(),state.profile.termsOk=TERMS_V,save(),render(),1"); await zz(1500);
await teil("Reiter",async()=>{ for(const t of ["coach","sport","verlauf","profil","heute"]){ await tipp(`[data-act="tab"][data-v="${t}"]`); ok("Reiter "+t,await J(`state.tab==="${t}"`)&&await breit()); bild("tab-"+t); } });
await teil("Zurück-Taste",async()=>{
  await tipp('[data-act="open"][data-type="rz-plan"]'); ok("Fenster offen",await J("!!ui.modal")); await zurueck(); ok("Zurück schließt das Fenster",await J("!ui.modal")&&vorn());
  await tipp('[data-act="tab"][data-v="profil"]'); await tipp('[data-act="open"]'); await zurueck(); ok("Zurück im Profil bleibt in der App",vorn()&&await J("!ui.modal")); await J("ui.modal=null;state.tab='verlauf';render()"); await zz(900); await zurueck(); ok("Zurück führt zum Tagebuch",vorn()&&await J("state.tab==='heute'")); await zurueck(1500); ok("Zurück im Tagebuch: App geht in den Hintergrund",!vorn()); start(); await zz(1500); ok("App ist danach sofort wieder da",ws.readyState===1&&await J("state.tab==='heute'"));
});
await teil("Tastatur",async()=>{
  await J("ui.addSlot='breakfast';openModal('scan')"); await zz(800); await tipp(".sheet input[type=search], .sheet #food-q, .sheet input",0,1500);
  const on=()=>/mInputShown=true/.test(adb("shell dumpsys input_method")); ok("Tastatur geht auf",on()); adb("shell input text skyr"); await zz(1500); bild("suche-tastatur");
  const q=await J("(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return {v:e.value,t:r.top,b:r.bottom,h:visualViewport.height}})()"); ok("Suche zeigt Treffer",/skyr/i.test(q.v)&&await J("/skyr/i.test(document.querySelector('.sheet').innerText)"),q.v); ok("Suchfeld bleibt sichtbar",q.t>=0&&q.b<=q.h,JSON.stringify(q));
  await zurueck(); ok("Zurück schließt erst die Tastatur",!on()&&await J("!!ui.modal"));
});
await teil("Essensplan",async()=>{ await J("state.rz=null;render()"); await tipp('[data-act="open"][data-type="rz-plan"]'); await tipp('[data-act="ep-make"]',0,1500); ok("Plan steht",await J("document.querySelectorAll('.ep-meal').length>0")&&await breit()); bild("plan");
  await tipp('[data-act="open"][data-type="rz-einkauf"]',await J("[...document.querySelectorAll('[data-type=\"rz-einkauf\"]')].filter(e=>e.getClientRects().length).length-1")); bild("einkauf"); await tipp('[data-act="ep-share"]',0,2500); ok("Liste teilen öffnet das Teilen-Menü",!vorn()||/Chooser|Resolver/i.test(fokus()),fokus()); bild("teilen-liste"); await zurueck(); ok("Zurück aus dem Teilen-Menü",vorn()); });
await teil("Rückblick teilen",async()=>{ await J("openModal('rueckblick')"); await zz(700); await tipp('[data-act="rb-share"]',0,3000); ok("Bild teilen öffnet das Teilen-Menü",!vorn(),fokus()); bild("teilen-bild"); await zurueck(); });
await teil("Sicherung",async()=>{ const a=await J("new Promise(r=>setTimeout(()=>{ const s=natShareFile(new File([JSON.stringify(state)],'pruefung.json',{type:'application/json'})); setTimeout(()=>r('offen'),2500); s.catch(()=>{}); },10))"); ok("Sicherung geht ins Teilen-Menü",a==="offen"&&!vorn(),fokus()); await zurueck(); });
await teil("Erinnerungen",async()=>{ await J("openModal('rem')"); await zz(700);
  await tipp('[data-act="rem-tog"][data-k="essen"]',0,1800); ok("Handy fragt nach Erlaubnis",/permission/i.test(fokus()),fokus()); bild("erlaubnis-mitteilung"); ok("Erlauben",await system(/^(Allow|Zulassen)$/i)); await zz(2500); ok("Keine Systemseite danach",vorn(),fokus());
  const p=await J("Capacitor.Plugins.LocalNotifications.getPending().then(x=>x.notifications.length)"); ok("Erinnerungen eingeplant",p>=15,p+" Stück"); bild("erinnerungen");
  await J("Capacitor.Plugins.LocalNotifications.schedule({notifications:[{id:9001,title:'Probe',body:'Test',isExactNotification:false,schedule:{at:new Date(Date.now()+4000),allowWhileIdle:true}}]}).then(()=>1)"); adb("shell input keyevent 3"); let da=false; for(let i=0;i<40&&!da;i++){ await zz(3000); da=adb("shell dumpsys notification --noredact").includes("Probe"); } ok("Mitteilung kommt, wenn die App im Hintergrund ist",da); start(); await zz(1500); });
await teil("Kamera",async()=>{ await J("ui.addSlot='breakfast';openModal('scan')"); await zz(700); const k=await J("[...document.querySelectorAll('.sheet button')].map(b=>b.dataset.act+'|'+(b.dataset.v||'')+'|'+(b.getAttribute('aria-label')||b.innerText).slice(0,20).replace(/\\n/g,' ')).join(' ; ')"); info.push("Knöpfe im Fenster: "+k.slice(0,700));
  await J("ui.scanView='barcode';render()"); await zz(500); await tipp('[data-act="cam-start"]',0,2000); if(/permission/i.test(fokus())){ ok("Handy fragt nach der Kamera",true); bild("erlaubnis-kamera"); await system(/While using|Bei Nutzung/i); } await zz(3500); const v=await J("(()=>{const v=document.querySelector('video');return v?v.videoWidth+'x'+v.videoHeight+' '+(v.paused?'steht':'läuft'):'kein Bild'})()"); ok("Kamerabild läuft",/^[1-9]\d+x.*läuft/.test(v),v); bild("kamera"); });
await teil("Training",async()=>{ await J("state.tab='sport';ui.workout={name:'Probe',t0:Date.now(),exercises:[{id:'bp',sets:[{kg:60,reps:6,done:false},{kg:60,reps:6,done:false}]}]};render()"); await zz(600); await tipp('[data-act="toggle-set"]',0,800); ok("Satz abgehakt, Pause läuft",await J("ui.workout.exercises[0].sets[0].done&&!!document.querySelector('.rest')")&&await breit()); bild("training"); await zurueck(); ok("Zurück beendet das Training nicht",await J("!!ui.workout")&&vorn()); await J("save()"); await zz(1500); });
// Abschießen und neu starten: laufendes Training und Daten müssen noch da sein
await teil("Neustart",async()=>{ await J("state.tab='sport';ui.workout=ui.workout||{name:'Probe',t0:Date.now(),exercises:[{id:'bp',sets:[{kg:60,reps:6,done:true}]}]};render()"); await zz(2500); const a=await J("JSON.stringify([state.weights.length,Object.keys(state.days).length,epDays().length])"); adb("shell am force-stop "+ID); await zz(800); start(); await verbinden(); ok("Daten nach Neustart gleich",a===await J("JSON.stringify([state.weights.length,Object.keys(state.days).length,epDays().length])"),a); info.push("Training nach Neustart: "+await J("ui.workout?'noch da':'weg'")); bild("neustart"); await J("ui.workout=null;save();render()"); });
await teil("Ohne Internet",async()=>{ adb("shell svc wifi disable"); adb("shell svc data disable"); adb("shell am force-stop "+ID); start(); await verbinden(); ok("Startet ohne Internet, Lebensmittel da",await J("FOODDB.rows.length>5000"),await J("FOODDB.rows.length")); adb("shell svc wifi enable"); adb("shell svc data enable"); });
await teil("Große Schrift und dunkel",async()=>{ adb("shell settings put system font_scale 1.3"); adb('shell "cmd uimode night yes"'); await zz(2500); await verbinden(); info.push("Schrift im WebView: "+await J("getComputedStyle(document.body).fontSize+' / Wurzel '+getComputedStyle(document.documentElement).fontSize"));
  for(const t of ["heute","coach","sport","verlauf","profil"]){ await J(`ui.modal=null;ui.dash=null;state.tab="${t}";render()`); await zz(900); ok("Große Schrift: "+t,await breit()); bild("gross-"+t); } await J("state.tab='heute';openModal('rz-plan')"); await zz(900); ok("Große Schrift: Essensplan",await breit()); bild("gross-plan"); adb("shell settings put system font_scale 1.0"); });
ok("Keine JavaScript-Fehler",!fehler.length,fehler.slice(0,5).join(" | ")||null);
fs.writeFileSync("bild/ergebnis.txt",info.join("\n")+"\n\nFehler: "+(bad.join(", ")||"keine")+"\n"); console.log(info.join("\n")); process.exit(bad.length?1:0);
