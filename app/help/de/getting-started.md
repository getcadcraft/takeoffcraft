---
title: Erste Schritte mit TakeoffCraft
summary: Was TakeoffCraft macht, wo es läuft, und Ihre erste gemessene und bepreiste Position aus einem PDF-Planssatz.
keywords: Start, erste Mengenermittlung, Schnellstart, Einführung, Kalkulation, Mengenermittlung, Planssatz, pdf
from: 9dc5cdb0
---

TakeoffCraft misst Planssätze, PDFs sowie DWG- und DXF-Zeichnungen und macht aus den Messungen eine bepreiste Kalkulation. Sie öffnen die Dateien (eine Zeichnung zählt direkt anhand ihrer Blöcke: siehe [DWG- oder DXF-Zeichnung öffnen](topic:open-a-drawing)), geben jedem Blatt einen Maßstab (eine Zeichnung bringt ihren eigenen mit), legen **Positionen** an (einen Wandtyp, einen Bodenbelag, eine Armatur) und klicken auf die Blätter, um sie abzunehmen. Mengen, Kosten und die Auftragssumme aktualisieren sich dabei fortlaufend. Sie können die Kalkulation als Tabelle exportieren und eine Kopie der PDFs mit Ihrer Mengenermittlung darauf.

Wenn Sie Mengen in anderen Programmen ermittelt haben, lesen Sie als Nächstes [Umstieg von anderer Mengenermittlungs-Software](topic:coming-from). Manches funktioniert hier anders.

## Wo es läuft

TakeoffCraft läuft in Ihrem Webbrowser. Öffnen Sie TakeoffCraft und der Bildschirm ist sofort bereit; Sie müssen nichts installieren.

- **Ihre PDFs bleiben auf Ihrem Computer.** Sie werden vom Browser geöffnet und nie hochgeladen. Speichern ist ein Download.
- Es funktioniert in aktuellen Versionen von Chrome, Edge, Firefox und Safari. Siehe [Browser und Computer](common:browsers).
- Es funktioniert ohne Internetverbindung, sobald Sie in der App-Leiste {{ui:Für Offline speichern}} wählen und sie {{ui:Offline bereit}} sagt. Siehe [Offline arbeiten](common:offline).
- Cloud-Speicherung ist noch nicht verfügbar. Als Desktop-App kommt TakeoffCraft mit CadCraft Studio und den anderen sieben Apps.

## Ihre erste Mengenermittlung in zehn Schritten

Diese Anleitung misst einen Wandtyp und bepreist ihn. Sie dauert wenige Minuten mit jedem beliebigen Plan.

1. Wählen Sie {{ui:PDFs öffnen}} in der Gruppe {{ui:Datei}} der Symbolleiste (oder drücken Sie {{key:Mod+O}}), wählen Sie ein oder mehrere PDFs und wählen Sie Öffnen. Sie können die PDFs auch überall auf der Seite ablegen.
   Die Blätter erscheinen links, und das erste Blatt öffnet sich in der Mitte.
2. Suchen Sie den gedruckten Maßstab des Blatts in seinem Schriftfeld oder unter einem Zeichnungstitel.
3. Öffnen Sie die Liste {{ui:Voreinstellung}} in der Gruppe {{ui:Maßstab}} und wählen Sie diesen Maßstab, etwa `1/4" = 1'-0"`.
   Die Leiste unten auf dem Blatt zeigt jetzt „Maßstab 1/4" = 1'-0"“.
4. Wählen Sie {{ui:Prüfen}} (oder drücken Sie {{key:D}}) und klicken Sie auf die beiden Enden einer Bemaßung in der Zeichnung.
   Die Anzeige in der Statusleiste unten links sollte der gedruckten Bemaßung entsprechen. Wenn nicht, siehe [Maßstab festlegen](topic:set-the-scale).
5. Wählen Sie im Bereich {{ui:Positionen}} rechts {{ui:Neue Position}}, tippen Sie einen Namen wie `Innenwandtyp A` ein, lassen Sie den Typ auf {{ui:Länge (linear)}} und wählen Sie {{ui:Hinzufügen}}.
6. Wählen Sie {{ui:Länge}} in der Symbolleiste (oder drücken Sie {{key:L}}).
7. Klicken Sie auf den Anfang einer Wand und dann auf jede Ecke entlang ihr. Doppelklicken Sie, drücken Sie {{key:Enter}} oder klicken Sie mit der rechten Taste, um die Strecke zu beenden.
   Die Strecke wird in der Farbe der Position gezeichnet, und ihre Länge erscheint neben der Position.
8. Tippen Sie im Positionseditor unter {{ui:Positionen}} `9'-0"` in {{ui:Höhe}}, `0.85` in {{ui:Material $/LF}} und `1.20` in {{ui:Lohn $/LF}} ein.
   Die Tabelle {{ui:Mengen}} unten zeigt die Länge, das erweiterte Material und den Lohn sowie die {{ui:Auftragssumme}}.
9. Wählen Sie {{ui:Ermittlung speichern}} (oder drücken Sie {{key:Mod+S}}).
   Ihr Browser lädt eine Datei `.takeoffcraft` herunter. Sie enthält Ihre Positionen, Maßstäbe und Markierungen und öffnet sich wieder über denselben PDFs.
10. Öffnen Sie das Menü {{ui:Export}} in der Symbolleiste und wählen Sie {{ui:XLSX}}, um die Kalkulation als Tabelle herunterzuladen.

:::tip
Drücken Sie {{key:Esc}}, um zu beenden, was Sie gerade tun, und zum Werkzeug {{ui:Auswählen}} zurückzukehren. {{key:Mod+Z}} macht jede Änderung rückgängig.
:::

## Als Nächstes lesen

- [Der Bildschirm von TakeoffCraft](topic:workspace) benennt jeden Teil des Fensters.
- [Mengenermittlung starten und einen Planssatz öffnen](topic:open-plan-set) behandelt mehrere PDFs und die Blattliste.
- [Positionen für die Mengenermittlung anlegen](topic:create-items) erklärt Typen, Einheiten, Verschnitt und Sätze.
- [Kalkulationsbausteine und Formeln](topic:assemblies) macht aus einer Messung Ständer, Plattenbahnen und mehr.
- [Tastatur und Maus](topic:keyboard) listet jede Taste auf.
