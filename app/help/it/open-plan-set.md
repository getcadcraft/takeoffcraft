---
title: Avviare un computo e aprire un set di tavole
summary: Apri uno o più PDF come set di tavole, orientati tra le tavole e spostati tra di esse.
keywords: apri, set di tavole, più pdf, più file, tavole, disegni, etichette di pagina, elenco delle tavole, naviga, rilascia, passaggio, apri in un'altra app, annotazione
from: 96acce4e
---

Un set di tavole è spesso composto da più PDF: architettonico, strutturale, meccanico. TakeoffCraft li apre affiancati come un unico elenco di tavole, e un solo computo può coprirli tutti.

## Aprire i PDF

1. Scegliere {{ui:Open plans}} nel gruppo {{ui:File}}, oppure premere {{key:Mod+O}}. (Gli altri stili di menu la chiamano {{ui:Open PDFs…}}.)
2. Nella finestra di selezione dei file, selezionare ogni PDF del set. Tenere premuto {{pick:mac=Command|windows=Ctrl|linux=Ctrl}} per sceglierne più d'uno, oppure {{key:Shift}} per un intervallo.
3. Scegliere Apri.
   Mentre ciascun file viene letto compare il messaggio "Apertura di (nome)…". Poi ogni pagina appare sotto {{ui:Sheets}} e si apre la prima pagina del primo nuovo PDF.

Si possono anche trascinare i PDF da {{pick:mac=Finder|windows=Esplora file|linux=il gestore di file}} e rilasciarli in un punto qualsiasi di TakeoffCraft. Mentre si trascina compare una cornice "Rilasciare PDF, disegni DWG o DXF, oppure un progetto .takeoffcraft".

Per aggiungere altri PDF in seguito, ripetere la stessa operazione. I PDF già aperti vengono saltati.

La schermata iniziale elenca anche i PDF e i computi aperti di recente, nei browser che permettono a una pagina di riaprire un file (Chrome ed Edge). Fare clic su uno per aprirlo; il browser può chiedere prima l'autorizzazione. Vedi [I file](common:your-files).

:::note
Nulla viene caricato. Il browser legge i PDF sul computer, e scompaiono da TakeoffCraft quando si chiude la scheda o si sceglie {{ui:New}}.
:::

## Disegni accanto ai PDF

{{ui:Open plans}} accetta anche disegni DWG e DXF, da soli o insieme ai PDF: lo spazio modello e i layout di ciascun disegno diventano tavole nello stesso elenco. Vedi [Aprire un disegno DWG o DXF](topic:open-a-drawing), poi [Conteggiare da un disegno](topic:count-from-a-drawing).

## Un PDF consegnato da un'altra app

Un'altra app della gamma può consegnare il PDF che ha aperto: apre TakeoffCraft in una nuova scheda e il PDF si apre lì come se fosse stato rilasciato. La barra di stato dice "Aperto (nome), consegnato da (app). Il file originale non è stato modificato." Nulla viene caricato; il file passa per la memoria del browser e ne scompare una volta aperto.

Se la barra di stato dice che il PDF "non è arrivato", la scheda ha atteso troppo a lungo, oppure il PDF era già aperto in un'altra scheda: aprirlo con {{ui:Open plans}}.

Nell'altro senso, quando MarkupCraft è in funzione dove si lavora e può ricevere un file, la barra sotto la tavola ha un pulsante {{ui:MarkupCraft}}: apre il PDF della tavola sullo schermo in MarkupCraft, in una nuova scheda, per revisionarlo e annotarlo.

## Trovare una tavola

- Scorrere l'elenco {{ui:Sheets}} a sinistra e fare clic su una tavola.
- Digitare in **Cerca tavole** in cima all'elenco per filtrare per numero di tavola, nome del file o etichetta di pagina. Il conteggio accanto a {{ui:Sheets}} mostra "3 di 40" mentre un filtro è attivo.
- Premere {{key:PageDown}} per la tavola successiva e {{key:PageUp}} per la precedente. Seguono l'elenco così come è filtrato.

:::mac
Su una tastiera Mac senza i tasti Page Up e Page Down, premere fn con la freccia su o giù.
:::

## Come vengono denominate le tavole

- Una pagina a cui il PDF assegna un'etichetta, come `A-101`, prende il nome da quell'etichetta.
- Una pagina senza etichetta (o con un'etichetta che è solo il numero di pagina) si chiama "(nome del file), pagina (n)".
- Con più PDF aperti, le tavole etichettate riportano anche il nome del file: "A-101 — Architettonico".

I nomi delle tavole non si possono ancora digitare a mano.

## Guardarsi intorno a una tavola

- Ruotare la rotellina del mouse per fare zoom sul puntatore.
- Trascinare con il pulsante sinistro o centrale per il pan. Con {{ui:Auto count}}, oppure quando si inizia sull'angolo di un segno, tenere premuto {{key:Space}} mentre si trascina, oppure trascinare con il pulsante centrale.
- Premere {{key:F}} oppure scegliere {{ui:Fit page}} per vedere l'intera tavola; {{key:W}} oppure {{ui:Fit width}} ne adatta la larghezza.
- Premere {{key:Plus}} o {{key:=}} per ingrandire e {{key:Minus}} per rimpicciolire, attorno al centro della vista.

Ogni tavola ricorda il proprio zoom e la propria posizione finché resta aperta.

## Avanti

Prima di poter misurare una tavola, questa deve avere una scala: [Imposta la scala](topic:set-the-scale).
