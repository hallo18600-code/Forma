// Vergleicht, was packung.js aus der echten Texterkennung macht, mit den wahren Werten. Ein einziger falscher Wert = Fehler.
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path";
const dir=process.argv[2], root=path.resolve(import.meta.dirname,"../.."), rd=f=>fs.readFileSync(path.join(root,f),"utf8");
const norm=rd("data.js").split("\n").filter(l=>/^const NORM_NA|^function NORM/.test(l)).join("\n"), cx=vm.createContext({window:{}}); vm.runInContext(norm+"\n"+rd("packung.js")+"\nglobalThis.P=packParse;",cx);
const S=JSON.parse(fs.readFileSync(dir+"/soll.json")), G=JSON.parse(fs.readFileSync(dir+"/gelesen.json")); let ok=0, leer=0, falsch=0, teil=0; const Z={};
for(const k in S){ const r=cx.P(G[k]), art=k.split("_").slice(2).join("_"); Z[art]=Z[art]||[0,0]; Z[art][1]++;
  if(!r.ok){ leer++; console.log("  nicht übernommen",k,r.why); continue; }
  const bad=Object.keys(S[k]).filter(x=>r.v[x]!=null&&Math.abs(r.v[x]-S[k][x])>1e-9); if(bad.length){ falsch++; console.log("FALSCH",k,bad,JSON.stringify(r.v),JSON.stringify(S[k])); continue; }
  ok++; Z[art][0]++; if(r.v.su==null||r.v.sa==null) teil++; }
console.log(`richtig ${ok} (davon ${teil} mit leerem Zucker/Salz), nicht übernommen ${leer}, FALSCH ${falsch}`,JSON.stringify(Z));
process.exit(falsch||ok<Object.keys(S).length*0.5?1:0);
