---
title: Risoluzione dei problemi
summary: Sintomi, cause e rimedi per i messaggi e le sorprese che si possono incontrare in TakeoffCraft, citati come l'app li mostra.
keywords: problemi, errori, non funziona, correggi, aiuto, rifiutato, non misura, nessuna scala, segni mancanti, esportazione non riuscita, offline, touch
from: c769b545
---

TakeoffCraft spiega la maggior parte dei rifiuti nella barra di stato in fondo alla finestra. Cercare il messaggio qui sotto.

## Apertura dei file

| Messaggio o sintomo | Causa | Rimedio |
|---|---|---|
| Il lettore PDF non ha potuto caricarsi. Ricaricare la pagina per riprovare. | Il lettore PDF dell'app non si è caricato, di solito perché si è offline e l'app non è mai stata salvata per l'uso offline. | Riconnettersi e ricaricare. Poi scegliere {{ui:Save for offline}} e attendere {{ui:Offline ready}}; vedi [Lavorare offline](common:offline). |
| (name) è protetto da password. Aprire una copia non protetta. | Il PDF richiede una password per aprirsi. | Chiedere una copia non protetta, oppure rimuovere la password con un programma PDF di fiducia. |
| (name) non può essere letto come PDF (…) | Il file è danneggiato oppure non è davvero un PDF. | Scaricarlo di nuovo, oppure salvarlo di nuovo dal programma che lo ha creato. |
| (name) è già aperto. | Lo stesso PDF (stesso contenuto) è aperto. | Nulla da fare. |
| TakeoffCraft apre PDF, disegni e progetti .takeoffcraft (anche i vecchi progetti .json). Saltati: … | Sono stati rilasciati altri tipi di file. | Convertire prima i disegni in PDF. |
| Non succede nulla quando si rilasciano i file | I file sono stati rilasciati fuori dalla finestra del browser, oppure il browser ha aperto il PDF in una nuova scheda. | Rilasciare nella pagina di TakeoffCraft stessa; la cornice "Rilasciare PDF, disegni DWG o DXF, oppure un progetto .takeoffcraft" compare quando funzionerà. |
| Aprire un set grande richiede tempo | Ogni PDF viene letto per intero per generarne l'impronta. | Attendere che il messaggio "Apertura di (name)…" scompaia. Le miniature si completano scorrendo. |

## Misurazione

| Messaggio o sintomo | Causa | Rimedio |
|---|---|---|
| Aprire prima un PDF. | Nessuna tavola è aperta. | Aprire un PDF. |
| Questa tavola non ha ancora una scala, quindi non si può misurare. Scegliere prima una scala predefinita o calibrare (i conteggi funzionano anche senza). | Gli strumenti lineare, area, cerchio e vuoto richiedono una scala. | [Imposta la scala](topic:set-the-scale). |
| Creare prima una voce lineare (dargli un nome sotto Voci), poi fare clic sulla tavola. | Non c'è una voce di quel tipo. | Compilare il modulo {{ui:New item}} che si è aperto, e scegliere {{ui:Add}}. |
| Scegliere prima una voce da computare (pannello Voci). | La voce corrente è stata eliminata. | Fare clic su una voce sotto {{ui:Items}}. |
| Un tratto richiede almeno due punti. | Si è terminato dopo un solo clic. | Fare clic su almeno due punti. |
| Un'area richiede almeno tre punti. | Troppo pochi angoli. | Fare clic su almeno tre angoli. |
| Il contorno si interseca da solo, quindi la sua area sarebbe sbagliata. Disegnarlo di nuovo senza incrociarsi. | Una forma a otto. | Disegnarla come due aree, oppure percorrere il bordo in ordine. |
| Quei punti non racchiudono alcuna area. | Tutti i punti sono su una stessa linea. | Fare clic su angoli che racchiudano uno spazio. |
| Selezionare prima un segno d'area (strumento Seleziona), poi scegliere Vuoto e disegnare il foro al suo interno. | {{ui:Cut-out}} richiede un'area selezionata. | Premere {{key:V}}, fare clic sull'area, poi {{key:X}}. |
| Un vuoto deve stare interamente dentro l'area. | Il foro attraversa o esce dal contorno. | Disegnare il foro dentro l'area. |
| I vuoti non possono sovrapporsi tra loro. | Due fori si sovrappongono. | Disegnare un solo foro attorno a entrambi, oppure tenerli separati. |
| … Il punto è stato rimesso a posto. | Un angolo trascinato farebbe incrociare il contorno o spingerebbe un foro fuori. | Trascinare in un punto che mantenga la forma valida. |
| Fare clic su un punto del bordo del cerchio, lontano dal suo centro. | Il secondo clic era troppo vicino al centro. | Fare clic più lontano. |
| I clic spostano la tavola invece di aggiungere punti | Il puntatore si è spostato di più di qualche pixel mentre il pulsante era premuto; conta come trascinamento. | Fare clic senza muoversi, specialmente sul trackpad. |
| Shift non aggancia | Si sta posizionando un punto su un arco, oppure si sta disegnando un cerchio. | L'aggancio a 45° vale solo per i segmenti rettilinei. |
| I punti saltano su una linea vicina | L'aggancio alle linee del disegno è attivo. | Ingrandire per fare clic tra le linee, oppure premere {{key:F3}} per disattivare Snap. |
| Non appare nessun marcatore di aggancio | Snap è disattivato, la tavola è una scansione, oppure lo strumento non aggancia (Conteggio, Conteggio automatico, incolla). | Premere {{key:F3}}; su una scansione non ci sono linee a cui agganciare. |
| La lunghezza è sbagliata | La scala è sbagliata (spesso un PDF ridimensionato con un predefinito). | Usare {{ui:Check}} su una quota nota, poi {{ui:Calibrate}}. |

## Scala

| Messaggio o sintomo | Causa | Rimedio |
|---|---|---|
| Scegliere due punti più distanti. | I punti di calibrazione sono quasi sovrapposti. | Calibrare su una quota più lunga. |
| Un messaggio nella finestra di calibrazione, come "Quella distanza non può essere letta" | La distanza è in una forma che TakeoffCraft non riesce a leggere. | Vedi [Inserimento di lunghezze, tariffe e percentuali](topic:entry-formats). |
| Questa tavola non ha ancora una scala, quindi non c'è nulla da verificare. Calibrarla, oppure scegliere un predefinito. | {{ui:Check}} su una tavola senza scala. | Impostare prima una scala. |
| L'elenco {{ui:Preset}} è grigio | Nessuna tavola è aperta. | Aprire un PDF. |

## Quantità e formule

| Messaggio o sintomo | Causa | Rimedio |
|---|---|---|
| Incompleto: … (non nei totali) | Un errore di formula, oppure segni su tavole senza scala. | Vedi [Leggere le quantità e il preventivo](topic:read-quantities#the-incomplete-warning). |
| +(n) senza scala accanto a una voce | Alcuni dei suoi segni sono su tavole senza scala. | Dare a quelle tavole una scala. |
| Errore di formula: … | La formula non può essere calcolata. | Vedi [Linguaggio delle formule](topic:formulas#errors). |
| Questa voce ha dei segni, quindi il suo tipo non può cambiare. | Il tipo si blocca quando ci sono segni. | Creare una nuova voce dell'altro tipo e ridisegnare i segni con essa. |
| Una voce richiede un nome. | Il campo del nome è stato svuotato. | Digitare un nome. |
| Digitare un importo come 12.50. / Digitare una percentuale come 10 oppure 7.5. | Una tariffa o uno sfrido non può essere letto. | Vedi [Inserimento di lunghezze, tariffe e percentuali](topic:entry-formats). |
| Un totale sembra raddoppiato | La voce ha tariffe proprie e componenti che portano lo stesso costo. | Impostare le tariffe proprie della voce a 0 quando i componenti portano il costo. |
| I segni di questa voce sono su PDF non aperti. | Si è fatto clic su una voce i cui segni sono tutti su PDF non aperti. | Aprire quei PDF; i loro nomi sono elencati sotto {{ui:Sheets}}. |

## Conteggio automatico

| Messaggio o sintomo | Causa | Rimedio |
|---|---|---|
| Il riquadro è troppo piccolo. Disegnarlo attorno all'intero simbolo. | Il riquadro è minuscolo. | Ingrandire e racchiudere l'intero simbolo. |
| Il riquadro è quasi vuoto. Disegnarlo attorno a un simbolo. | Il riquadro contiene solo carta. | Racchiudere il simbolo stesso. |
| Nessuna corrispondenza. Abbassare il cursore Corrispondenza, oppure racchiudere il simbolo più strettamente. | Nulla ha ottenuto un punteggio abbastanza alto. | Racchiudere il simbolo in modo più stretto, oppure abbassare il cursore {{ui:Match}}. |
| Troppe corrispondenze, comprese quelle di simboli sbagliati | Simboli simili ottengono un punteggio vicino a quello reale. | Alzare il cursore {{ui:Match}} e fare clic sui riquadri sbagliati per scartarli. |
| Corrispondenze mancanti su altre tavole | Quelle tavole disegnano il simbolo a un'altra dimensione, o a un angolo che non è un passo di 90°. | Cercare su quelle tavole con un riquadro disegnato lì, oppure contare a mano. |
| (n) tavole erano troppo grandi per cercare a questa dimensione del simbolo. | La tavola sarebbe troppo grande alla dimensione di lavoro. | Racchiudere un simbolo più grande, oppure contare quella tavola a mano. |
| La ricerca non è riuscita: … | La ricerca in background si è fermata. | Riprovare; ricaricare la pagina se si ripete (salvare prima). Offline, funziona solo quando la barra dell'app mostra {{ui:Offline ready}}. |
| Il trascinamento disegna un riquadro invece di spostare la vista | È così che funziona {{ui:Auto count}}. | Tenere premuto {{key:Space}} e trascinare, oppure trascinare con il pulsante centrale. |

## Salvataggio ed esportazione

| Messaggio o sintomo | Causa | Rimedio |
|---|---|---|
| Nulla da esportare: creare prima una voce e misurarla. | Non ci sono voci. | Creare prima una voce. |
| Nessun segno sui PDF aperti. | {{ui:Marked PDF}} non ha nulla da disegnare sui PDF aperti. | Aprire i PDF che hanno segni. |
| Questo PDF è protetto da password o cifrato, quindi non si può scrivere una copia segnata. … | Il PDF è cifrato. | Esportare {{ui:XLSX}} invece, oppure usare una copia non cifrata del PDF (che allora richiede un computo proprio, perché è un file diverso). |
| Impossibile scrivere il PDF segnato: … | Spesso: offline, e l'app non è stata salvata per l'uso offline, quindi manca lo scrittore PDF. | Tornare online e scegliere di nuovo {{ui:Marked PDF}}. Per evitarlo, scegliere {{ui:Save for offline}} e attendere {{ui:Offline ready}}. |
| Scaricato un solo PDF segnato | Il browser ha bloccato più download contemporaneamente. | Consentire più download per questo sito, ed esportare di nuovo. |
| (file) non è un progetto di TakeoffCraft (non è JSON valido). / Questo non è un file di progetto di TakeoffCraft. | File sbagliato, oppure danneggiato. | Scegliere il file `.takeoffcraft` (o un più vecchio `.takeoff.json`). |
| Questo progetto è stato salvato da un TakeoffCraft più recente. Aprirlo lì. | Il file proviene da una build più recente. | Aprirlo nella build più recente. |
| (n) segni erano danneggiati e sono stati esclusi. | Parte del file è stata danneggiata o modificata a mano. | Il resto si è aperto. Ridisegnare i segni mancanti, oppure aprire una copia più vecchia. |
| Segni mancanti dopo la riapertura | I PDF non sono aperti, oppure uno è cambiato. | Vedi [Salvare e riaprire un computo](topic:save-and-reopen#when-a-pdf-has-changed). |
| Il browser chiede "Lasciare il sito?" | Ci sono modifiche non salvate. | Restare, e salvare con {{key:Mod+S}}. |

## Tasti e mouse

| Sintomo | Causa | Rimedio |
|---|---|---|
| I tasti delle lettere non fanno nulla | Il cursore è in un campo (ricerca, editor della voce, tabella). | Fare clic sulla tavola, oppure premere {{key:Tab}} per uscire dal campo. |
| La rotellina fa zoom invece di scorrere | La rotellina fa sempre zoom sulla tavola. | Trascinare per spostare la vista. |
| Tutta la pagina è diventata più grande o più piccola | Zoom del browser ({{key:Mod+Plus}} oppure {{key:Mod+Minus}}). | Premere {{key:Mod+0}}. Ingrandire la tavola con la rotellina oppure con {{key:Plus}} e {{key:Minus}} semplici. |
| Un segno è scomparso quando si è premuto Backspace | Backspace elimina il segno selezionato quando non si sta disegnando. | {{key:Mod+Z}} lo riporta. |
| Il clic destro non termina su un Mac | Il clic con Control arriva come clic normale. | Usare un clic a due dita con il clic secondario attivo, oppure premere {{key:Enter}}. |

## Schermi touch

Su uno schermo touch:

- **Il tocco** posa un punto (oppure seleziona un segno con {{ui:Select}}). Un dito che trascina sposta la vista.
- **Due dita** fanno pizzico per lo zoom attorno al punto tra di esse, e fanno pan quando si muovono insieme. Appoggiare un secondo dito annulla ciò che il primo ha iniziato, quindi un pizzico non lascia mai un punto.
- **Terminare** un tratto o un contorno con una **pressione prolungata** (il clic destro), un **doppio tocco**, oppure {{ui:Finish}} nella barra in fondo alla tavola. La stessa barra ha {{ui:Back}} (riprende l'ultimo punto) e {{ui:Cancel}}. Le aree si chiudono anche toccando il primo punto.
- Le dita hanno bersagli più grandi: i punti si agganciano, si chiudono e si scelgono da più lontano, e le maniglie degli angoli sono più grandi.

Digitare le lunghezze richiede una tastiera; la tastiera a schermo funziona quando la casella {{ui:Type}} è attiva.

Su un tablet, una tastiera e un mouse o un trackpad rendono il computo molto più semplice.

## Lavorare offline

| Pulsante o sintomo | Causa | Rimedio |
|---|---|---|
| {{ui:Could not save}} | Alcuni file dell'app non sono stati scaricati durante il salvataggio per l'uso offline. | Controllare la connessione e scegliere di nuovo il pulsante. |
| {{ui:Offline not available}} | Le finestre private e alcuni computer gestiti bloccano le copie offline. | Usare una finestra normale, oppure un altro browser. |
| Il "Salvataggio…" non parte mai | Si è offline; il salvataggio richiede una connessione. | Salvare online. |
| L'app è vecchia dopo un aggiornamento | La copia offline è di un giorno precedente. | Online, scegliere {{ui:Offline ready}}, poi {{ui:Save again (get the newest version)}}. |
| Si vuole recuperare lo spazio | La copia offline occupa circa 6 MB. | Scegliere {{ui:Offline ready}}, poi {{ui:Remove the offline copy}}. |

Vedi [Lavorare offline](common:offline).

## Ancora bloccati

Ricaricare la pagina se l'app smette di rispondere. Il computo va perso al ricaricamento se non è stato salvato, quindi salvare prima con {{key:Mod+S}} se possibile. Per domande sul browser vedi [Browser e computer](common:browsers).
