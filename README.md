# AVA-App für Grist

Leistungsverzeichnisse schreiben, ausschreiben, vergeben und abrechnen, als ein Custom Widget für **Grist**.
Links steht eine schmale Leiste mit dem Projekt (Nummer-ID, z. B. „2601-ABC“), dem Register **AVA** und ⚙ Einstellungen.
Ein LV öffnet sich in vier Schritten: **1 Schreiben · 2 Ausschreiben · 3 Vergeben · 4 Abrechnen**.

Ein Klick auf die Projektnummer öffnet die **Projektspalte**: Projektdaten bearbeiten, Projekt wechseln, neu anlegen, löschen oder archivieren.

![LVs](docs/bilder/1_LVs.png)

![LV schreiben](docs/bilder/3_LV_Schreiben.png)

**Einrichten:** siehe [docs/anleitung.md](docs/anleitung.md). Kurz gesagt: leere Grist-Datei anlegen, Widget mit der URL hinzufügen, auf „Tabellen anlegen“ klicken.

## Ordner

| Ordner / Datei | Inhalt |
|---|---|
| `widget/` | die App (eine Seite, keine Installation, keine Bibliotheken außer Paged.js für den Druck) |
| `widget/js/` | `kern` (Datenmodell, Grist, Drucktitel) · `rechnen` (Formeln, Variablen) · `ausgabe` (Druck, Excel, Einlesen) · `start` (neues LV, Projektwahl) · `schreiben` · `ausschreiben` · `vergeben` · `abrechnen` (Rechnungen prüfen) · `einstellungen` · `projekte` (Seitenleiste, LV-Liste, Projektspalte, Archivieren) · `app` (Rahmen) |
| `dev/mock-grist.js` | Grist-Nachbildung für die Vorschau ohne Grist |
| `docs/` | Anleitung, Datenmodell, Bilder |
| `_test/` | automatische Prüfung der Demo (Playwright) |
| `CHANGELOG.md` | was sich in welcher Version geändert hat |

## Ausprobieren ohne Grist

```bash
python3 -m http.server 8000
# Browser: http://localhost:8000/widget/index.html?demo        (Beispieldaten)
#          http://localhost:8000/widget/index.html?demo=leer   (leere Grist-Datei)
```
Änderungen in der Vorschau bleiben nur bis zum Neuladen erhalten. Alle Namen und Firmen in den Beispielen sind erfunden.

## Versionen

Die Versionsnummer folgt dem Muster **Haupt.Neben.Korrektur** (z. B. `2.1.0`):
- **Korrektur** (2.0.**1**): Fehler behoben, nichts Neues.
- **Neben** (2.**1**.0): neue Funktion, bestehende Daten bleiben wie sie sind.
- **Haupt** (**3**.0.0): das Datenmodell ändert sich so, dass etwas umgebaut werden muss.

Bei jeder neuen Version ändern sich `VERSION` in `widget/js/kern.js` und die Anhänge `?v=…` in `widget/index.html`, damit der Browser keine alten Dateien zeigt. Jede Version steht in `CHANGELOG.md`.
