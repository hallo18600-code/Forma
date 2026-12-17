// Rechtstexte (Impressum + Datenschutz) – EINE Quelle für die App und für die Webseiten
// impressum.html / datenschutz.html (die brauchen Apple und Google als Link).
// Anbieter-Angaben hier zentral pflegen.
// strasse/ort: KEINE Wohnadresse eintragen. Sobald es eine Adresse von einem Impressum-Service gibt,
// hier eintragen (z. B. strasse:"c/o Firma XY, Musterstr. 1", ort:"12345 Stadt"). Leere Felder werden nicht angezeigt.
// Anbieter = Sebastian Spieß (Store-Konten, Impressum, Haftung). Simon Spieß entwickelt die App (nur Nennung, siehe ENTWICKLER).
const ANBIETER={ name:"Sebastian Spieß", strasse:"", ort:"", land:"Deutschland", mail:"health.maxxing10@gmail.com" };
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
    ${li("Kontakt","E-Mail: "+ANBIETER.mail)}
    ${li("Verantwortlich für den Inhalt",ANBIETER.name+(ANBIETER.strasse?", Anschrift wie oben":""))}
    ${li("Entwicklung",ENTWICKLER)}
    ${li("Nährwerte von Grundnahrungsmitteln und Gerichten","Aus dem Bundeslebensmittelschlüssel (BLS) 4.0: Max Rubner-Institut (2025), Deutsche Nährstoffdatenbank, Lizenz CC BY 4.0 (creativecommons.org/licenses/by/4.0/deed.de), blsdb.de. Es ist eine Auswahl, die Werte sind gerundet, Salz und Nährstoffe teils in andere Einheiten umgerechnet. Das Max Rubner-Institut steht in keiner Verbindung zu dieser App.")}
    ${li("Produktdaten","Markenprodukte aus Open Food Facts (© Open Food Facts-Mitwirkende, Lizenz ODbL 1.0, opendatacommons.org/licenses/odbl/1-0, openfoodfacts.org). Die daraus abgeleitete Produktdatenbank der App steht ebenfalls unter der ODbL 1.0 und ist hier abrufbar: github.com/hallo18600-code/forma/blob/main/foods.json. Open Food Facts steht in keiner Verbindung zu dieser App. Angaben ohne Gewähr, sie können Fehler enthalten. Maßgeblich ist die Packung.")}
    ${li("Hinweis","Alle Angaben in der App sind allgemeine Richtwerte für gesunde Erwachsene und keine medizinische Beratung. Sie ersetzen keinen Arzt. Nicht geeignet bei Essstörungen, in Schwangerschaft oder Stillzeit.")}
    ${li("Bewertungen","Die Scores sind eine Einschätzung der App nach eigenen Regeln aus den Nährwerten und Angaben auf der Packung. Sie sind kein Test und kein Urteil über einzelne Marken oder Hersteller. Fehler in Produktdaten oder Bewertungen bitte an die E-Mail oben melden, wir korrigieren sie.")}
    ${li("Haftung","Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei Verletzung von Leben, Körper oder Gesundheit sowie nach dem Produkthaftungsgesetz. Im Übrigen haften wir nur bei Verletzung wesentlicher Pflichten, begrenzt auf den vorhersehbaren, typischen Schaden.")}
    ${li("So rechnet die App","Grundumsatz nach der Mifflin-St-Jeor-Formel, mal Aktivitätsfaktor, plus Training nach MET-Werten. BMI-Einteilung nach WHO. Abnehmen je nach gewähltem Tempo mit ca. 0,25 bis 1 % des Körpergewichts pro Woche (voreingestellt 0,5 %), mit einer Obergrenze für das Defizit und nie unter 1.500 kcal (Männer) bzw. 1.200 kcal (Frauen). Liegt der eigene Bedarf schon darunter, rechnet die App mit Halten. Bei Untergewicht kein Defizit. Alles sind Schätzwerte, keine Messung.")}
    ${li("Open-Source-Software","Barcode-Scanner: ZXing (© ZXing-Autoren), Apache License 2.0, apache.org/licenses/LICENSE-2.0. Quellcode: github.com/zxing-js/library")}
    </div>${okBtn(inApp)}`;
}

// Wissenschaftliche Grundlagen (Apple 1.4.1: Quellen zu Gesundheitsangaben leicht auffindbar)
const QUELLEN=[
  ["Kalorienbedarf","Mifflin u. a. (1990), Am J Clin Nutr","https://doi.org/10.1093/ajcn/51.2.241"],
  ["Training (MET-Werte)","Herrmann u. a. (2024), Compendium of Physical Activities","https://doi.org/10.1016/j.jshs.2023.10.010"],
  ["Protein beim Krafttraining","Morton u. a. (2018), Br J Sports Med","https://doi.org/10.1136/bjsports-2017-097608"],
  ["Stark verarbeitetes Essen","Hall u. a. (2019), Cell Metabolism","https://doi.org/10.1016/j.cmet.2019.05.008"],
  ["Nährstoff-Aussagen","Verordnung (EU) Nr. 432/2012, zugelassene Angaben","https://eur-lex.europa.eu/eli/reg/2012/432/oj/deu"],
  ["Nährwerte","Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut (2025), CC BY 4.0","https://blsdb.de"],
  ["Markenprodukte","Open Food Facts, ODbL 1.0","https://world.openfoodfacts.org"],
  ["Rezeptfotos","Pexels, freie Lizenz","https://www.pexels.com/license/"]
];
function quellenSheet(){ return `<h2>Quellen</h2><p class="sub">Darauf stützen sich die Rechnungen und Hinweise. Die App ersetzt keine ärztliche Beratung.</p>
    ${QUELLEN.map(([t,d,u])=>`<a class="li d-block" href="${u}" target="_blank" rel="noopener noreferrer"><b>${t}</b><div class="sub notr">${d} ↗</div></a>`).join("")}${okBtn(true)}`; }

// Datenschutzerklärung in kurzen Punkten (Apple verlangt den Text in der App UND als Link)
function privacySheet(inApp=true){
  const li=rechtLi, app=inApp&&istStoreApp();
  const webHosting="Die Web-Version liegt bei GitHub Pages (GitHub Inc., USA). Beim Laden speichert GitHub technisch nötige Daten wie die IP-Adresse kurz in Server-Protokollen. Der Barcode-Scanner ist in der App enthalten und lädt nichts von fremden Servern. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (sicherer Betrieb). Die Übermittlung in die USA stützt sich auf das EU-US Data Privacy Framework (Angemessenheitsbeschluss, Art. 45 DSGVO). Wie lange GitHub die Protokolle speichert, regelt GitHub selbst.";
  const storeApp="Die App aus dem App Store bzw. Google Play bringt alle Dateien mit und lädt beim Öffnen nichts von einem Server. Beim Herunterladen und für Updates verarbeiten Apple bzw. Google Daten nach ihren eigenen Datenschutzerklärungen; darauf haben wir keinen Einfluss.";
  // Rechtstext bleibt vollständig deutsch (verbindliche Fassung), statt halb übersetzt
  return (typeof LANG!=="undefined"&&LANG!=="de"?`<p class="sub">Legal text in German (binding version).</p>`:"")+`<div class="notr"><h2>Datenschutz</h2>
    ${li("Verantwortlich",anbieterHtml()+"<br>E-Mail: "+ANBIETER.mail)}
    ${li("Nur auf deinem Gerät","Profil, Essen, Training, Gewicht und Routine speichert die App nur auf diesem Gerät. Kein Konto, kein eigener Server, keine Werbung, kein Tracking, keine Analyse-Tools.")}
    ${li("Gesundheitsdaten","Angaben wie Gewicht, Essen, Schlaf oder Haut verlassen dein Gerät nicht. Einzige Ausnahme: Wenn du die Spracheingabe nutzt, verarbeitet die Spracherkennung deines Geräts das Gesprochene (siehe „Sprache“). Wir selbst haben keinen Zugriff auf deine Daten.")}
    ${li("Fortschrittsfotos","Fotos, die du hinzufügst, speichert die App verkleinert nur auf diesem Gerät. Sie werden nicht gesendet und sind nicht in der Datensicherung. „Alles löschen“ entfernt auch sie.")}
    ${li("Barcode-Suche","Fehlt ein Produkt in der eingebauten Liste, fragt die App die Barcode-Nummer bei Open Food Facts (openfoodfacts.org, Frankreich) ab. Gesendet wird nur die Nummer und, wie bei jeder Internet-Anfrage, deine IP-Adresse. Die App speichert dabei nichts über dich. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (Funktion der App auf deinen Wunsch).")}
    ${li("Kamera","Zum Scannen von Barcodes und für Fortschrittsfotos, wenn du eines aufnimmst. Beim Scannen wird kein Bild gespeichert. Es wird nichts gesendet.")}
    ${li("Apple Health / Health Connect","Nur in der App aus dem App Store bzw. Google Play und nur, wenn du es im Profil einschaltest: Die App liest dann Schritte, Schlaf und Gewicht aus Apple Health bzw. Health Connect und speichert sie nur auf diesem Gerät. Es wird nichts geschrieben und nichts gesendet. Ausschalten kannst du es jederzeit im Profil und in den Einstellungen deines Handys.")}
    ${li("Erinnerungen","Mitteilungen gibt es nur, wenn du sie einschaltest. Sie entstehen auf deinem Gerät, dafür wird nichts an einen Server gesendet.")}
    ${li("Dateien aus anderen Apps","Trainingsdaten aus anderen Apps und eigene Sicherungen liest die App nur auf deinem Gerät. Sie werden nicht hochgeladen.")}
    ${li("Sprache","Nur wenn du „Sprechen“ tippst. Die Erkennung übernimmt die Spracherkennung deines Browsers bzw. Handys (z. B. Google oder Apple, ggf. auch in den USA). Vor der ersten Nutzung fragt die App nach deiner Einwilligung. Die App selbst speichert keine Aufnahme. Rechtsgrundlage: deine Einwilligung (Art. 6 Abs. 1 lit. a und Art. 9 Abs. 2 lit. a DSGVO). Widerrufen kannst du sie jederzeit, indem du die Spracheingabe nicht mehr nutzt und der App den Mikrofon-Zugriff entziehst.")}
    ${li("Kontakt per E-Mail","Schreibst du uns, verarbeiten wir deine E-Mail-Adresse und Nachricht nur zur Beantwortung (Art. 6 Abs. 1 lit. b bzw. f DSGVO) und löschen sie, wenn sie nicht mehr gebraucht werden.")}
    ${li("Speicher auf dem Gerät","Die App nutzt den lokalen Speicher deines Geräts (z. B. localStorage, IndexedDB), weil sie sonst nicht funktioniert (§ 25 Abs. 2 Nr. 2 TDDDG). Die Daten bleiben, bis du sie löschst.")}
    ${app?li("App-Store-Version",storeApp):inApp?li("Hosting",webHosting):li("Web-Version",webHosting)+li("App-Store-Version",storeApp)}
    ${li("Exportieren und löschen","Profil → Daten exportieren. Profil → Alles löschen entfernt alles sofort und endgültig.")}
    ${li("Deine Rechte","Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragung und Widerspruch. Eine Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen. Schreib dafür an die E-Mail oben. Du kannst dich auch beim Bayerischen Landesamt für Datenschutzaufsicht (lda.bayern.de) beschweren.")}
    ${li("Alter","Die App ist nur für Erwachsene ab 18 Jahren gedacht.")}
    <p class="sub">Stand: Dezember 2026</p>
    </div>${okBtn(inApp)}`;
}
