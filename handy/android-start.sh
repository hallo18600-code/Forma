#!/bin/bash
# Test-App im Android-Simulator starten, Beispieldaten öffnen, neu starten, Bilder und Fehlerprotokoll sichern
set -e
ID=$(node -p "require('./capacitor.config.json').appId"); mkdir -p bild
start(){ adb shell monkey -p $ID -c android.intent.category.LAUNCHER 1 > /dev/null; }
bild(){ adb exec-out screencap -p > bild/$1.png; }
adb shell settings put global hide_error_dialogs 1   # Meldungen des Simulators selbst nicht im Bild
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c
start; sleep 20; bild android-start
node android-test.mjs && gut=0 || gut=1   # echte Bedienung: Zurück, Tastatur, Teilen, Erinnerungen, Kamera, große Schrift, Neustart
adb logcat -d | grep -iE "Capacitor|chromium|AndroidRuntime" > bild/android-log.txt || true
adb shell pidof $ID
adb shell run-as $ID ls files | tee bild/dateien.txt
! grep -E "FATAL EXCEPTION|Uncaught|Refused to" bild/android-log.txt
exit $gut
