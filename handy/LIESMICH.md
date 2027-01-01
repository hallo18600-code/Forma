# Handy-App (iPhone und Android)

Hier entsteht aus den Web-Dateien die echte App für die Stores. Die Projekte `android/` und `ios/` werden jedes Mal frisch erzeugt und nicht gespeichert.

- `web.mjs` kopiert die App-Dateien nach `www/` (ohne Slide-Studio und Service Worker).
- `anpassen.mjs` setzt Berechtigungen, Texte, Datenschutz-Datei und Icon.
- GitHub → Actions → „Handy-App Testbau“ baut beide Apps und macht ein Bild aus dem Simulator.

- Nährwerttabelle fotografieren gibt es nur auf dem iPhone (Apples Texterkennung läuft auf dem Gerät). Auf Android ist das Plugin über `includePlugins` ausgeschlossen, weil Googles ML Kit Nutzungsdaten sendet. Neues Plugin: dort für Android eintragen.

## Vor der Veröffentlichung
1. Name in `capacitor.config.json` (`appName`) eintragen.
2. Eigene `appId` festlegen (z. B. `de.name.app`). Nach der ersten Veröffentlichung ist sie **nicht mehr änderbar**.
3. Signieren mit dem Apple- und dem Google-Konto des Anbieters. Schlüssel und Passwörter nie in dieses Repo.
