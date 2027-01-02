// Passt die von Capacitor erzeugten Projekte an: nur die Berechtigungen, die die App wirklich nutzt, dazu die Texte für die Abfragen.
import fs from "node:fs"; import path from "node:path"; import {execSync} from "node:child_process";
const D=import.meta.dirname, P=(...a)=>path.join(D,...a), name=JSON.parse(fs.readFileSync(P("capacitor.config.json"),"utf8")).appName;
const edit=(f,fn)=>{ const a=fs.readFileSync(f,"utf8"), b=fn(a); if(a===b) throw Error("Nichts geändert: "+f); fs.writeFileSync(f,b); };
const WEB="https://hallo18600-code.github.io/Forma/";
// App-Icon und Startbild aus dem großen Icon
fs.mkdirSync(P("assets"),{recursive:true}); fs.copyFileSync(P("..","icon-1024.png"),P("assets","logo.png"));
const icons=w=>execSync(`npx capacitor-assets generate --${w} --iconBackgroundColor "#0b0b0c" --iconBackgroundColorDark "#0b0b0c" --splashBackgroundColor "#0b0b0c" --splashBackgroundColorDark "#0b0b0c"`,{cwd:D,stdio:"inherit"});
if(process.argv[2]==="android"){
  // Das Health-Plugin meldet rund 45 Gesundheits-Berechtigungen an. Google erlaubt nur, was die App nutzt: Schritte, Schlaf, Gewicht (nur lesen).
  const mf=fs.readFileSync(P("node_modules/@capgo/capacitor-health/android/src/main/AndroidManifest.xml"),"utf8"), keep=["READ_STEPS","READ_SLEEP","READ_WEIGHT"];
  const raus=[...mf.matchAll(/android\.permission\.health\.(\w+)/g)].map(m=>m[1]).filter(x=>!keep.includes(x)).map(x=>"android.permission.health."+x).concat("android.permission.SCHEDULE_EXACT_ALARM");
  edit(P("android/app/src/main/AndroidManifest.xml"),s=>s.replace("<manifest ",'<manifest xmlns:tools="http://schemas.android.com/tools" ').replace("<activity",'<activity\n            android:screenOrientation="portrait"').replace("</manifest>",
    `    <uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n${raus.map(x=>`    <uses-permission android:name="${x}" tools:node="remove" />`).join("\n")}\n</manifest>`));
  edit(P("android/app/src/main/res/values/strings.xml"),s=>s.replace("</resources>",`    <string name="health_connect_privacy_policy_url">${WEB}datenschutz.html</string>\n</resources>`));
  icons("android");
} else {
  const T={ NSCameraUsageDescription:"Die Kamera scannt Barcodes, liest Nährwerttabellen und macht deine Fortschrittsfotos. Bilder bleiben auf dem Gerät.",
    NSPhotoLibraryUsageDescription:"Damit du Fortschrittsfotos aus deiner Mediathek wählen kannst. Sie bleiben auf dem Gerät.",
    NSHealthShareUsageDescription:`${name} liest Schritte, Schlaf und Gewicht, um sie in deinem Verlauf zu zeigen. Die Daten bleiben auf dem Gerät.`,
    NSHealthUpdateUsageDescription:`${name} schreibt nichts in Apple Health.` };
  // Nur Hochformat (wie im Web-Manifest)
  edit(P("ios/App/App/Info.plist"),s=>s.replace(/(<key>UISupportedInterfaceOrientations<\/key>\s*<array>)[\s\S]*?(<\/array>)/,"$1<string>UIInterfaceOrientationPortrait</string>$2"));
  edit(P("ios/App/App/Info.plist"),s=>s.replace(/<\/dict>\s*<\/plist>\s*$/,`${Object.entries(T).map(([k,v])=>`\t<key>${k}</key>\n\t<string>${v}</string>`).join("\n")}\n\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n\t<key>CFBundleLocalizations</key>\n\t<array>${["de","en","fr","es","it","nl"].map(l=>`<string>${l}</string>`).join("")}</array>\n</dict>\n</plist>\n`));
  // Apple verlangt eine Datenschutz-Datei: kein Tracking, keine Datensammlung, Grund für die Dateizugriffe der eigenen App
  fs.writeFileSync(P("ios/App/App/PrivacyInfo.xcprivacy"),`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>NSPrivacyTracking</key><false/><key>NSPrivacyTrackingDomains</key><array/><key>NSPrivacyCollectedDataTypes</key><array/>
<key>NSPrivacyAccessedAPITypes</key><array>
<dict><key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryFileTimestamp</string><key>NSPrivacyAccessedAPITypeReasons</key><array><string>C617.1</string></array></dict>
<dict><key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryUserDefaults</string><key>NSPrivacyAccessedAPITypeReasons</key><array><string>CA92.1</string></array></dict>
</array></dict></plist>
`);
  fs.writeFileSync(P("ios/App/App/App.entitlements"),`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>com.apple.developer.healthkit</key><true/></dict></plist>
`);
  // Datenschutz-Datei ins Projekt aufnehmen, Entitlements eintragen, nur iPhone
  edit(P("ios/App/App.xcodeproj/project.pbxproj"),s=>{
    const id="50F0A1B2C3D4E5F600000001", ref="50F0A1B2C3D4E5F600000002", ic=s.match(/\t\t(\w{24}) \/\* Assets\.xcassets in Resources \*\/ = [^\n]+\n/), ir=s.match(/\t\t(\w{24}) \/\* Assets\.xcassets \*\/ = [^\n]+\n/); if(!ic||!ir) throw Error("Xcode-Projekt sieht anders aus als erwartet");
    return s.replace(ic[0],ic[0]+`\t\t${id} /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = ${ref} /* PrivacyInfo.xcprivacy */; };\n`)
      .replace(ir[0],ir[0]+`\t\t${ref} /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };\n`)
      .replace(new RegExp(`(\\t+)${ir[1]} /\\* Assets\\.xcassets \\*/,`),`$&\n$1${ref} /* PrivacyInfo.xcprivacy */,`).replace(new RegExp(`(\\t+)${ic[1]} /\\* Assets\\.xcassets in Resources \\*/,`),`$&\n$1${id} /* PrivacyInfo.xcprivacy in Resources */,`)
      .replace(/(\t+)INFOPLIST_FILE = App\/Info\.plist;/g,"$1CODE_SIGN_ENTITLEMENTS = App/App.entitlements;\n$&").replace(/TARGETED_DEVICE_FAMILY = "1,2";/g,'TARGETED_DEVICE_FAMILY = 1;'); });
  icons("ios");
}
console.log("Angepasst:",process.argv[2]);
