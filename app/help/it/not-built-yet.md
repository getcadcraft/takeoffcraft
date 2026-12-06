---
title: Funzioni non ancora implementate
summary: Funzioni del computo che questa versione non ha, e che cosa fare oggi.
keywords: limiti, mancanti, non ancora, roadmap, pianificate, soluzione alternativa, per tratto, cloud, desktop
from: cf875805
---

TakeoffCraft è in sviluppo. Questo elenco riguarda ciò che la versione attuale non fa, e come portare comunque a termine il lavoro.

## Misurazione

| Non ancora implementato | Invece, oggi |
|---|---|
| Inserire un punto nel mezzo di un tratto o di un contorno | Eliminare il segno e ridisegnarlo. |
| Selezione a riquadro (finestra) | {{key:Shift}} + clic su ogni segno, oppure {{key:Mod+A}} per ogni segno della tavola. Vedi [Copiare, incollare e duplicare segni](topic:copy-paste). |
| Ruotare, specchiare o ridimensionare una copia incollata | Incollare su una tavola alla stessa scala e nello stesso orientamento; disegnare il resto a mano. |
| Leggere una scala da una tavola scansionata, o da una barra di scala grafica | Scegliere il predefinito, oppure calibrare sulla lunghezza della barra. |
| Più di una scala per tavola (dettagli, piante ingrandite) | Misurare la parte alla scala della tavola, e disegnare il dettaglio sulla sua tavola ingrandita, se il set la prevede. |

## Voci e prezzi

| Non ancora implementato | Invece, oggi |
|---|---|
| Formule di composizione che usano gli altri tipi di segni di una voce (le porte di una voce stanza nelle formule del suo pavimento) | Le formule usano i totali del tipo principale; prezzare gli altri tipi sulle loro righe. |
| Formule di composizione calcolate tratto per tratto | Le formule usano i totali della voce; usare `N` per gli extra per tratto. |
| Formule che usano le quantità di un'altra voce | Ripetere la misura in quella voce, oppure calcolarla nell'esportazione per foglio di calcolo. |
| Squadre sui componenti di composizione, oppure una giornata lavorativa diversa da 8 ore | Assegnare la squadra alla voce; per una giornata di lunghezza diversa leggere i giorni di squadra come ore di squadra ÷ la propria giornata. |
| Annotazioni diverse da note, nuvole ed evidenziazioni (frecce, quote, timbri), oppure risposte su una nota | Scriverlo nel testo della nota; cambiarne lo stato man mano che viene risolta. |
| Un listino prezzi condiviso da un gruppo di lavoro, oppure tenuto con il proprio account | Il listino è conservato in questo browser: esportarlo come CSV e importarlo sull'altro computer. |
| Pacchetti di categoria rivisti da stimatori professionisti | Ogni pacchetto è un punto di partenza: verificare le sue ipotesi rispetto al proprio lavoro e ai propri prodotti prima di prezzare. Vedi [Pacchetti di categoria](topic:trade-packs). |
| Prezzi nei pacchetti di categoria | I pacchetti portano solo composizioni: impostare le proprie tariffe, oppure importare il proprio elenco prezzi come CSV. |
| Rinominare il computo | Il nome deriva dal primo PDF; rinominare i file scaricati. |
| Dare nomi alle tavole a mano | Le tavole prendono il nome dalle etichette di pagina del PDF; cercare per nome del file e pagina. |

## Disegni (DWG e DXF)

| Non ancora implementato | Invece, oggi |
|---|---|
| Tabelle di stile di stampa, assegnazioni di penne e file CTB sulle tavole di un disegno | Un disegno è reso in nero, oppure nei suoi colori scuriti per la carta; gli spessori di linea derivano dal disegno. |
| Aprire un DXF binario, oppure un DWG anteriore ad AutoCAD 2000 | Salvarlo come DXF ASCII o come DWG più recente. |
| Trovare un disegno collegato (xref) dalla cartella in cui si trova | Aprire anche il file del disegno collegato, insieme all'ospite: viene trovato per nome tra i file aperti. |
| Misurare polilinee 3D, mesh, solidi e regioni | Contarli per layer e tipo, oppure misurare la vista in pianta con gli strumenti Lineare e Area. |
| Testo in un PDF segnato da un disegno in script diversi dal latino | I caratteri per cui Helvetica non ha un glifo vengono stampati come "?" nel PDF segnato; il disegno sullo schermo non cambia. |
| Consegnare un disegno a un'altra app dalla barra della tavola | Aprire lo stesso file in quell'app. |
| Un disegno che contiene il computo al suo interno, come fa {{ui:PDF with the takeoff inside}} per i PDF | {{ui:Save takeoff}}: il file `.takeoffcraft` si riapre sullo stesso disegno, ritrovato dal suo contenuto. |
| Disegnare o contare sottofondi PDF, immagini e oggetti OLE inseriti in un disegno | Le immagini appaiono solo come cornice. Aprire il PDF del sottofondo come tavola. |

## Conteggio automatico

| Non ancora implementato | Invece, oggi |
|---|---|
| Trovare simboli su una tavola senza scala disegnati a un'altra dimensione | Dare alla tavola la sua scala, oppure cercarla con un riquadro disegnato lì. |
| Trovare simboli specchiati | Contarli a mano, oppure cercare di nuovo con un riquadro attorno a uno specchiato. |

## File e condivisione

| Non ancora implementato | Invece, oggi |
|---|---|
| Un PDF che mostra sia i segni sia il computo | {{ui:Marked PDF}} per far vedere i segni; {{ui:PDF with the takeoff inside}} per riaprire in TakeoffCraft. |
| Un CSV delle quantità per tavola o dei segni | Usare {{ui:XLSX}}: i suoi fogli By sheet e Marks li contengono. |
| Salvataggio su cloud | Non ancora disponibile. Salvare i file di progetto sul computer e farne copie di backup. |
| Un'app desktop TakeoffCraft separata | Dalla 0.5 l'app desktop è CadCraft Studio, con tutte e otto le app in un'unica installazione. TakeoffCraft funziona anche nel browser. |

## Schermo e input

| Non ancora implementato | Invece, oggi |
|---|---|
| Un menu con clic destro (oppure pressione prolungata) | Usare la barra degli strumenti, i pannelli e i tasti. Una pressione prolungata termina un tratto o un contorno. |
| Ruotare la vista | Le pagine ruotate nel PDF appaiono già dritte. |

## Vista 3D

| Non ancora implementato | Invece, oggi |
|---|---|
| Disegnare o modificare segni in 3D | Tornare alla tavola ({{key:3}}) per disegnare; selezionare ed eliminare funzionano in 3D. |
| Allineare piani impilati tracciati in punti diversi delle loro pagine | Impilare i piani tracciati allo stesso modo; verificare gli altri una tavola alla volta. |
| Pali di conteggio dimensionati come l'oggetto contato | Ogni palo di una tavola ha la stessa dimensione; indica dove si trova un conteggio, non che cos'è. |

## Offerte

| Non ancora implementato | Invece, oggi |
|---|---|
| Addenda a un pacchetto già inviato, lettere di aggiudicazione, una scheda di ambito firmata da ciascun offerente | Inviare un nuovo pacchetto, e scrivere da sé l'aggiudicazione. [Inviare un pacchetto per le offerte](topic:bid-invitations) descrive ciò che è implementato. |
| Invio di inviti a offrire da qualsiasi account: mentre è in prova, la posta agli offerenti esterni è disattivata, tranne per gli account che il team di CadCraft ha abilitato | Scaricare lo {{ui:Scope CSV}}, inviarlo per e-mail da sé e digitare le offerte. |
| Invio di pacchetti di offerta da una finestra di Studio | Inviare da TakeoffCraft nel browser. |
| Riprezzare l'area di offerta di un'alternativa con un'offerta scelta | Alternative e subtotali delle aree di offerta usano i propri prezzi; regolare l'alternativa a mano. |
| Promemoria automatici prima che scada l'assicurazione o la licenza di un subappaltatore | La data viene segnalata nella pagina Subappaltatori quando è passata o entro 30 giorni; verificarla quando si invita. |

## Pannelli

| Non ancora implementato | Invece, oggi |
|---|---|
| Spostare la tabella {{ui:Quantities}} | Si muovono solo i pannelli {{ui:Sheets}} e {{ui:Items}}. Vedi [Disporre i pannelli](common:arrange-panels). |

## Fogli di calcolo

La cartella di lavoro XLSX è stata verificata in LibreOffice Calc, che ha ricalcolato ogni totale con lo stesso centesimo di TakeoffCraft. Non è ancora stata aperta in Excel. Se un programma di fogli di calcolo mostra qualcosa di inatteso, l'esportazione CSV contiene lo stesso preventivo come valori semplici.
