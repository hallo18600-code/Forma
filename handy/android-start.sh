#!/bin/bash
# Test-App im Android-Simulator starten, Beispieldaten öffnen, neu starten, Bilder und Fehlerprotokoll sichern
set -e
ID=$(node -p "require('./capacitor.config.json').appId"); mkdir -p bild
start(){ adb shell monkey -p $ID -c android.intent.category.LAUNCHER 1 > /dev/null; }
bild(){ adb exec-out screencap -p > bild/$1.png; }
adb shell settings put global hide_error_dialogs 1   # Meldungen des Simulators selbst nicht im Bild
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c
start; sleep 25; bild android-1-start
adb shell input tap 408 2252; sleep 6; bild android-2-beispiel   # „Mit Beispieldaten ansehen“
adb shell am force-stop $ID; start; sleep 12; bild android-3-neustart   # Daten müssen nach dem Neustart noch da sein
adb logcat -d | grep -iE "Capacitor|chromium|AndroidRuntime" > bild/android-log.txt || true
adb shell pidof $ID
adb shell run-as $ID ls files | tee bild/dateien.txt
! grep -E "FATAL EXCEPTION|Uncaught|Refused to" bild/android-log.txt
node android-test.mjs   # echte Bedienung: Zurück, Tastatur, Teilen, Erinnerungen, Kamera, große Schrift
