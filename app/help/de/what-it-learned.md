---
title: Was es aus Ihren Mengenermittlungen gelernt hat
summary: TakeoffCraft behält die Symbole, die Sie mit Auto-Zählen bestätigt haben, Ihre Bedingungssätze, die Kalkulationsbausteine, die Sie am häufigsten verwenden, und Muster, die Sie auf jeder Seite wiederholen, alles in der eigenen Datei der Mengenermittlung. Ansehen, verwenden, löschen.
keywords: lernen, gelernt, Lernen, Assistent, merken, Symbole, Vorlagen, wie letzter Auftrag, letzter Auftrag, Bedingungssatz, Bedingungen, wiederverwenden, Kalkulationsbausteine, am häufigsten, Vorschläge, auf jeder Seite wiederholen, jede Seite, Schriftfeld, Muster, alles löschen, vergessen, Datenschutz
from: ea9f186f
---

TakeoffCraft wird mit jeder Mengenermittlung, die Sie damit machen, schneller. Es lernt **nur von dem, was Sie annehmen**:

- die Symbole, die Sie mit [Auto-Zählen](topic:auto-count) markiert und dann hinzugefügt haben,
- die Bedingungssätze, die Sie speichern,
- die Kalkulationsbausteine, die Sie verwenden (einmal je Auftrag),
- die Muster von Markierungen, die Sie auf jeder Seite wiederholen.

Es ist einfacher Abgleich auf Ihren eigenen Blättern, dieselbe Suche, die Auto-Zählen ausführt. Es ist kein trainiertes Modell. Alles, was es lernt, wird **in der Datei dieser Mengenermittlung** (`.takeoffcraft`) gespeichert, und nichts wird irgendwohin gesendet. Um es in den nächsten Auftrag zu übertragen, verwenden Sie [Wie beim letzten Auftrag](topic:what-it-learned#same-as-last-job).

Wählen Sie {{ui:Gelernt}} auf der Symbolleiste (die Glühbirne, neben {{ui:Auto-Zählen}}), um alles zu sehen.

## Symbole

Wenn Sie ein Symbol mit {{ui:Auto-Zählen}} markieren und {{ui:Hinzufügen}} wählen, wird das markierte Symbol zusammen mit der Übereinstimmungsstufe, die Sie akzeptiert haben, behalten.

- In {{ui:Gelernt}} wählen Sie {{ui:Auf diesem Blatt finden}} oder {{ui:Auf jedem Blatt finden}}. Die übliche Prüfung von Auto-Zählen öffnet sich: Klicken Sie auf einen Rahmen, um ihn wegzulassen, bewegen Sie den Schieberegler, dann fügen Sie sie hinzu. Nichts wird hinzugefügt, bis Sie es tun.
- Wenn Sie ein Blatt öffnen, auf dem noch keines der gelernten Symbole steht, bietet eine Leiste oben {{ui:Finden …}} dafür an. {{ui:Nicht jetzt}} blendet sie für dieses Blatt aus.
- Wenn die Mengenermittlung keine Position dieses Namens hat, fügt das Hinzufügen der Markierungen auch die Position hinzu (ein Rückgängig-Schritt).
- Das erneute Hinzufügen des Symbols derselben Position zählt zu dem, das sie kennt; ein anders aussehendes Symbol wird als zweites behalten.
- Wie Auto-Zählen findet es das Symbol bei rechten Winkeln und auf Blättern in einem anderen Maßstab.

## Bedingungssätze

Ein Satz behält die Bedingungen einer Mengenermittlung (Positionen mit ihren Einheiten, Sätzen, Verschnitt und Kalkulationsbausteinen), ohne Markierungen.

1. Wählen Sie in {{ui:Gelernt}} {{ui:Konditionen dieser Mengenermittlung als Satz speichern…}} und geben Sie ihm einen Namen. Ein Satz mit demselben Namen wird ersetzt.
2. In einer Mengenermittlung, die den Satz hat, fügt {{ui:Hinzufügen}} die Bedingungen hinzu, die sie noch nicht hat. Bedingungen mit gleichem Namen und Typ bleiben unberührt. Es ist ein Rückgängig-Schritt.

## Wie beim letzten Auftrag

Die Datei Ihres letzten Auftrags enthält, was er gelernt hat. Um einen neuen Auftrag daraus zu beginnen:

1. Öffnen Sie die neuen Pläne und wählen Sie {{ui:Gelernt}} › {{ui:Wie beim letzten Auftrag…}}.
2. Wählen Sie die Datei `.takeoffcraft` des letzten Auftrags (eine ältere `.takeoff.json` funktioniert auch).
3. Aktivieren Sie, was übernommen werden soll: seine Bedingungen (nur die, die diese Mengenermittlung noch nicht hat), und was er gelernt hat (Symbole, Sätze, Kalkulationsbausteine, Muster). Wählen Sie dann {{ui:Hereinholen}}.

Seine Bedingungen werden auch als Satz gespeichert, benannt nach diesem Auftrag. Seine Markierungen und Mengen bleiben in seiner eigenen Datei. Das Ganze ist ein Rückgängig-Schritt.

## Am häufigsten verwendete Kalkulationsbausteine

Eine Position mit einem Kalkulationsbaustein zählt als einmal je Auftrag verwendet, wenn sie eine Menge hat und Sie die Mengenermittlung speichern. Ein Auftrag ist die Menge der Planungsdateien, von denen sie abgenommen wird, daher zählt erneutes Speichern derselben Mengenermittlung nicht doppelt. Die Liste unter {{ui:Am häufigsten verwendete Kalkulationsbausteine}} stellt die vorn, die Sie am meisten verwenden. Sie lässt die weg, die diese Mengenermittlung schon hat. {{ui:Hinzufügen}} setzt einen so ein, wie Sie ihn zuletzt verwendet haben, mit allen seinen Teilen.

## Auf jeder Seite wiederholen

Für Markierungen, die auf jeder Seite eines Satzes gleich sind, etwa eine Zählung des Schriftfelds oder ein typisches Detail:

1. Wählen Sie die Markierungen auf einem Blatt aus ([Markierungen auswählen](topic:copy-paste#select-the-marks)).
2. Wählen Sie in {{ui:Gelernt}} {{ui:Die ausgewählten Markierungen auf jeder Seite wiederholen…}}, benennen Sie das Muster und bestätigen Sie.

Sie kommen auf jede andere geöffnete Seite **derselben Größe**, an dieselbe Stelle, in einem Rückgängig-Schritt. Längen und Flächen kommen nur auf Seiten mit demselben Maßstab; Zählungen auf jede Seite dieser Größe. Eine Seite, die sie schon hat, wird übersprungen. Das Muster bleibt erhalten, sodass Seiten, die Sie später öffnen, das Angebot in der Leiste bekommen, oder Sie verwenden {{ui:Auf jeder Seite wiederholen}} in der Liste.

## Ansehen, löschen

Alles Gelernte wird in {{ui:Gelernt}} aufgelistet. Der Papierkorb löscht eine Sache. {{ui:Alles löschen}} löscht alles Gelernte und lässt Ihre Positionen und Markierungen unberührt. Beides kann rückgängig gemacht werden, bis Sie die Mengenermittlung schließen, und beides wird mit der Mengenermittlung gespeichert.

Um das Lernen in einer Mengenermittlung zu stoppen, entfernen Sie das Häkchen bei {{ui:Aus dieser Mengenermittlung lernen}}. Nichts Neues wird gelernt, und was aufgelistet ist, bleibt, bis Sie es löschen.

## Gut zu wissen

- Ältere Versionen von TakeoffCraft öffnen eine Datei mit gelernten Dingen normal. Sie ignorieren diesen Teil und verwerfen ihn, wenn sie die Datei erneut speichern.
- Ein gelerntes Symbol ist ein kleines Bild dessen, was Sie markiert haben, in der Datei gespeichert (einige Kilobyte jeweils).
- Gelernte Symbole werden wie Suchen von Auto-Zählen durchsucht, also gelten dieselben Grenzen: [Ein Symbol mit Auto-Zählen zählen](topic:auto-count).
