// Nur im Testbau (ios-start.sh fügt diese Datei ein, sie kommt nie in die echte App): öffnet nacheinander Bildschirme,
// prüft sie und schreibt das Ergebnis in Documents/pruef.json. ios-start.sh macht zu jedem Schritt ein Bild.
(async()=>{
  const zz=ms=>new Promise(r=>setTimeout(r,ms)), E=[], err=[]; addEventListener("error",e=>err.push(e.message)); addEventListener("unhandledrejection",e=>err.push(String(e.reason&&e.reason.message||e.reason)));
  const F=()=>Capacitor.Plugins.Filesystem, schreib=(path,data)=>F().writeFile({path,directory:"DOCUMENTS",data,encoding:"utf8"});
  const breit=()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll(".scroll,.sheet")].every(e=>e.scrollWidth<=e.clientWidth+1);
  const rand=()=>{ const d=document.createElement("div"); d.style.cssText="position:fixed;top:env(safe-area-inset-top);bottom:env(safe-area-inset-bottom)"; document.body.append(d); const r=d.getBoundingClientRect(); d.remove(); return [Math.round(r.top),Math.round(innerHeight-r.bottom)]; };
  const schritt=async(n,f)=>{ let b=false,x=""; try{ const r=await f(); await zz(900); b=breit()&&r!==false; if(typeof r==="string") x=r; }catch(e){ x=e.message; } E.push([n,b,x]); await schreib("schritt.txt",n); await zz(3500); };
  for(let i=0;i<80&&!(window.BLSDB&&0||(typeof BLSDB!=="undefined"&&BLSDB.ok&&FOODDB.ok));i++) await zz(300);
  const fcp=Math.round((performance.getEntriesByName("first-contentful-paint")[0]||{}).startTime||0), neu=!state.onboarded;
  if(neu) await schritt("start",()=>"Erstes Bild nach "+fcp+" ms, Ränder "+rand());
  if(neu){ state.profile.adult=true; seedDemo(); state.profile.termsOk=TERMS_V; save(); render(); }
  else { E.push(["Daten nach Neustart da",state.weights.length>0&&Object.keys(state.days).length>0,""]); await schreib("pruef2.json",JSON.stringify({E,err})); return; }
  for(const t of ["heute","coach","sport","verlauf","profil"]) await schritt(t,()=>{ ui.modal=null; ui.dash=null; state.tab=t; render(); const h=document.querySelector("h1,.top,header"); return h&&h.getBoundingClientRect().top>=rand()[0]-1?"":"Überschrift liegt unter der Statusleiste"; });
  await schritt("plan",()=>{ state.tab="heute"; epMem().n=3; epMake(); openModal("rz-plan"); return ""; });
  await schritt("einkauf",()=>{ openModal("rz-einkauf"); return ""; });
  await schritt("suche",()=>{ ui.addSlot="breakfast"; openModal("scan"); return ""; });
  await schritt("training",()=>{ ui.modal=null; state.tab="sport"; ui.workout={name:"Probe",t0:Date.now(),exercises:[{id:"bp",sets:[{kg:60,reps:6,done:true},{kg:60,reps:6,done:false}]}]}; ui.rest=90; ui.restEnd=Date.now()+9e4; render(); const r=document.querySelector(".rest"); return !r||r.getBoundingClientRect().top>=rand()[0]-1?"":"Pausen-Leiste liegt unter der Statusleiste"; });
  await schritt("gross",()=>{ ui.workout=null; document.documentElement.style.fontSize="130%"; state.tab="heute"; render(); return ""; });
  await schritt("dunkel",()=>{ document.documentElement.style.fontSize=""; state.profile.theme="dark"; applyTheme(); render(); return ""; });
  await schritt("teilen",()=>{ natShareFile(new File(["{}"],"pruefung.json",{type:"application/json"})).catch(()=>{}); return ""; });
  state.profile.theme="auto"; save(); await zz(2500);
  const sr=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
  await schreib("pruef.json",JSON.stringify({E,err,info:{fcp,rand:rand(),spracheingabe:sr,produkte:FOODDB.rows.length}}));
})();
