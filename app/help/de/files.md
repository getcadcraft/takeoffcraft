---
title: Dateien, die TakeoffCraft öffnet und speichert
summary: PDFs hinein, eine Projektdatei der Mengenermittlung, Tabellen und markierte PDFs hinaus – was jede enthält, wohin sie geht und was sich online, offline und zwischen Browsern ändert.
keywords: Dateien, Formate, PDF, TakeoffCraft, takeoff.json, Projektdatei, xlsx, csv, markiertes PDF, herunterladen, speichern, öffnen, offline
from: ba6be2e5
---

## Was es öffnet

| Datei | So | Hinweise |
|---|---|---|
| PDF (`.pdf`) | {{ui:PDFs öffnen}}, {{key:Mod+O}} oder auf die Seite ziehen | Mehrere auf einmal. Jede Seite wird ein Blatt. |
| Projektdatei der Mengenermittlung (`.takeoffcraft` oder eine ältere `.takeoff.json`) | {{ui:Ermittlung öffnen}} oder auf die Seite ziehen | Ihre Positionen, Maßstäbe und Markierungen. Sie können sie zusammen mit ihren PDFs ziehen. Beide Namen enthalten dasselbe; die ältere Datei öffnet sich wie bisher. |

Andere Dateien, die auf die Seite gezogen werden, werden übersprungen, und die Statusleiste nennt sie.

- **Passwortgeschützte PDFs** lassen sich nicht öffnen: „(Name) ist passwortgeschützt. Öffnen Sie eine ungeschützte Kopie.“
- **Dasselbe PDF zweimal** wird einmal geöffnet: „(Name) ist bereits geöffnet.“ TakeoffCraft erkennt Dateien an ihrem Inhalt, nicht an ihrem Namen.
- **Gescannte PDFs** öffnen sich und werden wie alle anderen gemessen; TakeoffCraft braucht den Text im PDF nicht.
- **Große Planssätze**: Jedes PDF wird beim Öffnen vollständig gelesen (um es zu identifizieren), daher braucht eine sehr große Datei einen Moment. Vorschaubilder werden beim Scrollen einzeln gezeichnet.

## Was es speichert

{{ui:Schließen}} in der Gruppe {{ui:Datei}} schließt die offene Mengenermittlung und ihre Pläne und kehrt zum Start zurück; vorher wird nachgefragt, wenn es nicht gespeicherte Änderungen gibt.

Jedes Speichern ist ein Download. Nichts wird zurück in Ihre PDFs geschrieben.

| Sie wählen | Sie erhalten | Was darin ist |
|---|---|---|
| {{ui:Ermittlung speichern}} | `(name).takeoffcraft` | Positionen, Kalkulationsbausteine, Sätze, Blattmaßstäbe und jede Markierung, jeweils dem PDF über seinen Inhalt zugeordnet. Keine PDF-Seiten. |
| {{ui:XLSX}} | `(name).xlsx` | Vier Arbeitsblätter: Kalkulation (mit lebenden Formeln), Nach Blatt, Markierungen, Maßstäbe. |
| {{ui:CSV}} | `(name).csv` | Die Kalkulation als reine Werte, eine Zeile je Position und Bestandteil. |
| {{ui:Markiertes PDF}} | `(PDF name) (takeoff).pdf` | Eine Kopie jedes geöffneten PDFs mit Markierungen, mit der darauf gezeichneten Mengenermittlung und einer Legende. Eine Datei je PDF. |

Der Name stammt vom ersten PDF, das Sie in dieser Mengenermittlung geöffnet haben. Es gibt noch kein Umbenennungsfeld: Benennen Sie die heruntergeladene Datei um, wenn Sie einen anderen Namen möchten.

Siehe [Mengenermittlung exportieren und ein markiertes PDF](topic:export-estimate) und [Exportspalten](topic:export-columns).

## Wohin Downloads gehen

Ihr Browser speichert sie dort, wo er jeden Download speichert, meist im Ordner Downloads. Finden Sie ihn im {{pick:mac=Finder|windows=Datei-Explorer|linux=Ihrem Dateiverwaltungsprogramm}}. Wenn Ihr Browser so eingestellt ist, dass er bei jeder Datei nachfragt, wo sie gespeichert werden soll, fragt er.

:::chromium
{{ui:Markiertes PDF}} mit mehreren markierten PDFs lädt mehrere Dateien auf einmal herunter. Chrome und Edge fragen eventuell einmal, ob diese Seite mehrere Dateien herunterladen darf. Wählen Sie Zulassen.
:::

:::safari
Safari speichert in Downloads, es sei denn, Sie haben den Speicherort für Downloads unter Safari-Einstellungen, Allgemein geändert.
:::

## Warum die Projektdatei und die PDFs getrennt sind

Die Datei `.takeoffcraft` enthält nur Ihre Mengenermittlung. Sie findet ihre PDFs über deren Inhalt wieder (einen Fingerabdruck jeder Datei), also:

- Umbenennen oder Verschieben eines PDFs spielt keine Rolle.
- Ein PDF, das geändert oder von einem anderen Programm erneut gespeichert wurde, zählt als andere Datei, auch mit demselben Namen.
- Markierungen auf PDFs, die nicht geöffnet sind, zählen weiterhin in den Summen.

Siehe [Mengenermittlung speichern und erneut öffnen](topic:save-and-reopen).

## Online und offline

Ihre PDFs und Mengenermittlungen verlassen nie Ihren Computer, online oder offline. Die Verbindung ist nur zum Laden von TakeoffCraft selbst wichtig.

Um ohne Verbindung zu arbeiten, speichern Sie die App zuerst, solange Sie online sind:

1. Wählen Sie {{ui:Für Offline speichern}} in der App-Leiste oben.
   Die Schaltfläche zählt hoch, „Speichere 12 von 40“, während sie speichert.
2. Warten Sie auf {{ui:Offline bereit}}.

Das Speichern von TakeoffCraft behält die App, diese Hilfe, den PDF-Leser, den PDF-Schreiber für {{ui:Markiertes PDF}} und den Hintergrundprozess für {{ui:Auto-Zählen}} in Ihrem Browser, etwa 6 MB. Sobald dort {{ui:Offline bereit}} steht, funktioniert alles offline: PDFs öffnen, messen, {{ui:Auto-Zählen}}, {{ui:Ermittlung speichern}}, {{ui:XLSX}}, {{ui:CSV}} und {{ui:Markiertes PDF}}.

| Die Schaltfläche zeigt | Bedeutung |
|---|---|
| {{ui:Für Offline speichern}} | In diesem Browser noch nicht gespeichert. Wählen Sie sie, um zu speichern. |
| Speichere (n) von (m) | Wird gerade gespeichert. |
| {{ui:Offline bereit}} | Gespeichert. Wählen Sie sie für {{ui:Erneut speichern (neueste Version holen)}} oder {{ui:Offline-Kopie entfernen}}. |
| {{ui:Speichern nicht möglich}} | Einige Dateien wurden nicht heruntergeladen. Prüfen Sie Ihre Verbindung und wählen Sie sie erneut. |
| {{ui:Offline nicht verfügbar}} | Dieses Browserfenster kann keine Offline-Kopie speichern (private Fenster und einige verwaltete Computer blockieren es). |

Mehr, auch wie lange eine gespeicherte Kopie in jedem Browser hält: [Offline arbeiten](common:offline).

:::offline
Sie sind offline. Wenn die App-Leiste {{ui:Offline bereit}} zeigt, funktioniert alles. Wenn nicht, können die Teile, die TakeoffCraft in diesem Tab noch nicht geladen hat (der PDF-Schreiber für {{ui:Markiertes PDF}}, der Hintergrundprozess für {{ui:Auto-Zählen}}), jetzt nicht geladen werden, und {{ui:Markiertes PDF}} bricht mit „Das markierte PDF konnte nicht geschrieben werden“ ab. Ihre Mengenermittlung ist in jedem Fall sicher: {{ui:Ermittlung speichern}}, {{ui:XLSX}} und {{ui:CSV}} brauchen keine Verbindung. Laden Sie den Tab nicht neu, bis Sie wieder online sind.
:::

:::online
Sie sind online. Bevor Sie zu einem Ortstermin oder auf einen Flug gehen, wählen Sie {{ui:Für Offline speichern}} und warten Sie auf {{ui:Offline bereit}}.
:::

## Tabellen

Die XLSX-Datei behält lebende Formeln, sodass ein Tabellenkalkulationsprogramm die Kalkulation beim Öffnen neu berechnet und sie korrekt hält, wenn Sie dort einen Satz oder Verschnitt ändern. Die Arbeitsmappe wurde in LibreOffice Calc geprüft, das jede Summe auf den gleichen Cent neu berechnete. Sie wurde in Excel noch nicht geöffnet.

Die CSV-Datei enthält reine Werte mit einer Byte-Order-Markierung, damit Tabellenkalkulationsprogramme Zeichen wie m² richtig lesen.

## Desktop und Cloud

:::desktop
Ab 0.5 ist die Desktop-App CadCraft Studio: TakeoffCraft und die anderen sieben Apps in einer Installation. Es gibt kein eigenes TakeoffCraft-Installationsprogramm.
:::

Cloud-Speicherung ist noch nicht verfügbar. Bewahren Sie Ihre `.takeoffcraft`-Dateien zusammen mit den PDFs des Auftrags auf und sichern Sie sie wie jede andere Datei. Siehe [Wo Ihre Dateien gespeichert werden](common:your-files).
