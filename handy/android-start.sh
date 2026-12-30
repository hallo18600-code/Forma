#!/bin/bash
# Test-App im Android-Simulator starten, warten, Bild und Fehlerprotokoll sichern
set -e
ID=$(node -p "require('./capacitor.config.json').appId"); mkdir -p bild
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c; adb shell monkey -p $ID -c android.intent.category.LAUNCHER 1; sleep 25
adb exec-out screencap -p > bild/android.png
adb logcat -d | grep -iE "Capacitor|chromium|AndroidRuntime" > bild/android-log.txt || true
adb shell pidof $ID
! grep -E "FATAL EXCEPTION|Uncaught|Refused to" bild/android-log.txt
