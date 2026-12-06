---
title: Salvare e riaprire un computo
summary: Salva il computo come progetto .takeoffcraft, riaprilo con gli stessi PDF, e cosa succede quando un PDF manca o è cambiato.
keywords: computo dentro il pdf, incorpora, allegato, salva, apri, riapri, progetto, takeoffcraft, takeoff.json, riprendi, continua, pdf rivisto, pdf modificato, pdf mancante, backup, salvataggio automatico, recupera, arresto anomalo
from: d40b4e01
---

Un computo si salva come un piccolo file di progetto, `(name).takeoffcraft`. (Le versioni precedenti salvavano `(name).takeoff.json`; questi file si aprono allo stesso modo e contengono la stessa cosa.) Contiene le voci, le composizioni, le tariffe, la scala di ogni tavola e ogni segno. **Non** contiene i PDF; li ritrova tramite il loro contenuto.

## Salvare

1. Scegliere {{ui:Save takeoff}} nel gruppo {{ui:File}}, oppure premere {{key:Mod+S}}.
   Il browser scarica `(name).takeoffcraft`. La barra di stato dice "Salvato (name).takeoffcraft. Si riapre sopra gli stessi PDF (sono abbinati tramite il loro contenuto)."
2. Spostare il file accanto ai PDF del lavoro, così i due restano insieme.

Ogni salvataggio scarica un nuovo file. Il browser può chiamare il secondo `(name) (1).takeoffcraft`; conservare il più recente.

Il nome deriva dal primo PDF aperto in questo computo.

:::note
{{ui:Save takeoff}} resta l'unico modo per conservare un computo come file. Mentre si lavora, TakeoffCraft conserva anche una copia di ripristino in questo browser (vedi sotto), e il salvataggio su cloud non è ancora disponibile. Se si tenta di chiudere la scheda con modifiche non salvate, il browser chiede se uscire.
:::

## Conservare il computo dentro il PDF

{{ui:Export}} › {{ui:PDF with the takeoff inside}} scarica una copia di ogni PDF aperto, con un nome come `Plans (with takeoff).pdf`, che porta con sé l'intero computo come allegato: voci, segni, scale, aree di offerta, tutto ciò che contiene il file `.takeoffcraft`. Le sue pagine non cambiano, quindi appare e si stampa come l'originale, e gli altri lettori PDF elencano il computo tra i loro allegati.

Aprire quel PDF in TakeoffCraft (in qualunque modo si aprano i PDF) e chiede **Questo PDF contiene un computo**: scegliere {{ui:Open the takeoff}} per recuperarlo, oppure {{ui:Just the PDF}} per aprire solo il disegno. La copia rappresenta il PDF da cui è stata fatta, quindi un file `.takeoffcraft` salvato da uno dei due si apre su entrambi.

Con più PDF, ogni copia porta l'intero computo; aprirle insieme. Salvare di nuovo da una copia sostituisce il computo al suo interno, non ne aggiunge un secondo. Il file `.takeoffcraft` resta quello da conservare: è piccolo, ed è ciò che scrivono il salvataggio automatico e l'app desktop.

## Se la scheda o il browser si interrompono

Qualche secondo dopo ogni modifica, TakeoffCraft conserva una copia del computo nella memoria di questo browser, insieme ai suoi PDF quando non superano 64 MB. Nulla viene caricato. Quando si salva il computo, si avvia un nuovo computo o si apre un altro progetto, la copia viene eliminata.

Se la scheda si blocca, il browser o il computer si spegne, oppure si esce con modifiche non salvate, alla successiva apertura di TakeoffCraft chiede **Recuperare il lavoro?** e mostra il computo per nome. Scegliere **Recupera** per riaverlo: voci, segni e scale tornano, e i suoi PDF si riaprono se erano stati conservati. La barra di stato dice "Recuperato (name). Non è ancora salvato in un file: Salva computo lo conserva." Quando i PDF erano troppo grandi per essere conservati, aprirli di nuovo; i segni compaiono sulle loro tavole. Altro: [Recuperare il lavoro](common:recover).

## Riaprire

1. Aprire TakeoffCraft.
2. Rilasciare il file `.takeoffcraft` (o un più vecchio `.takeoff.json`) e i suoi PDF nella pagina, insieme. Oppure scegliere {{ui:Open plans}} per i PDF e {{ui:Open takeoff}} per il progetto, in un ordine qualsiasi.
   La barra di stato dice "Aperto (name): 12 voci, 340 segni." Ogni tavola ritrova la propria scala e i segni compaiono sulle tavole.

L'ordine dei PDF non conta, e nemmeno i loro nomi o le cartelle. TakeoffCraft riconosce ogni PDF tramite un'impronta del suo contenuto.

Se si apre un progetto mentre il computo attuale ha modifiche non salvate, TakeoffCraft chiede prima: **Annulla**, **Scarta le modifiche**, oppure **Salva prima il computo**. Aprire un progetto sostituisce le voci e i segni attuali; i PDF già aperti restano aperti.

## Quando manca un PDF

Se si apre il progetto senza tutti i suoi PDF, la barra di stato aggiunge "Aprire i suoi PDF per vedere i segni (elencati sotto Tavole)." Sotto l'elenco delle tavole, una nota dice:

"Questo computo copre anche PDF non aperti. Le loro quantità sono conteggiate; aprirli per vedere e modificare i loro segni:"

seguito dai nomi dei file e dalle dimensioni. I loro segni contano ancora in ogni totale ed esportazione, con le scale a cui sono stati misurati. Aprire quei PDF per vedere e modificare i segni.

## Quando un PDF è cambiato

Un PDF rivisto, oppure appena salvato di nuovo da un altro programma, ha un contenuto diverso, quindi per TakeoffCraft è un **file diverso**, anche con lo stesso nome. Nella nota sotto l'elenco delle tavole, un file del genere dice "un file con questo nome è aperto, ma il contenuto è diverso".

- I segni restano collegati alla vecchia versione. Continuano a contare, nelle loro vecchie posizioni e scale.
- Il PDF rivisto si apre come nuove tavole senza scala e senza segni.

Per spostare il computo sulla revisione, aprire entrambi i PDF e usare {{ui:Compare}} sulla nuova tavola: [Confrontare una tavola rivista e spostare il computo](topic:compare-revisions).

## Un file danneggiato o estraneo

TakeoffCraft controlla ogni file di progetto prima di usarlo. Messaggi che si possono vedere:

- "(file) non è un progetto di TakeoffCraft (non è JSON valido)."
- "Questo non è un file di progetto di TakeoffCraft."
- "Questo progetto è stato salvato da un TakeoffCraft più recente. Aprirlo lì."
- "3 segni erano danneggiati e sono stati esclusi." (il resto si apre)

## Cronologia di annullamento

La cronologia di annullamento ricomincia da zero quando si apre un progetto. Salvare non la cancella.
