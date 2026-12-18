# Skyscraper – Hochhäuser

Ein kindgerechtes **Skyscraper-/Hochhäuser-Logikrätsel** als Single-File-PWA:
Deutsch, offline spielbar, ohne Konten, Werbung oder Tracking.

**Live:** https://mayd1981.github.io/skyscraper/

## Regeln

In einem n×n-Gitter steht in jeder Zeile und jeder Spalte jede Zahl **1…n**
genau einmal. Die Zahlen am Rand (die „Augen“) zeigen, wie viele Häuser man
von dort sieht – ein höheres Haus verdeckt alle niedrigeren dahinter.

Beispiel: Eine Reihe mit den Höhen **1, 3, 2, 4** zeigt von links **3** Häuser
(1, 3, 4) und von rechts nur **1** (die 4 verdeckt alles dahinter).

- **60 Level** in drei Größen:
  - **Kleine Stadt** – 4×4, Level 1–20
  - **Große Stadt** – 5×5, Level 21–40
  - **Wolkenstadt** – 6×6, Level 41–60
- Jedes Level hat eine **eindeutige Lösung** und ist allein durch logisches
  Ausschließen ohne Raten lösbar.
- Alle vier Randzahl-Seiten sind immer vollständig sichtbar; Vorgaben sind mit
  einem Punkt markiert, in einer gedämpften Variante ihrer Zahlenfarbe eingefärbt
  und nicht änderbar.
- **Kein Timer, kein Game Over:** Die Zeit wird nur still gemessen und nach dem
  Sieg als Zeit/Bestzeit gezeigt. **Tipp**, **Zurück** und **Neu** sind jederzeit
  erlaubt und kosten keine Sterne.
- **Sterne** nach Größe: 4×4 = ★, 5×5 = ★★, 6×6 = ★★★ (einmal verdient bleibt
  verdient; insgesamt bis zu 120 ★).
- Level werden der Reihe nach freigespielt; jedes freigespielte Level bleibt
  jederzeit spielbar.

## Steuerung

- **Finger/Maus:** Feld antippen, dann eine Zahl in der Leiste darunter
  antippen – die Zahlen 1…n stehen dabei immer in **einer Reihe**, darunter
  **Löschen** (⌫) für eigene Zahlen.
- **Tastatur:** Pfeiltasten bewegen die Auswahl, Ziffern tragen die Zahl ein,
  `0`, `Backspace` oder `Entf` löschen, `Esc` schließt Hilfe/Levelauswahl.
- **Konflikte:** Doppelte Zahlen in Zeile/Spalte werden mit Rahmen und ⚠
  markiert; vollständige Zeilen/Spalten zeigen an den Randzahlen ✓ (passt) oder
  ⚠ (passt nicht). Nichts blockiert – das Kind kann in Ruhe korrigieren.
- **Tipp:** markiert eine Zelle und nennt die passende Zahl (ohne sie
  automatisch einzutragen); bei einer falsch ausgefüllten Zelle sagt der Tipp,
  dass dort noch etwas nicht stimmt.
- **Zurück/Neu:** bis zu 50 Schritte rückgängig; auch „Neu“ lässt sich per
  „Zurück“ wiederherstellen.
- **Levelauswahl:** drei Tabs für die Größen, Schloss für noch gesperrte Level,
  Sterne und Bestzeit für gelöste Level, „Weiter“ startet das nächste offene
  Level.
- **Entwürfe pro Level:** Jedes Level speichert seinen eigenen laufenden
  Versuch (Gitter + Zeit). Ein Wechsel in ein anderes Level löscht keinen
  Fortschritt; nach dem Sieg wird der Entwurf gelöscht.
- **10 Farbschemata:** Über den Farb-Button in der Kopfzeile öffnet sich die Theme-Auswahl: **Automatisch**, **Sonnenschein** (hell), **Mitternacht** (dunkel, Navy/Cyan wie SudokuMay), **Nachtblau** (dunkel, Nachtblau/Gold), **Glutnacht** (dunkel, Schwarz/warmes Orange), **Sonnenuntergang**, **Kinderspiel**, **Aqua-Grün**, **Hell und fruchtig** und **Blau & Limette**. Die Themen sind von den Farbkombinationen auf [visme.co/blog/de/farbkombinationen](https://visme.co/blog/de/farbkombinationen/) inspiriert (u. a. Exotische Orchideen, Schwarz und Hellorange); „Automatisch“ folgt dem System.
- **Barrierefrei:** Zahlen sind der primäre Träger (Farbe nur Begleitung),
  große Touchziele (≥ 44 px, auch 6×6 auf 320 px), Kontraste Text ≥ 4,5 : 1
  und Linien/UI ≥ 3 : 1, Fokusfalle in Overlays, Screenreader-Ansagen,
  `prefers-reduced-motion`, 320 px und 200 % Textgröße ohne horizontales
  Scrollen.

## Installation als PWA

Über die Live-Adresse öffnen und im Browser „Zum Startbildschirm hinzufügen“
bzw. „App installieren“ wählen. Danach ist die App offline spielbar; der
Service Worker lädt aktualisierte Dateien im Hintergrund nach.

Der direkte Aufruf per `file://` ist spielbar, aber **nicht installierbar**
(Service Worker/Manifest brauchen `http:` oder `https:`).

## Speicherung & Grenzen

- Alles bleibt lokal im Browser: `localStorage['skyscraper.v1']` enthält
  Fortschritt (Sterne, Bestzeiten), Entwürfe, Theme und Intro-Hinweis.
- Keine Konten, kein Server, keine Online-Bestenliste, kein Tracking, keine
  Werbung, keine In-App-Käufe.
- **Keine Musik/Soundeffekte** in v1.
- Kein Level-Editor, kein Teilen, keine täglichen Rätsel; die 60 Level sind der
  vollständige Umfang.
- Kaputte oder manipulierte Speicherdaten werden beim Laden defensiv bereinigt
  (ungültige Level/Drafts/Vorgaben werden verworfen).

## Technik & Projektstruktur

- `index.html` – das komplette Spiel (HTML + CSS + UI-JS inline) sowie der
  DOM-freie `CORE` (Regeln, Solver, Deduktions-Prüfung, Generator,
  Speicherlogik) und die 60 eingebetteten Level.
- `manifest.webmanifest`, `sw.js`, `version.js`, `icons/` – PWA-Sidecars.
- `tests/skyscraper-core.test.js` – Kernlogik, alle 60 Level (eindeutig &
  deduzierbar), Generator-Determinismus, Store/Hinweise.
- `tests/skyscraper-contrast.test.js` – Token-/Kontrastmatrix hell & dunkel.
- `tests/skyscraper-pwa.test.js` – Manifest/Icons/HTML/SW-Vertrag und
  Cache-Isolation (löscht nur eigene alte Caches).
- `tools/build-levels.js` – erzeugt alle 60 Level deterministisch neu und
  bettet sie zwischen den Markern in `index.html` ein.
- Browser-/Playwright-Tests liegen außerhalb des Repos im Temp-Ordner
  (`C:/Users/denni/AppData/Local/Temp/pw/`).

### Tests & Level neu erzeugen

```bash
node --test tests/*.test.js
node tools/build-levels.js   # schreibt 60 Level nach index.html (deterministisch)
```

`GENERATOR_VERSION = 1` im `CORE`; wird der Generator geändert, Version
hochzählen, Level neu erzeugen und alle Tests erneut laufen lassen.

### Versionierung & Deploy

- `version.js` ist die Versionsquelle (`self.SKYSCRAPER_VERSION`); die Fußzeile
  liest sie. Bei jeder Änderung an ausgelieferten Dateien Version hochzählen
  (z. B. `1.0.1`).
- `sw.js` nutzt `CACHE_PREFIX = "skyscraper-"` und Cache
  `skyscraper-<Version>`. Beim Aktivieren werden **nur eigene alte Caches**
  gelöscht; fremde Apps auf `mayd1981.github.io` bleiben offline verfügbar.
- Deployment: GitHub-Repo `mayd1981/skyscraper`, Branch `main`, GitHub Pages
  aus dem Root. Nach dem Push Version unter
  `https://mayd1981.github.io/skyscraper/version.js` prüfen und einen
  Live-Smoke-Test (Cache, Offline-Reload, keine Fehler) fahren.
