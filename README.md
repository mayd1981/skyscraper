# Skyscraper – Hochhäuser

Ein kindgerechtes Skyscraper-Logikrätsel als Single-File-PWA (Deutsch, offline,
ohne Konten oder Tracking). 60 eindeutige Rätsel in drei Größen: Kleine Stadt
(4×4), Große Stadt (5×5) und Wolkenstadt (6×6).

**Live:** https://mayd1981.github.io/skyscraper/

## Regeln

Im n×n-Gitter kommt jede Zahl 1…n in jeder Zeile und Spalte genau einmal vor.
Die Zahlen am Rand zeigen, wie viele Häuser man von dort sieht – ein höheres
Haus verdeckt alle niedrigeren dahinter. Tippen auf ein Feld und danach auf
eine Zahl füllt es; Hinweis, Zurück und Neu sind jederzeit ohne Abzug erlaubt.
Kein Timer, kein Game Over.

## Installation

Über die Live-Adresse öffnen und im Browser „Zum Startbildschirm hinzufügen“
bzw. „App installieren“ wählen. Die App funktioniert danach offline. Der
Direktaufruf per `file://` ist spielbar, aber nicht installierbar.

## Tests & Entwicklung

```bash
node --test tests/*.test.js
node tools/build-levels.js   # 60 Level deterministisch neu erzeugen und einbetten
```

Browser-Tests liegen außerhalb des Repos im Temp-Ordner (`C:/Users/denni/AppData/Local/Temp/pw/`).

## Versionierung

`version.js` ist die Versionsquelle. Bei jeder Änderung an ausgelieferten
Dateien Version hochzählen; der Service Worker löscht nur eigene alte Caches
(`skyscraper-<Version>`) und lässt fremde Apps auf derselben Domain unberührt.
