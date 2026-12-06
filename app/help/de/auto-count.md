---
title: Ein Symbol mit Auto-Zählen zählen
summary: Markieren Sie ein Symbol, lassen Sie TakeoffCraft die übrigen auf diesem Blatt oder auf allen geöffneten Blättern finden, prüfen Sie die Treffer mit dem Schieberegler und fügen Sie sie in einem Schritt hinzu.
keywords: beliebiger Winkel, gedreht, anderer Maßstab, abweichender Maßstab, Auto-Zählen, automatisches Zählen, Symbolsuche, Symbole finden, Muster, Vorlage, Übereinstimmung, erkennen, Zählwerkzeug
from: db838dbc
---

{{ui:Auto-Zählen}} findet jede Kopie eines Symbols, nachdem Sie eines markiert haben. Danach prüfen Sie die Treffer auf dem Blatt und fügen die akzeptierten als Zählmarkierungen hinzu. Das ist eine Hilfe, keine Garantie: Prüfen Sie immer, bevor Sie etwas hinzufügen.

## Symbole finden

1. Erstellen Sie unter {{ui:Positionen}} eine Zählposition oder klicken Sie eine an.
2. Öffnen Sie ein Blatt, auf dem das Symbol vorkommt.
3. Wählen Sie {{ui:Auto-Zählen}} (Registerkarte Ermittlung, Gruppe Messen; im klassischen Layout die Symbolleiste) oder drücken Sie {{key:S}}.
   Oben auf dem Blatt erscheint eine Leiste mit dem Text „Ziehen Sie einen Rahmen um ein Symbol auf diesem Blatt.“
4. Um alle geöffneten Blätter statt nur dieses zu durchsuchen, aktivieren Sie {{ui:Alle geöffneten Blätter durchsuchen}}.
5. Vergrößern Sie die Ansicht, bis das Symbol gut zu erkennen ist, und ziehen Sie dann einen Rahmen eng um eine Kopie. Nehmen Sie das ganze Symbol mit auf; leeres Papier darum wird abgeschnitten.
   Die Leiste zeigt „Suche läuft…“ mit einem Fortschrittsbalken und einer Schaltfläche {{ui:Abbrechen}}. Die Seite bleibt reaktionsschnell: Sie können zoomen, verschieben und zwischen Blättern wechseln. Wenn Sie ein anderes Werkzeug wählen oder {{key:Esc}} drücken, wird die Suche abgebrochen.
6. Wenn sie fertig ist, erscheinen die Treffer als Rahmen in der Farbe der Position auf dem Blatt, und die Leiste zeigt eine Zusammenfassung wie „22 Treffer, 19 zum Hinzufügen (3 bereits gezählt). Klicken Sie auf einen Rahmen, um ihn abzulehnen oder wiederherzustellen.“

In {{ui:Auto-Zählen}} zieht das Ziehen auf dem Blatt einen Rahmen, statt zu verschieben. Zum Verschieben halten Sie {{key:Space}} gedrückt und ziehen, oder Sie ziehen mit der mittleren Taste.

## Treffer prüfen

- **Klicken Sie auf einen Rahmen**, um ihn abzulehnen. Ein abgelehnter Rahmen ist gestrichelt und durchgestrichen. Klicken Sie erneut, um ihn wiederherzustellen.
- **Bewegen Sie den Schieberegler {{ui:Übereinstimmung}}** (50 % bis 95 %, Start bei 75 %). Höher zeigt nur enge Treffer, niedriger zeigt lockerere. Der Schieberegler filtert nur das, was gefunden wurde; er sucht nicht erneut.
- **Bereits gezählt**: Treffer an einer Stelle, die schon eine Zählmarkierung dieser Position hat, beginnen abgelehnt, damit Sie nichts doppelt zählen.
- **Andere Blätter**: Wenn Sie alle geöffneten Blätter durchsucht haben, wechseln Sie mit der Liste {{ui:Blätter}} oder mit {{key:PageDown}} zwischen den Blättern und prüfen jedes. Die Zusammenfassung sagt, auf wie vielen Blättern es Treffer gibt.

## Hinzufügen

Wählen Sie {{ui:Hinzufügen}}. Die Schaltfläche zeigt die Anzahl, etwa „19 Zählmarkierungen hinzufügen“.
Die Zählmarkierungen werden in der Mitte jedes angenommenen Rahmens gesetzt: „19 Zählmarkierungen zu „Doppelsteckdose“ hinzugefügt. Ctrl+Z entfernt alle.“

Der ganze Stapel ist ein Rückgängig-Schritt, also entfernt ein {{key:Mod+Z}} alles auf einmal.

Um die Prüfung ohne Hinzufügen zu verwerfen, wählen Sie {{ui:Verwerfen}} oder drücken Sie {{key:Esc}}. Auch die Wahl eines anderen Werkzeugs verwirft sie.

## Was gefunden wird und was nicht

TakeoffCraft vergleicht die Zeichnung als Pixel mit dem markierten Symbol.

- Es findet das Symbol, wenn es um 0°, 90°, 180° und 270° gedreht ist. Aktivieren Sie {{ui:Beliebiger Winkel (langsamer)}} in der Leiste von Auto-Zählen, bevor Sie den Rahmen ziehen, um es auch in jedem beliebigen Winkel zu finden: Es probiert alle 15° und verfeinert jeden Fund auf eineinhalb Grad genau. Das dauert etwa sechsmal so lang. Ein gespiegeltes Symbol findet es nicht (außer das Symbol sieht gespiegelt gleich aus).
- Mit aktiviertem {{ui:Alle geöffneten Blätter durchsuchen}} wird ein Blatt mit anderem Maßstab in der Größe durchsucht, die das Symbol dort hat: Eine maßstäblich gezeichnete Armatur auf einem Plan 1/8" ist halb so groß wie auf einem Plan 1/4" und wird trotzdem gefunden. Ein solches Blatt wird außerdem in der Größe des Rahmens durchsucht, für Kennzeichen und Symbole, die auf jedem Blatt gleich groß gedruckt sind. Dafür braucht es auf beiden Blättern einen Maßstab; ein Blatt ohne Maßstab wird nur in der Größe des Rahmens durchsucht.
- Sehr ähnliche Symbole können einander treffen: ein Doppel- und ein Vierfach-Steckdosensymbol oder zwei Armaturenkennzeichen, die sich um einen Buchstaben unterscheiden. Erhöhen Sie den Schieberegler, bis nur die richtigen übrig bleiben, und lehnen Sie den Rest von Hand ab.
- Ein Symbol, das von anderen Linien, Schraffuren oder Text gekreuzt wird, erhält eine niedrigere Bewertung und braucht eventuell eine niedrigere Einstellung des Schiebereglers.
- Sehr kleine Rahmen werden abgelehnt: „Dieser Rahmen ist zu klein. Ziehen Sie ihn um das ganze Symbol.“ Ein leerer Rahmen wird ebenfalls abgelehnt: „Dieser Rahmen ist fast leer. Ziehen Sie ihn um ein Symbol.“
- Ein Blatt, das für die Größe dieses Symbols sehr groß wäre, wird übersprungen, und die Zusammenfassung sagt „1 Blatt war zu groß, um es bei dieser Symbolgröße zu durchsuchen.“ Markieren Sie ein größeres Symbol oder zählen Sie dieses Blatt von Hand.

Wenn nichts gefunden wird, sagt die Statusleiste: „Keine Treffer. Senken Sie den Schieberegler für die Übereinstimmung oder markieren Sie das Symbol enger.“

## Geschwindigkeit und Browser

Die Suche läuft in einem Hintergrundprozess, daher bleibt die Seite reaktionsschnell und Sie können jederzeit abbrechen. Jedes Blatt wird zuerst in der Arbeitsgröße auf der Seite selbst gezeichnet, was bei einem sehr großen Blatt kurz stocken kann. Sie läuft in aktuellen Versionen von Chrome, Edge, Firefox und Safari. Die Suche über viele Blätter dauert länger; der Fortschrittsbalken läuft Blatt für Blatt weiter. Offline funktioniert Auto-Zählen, sobald die App-Leiste {{ui:Offline bereit}} zeigt: {{ui:Für Offline speichern}} behält auch den Hintergrundprozess. Siehe [Offline arbeiten](common:offline).
