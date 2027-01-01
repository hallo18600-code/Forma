// Rechtstexte (Impressum + Datenschutz) – EINE Quelle für die App und für die Webseiten
// impressum.html / datenschutz.html (die brauchen Apple und Google als Link).
// Anbieter-Angaben hier zentral pflegen.
// strasse/ort: KEINE Wohnadresse eintragen. Sobald es eine Adresse von einem Impressum-Service gibt,
// hier eintragen (z. B. strasse:"c/o Firma XY, Musterstr. 1", ort:"12345 Stadt"). Leere Felder werden nicht angezeigt.
// tel: zweiter schneller Kontaktweg neben der E-Mail (§ 5 DDG), z. B. eine eigene Prepaid-Nummer. Leer = wird nicht angezeigt.
// Anbieter = Sebastian Spieß (Store-Konten, Impressum, Haftung). Simon Spieß entwickelt die App (nur Nennung, siehe ENTWICKLER).
const ANBIETER={ name:"Sebastian Spieß", strasse:"", ort:"", land:"Deutschland", tel:"", mail:"health.maxxing10@gmail.com" };
const ENTWICKLER="Simon Spieß";
const anbieterHtml=()=>[ANBIETER.name,ANBIETER.strasse,ANBIETER.ort,ANBIETER.land].filter(Boolean).join("<br>");
// Läuft das hier als installierte Store-App (Capacitor) oder im Browser?
const istStoreApp=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const rechtLi=(t,d)=>`<div class="li"><b>${t}</b><div class="sub">${d}</div></div>`;
const okBtn=inApp=>inApp?`<div class="gap"></div><button class="pill primary" data-act="close">OK</button>`:"";

// Impressum (Angaben nach § 5 DDG)
function impressumSheet(inApp=true){
  const li=rechtLi;
  // Rechtstext bleibt vollständig deutsch (verbindliche Fassung), statt halb übersetzt
  return (typeof LANG!=="undefined"&&LANG!=="de"?`<p class="sub">Legal text in German (binding version).</p>`:"")+`<div class="notr"><h2>Impressum</h2>
    ${li("Anbieter",anbieterHtml())}
    ${li("Kontakt",(ANBIETER.tel?"Telefon: "+ANBIETER.tel+"<br>":"")+"E-Mail: "+ANBIETER.mail)}
    ${li("Verantwortlich für den Inhalt",ANBIETER.name+(ANBIETER.strasse?", Anschrift wie oben":""))}
    ${li("Entwicklung",ENTWICKLER)}
    ${li("Nährwerte von Grundnahrungsmitteln und Gerichten","Aus dem Bundeslebensmittelschlüssel (BLS) 4.0: Max Rubner-Institut (2025), Deutsche Nährstoffdatenbank, Lizenz CC BY 4.0 (creativecommons.org/licenses/by/4.0/deed.de), blsdb.de. Es ist eine Auswahl, die Werte sind gerundet, Salz und Nährstoffe teils in andere Einheiten umgerechnet. Das Max Rubner-Institut steht in keiner Verbindung zu dieser App.")}
    ${li("Produktdaten","Markenprodukte aus Open Food Facts (© Open Food Facts-Mitwirkende, Lizenz ODbL 1.0, opendatacommons.org/licenses/odbl/1-0, openfoodfacts.org). Die daraus abgeleitete Produktdatenbank der App steht ebenfalls unter der ODbL 1.0 und ist hier abrufbar: github.com/hallo18600-code/forma/blob/main/foods.json (Deutschland) und github.com/hallo18600-code/forma/tree/main/laender (andere Länder). Open Food Facts steht in keiner Verbindung zu dieser App. Angaben ohne Gewähr, sie können Fehler enthalten. Maßgeblich ist die Packung.")}
    ${li("Hinweis","Alle Angaben in der App sind allgemeine Richtwerte für gesunde Erwachsene und keine medizinische Beratung. Sie ersetzen keinen Arzt. Die App ist kein Medizinprodukt und dient nicht dazu, Krankheiten zu erkennen, zu behandeln, zu heilen oder zu verhindern. Nicht geeignet bei Essstörungen, in Schwangerschaft oder Stillzeit.")}
    ${li("Bewertungen","Die Scores sind eine Einschätzung der App nach eigenen Regeln aus den Nährwerten und Angaben auf der Packung. Sie sind kein Test und kein Urteil über einzelne Marken oder Hersteller. Fehler in Produktdaten oder Bewertungen bitte an die E-Mail oben melden, wir korrigieren sie.")}
    ${li("Künstliche Intelligenz","Scores, Rezepte, Coach-Tipps und Hautanalyse entstehen auf deinem Gerät nach festen Rechenregeln. Die App selbst enthält kein KI-System im Sinne der KI-Verordnung (EU) 2024/1689. Nur die freiwillige Spracheingabe nutzt die Spracherkennung deines Geräts oder Browsers.")}
    ${li("Sicherheitslücken","Hast du eine Sicherheitslücke gefunden, schreib bitte an die E-Mail oben. Wir kümmern uns zuerst darum.")}
    ${li("Haftung","Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei Verletzung von Leben, Körper oder Gesundheit sowie nach dem Produkthaftungsgesetz. Im Übrigen haften wir nur bei Verletzung wesentlicher Pflichten, begrenzt auf den vorhersehbaren, typischen Schaden.")}
    ${li("So rechnet die App","Grundumsatz nach der Mifflin-St-Jeor-Formel, mal Aktivitätsfaktor, plus Training nach MET-Werten. BMI-Einteilung nach WHO. Abnehmen je nach gewähltem Tempo mit ca. 0,25 bis 1 % des Körpergewichts pro Woche (voreingestellt 0,5 %), mit einer Obergrenze für das Defizit und nie unter 1.500 kcal (Männer) bzw. 1.200 kcal (Frauen). Liegt der eigene Bedarf schon darunter, rechnet die App mit Halten. Bei Untergewicht kein Defizit. Alles sind Schätzwerte, keine Messung.")}
    ${li("Fett und Kohlenhydrate","Der Fettanteil richtet sich nach deiner Ernährung: 28 % der Kalorien als Standard, 32 % bei Whole Foods, 40 % bei Primal, 50 % bei Animal-based. Bei Low Carb kommen rund 20 % aus Kohlenhydraten, der Rest aus Fett. Der EFSA-Richtwert für Fett liegt bei 20 bis 35 %. Primal liegt also bewusst darüber.")}
    ${li("Open-Source-Software","Barcode-Scanner: ZXing (© ZXing-Autoren), Apache License 2.0, apache.org/licenses/LICENSE-2.0. Quellcode: github.com/zxing-js/library. Darin enthalten: ts-custom-error (© 2019 Adrien Gibrat), MIT-Lizenz. Lizenztexte: github.com/hallo18600-code/forma/blob/main/vendor/zxing-LICENSE.txt. In der iPhone-App: Texterkennung capacitor-ocr (© Capgo), Mozilla Public License 2.0, Quellcode: github.com/Cap-go/capacitor-ocr. In den Handy-Apps: capacitor-health (© Capgo), Mozilla Public License 2.0, Quellcode: github.com/Cap-go/capacitor-health")}
    </div>${okBtn(inApp)}`;
}

// Wissenschaftliche Grundlagen (Apple 1.4.1: Quellen zu Gesundheitsangaben leicht auffindbar)
const QUELLEN=[
  ["Kalorienbedarf","Mifflin u. a. (1990), Am J Clin Nutr","https://doi.org/10.1093/ajcn/51.2.241"],
  ["Training (MET-Werte)","Herrmann u. a. (2024), Compendium of Physical Activities","https://doi.org/10.1016/j.jshs.2023.10.010"],
  ["Protein beim Krafttraining","Morton u. a. (2018), Br J Sports Med","https://doi.org/10.1136/bjsports-2017-097608"],
  ["Fettanteil (20 bis 35 %)","EFSA (2010), EFSA Journal 8(3):1461","https://doi.org/10.2903/j.efsa.2010.1461"],
  ["Stark verarbeitetes Essen","Hall u. a. (2019), Cell Metabolism","https://doi.org/10.1016/j.cmet.2019.05.008"],
  ["Nährstoff-Aussagen","Verordnung (EU) Nr. 432/2012, zugelassene Angaben","https://eur-lex.europa.eu/eli/reg/2012/432/oj/deu"],
  ["Nährwerte","Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut (2025), CC BY 4.0","https://blsdb.de"],
  ["Markenprodukte","Open Food Facts, ODbL 1.0","https://world.openfoodfacts.org"],
  ["Rezeptfotos","Pexels, freie Lizenz","https://www.pexels.com/license/"]
];
function quellenSheet(){ return `<h2>Quellen</h2><p class="sub">Darauf stützen sich die Rechnungen und Hinweise. Die App ersetzt keine ärztliche Beratung.</p>
    ${QUELLEN.map(([t,d,u])=>`<a class="li d-block" href="${u}" target="_blank" rel="noopener noreferrer"><b>${t}</b><div class="sub notr">${d} ↗</div></a>`).join("")}${okBtn(true)}`; }

// Datenschutzerklärung in kurzen Punkten (Apple verlangt den Text in der App UND als Link).
// Übersetzt in alle App-Sprachen (Art. 12 DSGVO: verständlich für die Nutzer), verbindlich ist die deutsche Fassung.
// de=true zeigt sie auch in anderen Sprachen auf Deutsch. Texte ändern → Übersetzungen in i18n/*.js mitändern.
function privacySheet(inApp=true,de=false){
  const li=rechtLi, app=inApp&&istStoreApp(), other=typeof LANG!=="undefined"&&LANG!=="de";
  const gmail=/@g(oogle)?mail\.com$/i.test(ANBIETER.mail), mic=inApp&&typeof state!=="undefined"&&state.profile&&state.profile.micOk;
  const webHosting="Die Web-Version liegt bei GitHub Pages (GitHub Inc., USA). Beim Laden speichert GitHub aus Sicherheitsgründen deine IP-Adresse in Server-Protokollen. Wie lange, regelt GitHub selbst. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (sicherer Betrieb). Die Übermittlung in die USA stützt sich auf das EU-US Data Privacy Framework (Angemessenheitsbeschluss, Art. 45 DSGVO).";
  const storeApp="Die App aus dem App Store bzw. Google Play bringt alle Dateien mit und lädt beim Öffnen nichts von einem Server. Beim Herunterladen und für Updates verarbeiten Apple bzw. Google Daten nach ihren eigenen Datenschutzerklärungen. Darauf haben wir keinen Einfluss.";
  return `${other?`${de?"":`<p class="sub">Übersetzung. Verbindlich ist die deutsche Fassung.</p>`}${inApp?`<button class="link" data-act="priv-de">${de?"Übersetzung anzeigen":"Deutsche Fassung anzeigen"}</button>`:""}`:""}<div${de?` class="notr" lang="de"`:""}><h2>Datenschutz</h2>
    ${li("Verantwortlich",`<span class="notr">${anbieterHtml()}<br>E-Mail: ${ANBIETER.mail}</span>`)}
    ${li("Nur auf deinem Gerät","Profil, Essen, Training, Gewicht, Schlaf, Hautbild und Routine speichert die App nur auf diesem Gerät. Kein Konto, kein eigener Server, keine Werbung, kein Tracking, keine Analyse-Tools.")}
    ${li("Gesundheitsdaten","Wir erhalten deine Angaben nicht und haben keinen Zugriff darauf. Sie verlassen dein Gerät nur, wenn du es selbst auslöst: wenn du einen Rückblick teilst, eine Datei exportierst oder die Spracheingabe nutzt.")}
    ${li("Teilen und Exportieren","Geteilte Bilder und exportierte Dateien können Gesundheitsdaten enthalten, zum Beispiel Gewicht, Schlaf oder Hautbild. Wohin sie gehen, entscheidest du. Bei den Empfängern, zum Beispiel sozialen Netzwerken, gelten deren Regeln.")}
    ${li("Sicherung deines Handys","Sicherst du dein Handy über iCloud oder Google, können die Daten der App darin enthalten sein. Das steuerst du in den Einstellungen deines Handys.")}
    ${li("Fortschrittsfotos","Fotos, die du hinzufügst, speichert die App verkleinert nur auf diesem Gerät. Sie werden nicht gesendet. Beim Sichern wählst du, ob sie mit in die Datei kommen. Die Datei ist nicht verschlüsselt. „Alles löschen“ entfernt die Fotos vom Gerät.")}
    ${li("Barcode-Suche","Fehlt ein Produkt in der eingebauten Liste, fragt die App die Barcode-Nummer bei Open Food Facts (openfoodfacts.org, Frankreich) ab. Gesendet werden nur die Nummer und, wie bei jeder Internet-Anfrage, deine IP-Adresse und technische Angaben zu deinem Browser. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (dir das gesuchte Produkt anzeigen).")}
    ${li("Kamera","Zum Scannen von Barcodes und für Fortschrittsfotos, wenn du eines aufnimmst. In der iPhone-App auch zum Lesen von Nährwerttabellen, direkt auf dem Gerät. Beim Scannen und Lesen wird kein Bild gespeichert. Es wird nichts gesendet.")}
    ${li("Apple Health / Health Connect","Nur in der App aus dem App Store bzw. Google Play und nur, wenn du es im Profil einschaltest: Die App liest dann Schritte, Schlaf und Gewicht und speichert sie nur auf diesem Gerät. Es wird nichts geschrieben und nichts gesendet. Ausschalten kannst du es jederzeit im Profil und in den Einstellungen deines Handys. Schon übernommene Werte bleiben, bis du sie löschst.</div><div class=\"sub\">Wir nutzen diese Daten nicht für Werbung, verkaufen sie nicht und geben sie nicht weiter. Für Health Connect halten wir die Google-Play-Richtlinie samt den Regeln zur eingeschränkten Nutzung (Limited Use) ein.")}
    ${li("Erinnerungen","Mitteilungen gibt es nur, wenn du sie einschaltest. Sie entstehen auf deinem Gerät, dafür wird nichts an einen Server gesendet.")}
    ${li("Dateien aus anderen Apps","Trainingsdaten aus anderen Apps und eigene Sicherungen liest die App nur auf deinem Gerät. Sie werden nicht hochgeladen.")}
    ${li("Spracheingabe","Nur wenn du „Sprechen“ tippst und vorher zugestimmt hast. Das Gesprochene verarbeitet die Spracherkennung deines Browsers bzw. Handys (z. B. Google oder Apple, eventuell auch in den USA) nach deren Regeln. Die App selbst speichert keine Aufnahme. Rechtsgrundlage: deine Einwilligung (Art. 6 Abs. 1 lit. a und Art. 9 Abs. 2 lit. a DSGVO). Widerrufen kannst du sie jederzeit in der App unter Profil → Datenschutz. Was bis dahin verarbeitet wurde, bleibt rechtmäßig.")}
    ${mic?`<button class="pill ghost w-full" data-act="mic-revoke">Einwilligung widerrufen</button>`:""}
    ${li("Kontakt per E-Mail","Schreibst du uns, nutzen wir deine E-Mail-Adresse und Nachricht nur für die Antwort (Art. 6 Abs. 1 lit. b bzw. f DSGVO) und löschen sie, wenn sie nicht mehr gebraucht werden."+(gmail?`</div><div class="sub">Unser Postfach liegt bei Google (Gmail). Google kann die Nachricht dabei auch in den USA verarbeiten.`:""))}
    ${li("Künstliche Intelligenz","Scores, Rezepte und Tipps rechnet die App nach festen Regeln auf deinem Gerät. Es gibt keine automatisierte Entscheidung mit rechtlicher Wirkung (Art. 22 DSGVO). Nur die freiwillige Spracheingabe nutzt die Spracherkennung deines Geräts oder Browsers.")}
    ${li("Speicher auf dem Gerät","Die App nutzt den Speicher deines Geräts (localStorage, IndexedDB und Offline-Dateien), weil sie sonst nicht funktioniert (§ 25 Abs. 2 Nr. 2 TDDDG). Deine Daten bleiben, bis du sie löschst oder dein Browser bzw. Handy den Speicher leert. Sichere sie deshalb ab und zu als Datei.")}
    ${app?li("App-Store-Version",storeApp):inApp?li("Hosting",webHosting):li("Web-Version",webHosting)+li("App-Store-Version",storeApp)}
    ${li("Exportieren und löschen","Profil → Daten exportieren. Profil → Alles löschen entfernt alles sofort und endgültig.")}
    ${li("Deine Rechte",`Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung und Datenübertragung (Art. 15–20 DSGVO). Schreib dafür an die E-Mail oben. Du kannst dich auch bei einer Aufsichtsbehörde beschweren, zum Beispiel beim Bayerischen Landesamt für Datenschutzaufsicht (lda.bayern.de) oder an deinem Wohnort.</div><div class="sub"><b>Widerspruch:</b> <span>Beruht eine Verarbeitung auf Art. 6 Abs. 1 lit. f DSGVO, kannst du aus Gründen deiner besonderen Situation jederzeit widersprechen (Art. 21 DSGVO).</span>`)}
    ${li("Alter","Die App ist nur für Erwachsene ab 18 Jahren gedacht.")}
    <p class="sub">Stand: Dezember 2026</p>
    </div>${okBtn(inApp)}`;
}
