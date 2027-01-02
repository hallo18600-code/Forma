#!/bin/bash
# Test-App für den iPhone-Simulator bauen (ohne Signatur), starten, Bildschirme öffnen, neu starten, Bilder sichern
set -eo pipefail
ID=$(node -p "require('./capacitor.config.json').appId"); mkdir -p bild
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath bau CODE_SIGNING_ALLOWED=NO build > bild/ios-bau.txt 2>&1 || { grep -E "error:|BUILD" bild/ios-bau.txt | head -30; exit 1; }
APP=$(find bau/Build/Products/Debug-iphonesimulator -maxdepth 1 -name "*.app" | head -1)
test -f "$APP/PrivacyInfo.xcprivacy"; test -f "$APP/public/index.html"
test "$(plutil -extract UISupportedInterfaceOrientations json -o - "$APP/Info.plist")" = '["UIInterfaceOrientationPortrait"]'
# Prüf-Skript nur in diese Test-App legen
cp ios-test.js "$APP/public/ios-test.js"; perl -pi -e 's#</body>#<script src="ios-test.js"></script></body>#' "$APP/public/index.html"; grep -q ios-test.js "$APP/public/index.html"
U=$(xcrun simctl list devices available -j | node -e 'const d=JSON.parse(require("fs").readFileSync(0));const l=Object.entries(d.devices).filter(x=>x[0].includes("iOS")).flatMap(x=>x[1]).filter(x=>/^iPhone/.test(x.name));console.log(l[l.length-1].udid)')
xcrun simctl boot $U; xcrun simctl bootstatus $U -b > /dev/null
xcrun simctl install $U "$APP"; xcrun simctl launch $U $ID
DOK="$(xcrun simctl get_app_container $U $ID data)/Documents"; alt=""
for i in $(seq 1 240); do
  s=$(cat "$DOK/schritt.txt" 2>/dev/null || true)
  if [ -n "$s" ] && [ "$s" != "$alt" ]; then alt="$s"; sleep 1; xcrun simctl io $U screenshot "bild/i-$s.png" > /dev/null 2>&1; fi
  [ -f "$DOK/pruef.json" ] && break; sleep 0.7
done
xcrun simctl spawn $U log show --last 3m --predicate 'process == "App"' 2>/dev/null | grep -iE "error|refused" | head -40 > bild/ios-log.txt || true
xcrun simctl terminate $U $ID; sleep 1; xcrun simctl launch $U $ID
for i in $(seq 1 60); do [ -f "$DOK/pruef2.json" ] && break; sleep 1; done; xcrun simctl io $U screenshot bild/i-neustart.png > /dev/null 2>&1
xcrun simctl spawn $U launchctl list | grep -q $ID
cp "$DOK"/pruef*.json bild/
node -e 'const fs=require("fs");let b=0;for(const f of ["pruef.json","pruef2.json"]){const r=JSON.parse(fs.readFileSync("bild/"+f));r.E.forEach(([n,ok,x])=>{console.log((ok?"✅ ":"❌ ")+n+(x?" · "+x:""));if(!ok)b++;});if(r.err.length){console.log("❌ JavaScript:",r.err);b++;}if(r.info)console.log(JSON.stringify(r.info));}process.exit(b?1:0)'
