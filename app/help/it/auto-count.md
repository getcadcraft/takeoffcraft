---
title: Conteggio automatico di un simbolo
summary: Racchiudi un simbolo in un riquadro, lascia che TakeoffCraft trovi gli altri in questa tavola o in tutte le tavole aperte, verifica le corrispondenze con il cursore e aggiungile in un solo passaggio.
keywords: qualsiasi angolo, ruotato, girato, altra scala, scala diversa, conteggio automatico, conteggio automatico, ricerca di simboli, trova simboli, schema, modello, corrispondenza, rileva, strumento di conteggio
from: db838dbc
---

{{ui:Auto count}} trova ogni copia di un simbolo dopo che ne hai racchiuso uno in un riquadro. Poi si verificano le corrispondenze sulla tavola e si aggiungono come segni di conteggio quelle accettate. È un aiuto, non una garanzia: verificare sempre prima di aggiungere.

## Trovare i simboli

1. Creare o selezionare una voce di conteggio sotto {{ui:Items}}.
2. Aprire una tavola in cui compare il simbolo.
3. Scegliere {{ui:Auto count}} (scheda Computo, gruppo Misura; nel layout classico, la barra degli strumenti), oppure premere {{key:S}}.
   In cima alla tavola compare una barra: "Trascina un riquadro attorno a un simbolo su questa tavola."
4. Per cercare in tutte le tavole aperte, non solo in questa, selezionare {{ui:Search all open sheets}}.
5. Ingrandire in modo che il simbolo sia ben visibile, poi trascinare un riquadro aderente attorno a una sua copia. Includere l'intero simbolo; la carta vuota attorno viene eliminata.
   La barra mostra "Ricerca in corso…" con una barra di avanzamento e un pulsante {{ui:Cancel}}. La pagina resta reattiva: si può ingrandire, spostare e passare da una tavola all'altra. Scegliere un altro strumento oppure premere {{key:Esc}} annulla la ricerca.
6. Al termine, le corrispondenze compaiono sulla tavola come riquadri del colore della voce, e la barra mostra un riepilogo come "22 corrispondenze, 19 da aggiungere (3 già conteggiate). Fare clic su un riquadro per scartarlo o ripristinarlo."

In {{ui:Auto count}}, trascinando sulla tavola si disegna un riquadro invece di spostare la vista. Per spostarsi, tenere premuto {{key:Space}} e trascinare, oppure trascinare con il pulsante centrale.

## Verificare le corrispondenze

- **Fare clic su un riquadro** per scartarlo. Un riquadro scartato è tratteggiato e barrato. Fare di nuovo clic per ripristinarlo.
- **Spostare il cursore {{ui:Match}}** (dal 50% al 95%, inizialmente al 75%). Valori più alti mostrano solo le corrispondenze vicine; valori più bassi ne mostrano di più approssimative. Il cursore filtra soltanto ciò che è stato trovato; non esegue una nuova ricerca.
- **Già conteggiate**: le corrispondenze in un punto che ha già un segno di conteggio di questa voce partono scartate, così non si conta nulla due volte.
- **Altre tavole**: quando si cercano tutte le tavole aperte, passare da una tavola all'altra con l'elenco delle tavole oppure con {{key:PageDown}} e verificare ciascuna. Il riepilogo indica quante tavole hanno corrispondenze.

## Aggiungerle

Scegliere {{ui:Add}}. Il pulsante indica quante ne aggiungerà, per esempio "Aggiungi 19 segni".
I segni di conteggio vengono aggiunti al centro di ogni riquadro accettato: "Aggiunti 19 segni di conteggio a "Presa doppia". Ctrl+Z li rimuove tutti."

Tutto il gruppo è un solo passaggio di annullamento, quindi un solo {{key:Mod+Z}} lo rimuove.

Per abbandonare la verifica senza aggiungere nulla, scegliere {{ui:Discard}} oppure premere {{key:Esc}}. Anche scegliere un altro strumento la scarta.

## Che cosa trova e che cosa manca

TakeoffCraft confronta il disegno, come pixel, con il simbolo racchiuso.

- Trova il simbolo ruotato di 0°, 90°, 180° e 270°. Selezionare {{ui:Any angle (slower)}} nella barra del conteggio automatico prima di disegnare il riquadro, per trovarlo anche a qualsiasi angolo: prova ogni 15°, poi affina ogni risultato fino a un grado e mezzo. Richiede circa sei volte più tempo. Non trova un simbolo specchiato (a meno che il simbolo appaia uguale specchiato).
- Con {{ui:Search all open sheets}} selezionato, una tavola a un'altra scala viene cercata alla dimensione che il simbolo ha lì: un apparecchio disegnato in scala su una pianta 1/8" è la metà di quello su una pianta 1/4" e viene comunque trovato. Tale tavola viene cercata anche alla dimensione del riquadro stesso, per etichette e simboli stampati a una sola dimensione su tutte le tavole. Serve una scala su entrambe le tavole; una tavola senza scala viene cercata solo alla dimensione del riquadro.
- Simboli molto simili possono corrispondere tra loro: una presa doppia e una quadrupla, oppure due etichette di apparecchi che differiscono per una lettera. Alzare il cursore finché restano solo quelli giusti, e scartare gli altri a mano.
- Un simbolo attraversato da altre linee, tratteggi o testo ottiene un punteggio più basso e può richiedere un'impostazione del cursore più bassa.
- I riquadri molto piccoli vengono rifiutati: "Il riquadro è troppo piccolo. Disegnarlo attorno all'intero simbolo." Anche un riquadro vuoto viene rifiutato: "Il riquadro è quasi vuoto. Disegnarlo attorno a un simbolo."
- Una tavola che sarebbe molto grande alla dimensione necessaria per questo simbolo viene saltata, e il riepilogo dice "1 tavola era troppo grande per cercare questa dimensione del simbolo." Racchiudere un simbolo più grande, oppure contare quella tavola a mano.

Se non viene trovato nulla, la barra di stato dice "Nessuna corrispondenza. Abbassare il cursore Corrispondenza oppure racchiudere il simbolo più strettamente."

## Velocità e browser

La ricerca viene eseguita in un processo in background, quindi la pagina resta reattiva e si può annullare in qualsiasi momento. Ogni tavola viene prima disegnata alla dimensione di lavoro nella pagina stessa, il che può causare una breve pausa con una tavola molto grande. Funziona nelle versioni correnti di Chrome, Edge, Firefox e Safari. Cercare in molte tavole richiede più tempo; la barra di avanzamento si sposta tavola per tavola. Offline, il conteggio automatico funziona quando la barra dell'app mostra {{ui:Offline ready}}: anche {{ui:Save for offline}} mantiene il processo di lavoro. Vedi [Lavorare offline](common:offline).
