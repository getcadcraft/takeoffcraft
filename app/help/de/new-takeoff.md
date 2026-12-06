---
title: Neue Mengenermittlung starten
summary: Alles löschen und eine leere Mengenermittlung beginnen, ohne die Seite neu zu laden, und Ihre Arbeit vorher sichern.
keywords: neu, neue Mengenermittlung, löschen, zurücksetzen, von vorn beginnen, leer, PDFs schließen, nächster Auftrag
from: 67729201
---

{{ui:Neu}} schließt jedes PDF und beginnt eine leere Mengenermittlung auf derselben Seite.

1. Speichern Sie die aktuelle Mengenermittlung, wenn Sie sie behalten möchten: {{ui:Ermittlung speichern}} oder {{key:Mod+S}}.
2. Wählen Sie {{ui:Neu}} in der Gruppe {{ui:Datei}}.
3. Gibt es nicht gespeicherte Änderungen, fragt TakeoffCraft **Nicht gespeicherte Mengenermittlung**: Wählen Sie {{ui:Zuerst Ermittlung speichern}} (es lädt das Projekt herunter und leert dann), {{ui:Änderungen verwerfen}} oder {{ui:Abbrechen}}.
   Das Fenster kehrt in seinen leeren Zustand zurück: keine PDFs, keine Positionen, keine Markierungen, keine Maßstäbe. Die Statusleiste sagt „Neue Mengenermittlung. PDFs öffnen, um zu beginnen.“

Was gelöscht wird:

- jedes geöffnete PDF, seine Blätter und Vorschaubilder,
- Positionen, Kalkulationsbausteine, Markierungen und Maßstäbe,
- Zoom und Position jedes Blatts,
- der Rückgängig-Verlauf (den Schritt {{ui:Neu}} können Sie nicht rückgängig machen),
- der Bogenmodus sowie jede Auto-Zählung-Suche oder Prüfung.

Ihre Dateien auf der Festplatte werden nicht berührt. Um die alte Mengenermittlung wieder aufzunehmen, öffnen Sie ihre `.takeoffcraft`-Datei und ihre PDFs: siehe [Mengenermittlung speichern und erneut öffnen](topic:save-and-reopen).

:::note
Jede neue Mengenermittlung startet ohne Positionen. Um Positionen zu übernehmen, kopieren Sie sie zuerst: {{ui:Position kopieren}} unter {{ui:Positionen}} (oder Markierungen kopieren, die ihre Positionen mitbringen) und dann {{ui:Einfügen}} in der neuen Mengenermittlung. Siehe [Markierungen kopieren, einfügen und duplizieren](topic:copy-paste). Für Positionen, die Sie bei jedem Auftrag brauchen, bewahren Sie sie in Ihrer [Preisbibliothek](topic:price-library) auf und fügen Sie sie von dort hinzu, oder fügen Sie ein [Gewerkepaket](topic:trade-packs) hinzu.
:::
