---
title: Mengenermittlungs-Positionen anlegen
summary: Erstellen Sie lineare, Flächen- und Zählpositionen und legen Sie ihre Einheit, Höhe oder Tiefe, den Verschnitt sowie die Material- und Lohnsätze fest.
keywords: Kolonne, Leistungsrate, Kolonnenstärke, Lohn, Stunden, Mannstunden, Arbeitsstunden, Kolonnentage, Position, neue Position, Bedingung, mehrere Bedingungen, auch messen, mehrere Arten, Raum, linear, Fläche, Zählung, Einheit, Höhe, Tiefe, Verschnitt, Material, Lohn, Satz, Farbe, Kosten
from: db356b64
---

Eine **Position** ist etwas, das Sie messen und bepreisen: ein Wandtyp, ein Bodenbelag, eine Decke, eine Tür, eine Leuchte. Jede Markierung, die Sie zeichnen, gehört zu einer Position. Andere Programme nennen diese Bedingungen.

Jede Position hat einen Typ und kann auch andere Arten von Markierungen aufnehmen (siehe [Eine Position, mehrere Arten von Markierungen](topic:create-items#one-item-several-kinds-of-marks)):

| Typ | Sie zeichnen | Sie erhalten | Einheiten |
|---|---|---|---|
| Linear | Strecken aus verbundenen Punkten | Länge, Anzahl der Strecken und Wandfläche, wenn sie eine Höhe hat | LF oder m |
| Fläche | Geschlossene Umrisse, mit Aussparungen | Fläche, Umfang, Anzahl der Flächen | SF, SY, SQ, ac, ha oder m² |
| Zählung | Ein Klick je Stück | Wie viele | EA |
| Typisierte Menge | Nichts: Sie tippen die Menge ein | Die eingetippte Zahl (oder eine aus CivilCraft übernommene) | LS, EA, CY, m³, lb, TON, kg, t, LF, m, SF, SY, SQ, ac, ha oder m² |

## Typisierte Mengen (ohne Zeichnung)

Manche Dinge in einer Kalkulation werden nie gezeichnet: Baustelleneinrichtung, Genehmigungen, eine Reserve, ein Pauschalnachunternehmer oder der Abtrag und Auftrag, den CivilCraft berechnet hat. Machen Sie sie zu einer **typisierten Menge**:

1. Wählen Sie {{ui:Neue Position}}, tippen Sie einen Namen ein, wählen Sie {{ui:Typisierte Menge (keine Zeichnung)}} und wählen Sie {{ui:Hinzufügen}}.
2. Wählen Sie im Positionseditor die {{ui:Einheit}} (LS für eine Pauschale) und tippen Sie die {{ui:Menge}} ein: `1`, `2.5` oder `1,250`.
3. Legen Sie Verschnitt und Sätze wie bei jeder anderen Position fest. Die Formeln eines Kalkulationsbausteins verwenden `Q`, die Menge, zum Beispiel `ceil(Q / 12)` für Lkw-Ladungen.

Eine typisierte Menge braucht keine Markierungen und macht die Kalkulation nie unvollständig. Wenn die Mengenermittlung Angebotsbereiche hat, enthält der Editor auch {{ui:Angebotsbereich}}: Die Menge zählt dann in diesem Bereich, seinen Alternativen und seinen Summen, genau wie eine Markierung dort. Mengen, die aus einer anderen App kommen, nennen ihre Herkunft; siehe [Erdarbeiten und Höhenkoten](topic:earthwork#cut-and-fill-from-civilcraft).

## Eine Position anlegen

1. Wählen Sie im Bereich {{ui:Positionen}} rechts {{ui:Neue Position}}.
2. Geben Sie einen Namen ein, etwa `Innenwandtyp A` oder `Teppichfliese`.
3. Wählen Sie den Typ: {{ui:Länge (linear)}}, {{ui:Fläche}} oder {{ui:Zählung}}.
4. Wählen Sie {{ui:Hinzufügen}} (oder drücken Sie {{key:Enter}}).
   Die Position erscheint in der Liste mit ihrer eigenen Farbe, wird zur Position, mit der Sie zeichnen, und ihr Editor öffnet sich unter der Liste. Die Statusleiste sagt Ihnen, welches Werkzeug als Nächstes zu wählen ist.

Drücken Sie {{key:Esc}} im Formular, um es ohne Hinzufügen zu schließen.

:::tip
Wenn Sie zuerst ein Messwerkzeug wählen, verwendet TakeoffCraft die letzte Position des passenden Typs oder öffnet das Formular {{ui:Neue Position}} mit diesem Typ bereits gewählt.
:::

## Die Position wählen, mit der Sie zeichnen

Klicken Sie in der Liste auf eine Position. Sie wird zur Position, der neue Markierungen zugeordnet werden, und ihre Markierungen werden auf jedem Blatt hervorgehoben, während die anderen verblassen. Hat das geöffnete Blatt keine ihrer Markierungen, springt TakeoffCraft zu einem Blatt, das welche hat. Klicken Sie die Position erneut an, um die Hervorhebung zu beenden; sie bleibt die Position, mit der Sie zeichnen.

Ein Klick auf eine Markierung mit dem Werkzeug {{ui:Auswählen}} macht ihre Position ebenfalls zur aktuellen.

## Farbe oder Name einer Position in der Liste ändern

Sie können diese beiden ändern, ohne den Positionseditor zu öffnen:

- **Farbe:** Klicken Sie auf das farbige Quadrat am Anfang der Zeile der Position und wählen Sie eine Farbe. Ihre Markierungen ändern auf jedem Blatt die Farbe.
- **Name:** Doppelklicken Sie auf die Position oder wählen Sie sie aus und drücken Sie {{key:F2}}. Tippen Sie den neuen Namen ein und drücken Sie {{key:Enter}}. Drücken Sie {{key:Esc}}, um den alten Namen zu behalten.

Jede Änderung ist ein Schritt, den Sie rückgängig machen können. Die übrigen Einstellungen, darunter die Einheit, stehen im Positionseditor unter der Liste.

## Die Position einrichten

Der Positionseditor (**Position: (Name)**) hat diese Felder. Jedes wird gespeichert, sobald Sie das Feld verlassen oder {{key:Enter}} drücken, und jede Änderung kann rückgängig gemacht werden.

| Feld | Was es bewirkt |
|---|---|
| {{ui:Name}} | Wird in der Liste, den Tabellen und den Exporten angezeigt. |
| {{ui:Eingabe}} | Linear, Fläche oder Zählung. Es ist gesperrt, sobald die Position Markierungen hat („Eine Position mit Markierungen behält ihren Typ“). |
| {{ui:Farbe}} | Die Farbe ihrer Markierungen auf dem Bildschirm und im markierten PDF. |
| {{ui:Einheit}} | Worin die Menge angegeben wird: LF oder m für linear; SF, SY, SQ, ac, ha oder m² für Fläche; EA für Zählung. |
| {{ui:Auch messen}} | Die anderen Arten von Markierungen, die die Position aufnimmt, jede mit eigener Einheit. Siehe unten. |
| {{ui:Höhe}} (linear) | Eine Wandhöhe. Die Position weist dann auch die Wandfläche aus (Länge × Höhe). Strecken aus einem BimCraft-Modell tragen ihre Türen und Fenster: Diese werden einmal abgezogen, und die Position weist die Bruttofläche, die Öffnungen und die Nettofläche aus. Eine Mengenermittlung aus einem BimCraft-Projekt, das eine Aufmaßmethode gewählt hat, wird hier nach dieser Methode gemessen (die Notiz nennt sie mit ihrer Quelle und sagt, dass sie von einem Kalkulator nicht geprüft ist); die Methode kann in TakeoffCraft nicht geändert werden. Mauersteine oder Blöcke und Mörtel aus einem Wandtyp kommen als zwei Bestandteile: die zu bestellenden Einheiten und das Mörtelvolumen. |
| {{ui:Tiefe}} (Fläche) | Eine Tiefe oder Stärke, verwendet in Formeln von Kalkulationsbausteinen (zum Beispiel Betonvolumen). |
| {{ui:Verschnitt %}} | Wird vor der Bepreisung zur Menge addiert: 10 bedeutet Menge × 1.10. |
| {{ui:Material $/LF}} | Materialkosten je Einheit. Die Bezeichnung folgt der Einheit: $/SF, $/EA und so weiter. |
| {{ui:Lohn $/LF}} | Lohnkosten je Einheit. |
| {{ui:CSI-Nummer}} | Ihre CSI-MasterFormat-Nummer, etwa `09 21 16` (oder nur die Abteilung, `09`). Das Arbeitsblatt „Nach Abteilung“ der Arbeitsmappe gruppiert die Kosten danach. Positionen aus [Gewerkepaketen](topic:trade-packs) haben sie bereits. |

Höhe und Tiefe nehmen Fuß und Zoll (`9'-0"`, `8' 6"`) oder Dezimalfuß (`9`) für imperiale Einheiten und Meter (`2.7`, `2700 mm`) für metrische Einheiten. Sätze nehmen Beträge wie `12.50` oder `$1,250`, bis zu vier Nachkommastellen. Siehe [Eingabe von Länge, Satz und Prozent](topic:entry-formats).

Unter den Feldern zeigt **Gemessen** die Summen, die die Formeln der Position verwenden können, mit ihren Buchstaben: Länge (L), Strecken (N), Wandfläche (A) für linear; Fläche (A), Umfang (P), Anzahl der Flächen (N) für Fläche; Anzahl (N) für Zählung.

## Eine Position, mehrere Arten von Markierungen

Manche Dinge werden auf mehr als eine Art gemessen: Ein Raum hat einen Boden (eine Fläche), einen Sockel entlang seiner Wände (eine Länge) und Türen (eine Zählung). Statt drei Positionen legen Sie eine an:

1. Legen Sie die Position mit ihrem Haupttyp an, etwa die Flächenposition `Raum 101`.
2. Aktivieren Sie unter {{ui:Auch messen}} in ihrem Editor {{ui:Linear}}, {{ui:Zählung}} oder beides. Jede bekommt daneben eine Einheit.
3. Zeichnen Sie mit jedem Werkzeug, dessen Art die Position aufnimmt: Mit `Raum 101` als aktueller Position zeichnet {{ui:Fläche}} ihren Boden, {{ui:Linear}} ihren Sockel und {{ui:Zählung}} ihre Türen. TakeoffCraft fragt nicht nach einer anderen Position.

Die Positionsliste zeigt jede Menge (`50.00 SF + 2 EA`). In der Mengentabelle hat die Zeile der Position ihre Hauptmenge, und jede andere Art bekommt eine eigene Zeile darunter, etwa **Raum 101 (Zählung)**, mit eigenem Verschnitt und eigenen Material- und Lohnsätzen. Die Exporte, die Tabelle je Blatt und die Legende des markierten PDFs listen sie genauso auf.

Die Felder des Haupttyps bleiben dem Haupttyp vorbehalten: Höhe oder Tiefe, Dachneigung, Abzugsflächen und die 3D-Form gelten nur für seine Markierungen. Ein Sockellauf, der für eine Flächenposition gezeichnet wird, wird einfach entlang des Grundrisses gemessen und erscheint in 3D flach. Formeln von Kalkulationsbausteinen verwenden die Summen des Haupttyps.

Eine Art kann nur abgewählt werden, solange die Position keine Markierungen davon hat; löschen Sie sie oder verschieben Sie sie zuerst unter **Ausgewählte Markierung** zu einer anderen Position. Markierungen können zu jeder Position wandern, die ihre Art aufnimmt.

Weiter unten folgt der {{ui:Kalkulationsbaustein}}: Bestandteile wie Ständer oder Platten, jeder mit eigener Formel und eigenen Sätzen. Siehe [Kalkulationsbausteine und Formeln](topic:assemblies).

Ganz unten verschieben {{ui:Nach oben}} und {{ui:Nach unten}} den Platz der Position in der Liste und in den Exporten, und {{ui:Position löschen}} entfernt sie mit allen ihren Markierungen (nach einer Rückfrage; Sie können es rückgängig machen).

Flächenpositionen haben außerdem **Dachneigung** (Dachflächen, auf der Schräge gemessen: [Dächer und Neigungen](topic:roofs-and-slopes)) und **Abzugsfläche** (ihre Markierungen werden von den Flächen anderer Positionen abgezogen: [Flächen messen](topic:measure-areas#back-outs-columns-shafts-and-openings-taken-out-of-several-items)). Lineare Positionen haben **Neigung** (Eben, Ortgang, Grat oder Kehle) und für Ortgänge und Grate **Dachneigung**.

## Sätze in der Tabelle

Sie können {{ui:Verschnitt %}} sowie Material- und Lohnsätze auch direkt in die Tabelle {{ui:Mengen}} unten eintragen ({{ui:Nach Position}}). Es ist dieselbe Einstellung wie im Editor.

## Wie die Bepreisung funktioniert

Für jede Position und jeden Bestandteil eines Kalkulationsbausteins:

1. **Mit Verschnitt** = Menge × (1 + Verschnitt %).
2. **Material** = mit Verschnitt × Material je Einheit, auf den Cent gerundet.
3. **Lohn** = mit Verschnitt × Lohn je Einheit, auf den Cent gerundet.
4. **Summe** = Material + Lohn.

Die {{ui:Auftragssumme}} addiert jede Position und jeden Bestandteil. Eine Position kann eigene Sätze und zugleich einen Kalkulationsbaustein haben; beides wird gezählt, also lassen Sie die Sätze der Position auf 0, wenn ihre Bestandteile die Kosten tragen.

## Lohn nach Kolonne

Statt eines Lohnsatzes je Einheit kann der Lohn einer Position aus einer Kolonne kommen: wie viel sie pro Stunde leistet, wie viele Personen und was jede verdient. Wählen Sie im Positionseditor unter {{ui:Lohn nach Kolonne}} die Option {{ui:Lohn aus einer Kolonne bepreisen}} und füllen Sie aus:

| Feld | Beispiel |
|---|---|
| {{ui:Leistung}} | `20` LF je Stunde (in der Einheit der Position) für die ganze Kolonne |
| {{ui:Kolonnenstärke}} | `2` Personen |
| {{ui:Lohn $/Stunde je Person}} | `45` |

TakeoffCraft berechnet aus der Menge mit Verschnitt:

- **Kolonnenstunden** = Menge ÷ Leistung (110 LF ÷ 20 = 5.5),
- **Personenstunden** = Kolonnenstunden × Kolonnenstärke (11),
- **Kolonnentage** = Kolonnenstunden ÷ 8 (0.69),
- **Lohn** = Personenstunden × Lohn ($495.00).

Der Editor zeigt das Ergebnis und den Satz, auf den es hinausläuft ($4.50/LF). Der eigene Lohnsatz der Position ist dann schreibgeschützt, im Editor und in der Tabelle. Die Kopfzeile der Tabelle {{ui:Mengen}} ergänzt die Personenstunden und Kolonnentage des Auftrags. Die Exporte nennen die Stunden jeder Kolonne, und in der Arbeitsmappe ist die Lohnzelle eine Formel auf die Kolonne (`ROUND(F2/20*2*45,2)`). Entfernen Sie das Häkchen, um wieder einen Satz je Einheit zu verwenden.

## Metrische Positionen

Wählen Sie m (linear) oder m² (Fläche) als Einheit. Mengen, Höhen und Formelwerte sind dann in Metern. Der Maßstab des Blatts kann jede Voreinstellung oder Kalibrierung sein; Einheiten und Maßstäbe sind unabhängig voneinander.

## Weiter

- [Lineare Strecken messen](topic:measure-linear)
- [Flächen mit Aussparungen messen](topic:measure-areas)
- [Von Hand zählen](topic:count-by-hand)
