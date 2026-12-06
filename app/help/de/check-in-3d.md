---
title: Die Mengenermittlung in 3D prüfen
summary: Sehen Sie die Wände, Decken und Zählungen des geöffneten Blatts auf der Zeichnung stehen, drehen Sie sich um sie herum und klicken Sie auf eine, um ihre Markierung auszuwählen.
keywords: png, Bild, Abbildung, Screenshot, stapeln, Geschosse, Höhenlagen, Ansicht, glb, gltf, 3D exportieren, Wandstärke, Sockelhöhe, Öffnung, Türsturz, 3D, dreidimensional, prüfen, Ansicht, Wände, Wandhöhe, Decke, Tiefe, Volumen, Orbit, Modell, Auswahl, isometrisch, Perspektive
from: eb44a6b6
---

Die 3D-Ansicht ist eine Prüfung, kein zweiter Plan: Sie stellt die Mengenermittlung des Blatts auf dem Blatt selbst auf den Bildschirm, damit eine fehlende Wand, eine doppelte Decke oder eine versehentliche Zählung auf einen Blick sichtbar wird.

Bevor Sie beginnen: Das Blatt braucht einen Maßstab ([Maßstab festlegen](topic:set-the-scale)). Höhen und Tiefen brauchen echte Fuß-Maße; bei einem Blatt ohne Maßstab meldet {{ui:3D}} das und bleibt bei dem flachen Blatt.

## Die 3D-Ansicht öffnen

1. Zeigen Sie das Blatt, das Sie prüfen möchten.
2. Wählen Sie {{ui:3D}} in der Leiste, die den Namen und den Maßstab des Blatts zeigt, oder drücken Sie {{key:3}}.
   Beim ersten Mal braucht die 3D-Ansicht einen Moment zum Laden. Das Blatt wird auf dem Boden gezeichnet, und die Mengenermittlung steht darauf, in der Farbe jeder Position.
3. Um zurückzukehren, wählen Sie {{ui:3D}} erneut, {{ui:Zurück zum Blatt}} oder drücken Sie {{key:3}}. Die Wahl eines Zeichenwerkzeugs (Länge, Fläche, Zählen und so weiter) führt ebenfalls zurück, weil Markierungen auf dem flachen Blatt gezeichnet werden.

Die Ansicht zeigt das Blatt auf dem Bildschirm; wechseln Sie die Blätter in der Liste {{ui:Blätter}} oder mit {{key:PageDown}} und {{key:PageUp}}, dann folgt die 3D-Ansicht. Um mehrere Geschosse gleichzeitig zu sehen, stapeln Sie sie (siehe unten).

## Was Sie sehen

| Markierung | In 3D |
|---|---|
| Strecke, Position mit Höhe | Eine Wand dieser Höhe entlang der Strecke. Gekrümmte Strecken folgen der Kurve. |
| Strecke, Position ohne Höhe | Eine Linie auf dem Blatt. Geben Sie der Position unter **Position** eine Höhe, um sie aufzurichten. |
| Fläche, Position mit Tiefe | Eine Decke dieser Tiefe, mit offenen Aussparungen. |
| Fläche, Position ohne Tiefe | Eine dünne Platte von 2", damit sie sichtbar bleibt. |
| Zählung | Ein kleiner Pfosten an jedem gezählten Punkt. |

Die Höhe ist das Feld {{ui:Höhe}} einer linearen Position, die Tiefe das Feld {{ui:Tiefe}} einer Flächenposition, unter **Position** (siehe [Positionen für die Mengenermittlung anlegen](topic:create-items)). Ändern Sie es, und die 3D-Ansicht aktualisiert sich sofort. Die Angabe unter dem Blattnamen sagt, was das Blatt enthält, zum Beispiel „Dieses Blatt in 3D: 2 Wände, 1 Decke, 3 Zählungen“, und wie viele Strecken oder Flächen keine Höhe oder Tiefe haben. Klicks gehen durch sie hindurch zur Ansicht.

Die Mengen ändern sich in 3D nicht: Die Fläche einer Wand ist ihre exakte Länge mal ihrer Höhe, und das Volumen einer Decke ist ihre Nettofläche (Umriss minus Aussparungen, Kurven exakt) mal ihrer Tiefe. Kurven werden nur auf dem Bildschirm als kurze gerade Stücke gezeichnet.

## Umsehen

| Aktion | Was sie bewirkt |
|---|---|
| Ziehen, oder mit der mittleren Taste ziehen | Um die Mengenermittlung drehen. |
| {{key:Shift}} + Ziehen, oder mit der rechten Taste ziehen | Verschieben. |
| Mausrad | Vergrößern und verkleinern am Zeiger. |
| Zweifingerwischen auf dem Trackpad | Drehen ({{key:Shift}} verschiebt). Eine Spreizbewegung zoomt. |
| {{ui:Iso}}, {{ui:Oben}}, {{ui:Vorne}}, {{ui:Hinten}}, {{ui:Links}}, {{ui:Rechts}}, {{ui:Unten}} | Standardansichten, auf die Mengenermittlung eingerahmt. Die 3D-Ansicht öffnet sich in {{ui:Iso}}. |
| {{ui:Perspektive}} | Perspektive ein oder aus (parallel, wenn aus). |
| {{ui:Zoom Grenzen}} oder {{key:F}} | Das ganze Blatt. |
| {{ui:Blatt}} | Die Zeichnung auf dem Boden ein- oder ausblenden. |
| Der ViewCube oben rechts | Klicken Sie auf eine Fläche, Kante oder Ecke, um von dort zu sehen; ziehen Sie, um zu drehen; ziehen Sie den Kompassring, um ihn zu drehen; die Hausschaltfläche führt zurück zu {{ui:Iso}}. |

Die Ecke zeigt einen ViewCube, ein kleines Achsensymbol X, Y, Z oder nichts: Wählen Sie das in {{ui:Einstellungen}} auf der Registerkarte TakeoffCraft unter **Eckanzeige** ([TakeoffCraft-Einstellungen](topic:settings)). Das flache Blatt hat keine Eckanzeige.

:::touch
Ein Finger dreht; zwei Finger spreizen zum Zoomen und verschieben zum Verschieben. Ein Tippen wählt aus.
:::

## Wände mit Stärke, Sockel und Öffnungen

Eine lineare Position mit Höhe steht als dünner Streifen. Um sie als echte Wand zu sehen, geben Sie ihr unter **In 3D** in ihren Einstellungen die Form:

- **Wandstärke** (8", 0.2 m): Die Wand wird zu einem Körper, zentriert auf der gezeichneten Linie, mit auf Gehrung geschnittenen Ecken.
- **Sockelhöhe**: Die Wand beginnt so weit über dem Boden (eine Untersicht, eine Oberschrankzeile). Flächenpositionen haben sie auch: eine Decke auf 9'-0".
- **Türsturz**: Ein abgezogener Abschnitt (eine Tür, [Einen Teil einer Strecke abziehen](topic:measure-linear#deduct-a-part-of-a-run)) lässt die Wand darüber auf dieser Höhe stehen, sodass eine Tür als Tür erscheint. Ohne ihn lässt ein abgezogener Abschnitt eine Lücke bis zur Oberkante.

Stärke und Sockelhöhe formen nur die 3D-Ansicht: Die Mengen bleiben, wie sie waren. Der Türsturz wird dagegen mitgezählt: Die Wand, die über jedem abgezogenen Abschnitt stehen bleibt (ihre Länge mal Wandhöhe minus Sturz), wird zur Wandfläche der Position addiert, sodass sie in die Summen, die Liste Positionen, die Kalkulation und ihre Exporte eingeht.

## Geschosse stapeln

1. Öffnen Sie die PDFs aller Geschosse.
2. Wählen Sie in der 3D-Ansicht {{ui:Höhenlagen…}} und tippen Sie die Höhe jedes Geschosses ein, etwa `0` für das Erdgeschoss und `12'` für das nächste. Ein leeres Feld lässt ein Blatt aus.
3. Wählen Sie {{ui:Stapeln}}. Jedes Blatt mit einer Höhenlage zeigt seine Mengenermittlung in seiner Höhe; das Blatt auf dem Bildschirm liegt unter seinem eigenen Geschoss, die anderen sind umrandet. Die Angabe sagt, wie viele Geschosse gestapelt sind.

Die Blätter richten sich nach ihrer Lage auf der Seite aus, daher funktioniert das für gleich aufgetragene Grundrisse (gleiche Blattgröße und Position). Ein Blatt mit Höhenlage, aber ohne Maßstab, wird ausgelassen, und die Angabe sagt das. Wählen Sie {{ui:Stapeln}} erneut, um jeweils ein Blatt zu zeigen. Die Höhenlagen werden mit der Mengenermittlung gespeichert.

## Die 3D-Ansicht als Bild speichern

Wählen Sie {{ui:PNG}} in der 3D-Leiste für ein Bild der Ansicht, wie sie auf dem Bildschirm steht (`… 3D.png`); {{key:Shift}} + Klick auf {{ui:PNG}} macht es doppelt so groß (`… 3D@2x.png`), für den Druck.

## Die 3D-Ansicht als Modell speichern

Wählen Sie {{ui:GLB}} in der 3D-Leiste. Sie erhalten eine Datei `.glb` (glTF, binär) mit dem, was die Ansicht zeigt – das Geschoss auf dem Bildschirm oder alle gestapelten Geschosse –, die andere 3D-Programme öffnen: ein Objekt pro Markierung, benannt nach seiner Position, in der Farbe der Position, in Metern mit Y nach oben. Das Blatt selbst und die Umrisse sind nicht darin enthalten.

## Eine Markierung aus 3D auswählen

Klicken Sie auf eine Wand, Decke, Platte oder einen Pfosten. Ihre Markierung wird zur ausgewählten Markierung, genau wie wenn Sie sie auf dem Blatt angeklickt hätten: Sie erscheint unter **Ausgewählte Markierung**, ihre Position wird zur aktuellen, und die Statusleiste zeigt ihre Länge und Höhe oder ihre Fläche, Tiefe und Kubikyards. {{key:Shift}} + Klick fügt Markierungen zur Auswahl hinzu oder nimmt sie heraus. {{key:Delete}} löscht die ausgewählten Markierungen, und {{key:Mod+Z}} bringt sie zurück; {{key:Esc}} hebt die Auswahl auf. Zurück auf dem Blatt bleiben dieselben Markierungen ausgewählt.

:::tip
Die Zeichnung folgt dem Design: Im Modus {{ui:Modell}} wird das Blatt auf dem Boden dunkel, wie die flache Ansicht.
:::
