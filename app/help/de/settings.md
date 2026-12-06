---
title: TakeoffCraft-Einstellungen
summary: Längen in Zoll bis 1/16, 1/8 oder 1/4 anzeigen, neue Positionen mit einem Verschnittprozentsatz beginnen lassen, wählen, wo der Schieberegler von Auto-Zählen startet, an den Linien der Zeichnung oder an 45° einrasten, ohne Shift zu halten, festlegen, wie breit eine Tür sein darf, die die Raumfüllung schließt, und die Eckanzeige der 3D-Prüfansicht wählen.
keywords: Einstellungen, Voreinstellungen, Optionen, Genauigkeit, Brüche, Zoll, Rundung, Verschnitt, Standardverschnitt, Auto-Zählen, Schwelle, Übereinstimmung, Schieberegler, Einrasten, 45, Winkel, Shift, ViewCube, Achsensymbol, Eckanzeige, 3D, Einstellungen durchsuchen, Einstellung finden
from: 3d3bc4b2
---

Öffnen Sie {{ui:Einstellungen}} mit dem Zahnrad in der App-Leiste oder mit {{key:Mod+,}}. Die erste Registerkarte, {{ui:TakeoffCraft}}, enthält die Einstellungen, die zu dieser App gehören; {{ui:Allgemein}} enthält die, die alle CadCraft-Apps gemeinsam nutzen (Design, Bereiche, Symbolleiste). Die Einstellungen von TakeoffCraft gibt es nur in dieser App: Sie ändern sie hier, und dieser Browser merkt sie sich. {{ui:TakeoffCraft-Einstellungen zurücksetzen}} setzt sie auf den Ausgangswert zurück.

## Fuß und Zoll

Längen auf die nächsten **1/16"** (der Start), **1/8"** oder **1/4"** anzeigen. Dies ändert, wie Längen auf dem Blatt, in den Bereichen, in den Mengen und in der Statusleiste erscheinen.

Nur die Anzeige wird gerundet. Mengen, Kosten und Exporte werden aus den exakten Längen berechnet, und die Exporte zeigen immer 1/16".

## Verschnitt zum Start

Der Verschnittprozentsatz, mit dem jede neue Position beginnt: 0 % (der Start), 2 %, 3 %, 5 %, 7.5 %, 10 %, 15 % oder 20 %. Sie können für jede Position trotzdem einen anderen Verschnitt eintippen, im Positionseditor oder direkt in der Mengentabelle. Vorhandene Positionen behalten ihren eigenen Verschnitt.

## Auto-Zählen: wo der Schieberegler für die Übereinstimmung startet

Wo der Schieberegler {{ui:Übereinstimmung}} steht, wenn eine Suche von [Auto-Zählen](topic:auto-count) fertig ist, von 50 % bis 95 %; 75 % ist der Start. Niedriger bietet Ihnen mehr ähnliche Symbole zum Ablehnen; höher bietet weniger. Sie können den Schieberegler während jeder Prüfung weiterhin verschieben.

## An den Linien der Zeichnung einrasten

Am Anfang eingeschaltet. Während Sie messen oder kalibrieren, springt ein Punkt in der Nähe einer Linie des PDFs zu deren Ende, deren Mittelpunkt, einer Kreuzung oder dem nächsten Punkt darauf. {{key:F3}} und {{ui:Fang}} in der Statusleiste schalten es ebenfalls ein und aus. Mehr: [An den Linien der Zeichnung einrasten](topic:snap-to-the-drawing).

## Raumfüllung: wie breit eine Öffnung sie schließt

{{ui:Raumfüllung schließt Öffnungen bis}} legt fest, wie breit eine Türöffnung oder Lücke sein darf, damit das Werkzeug {{ui:Raum}} sie als geschlossen behandelt: 3'-0" bis 8'-0", 4'-0" am Anfang. Breiter als Ihre breiteste Tür lässt einen Raum in den nächsten laufen; schmaler als eine Tür lässt den Raum offen. Siehe [Einen Raum mit einem Klick füllen](topic:measure-areas#fill-a-room-with-one-click).

## An 45° einrasten, ohne Shift zu halten

Am Anfang aus. Wenn es an ist, rasten Strecken, Umrisse, Aussparungen und gezogene Ecken ohne Halten von {{key:Shift}} bei 0°, 45°, 90° oder 135° vom letzten Punkt ein; halten Sie {{key:Shift}}, um in jedem beliebigen Winkel zu klicken. Die Statusleiste sagt dann „Rastet auf 45° ein; Shift gibt den Winkel frei“. Der Punkt, den Sie auf der Kurve eines Bogens anklicken, und Kreise rasten nie ein; das Ende eines Bogens schon.

## Größe der Zählpunkte

Wie groß die Zählpunkte sind: {{ui:Sehr klein}}, {{ui:Klein}}, {{ui:Mittel}} (der Start: die Größe, die die Punkte immer hatten) oder {{ui:Groß}}. Die Größe bleibt auf dem Bildschirm bei jeder Zoomstufe gleich, und das markierte PDF zeichnet jeden Punkt auf dem Papier in derselben Größe, unabhängig von der Blattgröße, sodass das PDF bei 100 % so aussieht wie der Bildschirm. Mehr: [Von Hand zählen](topic:count-by-hand#dot-size-on-screen-and-in-the-pdf).

## Eckanzeige

Nur für die [3D-Prüfansicht](topic:check-in-3d): {{ui:ViewCube}} (der Start: ein Würfel oben rechts zum Klicken, Ziehen und Drehen), {{ui:Achsensymbol}} (eine kleine Markierung X, Y, Z unten rechts) oder {{ui:Keine}}. Sie ändert sich sofort und wird in diesem Browser gespeichert. Das flache Blatt zeigt nie eine.

## Pfadwerkzeug: die größte Lücke, die es verbindet

{{ui:Pfadwerkzeug: größte Lücke zum Verbinden}} ist, wie weit zwei Linienenden voneinander entfernt sein dürfen und trotzdem als ein Pfad zählen, in PDF-Punkten (0.05 bis 60; 1.5 am Anfang). Die Linien einer Zeichnung hören oft ein Haar vor dem nächsten auf. Größer verbindet mehr; kleiner hält Linien getrennt. {{key:[}} und {{key:]}} ändern den Wert während der Auswahl, und dieses Feld folgt. Siehe [Linien auswählen](topic:pick-the-lines).

## Die Einstellungen durchsuchen

Schreiben Sie in das Feld **Einstellungen durchsuchen** oben in {{ui:Einstellungen}} (oder drücken Sie {{key:Ctrl+F}}, während die Einstellungen offen sind), um eine Einstellung zu finden, ohne zu wissen, welche Registerkarte oder welcher Abschnitt sie enthält. Die Suche schaut auf den Namen der Einstellung, ihren Hilfetext und den Namen des Abschnitts, in dem sie steht, auf beiden Registerkarten. Jedes Wort, das Sie eintippen, grenzt die Liste ein; ein Abschnitt, dessen eigener Name passt, zeigt alles darin. Während Sie suchen, weicht die Liste der Abschnitte zurück, und jeder Treffer wird nacheinander gezeigt, wobei aufgeklappte Teile mit einem Treffer geöffnet werden. Passt nichts, sagt Einstellungen „Keine Einstellung passt“. Drücken Sie {{key:Esc}}, um das Feld zu leeren (drücken Sie es erneut, um die Einstellungen zu schließen), oder wählen Sie eine Registerkarte, um zur normalen Ansicht zurückzukehren.
