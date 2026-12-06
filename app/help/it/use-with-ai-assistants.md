---
title: Usa TakeoffCraft con un assistente IA
summary: Lascia che un assistente IA o uno script legga le quantità e il preventivo, aggiunga voci e segni, conti e misuri su un DWG o DXF, ed esporti: permessi, collegamento tramite CadCraft Studio e registro delle attività.
keywords: ia, assistente, agente, mcp, model context protocol, script, automazione, quantità, preventivo, permessi, disconnetti, attività
from: 5f914d83
---

## Che cosa si impara

Come lasciare che un assistente IA (o uno script scritto da sé) lavori con TakeoffCraft, e come decidere che cosa gli è permesso toccare.

TakeoffCraft **non ha una IA propria** e non invia nulla da nessuna parte. Si porta l'assistente: qualsiasi programma che parla il Model Context Protocol (MCP). TakeoffCraft gli fornisce solo strumenti, e si scelgono quali.

## Attivarlo

1. Aprire {{ui:Settings}} (l'ingranaggio nella barra dell'app, oppure {{key:Mod+,}}) e andare alla scheda {{ui:TakeoffCraft}}.
2. Sotto {{ui:Assistants}}, selezionare **Consenti agli assistenti IA e agli script di usare TakeoffCraft**. È disattivato finché non lo si fa.
3. Scegliere che cosa può fare: **Leggi** è selezionato all'inizio; selezionare **Modifica**, **Salva** o **Esporta** solo quando servono.

Gli strumenti al di fuori dei permessi selezionati non vengono offerti all'assistente, e se ne chiede uno comunque, TakeoffCraft lo rifiuta e lo scrive nel registro delle attività. Disattivare l'interruttore chiude subito ogni collegamento; anche Ripristina le impostazioni di TakeoffCraft lo disattiva.

## Collegare l'assistente

Gli assistenti si collegano tramite **CadCraft Studio** sul computer: Studio avvia un piccolo server raggiungibile solo da questo computer, protetto da un token che genera ogni volta che si avvia. In Studio, scegliere {{ui:Collega un assistente}} e copiare l'indirizzo e il token nell'assistente (Studio mostra le impostazioni esatte da incollare). Non condividere mai il token.

:::note
Una scheda del browser non può aprire un collegamento per un assistente: nelle app del browser l'interruttore non ha effetto finché non si usa CadCraft Studio sul proprio computer.
:::

## Si resta al comando

- **Ogni modifica è un solo passaggio di annullamento**, etichettato con il nome dell'assistente (per esempio "Assistente: …"). {{key:Mod+Z}} annulla nel suo insieme l'ultima modifica dell'assistente.
- **Si sa quando ne è collegato uno.** Un pulsante nella barra dell'app ne indica il nome mentre è collegato; fare clic per vedere che cosa può fare, oppure per **Disconnetti**.
- **Attività.** {{ui:Settings}} › {{ui:TakeoffCraft}} › {{ui:Assistants}} › {{ui:Activity}} elenca ogni chiamata: quando, quale strumento, eseguita o rifiutata. {{ui:Save the log}} ne conserva una copia.

## Che cosa può chiedere un assistente

| Strumento | Permesso | Che cosa fa |
|---|---|---|
| `app_info`, `sheets_list` | Leggi | Il computo aperto, i suoi PDF e le tavole, la scala e i segni di ciascuna tavola |
| `items_list` | Leggi | Le voci con le loro unità, tariffe e formule di composizione |
| `takeoff_quantities` | Leggi | Quantità per voce o per tavola; i segni su tavole senza scala sono elencati, mai contati come zero |
| `takeoff_estimate` | Leggi | Il preventivo prezzato come lo calcola TakeoffCraft, con i suoi totali |
| `takeoff_export` | Esporta | L'esportazione CSV o XLSX propria di TakeoffCraft |
| `items_add` | Modifica | Aggiunge voci con le loro unità, tariffe e sfrido |
| `marks_add` | Modifica | Misura tratti, aree e conteggi su una tavola. Lunghezze e aree solo su una tavola con scala, mai su una senza |
| `cad_sheets`, `cad_catalog`, `cad_count` | Leggi | Su un DWG o DXF aperto: le sue tavole e le loro scale, che cosa si può contare (blocchi, layer e tipi, testi), e conteggi esatti, come li fa {{ui:CAD count}} ([Conteggiare da un disegno](topic:count-from-a-drawing)) |
| `cad_count_add` | Modifica | Conta nel disegno e mette un segno di conteggio su ogni oggetto trovato, in un solo passaggio; contare di nuovo aggiunge solo ciò che è nuovo |
| `cad_measure` | Modifica | Misura una voce lineare o di area dalle linee, archi, polilinee e tratteggi del disegno, come fa {{ui:Measure drawing}} ([Misurare da un disegno](topic:measure-from-a-drawing)); solo su una tavola con scala |
| `usd_export` | Esporta | I tratti, le aree e i conteggi misurati di una tavola scalata come modello di verifica 3D in USD (`.usdz`, `.usda` o `.usdc`), come lo scrive {{ui:USD package (.usdz)}} nella vista di verifica 3D ([Esportare la vista di verifica 3D come USD](topic:usd)) |

Con **Modifica** selezionato, un assistente aggiunge voci e segni (ogni chiamata è un passaggio di annullamento); non può spostare, cambiare o eliminare i segni già presenti.

Gli stessi dati di quantità e preventivo sono disponibili senza aprire TakeoffCraft: il server MCP di CadCraft apre un file `.takeoffcraft` (o un più vecchio `.takeoff.json`) in una cartella che si indica (`takeoff_open`, `takeoff_quantities`, `takeoff_estimate`, `takeoff_export`), e `cadcraft info Job.takeoff.json` li stampa nella riga di comando. Apre anche un DWG o DXF come nuovo computo sulle sue tavole (scalato dal disegno come lo scala TakeoffCraft), conta e misura con gli stessi strumenti `cad_*`, aggiunge voci e salva il computo (`takeoff_save`); `cadcraft count plan.dwg --block SHELF-18X48 --sheet K-101` conta dalla riga di comando.

## Se qualcosa non funziona

- **L'assistente non vede gli strumenti di TakeoffCraft:** controllare che l'interruttore sia attivo in questa finestra, e che la finestra sia aperta in Studio.
- **"needs the export permission":** selezionare **Esporta** sotto {{ui:Assistants}}, poi chiedere di nuovo. (Il messaggio: richiede il permesso di esportazione.)
- **Errori "401" o "token":** il token è cambiato (Studio è stato riavviato, oppure {{ui:Nuovo token}}). Copiare il nuovo nelle impostazioni dell'assistente.

## Iniziare con ciò che può fare, e i lavori lunghi

Prima di iniziare, un assistente collegato tramite Studio può chiedere una panoramica: quali app sono aperte e accettano assistenti, che cosa è consentito in ciascuna, che cosa possono leggere, modificare, salvare o esportare gli strumenti di ciascuna app (una riga per ciascuna), quali si limitano a verificare, le unità con cui lavora ciascuna app, i flussi di lavoro pronti che le accompagnano, e quali strumenti vanno insieme (per esempio: provare prima una modifica con un'anteprima, poi eseguire una verifica). Viene composta da ciò che le app e i componenti aggiuntivi consentiti offrono in quel momento, quindi non è mai obsoleta.

L'assistente sente anche quando questo elenco cambia. Quando si apre un'app, si attivano o disattivano assistenti, si cambia ciò che è consentito, oppure si consente o si revoca uno strumento di un componente aggiuntivo, un assistente collegato con il comando di connessione di Studio viene avvisato entro pochi secondi e chiede da solo il nuovo elenco. Uno che si collega con indirizzo e token lo vede alla successiva richiesta.

I lavori lunghi indicano a che punto sono e possono essere fermati. Quando un assistente rinuncia ad attendere una chiamata lunga, anche Studio smette di attendere e dice all'app di fermarsi. Una modifica già in corso viene completata, mai lasciata a metà, quindi resta un passaggio che si può annullare. Le note di avanzamento arrivano agli assistenti che usano il server a riga di comando; attraverso Studio non ancora.

## Vedi anche

- [Ricette per assistenti IA](common:assistants-recipes): esempi svolti, ciascuno con gli strumenti che chiama.
