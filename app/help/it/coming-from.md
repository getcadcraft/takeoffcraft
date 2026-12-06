---
title: Provenienza da altri software di computo
summary: Come le abitudini dei programmi di computo dedicati e degli strumenti di annotazione PDF corrispondono a TakeoffCraft, e le differenze che creano più confusione.
keywords: passaggio, migrazione, condizioni, parti, strumenti di misura, elenco delle annotazioni, collegamento alle quantità, abitudini di computo, differenze, confronta
from: 91c2a47a
---

Chi ha già fatto un computo con PlanSwift o con gli strumenti di misura di Bluebeam Revu troverà familiare gran parte di TakeoffCraft: un set di tavole, una scala per ogni tavola, gli elementi da misurare e un totale prezzato. Il modo in cui i pezzi si incastrano è diverso in alcuni punti, e quei punti sono descritti di seguito.

Chi conosce PlanSwift o On-Screen Takeoff può scegliere lo stile di menu {{ui:Takeoff desk}} in {{ui:Settings}} › {{ui:TakeoffCraft}} › {{ui:Menus, keys and mouse}}: una barra dei menu con {{ui:File}}, {{ui:Edit}}, {{ui:View}}, {{ui:Scale}}, {{ui:Takeoff}}, {{ui:Items}}, {{ui:Markup}} ed {{ui:Export}}, sopra una riga di strumenti di computo, con i predefiniti di scala nella barra della tavola. Vedi [Menu, tasti e mouse](topic:menus-keys-and-mouse).

## Abitudini a confronto

| Ci si è abituati a | In TakeoffCraft |
|---|---|
| Aprire un lavoro o un progetto che memorizza i piani (PlanSwift) | Aprire i PDF e il file di progetto `.takeoffcraft` affiancati. Il progetto memorizza solo il computo; i PDF restano file propri. |
| Un elenco di annotazioni con note, nuvole ed evidenziazioni (Bluebeam) | {{ui:Markup}} nella barra della tavola: note, nuvole ed evidenziazioni con uno stato (Aperta, Risposta, Chiusa), elencate sotto **Annotazioni** e disegnate nel PDF segnato. Vedi [Annotazioni: note, nuvole ed evidenziazioni](topic:markups). |
| Misure salvate come annotazioni dentro il PDF (Bluebeam) | Il computo vive nel file `.takeoffcraft`. {{ui:Marked PDF}} scrive una copia con il computo disegnato sopra, per condividerla; {{ui:PDF with the takeoff inside}} scrive una copia che porta con sé il computo, da riaprire in TakeoffCraft. |
| Voci di computo (PlanSwift), strumenti di misura personalizzati salvati nel Tool Chest (Bluebeam) | **Voci** sotto {{ui:Items}}: nome, tipo, colore, unità, altezza o profondità, sfrido, tariffe. |
| Parti e composizioni con formule (PlanSwift) | La {{ui:Assembly}} della voce: componenti con una formula che usa `L H A N P`. |
| Impostare la scala della pagina, oppure calibrarla (entrambi) | L'elenco {{ui:Preset}} oppure {{ui:Calibrate}} nel gruppo {{ui:Scale}}, per tavola. {{ui:Check}} misura una quota nota. |
| Applicare una scala a un intervallo di pagine | Non ancora: impostare ogni tavola. |
| Finestre con scale diverse su una stessa tavola (Bluebeam) | Non ancora: una scala per tavola. |
| Strumenti polilinea e area (Bluebeam), computo lineare e per area (PlanSwift) | {{ui:Linear}} ({{key:L}}) e {{ui:Area}} ({{key:A}}). |
| Tenere premuto Shift per le linee rette | {{key:Shift}} aggancia a passi di 45°: la stessa idea. |
| Aggancio alle linee del disegno | Attivo di default: estremi, punti medi, intersezioni e il punto più vicino su una linea, con {{key:F3}} per disattivarlo, come nei programmi CAD. |
| Strumento di conteggio (entrambi) | {{ui:Count}} ({{key:C}}). |
| Ricerca visiva di simboli (Bluebeam) | {{ui:Auto count}} ({{key:S}}): racchiudere un simbolo, verificare, aggiungere. |
| Vuoti o detrazioni nelle aree | {{ui:Cut-out}} ({{key:X}}) su un'area selezionata, e vuoti circolari. |
| Detrazioni sui tratti lineari | Disegnare il tratto dritto attraverso l'apertura e premere {{key:E}} ({{ui:Deduct}}) per l'apertura. Vedi [Misurare tratti lineari](topic:measure-linear). |
| Segmenti ad arco in una polilinea | {{ui:Arc}} ({{key:R}}): fare clic su un punto della curva, poi sul suo estremo. |
| L'elenco delle annotazioni con colonne di quantità (Bluebeam) | La tabella {{ui:Quantities}}, {{ui:By item}} oppure {{ui:By sheet}}. |
| Griglia di stima con prezzi (PlanSwift) | La stessa tabella: sfrido, materiale e manodopera per unità, totali estesi, {{ui:Job total}}. |
| Esportazione in Excel | {{ui:XLSX}} con formule attive, oppure {{ui:CSV}}. |
| Esc per interrompere uno strumento | {{key:Esc}} annulla e torna a {{ui:Select}}. |
| Clic destro per terminare | Il clic destro termina anche qui un tratto o chiude un'area. Non esiste un menu del clic destro. |

## Differenze che creano confusione

**Il computo non è dentro il PDF.** Nulla di ciò che si fa modifica i PDF. Salvare il file `.takeoffcraft` e conservarlo insieme ai disegni. Inviare a qualcuno il PDF segnato non gli invia un computo modificabile: inviare il file di progetto e i PDF originali, oppure un [PDF con il computo incorporato](topic:save-and-reopen#keep-the-takeoff-inside-the-pdf).

**I PDF si abbinano per contenuto, non per nome.** Una tavola rivista e salvata sopra il vecchio nome di file è, per TakeoffCraft, un file nuovo, senza scala e senza segni. I vecchi segni restano sulla versione precedente e continuano a contare. Vedi [Salvare e riaprire un computo](topic:save-and-reopen#when-a-pdf-has-changed).

**I segni senza scala sono esclusi, non contati come zero.** Se una tavola non ha scala, i suoi tratti e le sue aree non vengono conteggiati, e la tabella dice "Incompleto". In molti programmi si vedrebbe solo 0. Vedi [Imposta la scala](topic:set-the-scale#why-unscaled-sheets-are-not-counted-as-zero).

**Non c'è stima della dimensione della pagina.** I predefiniti presuppongono che il PDF sia stampato a dimensione reale. Un PDF a metà dimensione o "adatta alla pagina" richiede {{ui:Calibrate}}. Usare sempre {{ui:Check}}.

**Una voce, un tipo principale, più se lo si chiede.** Una voce è lineare, di area o di conteggio, e il suo tipo si blocca quando ha dei segni. Una condizione che dà sia un'area sia il suo perimetro è una voce di area: il suo perimetro è la variabile `P`. Un muro con lunghezza e area è una voce lineare con un'altezza. Per una voce a più condizioni, come una stanza con pavimento, zoccolo e porte, selezionare gli altri tipi sotto **Misura anche**: ciascuno viene prezzato su una propria riga. Vedi [Una voce, più tipi di segni](topic:create-items#one-item-several-kinds-of-marks).

**Le formule lavorano sui totali.** Le formule di composizione usano i totali della voce su tutte le tavole, non ogni tratto separatamente. `N` (il numero di tratti o aree) serve per gli extra per tratto, come un montante in più per ogni muro.

**Il perimetro include i vuoti.** Il `P` di un'area somma i bordi dei suoi fori. Vedi [Misurare aree con vuoti](topic:measure-areas#read-the-area).

**Trascinare sposta la vista.** Un trascinamento con il pulsante sinistro sulla tavola sposta la vista, in ogni strumento tranne {{ui:Auto count}}. Non serve mai passare a uno strumento di spostamento. La rotellina ingrandisce; non scorre.

**Una copia di ripristino, non un cloud.** TakeoffCraft conserva una copia del lavoro in questo browser e la propone di nuovo dopo un arresto anomalo ([Se la scheda o il browser si arrestano](topic:save-and-reopen#if-the-tab-or-the-browser-stops)), ma il computo va salvato: {{key:Mod+S}}. Il salvataggio su cloud non è ancora disponibile.

**Tutto è nel browser.** Non c'è nulla da installare, e i piani non vengono mai caricati. Per un'app desktop, TakeoffCraft è incluso in CadCraft Studio, insieme alle altre sette app.

## Non ancora disponibile

Le regioni di scala per tavola non sono ancora implementate. Vedi [Funzioni non ancora implementate](topic:not-built-yet) per l'elenco completo e per cosa fare nel frattempo.
