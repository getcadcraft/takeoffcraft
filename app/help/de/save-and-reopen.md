---
title: Mengenermittlung speichern und erneut öffnen
summary: Speichern Sie die Mengenermittlung als `.takeoffcraft`-Projekt, öffnen Sie sie erneut mit denselben PDFs, und was passiert, wenn ein PDF fehlt oder sich geändert hat.
keywords: Mengenermittlung im PDF, einbetten, Anhang, speichern, öffnen, erneut öffnen, Projekt, takeoffcraft, takeoff.json, fortsetzen, weitermachen, überarbeitetes PDF, geändertes PDF, fehlendes PDF, Sicherung, automatisch speichern, wiederherstellen, Absturz
from: d40b4e01
---

Eine Mengenermittlung wird als kleine Projektdatei gespeichert, `(name).takeoffcraft`. (Ältere Versionen speicherten `(name).takeoff.json`; diese Dateien öffnen sich genauso und enthalten dasselbe.) Sie enthält Ihre Positionen, Kalkulationsbausteine, Sätze, den Maßstab jedes Blatts und jede Markierung. Sie enthält **nicht** die PDFs; sie findet sie anhand ihres Inhalts wieder.

## Speichern

1. Wählen Sie {{ui:Ermittlung speichern}} in der Gruppe {{ui:Datei}} oder drücken Sie {{key:Mod+S}}.
   Ihr Browser lädt `(name).takeoffcraft` herunter. Die Statusleiste sagt „(name).takeoffcraft gespeichert. Sie öffnet sich über denselben PDFs (sie werden anhand ihres Inhalts zugeordnet).“
2. Legen Sie die Datei neben die PDFs des Auftrags, damit beide zusammenbleiben.

Jedes Speichern lädt eine neue Datei herunter. Ihr Browser nennt die zweite eventuell `(name) (1).takeoffcraft`; behalten Sie die neueste.

Der Name stammt vom ersten PDF, das Sie in dieser Mengenermittlung geöffnet haben.

:::note
{{ui:Ermittlung speichern}} ist weiterhin der einzige Weg, eine Mengenermittlung als Datei zu behalten. Während Sie arbeiten, behält TakeoffCraft auch eine Wiederherstellungskopie in diesem Browser (siehe unten), und die Cloud-Speicherung ist noch nicht verfügbar. Wenn Sie den Tab mit nicht gespeicherten Änderungen schließen wollen, fragt der Browser, ob Sie die Seite verlassen möchten.
:::

## Die Mengenermittlung im PDF behalten

{{ui:Export}} › {{ui:PDF mit Mengenermittlung darin}} lädt eine Kopie jedes geöffneten PDFs herunter, benannt etwa `Plans (with takeoff).pdf`, die die ganze Mengenermittlung als Anhang trägt: Positionen, Markierungen, Maßstäbe, Angebotsbereiche, alles, was die Datei `.takeoffcraft` enthält. Ihre Seiten bleiben unverändert, sodass es wie das Original aussieht und druckt, und andere PDF-Leser listen die Mengenermittlung unter ihren Anhängen auf.

Öffnen Sie dieses PDF in TakeoffCraft (auf jede Art, in der Sie PDFs öffnen), dann fragt es: **Diese PDF enthält eine Mengenermittlung**. Wählen Sie {{ui:Die Mengenermittlung öffnen}}, um sie zurückzubekommen, oder {{ui:Nur das PDF}}, um nur die Zeichnung zu öffnen. Die Kopie steht für das PDF, aus dem sie gemacht wurde, sodass sich eine von beiden gespeicherte `.takeoffcraft`-Datei auf beiden öffnen lässt.

Bei mehreren PDFs trägt jede Kopie die ganze Mengenermittlung; öffnen Sie sie gemeinsam. Wenn Sie aus einer Kopie erneut speichern, ersetzt sie die Mengenermittlung darin, sie fügt keine zweite hinzu. Die Datei `.takeoffcraft` ist trotzdem die Datei, die Sie behalten sollten: Sie ist klein, und sie wird beim automatischen Speichern und von der Desktop-App geschrieben.

## Wenn der Tab oder der Browser stoppt

Einige Sekunden nach jeder Änderung behält TakeoffCraft eine Kopie der Mengenermittlung im eigenen Speicher dieses Browsers, zusammen mit ihren PDFs, wenn sie zusammen höchstens 64 MB ergeben. Es wird nichts hochgeladen. Wenn Sie die Mengenermittlung speichern, eine neue beginnen oder ein anderes Projekt öffnen, verschwindet die Kopie.

Stürzt der Tab ab, stoppen der Browser oder der Computer, oder verlassen Sie mit nicht gespeicherten Änderungen, fragt TakeoffCraft beim nächsten Öffnen **Ihre Arbeit wiederherstellen?** und listet die Mengenermittlung nach Namen auf. Wählen Sie **Wiederherstellen**, um sie zurückzubekommen: Die Positionen, Markierungen und Maßstäbe kehren zurück, und ihre PDFs öffnen sich wieder, wenn sie aufbewahrt wurden. Die Statusleiste sagt „(Name) wiederhergestellt. Sie ist noch nicht in einer Datei gespeichert: Ermittlung speichern sichert sie.“ Waren die PDFs zu groß, um sie zu behalten, öffnen Sie sie erneut; die Markierungen erscheinen auf ihren Blättern. Mehr: [Ihre Arbeit wiederherstellen](common:recover).

## Erneut öffnen

1. Öffnen Sie TakeoffCraft.
2. Legen Sie die Datei `.takeoffcraft` (oder eine ältere `.takeoff.json`) und ihre PDFs gemeinsam auf der Seite ab. Oder wählen Sie {{ui:PDFs öffnen}} für die PDFs und {{ui:Ermittlung öffnen}} für das Projekt, in beliebiger Reihenfolge.
   Die Statusleiste sagt „(Name) geöffnet: 12 Positionen, 340 Markierungen.“ Jedes Blatt erhält seinen Maßstab zurück, und die Markierungen erscheinen auf ihren Blättern.

Die Reihenfolge der PDFs spielt keine Rolle, ebenso wenig ihre Dateinamen oder Ordner. TakeoffCraft erkennt jedes PDF an einem Fingerabdruck seines Inhalts.

Wenn Sie ein Projekt öffnen, während die aktuelle Mengenermittlung nicht gespeicherte Änderungen hat, fragt TakeoffCraft zuerst: **Abbrechen**, **Änderungen verwerfen** oder **Zuerst Ermittlung speichern**. Ein Projekt zu öffnen ersetzt die aktuellen Positionen und Markierungen; PDFs, die schon geöffnet sind, bleiben geöffnet.

## Wenn ein PDF fehlt

Wenn Sie das Projekt ohne alle seine PDFs öffnen, ergänzt die Statusleiste „Öffnen Sie seine PDFs, um die Markierungen zu sehen (unter Blätter aufgelistet).“ Unter der Blattliste sagt eine Notiz:

„Diese Mengenermittlung umfasst auch PDFs, die nicht geöffnet sind. Ihre Mengen werden gezählt; öffnen Sie sie, um ihre Markierungen zu sehen und zu bearbeiten:“

gefolgt von den Dateinamen und Größen. Ihre Markierungen zählen weiterhin in jeder Summe und jedem Export, mit den Maßstäben, in denen sie gemessen wurden. Öffnen Sie diese PDFs, um die Markierungen zu sehen und zu bearbeiten.

## Wenn ein PDF sich geändert hat

Ein PDF, das überarbeitet oder gerade von einem anderen Programm erneut gespeichert wurde, hat anderen Inhalt, ist für TakeoffCraft also eine **andere Datei**, auch mit gleichem Namen. In der Notiz unter der Blattliste steht bei einer solchen Datei: „eine Datei mit diesem Namen ist geöffnet, aber ihr Inhalt unterscheidet sich“.

- Die Markierungen bleiben an der alten Version hängen. Sie werden weiter gezählt, an ihren alten Positionen und Maßstäben.
- Das überarbeitete PDF öffnet sich als neue Blätter ohne Maßstab und ohne Markierungen.

Um die Mengenermittlung auf die Überarbeitung zu übertragen, öffnen Sie beide PDFs und verwenden Sie {{ui:Vergleichen}} auf dem neuen Blatt: [Ein überarbeitetes Blatt vergleichen und die Mengenermittlung übertragen](topic:compare-revisions).

## Eine beschädigte oder fremde Datei

TakeoffCraft prüft jede Projektdatei, bevor es sie verwendet. Meldungen, die Sie sehen können:

- „(Datei) ist kein TakeoffCraft-Projekt (es ist kein gültiges JSON).“
- „Dies ist keine TakeoffCraft-Projektdatei.“
- „Dieses Projekt wurde mit einer neueren Version von TakeoffCraft gespeichert. Öffnen Sie es dort.“
- „3 Markierungen waren beschädigt und wurden ausgelassen.“ (der Rest öffnet sich)

## Rückgängig-Verlauf

Der Rückgängig-Verlauf beginnt neu, wenn Sie ein Projekt öffnen. Speichern löscht ihn nicht.
