---
title: Notizen, Wolken und Hervorhebungen
summary: Markieren Sie Fragen und Änderungen auf den Blättern mit Notizen, Überarbeitungswolken und Hervorhebungen, verfolgen Sie jede als offen, beantwortet oder geschlossen und senden Sie sie im markierten PDF.
keywords: Markierung, Markierungen, Notiz, Kommentar, Frage, RFI, Wolke, Überarbeitungswolke, Hervorhebung, Status, offen, beantwortet, geschlossen, Prüfung, Markierungsliste
from: 8c49b9e3
---

Markierungen dienen dazu, festzuhalten oder nachzufragen, was Sie beim Aufnehmen der Mengen bedenken müssen: „Grundtyp bestätigen“, eine Überarbeitungswolke um eine geänderte Wand, eine hervorgehobene Notiz im Plan. Sie liegen auf dem Blatt mit einem Status, sind an einer Stelle aufgelistet und werden im markierten PDF gedruckt. Sie werden **nie gezählt**: keine Menge, keine Kosten.

## Eine hinzufügen

Öffnen Sie {{ui:Markierung}} auf der Leiste über dem Blatt und wählen Sie:

| Markierung | So |
|---|---|
| {{ui:Notiz}} | Klicken Sie, wo sie hinkommt, tippen Sie die Notiz ein und wählen Sie {{ui:Hinzufügen}}. Sie erscheint als runde Nadel mit ihrer ersten Zeile daneben. |
| {{ui:Wolke}} | Klicken Sie auf eine Ecke, dann auf die gegenüberliegende, und tippen Sie eine Notiz ein (oder lassen Sie sie leer). Um das Rechteck entsteht eine gewellte Überarbeitungswolke. |
| {{ui:Hervorhebung}} | Klicken Sie auf zwei Ecken: ein durchsichtiges gelbes Rechteck, mit einer Notiz, wenn Sie möchten. |

{{key:Esc}} nach der ersten Ecke bricht ab. Das Werkzeug bleibt für die nächste aktiv; {{key:V}} führt zurück zu {{ui:Auswählen}}.

## Status und Bearbeiten

Klicken Sie mit {{ui:Auswählen}} auf eine Markierung, um sie auszuwählen. Das rechte Bedienfeld zeigt **Markierung**: ihre Art und ihr Blatt, ihren **Status** – Offen, Beantwortet oder Geschlossen – und ihren Text, den Sie ändern können. {{key:Delete}} (oder {{ui:Löschen}}) entfernt sie; {{key:Mod+Z}} bringt sie zurück.

Die Nadel einer Notiz ist orange, solange sie offen ist, blau, wenn sie beantwortet ist, und grau, wenn sie geschlossen ist; eine geschlossene Wolke wird grau.

## Die Liste

**Markierungen** im rechten Bedienfeld listet jede Markierung der Mengenermittlung mit ihrem Status und zeigt, wie viele noch offen sind. Aktivieren Sie **Nur offene**, um zu sehen, was noch zu klären ist. Klicken Sie auf eine Zeile, um zu ihrem Blatt zu gehen und sie auszuwählen.

## Teilen

- {{ui:Markiertes PDF}} zeichnet sie auf die Seiten: Hervorhebungen, Wolken und Nadeln, jeweils mit einem Kasten, der ihren Status in Großbuchstaben angibt (OFFEN, BEANTWORTET, GESCHLOSSEN) und ihren Text. Eine Seite mit Markierungen, aber ohne Mengenmarkierungen, ist ebenfalls enthalten.
- {{ui:XLSX}} fügt ein Arbeitsblatt **Markierungen** hinzu: Blatt, Art, Status und Text, eine Zeile je Markierung.
- Sie werden in der Datei `.takeoffcraft` und in einem [PDF mit Mengenermittlung darin](topic:save-and-reopen#keep-the-takeoff-inside-the-pdf) gespeichert.
