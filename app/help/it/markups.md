---
title: Annotazioni: note, nuvole ed evidenziazioni
summary: Segna domande e modifiche sulle tavole con note, nuvole di revisione ed evidenziazioni, tieni traccia di ciascuna come aperta, risposta o chiusa, e inviale nel PDF segnato.
keywords: annotazione, annotazioni, nota, commento, domanda, rfi, nuvola, nuvola di revisione, evidenziazione, stato, aperta, risposta, chiusa, revisione, elenco delle annotazioni
from: 8c49b9e3
---

Le annotazioni servono per ciò che si deve ricordare o chiedere durante il computo: "confermare il tipo di base", una nuvola di revisione attorno a un muro modificato, una nota evidenziata sulla pianta. Stanno sulla tavola con uno stato, sono elencate in un unico posto e vengono stampate nel PDF segnato. Non vengono **mai conteggiate**: nessuna quantità, nessun costo.

## Aggiungerne una

Aprire {{ui:Markup}} nella barra sopra la tavola e scegliere:

| Annotazione | Come |
|---|---|
| {{ui:Note}} | Fare clic dove deve andare, digitare la nota e scegliere {{ui:Add}}. Appare come un perno rotondo con la sua prima riga accanto. |
| {{ui:Cloud}} | Fare clic su un angolo, poi sull'angolo opposto, e digitare una nota (o lasciarla vuota). Una nuvola di revisione festonata circonda il riquadro. |
| {{ui:Highlight}} | Fare clic su due angoli: un riquadro giallo trasparente, con una nota se si desidera. |

{{key:Esc}} dopo il primo angolo annulla. Lo strumento resta attivo per la successiva; {{key:V}} torna a {{ui:Select}}.

## Stato e modifica

Fare clic su un'annotazione con {{ui:Select}} per selezionarla. Il pannello destro mostra **Annotazione**: il suo tipo e la sua tavola, il suo **Stato** — Aperta, Risposta o Chiusa — e il suo testo, che si può modificare. {{key:Delete}} (oppure {{ui:Delete}}) la rimuove; {{key:Mod+Z}} la riporta.

Il perno di una nota è arancione finché è aperta, blu una volta data risposta e grigio quando è chiusa; una nuvola chiusa diventa grigia.

## L'elenco

**Annotazioni** nel pannello destro elenca ogni annotazione del computo con il suo stato, e indica quante sono ancora aperte. Selezionare **Solo aperte** per vedere ciò che resta da risolvere. Fare clic su una riga per andare alla sua tavola e selezionarla.

## Condividerle

- {{ui:Marked PDF}} le disegna sulle pagine: evidenziazioni, nuvole e perni, ciascuno con un riquadro che indica il suo stato in maiuscolo (APERTA, RISPOSTA, CHIUSA) e il suo testo. Anche una pagina con annotazioni ma senza segni di computo viene inclusa.
- {{ui:XLSX}} aggiunge un foglio **Annotazioni**: tavola, tipo, stato e testo, una riga ciascuna.
- Vengono salvate nel file `.takeoffcraft` e in un [PDF con il computo incorporato](topic:save-and-reopen#keep-the-takeoff-inside-the-pdf).
