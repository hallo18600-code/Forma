#!/bin/bash
# Test-App für den iPhone-Simulator bauen (ohne Signatur), starten und Bild sichern
set -eo pipefail
ID=$(node -p "require('./capacitor.config.json').appId"); mkdir -p bild
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath bau CODE_SIGNING_ALLOWED=NO build > bild/ios-bau.txt 2>&1 || { grep -E "error:|BUILD" bild/ios-bau.txt | head -30; exit 1; }
APP=$(find bau/Build/Products/Debug-iphonesimulator -maxdepth 1 -name "*.app" | head -1)
test -f "$APP/PrivacyInfo.xcprivacy"; test -f "$APP/public/index.html"
U=$(xcrun simctl list devices available -j | node -e 'const d=JSON.parse(require("fs").readFileSync(0));const l=Object.entries(d.devices).filter(x=>x[0].includes("iOS")).flatMap(x=>x[1]).filter(x=>/^iPhone/.test(x.name));console.log(l[l.length-1].udid)')
xcrun simctl boot $U; xcrun simctl bootstatus $U -b > /dev/null
xcrun simctl install $U "$APP"; xcrun simctl launch $U $ID; sleep 20
xcrun simctl io $U screenshot bild/iphone.png
xcrun simctl spawn $U log show --last 1m --predicate 'process == "App"' 2>/dev/null | grep -iE "error|refused" | head -40 > bild/ios-log.txt || true
xcrun simctl spawn $U launchctl list | grep -q $ID
