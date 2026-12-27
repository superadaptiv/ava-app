# Einrichtung in 10 Minuten

## 1. App auf GitHub Pages bereitstellen

Grist lädt das Widget von einer Internet-Adresse. Am einfachsten ist GitHub Pages.

1. Im Repository **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save.**
2. Nach etwa einer Minute ist die App erreichbar unter
   `https://<DEIN-NAME>.github.io/ava-app/widget/`
   Zum Prüfen im Browser `…/widget/?demo` öffnen, dann erscheinen Beispieldaten.

GitHub Pages geht im kostenlosen Tarif nur für **öffentliche** Repositories. Im Repository liegt nur Code, keine Projektdaten; die Daten bleiben in Grist. Für ein privates Repository mit Pages braucht es GitHub Pro.

## 2. Neue Grist-Datei

1. In Grist **Neues Dokument → Leeres Dokument**. Grist legt dabei eine leere `Table1` an, die darf bleiben.
2. **Neu hinzufügen → Seite hinzufügen → Widget auswählen: Benutzerdefiniert**, Daten: `Table1`, **Seite hinzufügen**.
3. Rechts im Bereich „Benutzerdefiniert“: **Benutzerdefinierte URL** wählen und `https://<DEIN-NAME>.github.io/ava-app/widget/` einfügen.
4. **Zugriffsebene: Vollständiger Dokumentzugriff** (sonst kann die App nichts speichern).
5. Die App zeigt „Willkommen“. **Tabellen anlegen** klicken. Mit dem Häkchen „Beispielprojekt“ gibt es gleich etwas zum Ausprobieren. Ohne Häkchen fragt die App gleich nach dem ersten Projekt.
6. Links unten ⚙ Einstellungen: Büro-Angaben, Logo, Titel im Druck und Firmen eintragen.

![Einrichtung](bilder/0_Einrichtung.png)

Tipp: Die Seite mit dem Widget in Grist so breit wie möglich machen (die anderen Widgets der Seite entfernen). Die App ist für 1280 px und mehr gedacht und funktioniert ab etwa 1024 px.

## 3. Arbeiten

Links steht eine schmale Leiste: oben senkrecht das gewählte Projekt als **Nummer-ID** (z. B. „2601-ABC“), darunter das Register **AVA**, unten ⚙ Einstellungen.

### Projektspalte

Ein Klick auf die Projektnummer öffnet daneben eine Spalte mit den Projektdaten zum direkten Bearbeiten (gespeichert beim Verlassen eines Feldes) und dem Auswahlfeld **Status** (laufend · abgeschlossen). „wechseln ▾“ oben zeigt die anderen Projekte. Ganz unten fährt der Reiter **Projekte** die Liste aus: „+ Neues Projekt“, daneben „Projekt löschen“ (Projekt ohne LV) bzw. „Projekt archivieren“ (abgeschlossenes Projekt mit LVs), darunter der Filter **Laufend · Abgeschlossen** und die Projekte. ✕ oder Esc schließt die Spalte.

![Projektspalte](bilder/2_Projektspalte.png)

### LVs des Projekts

![LVs](bilder/1_LVs.png)

Die LVs des Projekts mit Fortschritt und Netto-Summe. „+ Neues LV“: Bezeichnung, Gewerk. Leer, als Kopie oder als Kostenschätzung nach DIN 276. ⋯ bietet Kopieren, Zurück auf Entwurf und Löschen.
Ein Klick auf ein LV öffnet es. Oben stehen „← LVs“ (zurück zur Liste), die Auswahl der anderen LVs des Projekts und rechts die vier Schritte:

| Schritt | Was man tut |
|---|---|
| **1 Schreiben** | In die Seite klicken und schreiben. Über der gewählten Zeile erscheint die Leiste. Strg/Cmd + Enter = neue Position. Im Mengenfeld `=Grundfläche × 0,8` rechnet mit den Variablen links. |
| **2 Ausschreiben** | Frist und Vergabeart auf dem Deckblatt eintragen. Rechts Firmen wählen. „LV als PDF“ und „Excel zum Ausfüllen“ erzeugen und verschicken. **Ausschreibung starten** legt die Anfragen an und schreibt die OZ fest. |
| **3 Vergeben** | Angebotsdateien links hineinziehen (Excel, CSV, GAEB X84). Die App ordnet über die OZ zu. Preise lassen sich in jeder Zelle von Hand ändern. **Zuschlag erteilen**, dann **Vergabevorschlag drucken**. |
| **4 Abrechnen** | Erst nach dem Zuschlag. **+ Rechnung** erfassen, dann in der Prüftabelle die Mengen lt. Firma und die geprüften Mengen eintragen (gekürzt = Grund angeben). Rechts unten steht der Rechenweg bis zum Zahlbetrag. Die Prüffrist steht an der Rechnung. **Freigeben**. |

![Schreiben](bilder/3_LV_Schreiben.png)

![Ausschreiben](bilder/4_LV_Ausschreiben.png)

![Vergeben](bilder/5_LV_Vergeben.png)

![Abrechnen](bilder/6_LV_Abrechnen.png)

### Drucken

Drucken öffnet zuerst eine **Druckvorschau** in einem neuen Fenster: alle Seiten, oben „Schließen“ und „Drucken“. Im Druckfenster „Als PDF speichern“ wählen. Falls kein Fenster aufgeht: Pop-ups für die Grist-Adresse erlauben.

**Titel im Druck:** In ⚙ Einstellungen unter „Titel im Druck“ lässt sich für jeden Ausdruck ein eigener Titel eintragen, z. B. „Kostenberechnung“ statt „Kostenanschlag“ oder „Angebotsanfrage“ statt „Leistungsverzeichnis“. Leere Felder nehmen den Vorschlag.

![Titel im Druck](bilder/8_Titel_im_Druck.png)

### Projekt archivieren

Damit die Arbeitsdatei schlank bleibt, wandern abgeschlossene Projekte einmal im Jahr ins Archiv.

1. In Grist eine **Kopie der ganzen Datei** speichern, z. B. „AVA Archiv 2027“. Darin bleiben alle Projekte vollständig erhalten.
2. In der Arbeitsdatei beim Projekt den Status auf **abgeschlossen** setzen.
3. In der Projektspalte unten **Projekt archivieren** wählen, „Die Kopie ist gespeichert“ ankreuzen, **Archivieren**.

Die App entfernt dann LVs, Titel, Positionen, Angebote, Preise, Rechnungen, Mengen und Variablen des Projekts. Firmen und Einstellungen bleiben. Solange die Datei offen ist, macht Strg/Cmd + Z das rückgängig.

![Archivieren](bilder/7_Archivieren.png)

## 4. Update auf eine neue Version

1. Neue Dateien ins Repository übernehmen (Pull Request mergen oder hochladen).
2. Nach etwa einer Minute in Grist das Widget neu laden (Seite neu laden reicht).
3. Wenn eine Version neue Spalten braucht, zeigt die App „Datenmodell ergänzen“. Ein Klick legt sie an, vorhandene Daten bleiben.

## 5. Datenmodell

| Tabelle | Spalten |
|---|---|
| **Projekte** | Projektnummer, Kuerzel (ID), Projektname, Bauherr, Strasse, PLZ, Ort, Status (laufend · abgeschlossen) |
| **Leistungsverzeichnisse** | LV_Nummer, LV_Bezeichnung, Projekt → Projekte, Gewerk, Bearbeitungsstand (Entwurf · Ausschreibung · Beauftragt), Vorbemerkung, Nachbemerkung, Vergabeverfahren, Angebotsfrist, Ausfuehrung, Ort_Angebotsabgabe |
| **Titel** | Titelnummer, Titelbezeichnung, Leistungsverzeichnis → LV, Uebergeordnet → Titel, Sortierung, Vorbemerkung, Nachbemerkung |
| **Positionen** | Titel → Titel, Positionsnummer (OZ), Sortierung, Kurztext, Langtext, Menge, Mengenformel, Einheit, Einheitspreis (Kostenansatz), Gesamtpreis (Formel), Positionstyp, LV (Formel) |
| **Variablen** | Projekt → Projekte, Name, Formel, Wert, Einheit, Sortierung |
| **Firmen** | Name, Gewerke (Text, mit Komma), Ansprechpartner, E_Mail, Telefon, Strasse, PLZ, Ort |
| **Angebote** | LV → LV, Firma → Firmen, Status (angefragt · abgegeben · Zuschlag · Absage · ausgeschlossen), Angefragt_am, Eingang, Quelle, Nachlass_Prozent, Summe_lt_Bieter, Bemerkung, Einbehalt_Ausfuehrung_Prozent, Einbehalt_Gewaehrleistung_Prozent, Skonto_Prozent, Skonto_Tage |
| **Angebotspreise** | Angebot → Angebote, Position → Positionen, EP, Enthalten, GB (Formel) |
| **Rechnungen** | LV → LV, Angebot → Angebote, Lfd_Nr, Art (Abschlag · Teilschluss · Schluss · Einzelrechnung), Nummer_Firma, Rechnungsdatum, Eingang, Leistung_bis, Summe_lt_Firma, Status (eingegangen · in Prüfung · geprüft · freigegeben · zurückgewiesen), Geprueft_am, Freigegeben_am, Freigegeben_Betrag, Bemerkung |
| **Rechnungsmengen** | Rechnung → Rechnungen, Position → Positionen, Menge_Firma, Menge_geprueft, Grund, Betrag (Formel) |

Büro-Angaben, MwSt., Logo und Titel im Druck speichert Grist in den Optionen des Widgets.
Die Tabellen- und Spaltennamen sind dieselben wie in der LV-App 1.x. Projekte, LVs und Firmen lassen sich deshalb übernehmen (Grist: Tabelle als CSV exportieren und in die neue Datei importieren).

## Geplant

Laut Fahrplan: Kostengruppen nach DIN 276 und Register „Kosten“ (2.1), Positionen und Titel aus anderen LVs übernehmen (2.2), GAEB X83 an die Bieter (2.3), E-Rechnung einlesen (2.4).
