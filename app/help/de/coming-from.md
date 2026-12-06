---
title: Umstieg von anderer Mengenermittlungs-Software
summary: Wie die Gewohnheiten spezialisierter Mengenermittlungsprogramme und PDF-Markierungswerkzeuge auf TakeoffCraft abgebildet werden und welche Unterschiede Sie stolpern lassen.
keywords: Umstieg, migrieren, Bedingungen, Teile, Messwerkzeuge, Markierungsliste, Mengenverknüpfung, Gewohnheiten, Unterschiede, Vergleichen
from: 91c2a47a
---

Wenn Sie mit PlanSwift oder mit den Messwerkzeugen von Bluebeam Revu eine Mengenermittlung gemacht haben, wird Ihnen der größte Teil von TakeoffCraft vertraut vorkommen: ein Plansatz, ein Maßstab je Blatt, Dinge, die Sie messen, und eine bepreiste Summe. Das Zusammenspiel der Teile ist an manchen Stellen anders, und diese Stellen stehen unten.

Wenn Sie PlanSwift oder On-Screen Takeoff kennen, wählen Sie in {{ui:Einstellungen}} › {{ui:TakeoffCraft}} › {{ui:Menüs, Tasten und Maus}} den Stil {{ui:Ermittlungsarbeitsplatz}}: eine Menüleiste mit Datei, Bearbeiten, Ansicht, Maßstab, Ermittlung, Positionen, Markierung und Export über einer Reihe der Mengenermittlungswerkzeuge, mit den Maßstabsvoreinstellungen in der Blattleiste. Siehe [Menüs, Tasten und Maus](topic:menus-keys-and-mouse).

## Gewohnheiten zugeordnet

| Sie sind es gewohnt | In TakeoffCraft |
|---|---|
| Einen Auftrag oder ein Projekt öffnen, das die Pläne speichert (PlanSwift) | Öffnen Sie die PDFs und die Projektdatei `.takeoffcraft` nebeneinander. Das Projekt speichert nur die Mengenermittlung; die PDFs bleiben Ihre eigenen Dateien. |
| Eine Markierungsliste mit Notizen, Wolken und Hervorhebungen (Bluebeam) | {{ui:Markierung}} auf der Blattleiste: Notizen, Wolken und Hervorhebungen mit einem Status (Offen, Beantwortet, Geschlossen), aufgelistet unter **Markierungen** und im markierten PDF gezeichnet. Siehe [Notizen, Wolken und Hervorhebungen](topic:markups). |
| Messungen, die als Markierungen im PDF gespeichert sind (Bluebeam) | Die Mengenermittlung steht in der Datei `.takeoffcraft`. {{ui:Markiertes PDF}} schreibt eine Kopie mit der darin gezeichneten Mengenermittlung zum Weitergeben; {{ui:PDF mit Mengenermittlung darin}} schreibt eine Kopie, die die Mengenermittlung trägt und sich in TakeoffCraft wieder öffnen lässt. |
| Positionen der Mengenermittlung (PlanSwift), eigene Messwerkzeuge im Werkzeugkasten (Bluebeam) | **Positionen** unter {{ui:Positionen}}: Name, Typ, Farbe, Einheit, Höhe oder Tiefe, Verschnitt, Sätze. |
| Teile und Baugruppen mit Formeln (PlanSwift) | Der {{ui:Kalkulationsbaustein}} der Position: Bestandteile mit einer Formel, die `L H A N P` verwendet. |
| Den Seitenmaßstab festlegen oder kalibrieren (beides) | Liste {{ui:Voreinstellung}} oder {{ui:Kalibrieren}} in der Gruppe {{ui:Maßstab}}, je Blatt. {{ui:Prüfen}} misst eine bekannte Abmessung. |
| Einen Maßstab auf einen Seitenbereich anwenden | Noch nicht: Stellen Sie jedes Blatt einzeln ein. |
| Ansichtsfenster mit unterschiedlichen Maßstäben auf einem Blatt (Bluebeam) | Noch nicht: ein Maßstab je Blatt. |
| Polylängen- und Flächenwerkzeuge (Bluebeam), lineare und Flächenermittlung (PlanSwift) | {{ui:Länge}} ({{key:L}}) und {{ui:Fläche}} ({{key:A}}). |
| Halten von Shift für gerade Linien | {{key:Shift}} rastet in 45°-Schritten ein, dieselbe Idee. |
| Einrasten an den Linien der Zeichnung | Standardmäßig an: Enden, Mittelpunkte, Schnittpunkte und der nächste Punkt auf einer Linie, mit {{key:F3}} zum Ausschalten, wie in CAD-Programmen. |
| Zählwerkzeug (beide) | {{ui:Zählen}} ({{key:C}}). |
| Visuelle Suche nach Symbolen (Bluebeam) | {{ui:Auto-Zählen}} ({{key:S}}): ein Symbol markieren, prüfen, hinzufügen. |
| Aussparungen oder Abzüge in Flächen | {{ui:Aussparung}} ({{key:X}}) auf einer ausgewählten Fläche, und runde Aussparungen. |
| Abzüge bei linearen Strecken | Ziehen Sie die Strecke durch und drücken Sie {{key:E}} ({{ui:Abzug}}) für die Öffnung. Siehe [Lineare Strecken messen](topic:measure-linear). |
| Bogensegmente in einer Polylinie | {{ui:Bogen}} ({{key:R}}): klicken Sie einen Punkt auf der Kurve, dann ihr Ende. |
| Die Markierungsliste mit Mengenspalten (Bluebeam) | Die Tabelle {{ui:Mengen}}, {{ui:Nach Position}} oder {{ui:Nach Blatt}}. |
| Kalkulationsraster mit Preisen (PlanSwift) | Dieselbe Tabelle: Verschnitt, Material und Lohn je Einheit, erweiterte Summen und die {{ui:Auftragssumme}}. |
| Export nach Excel | {{ui:XLSX}} mit lebenden Formeln oder {{ui:CSV}}. |
| Escape zum Stoppen eines Werkzeugs | {{key:Esc}} bricht ab und kehrt zu {{ui:Auswählen}} zurück. |
| Rechtsklick zum Abschließen | Ein Rechtsklick beendet hier eine Strecke oder schließt eine Fläche. Es gibt kein Kontextmenü per Rechtsklick. |

## Unterschiede, die Leute stolpern lassen

**Die Mengenermittlung steckt nicht in Ihrem PDF.** Nichts, was Sie tun, ändert Ihre PDFs. Speichern Sie die Datei `.takeoffcraft` und bewahren Sie sie bei den Zeichnungen auf. Wenn Sie jemandem das markierte PDF schicken, schicken Sie ihm keine bearbeitbare Mengenermittlung: Senden Sie die Projektdatei und die Original-PDFs oder ein [PDF mit Mengenermittlung darin](topic:save-and-reopen#keep-the-takeoff-inside-the-pdf).

**PDFs werden nach ihrem Inhalt zugeordnet, nicht nach dem Namen.** Ein überarbeitetes Blatt, das unter dem alten Dateinamen gespeichert wurde, ist für TakeoffCraft eine neue Datei, ohne Maßstab und ohne Markierungen. Ihre alten Markierungen bleiben an der alten Version und werden weiter gezählt. Siehe [Mengenermittlung speichern und erneut öffnen](topic:save-and-reopen#when-a-pdf-has-changed).

**Markierungen ohne Maßstab werden ausgelassen, nicht als null gezählt.** Hat ein Blatt keinen Maßstab, werden seine Strecken und Flächen nicht gezählt, und die Tabelle sagt „Unvollständig“. In vielen Programmen würden Sie einfach 0 sehen. Siehe [Maßstab festlegen](topic:set-the-scale#why-unscaled-sheets-are-not-counted-as-zero).

**Es gibt kein Raten der Seitengröße.** Voreinstellungen gehen davon aus, dass das PDF in voller Größe gedruckt ist. Ein halb großes PDF oder ein „an Seite angepasstes“ braucht {{ui:Kalibrieren}}. Verwenden Sie immer {{ui:Prüfen}}.

**Eine Position, ein Haupttyp, mehr auf Wunsch.** Eine Position ist linear, Fläche oder Zählung, und ihr Typ wird fest, sobald sie Markierungen hat. Eine Bedingung, die Ihnen Fläche und Umfang gibt, ist eine Flächenposition: Ihr Umfang ist die Variable `P`. Eine Wand mit Länge und Fläche ist eine lineare Position mit Höhe. Für eine Position mit mehreren Bedingungen, etwa einen Raum mit Boden, Sockel und Türen, aktivieren Sie unter **Auch messen** die anderen Arten: Jede wird in ihrer eigenen Zeile bepreist. Siehe [Eine Position, mehrere Arten von Markierungen](topic:create-items#one-item-several-kinds-of-marks).

**Formeln rechnen mit Summen.** Formeln der Kalkulationsbausteine verwenden die Summen der Position über alle Blätter, nicht jede Strecke einzeln. `N` (die Anzahl der Strecken oder Flächen) ist für Zusatzteile je Strecke da, etwa ein zusätzlicher Ständer je Wand.

**Der Umfang enthält Aussparungen.** Das `P` einer Fläche addiert die Kanten ihrer Löcher. Siehe [Flächen mit Aussparungen messen](topic:measure-areas#read-the-area).

**Ziehen verschiebt.** Ein Ziehen mit der linken Taste auf dem Blatt verschiebt in jedem Werkzeug außer {{ui:Auto-Zählen}}. Sie müssen nie zu einem Verschiebewerkzeug wechseln. Das Mausrad zoomt; es scrollt nicht.

**Eine Wiederherstellungskopie, keine Cloud.** TakeoffCraft behält eine Kopie Ihrer Arbeit in diesem Browser und bietet sie nach einem Absturz wieder an ([Wenn der Tab oder der Browser stoppt](topic:save-and-reopen#if-the-tab-or-the-browser-stops)). Die Mengenermittlung müssen Sie aber selbst speichern: {{key:Mod+S}}. Cloud-Speicherung ist noch nicht verfügbar.

**Alles liegt im Browser.** Sie müssen nichts installieren, und die Pläne werden nie hochgeladen. Für eine Desktop-App kommt TakeoffCraft mit CadCraft Studio und den anderen sieben Apps.

## Noch nicht verfügbar

Maßstabsbereiche pro Blatt sind noch nicht umgesetzt. Die vollständige Liste und was Sie stattdessen tun können, finden Sie unter [Was noch nicht umgesetzt ist](topic:not-built-yet).
