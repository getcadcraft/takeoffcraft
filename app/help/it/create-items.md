---
title: Crea voci di computo
summary: Crea voci lineari, di area e di conteggio, e imposta la loro unità, altezza o profondità, lo sfrido e le tariffe di materiale e manodopera.
keywords: squadra, tasso di produzione, dimensione della squadra, paga, ore, ore-uomo, ore di lavoro, giorni di squadra, ore di manodopera, voce, nuova voce, condizione, più condizioni, misura anche, più tipi, stanza, lineare, area, conteggio, unità, altezza, profondità, sfrido, materiale, manodopera, tariffa, colore, costo
from: db356b64
---

Una **voce** è una cosa che si misura e si prezza: un tipo di muro, una finitura di pavimento, un controsoffitto, una porta, un apparecchio di illuminazione. Ogni segno disegnato appartiene a una voce. Altri programmi le chiamano condizioni.

Ogni voce ha un tipo (e può accogliere anche altri tipi di segni, vedi [Una voce, più tipi di segni](topic:create-items#one-item-several-kinds-of-marks)):

| Tipo | Si disegna | Riporta | Unità |
|---|---|---|---|
| Lineare | Tratti di punti collegati | Lunghezza, numero di tratti e area del muro quando ha un'altezza | LF o m |
| Area | Contorni chiusi, con vuoti | Area, perimetro, numero di aree | SF, SY, SQ, ac, ha o m² |
| Conteggio | Un clic per ogni cosa | Quanti | EA |
| Quantità digitata | Nulla: si digita la quantità | La quantità digitata (o una importata da CivilCraft) | LS, EA, CY, m³, lb, TON, kg, t, LF, m, SF, SY, SQ, ac, ha o m² |

## Quantità digitate (senza disegno)

Alcune cose di un preventivo non vengono mai disegnate: mobilitazione, permessi, una contingenza, un subappalto a corpo, lo scavo e il riporto calcolati da CivilCraft. Crearle come **Quantità digitata**:

1. Scegliere {{ui:New item}}, digitare un nome, selezionare {{ui:Typed quantity (no drawing)}} e scegliere {{ui:Add}}.
2. Nell'editor della voce scegliere l'{{ui:Unit}} (LS per un importo a corpo) e digitare la {{ui:Quantity}}: `1`, `2.5` oppure `1,250`.
3. Impostare sfrido e tariffe come per ogni altra voce. Le formule di una composizione usano `Q`, la quantità, per esempio `ceil(Q / 12)` viaggi di camion.

Una quantità digitata non richiede segni e non rende mai incompleto il preventivo. Quando il computo ha aree di offerta, l'editor offre anche {{ui:Bid area}}: la quantità conta allora in quell'area, nelle sue alternative e nei suoi totali, come lo farebbe un segno lì. Le quantità importate da un'altra app indicano la loro provenienza; vedi [Movimenti di terra e quote puntuali](topic:earthwork#cut-and-fill-from-civilcraft).

## Creare una voce

1. Nel pannello {{ui:Items}} a destra, scegliere {{ui:New item}}.
2. Digitare un nome, per esempio `Interior wall type A` oppure `Carpet tile`.
3. Scegliere il tipo: {{ui:Linear (length)}}, {{ui:Area}} oppure {{ui:Count}}.
4. Scegliere {{ui:Add}} (oppure premere {{key:Enter}}).
   La voce compare nell'elenco con il proprio colore, diventa la voce con cui si disegna, e il suo editor si apre sotto l'elenco. La barra di stato indica quale strumento scegliere dopo.

Premere {{key:Esc}} nel modulo per chiuderlo senza aggiungere una voce.

:::tip
Se si sceglie prima uno strumento di misura, TakeoffCraft usa l'ultima voce del tipo giusto, oppure apre il modulo {{ui:New item}} con quel tipo già selezionato.
:::

## Scegliere la voce con cui si disegna

Fare clic su una voce nell'elenco. Diventa la voce a cui vanno i nuovi segni, e i suoi segni vengono evidenziati su ogni tavola mentre le altre si attenuano. Se la tavola aperta non ha segni di essa, TakeoffCraft passa a una tavola che ne ha. Fare di nuovo clic sulla voce per smettere l'evidenziazione; resta la voce con cui si disegna.

Fare clic su un segno con lo strumento {{ui:Select}} rende anche la sua voce quella corrente.

## Cambiare colore o nome di una voce nell'elenco

Questi due campi si possono cambiare senza aprire l'editor della voce:

- **Colore:** fare clic sul quadratino colorato all'inizio della riga della voce e scegliere un colore. I suoi segni cambiano colore su ogni tavola.
- **Nome:** fare doppio clic sulla voce, oppure selezionarla e premere {{key:F2}}. Digitare il nuovo nome e premere {{key:Enter}}. Premere {{key:Esc}} per mantenere il vecchio nome.

Ogni modifica è un passaggio che si può annullare. Le altre impostazioni, unità compresa, si trovano nell'editor della voce sotto l'elenco.

## Impostare la voce

L'editor della voce (**Voce: (nome)**) ha questi campi. Ciascuno viene salvato quando si esce dal campo o si preme {{key:Enter}}, e ogni modifica può essere annullata.

| Campo | Che cosa fa |
|---|---|
| {{ui:Name}} | Mostrato nell'elenco, nelle tabelle e nelle esportazioni. |
| {{ui:Type}} | Lineare, Area o Conteggio. Si blocca quando la voce ha dei segni ("Una voce con segni mantiene il suo tipo"). |
| {{ui:Color}} | Il colore dei suoi segni sullo schermo e nel PDF segnato. |
| {{ui:Unit}} | In quale unità viene riportata la quantità: LF o m per il lineare; SF, SY, SQ, ac, ha o m² per l'area; EA per il conteggio. |
| {{ui:Also measure}} | Gli altri tipi di segni che la voce accoglie, ciascuno con la propria unità. Vedi sotto. |
| {{ui:Height}} (lineare) | Un'altezza di muro. La voce riporta allora anche l'area del muro (lunghezza × altezza). I tratti provenienti da un modello BimCraft portano con sé porte e finestre: vengono sottratti una volta sola, e la voce indica l'area lorda, le aperture e il netto. Un computo da un progetto BimCraft che ha scelto un metodo di misura viene misurato anche qui con quel metodo (la nota ne indica il nome e la fonte, e precisa che non è verificato da un computista); il metodo non può essere cambiato in TakeoffCraft. I mattoni o blocchi e la malta da un tipo di muro arrivano come due componenti: le unità da ordinare e il volume di malta. |
| {{ui:Depth}} (area) | Una profondità o uno spessore, usato nelle formule di composizione (per esempio il volume di calcestruzzo). |
| {{ui:Waste %}} | Aggiunto alla quantità prima del prezzo: 10 significa quantità × 1.10. |
| {{ui:Material $/LF}} | Costo del materiale per unità. L'etichetta segue l'unità: $/SF, $/EA e così via. |
| {{ui:Labor $/LF}} | Costo della manodopera per unità. |
| {{ui:CSI number}} | Il suo numero CSI MasterFormat, come `09 21 16` (o solo la divisione, `09`). Il foglio By division della cartella di lavoro raggruppa i costi per esso. Le voci dei [pacchetti di categoria](topic:trade-packs) ne hanno già uno. |

Altezza e profondità accettano piedi e pollici (`9'-0"`, `8' 6"`) oppure piedi decimali (`9`) per le unità imperiali, e metri (`2.7`, `2700 mm`) per le unità metriche. Le tariffe accettano importi come `12.50` o `$1,250`, fino a quattro decimali. Vedi [Inserimento di lunghezze, tariffe e percentuali](topic:entry-formats).

Sotto i campi, **Misurato** mostra i totali che le formule della voce possono usare, con le loro lettere: Lunghezza (L), Tratti (N), Area del muro (A) per il lineare; Area (A), Perimetro (P), Aree (N) per l'area; Conteggio (N) per il conteggio.

## Una voce, più tipi di segni

Alcune cose si misurano in più modi: una stanza ha un pavimento (un'area), uno zoccolo lungo le pareti (una lunghezza) e porte (un conteggio). Invece di tre voci, ne si crea una:

1. Creare la voce con il suo tipo principale, come la voce di area `Room 101`.
2. Sotto {{ui:Also measure}} nel suo editor, selezionare {{ui:Linear}}, {{ui:Count}} oppure entrambi. Ciascuno riceve un'unità accanto.
3. Disegnare con qualsiasi strumento il cui tipo la voce accoglie: con `Room 101` corrente, {{ui:Area}} disegna il suo pavimento, {{ui:Linear}} il suo zoccolo e {{ui:Count}} le sue porte. TakeoffCraft non chiede un'altra voce.

L'elenco delle voci mostra ogni quantità (`50.00 SF + 2 EA`). Nella tabella delle quantità la riga della voce ha la sua quantità principale, e ogni altro tipo ha una propria riga sotto, come **Room 101 (count)**, con il suo sfrido e le sue tariffe di materiale e manodopera. Le esportazioni, la tabella per tavola e la legenda del PDF segnato le elencano allo stesso modo.

I campi del tipo principale restano propri di quel tipo: l'altezza o la profondità, l'inclinazione, i tagli in uscita e la forma 3D valgono solo per i suoi segni. Un tratto di base disegnato per una voce di area viene misurato semplicemente lungo la pianta, e appare piatto in 3D. Le formule di composizione usano i totali del tipo principale.

Un tipo può essere deselezionato solo mentre la voce non ha segni di quel tipo: eliminarli, oppure spostarli in un'altra voce sotto **Segno selezionato**, prima. I segni possono passare a qualsiasi voce che accoglie il loro tipo.

Più in basso c'è la {{ui:Assembly}}: componenti come montanti o tavole, ciascuno con la propria formula e le proprie tariffe. Vedi [Composizioni e formule](topic:assemblies).

In fondo: {{ui:Move up}} e {{ui:Move down}} cambiano la posizione della voce nell'elenco e nelle esportazioni, e {{ui:Delete item}} la rimuove con tutti i suoi segni (dopo conferma; si può annullare).

Le voci di area hanno anche **Inclinazione** (falde di tetto misurate sulla pendenza: [Tetti e pendenze](topic:roofs-and-slopes)) e **Sottrazione** (i loro segni vengono tolti dalle aree di altre voci: [Misurare aree](topic:measure-areas#back-outs-columns-shafts-and-openings-taken-out-of-several-items)). Le voci lineari hanno **Pendenza** (Piano, Rampante, Displuvio o compluvio) e, per rampanti e displuvi, **Inclinazione**.

## Tariffe nella tabella

Si possono anche digitare {{ui:Waste %}}, le tariffe di materiale e manodopera direttamente nella tabella {{ui:Quantities}} in basso ({{ui:By item}}). È la stessa impostazione dell'editor.

## Come funziona il prezzo

Per ogni voce e ogni componente di composizione:

1. **Con sfrido** = quantità × (1 + sfrido %).
2. **Materiale** = con sfrido × materiale per unità, arrotondato al centesimo.
3. **Manodopera** = con sfrido × manodopera per unità, arrotondato al centesimo.
4. **Totale** = materiale + manodopera.

{{ui:Job total}} somma ogni voce e ogni componente. Una voce può avere tariffe proprie e anche una composizione nello stesso tempo; vengono contate entrambe, quindi lasciare le tariffe della voce a 0 quando i componenti portano il costo.

## Manodopera per squadra

Invece di una tariffa di manodopera per unità, la manodopera di una voce può derivare da una squadra: quanto produce all'ora, quante persone sono, e quanto guadagna ciascuna. Sotto {{ui:Labor by crew}} nell'editor della voce, selezionare {{ui:Price labor from a crew}} e compilare:

| Campo | Esempio |
|---|---|
| {{ui:Production}} | `20` LF all'ora (nell'unità della voce) per l'intera squadra |
| {{ui:Crew size}} | `2` persone |
| {{ui:Wage $/hour each}} | `45` |

TakeoffCraft calcola, dalla quantità con sfrido:

- **ore di squadra** = quantità ÷ produzione (110 LF ÷ 20 = 5.5),
- **ore-uomo** = ore di squadra × dimensione della squadra (11),
- **giorni di squadra** = ore di squadra ÷ 8 (0.69),
- **manodopera** = ore-uomo × paga ($495.00).

L'editor mostra il risultato e la tariffa che ne deriva ($4.50/LF). La tariffa di manodopera della voce diventa poi di sola lettura, nell'editor e nella tabella. L'intestazione della tabella {{ui:Quantities}} aggiunge le ore-uomo e i giorni di squadra del lavoro. Le esportazioni indicano le ore di ciascuna squadra, e nella cartella di lavoro la cella della manodopera è una formula sulla squadra (`ROUND(F2/20*2*45,2)`). Deselezionare la casella per tornare a una tariffa per unità.

## Voci metriche

Scegliere m (lineare) o m² (area) come unità. Quantità, altezze e valori delle formule sono allora in metri. La scala della tavola può essere qualsiasi predefinito o calibrazione; unità e scale sono indipendenti.

## Avanti

- [Misurare tratti lineari](topic:measure-linear)
- [Misurare aree con vuoti](topic:measure-areas)
- [Contare a mano](topic:count-by-hand)
