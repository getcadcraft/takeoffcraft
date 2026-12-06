---
title: File aperti e salvati da TakeoffCraft
summary: PDF in ingresso, file di progetto del computo, fogli di calcolo e PDF segnati in uscita: che cosa contiene ciascuno, dove va, e che cosa cambia online, offline e tra browser.
keywords: file, formati, pdf, takeoffcraft, takeoff.json, file di progetto, xlsx, csv, pdf segnato, scarica, salva, apri, offline
from: ba6be2e5
---

## Che cosa apre

| File | Come | Note |
|---|---|---|
| PDF (`.pdf`) | {{ui:Open plans}}, {{key:Mod+O}}, oppure rilasciarlo nella pagina | Più di uno alla volta. Ogni pagina diventa una tavola. |
| Progetto del computo (`.takeoffcraft`, oppure un più vecchio `.takeoff.json`) | {{ui:Open takeoff}}, oppure rilasciarlo nella pagina | Le voci, le scale e i segni. Si può rilasciare insieme ai suoi PDF. Entrambi i nomi contengono la stessa cosa; quello più vecchio si apre come sempre. |

Gli altri file rilasciati nella pagina vengono saltati, e la barra di stato ne indica i nomi.

- **I PDF protetti da password** non si aprono: "(nome) è protetto da password. Aprire una copia non protetta."
- **Lo stesso PDF due volte** viene aperto una sola volta: "(nome) è già aperto." TakeoffCraft riconosce i file dal contenuto, non dal nome.
- **I PDF scansionati** si aprono e si misurano come gli altri; TakeoffCraft non ha bisogno del testo del PDF.
- **Set di tavole grandi**: ogni PDF viene letto per intero quando si apre (per generarne l'impronta), quindi un file molto grande richiede un momento. Le miniature vengono disegnate una alla volta mentre si scorre.

## Che cosa salva

{{ui:Close}} nel gruppo {{ui:File}} chiude il computo aperto e i suoi piani e torna all'inizio, chiedendo prima quando ci sono modifiche non salvate.

Ogni salvataggio è un download. Nulla viene riscritto nei propri PDF.

| Si sceglie | Si ottiene | Che cosa contiene |
|---|---|---|
| {{ui:Save takeoff}} | `(name).takeoffcraft` | Voci, composizioni, tariffe, scale delle tavole e ogni segno, collegati a ciascun PDF tramite il suo contenuto. Nessuna pagina PDF. |
| {{ui:XLSX}} | `(name).xlsx` | Quattro fogli: Estimate (con formule attive), By sheet, Marks, Scales. |
| {{ui:CSV}} | `(name).csv` | Il preventivo come valori semplici, una riga per voce e componente. |
| {{ui:Marked PDF}} | `(PDF name) (takeoff).pdf` | Una copia di ogni PDF aperto che ha dei segni, con il computo disegnato sulle sue pagine e una legenda. Un file per PDF. |

Il nome deriva dal primo PDF aperto in questo computo. Non esiste ancora una casella per rinominare: rinominare il file scaricato se si vuole un altro nome.

Vedi [Esportare il preventivo e un PDF segnato](topic:export-estimate) e [Colonne di esportazione](topic:export-columns).

## Dove vanno i download

Il browser li salva dove salva ogni download, di solito nella cartella Download. Si trovano in {{pick:mac=Finder|windows=Esplora file|linux=il gestore di file}}. Se il browser è impostato per chiedere dove salvare ogni file, lo chiede.

:::chromium
{{ui:Marked PDF}} con più PDF segnati scarica più file insieme. Chrome ed Edge possono chiedere una volta se questo sito può scaricare più file. Scegliere Consenti.
:::

:::safari
Safari salva in Download, a meno che non sia stato cambiato il percorso di download in Impostazioni di Safari, sotto Generali.
:::

## Perché il file di progetto e i PDF sono separati

Il file `.takeoffcraft` contiene solo il computo. Ritrova i suoi PDF tramite il loro contenuto (un'impronta di ciascun file), quindi:

- Rinominare o spostare un PDF non ha importanza.
- Un PDF modificato o salvato di nuovo da un altro programma conta come un file diverso, anche con lo stesso nome.
- I segni sui PDF non aperti continuano a contare nei totali.

Vedi [Salvare e riaprire un computo](topic:save-and-reopen).

## Online e offline

I PDF e i computi non lasciano mai il computer, né online né offline. La connessione serve solo per caricare TakeoffCraft stesso.

Per lavorare senza connessione, salvare prima l'app, mentre si è online:

1. Scegliere {{ui:Save for offline}} nella barra dell'app in alto.
   Il pulsante conta, "Salvataggio 12 di 40", mentre salva.
2. Attendere {{ui:Offline ready}}.

Salvare TakeoffCraft conserva nel browser l'app, questa guida, il lettore PDF, lo scrittore PDF usato da {{ui:Marked PDF}} e il processo del conteggio automatico, circa 6 MB. Una volta che indica {{ui:Offline ready}}, tutto funziona offline: aprire PDF, misurare, {{ui:Auto count}}, {{ui:Save takeoff}}, {{ui:XLSX}}, {{ui:CSV}} e {{ui:Marked PDF}}.

| Il pulsante dice | Significato |
|---|---|
| {{ui:Save for offline}} | Non ancora salvato in questo browser. Sceglierlo per salvare. |
| Salvataggio (n) di (m) | Salvataggio in corso. |
| {{ui:Offline ready}} | Salvato. Sceglierlo per {{ui:Save again (get the newest version)}} oppure {{ui:Remove the offline copy}}. |
| {{ui:Could not save}} | Alcuni file non sono stati scaricati. Controllare la connessione e sceglierlo di nuovo. |
| {{ui:Offline not available}} | Questa finestra del browser non può conservare una copia offline (le finestre private e alcuni computer gestiti lo bloccano). |

Altre informazioni, inclusa la durata di una copia salvata in ciascun browser: [Lavorare offline](common:offline).

:::offline
Si è offline. Se la barra dell'app mostra {{ui:Offline ready}}, tutto funziona. Se no, le parti che TakeoffCraft non ha ancora caricato in questa scheda (lo scrittore PDF per {{ui:Marked PDF}}, il processo del conteggio automatico) non possono caricarsi ora, e {{ui:Marked PDF}} si interrompe con "Impossibile scrivere il PDF segnato". Il computo è comunque al sicuro: {{ui:Save takeoff}}, {{ui:XLSX}} e {{ui:CSV}} non richiedono connessione. Non ricaricare la scheda finché non si è di nuovo online.
:::

:::online
Si è online. Prima di una visita in cantiere o di un volo, scegliere {{ui:Save for offline}} e attendere {{ui:Offline ready}}.
:::

## Fogli di calcolo

L'XLSX mantiene formule attive, quindi un programma di fogli di calcolo ricalcola il preventivo quando apre il file, e lo tiene corretto quando si cambia lì una tariffa o lo sfrido. La cartella di lavoro è stata verificata in LibreOffice Calc, che ha ricalcolato ogni totale con lo stesso centesimo. Non è ancora stata aperta in Excel.

Il CSV contiene valori semplici con un byte order mark, così i programmi di fogli di calcolo leggono correttamente caratteri come m².

## Desktop e cloud

:::desktop
Dalla 0.5 l'app desktop è CadCraft Studio: TakeoffCraft e le altre sette app in un'unica installazione. Non esiste un programma di installazione separato per TakeoffCraft.
:::

Il salvataggio su cloud non è ancora disponibile. Conservare i file `.takeoffcraft` insieme ai PDF del lavoro, e farne copie di backup come per ogni altro file. Vedi [Dove finiscono i file](common:your-files).
