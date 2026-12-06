---
title: Fehlerbehebung
summary: Symptome, Ursachen und Lösungen für die Meldungen und Überraschungen, denen Sie in TakeoffCraft begegnen können, zitiert so, wie die App sie anzeigt.
keywords: Probleme, Fehler, funktioniert nicht, beheben, Hilfe, abgelehnt, misst nicht, kein Maßstab, fehlende Markierungen, Export fehlgeschlagen, offline, Touch
from: c769b545
---

TakeoffCraft erklärt die meisten Ablehnungen in der Statusleiste unten im Fenster. Suchen Sie die Meldung unten.

## Dateien öffnen

| Meldung oder Symptom | Ursache | Lösung |
|---|---|---|
| Der PDF-Leser konnte nicht geladen werden. Laden Sie die Seite neu, um es erneut zu versuchen. | Der PDF-Leser der App wurde nicht geladen, meist weil Sie offline sind und die App nie für die Offline-Nutzung gespeichert wurde. | Stellen Sie die Verbindung her und laden Sie neu. Wählen Sie dann {{ui:Für Offline speichern}} und warten Sie auf {{ui:Offline bereit}}; siehe [Offline arbeiten](common:offline). |
| (Name) ist passwortgeschützt. Öffnen Sie eine ungeschützte Kopie. | Das PDF braucht ein Passwort zum Öffnen. | Bitten Sie um eine ungeschützte Kopie oder entfernen Sie das Passwort in einem PDF-Programm, dem Sie vertrauen. |
| (Name) konnte nicht als PDF gelesen werden (…) | Die Datei ist beschädigt oder kein echtes PDF. | Laden Sie sie erneut herunter oder speichern Sie sie aus dem Programm neu, das sie erstellt hat. |
| (Name) ist bereits geöffnet. | Dasselbe PDF (gleicher Inhalt) ist geöffnet. | Nichts zu tun. |
| TakeoffCraft öffnet PDFs, Zeichnungen und .takeoffcraft-Projekte (auch ältere .json-Projekte). Übersprungen: … | Andere Dateitypen wurden abgelegt. | Wandeln Sie Zeichnungen zuerst in PDF um. |
| Nichts passiert, wenn ich Dateien ablege | Die Dateien wurden außerhalb des Browserfensters abgelegt, oder der Browser hat das PDF in einem neuen Tab geöffnet. | Legen Sie sie auf der TakeoffCraft-Seite selbst ab; der Rahmen „PDFs, DWG- oder DXF-Zeichnungen oder ein .takeoffcraft-Projekt ablegen“ zeigt, wann es funktioniert. |
| Das Öffnen eines großen Satzes dauert eine Weile | Jedes PDF wird vollständig gelesen, um es zu identifizieren. | Warten Sie, bis die Meldung „(Name) wird geöffnet…“ verschwindet. Vorschaubilder füllen sich beim Scrollen. |

## Messen

| Meldung oder Symptom | Ursache | Lösung |
|---|---|---|
| Öffnen Sie zuerst ein PDF. | Kein Blatt ist geöffnet. | Öffnen Sie ein PDF. |
| Dieses Blatt hat noch keinen Maßstab, daher kann es nicht gemessen werden. Wählen Sie zuerst eine Voreinstellung oder kalibrieren Sie (Zählungen funktionieren auch ohne). | Die Werkzeuge Länge, Fläche, Kreis und Aussparung brauchen einen Maßstab. | [Maßstab festlegen](topic:set-the-scale). |
| Legen Sie zuerst eine Längen-Position an (benennen Sie sie unter Positionen), dann klicken Sie auf das Blatt. | Es gibt keine Position dieses Typs. | Füllen Sie das Formular {{ui:Neue Position}} aus, das sich geöffnet hat, und wählen Sie {{ui:Hinzufügen}}. |
| Wählen Sie zuerst eine Position zum Abnehmen (Bereich Positionen). | Die aktuelle Position wurde gelöscht. | Klicken Sie auf eine Position unter {{ui:Positionen}}. |
| Eine Strecke braucht mindestens zwei Punkte. | Sie haben nach einem Klick beendet. | Klicken Sie mindestens auf zwei Punkte. |
| Eine Fläche braucht mindestens drei Punkte. | Zu wenige Ecken. | Klicken Sie mindestens auf drei Ecken. |
| Der Umriss kreuzt sich selbst, daher wäre seine Fläche falsch. Zeichnen Sie ihn ohne Kreuzung neu. | Eine Achterform. | Zeichnen Sie ihn als zwei Flächen oder laufen Sie den Rand der Reihe nach ab. |
| Diese Punkte umschließen keine Fläche. | Alle Punkte liegen auf einer Linie. | Klicken Sie Ecken an, die einen Raum umschließen. |
| Wählen Sie zuerst eine Flächenmarkierung aus (Werkzeug Auswählen), dann wählen Sie Aussparung und zeichnen Sie das Loch darin. | {{ui:Aussparung}} braucht eine ausgewählte Fläche. | Drücken Sie {{key:V}}, klicken Sie auf die Fläche, dann {{key:X}}. |
| Eine Aussparung muss vollständig innerhalb der Fläche liegen. | Das Loch kreuzt oder verlässt den Umriss. | Zeichnen Sie das Loch innerhalb der Fläche. |
| Aussparungen dürfen sich nicht überlappen. | Zwei Löcher überlappen. | Zeichnen Sie ein Loch um beide, oder halten Sie sie getrennt. |
| … Der Punkt wurde zurückgesetzt. | Eine gezogene Ecke würde den Umriss sich selbst kreuzen lassen oder ein Loch nach außen drücken. | Ziehen Sie an eine Stelle, die die Form gültig hält. |
| Klicken Sie auf einen Punkt am Rand des Kreises, nicht in seiner Mitte. | Der zweite Klick war zu nah an der Mitte. | Klicken Sie weiter außen. |
| Klicks verschieben das Blatt, statt Punkte hinzuzufügen | Der Zeiger hat sich mehr als ein paar Pixel bewegt, während die Taste gedrückt war; das gilt als Ziehen. | Klicken Sie ohne Bewegung, besonders auf einem Trackpad. |
| Shift rastet nicht ein | Sie setzen einen Punkt auf einen Bogen oder zeichnen einen Kreis. | Das Einrasten auf 45° gilt nur für gerade Abschnitte. |
| Punkte springen auf eine nahe Linie | Einrasten an den Linien der Zeichnung ist an. | Zoomen Sie hinein, um zwischen Linien zu klicken, oder drücken Sie {{key:F3}}, um das Einrasten auszuschalten. |
| Kein Einrast-Marker erscheint | Einrasten ist aus, das Blatt ist ein Scan, oder das Werkzeug rastet nicht ein (Zählen, Auto-Zählen, Einfügen). | Drücken Sie {{key:F3}}; bei einem Scan gibt es keine Linien zum Einrasten. |
| Die Länge ist falsch | Der Maßstab ist falsch (oft ein skaliertes PDF mit einer Voreinstellung). | Verwenden Sie {{ui:Prüfen}} an einer bekannten Bemaßung und dann {{ui:Kalibrieren}}. |

## Maßstab

| Meldung oder Symptom | Ursache | Lösung |
|---|---|---|
| Wählen Sie zwei Punkte, die weiter auseinanderliegen. | Die Kalibrierungspunkte liegen fast übereinander. | Kalibrieren Sie an einer längeren Bemaßung. |
| Eine Meldung im Kalibrierungsdialog, etwa „Diese Strecke konnte nicht gelesen werden“ | Die Strecke steht in einer Form, die TakeoffCraft nicht lesen kann. | Siehe [Eingabe von Länge, Satz und Prozent](topic:entry-formats). |
| Dieses Blatt hat noch keinen Maßstab, daher gibt es nichts zu prüfen. Kalibrieren Sie es oder wählen Sie eine Voreinstellung. | {{ui:Prüfen}} auf einem Blatt ohne Maßstab. | Legen Sie zuerst einen Maßstab fest. |
| Die Liste {{ui:Voreinstellung}} ist ausgegraut | Kein Blatt ist geöffnet. | Öffnen Sie ein PDF. |

## Mengen und Formeln

| Meldung oder Symptom | Ursache | Lösung |
|---|---|---|
| Unvollständig: … (nicht in den Summen) | Ein Formelfehler oder Markierungen auf Blättern ohne Maßstab. | Siehe [Mengen und Kalkulation lesen](topic:read-quantities#the-incomplete-warning). |
| +(n) ohne Maßstab neben einer Position | Einige ihrer Markierungen liegen auf Blättern ohne Maßstab. | Geben Sie diesen Blättern einen Maßstab. |
| Formelfehler: … | Die Formel kann nicht berechnet werden. | Siehe [Formelsprache](topic:formulas#errors). |
| Diese Position hat Markierungen, daher kann ihr Typ nicht geändert werden. | Der Typ ist gesperrt, sobald es Markierungen gibt. | Legen Sie eine neue Position des anderen Typs an und zeichnen Sie die Markierungen damit neu. |
| Eine Position braucht einen Namen. | Das Namensfeld wurde geleert. | Tippen Sie einen Namen ein. |
| Geben Sie einen Betrag wie 12.50 ein. / Geben Sie einen Prozentsatz wie 10 oder 7.5 ein. | Ein Satz oder Verschnitt konnte nicht gelesen werden. | Siehe [Eingabe von Länge, Satz und Prozent](topic:entry-formats). |
| Eine Gesamtsumme wirkt doppelt | Die Position hat eigene Sätze und Bestandteile, die dieselben Kosten tragen. | Setzen Sie die eigenen Sätze der Position auf 0, wenn ihre Bestandteile die Kosten tragen. |
| Die Markierungen dieser Position liegen auf PDFs, die nicht geöffnet sind. | Sie haben eine Position angeklickt, deren Markierungen alle auf PDFs liegen, die Sie nicht geöffnet haben. | Öffnen Sie diese PDFs; ihre Namen sind unter {{ui:Blätter}} aufgelistet. |

## Auto-Zählen

| Meldung oder Symptom | Ursache | Lösung |
|---|---|---|
| Dieser Rahmen ist zu klein. Ziehen Sie ihn um das ganze Symbol. | Der Rahmen ist winzig. | Zoomen Sie hinein und umrahmen Sie das ganze Symbol. |
| Dieser Rahmen ist fast leer. Ziehen Sie ihn um ein Symbol. | Der Rahmen enthält nur Papier. | Umrahmen Sie das Symbol selbst. |
| Keine Treffer. Senken Sie den Schieberegler für die Übereinstimmung oder markieren Sie das Symbol enger. | Nichts erreichte genug Punkte. | Markieren Sie das Symbol eng, oder ziehen Sie den Schieberegler {{ui:Übereinstimmung}} niedriger. |
| Zu viele Treffer, darunter falsche Symbole | Ähnliche Symbole erreichen fast die Bewertung des echten. | Erhöhen Sie den Schieberegler {{ui:Übereinstimmung}} und klicken Sie falsche Rahmen an, um sie abzulehnen. |
| Treffer auf anderen Blättern fehlen | Diese Blätter zeichnen das Symbol in einer anderen Größe oder in einem Winkel, der kein 90°-Schritt ist. | Durchsuchen Sie diese Blätter mit einem dort gezeichneten Rahmen oder zählen Sie von Hand. |
| (n) Blätter waren zu groß, um sie bei dieser Symbolgröße zu durchsuchen. | Das Blatt wäre bei der Arbeitsgröße zu groß. | Markieren Sie ein größeres Symbol oder zählen Sie dieses Blatt von Hand. |
| Die Suche ist fehlgeschlagen: … | Die Hintergrundsuche wurde gestoppt. | Versuchen Sie es erneut; laden Sie die Seite neu, wenn es sich wiederholt (speichern Sie zuerst). Offline funktioniert es nur, sobald die App-Leiste {{ui:Offline bereit}} zeigt. |
| Ziehen zeichnet einen Rahmen, statt zu verschieben | So funktioniert {{ui:Auto-Zählen}}. | Halten Sie {{key:Space}} und ziehen Sie, oder ziehen Sie mit der mittleren Taste. |

## Speichern und Exportieren

| Meldung oder Symptom | Ursache | Lösung |
|---|---|---|
| Noch nichts zu exportieren: Legen Sie eine Position an und nehmen Sie sie ab. | Es gibt keine Positionen. | Legen Sie zuerst eine Position an. |
| Auf den geöffneten PDFs gibt es noch keine Markierungen. | {{ui:Markiertes PDF}} hat auf den geöffneten PDFs nichts zu zeichnen. | Öffnen Sie die PDFs, die Markierungen haben. |
| Dieses PDF ist passwortgeschützt oder verschlüsselt, daher kann keine markierte Kopie geschrieben werden. … | Das PDF ist verschlüsselt. | Exportieren Sie stattdessen {{ui:XLSX}}, oder verwenden Sie eine unverschlüsselte Kopie des PDFs (sie braucht dann eine eigene Mengenermittlung, da es eine andere Datei ist). |
| Das markierte PDF konnte nicht geschrieben werden: … | Oft: offline, und die App wurde nicht für die Offline-Nutzung gespeichert, daher fehlt der PDF-Schreiber. | Gehen Sie online und wählen Sie {{ui:Markiertes PDF}} erneut. Um es zu vermeiden, wählen Sie {{ui:Für Offline speichern}} und warten Sie auf {{ui:Offline bereit}}. |
| Nur ein markiertes PDF wurde heruntergeladen | Der Browser hat mehrere Downloads gleichzeitig blockiert. | Erlauben Sie mehrere Downloads für diese Seite und exportieren Sie erneut. |
| (Datei) ist kein TakeoffCraft-Projekt (es ist kein gültiges JSON). / Dies ist keine TakeoffCraft-Projektdatei. | Falsche Datei oder eine beschädigte. | Wählen Sie die Datei `.takeoffcraft` (oder eine ältere `.takeoff.json`). |
| Dieses Projekt wurde mit einer neueren Version von TakeoffCraft gespeichert. Öffnen Sie es dort. | Die Datei stammt von einer neueren Version. | Öffnen Sie sie in der neueren Version. |
| (n) Markierungen waren beschädigt und wurden ausgelassen. | Ein Teil der Datei war beschädigt oder von Hand bearbeitet. | Der Rest wurde geöffnet. Zeichnen Sie die fehlenden Markierungen neu oder öffnen Sie eine ältere Kopie. |
| Markierungen fehlen nach dem erneuten Öffnen | Die PDFs sind nicht geöffnet, oder eines hat sich geändert. | Siehe [Mengenermittlung speichern und erneut öffnen](topic:save-and-reopen#when-a-pdf-has-changed). |
| Der Browser fragt „Seite verlassen?“ | Es gibt nicht gespeicherte Änderungen. | Bleiben Sie und speichern Sie mit {{key:Mod+S}}. |

## Tasten und Maus

| Symptom | Ursache | Lösung |
|---|---|---|
| Buchstabentasten tun nichts | Der Cursor steht in einem Feld (Suche, Positionseditor, Tabelle). | Klicken Sie auf das Blatt oder drücken Sie {{key:Tab}}, um aus dem Feld zu kommen. |
| Das Mausrad zoomt, statt zu scrollen | Das Rad zoomt das Blatt immer. | Ziehen Sie, um zu verschieben. |
| Die ganze Seite wurde größer oder kleiner | Browser-Zoom ({{key:Mod+Plus}} oder {{key:Mod+Minus}}). | Drücken Sie {{key:Mod+0}}. Zoomen Sie das Blatt mit dem Rad oder den reinen Tasten {{key:Plus}} und {{key:Minus}}. |
| Eine Markierung verschwand, als ich Backspace drückte | Backspace löscht die ausgewählte Markierung, wenn Sie nicht zeichnen. | {{key:Mod+Z}} bringt sie zurück. |
| Rechtsklick beendet auf einem Mac nicht | Control-Klick kommt als normaler Klick an. | Verwenden Sie einen Zwei-Finger-Klick mit eingeschaltetem Sekundärklick oder drücken Sie {{key:Enter}}. |

## Touchscreens

Auf einem Touchscreen:

- **Tippen** setzt einen Punkt (oder wählt eine Markierung mit {{ui:Auswählen}}). Ein Finger, der zieht, verschiebt.
- **Zwei Finger** spreizen zum Zoomen um den Punkt zwischen ihnen und verschieben, wenn sie sich zusammen bewegen. Einen zweiten Finger aufzusetzen bricht ab, was der erste begonnen hat, sodass eine Spreizbewegung nie einen Punkt hinterlässt.
- **Beenden** Sie eine Strecke oder einen Umriss mit einem **Langdruck** (dem Rechtsklick), einem **Doppeltippen** oder {{ui:Fertig}} in der Leiste unten auf dem Blatt. Dieselbe Leiste hat {{ui:Zurück}} (den letzten Punkt zurücknehmen) und {{ui:Abbrechen}}. Flächen schließen sich auch, indem Sie auf den ersten Punkt tippen.
- Finger haben größere Ziele: Punkte rasten ein, schließen sich und werden aus größerer Entfernung gewählt, und die Eckgriffe sind größer.

Längen einzutippen braucht eine Tastatur; die Bildschirmtastatur funktioniert, wenn das Feld {{ui:Eingabe}} aktiv ist.

Auf einem Tablet machen eine Tastatur und eine Maus oder ein Trackpad die Mengenermittlung viel einfacher.

## Offline arbeiten

| Schaltfläche oder Symptom | Ursache | Lösung |
|---|---|---|
| {{ui:Speichern nicht möglich}} | Einige Dateien der App wurden beim Speichern für die Offline-Nutzung nicht heruntergeladen. | Prüfen Sie Ihre Verbindung und wählen Sie die Schaltfläche erneut. |
| {{ui:Offline nicht verfügbar}} | Private Fenster und einige verwaltete Computer blockieren Offline-Kopien. | Verwenden Sie ein normales Fenster oder einen anderen Browser. |
| „Speichern…“ startet nie | Sie sind offline; Speichern braucht eine Verbindung. | Speichern Sie online. |
| Die App ist nach einem Update veraltet | Die Offline-Kopie stammt von einem früheren Tag. | Wählen Sie online {{ui:Offline bereit}}, dann {{ui:Erneut speichern (neueste Version holen)}}. |
| Sie wollen den Speicherplatz zurück | Die Offline-Kopie ist etwa 6 MB groß. | Wählen Sie {{ui:Offline bereit}}, dann {{ui:Offline-Kopie entfernen}}. |

Siehe [Offline arbeiten](common:offline).

## Immer noch Probleme

Laden Sie die Seite neu, wenn die App nicht mehr reagiert. Ihre Mengenermittlung ist beim Neuladen verloren, es sei denn, Sie haben sie gespeichert; speichern Sie also zuerst mit {{key:Mod+S}}, wenn Sie können. Browserfragen: siehe [Browser und Computer](common:browsers).
