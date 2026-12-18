# Skyscraper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein kindgerechtes Skyscraper-/Hochhäuser-Logikrätsel als Single-File-PWA mit 60 eindeutigen, ohne Raten lösbaren Leveln, drei Größen, lokalem Fortschritt, Barrierefreiheit und GitHub-Pages-Deploy.

**Architecture:** Eine `index.html` enthält HTML/CSS/UI-JS inline sowie einen reinen, DOM-freien `CORE` (Regeln, Solver, Deduktion, Generator, Store-Logik, eingebettete Leveldaten). PWA-Sidecars (`manifest.webmanifest`, `sw.js`, `version.js`, `icons/`) liegen daneben; Node-Tests prüfen Kern, Kontraste und PWA-Vertrag, Playwright-Tests laufen außerhalb im Temp-Ordner.

**Tech Stack:** Vanilla HTML/CSS/JS (keine Bibliotheken, keine externen Requests), Node `node:test`, Playwright nur im Temp-Testordner, Service Worker + Manifest + lokale SVG/PNG-Icons.

**Spec:** `docs/superpowers/specs/2026-12-18-skyscraper-design.md`

## Global Constraints

- Ein-Datei-App: `index.html` mit inline HTML+CSS+JS; keine externen Schriften/Bilder/Bibliotheken/Requests; PWA-Dateien daneben.
- Deutsche UI, kindgerechte kurze Texte; Zahlen/Symbole tragen Bedeutung, nie Farbe allein.
- `localStorage['skyscraper.v1']`; defensive Verarbeitung kaputter Daten.
- Version `1.0.0` in `version.js` (`self.SKYSCRAPER_VERSION = { v: "1.0.0", date: "2026-12-18" }`), Fußzeile `#app-version`; bei jeder Änderung an ausgelieferten Dateien nach Deploy hochzählen.
- Service Worker: `CACHE_PREFIX = "skyscraper-"`, Cache `skyscraper-<Version>`; löscht nur eigene alte Caches (`k.indexOf(CACHE_PREFIX) === 0 && k !== VERSION`); fremde Caches bleiben.
- Generator: `GENERATOR_VERSION = 1`, 60 Level (20× 4×4, 20× 5×5, 20× 6×6); jedes Level eindeutig **und** per Deduktion ohne Backtracking lösbar.
- Sterne nach Größe: 4×4 = ★, 5×5 = ★★, 6×6 = ★★★; Hinweis/Undo/Neu kosten keine Sterne; kein Timer sichtbar, kein Game Over.
- Touchziele ≥ 44 px (auch 6×6 bei 320 px), Textkontrast ≥ 4,5 : 1, Linien/UI/Fokus ≥ 3 : 1, auch `.noop` (Opacity 0,7); 320 px/200 % ohne horizontales Scrollen; `prefers-reduced-motion`.
- Repo `mayd1981/skyscraper`, Live `https://mayd1981.github.io/skyscraper/`; Repo anlegen, pushen, Pages aktivieren und live prüfen ist Teil des Auftrags.
- Node-Tests im Repo (`node --test tests/*.test.js`); Browser-/Playwright-Tests im Temp-Ordner `C:/Users/denni/AppData/Local/Temp/pw/`.

## Review Focus

1. **Eindeutig, aber nicht ohne Raten lösbar:** Ein Level besteht `countSolutions === 1`, aber `deduce` bleibt stecken → Task 3 testet `deduce` für alle 60 Level.
2. **Sieg-Overlay-Race:** Klick auf „Hilfe“/„Level“ während der Sieganimation öffnet ein Overlay oder verliert das Sieg-Overlay → Task 6 Browser-Test klickt während der Animation.
3. **Cache-Isolation:** Neuer SW löscht fremde Caches anderer Apps auf `mayd1981.github.io` → Task 1 VM-Test plus Task 7 Browser-PWA-Test.
4. **6×6 auf 320 px / 200 % Text:** Zellen oder Buttons unter 44 px bzw. horizontales Scrollen → Task 6 Browser-Test mit 6×6 auf 320 px, 200 % und reduced motion.
5. **Draft-Verlust / manipuliertem localStorage:** Levelwechsel löscht Fortschritt oder manipulated Drafts/Vorgaben werden akzeptiert → Task 4 Sanitize-Tests und Task 7 Browser-Test „Draft pro Level bleibt erhalten“.

---

### Task 1: Projektgerüst, PWA-Dateien und Cache-Isolation

**Files:**
- Create: `index.html` (minimale Hülle mit Head-Links, `version.js`, Fußzeile)
- Create: `manifest.webmanifest`, `sw.js`, `version.js`, `icons/icon.svg`, `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`
- Create: `tests/skyscraper-pwa.test.js`, `README.md`, `.gitignore`
- Docs: `docs/superpowers/specs/2026-12-18-skyscraper-design.md` (vorhanden), dieses Plan-Dokument

**Interfaces:**
- Consumes: nichts.
- Produces: PWA-Dateien; HTML-IDs `#app-version`, `#app`, `#overlay`; `sw.js` mit `CACHE_PREFIX = "skyscraper-"`, `VERSION = CACHE_PREFIX + self.SKYSCRAPER_VERSION.v`, `FILES` (8 Einträge); `version.js`-Global `self.SKYSCRAPER_VERSION`; Test-Hilfsmuster `loadServiceWorker(initialCaches)`.

- [ ] **Step 1: Schreibe den fehlschlagenden PWA-Test** in `tests/skyscraper-pwa.test.js`:
  - `manifest`: `name === 'Skyscraper – Hochhäuser'`, `short_name === 'Skyscraper'`, `lang === 'de'`, `start_url === './'`, `scope === './'`, `display === 'standalone'`, 4 Icons (`icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, letzteres mit `purpose: 'maskable'`), Farben als Hex.
  - Icons: alle Dateien existieren; PNG-Signatur `89 50 4E 47 0D 0A 1A 0A`; IHDR-Breite/-Höhe = 192×192, 512×512, 512×512; `icon.svg` vorhanden.
  - HTML: `link rel="manifest"`, `link rel="icon"` auf `icons/icon.svg`, `apple-touch-icon`, `meta name="theme-color"`, `meta name="viewport"`, `<script src="version.js"></script>` **vor** dem ersten inline `<script>`, `#app-version` im Footer; keine `http://`/`https://`-Ressourcen in `src`/`href`/`@import`.
  - SW statisch: `CACHE_PREFIX = "skyscraper-"`, `importScripts('version.js')`, `FILES` enthält `./`, `./index.html`, `./manifest.webmanifest`, `./version.js` und die 4 Icons.
  - SW-Verhalten per VM (`vm.createContext`, gemockte `caches`/`importScripts`/`fetch`/`addEventListener`, wie in `tests/helden-pwa.test.js`): Initial Caches `skyscraper-1.0.0` (aktuell), `skyscraper-0.0.1`, `skyscraper-0.9.0`, `flowmay-1.1.1`, `sudokumay-1.1.5`, `heldenausbruch-1.1.2`, `andere-app-v1`; `activate` ausführen; gelöscht werden **nur** `skyscraper-0.0.1` und `skyscraper-0.9.0`; aktueller und alle fremden Caches bleiben.
  - `version.js` setzt `v: "1.0.0"`, `date: "2026-12-18"`.
- [ ] **Step 2: Test rot laufen lassen:** `node --test tests/skyscraper-pwa.test.js` → FAIL (Dateien fehlen).
- [ ] **Step 3: Implementiere das Gerüst:**
  - `version.js` exakt mit `self.SKYSCRAPER_VERSION = { v: "1.0.0", date: "2026-12-18" };`.
  - `manifest.webmanifest` mit Feldern aus Step 1 und deutschem `description`.
  - `sw.js`: `importScripts('version.js')`; `CACHE_PREFIX`, `VERSION`, `FILES`; `install` `caches.open(VERSION).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))` + `skipWaiting`; `activate` Filter `k.indexOf(CACHE_PREFIX) === 0 && k !== VERSION` + `clients.claim`; `fetch`: nur GET, Cache-first, im Hintergrund `fetch(req, { cache: 'no-cache' })` und bei Erfolg Cache aktualisieren; offline Navigation auf gecachtes `./index.html` fallen.
  - `icons/icon.svg`: eigenes Motiv (Skyline/Hochhaus mit Auge oder Stern), kräftige Farben; PNGs per temporärem Skript `C:/Users/denni/AppData/Local/Temp/pw/make-skyscraper-icons.js` mit Headless-Chromium (Screenshot des SVGs in 192/512/maskable-512, Maskable mit Safe-Zone) erzeugen und nach `icons/` schreiben.
  - `index.html`: `<!DOCTYPE html><html lang="de">`, Head mit Title `Skyscraper – Hochhäuser`, meta viewport `width=device-width, initial-scale=1`, description, theme-color, manifest, icon, apple-touch-icon, apple-mobile-web-app-*, `<style>` (Basis) und Body `#app` + `#overlay` außerhalb + Footer `#app-version`; `<script src="version.js"></script>` vor inline `<script>`, das `#app-version` aus `window.SKYSCRAPER_VERSION.v` setzt (Fallback `v1.0.0`).
  - `README.md` initial (deutsch: Was, Live-Link, Installation, Regeln kurz, Tests, Versionierung).
  - `.gitignore` (`.tmp-*`, `node_modules/`).
  - Falls noch kein Git-Repo: `git init -b main`; `git add -A`; Commit `chore: Projektgerüst, PWA-Dateien und Cache-Isolationstest`.
- [ ] **Step 4: Test grün laufen lassen:** `node --test tests/skyscraper-pwa.test.js` → PASS.
- [ ] **Step 5: Commit** (falls nicht in Step 3): `git add index.html manifest.webmanifest sw.js version.js icons README.md .gitignore tests/skyscraper-pwa.test.js docs && git commit -m "chore: Projektgerüst, PWA-Dateien und Cache-Isolationstest"`.

---

### Task 2: Kernregeln und Solver

**Files:**
- Modify: `index.html` (inline Script: `CORE`-Block)
- Test: `tests/skyscraper-core.test.js`

**Interfaces:**
- Consumes: nichts aus Task 1 außer HTML-Datei.
- Produces (`CORE` in `module.exports.core`, Export-Guard `if (typeof module !== 'undefined' && module.exports) { module.exports = { core: CORE }; return; }`):
  - `visibleCount(line: number[]): number`
  - `computeClues(solution: number[], size: number): {top:number[], right:number[], bottom:number[], left:number[]}`
  - `emptyGrid(level): number[]` (Givens gesetzt, sonst 0)
  - `findConflicts(level, grid: number[]): boolean[]` (Länge size²; true für Zellen mit doppelter Zahl in Zeile/Spalte)
  - `clueFeedback(level, grid: number[]): {top:string[], right:string[], bottom:string[], left:string[]}` mit Werten `'neutral'|'ok'|'bad'`
  - `isSolved(level, grid: number[]): boolean`
  - `countSolutions(level, grid: number[] = null, limit: number = 2): {count:number, solution:number[]|null}`
  - `deduce(level, grid: number[] = null): {solved:boolean, grid:number[]}`
- Level-Objekt (ab Task 3): `{ lv, size, clues:{top,right,bottom,left}, givens:[[idx,val],...], solution:number[] }`; Task 2 arbeitet mit Fixtures in diesem Format (ohne `lv`).

- [ ] **Step 1: Schreibe fehlschlagende Tests** in `tests/skyscraper-core.test.js` (`loadApp()` wie in Flowmay: inline `<script>` extrahieren, `new Function('module', code)(mod)` und `mod.exports` zurückgeben; Tests holen `const { core } = loadApp()`):
  - Fixture `L4`: `size: 4`, `solution: [2,3,4,1, 3,4,1,2, 4,1,2,3, 1,2,3,4]`, `givens: [[0,2],[15,3]]`, `clues: computeClues(L4.solution,4)` erwartet `{top:[3,2,1,4], right:[2,2,2,1], bottom:[2,2,2,1], left:[3,2,1,4]}`.
  - `visibleCount` exakt: `[1,3,2,4] → 3`, `[4,2,3,1] → 1`, `[2,1,3] → 2`, `[1,2,3,4,5] → 5`.
  - `computeClues` für `L4.solution` exakt wie oben; `emptyGrid(L4)` hat `grid[0]===2`, `grid[15]===3`, sonst 0.
  - `findConflicts`: Gitter mit doppelter 2 in Zeile/Spalte markiert genau die betroffenen Zellen; gültige Lösung → alle `false`.
  - `clueFeedback`: unvollständige Zeile → `'neutral'`; vollständige passende Zeile/Spalte → `'ok'`; vollständige Zeile mit falscher Sichtbarkeit → `'bad'` (z. B. Zeile `[4,1,2,3]` gegen linke Clue 3 → bad, rechte Clue 1 → ok).
  - `isSolved(L4, L4.solution) === true`; eine getauschte Zelle (Duplikat) → false; korrekte lateinische Lösung mit falschen Clues → false.
  - `countSolutions`: vollständige Lösung mit Givens → `{count:1, solution: L4.solution}`; eindeutiges Fixture ohne komplette Givens → `count === 1`; mehrdeutiges 4×4-Fixture → mit `limit=2` `count === 2`; unerfüllbares Fixture (z. B. Spalten-Clue 2 bei oberster Vorgabe 4) → `count === 0, solution === null`.
  - `deduce`: für ein einfaches, per Ausschluss lösbares 4×4-Fixture → `solved === true` und `grid` gleich Lösung; für ein Fixture, bei dem die reine Propagation stecken bleibt (keine Naked/Hidden Singles/Zeilenkonsistenz mehr, aber noch leer) → `solved === false`; `deduce(level, wrongGrid)` wirft nicht und verändert keine Givens.
- [ ] **Step 2: Tests rot laufen lassen:** `node --test tests/skyscraper-core.test.js` → FAIL (`CORE` fehlt).
- [ ] **Step 3: Implementiere `CORE` in `index.html`:**
  - Rein DOM-frei, vor dem Export-Guard; `visibleCount` zählt links-nach-rechts sichtbare Rekordhöhen; `computeClues` mit Richtungskonvention `top` (Zeile 0→n−1), `bottom` (n−1→0), `left` (Spalte 0→n−1), `right` (n−1→0).
  - `findConflicts`, `clueFeedback`, `isSolved` gemäß Spec; `isSolved` prüft Vorgaben unverändert, Zeilen/Spalten als Permutation 1..n und alle Clues.
  - `countSolutions`: Backtracking über leere Zellen, Zeilen-/Spalten-Bitmasken, Clues sobald Zeile/Spalte voll ist, `limit` beachtet; Givens immer anwenden; `grid`-Array nicht mutieren (Kopie).
  - `deduce`: Kandidatenmengen je Zelle; wiederhole bis Fixpunkt: Naked/Hidden Singles in Zeilen/Spalten; für jede Zeile/Spalte alle Permutationen (n! ≤ 720) bilden, die zu Vorgaben, aktuellen Kandidaten und beiden zugehörigen Randzahlen passen, und Kandidaten auf die dort vorkommenden Werte beschneiden; gesetzte Einzelwerte übernehmen; **kein Backtracking**; `solved` nur, wenn alle Zellen gesetzt und `isSolved`.
- [ ] **Step 4: Tests grün:** `node --test tests/skyscraper-core.test.js` → PASS.
- [ ] **Step 5: Commit:** `git add index.html tests/skyscraper-core.test.js && git commit -m "feat: Kernregeln, Konfliktprüfung und Deduktions-Solver"`.

---

### Task 3: Deterministischer Generator, 60 eingebettete Level und Build-Tool

**Files:**
- Modify: `index.html` (Konstanten, Generator, `GENERATOR_LEVELS`, `getLevel`)
- Create: `tools/build-levels.js`
- Test: `tests/skyscraper-core.test.js` (erweitern)

**Interfaces:**
- Consumes: `visibleCount`, `computeClues`, `emptyGrid`, `countSolutions`, `deduce`, `isSolved` aus Task 2.
- Produces (`CORE`):
  - `GENERATOR_VERSION = 1`, `TOTAL_LEVELS = 60`, `LEVELS_PER_SIZE = 20`
  - `SECTIONS = [{id:0,name:'Kleine Stadt',size:4,firstLevel:1,lastLevel:20,stars:1},{id:1,name:'Große Stadt',size:5,firstLevel:21,lastLevel:40,stars:2},{id:2,name:'Wolkenstadt',size:6,firstLevel:41,lastLevel:60,stars:3}]`
  - `sectionForLevel(lv): Section`, `starsForLevel(lv): 1|2|3`
  - `generateLevel(lv): Level`, `getLevel(lv): Level`, `getAllLevels(): Level[]`
  - Inline-Marker `/* LEVELS_DATA_START */` … `/* LEVELS_DATA_END */` mit `var GENERATOR_LEVELS = [ … ];`
- Level-Objekt: `{ lv, size, clues:{top,right,bottom,left}, givens:[[idx,val],…], solution:number[] }`.

- [ ] **Step 1: Schreibe fehlschlagende Tests** in `tests/skyscraper-core.test.js`:
  - Struktur: `TOTAL_LEVELS===60`, `SECTIONS` exakt wie oben, `starsForLevel` liefert 1/2/3 für Level 1/21/41; `getLevel(lv)` für 1..60 vorhanden, `lv` und `size` passend, `clues` vier Arrays der Länge `size` mit Werten 1..size, `givens` eindeutige Indizes 0..size²−1, Werte 1..size und identisch mit `level.solution[idx]`.
  - Für **alle 60 Level** (Vollschleife): `computeClues(level.solution, level.size)` deepEqual `level.clues`; `countSolutions(level, emptyGrid(level), 2).count === 1`; **`deduce(level).solved === true`** und `deduce(level).grid` deepEqual `level.solution`; `generateLevel(lv)` deepEqual `getLevel(lv)` und zweimal gleich.
  - `generateLevel(0)`/`generateLevel(61)` wirft (oder liefert null) – genau eine Fehlerkonvention wählen und testen.
  - Keine zwei Level mit identischen `solution`+`clues` (Varianz).
- [ ] **Step 2: Tests rot:** `node --test tests/skyscraper-core.test.js` → FAIL (Generator/Level fehlen).
- [ ] **Step 3: Implementiere Generator + Tool:**
  - Generator: deterministischer Seed (z. B. `(lv * 2654435761 ^ GENERATOR_VERSION * 0x9e3779b9) >>> 0`), `mulberry32`; zufälliges lateinisches Quadrat (permutierte Zeilen/Spalten einer zyklischen Basis oder Backtracking mit gemischten Kandidaten); Clues berechnen; Givens in zufälliger Zellreihenfolge ergänzen bis `countSolutions(...,2).count === 1` **und** `deduce` löst; Ziel-Givens-Bereiche aus Spec (4×4 früh 5–6 … Ende 0–1; 5×5 7–8 … 0–2; 6×6 9–10 … 0–3); außerhalb Bereich oder nicht deduzierbar → neuer deterministischer Versuch (Retry-Zähler); `generateLevel` cacht optional; `getLevel` liest `GENERATOR_LEVELS`.
  - `tools/build-levels.js`: liest `index.html` UTF-8, extrahiert inline Script, führt es mit `new Function('module', code)(mod)` aus, erzeugt `core.getAllLevels()` (bzw. `generateLevel` 1..60), ersetzt den Inhalt zwischen den Markern durch `var GENERATOR_LEVELS = ` + kompaktes JSON + `;`, schreibt UTF-8; Ausgabe auf stdout („60 Level geschrieben“).
  - In `index.html` Marker anlegen, `node tools/build-levels.js` ausführen; danach Tests laufen lassen.
- [ ] **Step 4: Tests grün:** `node --test tests/skyscraper-core.test.js` → PASS (Laufzeit im Rahmen weniger Sekunden; bei Bedarf Generator/Solver beschleunigen, ohne Akzeptanzregeln zu ändern).
- [ ] **Step 5: Commit:** `git add index.html tests/skyscraper-core.test.js tools/build-levels.js && git commit -m "feat: deterministischer Generator und 60 eindeutige, deduzierbare Level"`.

---

### Task 4: Fortschritt, Sterne, Drafts und Hinweis-Logik

**Files:**
- Modify: `index.html` (`CORE` erweitern)
- Test: `tests/skyscraper-core.test.js` (erweitern)

**Interfaces:**
- Consumes: `getLevel`, `TOTAL_LEVELS`, `starsForLevel`, `emptyGrid` aus Task 2/3.
- Produces (`CORE`):
  - `createStore(): {version:1, levels:{}, drafts:{}, theme:'auto', introSeen:false}`
  - `sanitizeStore(raw: object|string|null): Store`
  - `recordResult(store, lv: number, elapsedSeconds: number): Store` (mutiert `store` und gibt ihn zurück; Sterne nach Größe, `bestTime` = Minimum, Draft des Levels löschen)
  - `isUnlocked(store, lv: number): boolean` (Level 1 immer; sonst nur, wenn Vorgänger in `store.levels`; außerhalb 1..60 false)
  - `totalStars(store): number`
  - `getHint(level, grid: number[]): {kind:'wrong'|'value'|'solved', index?:number, value?:number}`

- [ ] **Step 1: Schreibe fehlschlagende Tests** in `tests/skyscraper-core.test.js`:
  - `createStore` frische Defaults; `sanitizeStore(null)`, `sanitizeStore('kaputt')`, `sanitizeStore({foo:1})` liefern Defaults; unbekannte Level/Schlüssel, falsche Typen, `theme:'neon'`, `introSeen:'ja'` werden bereinigt.
  - `sanitizeStore` mit manipuliertem Draft: Level 2 gelockt → Draft weg; Level 21 mit Gitterlänge 24 → weg; Givens verändert → weg; Wert 7 bei 4×4 oder Nicht-Integer → weg; `elapsed` negativ/NaN/Infinity → weg; gültiger Draft für freigespieltes Level bleibt erhalten.
  - `levels`: Eintrag für Level 1 mit `bestTime: 42`, manipuliertes `stars: 3` → `stars` wird auf `starsForLevel(1)===1` gesetzt (oder Eintrag verworfen; Konvention: gültige Bestzeit bleibt, Sterne werden auf Größenwert gesetzt); negative/NaN-Zeit → Eintrag weg; Level 61 → weg.
  - `recordResult`: Level 1 in 42 s → `levels['1']=={stars:1,bestTime:42}`, Draft `'1'` gelöscht; erneut 55 s → Bestzeit bleibt 42; erneut 30 s → 30; Level 41 → 3 Sterne; ungültige Levelnummern 0 und 61 → Store unverändert; Sekunden werden auf ganze Zahl ≥0 gerundet/geklemmt.
  - `isUnlocked`: Level 1 true, 2 false ohne Level 1, 2 true nach Level 1; `totalStars` summiert nur gültige gelöste Level (z. B. 1+2+3=6).
  - `getHint`: leeres Gitter → `kind:'value'`, erster leerer Nicht-Given-Index mit `value === level.solution[index]`; falsch eingetragene eigene Zelle → `kind:'wrong'` mit diesem Index (vor leeren Zellen priorisiert); vollständig richtige Lösung → `kind:'solved'`; Vorgaben werden nie als `wrong`/`value` vorgeschlagen.
- [ ] **Step 2: Tests rot:** `node --test tests/skyscraper-core.test.js` → FAIL.
- [ ] **Step 3: Implementiere Store-/Hint-Funktionen** in `CORE` gemäß Spec-Datenmodell und Interfaces; `sanitizeStore` nutzt `getLevel` und `getAllLevels` (nur bekannte Level, Givens unverändert, Draft nur für freigespielte Level).
- [ ] **Step 4: Tests grün:** `node --test tests/skyscraper-core.test.js` → PASS.
- [ ] **Step 5: Commit:** `git add index.html tests/skyscraper-core.test.js && git commit -m "feat: lokaler Fortschritt, Drafts, Sterne und Hinweislogik"`.

---

### Task 5: Themes, Kontraste, UI-Hülle, Overlay-Framework und Intro/Hilfe

**Files:**
- Modify: `index.html` (Head/Styles/HTML-Markup, `THEMES`, UI-Grundcode: Theme-Umschalter, Overlay-Framework, Intro/Hilfe, Versionsfuß)
- Create: `tests/skyscraper-contrast.test.js`
- Temp-Test: `C:/Users/denni/AppData/Local/Temp/pw/test-skyscraper-shell.js`

**Interfaces:**
- Consumes: Task 1 HTML/PWA-Gerüst; Task 2–4 `CORE` (nur `createStore`/`sanitizeStore`/`introSeen` für Intro).
- Produces:
  - `THEMES = { light: {...}, dark: {...} }` mit Tokens `bg, panel, text, muted, line, accent, accentInk, focus, boardBg, cellBg, givenBg, givenInk, clueBg, clueInk, ok, okInk, bad, badInk, numbers:[{bg,ink}×6]`; Export `module.exports = { core: CORE, themes: THEMES }`.
  - HTML-Struktur/IDs: `#app` (Header: Brand, `#level-label`, `#total-stars`, `#btn-theme`, `#btn-help`; Main: `#board-wrap`/`#board`, `#number-pad`, `#controls`, `#feedback`; Footer `#app-version`), `#overlay` außerhalb, `#overlay-card`/`#ov-title`/`#ov-body`/`#ov-actions`, `#sr-live` (`aria-live="polite"`).
  - UI-Funktionen intern: `applyTheme(name)`, `cycleTheme()`, `setOverlay(...)`, `closeOverlay(...)`, `trapFocus(e)`, `overlayFocusables()`, `openHelp()`, `maybeShowIntro()`, `loadStore()`, `saveStore()` (Store-Key `skyscraper.v1`).
  - Sichtbare Copy: Titel `Skyscraper`, Untertitel/aria `Hochhäuser-Rätsel`; Intro-Titel `So spielst du Skyscraper`; Button `Los geht's`; Hilfe-Button `?` mit aria-label `Hilfe`; Theme-Button aria-label `Farbschema wechseln`; Hilfe-Titel `So geht's`; Intro-Beispiel: Reihe 1,3,2,4 mit „Von links: 3 Augen“ und „Von rechts: 1 Auge“.

- [ ] **Step 1: Schreibe fehlschlagende Kontrast-Tests** in `tests/skyscraper-contrast.test.js`:
  - `loadApp()` liefert `{core, themes}`; `themes.light`/`themes.dark` enthalten alle Tokens; `numbers` sind 6 `{bg, ink}`-Paare.
  - Kontrastmatrix (WCAG-Formel) für beide Themes: `text` auf `bg` und `panel` ≥4.5; `muted` auf `panel` ≥4.5; `accentInk` auf `accent` ≥4.5; `givenInk` auf `givenBg` ≥4.5; `clueInk` auf `clueBg` ≥4.5; `okInk` auf `ok` ≥4.5; `badInk` auf `bad` ≥4.5; jedes `numbers[i].ink` auf `numbers[i].bg` ≥4.5; Linien/UI ≥3: `line` gegen `panel`/`cellBg`, `focus` gegen `bg`/`panel`, `accent` gegen `panel`, `clueBg` gegen `boardBg`, `numbers[i].bg` gegen `cellBg` ≥3 (Trennfläche/Tile).
  - `.btn.noop`-Opacity aus HTML parsen; `opacity >= 0.7`; Komposition `text` über `panel` mit dieser Opacity ergibt ≥4.5 in beiden Themes.
  - CSS enthält `:root[data-theme="dark"]`; kein `@import`, kein `url(http`.
- [ ] **Step 2: Tests rot:** `node --test tests/skyscraper-contrast.test.js` → FAIL.
- [ ] **Step 3: Implementiere Styles, Themes und Shell:**
  - CSS-Tokens für Light (warmes Creme) und Dark; Zahlenfarben 1–6 freundlich, in beiden Themes kontraststark; abgerundete Kacheln, klare Typo (System-Sans-Stack), große Buttons; `.btn.noop { opacity: 0.7; }`; Fokus `:focus-visible` kräftig.
  - Layout responsiv: `#app` max-width ~520 px; Header bei ≤380 px ohne Überlappung/Overflow; 44-px-Buttons; Overlay außerhalb, `#app.inert`; Overlay intern scrollbar bei 200 % Text.
  - UI-Code nach Export-Guard (`if (typeof document === 'undefined') return;`): Store laden (sanitizeStore), Theme `auto/light/dark` (resolved `data-theme` am `<html>`, `theme-color`-Meta aktualisieren), Theme-Button zyklisch (Sonne/Mond/Auto-Icon + Label), Overlay-Framework mit Fokusfalle/Escape/Fokus-Rückgabe, Intro mit visuellem Beispiel (1,3,2,4) und „Los geht's“ (setzt `introSeen:true`, speichert), Hilfe jederzeit über `#btn-help` (stoppt nichts, kein Sound), Footer-Version.
  - Solange Task 6 fehlt: Brett/Pad/Controls bleiben leere Container bzw. Platzhalter; Kopfzeile zeigt „Level 1 · 4×4“ und 0 ★; keine toten Buttons außerhalb der vorhandenen Hilfe/Theme/Intro.
  - Temp-Browser-Test `test-skyscraper-shell.js` (Startserver auf freiem Port, z. B. 8170, `lib-flowmay.js` wiederverwenden): frische Seite zeigt Intro; axe light+dark auf Intro 0 Violations; „Los geht's“ schließt Intro, Fokus zurück; „?“ öffnet Hilfe, Escape schließt; Theme-Button setzt `data-theme` und speichert in `skyscraper.v1`; 320 px + 200 % ohne horizontales Scrollen auf Intro/Hilfe; keine Page-Errors.
- [ ] **Step 4: Tests grün:** `node --test tests/skyscraper-contrast.test.js` → PASS; `node C:/Users/denni/AppData/Local/Temp/pw/test-skyscraper-shell.js` → PASS.
- [ ] **Step 5: Commit:** `git add index.html tests/skyscraper-contrast.test.js && git commit -m "feat: Themes, Kontrastsystem, UI-Hülle, Overlays und Intro/Hilfe"`.

---

### Task 6: Spielbrett, Eingabe, Konflikte, Hinweis, Undo/Neu, Sieg und Barrierefreiheit

**Files:**
- Modify: `index.html` (Spiel-UI + Interaktion)
- Temp-Test: `C:/Users/denni/AppData/Local/Temp/pw/test-skyscraper-game.js`

**Interfaces:**
- Consumes: `CORE` (`getLevel`, `emptyGrid`, `findConflicts`, `clueFeedback`, `isSolved`, `getHint`, `sanitizeStore`, `recordResult`, `starsForLevel`, `isUnlocked`, `TOTAL_LEVELS`), UI-Framework aus Task 5.
- Produces:
  - DOM: Brett `.board` mit Randzahl-Chips `.clue[data-dir="top|right|bottom|left"][data-index]` (Klasse `.ok`/`.bad`), Zellen `.cell[data-r][data-c]` (`role="gridcell"`, Klassen `.selected`, `.given`, `.conflict`, `aria-label`), Zahlenleiste `.num-btn[data-num="1..n"]`, `.num-erase`, Buttons `#btn-hint`, `#btn-undo`, `#btn-reset`, Feedback `#feedback`, `#sr-live`.
  - Spielzustand intern: `game = { level, grid, selected, history, hintsUsed? (nicht bestrafend), startTs, elapsedMs, finished }`; Timer pausiert bei Overlay offen/Tab verborgen; Drafts `store.drafts[lv]={grid,elapsed}`; Start bei niedrigstem freigespielten ungelösten Level (bzw. dessen Draft), Funktion `startLevel(lv)`; `getNextLevel()` (nächstes ungelöstes/ungelocktes Level).
  - Wählbare Zahl: `selectCell(r,c)`, `inputNumber(n)`, `eraseCell()`, `handleBoardKey(e)`, `updateBoard()`, `updateControls()`, `updateTimer()`, `finishLevel()`, `showWinOverlay()`, `announce(msg)`.

- [ ] **Step 1: Schreibe fehlschlagenden Temp-Browser-Test** `test-skyscraper-game.js` (Playwright, Startserver Port 8171, Seed via `context.addInitScript` + `sessionStorage`-Guard; Store `skyscraper.v1` mit `introSeen:true`, `theme:'light'`; optional gelöste Level 1..20/1..40 zum Freischalten von 5×5/6×6):
  - **4×4 per Klick lösen:** Level 1 mit `CORE.getLevel(1).solution`; jede leere Zelle anklicken + passenden `.num-btn` klicken; nach letzter Eingabe Sieg-Overlay „GESCHAFFT!“ (Timeout 1500 ms erlaubt); Store enthält `levels['1'].stars===1`, `bestTime` Zahl, Draft `'1'` gelöscht; „Weiter“ startet Level 2.
  - **Tastatur:** Zelle fokussieren, Pfeiltasten bewegen Auswahl, Zifferntaste trägt ein, `0`/`Backspace` löscht; Vorgabenzelle zeigt Meldung „Diese Zahl ist vorgegeben.“ und bleibt unverändert; `.cell` aria-labels korrekt (leer/Zahl/vorgegeben/doppelt).
  - **Konflikt & Clue-Feedback:** doppelte Zahl in Zeile eintragen → beide Zellen `.conflict` und Warnsymbol/aria, Live-Region „Doppelte X in Zeile Y.“; vollständige passende Zeile/Spalte → Clue-Chips `.ok`/✓; falsche → `.bad`/⚠; komplett volles falsches Gitter → freundliche „Fast!“-Meldung, kein Game Over.
  - **Hinweis:** leeres Level → Tipp markiert Zelle + Sprechblase enthält die richtige Zahl, passende Zahl in Zahlenleiste hervorgehoben, keine automatische Eintragung; falsche eigene Zahl → Hinweis meldet „Schau dir diese Zelle nochmal an“; nach Sieg weiterhin 3★/1★ ohne Abzug.
  - **Undo/Neu:** Eingaben, „Neu“ löscht eigene Zahlen (Vorgaben bleiben), „Zurück“ stellt vorherigen Stand inkl. vor „Neu“ wieder her; deaktivierte Buttons `.noop` + `aria-disabled`, berechnete Opacity 0.7; max. 50 Schritte.
  - **Timer/Draft/Resume:** Zahl eintragen, Seite neu laden → Eingabe und `elapsed` wiederhergestellt; während Overlay offen läuft Timer nicht weiter (Zeitvergleich mit Toleranz).
  - **Sieg-Race:** letzte Siegeingabe, direkt danach `#btn-help` per `evaluate(el => el.click())` auslösen (Animation ~300–520 ms; `prefers-reduced-motion` aus) → Hilfe öffnet nicht, `#btn-help` aria-disabled true, nach Animation Sieg-Overlay sichtbar; auch bei reduzierter Bewegung erscheint Overlay sofort; „Level“/„Hilfe“-Guard vorhanden.
  - **6×6 auf 320 px / 200 % / reduced motion:** gelöste Level 1..40 seeden → Start bei Level 41; bei Viewport 320×640 alle 36 Zellen sichtbar, Zellbreite/-höhe ≥44 px, Buttons ≥44 px, `scrollWidth <= innerWidth`; 200 % Root-Fontsize auf Level-1-Seite ohne Overflow; `prefers-reduced-motion: reduce` → keine laufenden CSS-Animationen/Confetti, statische Zustände; axe light+dark auf Spiel und Sieg-Overlay 0 Violations.
  - Keine Page-Errors.
- [ ] **Step 2: Test rot:** `node C:/Users/denni/AppData/Local/Temp/pw/test-skyscraper-game.js` → FAIL.
- [ ] **Step 3: Implementiere Spiel-UI:**
  - Brett inkl. vier Randzahl-Leisten rendern; Klick/Tipp-Auswahl; Zahlenleiste + Radierer; Pfeiltasten/Ziffern/Backspace/Delete/Enter/Space; Fokus-Roving; Live-Region; Konflikt-/Clue-Stände aus `CORE`; `aria-label` wie Spec.
  - Hinweis über `CORE.getHint`; falsche Zelle / leere Zelle; Sprechblase/Feedback; Zahlen-Highlight; keine automatische Eingabe; Hinweis verschwindet bei nächster Eingabe/Aktion.
  - Historie (max. 50) für Undo; „Neu“ legt Snapshot an; `.noop` mit `aria-disabled`; Timer still (Start bei Levelstart, Pause bei Overlay/`document.hidden`, Resume), Draft-Speicherung bei jedem Zug/Undo/Neu/Verlassen/Sichtbarkeitswechsel; `startLevel(lv)` stellt Draft wieder her, sonst `emptyGrid`.
  - Sieg: `recordResult(store, lv, Math.round(elapsedMs/1000))`, speichern, Draft löschen, Konfetti/Sterne-Animation (reduced-motion: keine), „GESCHAFFT!“-Overlay mit Sternen, Zeit, „Neue Bestzeit!“; `Weiter` startet nächstes freigespieltes ungelöstes Level (sonst Level 1/Levelauswahl), `Nochmal` startet gleiches Level ohne Draft, `Level` vorerst nicht anbieten (kommt Task 7; bis dahin nur `Weiter`/`Nochmal`); Race-Schutz: während Sieg-Verzögerung `btnHelp`/`btnLevels` (falls vorhanden) `aria-disabled` + Click-Guard, Timeout prüft `!overlayEl.hidden` und `game.levelNum`/finished.
  - `startLevel` beim Laden: niedrigstes freigespieltes Level ohne Sterne (bzw. dessen Draft), sonst Level 1; `#level-label` „Level N · S×S“, `#total-stars` aktualisieren.
- [ ] **Step 4: Test grün:** `node C:/Users/denni/AppData/Local/Temp/pw/test-skyscraper-game.js` → PASS; Node-Tests bleiben grün (`node --test tests/*.test.js`).
- [ ] **Step 5: Commit:** `git add index.html && git commit -m "feat: spielbares Brett mit Eingabe, Hinweis, Undo/Neu, Sieg und Barrierefreiheit"`.

---

### Task 7: Levelauswahl, Drafts pro Level, Finale, PWA-Registrierung und Offline-Tests

**Files:**
- Modify: `index.html` (Levelauswahl-Overlay, `#btn-levels`, Draft-Wechsel, Finale, `registerSW`)
- Temp-Test: `C:/Users/denni/AppData/Local/Temp/pw/test-skyscraper-ui.js` und `C:/Users/denni/AppData/Local/Temp/pw/test-skyscraper-pwa.js`

**Interfaces:**
- Consumes: alle UI-/CORE-Funktionen aus Task 5–6; PWA-Dateien aus Task 1.
- Produces: `openLevelSelect(section?)`, `renderLevelSelect()`, `#btn-levels` in Header; Levelauswahl-Tabs `.ov-tab[data-section="0|1|2"]`, Levelknöpfe `.level-btn[data-level]` (Lock/`.done` mit Sternen und Bestzeit); Sieg-Overlay-Aktion „Level“; Level-60-Finale „ALLE 60 GESCHAFFT!“; `registerSW()`.

- [ ] **Step 1: Schreibe fehlschlagende Temp-Tests:**
  - `test-skyscraper-ui.js` (Port 8172):
    - Levelauswahl öffnet per `#btn-levels`; 3 Tabs „Kleine Stadt 4×4“ / „Große Stadt 5×5“ / „Wolkenstadt 6×6“; anfangs Level 1 spielbar, Level 2 gesperrt (`.lock`, disabled, aria-label); Kopf „X/60 gelöst · Y ★“; Tab-Wechsel; Escape schließt, Fokus zurück; axe light+dark 0 Violations auf Levelauswahl, Hilfe, Sieg-Overlay; 320 px/200 % ohne Overflow.
    - **Draft pro Level (Review Focus):** In Level 1 eine Zahl eintragen, Levelauswahl öffnen, Level 1? (gesperrt? Level 1 offen) → besser: Level 1 lösen, Level 2 starten, Zahl eintragen, zurück zu Level 1 (gelöst) oder Level 2 verlassen und über Levelauswahl erneut öffnen → Draft von Level 2 ist wieder da (Gitter + Zeit); zusätzlich zwei offene Level (nach Seed 1 gelöst, 2 & 3 freigespielt): in beiden etwas eintragen, hin- und herwechseln, beide Drafts bleiben erhalten (Store `drafts`).
    - „Weiter“ im Sieg-Overlay startet nächstes ungelöstes freigespieltes Level; „Nochmal“ startet gleiches Level; „Level“ öffnet Levelauswahl; gelöstes Level bleibt spielbar und Sterne sinken nicht.
    - Finale: Store mit Level 1..59 gelöst seeden, Level 60 lösen → Overlay „ALLE 60 GESCHAFFT!“ mit Gesamtsternen und Buttons „Nochmal“/„Level“; kein Auto-Weiter.
    - Intro nur beim ersten Start (leerer Store) → nach Reload nicht mehr automatisch; Hilfe zeigt Beispiel (1,3,2,4, links 3, rechts 1); Theme-Wahl bleibt nach Reload erhalten; keine Page-Errors.
  - `test-skyscraper-pwa.js` (Port 8173): lokale Seite laden; Manifest 200, Icons 200; SW-Controller aktiv; Cache `skyscraper-1.0.0` enthält die 8 Dateien; Offline-Reload funktioniert (App rendert Brett); CDP `Page.getInstallabilityErrors` liefert nur `in-incognito`; zusätzlich im selben Browser-Kontext fremden Cache `flowmay-1.1.1` anlegen, SW neu registrieren/aktivieren (unregister + reload), prüfen: fremder Cache bleibt, eigener alter Cache `skyscraper-0.0.1` gelöscht, aktueller Cache da.
- [ ] **Step 2: Tests rot:** beide Skripte → FAIL.
- [ ] **Step 3: Implementiere Levelauswahl, Draft-Handling, Finale und SW-Registrierung:**
  - Header-Button „Level“ ergänzen (44 px, aria-label; im Sieg-Race-Guard berücksichtigen).
  - Levelauswahl gemäß Spec: Tabs, Raster 1–20 je Sektion, Schloss für gesperrte, Sterne/Bestzeit für gelöste, Kopf-Zusammenfassung; Klick auf freies Level speichert aktuellen Draft (falls ungelöst) und startet `startLevel(lv)`; Overlay schließt; Fokus zurück; `Weiter`-Button im Overlay startet nächstes ungelöstes/offenes Level.
  - Sieg-Overlay „Level“-Aktion öffnet Levelauswahl; Finale nach Level 60 mit „ALLE 60 GESCHAFFT!“; `#total-stars` aktualisieren.
  - Levelwechsel speichert Draft des verlassenen Levels (nur wenn ungelöst, nicht nach Sieg); beim Laden/Starten wird passender Draft wiederhergestellt; Levelauswahl-Hinweis falls alle offenen gelöst.
  - `registerSW()` wie Flowmay (nur `http:`/`https:`, `load`, `navigator.serviceWorker.register('sw.js')`, Fehler ignorieren); am Skriptende aufrufen.
- [ ] **Step 4: Tests grün:** beide Temp-Skripte → PASS; `node --test tests/*.test.js` → PASS.
- [ ] **Step 5: Commit:** `git add index.html && git commit -m "feat: Levelauswahl, Drafts pro Level, Finale und PWA-Registrierung"`.

---

### Task 8: README, GitHub-Repo, Pages-Deploy und Live-Verifikation

**Files:**
- Modify: `README.md` (final: Regeln, Steuerung, 60 Level/Größen, Sterne, Drafts, Tests, Generator-Tool, Versionierung/Deploy, Live-Link)
- Deploy: Repo `mayd1981/skyscraper`, Branch `main`, GitHub Pages Root

**Interfaces:**
- Consumes: alle vorherigen Tasks; `version.js` 1.0.0.
- Produces: Live-URL `https://mayd1981.github.io/skyscraper/`; finaler Commit auf `origin/main`; Live-Nachweis.

- [ ] **Step 1: README finalisieren** (deutsch, ehrlich zu Grenzen: `file://` spielbar aber nicht installierbar; keine Sounds; keine Online-Bestenliste; Tests-Befehle; `node tools/build-levels.js`; Version-Bump-Regel).
- [ ] **Step 2: Komplettlauf lokal:** `node --test tests/*.test.js` → alle grün; Temp-Skripte `test-skyscraper-shell.js`, `test-skyscraper-game.js`, `test-skyscraper-ui.js`, `test-skyscraper-pwa.js` → alle PASS; `git status` sauber; Commit `docs: README für Skyscraper v1.0.0`.
- [ ] **Step 3: GitHub-Repo anlegen und pushen:**
  - PAT wie gehabt aus Git-Credential-Helper holen (`printf "protocol=https\nhost=github.com\n\n" | git credential fill 2>/dev/null | sed -n 's/^password=//p'`); `GIT_TERMINAL_PROMPT=0`.
  - Repo per API anlegen (`POST https://api.github.com/user/repos`) mit Payload-Datei (`-H "Content-Type: application/json" --data-binary @file`, nicht inline `-d` – bekannte 400-Falle), Name `skyscraper`, `private:false`, `has_issues:true`; falls existiert (422), weiter.
  - `git remote add origin https://github.com/mayd1981/skyscraper.git` (oder set-url), `git push -u origin main`.
- [ ] **Step 4: GitHub Pages aktivieren und Live-Version abwarten:**
  - `POST https://api.github.com/repos/mayd1981/skyscraper/pages` mit `{"source":{"branch":"main","path":"/"}}`; 201/409 akzeptieren.
  - In Schleife `curl -s "https://mayd1981.github.io/skyscraper/version.js?cb=$i"` pollen bis `1.0.0` (max. ~40×5 s).
- [ ] **Step 5: Live-Smoke mit Playwright** (Temp-Skript `test-skyscraper-live.js`):
  - `https://mayd1981.github.io/skyscraper/` laden; ggf. Intro mit „Los geht's“ schließen; Version `1.0.0` + Footer; Manifest/Icons HTTP 200; SW-Controller; Cache `skyscraper-1.0.0` mit 8 Dateien; Offline-Reload rendert Level 1; 320 px keine Overflow; keine Page-Errors; Level 1 per Klick lösen → Sieg-Overlay.
- [ ] **Step 6: Abschluss:** `git status --short --branch` sauber; bei Live-Fehlern fixen, `version.js` auf `1.0.1` bumpen, neu deployen und Smoke wiederholen.
