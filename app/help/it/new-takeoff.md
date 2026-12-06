---
title: Avvia un nuovo computo
summary: Cancella tutto e avvia un computo vuoto senza ricaricare la pagina, dopo aver messo al sicuro il lavoro.
keywords: nuovo, nuovo computo, cancella, reimposta, ricomincia, vuoto, chiudi PDF, lavoro successivo
from: 67729201
---

{{ui:New}} chiude ogni PDF e avvia un computo vuoto nella stessa pagina.

1. Salvare il computo attuale se si desidera conservarlo: {{ui:Save takeoff}} oppure {{key:Mod+S}}.
2. Scegliere {{ui:New}} nel gruppo {{ui:File}}.
3. Se ci sono modifiche non salvate, TakeoffCraft chiede **Computo non salvato**: scegliere {{ui:Save takeoff first}} (scarica il progetto, poi cancella), {{ui:Discard changes}}, oppure {{ui:Cancel}}.
   La finestra torna allo stato vuoto: nessun PDF, nessuna voce, nessun segno, nessuna scala. La barra di stato dice "Nuovo computo. Aprire i PDF per iniziare."

Cosa viene cancellato:

- ogni PDF aperto, le sue tavole e le miniature,
- voci, composizioni, segni e scale,
- lo zoom e la posizione di ogni tavola,
- la cronologia di annullamento (non si può annullare {{ui:New}}),
- il modo arco, e qualsiasi ricerca o verifica di conteggio automatico.

I file sul disco non vengono toccati. Per riprendere il vecchio computo, aprire il suo file `.takeoffcraft` e i PDF: vedi [Salvare e riaprire un computo](topic:save-and-reopen).

:::note
Ogni nuovo computo inizia senza voci. Per portarne alcune, copiarle prima: {{ui:Copy item}} sotto Voci (oppure copiare segni, che portano con sé le loro voci), poi {{ui:Paste}} nel nuovo computo. Vedi [Copiare, incollare e duplicare segni](topic:copy-paste). Per le voci che si usano in ogni lavoro, conservarle nel proprio [listino prezzi](topic:price-library) e aggiungerle da lì, oppure aggiungere un [pacchetto di categoria](topic:trade-packs).
:::
