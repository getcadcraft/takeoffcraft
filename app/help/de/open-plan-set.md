---
title: Mengenermittlung starten und einen Planssatz öffnen
summary: Ein oder mehrere PDFs als Planssatz öffnen, sich zwischen den Blättern zurechtfinden und zwischen ihnen wechseln.
keywords: öffnen, Planssatz, mehrere PDFs, mehrere Dateien, Blätter, Zeichnungen, Seitenbeschriftungen, Blattliste, navigieren, ablegen, Übergabe, in einer anderen App öffnen, Markierung
from: 96acce4e
---

Ein Planssatz besteht oft aus mehreren PDFs: Architektur, Tragwerk, Technik. TakeoffCraft öffnet sie nebeneinander als eine Liste von Blättern, und eine Mengenermittlung kann alle abdecken.

## Die PDFs öffnen

1. Wählen Sie {{ui:PDFs öffnen}} in der Gruppe {{ui:Datei}} oder drücken Sie {{key:Mod+O}}. (Die anderen Menüstile nennen es {{ui:PDFs öffnen…}}.)
2. Wählen Sie im Dateidialog jedes PDF des Satzes aus. Halten Sie {{pick:mac=Command|windows=Ctrl|linux=Ctrl}} gedrückt, um mehrere auszuwählen, oder {{key:Shift}} für einen Bereich.
3. Wählen Sie Öffnen.
   Eine Meldung „(Name) wird geöffnet…“ erscheint, während jede Datei gelesen wird. Dann erscheint jede Seite unter {{ui:Blätter}}, und die erste Seite des ersten neuen PDFs öffnet sich.

Sie können die PDFs auch aus {{pick:mac=Finder|windows=Datei-Explorer|linux=Ihrem Dateiverwaltungsprogramm}} ziehen und überall in TakeoffCraft ablegen. Während Sie ziehen, erscheint ein Rahmen „PDFs, DWG- oder DXF-Zeichnungen oder ein .takeoffcraft-Projekt ablegen“.

Um später weitere PDFs hinzuzufügen, gehen Sie genauso vor. PDFs, die schon geöffnet sind, werden übersprungen.

Der Startbildschirm listet auch die PDFs und Mengenermittlungen auf, die Sie kürzlich geöffnet haben, in Browsern, die einer Seite erlauben, eine Datei erneut zu öffnen (Chrome und Edge). Klicken Sie auf eine, um sie zu öffnen; der Browser fragt eventuell zuerst um Erlaubnis. Siehe [Ihre Dateien](common:your-files).

:::note
Nichts wird hochgeladen. Der Browser liest die PDFs auf Ihrem Computer, und sie sind aus TakeoffCraft verschwunden, sobald Sie den Tab schließen oder {{ui:Neu}} wählen.
:::

## Zeichnungen neben PDFs

{{ui:PDFs öffnen}} nimmt auch DWG- und DXF-Zeichnungen, allein oder zusammen mit PDFs: Der Modellbereich und die Layouts jeder Zeichnung werden Blätter in derselben Liste. Siehe [DWG- oder DXF-Zeichnung öffnen](topic:open-a-drawing), dann [Aus einer Zeichnung zählen](topic:count-from-a-drawing).

## Ein PDF, das von einer anderen App übergeben wurde

Eine andere App der Produktfamilie kann Ihnen das PDF übergeben, das sie geöffnet hat: Sie öffnet TakeoffCraft in einem neuen Tab, und das PDF öffnet sich dort, als hätten Sie es dorthin gezogen. Die Statusleiste sagt „(Name) übergeben von (App) geöffnet. Die Originaldatei ist unverändert.“ Nichts wird hochgeladen; die Datei läuft durch den eigenen Speicher dieses Browsers und ist daraus verschwunden, sobald sie geöffnet ist.

Wenn die Statusleiste sagt, das PDF sei „nicht angekommen“, hat der Tab zu lange gewartet oder das PDF war bereits in einem anderen Tab geöffnet: Öffnen Sie es mit {{ui:PDFs öffnen}}.

Umgekehrt gilt: Wenn MarkupCraft dort läuft, wo Sie sind, und eine Datei annehmen kann, hat die Blattleiste unter der Zeichnung eine Schaltfläche {{ui:MarkupCraft}}. Sie öffnet das PDF des Blatts auf dem Bildschirm in MarkupCraft, in einem neuen Tab, um es zu prüfen und zu markieren.

## Ein Blatt finden

- Scrollen Sie die Liste {{ui:Blätter}} links und klicken Sie auf ein Blatt.
- Tippen Sie in **Blätter suchen** oben in der Liste, um nach Blattnummer, Dateiname oder Seitenbeschriftung zu filtern. Die Zahl neben {{ui:Blätter}} zeigt „3 von 40“, solange ein Filter aktiv ist.
- Drücken Sie {{key:PageDown}} für das nächste Blatt und {{key:PageUp}} für das vorherige. Sie folgen der Liste, wie gefiltert.

:::mac
Auf einer Mac-Tastatur ohne Bild-auf- und Bild-ab-Tasten drücken Sie fn mit der Pfeiltaste nach oben oder unten.
:::

## Wie Blätter benannt werden

- Eine Seite, deren PDF ihr eine Beschriftung gibt, etwa `A-101`, heißt nach dieser Beschriftung.
- Eine Seite ohne Beschriftung (oder mit einer Beschriftung, die nur ihre Seitenzahl ist) heißt „(Dateiname), Seite (n)“.
- Mit mehreren geöffneten PDFs tragen beschriftete Blätter auch den Dateinamen: „A-101 — Architektur“.

Blattnamen können noch nicht von Hand eingegeben werden.

## Ein Blatt betrachten

- Drehen Sie das Mausrad, um am Zeiger zu zoomen.
- Ziehen Sie mit der linken oder mittleren Taste, um zu verschieben. Mit {{ui:Auto-Zählen}} oder wenn Sie auf der Ecke einer Markierung beginnen, halten Sie {{key:Space}} beim Ziehen gedrückt oder ziehen Sie mit der mittleren Taste.
- Drücken Sie {{key:F}} oder wählen Sie {{ui:Seite einpassen}}, um das ganze Blatt zu sehen; {{key:W}} oder {{ui:Breite einpassen}} passt seine Breite ein.
- Drücken Sie {{key:Plus}} oder {{key:=}}, um zu vergrößern, und {{key:Minus}}, um zu verkleinern, jeweils um die Mitte der Ansicht.

Jedes Blatt merkt sich seinen eigenen Zoom und seine Position, solange es geöffnet bleibt.

## Als Nächstes

Bevor Sie ein Blatt messen können, braucht es einen Maßstab: [Maßstab festlegen](topic:set-the-scale).
