---
title: Der Bildschirm von TakeoffCraft
summary: Ein Rundgang durch das Fenster nach den Namen auf dem Bildschirm – die Symbolleiste, die Blattliste, das Blatt, der Bereich Positionen, die Mengentabelle und die Statusleiste.
keywords: Bildschirm, Layout, Layouts, Menüband, Projektbrowser, Werkzeugkasten, Infofeld, Symbolleiste, Bereiche, Blattliste, Positionsbereich, Mengen, Statusleiste, Rundgang, Oberfläche
from: 27a9c34d
---

TakeoffCraft füllt das Browserfenster unter der App-Leiste von CadCraft. Von oben nach unten und von links nach rechts:

| Teil | Wo | Wofür |
|---|---|---|
| App-Leiste | Ganz oben | Der App-Name, die Version, {{ui:Über TakeoffCraft}}, {{ui:Hilfe}} ({{key:F1}}), {{ui:Für Offline speichern}}, {{ui:Einstellungen}} ({{key:Mod+,}}), die Schaltfläche {{ui:Vollbild}} und der Design-Umschalter {{ui:Papier}} / {{ui:Modell}}. |
| Symbolleiste | Unter der App-Leiste | Jeder Befehl, in Gruppen: {{ui:Datei}}, {{ui:Bearbeiten}}, {{ui:Ansicht}}, {{ui:Export}}, {{ui:Maßstab}}, {{ui:Ermittlung}}. |
| Blätter | Links | Jede Seite jedes geöffneten PDFs, mit einem Vorschaubild, seinem Maßstab und seiner Markierungszahl. |
| Das Blatt | Mitte | Die geöffnete Seite. Sie messen hier. |
| Positionen | Rechts | Ihre Positionen der Mengenermittlung, die Einstellungen der ausgewählten Position und die ausgewählte Markierung. |
| Mengen | Unten | Mengen und Kosten nach Position oder nach Blatt sowie die Auftragssumme. |
| Statusleiste | Ganz unten | Die laufende Messung, Meldungen, den 45°-Hinweis und den Zoom. |

## Die Symbolleiste

Fahren Sie über eine Schaltfläche, um zu sehen, was sie tut und welche Taste sie hat.

| Gruppe | Schaltflächen |
|---|---|
| {{ui:Datei}} | {{ui:Neu}} (leere Mengenermittlung), {{ui:PDFs öffnen}} ({{key:Mod+O}}), {{ui:Ermittlung öffnen}} (ein `.takeoffcraft`-Projekt oder eine ältere `.takeoff.json`), {{ui:Ermittlung speichern}} ({{key:Mod+S}}) |
| {{ui:Export}} | Ein Menü: {{ui:XLSX}}, {{ui:CSV}}, {{ui:Markiertes PDF}} |
| {{ui:Maßstab}} | {{ui:Kalibrieren}} ({{key:K}}), {{ui:Prüfen}} ({{key:D}}) und die Liste {{ui:Voreinstellung}} |
| {{ui:Ermittlung}} | {{ui:Auswählen}} ({{key:V}}), {{ui:Länge}} ({{key:L}}), {{ui:Fläche}} ({{key:A}}), {{ui:Kreis}} ({{key:O}}), {{ui:Bogen}} ({{key:R}}, ein Ein-/Aus-Schalter), {{ui:Abzug}} ({{key:E}}, ein Ein-/Aus-Schalter), {{ui:Aussparung}} ({{key:X}}), {{ui:Zählen}} ({{key:C}}), {{ui:Auto-Zählen}} ({{key:S}}) |
| {{ui:Bearbeiten}} | {{ui:Rückgängig}} ({{key:Mod+Z}}), {{ui:Wiederholen}} ({{key:Mod+Y}}), {{ui:Kopieren}} ({{key:Mod+C}}), {{ui:Einfügen}} ({{key:Mod+V}}) und {{ui:Mehr}}: {{ui:Ausschneiden}}, {{ui:Kopieren}}, {{ui:Einfügen}}, {{ui:An gleicher Position einfügen}}, {{ui:Duplizieren}}, {{ui:Löschen}}, {{ui:Alles auswählen}}, {{ui:Auswahl aufheben}} |
| {{ui:Ansicht}} | {{ui:Seite einpassen}} ({{key:F}}), {{ui:Breite einpassen}} ({{key:W}}) |

Das Werkzeug, das Sie verwenden, ist gedrückt dargestellt. Die Schaltflächen {{ui:Bogen}} und {{ui:Abzug}} bleiben gedrückt, solange sie eingeschaltet sind.

## Blätter (links)

- **Blätter suchen** filtert die Liste nach Blattname, Dateiname oder Seitenbeschriftung.
- Jedes Blatt zeigt ein Vorschaubild (beim Scrollen gezeichnet), seinen Namen und entweder seinen Maßstab oder **Kein Maßstab**.
- Die rechte Seite jeder Zeile zeigt, wie viele Markierungen das Blatt hat. Solange eine Position hervorgehoben ist, zeigt sie stattdessen, wie viele Markierungen dieser Position auf dem Blatt sind.
- Klicken Sie auf ein Blatt, um es zu öffnen. {{key:PageDown}} und {{key:PageUp}} gehen zum nächsten und vorherigen Blatt in der Liste.
- Wenn eine Mengenermittlung PDFs abdeckt, die nicht geöffnet sind, nennt eine Notiz unter der Liste sie. Siehe [Mengenermittlung speichern und erneut öffnen](topic:save-and-reopen).

Blattnamen kommen aus dem PDF: Eine Seitenbeschriftung wie `A-101` wird zum Blattnamen. Eine Seite ohne Beschriftung erhält den Namen ihrer Datei und Seitenzahl, etwa „Pläne, Seite 3“. Bei mehreren geöffneten PDFs zeigen beschriftete Blätter auch den Dateinamen.

## Das Blatt (Mitte)

- Die Leiste unter dem Blatt zeigt den Blattnamen und seinen Maßstab oder „Noch kein Maßstab: Voreinstellung wählen oder kalibrieren“. Ihre Schaltflächen: {{ui:MarkupCraft}} (wenn diese App das PDF annehmen kann; siehe [Mengenermittlung beginnen und einen Planssatz öffnen](topic:open-plan-set)), {{ui:Vergleichen}} (eine ältere Version des Blatts über diesem: [Ein überarbeitetes Blatt vergleichen](topic:compare-revisions)), „(n) zu prüfen“ (markierte Einträge, wenn welche vorhanden sind) und {{ui:3D}} (die [3D-Prüfansicht](topic:check-in-3d)).
- Bevor ein PDF geöffnet ist, zeigt die Mitte eine kurze Anleitung mit fünf Schritten.
- Das Mausrad zoomt am Zeiger. Ziehen verschiebt. Siehe [Tastatur und Maus](topic:keyboard).
- Während Sie {{ui:Auto-Zählen}} verwenden, erscheint oben auf dem Blatt eine Leiste mit ihren Bedienelementen.

## Positionen (rechts)

Oben die Liste {{ui:Angebotsbereich}}: das Gebäude, Geschoss oder die Phase, in die neue Markierungen kommen ([Angebotsbereiche](topic:bid-areas)).

- {{ui:Neue Position}} öffnet ein kleines Formular: ein Name, ein Typ ({{ui:Länge (linear)}}, {{ui:Fläche}} oder {{ui:Zählung}}) und {{ui:Hinzufügen}}.
- Die Liste zeigt die Farbe, das Typsymbol, den Namen und die Menge jeder Position. Klicken Sie auf eine Position, um mit ihr zu zeichnen und ihre Markierungen auf jedem Blatt hervorzuheben. Klicken Sie erneut, um die Hervorhebung zu beenden.
- Unter der Liste steht der Positionseditor **Position: (Name)**: Name, Typ, Farbe, Einheit, Höhe oder Tiefe, Verschnitt, Material- und Lohnsätze, die gemessenen Werte und der {{ui:Kalkulationsbaustein}}. Siehe [Positionen für die Mengenermittlung anlegen](topic:create-items).
- **Ausgewählte Markierung** erscheint, wenn Sie eine Markierung auswählen: zu welcher Position sie gehört, ihr Blatt, ihre Messwerte und Schaltflächen wie {{ui:Aussparung hinzufügen}} und {{ui:Markierung löschen}}. Mit mehreren ausgewählten Markierungen wird daraus **Ausgewählte Markierungen**: wie viele von jeder Position, und {{ui:Kopieren}}, {{ui:Duplizieren}}, {{ui:Ausschneiden}} und {{ui:Markierungen löschen}}.
- Der Positionseditor endet mit {{ui:Position kopieren}} und {{ui:Position duplizieren}}: eine Position mit Kalkulationsbaustein und Kosten, ohne Markierungen. Siehe [Markierungen kopieren, einfügen und duplizieren](topic:copy-paste).

## Mengen (unten)

- {{ui:Nach Position}} listet jede Position und ihre Bestandteile aus dem Kalkulationsbaustein mit Menge, Verschnitt, Sätzen und erweiterten Kosten. Sie können Verschnitt und Sätze direkt in die Tabelle eintippen.
- {{ui:Nach Blatt}} listet die Menge jeder Position auf jedem Blatt.
- Eine Warnung, die mit **Unvollständig:** beginnt, erscheint, wenn etwas aus den Summen ausgelassen wird.
- {{ui:Auftragssumme}} steht rechts in der Kopfzeile.
- Die Pfeilschaltfläche ganz rechts blendet die Tabelle aus oder ein, um dem Blatt mehr Platz zu geben.

Siehe [Mengen und Kalkulation lesen](topic:read-quantities).

## Statusleiste (unten)

Von links nach rechts: die laufende Messung, während Sie zeichnen (Länge, Fläche, Radius oder ein Prüfergebnis), das Feld {{ui:Eingabe}}, während Sie eine Länge eintippen, Meldungen von TakeoffCraft, der Hinweis „Shift rastet auf 45° ein“ (oder „Rastet auf 45° ein; Shift gibt den Winkel frei“, wenn das in den [Einstellungen](topic:settings) eingeschaltet ist), die Schaltfläche {{ui:Fang}} (Einrasten an den Linien der Zeichnung, eingeschaltet, wenn sie hervorgehoben ist; {{key:F3}}) und der Zoomprozentsatz.

:::tip
Lesen Sie die Statusleiste, wenn etwas nicht passiert. TakeoffCraft erklärt dort, warum es einen Klick abgelehnt hat, etwa „Dieses Blatt hat noch keinen Maßstab“.
:::

## Andere Layouts

Alles oben Beschriebene ist das Layout {{ui:CadCraft klassisch}}, der Start. {{ui:Einstellungen}} ({{key:Mod+,}}) › {{ui:Global}} › {{ui:Layout}} bietet zwei weitere; dieselben Werkzeuge und Tasten funktionieren in allen dreien, und wenn Sie {{ui:CadCraft klassisch}} erneut wählen, kehrt jedes Bedienelement an seinen alten Platz zurück.

| Layout | In TakeoffCraft |
|---|---|
| {{ui:Menüband und Projektbrowser}} | Das {{ui:Menüband Mengenermittlung}} quer über dem Bildschirm ([Menüs, Tasten und Maus](topic:menus-keys-and-mouse)), eine Leiste für das laufende Werkzeug, eine Registerkarte für jedes geöffnete Blatt (der Modellbereich und die Layouts einer Zeichnung sind ebenfalls Blätter) mit den Maßstabsvoreinstellungen und {{ui:Seite einpassen}} unter dem Blatt. Der linke Bereich enthält {{ui:Eigenschaften}} (die ausgewählte Position, Notiz oder Markierung) über dem {{ui:Mengenermittlungs-Browser}}: {{ui:Blätter}} (klicken Sie, um es in einem Tab zu öffnen), {{ui:Konditionen}} (klicken Sie, um mit ihr zu zeichnen) und {{ui:Kalkulation}} (die Summe jeder Position und die Auftragssumme); die Vorschaubilder sind sein zweiter Reiter. |
| {{ui:Werkzeugkasten und Infofeld}} | Die Symbolleiste über dem Blatt, ein Infofeld mit dem {{ui:Angebotsbereich}}, dem laufenden Werkzeug oder der Auswahl und der Blattleiste, eine Spalte mit den Mengenermittlungswerkzeugen links, ein Reiter für jedes Blatt, und {{ui:Fang}} sowie der Zoom unter dem Blatt. |

Während die [3D-Prüfansicht](topic:check-in-3d) geöffnet ist, treten die Registerkarten der Blätter und die Leiste unter dem Blatt zur Seite; schließen Sie die 3D-Ansicht, um wieder zu messen. Auf einem Telefon läuft immer das Telefon-Layout.

## Vollbild und Designs

Die Schaltfläche {{ui:Vollbild}} in der App-Leiste oder {{key:Ctrl+Shift+F}} (Control auf jeder Plattform, auch auf einem Mac) wechselt zwischen normal, Vollbild und Vollbild mit ausgeblendeten Leisten. Mit ausgeblendeten Leisten bewegen Sie den Zeiger zum oberen Rand, um sie wieder einzublenden.

{{ui:Papier}} ist das helle Design und {{ui:Modell}} das dunkle. Im Modus {{ui:Modell}} wird die Zeichnung auf dem Bildschirm invertiert gezeigt (helle Linien auf dunklem Grund); Exporte werden nie verändert.
