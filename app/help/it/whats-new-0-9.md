---
title: Novità della 0.9 (precedente)
summary: Leggere le lunghezze in metri, centimetri o millimetri, aree metriche in m2 con area del muro, predefiniti di scala 1:75 e 1:150, unità di peso e temperatura, Arco con dieci metodi, e cursori dal vivo, Segui e un elenco delle persone.
keywords: novità 0.9, versione precedente, novità, note di rilascio, registro modifiche, 0.9, mostra le lunghezze come, metri, centimetri, millimetri, metrico, segui globale, unità, unità di visualizzazione, m2, metri quadrati, area del muro, predefiniti di scala, 1:75, 1:150, peso, chilogrammi, kg, tonnellata, ton, lb, temperatura, celsius, fahrenheit, arco, metodi dell'arco, arco a 3 punti, raggio, dal vivo, cursori, segui, elenco delle persone, classe, descrizioni comandi, layout, 0.8, 0.8.1, versione, nuove funzioni, conta tutto, legenda, legenda dei simboli, intero set, memoria dei prezzi, lavori passati, ultimo lavoro, prezzo tipico, fornitore, scorta, tempo di consegna, arretrato, elenco d'ordine, carenza, pannello dei problemi, assistente, lingue, dispositivi di input, righe della barra degli strumenti, dwg
from: 861f74f4
---

Questo è ciò che è cambiato in TakeoffCraft 0.9, rispetto alla 0.8.1. È una versione piccola per quest'app: le lunghezze ora si possono leggere in metri, centimetri o millimetri, le aree e le scale seguono correttamente il lavoro metrico, e Arco ha dieci modi per disegnare. Anche le sessioni dal vivo mostrano chi si trova dove.

## Novità

### Leggere le lunghezze in metri, centimetri o millimetri

- **Mostra le lunghezze come.** {{ui:Settings}} › {{ui:TakeoffCraft}} ha {{ui:Show lengths as}} con {{ui:Follow Global}}, {{ui:Feet-inches}}, m, cm e mm. {{ui:Follow Global}} usa l'unità di lunghezza metrica contrassegnata in {{ui:Settings}} › {{ui:Global}} › {{ui:Units}}, e piedi-pollici quando nessuna è contrassegnata. Cambia come si leggono le lunghezze sulla tavola, nella barra di stato e nei pannelli, incluse altezze, profondità, spessore e livelli. Un numero semplice digitato in un campo altezza viene letto nell'unità mostrata.
- **Solo visualizzazione.** Quantità, costi ed esportazioni sono calcolati dalle lunghezze esatte. La scelta 1/16, 1/8 e 1/4 di pollice compare solo per piedi-pollici. Vedi [Mostrare le lunghezze in metri](topic:show-lengths-in-meters).
- **Unità di peso.** Una voce {{ui:Typed quantity (no drawing)}} ora può essere in lb, TON, kg o t, e prezzata per unità.
- **Temperatura.** Ogni voce ha un campo facoltativo {{ui:Temperature}} nell'editor della voce, digitato in gradi C o F. {{ui:Show temperatures as}} in {{ui:Settings}} › {{ui:TakeoffCraft}} offre {{ui:Follow Global}}, °C o °F.

### Aree e scale per il lavoro metrico

- **Aree in m2 sul disegno.** Un'area misurata con una voce metrica ora indica m2 sull'etichetta del disegno e nel pannello dei segni, oltre che nella tabella, invece di SF. La regola è m2 quando la voce è prezzata in metrico o le lunghezze sono mostrate in m, cm o mm, e SF altrimenti.
- **Area del muro.** Una voce lineare con altezza mostra anche la sua area del muro (lunghezza per altezza) nell'elenco Voci e come riga di nota sotto la tabella delle quantità per voce.
- **Predefiniti di scala 1:75 e 1:150.** Sono nell'elenco {{ui:Preset}} nel gruppo {{ui:Scale}}, che ora ha 32 scale. Vedi [Predefiniti di scala](topic:scale-presets).

### Arco con dieci metodi

- Mentre {{ui:Arc}} è attivo (pulsante della barra degli strumenti oppure {{key:R}}), nella barra della tavola compare una casella {{ui:Arc method}} con i metodi: 3 punti, Inizio, Centro, Fine, Inizio, Centro, Angolo, Inizio, Centro, Lunghezza, Inizio, Fine, Angolo, Inizio, Fine, Direzione, Inizio, Fine, Raggio, Centro, Inizio, Fine, Centro, Inizio, Angolo e Centro, Inizio, Lunghezza. Angolo, lunghezza, raggio e direzione si possono fare con clic o digitare. Funziona nei tratti lineari, nelle aree e nei vuoti. I file salvati prima della 0.9 si aprono allo stesso modo. Vedi [Disegnare archi con dieci metodi](topic:draw-arcs-ten-methods).

### Lavorare insieme

- **Vedere i cursori degli altri.** In una sessione dal vivo il puntatore di ciascuna persona compare sulla tavola con il suo nome e colore, con un riquadro tratteggiato attorno ai segni che ha selezionato. Le persone su un'altra tavola sono elencate con il nome di quella tavola. Vedi [Lavorare dal vivo con altri](topic:work-live).
- **Seguire una persona, e l'elenco delle persone.** Il pulsante {{ui:People}} in una sessione dal vivo elenca ciascuna persona con lo strumento che usa, la tavola su cui si trova e l'ultima modifica. {{ui:Follow}} sposta la propria vista con la sua, e l'host può usare {{ui:Ask everyone to follow me}}. Vedi [Seguire un collega in una sessione dal vivo](topic:follow-a-teammate).

## In ogni app

- **Descrizioni comandi e messaggio di avvio.** Il testo che compare al passaggio del mouse è una descrizione Bootstrap, e il messaggio di avvio può essere chiuso.
- **Barre delle schede scorrevoli.** La barra delle schede di un pannello che non ci sta scorre invece di essere tagliata.
- **Titoli delle schede.** La scheda del browser mostra `<documento> - TakeoffCraft | CadCraft`.
- **Layout.** L'elenco dei layout in {{ui:Settings}} è un menu a tendina che mostra il layout scelto.
- **Lingua.** La lingua scelta ora raggiunge le parole che la pagina stampa da sola, come Nuovo, Apri e Salva. Le lingue diverse dall'inglese sono bozze automatiche finché un madrelingua non le ha riviste.

## Limiti dichiarati

- La visualizzazione delle lunghezze, le unità di peso e temperatura e i nuovi predefiniti sono stati verificati con test e nella pagina. Non ogni pannello con ogni unità è stato verificato a mano.
- L'elenco delle persone non ha avuto una verifica manuale con una vera classe di insegnanti e studenti.
- Le lingue diverse dall'inglese sono bozze automatiche.
- I programmi di installazione per Windows non sono firmati digitalmente (Altre info, poi Esegui comunque). L'immagine disco per macOS non è notarizzata (clic destro, poi Apri).

## Precedente: 0.8 e 0.8.1

Questo è ciò che è cambiato in TakeoffCraft 0.8 (rilasciata il 2026-11-01) e 0.8.1 (2026-11-02), rispetto alla 0.7. Una legenda di simboli ora può essere contata su tutto il set in una sola volta, un nuovo computo può partire dai prezzi dei lavori passati, e il computo può essere verificato rispetto alla scorta di un fornitore. La 0.8.1 è una versione di correzione.

### Novità

**Conta tutto nel set**

- **Racchiudere la legenda una volta.** {{ui:Count everything}} nella barra degli strumenti legge una legenda di simboli: trascinare un riquadro attorno ai simboli e ai nomi stampati accanto ad essi. Ogni simbolo è elencato con la sua immagine e il suo nome, e il nome diventa il nome della voce. Deselezionare ciò che non si vuole, poi scegliere {{ui:Conta su N tavole}}. Una barra mostra la tavola in ricerca, {{ui:Cancel}} ferma l'esecuzione, e la pagina resta utilizzabile.
- **Ogni tavola in una sola esecuzione.** Ogni simbolo viene contato su ogni tavola aperta. Una tavola disegnata a un'altra scala viene cercata a quella scala, e i simboli vengono trovati ruotati di qualsiasi angolo retto. I simboli della legenda stessa non vengono contati sulla sua tavola.
- **Verifica prima di aggiungere.** Ogni totale ha un collegamento per tavola ("E-103: 4") che porta a quella tavola. Fare clic su un riquadro di un ritrovamento per escluderlo, e di nuovo per ripristinarlo. Il livello di corrispondenza (dal 50% al 100%) filtra solo ciò che è stato trovato; nulla viene cercato di nuovo.
- **Un solo passaggio di annullamento.** {{ui:Aggiungi N segni}} crea una voce di conteggio per simbolo con un segno su ogni ritrovamento. Un nome che è già una voce di conteggio propria viene riutilizzato. {{key:Ctrl+Z}} riprende tutte le voci e i segni. Ciò che si accetta alimenta anche {{ui:Learned}}.
- **Simboli a qualsiasi angolo.** Selezionare {{ui:Simboli a qualsiasi angolo}} prima di contare per trovare anche i simboli ruotati di un angolo che non è retto. La ricerca ruota allora ogni simbolo ogni 15 gradi, e un simbolo non rotondo può richiedere fino a sei volte più tempo.
- **Di che cosa si tratta.** Semplice corrispondenza di simboli sulle proprie tavole, senza modello addestrato, e nulla lascia il computer. Su un set immaginario di 200 tavole ha impiegato 9,4 secondi dall'inizio alla fine in Chrome su un desktop veloce; i set di piante reali saranno più lenti. Vedi [Conta tutto nel set](topic:count-everything).

**Memoria dei prezzi dai propri lavori**

- **TakeoffCraft ricorda le proprie tariffe.** Quando si salva un computo, ogni voce prezzata usata viene ricordata per nome e tipo: tariffa del materiale, tariffa della manodopera, sfrido e unità. Vengono conservati gli ultimi 12 lavori per ogni nome. È conservata su questo computer accanto alla Libreria dei prezzi, mai dentro un file di computo, e nulla viene inviato da nessuna parte.
- **Avviare un nuovo computo da essa.** {{ui:Prezzi}} nella barra degli strumenti mostra, per ogni voce, le tariffe dell'ultimo lavoro, quelle tipiche e l'intervallo. {{ui:Usa l'ultimo}} oppure {{ui:Usa il tipico}} prezza una voce, e {{ui:Prezza N voci senza prezzo dalla memoria}} riempie ogni voce che non ha ancora un prezzo. Ogni uso è un passaggio di annullamento.
- **Lavori precedenti.** {{ui:Impara da un computo passato…}} ricorda le voci prezzate di un computo salvato (.json).
- **Vederla, cambiarla, dimenticarla.** {{ui:Tutto ciò che è memorizzato}} elenca ogni nome; il pulsante cestino dimentica uno, e {{ui:Cancella tutti i prezzi}} dimentica tutto. Disattivare {{ui:Ricorda i prezzi quando salvo un computo}} per smettere. Un prezzo a pezzo non viene mai messo su una voce a piede. Vedi [Memoria dei prezzi dai lavori passati](topic:price-memory).

**Scorta del fornitore e tempi di consegna**

- **Verifica con un elenco del fornitore.** {{ui:Fornitura}} nella barra degli strumenti accetta l'elenco della scorta di un fornitore ({{ui:Aggiungi un file del fornitore…}}), un CSV o un foglio di calcolo, e verifica ciò che il computo richiede, con lo sfrido, rispetto ad esso. Si conservano fino a cinque file. Non viene inviato nulla e nulla chiede al fornitore: si porta il file.
- **Che cosa dice.** Le voci in carenza compaiono per prime: "Carenza di 120 EA", "Tempo di consegna 21 giorni", "In arretrato", "Unità diversa", "Nessun dato di scorta" oppure "Disponibile". {{ui:Attesa massima accettata (giorni)}} parte da 14.
- **Elenco d'ordine.** {{ui:Elenco d'ordine (CSV)}} scarica le voci in carenza con la quantità mancante, il fornitore e il tempo di consegna.
- **Prezzi nella Libreria.** Se il file ha dei prezzi, {{ui:Prezzi nella Libreria}} imposta il prezzo di materiale di ogni voce della Libreria con lo stesso nome e unità. Riprezzare dalla Libreria per portarli nel computo.
- **Nel pannello dei problemi.** Una carenza è un avviso e un'attesa lunga è una nota, sotto "Scorta del fornitore". Se ne può accettare una con un motivo, e il motivo viene salvato nel computo. Vedi [Verificare la scorta del fornitore e i tempi di consegna](topic:supplier-stock).

**Assistenti IA**

- **Strumenti per tutti e tre.** Con gli assistenti consentiti in {{ui:Settings}}, un assistente può leggere una legenda (`legend_open`), avviare il conteggio (`legend_count_start`, poi `legend_count_status` e `legend_count_result`) e aggiungerlo (`legend_count_add`, che può prima mostrare un'anteprima). Può leggere le tariffe ricordate (`prices_list`) e prezzare voci da esse (`prices_apply`, che può prima mostrare un'anteprima), e leggere la verifica del fornitore (`supply_check`). Aggiungere un file del fornitore resta compito proprio. Vedi [Usa TakeoffCraft con un assistente IA](topic:use-with-ai-assistants).

**In ogni app**

- **Lingue.** Cinquantaquattro lingue in tutto; dieci sono nuove (lituano, lettone, bosniaco, marathi, telugu, albanese, afrikaans, filippino, swahili e uzbeko). Le lingue diverse dall'inglese sono bozze automatiche finché un madrelingua non le ha riviste.
- **Dispositivi di input.** {{ui:Settings}} › {{ui:Global}} › {{ui:Input devices}} imposta ciò che fanno un trackpad, i pulsanti laterali di un mouse, una penna, un mouse 3D, un controller di gioco o un controller MIDI, per ogni app o per una sola. Vedi [Usare un trackpad, un mouse 3D o un controller](common:input-devices).
- **Righe della barra degli strumenti.** {{ui:Settings}} › {{ui:General}} › {{ui:Toolbar rows}} offre {{ui:A capo}} (l'inizio), {{ui:2 righe}} e {{ui:1 riga}}; i gruppi che non ci stanno scorrono di lato. Vedi [Disporre i pannelli](common:arrange-panels).
- **Pannello dei problemi.** Il pannello condiviso di avvisi e note ora contiene il controllo della scorta del fornitore descritto sopra, accanto agli altri controlli.
- **Componenti aggiuntivi.** I componenti aggiuntivi seguono l'elenco del proprio account. Vedi [Componenti aggiuntivi e l'elenco del proprio account](common:addons-basics).
- **Collegare la propria IA.** CadCraft Studio è il centro: collegare il proprio assistente una volta per tutte e otto le app. Studio non ha una IA propria.

### Corretto nella 0.8.1

- **Sezione delle classi DWG.** La sezione delle classi di un file DWG veniva letta come tipo sbagliato. È corretto in TakeoffCraft, e in altre quattro app.
- **Studio può cambiare lingua mentre è in esecuzione.** Prima, Studio e le sue edizioni confezionate erano solo in inglese. Non è stato verificato nella build desktop su ogni piattaforma; segnalare se la lingua non cambia.

### Non in questa versione ancora

- **Non firmato digitalmente.** Windows può avvisare, e su un Mac si fa clic destro e si sceglie {{ui:Aperta}} la prima volta. Le versioni per gli store (Microsoft Store, Google Play, App Store) sono in attesa, e la build per iPad e iPhone non è stata ricompilata per la 0.8.1.
- **Aggiornamenti di Studio.** Il programma di installazione per Windows e i pacchetti per Linux verificano una volta al giorno e chiedono prima. Lo zip portatile si limita a segnalarlo, e macOS e l'APK non si aggiornano da soli. Il .dmg per macOS della 0.8 segue la versione.
- **Collegare la propria IA.** Il collegamento con un clic dentro Studio, il connettore ospitato per l'IA nel browser, la propria chiave API dentro Studio e un pacchetto MCP pubblicato non sono promessi in questa versione.
- **Conta tutto.** Richiede simboli disegnati nello stesso modo della legenda, e un simbolo attraversato da un muro o da una linea lunga può essere perso. I simboli specchiati non vengono trovati, e una tavola senza scala disegnata a un'altra dimensione viene cercata alla dimensione della legenda. Verificare i ritrovamenti sulla prima tavola prima di fidarsi del resto.
- **Scorta del fornitore.** I dati di scorta sono aggiornati quanto il file che si aggiunge. La verifica non chiede mai al fornitore.
- **Lingue.** La barra dell'app in tamil trabocca.

Tutto il resto è in [Funzioni non ancora implementate](topic:not-built-yet). Per la versione precedente, vedi [Novità della 0.7](topic:whats-new-0-7).
