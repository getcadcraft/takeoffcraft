---
title: Neuheiten in 0.9 (früher)
summary: Längen in Metern, Zentimetern oder Millimetern lesen, metrische Flächen in m2 mit Wandfläche, Maßstabsvoreinstellungen 1:75 und 1:150, Gewichts- und Temperatureinheiten, Bogen mit zehn Methoden sowie Live-Cursor, Folgen und eine Personenliste.
keywords: Neuheiten 0.9, früheres Release, Neuheiten, Versionshinweise, Änderungsprotokoll, 0.9, Längen anzeigen als, Meter, Zentimeter, Millimeter, metrisch, Wie Global, Einheiten, Anzeigeeinheiten, m2, Quadratmeter, Wandfläche, Maßstabsvoreinstellungen, 1:75, 1:150, Gewicht, Kilogramm, kg, Tonne, t, lb, Temperatur, Celsius, Fahrenheit, Bogen, Bogenmethoden, Dreipunktbogen, Radius, live, Cursor, folgen, Personenliste, Klasse, QuickInfos, Layout, Änderungen, 0.8, 0.8.1, Version, neue Funktionen, Alles zählen, Legende, Symbollegende, ganzer Satz, Preisgedächtnis, frühere Aufträge, letzter Auftrag, typischer Preis, Lieferant, Bestand, Lieferzeit, Nachlieferung, Bestellliste, Engpass, Problemliste, KI-Assistent, Sprachen, Eingabegeräte, Symbolleistenzeilen, dwg
from: 861f74f4
---

Dies hat sich in TakeoffCraft 0.9 gegenüber 0.8.1 geändert. Es ist eine kleine Version für diese App: Längen lassen sich jetzt in Metern, Zentimetern oder Millimetern lesen, metrische Flächen und Maßstäbe funktionieren richtig, und Bogen hat zehn Arten zu zeichnen. Live-Sitzungen zeigen außerdem, wer wo ist.

## Neu

### Längen in Metern, Zentimetern oder Millimetern lesen

- **Längen anzeigen als.** {{ui:Einstellungen}} › {{ui:TakeoffCraft}} hat {{ui:Längen anzeigen als}} mit {{ui:Wie Global}}, {{ui:Fuß-Zoll}}, m, cm und mm. {{ui:Wie Global}} verwendet die metrische Längeneinheit, die Sie in {{ui:Einstellungen}} › {{ui:Global}} › {{ui:Einheiten}} markiert haben, und Fuß-Zoll, wenn keine markiert ist. Sie ändert, wie Längen auf dem Blatt, in der Statusleiste und in den Bereichen erscheinen, einschließlich Höhen, Tiefen, Stärken und der Höhenlagen. Eine nackte Zahl, die in einem Höhenfeld eingetippt wird, wird in der angezeigten Einheit gelesen.
- **Nur Anzeige.** Mengen, Kosten und Exporte werden aus den exakten Längen berechnet. Die Wahl 1/16, 1/8 und 1/4 Zoll erscheint nur bei Fuß-Zoll. Siehe [Längen in Metern anzeigen](topic:show-lengths-in-meters).
- **Gewichtseinheiten.** Eine {{ui:Typisierte Menge (keine Zeichnung)}}-Position kann jetzt in lb, TON, kg oder t sein und je Einheit bepreist werden.
- **Temperatur.** Jede Position hat ein optionales Feld {{ui:Temperatur}} im Positionseditor, eingetippt in Grad C oder F. {{ui:Temperaturen anzeigen als}} in {{ui:Einstellungen}} › {{ui:TakeoffCraft}} bietet {{ui:Wie Global}}, °C oder °F.

### Flächen und Maßstäbe für metrische Arbeiten

- **Flächen in m2 auf der Zeichnung.** Eine Fläche, die mit einer metrischen Position gemessen wird, sagt m2 auf dem Zeichnungskennzeichen und im Markierungsbereich ebenso wie in der Tabelle, statt SF. Die Regel: m2, wenn die Position metrisch bepreist wird oder Längen in m, cm oder mm angezeigt werden, und sonst SF.
- **Wandfläche.** Eine lineare Position mit Höhe zeigt auch ihre Wandfläche (Länge mal Höhe) in der Liste {{ui:Positionen}} und als Notizzeile unter der Tabelle {{ui:Mengen}} nach Position.
- **Maßstabsvoreinstellungen 1:75 und 1:150.** Sie stehen in der Liste {{ui:Voreinstellung}} in der Gruppe {{ui:Maßstab}}, die jetzt 32 Maßstäbe hat. Siehe [Maßstabsvoreinstellungen](topic:scale-presets).

### Bogen mit zehn Methoden

- Während {{ui:Bogen}} eingeschaltet ist (Symbolleistenschaltfläche oder {{key:R}}), erscheint ein Feld {{ui:Bogenmethode}} in der Blattleiste. Die zehn Methoden: 3-Punkt; Anfang–Mitte–Ende; Anfang–Mitte–Winkel; Anfang–Mitte–Länge; Anfang–Ende–Winkel; Anfang–Ende–Richtung; Anfang–Ende–Radius; Mitte–Anfang–Ende; Mitte–Anfang–Winkel; Mitte–Anfang–Länge. Winkel, Länge, Radius und Richtung lassen sich anklicken oder eintippen. Es funktioniert bei linearen Strecken, Flächen und Aussparungen. Dateien, die vor 0.9 gespeichert wurden, öffnen sich genauso. Siehe [Bögen mit zehn Methoden zeichnen](topic:draw-arcs-ten-methods).

### Zusammenarbeit

- **Die Cursor der anderen sehen.** In einer Live-Sitzung erscheint der Zeiger jeder Person auf dem Blatt mit ihrem Namen und ihrer Farbe, mit einem gestrichelten Rahmen um die Markierungen, die sie ausgewählt hat. Personen auf einem anderen Blatt werden mit dem Namen dieses Blatts aufgelistet. Siehe [Live mit anderen arbeiten](topic:work-live).
- **Einer Person folgen und die Personenliste.** Die Schaltfläche {{ui:Personen}} in einer Live-Sitzung listet jede Person mit dem Werkzeug, das sie bedient, dem Blatt, auf dem sie ist, und wann sie zuletzt bearbeitet hat. {{ui:Folgen}} bewegt Ihre Ansicht mit ihrer, und der Host kann {{ui:Alle bitten, mir zu folgen}} verwenden. Siehe [Einer Person in einer Live-Sitzung folgen](topic:follow-a-teammate).

## In jeder App

- **QuickInfos und der Start-Tipp.** Der Hinweistext beim Darüberfahren ist eine Bootstrap-QuickInfo, und der Start-Tipp lässt sich schließen.
- **Scrollende Registerkartenleisten.** Eine Registerkartenleiste eines Bereichs, die nicht passt, scrollt, statt abgeschnitten zu werden.
- **Titel der Registerkarten.** Der Browser-Tab zeigt `<document> - TakeoffCraft | CadCraft`.
- **Layout.** Die Liste der Layouts in {{ui:Einstellungen}} ist ein Dropdown, das das gewählte Layout zeigt.
- **Sprache.** Die gewählte Sprache erreicht jetzt auch die Wörter, die die Seite selbst druckt, etwa Neu, Öffnen und Speichern. Andere Sprachen als Englisch sind maschinelle Entwürfe, bis eine Muttersprachlerin oder ein Muttersprachler sie gelesen hat.

## Ehrliche Grenzen

- Längenanzeige, Gewichts- und Temperatureinheiten und die neuen Voreinstellungen wurden durch Tests und in der Seite geprüft. Nicht jeder Bereich bei jeder Einheit wurde von Hand geprüft.
- Die Personenliste wurde nicht von Hand mit einer echten Klasse aus Lehrenden und Lernenden geprüft.
- Andere Sprachen als Englisch sind maschinelle Entwürfe.
- Windows-Installationsprogramme sind nicht codesigniert (Weitere Informationen, dann Trotzdem ausführen). Das macOS-Disk-Image ist nicht notarisiert (rechte Taste, dann Öffnen).

## Früher: 0.8 und 0.8.1

Dies hat sich in TakeoffCraft 0.8 (veröffentlicht am 2026-11-01) und 0.8.1 (2026-11-02) gegenüber 0.7 geändert. Eine Symbollegende kann jetzt über den ganzen Satz auf einmal gezählt werden, eine neue Mengenermittlung kann mit den Preisen Ihrer früheren Aufträge beginnen, und die Mengenermittlung kann mit dem Lagerbestand eines Lieferanten abgeglichen werden. 0.8.1 ist ein Korrekturrelease.

### Neu

**Alles im Satz zählen**

- **Die Legende einmal markieren.** {{ui:Alles zählen}} in der Symbolleiste liest eine Symbollegende: Ziehen Sie einen Rahmen um die Symbole und die Namen, die daneben gedruckt sind. Jedes Symbol wird mit Bild und Name aufgelistet, und der Name wird der Name der Position. Wählen Sie ab, was Sie nicht wollen, und wählen Sie dann {{ui:Auf N Blättern zählen}}. Eine Leiste zeigt das gerade durchsuchte Blatt, {{ui:Abbrechen}} stoppt den Lauf, und die Seite bleibt benutzbar.
- **Jedes Blatt in einem Lauf.** Jedes Symbol wird auf jedem geöffneten Blatt gezählt. Ein Blatt in einem anderen Maßstab wird in diesem Maßstab durchsucht, und Symbole werden in jedem rechten Winkel gefunden. Die eigenen Symbole der Legende werden auf ihrem Blatt nicht gezählt.
- **Prüfung, bevor etwas hinzugefügt wird.** Jede Summe hat einen Link je Blatt („E-103: 4“), der zu diesem Blatt führt. Klicken Sie auf einen Rahmen eines Fundes, um ihn wegzulassen, und klicken Sie erneut, um ihn zurückzuholen. Die Übereinstimmungsstufe (50 % bis 100 %) filtert nur, was gefunden wurde; nichts wird erneut gesucht.
- **Ein Rückgängig-Schritt.** {{ui:N Markierungen hinzufügen}} macht je Symbol eine Zählposition mit einer Markierung auf jedem Fund. Ein Name, der schon eine Ihrer Zählpositionen ist, wird wiederverwendet. {{key:Ctrl+Z}} nimmt jede Position und jede Markierung zurück. Was Sie annehmen, fließt auch in {{ui:Gelernt}}.
- **Symbole in beliebigem Winkel.** Aktivieren Sie {{ui:Symbole in beliebigem Winkel}}, bevor Sie zählen, um auch Symbole zu finden, die um einen nicht rechten Winkel gedreht sind. Die Suche dreht jedes Symbol dann alle 15 Grad, und ein Symbol, das nicht rund ist, kann bis zu sechsmal so lange dauern.
- **Was es ist.** Einfacher Abgleich von Symbolen auf Ihren eigenen Blättern, ohne trainiertes Modell, und nichts verlässt Ihren Computer. Auf einem erfundenen Satz von 200 Blättern dauerte es 9.4 Sekunden von Anfang bis Ende in Chrome auf einem schnellen Desktop; echte Planssätze werden langsamer sein. Siehe [Den ganzen Satz zählen](topic:count-everything).

**Preisgedächtnis aus Ihren eigenen Aufträgen**

- **TakeoffCraft merkt sich Ihre Sätze.** Wenn Sie eine Mengenermittlung speichern, wird jede bepreiste Position, die verwendet wird, mit Name und Typ gemerkt: Materialsatz, Lohnsatz, Verschnitt und Einheit. Die letzten 12 Aufträge werden je Name behalten. Es wird auf diesem Computer neben der Preisbibliothek gespeichert, nie in einer Mengenermittlungsdatei, und nichts wird irgendwohin gesendet.
- **Eine neue Mengenermittlung daraus beginnen.** {{ui:Preise}} auf der Symbolleiste zeigt für jede Position die Sätze des letzten Auftrags, die typischen Sätze und die Spanne. {{ui:Letzten verwenden}} oder {{ui:Üblichen verwenden}} bepreist eine Position, und {{ui:N nicht bepreiste Positionen aus dem Gedächtnis bepreisen}} füllt jede Position, die noch keinen Preis hat. Jede Verwendung ist ein Rückgängig-Schritt.
- **Ältere Arbeit.** {{ui:Aus einer früheren Mengenermittlung lernen…}} merkt sich die bepreisten Positionen einer gespeicherten Mengenermittlung (.json).
- **Sehen, ändern, vergessen.** {{ui:Alles Gemerkte}} listet jeden Namen; die Mülltonnen-Schaltfläche vergisst einen, und {{ui:Alle Preise löschen}} vergisst alle. Schalten Sie {{ui:Meine Preise beim Speichern einer Mengenermittlung merken}} aus, um aufzuhören. Ein Preis je Stück wird nie einer Position je Fuß zugewiesen. Siehe [Preisgedächtnis aus Ihren früheren Aufträgen](topic:price-memory).

**Lagerbestand und Lieferzeiten bei Lieferanten**

- **Mit der Liste eines Lieferanten abgleichen.** {{ui:Lieferung}} auf der Symbolleiste nimmt die Bestandsliste eines Lieferanten ({{ui:Lieferantendatei hinzufügen…}}), eine CSV oder eine Tabelle, und prüft, was die Mengenermittlung braucht, mit Verschnitt, dagegen. Bis zu fünf Dateien werden behalten. Nichts wird gesendet, und nichts fragt einen Lieferanten: Sie bringen die Datei.
- **Was es sagt.** Knappe Positionen kommen zuerst: „Knapp um 120 EA“, „Lieferzeit 21 Tage“, „Auf Nachbestellung“, „Einheit weicht ab“, „Keine Bestandsangabe“ oder „Auf Lager“. {{ui:Längste gewünschte Wartezeit (Tage)}} beginnt bei 14.
- **Bestellliste.** {{ui:Bestellliste (CSV)}} lädt die knappen Positionen mit der fehlenden Menge, dem Lieferanten und der Lieferzeit herunter.
- **Preise in die Bibliothek.** Wenn die Datei Preise enthält, setzt {{ui:Preise in die Bibliothek}} den Materialpreis jedes Bibliothekseintrags mit gleichem Namen und gleicher Einheit. Bepreisen Sie aus der Bibliothek neu, um sie in die Mengenermittlung zu holen.
- **Im Problembereich.** Ein Engpass ist eine Warnung, und eine lange Wartezeit ist eine Notiz, unter „Lagerbestand des Lieferanten“. Sie können eine mit einem Grund annehmen, und der Grund wird in der Mengenermittlung gespeichert. Siehe [Lagerbestand und Lieferzeiten bei Lieferanten prüfen](topic:supplier-stock).

**KI-Assistenten**

- **Werkzeuge für alle drei.** Mit erlaubten Assistenten in {{ui:Einstellungen}} kann ein Assistent eine Legende lesen (`legend_open`), den Lauf starten (`legend_count_start`, dann `legend_count_status` und `legend_count_result`) und ihn hinzufügen (`legend_count_add`, das vorher eine Vorschau zeigen kann). Er kann die gemerkten Preise lesen (`prices_list`) und Positionen daraus bepreisen (`prices_apply`, das vorher eine Vorschau zeigen kann) und den Lieferantenabgleich lesen (`supply_check`). Eine Lieferantendatei hinzuzufügen bleibt Ihnen überlassen. Siehe [TakeoffCraft mit einem KI-Assistenten verwenden](topic:use-with-ai-assistants).

**In jeder App**

- **Sprachen.** Vierundfünfzig Sprachen insgesamt; zehn sind neu (Litauisch, Lettisch, Bosnisch, Marathi, Telugu, Albanisch, Afrikaans, Filipino, Swahili und Usbekisch). Andere Sprachen als Englisch sind maschinelle Entwürfe, bis eine Muttersprachlerin oder ein Muttersprachler sie gelesen hat.
- **Eingabegeräte.** {{ui:Einstellungen}} › {{ui:Global}} › {{ui:Eingabegeräte}} legt fest, was ein Trackpad, die Seitentasten einer Maus, ein Stift, eine 3D-Maus, ein Gamecontroller oder ein MIDI-Controller tut, für jede App oder für eine. Siehe [Ein Trackpad, eine 3D-Maus oder einen Controller verwenden](common:input-devices).
- **Symbolleistenzeilen.** {{ui:Einstellungen}} › {{ui:Allgemein}} › {{ui:Symbolleistenzeilen}} bietet {{ui:Umbrechen}} (der Start), {{ui:2 Zeilen}} und {{ui:1 Zeile}}; Gruppen, die nicht passen, scrollen seitlich. Siehe [Bereiche anordnen](common:arrange-panels).
- **Problembereich.** Der gemeinsame Bereich der Warnungen und Notizen trägt jetzt den Lieferantenabgleich, neben den anderen Prüfungen.
- **Add-ons.** Add-ons folgen Ihrer Kontoliste. Siehe [Add-ons und Ihre Kontoliste](common:addons-basics).
- **Ihre KI verbinden.** CadCraft Studio ist die Zentrale: Verbinden Sie Ihren Assistenten einmal für alle acht Apps. Studio hat keine eigene KI.

### In 0.8.1 behoben

- **Abschnitt der Klassen in DWG.** Der Abschnitt der Klassen einer DWG-Datei wurde als falscher Typ gelesen. Das ist in TakeoffCraft und in vier anderen Apps behoben.
- **Studio kann die Sprache während des Laufs wechseln.** Vorher waren Studio und seine gepackten Ausgaben nur auf Englisch. Das wurde auf der Desktop-Version nicht auf jeder Plattform geprüft; sagen Sie uns Bescheid, wenn sich die Sprache nicht ändert.

### Noch nicht in dieser Version

- **Nicht codesigniert.** Windows warnt eventuell, und auf einem Mac klicken Sie mit der rechten Taste und wählen beim ersten Mal {{ui:Öffnen}}. Die Store-Builds (Microsoft Store, Google Play, App Store) sind zurückgestellt, und der iPad- und iPhone-Build wurde für 0.8.1 nicht neu erstellt.
- **Studio-Updates.** Das Windows-Installationsprogramm und die Linux-Pakete prüfen einmal am Tag und fragen zuerst. Das portable Zip sagt es nur an, und macOS und die APK aktualisieren sich nicht selbst. Die macOS-.dmg für 0.8 folgt dem Release.
- **Ihre KI verbinden.** Ein-Klick-Verbindung in Studio, der gehostete Connector für KI im Browser, Ihr eigener API-Schlüssel in Studio und ein veröffentlichtes MCP-Paket sind in dieser Version nicht versprochen.
- **Alles zählen.** Es braucht Symbole, die so gezeichnet sind wie in der Legende, und ein Symbol mit einer Wand oder einer langen Linie darüber kann übersehen werden. Gespiegelte Symbole werden nicht gefunden, und ein Blatt ohne Maßstab, das in einer anderen Größe gezeichnet ist, wird in der Größe der Legende durchsucht. Prüfen Sie die Funde auf dem ersten Blatt, bevor Sie dem Rest trauen.
- **Lagerbestand.** Bestandszahlen sind nur so aktuell wie die Datei, die Sie hinzufügen. Die Prüfung fragt nie einen Lieferanten.
- **Sprachen.** Die App-Leiste für Tamil läuft über.

Alles Weitere steht unter [Was noch nicht umgesetzt ist](topic:not-built-yet). Zum Release davor siehe [Neuheiten in 0.7](topic:whats-new-0-7).
