# Skyscraper – Hochhäuser-Logikrätsel für Kinder (Design)

Datum: 2026-12-18 · Status: Entwurf, wartet auf Freigabe · Repo: `mayd1981/skyscraper`

## Warum

Ein neues, ruhiges Logikspiel für die Kinder (6–10 Jahre) neben SudokuMay,
Flowmay und Helden-Ausbruch: **Skyscraper** (auch „Hochhäuser“ genannt). In
einem n×n-Gitter stehen Häuser der Höhen 1 bis n; jede Höhe kommt in jeder
Zeile und Spalte genau einmal vor. Die Zahlen am Rand zeigen, wie viele Häuser
man von dort aus sieht (ein höheres Haus verdeckt alle niedrigeren dahinter).
Geraten wird nicht – die Randzahlen und einige vorgegebene Häuser führen
logisch zur eindeutigen Lösung.

Es soll sofort verständlich, ruhig (kein Timer-Druck, kein Game Over),
offline installierbar, rein lokal und ohne Ablenkung spielbar sein. Die
Optik ist eine freundliche, bunte „Baustein“-Welt im Flowmay-Stil; keine
Comic-Geschichte, keine Figuren, keine Sounds in v1.

## Ziele / Nicht-Ziele / Anti-Ziele

**Ziele**
- 60 feste, deterministisch erzeugte Level in drei Größen:
  - **Kleine Stadt** (4×4): Level 1–20
  - **Große Stadt** (5×5): Level 21–40
  - **Wolkenstadt** (6×6): Level 41–60
- Jedes Level hat eine **eindeutige** Lösung; alle Randzahlen sind vollständig
  sichtbar (vier Seiten).
- Spielbar mit Finger, Maus und Tastatur; große Touch-Flächen (≥ 44 px, auch
  6×6 bei 320 px Breite), kein versehentliches Scrollen/Zoomen auf dem Brett.
- Kinderfreundliche Bedienung: Zahl ist der primäre Träger (nie nur Farbe);
  jede Zahl hat zusätzlich eine eigene Farbe; große Zahlenleiste; klare
  Konfliktmarkierung; freundliche Hinweise ohne Bestrafung.
- **Kein Timer-Druck, kein Game Over:** Zeit wird nur still gemessen und nach
  dem Sieg als Zeit/Bestzeit gezeigt. Hinweis, Zurück und Neu kosten keine
  Sterne und sind jederzeit erlaubt.
- Sterne als Fortschrittsmarkierung nach Größe: 4×4 = ★, 5×5 = ★★,
  6×6 = ★★★; einmal verdient bleibt verdient.
- Lokaler Fortschritt: Sterne, Bestzeit pro Level, aktueller Versuch wird
  gespeichert und nach Reload fortgesetzt.
- Levelauswahl mit drei Größen-Tabs, Schloss für noch nicht freigespielte
  Level, „Weiter“-Button; jedes freigespielte Level bleibt immer spielbar.
- Hell/Dunkel/Auto-Theme, warme weiche Optik, `prefers-reduced-motion`.
- Installierbare PWA wie SudokuMay/Flowmay/Helden-Ausbruch: Manifest,
  Service Worker, Icons, Offline-Betrieb, Versionsanzeige aus `version.js`.
- Barrierefrei: Kontraste Text ≥ 4,5 : 1, Linien/UI/Symbole ≥ 3 : 1,
  Fokus sichtbar, Fokusfalle in Overlays, Screenreader-Ansagen, 320 px und
  200 % Textgröße ohne horizontales Scrollen.

**Nicht-Ziele**
- Kein Server, keine Konten, keine Online-Bestenliste, keine Werbung, kein
  Tracking, keine In-App-Käufe.
- Kein Level-Editor, kein Teilen, keine täglichen Rätsel, keine Endlos-Level
  in v1 (die 60 Level sind der vollständige Umfang).
- Keine Musik/Soundeffekte in v1.
- Keine versteckten/weggelassenen Randzahlen (alle vier Seiten sind immer
  vollständig); keine Rätsel mit mehreren Lösungen.
- Kein Zeitlimit, kein Leben-/Fehlerzähler, keine Sperre nach Fehlern.
- Keine englische Oberfläche; UI und alle Texte auf Deutsch.

**Anti-Ziele (wären ein Fehlschlag)**
- Ein Kind wird durch Zeitdruck, Fehlermeldungen oder „Game Over“ verunsichert.
- Ein Level ist nicht eindeutig lösbar, hat falsche Randzahlen oder ist mit
  den sichtbaren Angaben nicht lösbar.
- Farben sind der einzige Unterschied zwischen Zahlen oder Zuständen.
- Ein Update löscht die Offline-Caches anderer Apps auf derselben Domain
  (`mayd1981.github.io`) – Lehre aus dem P1-Befund bei Helden-Ausbruch.
- Touch-Ziele, Kontraste oder 320-px-Layout werden nur „optisch“ zugesagt,
  aber nicht im Browser geprüft.

## Constraints

- **Ein-Datei-App:** `index.html` enthält HTML + CSS + JS inline; keine
  externen Bibliotheken, Schriften, Bilder oder Netzwerk-Requests. PWA-Dateien
  liegen daneben: `manifest.webmanifest`, `sw.js`, `version.js`, `icons/`.
- **Deutsche UI**, kurze kindgerechte Sätze; Zahlen und Symbole als
  nicht-farbliche Träger.
- **localStorage-Schlüssel:** `skyscraper.v1` (defensiv geparst, kaputte Daten
  werden ignoriert).
- **Versionierung:** `version.js` mit
  `self.SKYSCRAPER_VERSION = { v: "1.0.0", date: "2026-12-18" }`; bei jeder
  Änderung an ausgelieferten Dateien hochzählen. Fußzeile `#app-version`
  liest die Version (Fallback `v1.0.0`).
- **Service Worker:** `CACHE_PREFIX = "skyscraper-"`, Cache-Name
  `skyscraper-<Version>`; beim Aktivieren werden **nur eigene alte Caches**
  gelöscht (`k.indexOf(CACHE_PREFIX) === 0 && k !== VERSION`), fremde Caches
  bleiben erhalten. `skipWaiting` + `clients.claim`, Cache-first mit
  Hintergrund-Aktualisierung, Offline-Fallback auf gecachtes `index.html`.
- **GitHub Pages** aus `main`/Root: https://mayd1981.github.io/skyscraper/
  Repo-Anlage (`mayd1981/skyscraper`), Commits, Push, Pages-Aktivierung,
  Warten auf die Live-Version und Live-Smoke-Test sind **Teil des Auftrags**
  (wie bei den bisherigen Projekten); der GitHub-Zugang ist vorhanden.
- **Generator-Version:** `GENERATOR_VERSION = 1`; wird der Generator später
  geändert, hochzählen und alle 60 Level neu erzeugen (dokumentiert).
- **Tests:** Node-Tests im Repo (`node --test`), Browser-/Playwright-Tests
  außerhalb im Temp-Ordner `C:/Users/denni/AppData/Local/Temp/pw/` wie bei
  den bisherigen Projekten. Kein externes Test-Framework im Repo außer
  `node:test`; Playwright liegt nur im Temp-Setup.
- **Originalität:** eigene Gestaltung, eigene SVGs/CSS, eigener Generator und
  Solver; keine fremden Grafiken, Logos, Sounds oder Code. Der Begriff
  „Skyscraper/Hochhäuser“ für das klassische Zahlenrätsel ist generisch.

## Ansätze (entschieden)

### Spiel/Präsentation

1. **Bunte Bausteine im Flowmay-Stil (gewählt):** ruhige, farbenfrohe
   Zahlen-Optik, eine einzelne HTML-Datei mit Vanilla JS/CSS, PWA-Sidecars,
   keine Geschichte. Passt zu Kindern 6–10, bleibt leichtgewichtig und
   erweiterbar.
2. **Comic-Baustelle wie Helden-Ausbruch:** Leitfigur, Sprechblasen,
   Comic-Schrift, Erfolgs-Sound. Mehr Charme, aber deutlich mehr Artwork,
   eingebettete Assets und eine lautere, weniger ruhige Rätselatmosphäre.
   Bewusst nicht gewählt.
3. **Framework-PWA (React/Vite):** bessere Struktur für große Apps, bricht
   aber mit der Ein-Datei-Konvention, braucht Build-Toolchain und mehr
   Abhängigkeiten. Nicht gewählt.

### Rätselquelle und Umfang

- **Gewählt: 60 feste, deterministisch erzeugte und eingebettete Level.**
  Der Generator lebt als reine Kernfunktion im Spiel und wird beim Bau
  einmalig ausgeführt, um die Leveldaten (wie bei Helden-Ausbruch) in
  `index.html` einzubetten. Vorteile: sofortiger Start, garantiert
  eindeutige Lösungen, keine langsame Unikatsprüfung auf schwachen Handys,
  feste Fortschrittskurve, alle Level im Node-Test reproduzierbar.
- **Verworfen: Endlos-Generator zur Laufzeit.** Reizt wie Flowmay, birgt
  aber das Risiko langsamer/überraschend schwerer oder mehrdeutiger Rätsel
  auf Mobilgeräten; für ein Logikrätsel mit eindeutiger Lösung ist die
  vorab geprüfte, feste Sammlung robuster.
- **Verworfen: handgeschriebene Einzelrätsel.** Pflegeaufwand hoch, keine
  Determinismus-/Generator-Tests, schwieriger konsistente Schwierigkeit.

## Spielregeln & Bedienung

- Gitter n×n (n = 4, 5, 6). Ziel: jede Zelle mit einer Höhe 1…n füllen, so
  dass jede Zeile und jede Spalte jede Zahl genau einmal enthält **und** alle
  Randzahlen zur Sichtbarkeit passen.
- **Randzahlen:** oberhalb jeder Spalte (Blick von oben nach unten), unterhalb
  jeder Spalte (unten nach oben), links jeder Zeile (links nach rechts),
  rechts jeder Zeile (rechts nach links). Angezeigt wird die Zahl der
  sichtbaren Häuser von dieser Seite; ein höheres Haus verdeckt alle
  niedrigeren dahinter. Jede Randzahl sitzt in einem eigenen kleinen
  „Augen“-Chip mit Zahl; Screenreader-Label z. B. „Von links sichtbar: 3“.
- **Vorgegebene Häuser** sind nicht editierbar und optisch klar von
  selbst eingetragenen Zahlen unterscheidbar (z. B. gefüllte Fläche mit
  kleinem Schloss-/Fix-Punkt, keine Farbe allein).
- **Eingabe:**
  - Zelle antippen/klicken → Auswahl (Fokusrahmen).
  - Zahl 1…n auf der großen Zahlenleiste darunter antippen → trägt die Zahl
    ein (überschreibt eine eigene Zahl); Tastatur: Zifferntaste, `0`,
    `Backspace`/`Delete` löscht.
  - „Löschen“-Feld (Radierer-Symbol) in der Zahlenleiste löscht die gewählte
    eigene Zelle; bei leerer/vorgegebener Zelle deaktiviert.
  - Nach dem Eintragen bleibt die Zelle ausgewählt (kein automatischer
    Sprung), damit Kinder sofort korrigieren können.
  - Pfeiltasten bewegen die Auswahl; Enter/Leertaste wählt aus; Tippen auf
    eine vorgegebene Zelle zeigt einen kurzen Hinweis „Diese Zahl ist
    vorgegeben.“ und ändert nichts.
- **Konflikte (sanft, nie blockierend):**
  - Doppelte Zahl in derselben Zeile oder Spalte: beide betroffenen Zellen
    erhalten eine Warnung (Rahmen + ⚠-Symbol, nicht nur Farbe) und die
    Live-Region sagt z. B. „Doppelte 3 in Zeile 2.“; die Eingabe bleibt
    erlaubt.
  - Eine vollständig gefüllte Zeile/Spalte prüft ihre Randzahlen: passende
    Chips zeigen ein ✓ (nicht nur grün), nicht passende ein ⚠ (nicht nur
    rot); unvollständige Zeilen/Spalten bleiben neutral. Das hilft Kindern,
    ohne zu verraten, welche Zahl wo hingehört.
  - Sind alle Zellen gefüllt, aber das Gitter ist noch nicht gültig, gibt es
    keine Bestrafung: eine freundliche Meldung im Feedbackbereich sagt z. B.
    „Fast! Schau dir die markierten Stellen nochmal an.“ Markierte Konflikte
    und falsche Randzahlen bleiben sichtbar; das Kind kann weitermachen.
- **Sieg:** alle Zeilen/Spalten sind gültige Permutationen 1…n, alle
  Randzahlen passen und alle Vorgaben sind unverändert. Kurze freundliche
  Sieganimation (Sterne/Konfetti; bei `prefers-reduced-motion` sofort ohne
  Bewegung), danach Sieg-Overlay.
- **Hinweis („Tipp“):** ohne Abzug.
  - Gibt es eine falsch ausgefüllte eigene Zelle (weicht von der eindeutigen
    Lösung ab), wird die erste solche Zelle markiert und in einer Sprechblase
    erklärt: „Schau dir diese Zelle nochmal an – hier stimmt eine Zahl noch
    nicht.“ (keine neue Zahl verraten).
  - Sonst wird die erste leere Zelle markiert und die passende Zahl genannt
    („Hier gehört eine 4 hin.“); die passende Zahl in der Zahlenleiste wird
    hervorgehoben. Keine automatische Eintragung; das Kind tippt selbst.
  - Hinweis bleibt sichtbar, bis das Kind eine Eingabe macht oder eine andere
    Aktion auslöst; wird für Screenreader angesagt.
- **Zurück (Undo):** macht die letzte Zahlenänderung rückgängig (max. 50
  Schritte); auch ein „Neu“ lässt sich per Zurück zurückholen.
- **Neu:** löscht alle selbst eingetragenen Zahlen (Vorgaben bleiben), setzt
  die Auswahl auf die erste Zelle und ist per Zurück umkehrbar. Kein
  Bestätigungsdialog (kinderfreundlich, da umkehrbar), kein Sternabzug.
- **Buttons:** „Tipp“, „Zurück“, „Neu“ sind große, beschriftete Buttons mit
  Symbol; deaktivierte Zustände nutzen `aria-disabled` und `.noop` mit
  Opacity ≥ 0,7 (Kontrast ≥ 4,5 : 1 in hell und dunkel, getestet – Lehre aus
  dem P2-Befund bei Helden-Ausbruch).

## Level, Generator & Solver

### Datenformat der eingebetteten Level

Jedes Level-Objekt enthält mindestens:
- `lv` (1–60), `size` (4, 5 oder 6)
- `clues`: `{ top: [n Werte], right: [n Werte], bottom: [n Werte], left: [n Werte] }`, jeweils Werte 1…n; Konvention: `top` liest Spalte von Zeile 0 nach n−1, `bottom` umgekehrt, `left` Zeile von Spalte 0 nach n−1, `right` umgekehrt.
- `givens`: Liste `[index, wert]` (oder gleichwertig), alle konsistent mit der Lösung und ohne Konflikt.
- `solution`: flaches Array der Länge n·n mit der eindeutigen Lösung (für Hinweise und Tests; im UI nie direkt angezeigt/ausgegeben).

Die Leveldaten werden zwischen Markern (z. B.
`/* LEVELS_DATA_START */ … /* LEVELS_DATA_END */`) als `GENERATOR_LEVELS`
eingebettet, damit Tests Generator und eingebettete Daten vergleichen können.

### Generator (deterministisch, `GENERATOR_VERSION = 1`)

- Seed pro Level deterministisch aus Levelnummer und `GENERATOR_VERSION`
  (z. B. `mulberry32`), damit jedes Level auf jedem Gerät identisch ist.
- Lösung erzeugen: zufälliges lateinisches Quadrat der Ordnung n (permutierte
  Zeilen/Spalten bzw. Backtracking mit gemischten Kandidaten; jede gültige
  Permutationsbelegung ist eine gültige Lösung).
- Alle vier Randzahlen aus der Lösung berechnen.
- Givens hinzufügen: Start ohne Givens; mit dem Solver prüfen, ob die
  Randzahlen allein eindeutig sind. Falls nicht, zufällige Zellen aus der
  Lösung als Vorgaben ergänzen (in zufälliger Reihenfolge), bis die Lösung
  eindeutig ist. Ziel-Givens-Bereiche je Größe/Levelphase (Richtwerte, der
  Builder darf die genauen Grenzen innerhalb dieser Größenordnung feinjustieren):
  - 4×4: früh 5–6, mittel 3–4, später 1–2, Ende 0–1
  - 5×5: früh 7–8, mittel 5–6, später 3–4, Ende 0–2
  - 6×6: früh 9–10, mittel 7–8, später 5–6, Ende 0–3
- Liegt die nötige Givens-Zahl außerhalb des Zielbereichs, neuen Seed
  versuchen (deterministische Retry-Schleife mit Versuchszähler). Jedes
  erzeugte Level muss eindeutig lösbar sein; sonst weiter versuchen.
- Die Schwierigkeit wird überwiegend über Größe und Givens-Anzahl gesteuert;
  Schwierigkeitsgarantien über reine Lösungszeit werden nicht zugesagt.
- Der Generator ist reine Kernlogik (keine DOM-Abhängigkeit), wird über
  `CORE` exportiert und von Tests für alle 60 Level aufgerufen.

### Solver und Deduktions-Prüfung (kein Raten)

- **Backtracking-Solver:** `countSolutions(puzzle, grid, limit=2)` liefert die
  Anzahl bis `limit` und eine Lösung (Zeilen-/Spalten-Bitmasken, Givens und
  Randzahlen als Constraints); für die Unikatsprüfung genügt `limit=2`.
- **Deduktions-Solver ohne Backtracking (Akzeptanzkriterium):** „Geraten wird
  nicht“ ist wörtlich gemeint. Jedes Level muss allein durch schrittweises
  Ausschließen lösbar sein:
  - Kandidatenmengen je Zelle aus Zeile/Spalte und Vorgaben;
  - Zeilen-/Spalten-AllDifferent (Naked Singles, Hidden Singles);
  - Sichtbarkeitsregeln der Randzahlen (u. a. Randzahl 1 ⇒ höchstes Haus an
    der Kante, Randzahl n ⇒ aufsteigend 1…n von der Kante);
  - Zeilen-/Spalten-Permutationskonsistenz: alle n! Permutationen (höchstens
    720 bei n = 6), die zu Givens, aktuellen Kandidaten und beiden
    Randzahlen passen, einschränken; Werte, die in keiner mehr vorkommen,
    werden gestrichen; eindeutige Zellen werden gesetzt. Wiederholen bis
    Fixpunkt.
  - Der Deduktions-Solver darf **nicht** raten/backtracken. Löst er ein Level
    nicht vollständig, wird der Seed verworfen und neu erzeugt.
- **Generator-Akzeptanz:** eindeutige Lösung **und** vollständig durch
  Deduktion lösbar; Givens-Zielbereich eingehalten.
- **Tests:** `deduce(level)` löst jedes der 60 Level vollständig; die
  Deduktionsschritte stehen im Einklang mit der eindeutigen Lösung.
- `hint` nutzt die gespeicherte eindeutige Lösung (siehe Spielregeln), nicht
  den Solver auf dem aktuellen (evtl. falschen) Gitter.
- Performance-Ziel: alle 60 Level im Node-Test in wenigen Sekunden erzeugbar
  und prüfbar; Laufzeit im Spiel nur für Hinweis-/Siegprüfung (Millisekunden).

## Sterne, Zeit & lokaler Fortschritt

- **Sterne:** 4×4-Level geben ★, 5×5-Level ★★, 6×6-Level ★★★. Ein gelöstes
  Level behält seine Sterne; erneutes Spielen ändert nichts nach unten.
  Hinweis/Undo/Reset kosten keine Sterne. Gesamtsterne = Summe der Sterne
  gelöster Level (max. 120).
- **Zeit:** still gemessen ab Levelstart; pausiert, solange ein Overlay
  offen ist oder der Tab verborgen ist; nirgends während des Spiels sichtbar.
  Erst im Sieg-Overlay und als Bestzeit in der Levelauswahl sichtbar
  (`m:ss`). Bestzeit = Minimum über alle Lösungen eines Levels.
- **Fortschritt/Speicher (`localStorage['skyscraper.v1']`):**
  ```json
  {
    "version": 1,
    "levels": { "1": { "stars": 1, "bestTime": 42 } },
    "drafts": {
      "7": { "grid": [0,0,4,0,...], "elapsed": 23 }
    },
    "theme": "auto",
    "introSeen": true
  }
  ```
  - `levels`: gelöste Level mit Sternen und Bestzeit (keine Einträge für
    ungelöste Level).
  - `drafts`: laufende Versuche **pro Level** (Schlüssel = Levelnummer), damit
    ein Wechsel in die Levelauswahl und in ein anderes Level den Fortschritt
    nicht verliert. Jeder Eintrag enthält Gitter (0 = leer, Vorgaben
    inklusive) und verstrichene Sekunden. Beim Laden defensiv prüfen: Level
    existiert und ist freigespielt, Gitterwerte 0…n, Vorgaben unverändert,
    `elapsed` endlich und ≥ 0; ungültige Einträge werden verworfen. Beim
    Start eines Levels wird ein vorhandener Draft wiederhergestellt; nach dem
    Sieg wird der Draft dieses Levels gelöscht.
  - `theme`: `"auto" | "light" | "dark"`.
  - `introSeen`: Erste-Hilfe-Overlay schon gezeigt.
  - Bei jedem Zug/Undo/Neu und beim Verlassen eines Levels wird der Draft
    gespeichert; nach dem Sieg wird der Draft dieses Levels geleert.
- **Freischaltung:** Level 1 ist offen; Level k+1 wird freigespielt, sobald
  Level k gelöst ist. Gesperrte Level sind sichtbar (Schloss-Symbol), aber
  nicht startbar; jedes freigespielte Level bleibt jederzeit spielbar.
- **Levelauswahl-Overlay:** drei Tabs „Kleine Stadt 4×4“, „Große Stadt 5×5“,
  „Wolkenstadt 6×6“; Raster der 20 Level je Tab mit Levelnummer, Schloss
  oder Sternen (nach Größe) und Bestzeit (falls vorhanden); Kopf „X/60
  gelöst · Y ★“; Button „Weiter“ startet das nächste unsolved/freigespielte
  Level bzw. den nächsten freigeschalteten Kandidaten; Tab startet beim
  aktuellen Level. Escape schließt; Fokusfalle; Fokus zurück.
- **Sieg-Overlay:** „GESCHAFFT!“, Sterne der Größe, „Zeit: m:ss“ und
  „Neue Bestzeit!“ (nur bei Verbesserung), Buttons „Weiter“ (primär),
  „Nochmal“, „Level“. Nach Level 60: „ALLE 60 GESCHAFFT!“ mit Gesamtsternen
  und Buttons „Level“, „Nochmal“; kein Auto-Weiter.
- **Race-Schutz (Lehre aus Helden-Ausbruch P2):** Während der kurzen
  Sieganimation (ca. 300–520 ms) sind „Level“/„Hilfe“ gesperrt
  (`aria-disabled` + Guard); das Timeout prüft vor dem Öffnen des
  Sieg-Overlays `!overlayEl.hidden` und verwirft veraltete Zeitgeber, damit
  kein geöffnetes Overlay überschrieben wird und kein Sieg-Overlay verloren
  geht.

## Optik, Themes & Barrierefreiheit

- **Look:** warme, freundliche „Stadt aus Bausteinen“-Optik; weiche
  abgerundete Kacheln, große klare Zahlen, dezente Schatten, keine Comic-
  Schrift, keine externen Fonts (System-Sans-Stack mit guter Rundung).
  Eigene Inline-SVGs für App-Icon, Augensymbol der Randzahlen, Schloss,
  Warnsymbol, Radierer; keine Emoji-Abhängigkeit für zentrale Bedeutung
  (Emoji dürfen ergänzen, müssen aber nicht allein tragen).
- **Farben der Zahlen 1–6:** sechs klar unterscheidbare, freundliche Farben
  mit dunkler/satter Schrift bzw. heller Schrift je Theme; jede Zahl ist
  zusätzlich als Ziffer und in der Zahlenleiste beschriftet (Farbe nie
  alleiniger Träger). Kontraste: Zahlen auf Kacheln ≥ 4,5 : 1, Kacheln/
  Linien/Fokusring gegen Nachbarflächen ≥ 3 : 1, Text ≥ 4,5 : 1.
- **Themes:** Hell (warmes Creme wie Flowmay) und Dunkel; Standard `auto`
  folgt `prefers-color-scheme`, Umschalter in der Kopfzeile (Sonne/Mond/Auto
  mit Label), Theme in `localStorage`; `data-theme="light|dark"` am
  `<html>`, `theme-color`-Meta wird aktualisiert. Beide Themes werden mit
  Kontrastmatrix und axe geprüft.
- **Layout:** Kopfzeile mit Marke/Icon, Levelbezeichnung („Level 3 · 4×4“),
  Gesamtsternen und Buttons „Level“, „Hilfe“ (Tooltip/aria), Theme; darunter
  das Brett mit Randzahlen und die Zahlenleiste, darunter „Tipp“, „Zurück“,
  „Neu“ und eine Feedback-/Sprechblasen-Zeile; Footer mit Version.
  - Brettmaß: Randspalten schmal, aber lesbar; Zellen quadratisch und
    mindestens 44×44 px. Bei 320 px Breite muss auch ein 6×6-Brett inklusive
    beider Randzahl-Spalten ohne horizontales Scrollen passen (z. B. knapper
    Außenabstand, 0–1 px Zellabstand, ca. 20 px Randspalten); Zielgröße auf
    größeren Bildschirmen maximal ca. 420–440 px Brettbreite.
  - Zahlenleiste: große Buttons (≥ 48 px hoch, ≥ 44 px breit), je nach
    Platzerfordernis 4 Spalten (n=4) oder 3 Spalten (n=5/6, zweite Reihe
    ggf. linksbündig) plus „Löschen“; bei 320 px und 200 % Textgröße kein
    Überlauf.
- **Overlays:** Intro/Hilfe, Levelauswahl, Sieg; `#overlay` liegt außerhalb
  von `#app`, `#app` wird `inert`, Fokus wird gefangen (Tab/Shift+Tab),
  Escape schließt Hilfe/Levelauswahl (nicht Sieg), Fokus kehrt zum Auslöser
  zurück. Overlays scrollen intern bei 200 % Textgröße.
- **Erste Hilfe / Intro:** Beim ersten Start erscheint „So spielst du
  Skyscraper“ mit einem visuellen Beispiel (vier Häuser in einer Reihe,
  z. B. Höhen 1, 3, 2, 4; von links 3 sichtbar, von rechts 1), kurzen Sätzen,
  Bedienhinweisen (tippen, Zahl wählen, Radierer, Tipp) und Button
  „Los geht's“; danach nie automatisch wieder, aber über „?“ jederzeit
  erreichbar. Das Intro setzt `introSeen: true`.
- **Barrierefreiheit im Detail:**
  - Brett als `role="grid"` mit `row`/`gridcell`-Struktur; Zellen mit
    `aria-label` („Zeile 2, Spalte 3, leer“ / „…, 4“ / „…, vorgegeben“ /
    „…, doppelt“); Roving-Tabindex, Pfeiltasten, Ziffern, `0`/Backspace/
    Delete.
  - Randzahlen mit Screenreader-Label (Richtung + Zahl), nicht fokussierbar,
    aber im Hilfetext erklärt; sichtbare Richtungs-/Augensymbole.
  - Live-Region (`aria-live="polite"`) für Konflikte, Hinweise, Sieg;
    Fokus nach Overlay-Schließen zurück; `aria-disabled` statt `disabled`,
    wo Buttons optisch gedimmt aber fokussierbar bleiben sollen (Kontrast
    trotz `.noop` ≥ 4,5 : 1).
  - `prefers-reduced-motion`: keine Pulse/Konfetti/Bewegung; Zustände
    statisch über Rahmen/Symbole.
  - Keine horizontale Scrollleiste bei 320 px und 200 % Textzoom; Touchziele
    ≥ 44 px (Brettzellen, Buttons, Tabs, Levelknöpfe); Fokusring ≥ 3 : 1.

## PWA, Repo & Dateien

- **Repo:** `mayd1981/skyscraper` (neu), Branch `main`, GitHub Pages aus
  `main`/Root → https://mayd1981.github.io/skyscraper/
- **Dateien:**
  - `index.html` (Spiel, inline CSS/JS, eingebettete Level, `<script src="version.js"></script>` davor)
  - `manifest.webmanifest` (`name: "Skyscraper – Hochhäuser"`,
    `short_name: "Skyscraper"`, `lang: "de"`, `start_url: "./"`,
    `scope: "./"`, `display: "standalone"`, Hintergrund-/Theme-Farben passend
    zum hellen Theme, Icons: `icon.svg`, `icon-192.png`, `icon-512.png`,
    `icon-maskable-512.png`)
  - `sw.js` (Prefix-Scope wie oben; `FILES` = `./`, `./index.html`,
    `./manifest.webmanifest`, `./version.js`, vier Icons; Cache-first +
    Hintergrund-Update; Offline-Fallback)
  - `version.js` (`SKYSCRAPER_VERSION` 1.0.0)
  - `icons/` (4 Dateien; PNGs per Headless-Chromium-Screenshot aus eigenem
    SVG erzeugt wie bei Helden-Ausbruch)
  - `README.md` (deutsch: Beschreibung, Live-Link, Regeln, Installation,
    Steuerung, Themes, Tests, Versionierungs-/Deploy-Hinweis)
  - `tests/skyscraper-core.test.js`, `tests/skyscraper-contrast.test.js`,
    `tests/skyscraper-pwa.test.js`
  - `docs/superpowers/specs/2026-12-18-skyscraper-design.md` (dieses Dokument)
- **PWA-Registrierung:** nur unter `http:`/`https:` (nicht `file://`), nach
  `load`; `file://` ist spielbar, aber nicht installierbar (im README
  dokumentiert).
- **Deploy-Ablauf:** Version bumpen, Tests grün, committen, `git push`,
  GitHub Pages abwarten (Version per `curl` pollen), live mit Browser prüfen
  (Version, Cache-Name, Offline-Reload, Installation).

## Testplan

**Node-Tests im Repo (`node --test tests/*.test.js`)**
- Kern: Levelstruktur (60 Level, Größen 20/20/20, Wertebereiche); alle
  Randzahlen korrekt aus der Lösung berechnet; Givens konsistent; Solver
  findet genau 1 Lösung für jedes Level; `GENERATOR_VERSION = 1`; alle 60
  Level deterministisch generiert == eingebettet (Vollschleife, keine
  Stichprobe); Hinweislogik (leere Zelle, falsche Zelle, korrekte Zelle);
  Konflikt-/Siegprüfung; Sterne nach Größe; `recordResult` (Bestzeit nur
  Minimum, Sterne bleiben); `sanitizeStore` (kaputte/ungültige Daten,
  Vorgaben-Manipulation, unerlaubte Level); Fortschritt/Freischaltung;
  Einzeldatei-/Offline-Prüfung (keine externen URLs, kein `eval`,
  `setInterval`, keine Fremd-Requests).
- Kontrast: Token-Präsenz Light/Dark; Matrix Text/BG, UI/Linien, Fokus;
  Zahlenpalette auf Kacheln; Randzahl-Chips; `.noop`-Opacity-Komposition
  ≥ 4,5 : 1 in beiden Themes (analog Helden-Test).
- PWA: Manifest-Felder, Icons existieren mit PNG-Signatur, HTML-Links,
  SW-Konfiguration (Prefix, FILES, Version); **Cache-Isolationstest** per
  VM-geladenem `sw.js`: alter eigener Cache wird gelöscht, aktueller eigener
  und fremde Caches (`flowmay-*`, `sudokumay-*`, `heldenausbruch-*`, fremde
  App) bleiben erhalten.

**Browser-/Playwright-Tests (temp, außerhalb des Repos)**
- Spielbarkeit: je ein Level pro Größe per Klick und per Tastatur lösen;
  Randzahlen-/Konfliktfeedback; Hinweis (leer + falsch); Undo; Neu inkl.
  Undo von Neu; Vorgaben nicht editierbar.
- Fortschritt: Reload stellt Versuch wieder her; Sieg speichert Sterne/
  Bestzeit; Levelauswahl-Tabs, Schloss, Freischaltung, „Weiter“; Sieg-Overlay-
  Race (Klick auf Level/Hilfe während Animation); Intro nur einmal,
  Hilfe erreichbar; Theme-Umschalter.
- Barrierefreiheit: axe light/dark auf Intro, Spiel, Levelauswahl, Hilfe,
  Sieg (0 Violations); 320 px + 200 % ohne horizontales Scrollen; 6×6-Zelle
  und Buttons ≥ 44 px bei 320 px; Fokusfalle/Fokus-Rückgabe; reduced motion;
  Kontrast-Check der tatsächlichen gerenderten Zustände.
- PWA: lokaler SW/Cache/Offline-Reload, Manifest-/Installability-Check
  (nur `in-incognito`), Cache-Isolation in echtem Browser; Live-Smoke nach
  Deploy (Version, Cache `skyscraper-1.0.0`, Offline-Reload, keine
  Page-Errors).

## Was der Builder entscheidet

- Konkrete Hex-Werte der Hell-/Dunkel-Tokens und der sechs Zahlenfarben
  (innerhalb der Kontrastvorgaben; Kontrasttests müssen grün sein).
- Genaue Form/SVG-Details von App-Icon, Augensymbol, Schloss/Warnung,
  Radierer und Intro-Beispiel; Layout-Feinheiten (Abstände, Border-Radien,
  Schatten, responsive Brettbreiten) innerhalb der 320-px-/44-px-Vorgaben.
- Genaue Givens-Zielbereiche/Retry-Grenzen des Generators innerhalb der
  genannten Größenordnung, kompaktes JSON-Format der eingebetteten Level.
- Implementierungsdetails von Solver/Backtracking, Historie (max. 50),
  Fokus-Roving und Live-Region-Formulierungen.
- Reihenfolge der Arbeitsschritte/Commits und die genaue Aufteilung der
  Node-/Browser-Tests; das Design legt Umfang und Akzeptanzkriterien fest.
- Ob zusätzlich eine kleine Sieg-Zeitformatierung/Hilfetexte variiert werden
  – solange alle Regeln, Kontraste und Kinderfreundlichkeit erhalten bleiben.
