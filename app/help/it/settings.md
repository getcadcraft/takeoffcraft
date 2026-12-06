---
title: Impostazioni di TakeoffCraft
summary: Mostra i pollici fino a 1/16, 1/8 o 1/4, avvia le nuove voci con una percentuale di sfrido, scegli da dove parte il cursore del conteggio automatico, aggancia alle linee del disegno o a 45° senza tenere premuto Shift, imposta la larghezza di una porta chiusa dal riempimento locale, e scegli l'indicatore d'angolo della vista 3D.
keywords: impostazioni, preferenze, opzioni, precisione, frazioni, pollici, arrotondamento, sfrido, sfrido predefinito, conteggio automatico, soglia, corrispondenza, cursore, snap, 45, angolo, shift, cubo di vista, icona degli assi, indicatore d'angolo, 3d, cerca impostazioni, trova un'impostazione
from: 3d3bc4b2
---

Aprire {{ui:Settings}} con l'ingranaggio nella barra dell'app oppure con {{key:Mod+,}}. La prima scheda, {{ui:TakeoffCraft}}, contiene le impostazioni proprie di quest'app; {{ui:General}} contiene quelle che condividono tutte le app CadCraft (tema, pannelli, barra degli strumenti). Le impostazioni di TakeoffCraft esistono solo nell'app: si cambiano qui, e questo browser le ricorda. {{ui:Reset TakeoffCraft settings}} le riporta allo stato iniziale.

## Piedi e pollici

Mostrare le lunghezze all'**1/16"** più vicino (l'inizio), **1/8"** o **1/4"**. Questo cambia come si leggono le lunghezze sulla tavola, nei pannelli, nelle quantità e nella barra di stato.

Viene arrotondata solo la visualizzazione. Quantità, costi ed esportazioni sono calcolati dalle lunghezze esatte, e le esportazioni mostrano sempre 1/16".

## Sfrido iniziale

La percentuale di sfrido con cui parte ogni nuova voce: 0% (l'inizio), 2%, 3%, 5%, 7.5%, 10%, 15% o 20%. Si può ancora digitare un altro sfrido per ciascuna voce, nell'editor della voce o direttamente nella tabella delle quantità. Le voci già esistenti conservano il proprio sfrido.

## Conteggio automatico: da dove parte il cursore di corrispondenza

Dove si trova il cursore {{ui:Match}} quando una ricerca di [Conteggio automatico](topic:auto-count) termina, da 50% a 95%; 75% è l'inizio. Valori più bassi propongono più simili da scartare; più alti ne propongono meno. Il cursore si può ancora spostare durante ogni verifica.

## Aggancio alle linee del disegno

Attivo all'inizio. Mentre si misura o si calibra, un punto vicino a una linea del PDF salta al suo estremo, al suo punto medio, a un incrocio o al punto più vicino su di essa. {{key:F3}} e {{ui:Snap}} nella barra di stato lo attivano e disattivano. Altro: [Agganciare alle linee del disegno](topic:snap-to-the-drawing).

## Riempimento locale: quale apertura chiude

{{ui:Room fill closes openings up to}} imposta la larghezza di apertura o di varco di porta che lo strumento {{ui:Room}} considera chiuso: da 3'-0" a 8'-0", 4'-0" all'inizio. Troppo larga, una stanza può entrare in quella accanto; troppo stretta, una porta lascia la stanza aperta. Vedi [Riempire una stanza con un clic](topic:measure-areas#fill-a-room-with-one-click).

## Aggancio a 45° senza tenere premuto Shift

Disattivato all'inizio. Quando è attivo, tratti, contorni, vuoti e angoli trascinati vanno a 0°, 45°, 90° o 135° dall'ultimo punto senza tenere premuto {{key:Shift}}; tenere premuto {{key:Shift}} per fare clic a qualsiasi angolo. La barra di stato indica allora "Aggancia a 45°; Shift libera l'angolo". Il punto su cui si fa clic sulla curva di un arco e i cerchi non vengono mai agganciati; lo è l'estremo di un arco.

## Dimensione del segno di conteggio

Quanto sono grandi i punti di conteggio: {{ui:Extra small}}, {{ui:Small}}, {{ui:Medium}} (l'inizio: la dimensione che i punti hanno sempre avuto) oppure {{ui:Large}}. La dimensione resta costante sullo schermo a ogni zoom, e il PDF segnato disegna ogni punto con la stessa dimensione su carta, qualunque sia la dimensione della tavola, così il PDF al 100% appare come lo schermo. Altro: [Contare a mano](topic:count-by-hand#dot-size-on-screen-and-in-the-pdf).

## Indicatore d'angolo

Solo per la [vista di verifica 3D](topic:check-in-3d): {{ui:View cube}} (l'inizio: un cubo in alto a destra da cliccare, trascinare e ruotare), {{ui:Axis icon}} (un piccolo marcatore X, Y, Z in basso a destra) oppure {{ui:None}}. Cambia subito e viene conservato in questo browser. La tavola piana non ne mostra mai uno.

## Strumento percorso: il varco massimo da unire

{{ui:Path tool: largest gap to join}} indica quanto possono essere distanti due estremità di linea e contare ancora come un solo percorso, in punti PDF (da 0.05 a 60; 1.5 all'inizio). Le linee di un disegno spesso si fermano un soffio prima l'una dell'altra. Valori più grandi uniscono di più; valori più piccoli tengono le linee separate. {{key:[}} e {{key:]}} lo cambiano mentre si sceglie, e questo campo segue. Vedi [Scegliere le linee](topic:pick-the-lines).

## Cercare nelle impostazioni

Digitare nella casella **Cerca impostazioni** in cima a {{ui:Settings}} (oppure premere {{key:Ctrl+F}} mentre Impostazioni è aperta) per trovare un'impostazione senza sapere in quale scheda o sezione si trova. La ricerca guarda il nome dell'impostazione, il suo testo di aiuto e il nome della sezione in cui si trova, su entrambe le schede. Ogni parola digitata restringe l'elenco; una sezione il cui nome corrisponde mostra tutto ciò che contiene. Durante la ricerca, l'elenco delle sezioni lascia spazio e ogni risultato viene mostrato uno dopo l'altro, con le parti ripiegate che contengono un risultato aperte. Se nulla corrisponde, Impostazioni dice "Nessuna impostazione corrisponde". Premere {{key:Esc}} per svuotare la casella (premerlo di nuovo per chiudere Impostazioni), oppure scegliere una scheda per tornare alla vista normale.
