---
title: Was noch nicht umgesetzt ist
summary: Mengenermittlungs-Funktionen, die dieser Build nicht hat, und was Sie stattdessen heute tun können.
keywords: Grenzen, fehlend, noch nicht, Fahrplan, geplant, Workaround, pro Strecke, Cloud, Desktop
from: cf875805
---

TakeoffCraft ist in Entwicklung. Diese Liste zeigt, was der aktuelle Build nicht kann, und wie Sie die Arbeit trotzdem erledigen.

## Messen

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Einen Punkt mitten in eine Strecke oder einen Umriss einfügen | Löschen Sie die Markierung und zeichnen Sie sie neu. |
| Auswahl per Rahmen (Fenster) | {{key:Shift}} + Klick auf jede Markierung oder {{key:Mod+A}} für jede Markierung auf dem Blatt. Siehe [Markierungen kopieren, einfügen und duplizieren](topic:copy-paste). |
| Drehen, Spiegeln oder Skalieren einer eingefügten Kopie | Fügen Sie auf einem Blatt im selben Maßstab und in derselben Ausrichtung ein; zeichnen Sie den Rest von Hand. |
| Einen Maßstab von einem gescannten Blatt oder aus einer grafischen Maßstabsleiste lesen | Wählen Sie die Voreinstellung oder kalibrieren Sie an der Länge der Leiste. |
| Mehr als ein Maßstab je Blatt (Detailbereiche, vergrößerte Pläne) | Messen Sie den Teil im Maßstab des Blatts, und nehmen Sie das Detail auf seinem vergrößerten Blatt ab, falls der Satz eines hat. |

## Positionen und Bepreisung

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Kalkulationsbausteinformeln, die die anderen Arten von Markierungen einer Position verwenden (die Türen eines Raums in den Formeln seines Bodens) | Formeln verwenden die Summen des Haupttyps; bepreisen Sie die anderen Arten in ihren eigenen Zeilen. |
| Kalkulationsbausteinformeln, die Strecke für Strecke berechnet werden | Formeln verwenden die Summen der Position; verwenden Sie `N` für Zusatzteile je Strecke. |
| Formeln, die Mengen einer anderen Position verwenden | Wiederholen Sie die Messung in dieser Position oder berechnen Sie es in der Tabellenkalkulations-Exportdatei. |
| Kolonnen an Bestandteilen von Kalkulationsbausteinen oder ein anderer Arbeitstag als 8 Stunden | Geben Sie die Kolonne der Position; lesen Sie Kolonnentage für eine andere Tageslänge als Kolonnenstunden ÷ Ihr Arbeitstag. |
| Markierungen außer Notizen, Wolken und Hervorhebungen (Pfeile, Bemaßungen, Stempel) oder Antworten auf eine Notiz | Schreiben Sie es in den Text der Notiz; ändern Sie ihren Status, sobald es geklärt ist. |
| Eine Preisbibliothek, die ein Team teilt oder die mit Ihrem Konto gespeichert wird | Die Bibliothek wird in diesem Browser gespeichert: Exportieren Sie sie als CSV und importieren Sie sie auf dem anderen Computer. |
| Gewerkepakete, die von erfahrenen Kalkulatoren geprüft wurden | Jedes Paket ist ein Startpunkt: Prüfen Sie seine Annahmen gegen Ihren Auftrag und Ihre Produkte, bevor Sie damit bepreisen. Siehe [Gewerkepakete](topic:trade-packs). |
| Preise in Gewerkepaketen | Pakete bringen nur Kalkulationsbausteine: Legen Sie Ihre eigenen Sätze fest oder importieren Sie Ihre Preisliste als CSV. |
| Umbenennen der Mengenermittlung | Der Name stammt vom ersten PDF; benennen Sie die heruntergeladenen Dateien um. |
| Blätter von Hand benennen | Blätter werden nach den Seitenbeschriftungen des PDFs benannt; suchen Sie nach Dateiname und Seite. |

## Zeichnungen (DWG und DXF)

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Plotstiltabellen, Stiftzuweisungen und CTB-Dateien auf Blättern einer Zeichnung | Eine Zeichnung wird schwarz gezeichnet oder in ihren Farben, für Papier abgedunkelt; Linienstärken kommen aus der Zeichnung. |
| Öffnen einer binären DXF oder einer DWG, die älter als AutoCAD 2000 ist | Speichern Sie sie als ASCII-DXF oder als neuere DWG. |
| Eine verknüpfte Zeichnung (Xref) anhand des Ordners finden, in dem sie liegt | Öffnen Sie die Datei der verknüpften Zeichnung zusammen mit der Hauptzeichnung: Sie wird über den Dateinamen unter den geöffneten Dateien gefunden. |
| Messen von 3D-Polylinien, Netzen, Volumenkörpern und Regionen | Zählen Sie sie nach Layer und Typ oder messen Sie die Draufsicht mit den Werkzeugen Länge und Fläche. |
| Text in einem markierten PDF aus einer Zeichnung in anderen Schriften als lateinischen | Zeichen, für die Helvetica keinen Glyph hat, werden im markierten PDF als „?“ gedruckt; die Zeichnung auf dem Bildschirm ist nicht betroffen. |
| Eine Übergabe einer Zeichnung an eine andere App aus der Blattleiste | Öffnen Sie dieselbe Datei in dieser App. |
| Eine Zeichnung, die die Mengenermittlung in sich trägt, wie {{ui:PDF mit Mengenermittlung darin}} es für PDFs tut | {{ui:Ermittlung speichern}}: Die Datei `.takeoffcraft` öffnet sich auf derselben Zeichnung neu, gefunden über ihren Inhalt. |
| Zeichnen oder Zählen von PDF-Unterlagen, Bildern und OLE-Objekten, die in einer Zeichnung platziert sind | Bilder erscheinen nur als Rahmen. Öffnen Sie das PDF der Unterlage selbst als Blatt. |

## Auto-Zählen

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Symbole auf einem Blatt ohne Maßstab finden, das in einer anderen Größe gezeichnet ist | Geben Sie dem Blatt seinen Maßstab oder suchen Sie es mit einem dort gezeichneten Rahmen. |
| Gespiegelte Symbole finden | Zählen Sie diese von Hand oder suchen Sie erneut mit einem Rahmen um ein gespiegeltes. |

## Dateien und Teilen

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Ein PDF, das die Markierungen zeigt und die Mengenermittlung trägt | {{ui:Markiertes PDF}}, damit Leute die Markierungen sehen; {{ui:PDF mit Mengenermittlung darin}}, um in TakeoffCraft wieder zu öffnen. |
| Eine CSV der Mengen nach Blatt oder der Markierungen | Verwenden Sie {{ui:XLSX}}: seine Arbeitsblätter Nach Blatt und Markierungen enthalten sie. |
| Cloud-Speicherung | Noch nicht verfügbar. Speichern Sie Projektdateien auf Ihrem Computer und sichern Sie sie. |
| Eine eigene TakeoffCraft-Desktop-App | Ab 0.5 ist die Desktop-App CadCraft Studio, mit allen acht Apps in einer Installation. TakeoffCraft läuft auch im Browser. |

## Bildschirm und Eingabe

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Ein Rechtsklick- oder Langdruck-Menü | Verwenden Sie die Symbolleiste, die Bereiche und die Tasten. Ein langer Druck beendet eine Strecke oder einen Umriss. |
| Drehen der Ansicht | Auf dem PDF bereits aufrecht gedrehte Seiten erscheinen aufrecht. |

## 3D-Ansicht

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Zeichnen oder Bearbeiten von Markierungen in 3D | Gehen Sie zurück zum Blatt ({{key:3}}), um zu zeichnen; Auswählen und Löschen funktionieren in 3D. |
| Ausrichten gestapelter Geschosse, die an verschiedenen Stellen ihrer Seiten aufgetragen sind | Stapeln Sie gleich aufgetragene Geschosse; prüfen Sie die anderen einzeln, Blatt für Blatt. |
| Zählpfosten in der Größe des gezählten Objekts | Jeder Pfosten auf einem Blatt ist gleich groß; er markiert, wo eine Zählung ist, nicht was sie ist. |

## Angebote

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Nachträge zu einem bereits versendeten Paket, Zuschlagsschreiben, ein Leistungsblatt, das jeder Bieter unterschreibt | Versenden Sie ein neues Paket und schreiben Sie den Zuschlag selbst. [Ein Paket zur Angebotsabgabe senden](topic:bid-invitations) beschreibt, was gebaut ist. |
| Versand von Angebotseinladungen von jedem Konto aus: Während dies getestet wird, ist der Versand an externe Bieter abgeschaltet, außer für Konten, die das CadCraft-Team freigeschaltet hat | Laden Sie die {{ui:Leistungsumfang-CSV}} herunter, senden Sie sie selbst per E-Mail und tragen Sie die Angebote ein. |
| Versand von Angebotspaketen aus einem Studio-Fenster | Senden Sie aus TakeoffCraft im Browser. |
| Neubepreisung des Angebotsbereichs einer Alternative mit einem gewählten Angebot | Alternativen und Zwischensummen der Angebotsbereiche verwenden Ihre eigenen Preise; passen Sie die Alternative von Hand an. |
| Automatische Erinnerungen vor dem Ablauf des Versicherungs- oder Lizenzdatums eines Nachunternehmers | Das Datum wird auf der Seite Nachunternehmer markiert, sobald es überschritten ist oder innerhalb von 30 Tagen liegt; prüfen Sie es, wenn Sie einladen. |

## Bereiche

| Noch nicht umgesetzt | Stattdessen, heute |
|---|---|
| Verschieben der Tabelle {{ui:Mengen}} | Nur die Bereiche {{ui:Blätter}} und {{ui:Positionen}} lassen sich verschieben. Siehe [Bereiche anordnen](common:arrange-panels). |

## Tabellenkalkulation

Die Arbeitsmappe XLSX wurde in LibreOffice Calc geprüft, das jede Summe auf den gleichen Cent wie TakeoffCraft neu berechnete. Sie wurde in Excel noch nicht geöffnet. Wenn ein Tabellenkalkulationsprogramm etwas Unerwartetes zeigt, enthält der CSV-Export dieselbe Kalkulation als reine Werte.
