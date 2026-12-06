---
title: TakeoffCraft mit einem KI-Assistenten verwenden
summary: Lassen Sie Ihren eigenen KI-Assistenten oder ein Skript die Mengen und die Kalkulation lesen, Positionen und Markierungen hinzufügen, auf einer DWG oder DXF zählen und messen sowie exportieren: Berechtigungen, Verbindung über CadCraft Studio und das Aktivitätsprotokoll.
keywords: ki, assistent, agent, mcp, Model Context Protocol, Skript, Automatisierung, Mengen, Kalkulation, Berechtigungen, Verbindung trennen, Aktivität
from: 5f914d83
---

## Was Sie lernen

Wie Sie einen KI-Assistenten (oder ein Skript, das Sie geschrieben haben) mit TakeoffCraft arbeiten lassen und wie Sie entscheiden, was er anfassen darf.

TakeoffCraft hat **keine eigene KI** und sendet nichts irgendwohin. Sie bringen den Assistenten mit: jedes Programm, das das Model Context Protocol (MCP) spricht. TakeoffCraft gibt ihm nur Werkzeuge, und Sie wählen, welche.

## Einschalten

1. Öffnen Sie {{ui:Einstellungen}} (das Zahnrad in der App-Leiste oder {{key:Mod+,}}) und gehen Sie zur Registerkarte {{ui:TakeoffCraft}}.
2. Setzen Sie unter {{ui:Assistenten}} ein Häkchen bei **KI-Assistenten und Skripten die Nutzung von TakeoffCraft erlauben**. Es ist aus, bis Sie es tun.
3. Wählen Sie, was er darf: **Lesen** ist zu Beginn angekreuzt; setzen Sie ein Häkchen bei **Bearbeiten**, **Speichern** oder **Exportieren** nur, wenn Sie sie brauchen.

Werkzeuge außerhalb der Berechtigungen, die Sie angekreuzt haben, werden dem Assistenten nicht angeboten, und wenn er trotzdem danach fragt, lehnt TakeoffCraft ab und schreibt es ins Aktivitätsprotokoll. Den Schalter auszuschalten beendet alle Verbindungen sofort; {{ui:TakeoffCraft-Einstellungen zurücksetzen}} schaltet ihn ebenfalls aus.

## Ihren Assistenten verbinden

Assistenten verbinden sich über **CadCraft Studio** auf Ihrem Computer: Studio betreibt einen kleinen Server, den nur dieser Computer erreichen kann, geschützt durch einen Token, den es bei jedem Start erzeugt. Wählen Sie in Studio {{ui:Einen Assistenten verbinden}} und kopieren Sie die Adresse und den Token in Ihren Assistenten (Studio zeigt die genauen Einstellungen zum Einfügen). Teilen Sie den Token nie.

:::note
Ein Browser-Tab kann keine Verbindung für einen Assistenten öffnen: In den Browser-Apps hat der Schalter keine Wirkung, bis Sie CadCraft Studio auf Ihrem Computer verwenden.
:::

## Sie behalten die Kontrolle

- **Jede Änderung ist ein Rückgängig-Schritt**, mit dem Namen des Assistenten dafür bezeichnet (zum Beispiel „Assistent: …“). {{key:Mod+Z}} nimmt die letzte Änderung des Assistenten als Ganzes zurück.
- **Sie wissen, wann einer verbunden ist.** Eine Schaltfläche in der App-Leiste nennt den Assistenten, solange er verbunden ist; klicken Sie darauf, um zu sehen, was er darf, oder um ihn zu **trennen**.
- **Aktivität.** {{ui:Einstellungen}} › {{ui:TakeoffCraft}} › {{ui:Assistenten}} › {{ui:Aktivität}} listet jeden Aufruf: wann, welches Werkzeug, erledigt oder abgelehnt. {{ui:Protokoll speichern}} behält eine Kopie.

## Was ein Assistent anfordern kann

| Werkzeug | Berechtigung | Was es tut |
|---|---|---|
| `app_info`, `sheets_list` | Lesen | Die geöffnete Mengenermittlung, ihre PDFs und Blätter, der Maßstab jedes Blatts und seine Markierungen |
| `items_list` | Lesen | Die Positionen mit ihren Einheiten, Sätzen und Formeln der Kalkulationsbausteine |
| `takeoff_quantities` | Lesen | Mengen je Position oder je Blatt; Markierungen auf Blättern ohne Maßstab werden aufgelistet, nie als null gezählt |
| `takeoff_estimate` | Lesen | Die bepreiste Kalkulation, wie TakeoffCraft sie berechnet, mit ihren Summen |
| `takeoff_export` | Exportieren | Der eigene CSV- oder XLSX-Export von TakeoffCraft |
| `items_add` | Bearbeiten | Fügt Positionen mit ihren Einheiten, Sätzen und Verschnitt hinzu |
| `marks_add` | Bearbeiten | Misst Strecken, Flächen und Zählungen auf einem Blatt. Längen und Flächen nur auf einem Blatt mit Maßstab, nie auf einem ohne |
| `cad_sheets`, `cad_catalog`, `cad_count` | Lesen | Auf einer geöffneten DWG oder DXF: ihre Blätter und deren Maßstäbe, was gezählt werden kann (Blöcke, Layer und Typen, Texte) und exakte Zählungen, so wie {{ui:CAD-Zählung}} sie erstellt ([Aus einer Zeichnung zählen](topic:count-from-a-drawing)) |
| `cad_count_add` | Bearbeiten | Zählt in der Zeichnung und setzt eine Zählmarkierung auf jedes gefundene Objekt, in einem Schritt; erneutes Zählen fügt nur Neues hinzu |
| `cad_measure` | Bearbeiten | Misst eine lineare oder eine Flächenposition anhand der Linien, Bögen, Polylinien und Schraffuren der Zeichnung, so wie {{ui:Zeichnung messen}} es tut ([Aus einer Zeichnung messen](topic:measure-from-a-drawing)); nur auf einem Blatt mit Maßstab |
| `usd_export` | Exportieren | Die gemessenen Strecken, Flächen und Zählungen eines skalierten Blatts als 3D-Prüfmodell in USD (`.usdz`, `.usda` oder `.usdc`), so wie {{ui:USD-Paket (.usdz)}} in der 3D-Prüfansicht es schreibt ([Die 3D-Prüfansicht als USD exportieren](topic:usd)) |

Mit angekreuztem **Bearbeiten** fügt ein Assistent Positionen und Markierungen hinzu (jeder Aufruf ein Rückgängig-Schritt); er kann bereits vorhandene Markierungen nicht verschieben, ändern oder löschen.

Dieselben Mengen und die Kalkulation sind verfügbar, ohne TakeoffCraft zu öffnen: Der CadCraft-MCP-Server öffnet eine Datei `.takeoffcraft` (oder eine ältere `.takeoff.json`) in einem Ordner, den Sie nennen (`takeoff_open`, `takeoff_quantities`, `takeoff_estimate`, `takeoff_export`), und `cadcraft info Job.takeoff.json` gibt sie in der Befehlszeile aus. Er öffnet auch eine DWG oder DXF als neue Mengenermittlung auf ihren Blättern (skaliert aus der Zeichnung, wie TakeoffCraft sie skaliert), zählt und misst darauf mit denselben `cad_*`-Werkzeugen, fügt Positionen hinzu und speichert die Mengenermittlung (`takeoff_save`); `cadcraft count plan.dwg --block SHELF-18X48 --sheet K-101` zählt aus der Befehlszeile.

## Wenn etwas nicht funktioniert

- **Der Assistent sieht keine TakeoffCraft-Werkzeuge:** Prüfen Sie, ob der Schalter in diesem Fenster eingeschaltet ist und ob das Fenster in Studio geöffnet ist.
- **„braucht die Exportberechtigung“:** Setzen Sie unter {{ui:Assistenten}} ein Häkchen bei **Exportieren**, dann fragen Sie erneut.
- **Fehler „401“ oder „token“:** Der Token hat sich geändert (Studio wurde neu gestartet oder {{ui:Neuer Token}} gewählt). Kopieren Sie den neuen in die Einstellungen des Assistenten.

## Mit dem beginnen, was er kann, und lange Aufträge

Bevor er beginnt, kann ein über Studio verbundener Assistent eine Übersicht anfordern: welche Apps offen sind und Assistenten annehmen, was Sie in jeder erlaubt haben, was die Werkzeuge jeder App lesen, ändern, speichern oder exportieren können (eine Zeile zu jedem), welche nur prüfen, die Einheiten, mit denen die App arbeitet, die fertigen Abläufe dazu und welche Werkzeuge zusammengehören (zum Beispiel: eine Änderung zuerst als Vorschau testen, dann eine Prüfung ausführen). Sie wird aus dem erstellt, was die Apps und Ihre erlaubten Add-ons gerade anbieten, sodass sie nie veraltet.

Der Assistent erfährt auch, wenn sich diese Liste ändert. Wenn Sie eine App öffnen, Assistenten ein- oder ausschalten, ändern, was erlaubt ist, oder die Werkzeuge eines Add-ons erlauben oder entziehen, wird ein mit dem Verbindungsbefehl von Studio verbundener Assistent innerhalb weniger Sekunden benachrichtigt und fordert die neue Liste selbst an. Einer, der sich über Adresse und Token verbindet, sieht die Änderung beim nächsten Abfragen.

Lange Aufträge zeigen, wie weit sie sind, und können gestoppt werden. Wenn ein Assistent auf einen langen Aufruf nicht mehr wartet, hört auch Studio auf zu warten und sagt der App, sie soll aufhören. Eine Änderung, die gerade gemacht wird, wird fertiggestellt, nie halb hinterlassen, sodass sie weiterhin ein Schritt ist, den Sie rückgängig machen können. Die Fortschrittsnotizen erreichen Assistenten, die den Befehlszeilenserver betreiben; über Studio noch nicht.

## Siehe auch

- [Rezepte für KI-Assistenten](common:assistants-recipes): ausgearbeitete Beispiele, jeweils mit den Werkzeugen, die sie aufrufen.
