# Life Maxxing – Regeln für Claude

Fitness- und Ernährungs-App (PWA, Vanilla JS, kein Build-Schritt, später Capacitor). Läuft auf GitHub Pages.
Antworten auf Deutsch, sehr kurz, für Anfänger erklärt. Dieses Repo ist öffentlich: nichts Persönliches und keine Passwörter hineinschreiben.

## Ablauf bei jeder Änderung
1. Kleine Schritte. Grundlagen, Design und Tab-Navigation bleiben, wie sie sind.
2. Vor einer neuen Funktion unten bei „Abgelehnt“ und im Code nachsehen, ob es sie schon gibt.
3. `node --check` für jede geänderte JS-Datei.
4. Neue Texte in allen 5 Sprachen ergänzen (`i18n/en|fr|es|it|nl.js`, am Ende mit `Object.assign`). Emojis nicht in den Schlüssel.
5. `const C="forma-vNNN"` in `sw.js` hochzählen, wenn index.html, CSS oder JS geändert wurde.
   Neue JS-Datei: in `index.html` als Script und als Preload eintragen und in `sw.js` aufnehmen.
   Bei Änderungen in `studio/index.html` dort `BUILD` hochzählen.
6. Tests laufen lassen, Bildschirmfoto ansehen, erst dann committen. Nur veröffentlichen, was alle Tests besteht.
7. Nach dem Push warten, bis die GitHub-„Sicherheitsprüfung“ grün ist.

## Tests
Server im Projektordner starten: `python3 -m http.server 8766`, dann `export APP_URL=http://localhost:8766/index.html`
- Immer: `python3 tests/browser.py` (Chrome und Safari-Technik, hell/dunkel, Logik; `AXE` = Pfad zu axe.min.js)
- Funktionen und Klick-Test: `python3 tests/funktionen.py`, `python3 tests/pruefung.py`
- Bewertungen: `python3 tests/werte.py`, `rangfolge.py`, `alternativen.py`, `bewertung_daten.py`
- Länder und Nährwerttabelle: `python3 tests/laender.py`
- Schnelligkeit: `python3 tests/tempo.py`
- Nach Änderungen im Ordner `studio/`: `python3 tests/studio.py`
- Sprachen und Widersprüche (Tipps passen zu Ernährung und Allergien): `python3 tests/sprachen.py`
- Nur nach Änderungen an Hautanalyse oder Bewertung: `python3 tests/hautanalyse.py` (dauert etwa 1 Minute)
- Neue Logik bekommt eine Prüfung in `tests/browser.py`.

## Feste Regeln
- Rezepte (`rezepte.js`): Texte selbst schreiben, nur frei nutzbare Fotos, Quelle in `rezepte/QUELLEN.txt`. Nährwerte immer aus den Zutaten rechnen.
  Fotos als `.webp` (960×720). Neue Zutat: Allergene in `RZ_IN` eintragen. Höchstens pro Portion: Fleisch und Fisch 250 g, Kartoffeln 550 g, Obst 350 g, Öl und Butter 35 g (`rzItem`).
- Rezeptfoto und Rezept zeigen dasselbe Gericht: Jede Hauptzutat auf dem Foto steht in der Liste und im Kochtext, nichts Auffälliges fehlt. Im Zweifel anderes Foto. Kein Beilagen-Tausch.
- Ideen und Essensplan richten sich nach allen Fragebogen-Antworten (`rzAsk`, `rzFor`, `rzClash`). Neue Frage zu Essen oder Körper: dort mit einbauen und testen.
- Essens-Ideen: Merkmale (Viel Eiweiß, Langsame Carbs, Gute Fette …) nur mit festen Grenzen in `rzTraits`, nie von Hand am Rezept. Neue Zutat auch in `RZ_PICK` eintragen.
- Essensplan einfach halten: ein Tipp erstellt ihn, zuerst steht das Essen da, Zahlen und Einstellungen bleiben eingeklappt.
- Essensplan (`essensplan.js`): gespeichert wird nur Rezept + Tag, die Mengen werden bei jeder Anzeige neu gerechnet. Ein geplanter Tag muss die Kalorien auf ±6 % treffen (Test).
- Mögliche Hauterkrankungen (Knoten, dauerhafte Rötung, schuppige Stellen): nur zum Hautarzt schicken, keine Anwendung empfehlen.
- Unverträglichkeiten (Laktose, Gluten, Nüsse, Ei, Fisch) gelten überall: Rezepte, Coach-Tipps, Scores. Immer über `dietCtx()` prüfen.
- Zuschnitt (`zuschnitt.js`): Alles, was sich nach Ernährung, Primal-Art und Tagesablauf richtet (Makros, Mahlzeiten, Startliste, „So isst du“), steht dort. Neue Funktion zu Essen: immer für Primal zuerst durchdenken (größte Zielgruppe).
- Einkaufsliste (`einkauf.js`): gespeichert wird die gekaufte Menge je Zutat, nicht nur ein Haken. Neue Zutat, die man stückweise oder in Packungen kauft: in `EK_UNIT` eintragen.
- Grundlebensmittel: Werte aus dem BLS mit `tools/bls_basis.py` erzeugen, `bls-basis.js` nie von Hand ändern.
- Produktlisten: Deutschland `foods.json`, andere Länder `laender/<land>.json`, gebaut mit `build_foods.py` (nie von Hand ändern). Länder und Kategorien stehen in `laender.js`.
  Alle Länder neu bauen: GitHub → Actions → „Build food data“ von Hand starten. Spalte 13 = Art nach Kategorie. Art unsicher → kein Score, nie raten.
- Nährwerttabelle fotografieren (`packung.js`): nur iPhone, nur „pro 100 g“, nur wenn die Rechnung aufgeht. Auf Android nicht (Googles Texterkennung sendet Nutzungsdaten).
- Abstände nur aus `--s-*` (4-px-Raster): 8 in Gruppen, 12 zwischen Karten, 16 Innenrand, 24 vor Abschnitten. Text neben einem Symbol beginnt in jeder Karte bei 72 px (16 + 44 + 12). Karten haben oben und unten gleich viel Luft. Kleinste Schrift 12 px (11 px nur, wo der Platz sonst nicht reicht).
- Handy-App (`handy/`): Android und iPhone werden im Testbau auf GitHub echt bedient (`android-test.mjs`, `ios-test.js`). Vorher auf dem Branch `handy-test` laufen lassen. Zurück-Taste läuft über `natBack`, Erinnerungen immer mit `isExactNotification:false`, kein Mikrofon-Knopf in der Store-App (`speechApi`).
- Alle Daten bleiben auf dem Gerät. Kein Server, kein Konto, kein Tracking.
- Nur für Erwachsene. Keine medizinischen Versprechen, keine Arzneimittel-Empfehlungen.
- Nährwerte nie erfinden oder schätzen. Fehlt Zucker oder Salz, gibt es keinen Score (Ausnahme: reine Supplements).
- Score = wie gesund, angepasst ans Ziel. Die Ernährungsform ändert den Score nicht, nur den Hinweis.
- Keine fremden Markenlogos, keine Bilder ohne Rechte, Marken nicht angreifen.
- App-Texte sachlich, kurz, ohne Umgangssprache. Wenig Text pro Bildschirm.
- App und TikTok-Inhalte (Ordner `studio/`) strikt trennen.
- Studio „Tier List mit Erklärung“ (`studio/tier/`): immer Englisch, Texte kurz und belegt (Quellen in `studio/tier/QUELLEN.txt`), nur Pexels-Fotos, keine Marken oder App-Werbung im Text, primale Richtung ohne falsche Behauptungen.
- Studio-Fotoformate (`studio/foto/`: Ausrede → Antwort, Hard / Harder, Ein Teller ein paar Worte, Gleicher Ort heute und früher, Gewohnheiten): echte, natürliche Pexels-Fotos ohne Filter, kleiner Text in Kleinbuchstaben. Text passt genau zum Foto. Antwort wiederholt die Worte der Ausrede. Teller-Sätze nur, wenn belegt (nicht „no bloating“, „brain fog“, „healed gut“). Einziger erlaubter Filter: das trübe „heute“-Bild bei „heute und früher“. Quellen in `studio/foto/QUELLEN.txt`
- Studio „Länder“: nur ganze, bekannte europäische Länder, keine Regionen (Bayern, Sardinien, Okinawa) und nichts außerhalb Europas. Immer „why … so …?“, nie „what … eat“ oder „grandmas“. Ein Post = eine Frage für alle Slides. Essen passt zum Land und zur Frage, mindestens eins ist typisch (`COUNTRIES`, `COUNTRY_Q`).
- Zufall im Studio muss wirklich zufällig sein, keine Art doppelt. Ausschnitte müssen absolut sauber sein.

## Abgelehnt – nicht wieder einbauen
- „Wie gestern“ oder Zeitangaben bei den Essens-Vorschlägen
- Pop-up oder Coach-Karte für die Haut-Abfrage (bleibt eine Zeile in „Dein Tag“)
- Monatsrückblick im Verlauf (Monat kommt nur als Story, ohne Vorschau-Knopf)
- Kalorien-Aufschlag pro Training
- Fragebogen: automatisch weiter nach dem Antippen (erst mit „Weiter“)
- bunte Startseite, andere Navigation
- TikTok-Auswertung, automatische wöchentliche Kontrolle
- Studio: Brokkoli, Matcha, Orangensaft, Red-Flag-Format, „Average man“, Top-3-Ranking, „Tag 1 → Tag 90“
- Studio-Formate: „What the Spartans ate“, „10/10 foods“, „500 calories“, „100 years of breakfast“
- Studio-Formate: keine Meme-Sprüche (born to/forced to, canon event, moment of silence, „I got so mad“, Suchleiste usw.), zu cringe. Seriös und hochwertig
- Studio: Kochanleitungen, Rezepte Schritt für Schritt („did you know if you take …“)
- Studio-Formate im KI-Look: gestaltete Grafiken (Essen in Körper-Form, Gemälde + freigestelltes Essen, Text auf Verlauf). Neue Formate mit echten, natürlichen Fotos und schlichtem TikTok-Text, Vorbilder höchstens ein paar Wochen alt
- Studio-Slides: keine Warnungen oder Mengen-Grenzen zu Steak/frischem Fleisch (Thema weglassen, aber auch nicht behaupten, beliebig viel sei belegt gesund)
- Studio-Caption: nie fest „Follow for better Looks/Health“. Immer eine wechselnde Zeile mit „Follow“, meist dazu etwas zum Kommentieren, Speichern oder Teilen (`FOLLOW`, `ENGAGE`, `ENGAGE_S`)
- Studio-Hashtags: kein #lifemaxxing, keine allgemeinen Tags wie #nutrition oder #healthtips. Immer #primal, dann Thema/Format, prägendes Essen, #realfood oder #animalbased (`tagsFor`). Nichts würfeln, nur Tags, die auf TikTok in der Nische wirklich benutzt werden (nicht #eatrealfood, #pasturedeggs, #wildcaught, #slop = dort Bowls)

Macht Claude etwas falsch oder wird etwas abgelehnt: hier eine kurze Zeile ergänzen.
