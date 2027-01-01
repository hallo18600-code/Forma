// Kopiert die Web-Dateien der App nach www/. Nicht dabei: Slide-Studio, Tests, Werkzeuge und der Service Worker.
import fs from "node:fs"; import path from "node:path";
const root=path.resolve(import.meta.dirname,".."), www=path.join(import.meta.dirname,"www");
fs.rmSync(www,{recursive:true,force:true}); fs.mkdirSync(www);
const ok=f=>/\.(js|css|html|png|svg|webmanifest)$/.test(f)&&f!=="sw.js"&&f!=="icon-1024.png"||f==="foods.json"||f==="bls.json"||f==="DATA-LICENSE.txt";
for(const f of fs.readdirSync(root)) if(fs.statSync(path.join(root,f)).isFile()&&ok(f)) fs.copyFileSync(path.join(root,f),path.join(www,f));
for(const d of ["i18n","rezepte","vendor","laender"]) fs.cpSync(path.join(root,d),path.join(www,d),{recursive:true});
// Jede Datei aus index.html muss da sein, sonst startet die App mit weißem Bildschirm
const html=fs.readFileSync(path.join(www,"index.html"),"utf8"), miss=[...html.matchAll(/(?:src|href)="([^":#?]+)"/g)].map(m=>m[1]).filter(f=>f&&!f.startsWith("i18n/'")&&!fs.existsSync(path.join(www,f)));
if(miss.length){ console.error("Fehlt in www:",miss); process.exit(1); }
console.log("www fertig");
