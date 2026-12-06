---
title: La schermata di TakeoffCraft
summary: Un giro della finestra per nome visibile sullo schermo: la barra degli strumenti, l'elenco delle tavole, la tavola, il pannello Voci, la tabella delle Quantità e la barra di stato.
keywords: schermata, layout, barra multifunzione, browser di progetto, casella degli strumenti, riquadro informazioni, barra degli strumenti, pannelli, elenco delle tavole, pannello voci, quantità, barra di stato, giro, interfaccia
from: 27a9c34d
---

TakeoffCraft riempie la finestra del browser sotto la barra dell'app di CadCraft. Dall'alto in basso e da sinistra a destra:

| Parte | Dove | A che cosa serve |
|---|---|---|
| Barra dell'app | In cima | Il nome dell'app, la versione, {{ui:About TakeoffCraft}}, {{ui:Help}} ({{key:F1}}), {{ui:Save for offline}}, {{ui:Settings}} ({{key:Mod+,}}), il pulsante {{ui:Full screen}} e l'interruttore del tema {{ui:Paper}} / {{ui:Model}}. |
| Barra degli strumenti | Sotto la barra dell'app | Ogni comando, per gruppi: {{ui:File}}, {{ui:Edit}}, {{ui:View}}, {{ui:Export}}, {{ui:Scale}}, {{ui:Takeoff}}. |
| Tavole | A sinistra | Ogni pagina di ogni PDF aperto, con una miniatura, la sua scala e il numero di segni. |
| La tavola | Al centro | La pagina aperta. Si misura qui. |
| Voci | A destra | Le voci del computo, le impostazioni della voce selezionata e il segno selezionato. |
| Quantità | In basso | Quantità e costi per voce o per tavola, e il totale del lavoro. |
| Barra di stato | In fondo | La misura in tempo reale, i messaggi, il suggerimento a 45° e lo zoom. |

## La barra degli strumenti

Passare sopra qualsiasi pulsante per vedere che cosa fa e il suo tasto.

| Gruppo | Pulsanti |
|---|---|
| {{ui:File}} | {{ui:New}} (computo vuoto), {{ui:Open PDFs}} ({{key:Mod+O}}), {{ui:Open takeoff}} (un progetto `.takeoffcraft`, oppure un più vecchio `.takeoff.json`), {{ui:Save takeoff}} ({{key:Mod+S}}) |
| {{ui:Export}} | Un solo menu: {{ui:XLSX}}, {{ui:CSV}}, {{ui:Marked PDF}} |
| {{ui:Scale}} | {{ui:Calibrate}} ({{key:K}}), {{ui:Check}} ({{key:D}}) e l'elenco {{ui:Preset}} |
| {{ui:Takeoff}} | {{ui:Select}} ({{key:V}}), {{ui:Linear}} ({{key:L}}), {{ui:Area}} ({{key:A}}), {{ui:Circle}} ({{key:O}}), {{ui:Arc}} ({{key:R}}, un interruttore on/off), {{ui:Deduct}} ({{key:E}}, un interruttore on/off), {{ui:Cut-out}} ({{key:X}}), {{ui:Count}} ({{key:C}}), {{ui:Auto count}} ({{key:S}}) |
| {{ui:Edit}} | {{ui:Undo}} ({{key:Mod+Z}}), {{ui:Redo}} ({{key:Mod+Y}}), {{ui:Copy}} ({{key:Mod+C}}), {{ui:Paste}} ({{key:Mod+V}}), e {{ui:More}}: {{ui:Cut}}, {{ui:Copy}}, {{ui:Paste}}, {{ui:Paste in place}}, {{ui:Duplicate}}, {{ui:Delete}}, {{ui:Select all}}, {{ui:Select none}} |
| {{ui:View}} | {{ui:Fit page}} ({{key:F}}), {{ui:Fit width}} ({{key:W}}) |

Lo strumento in uso appare premuto. I pulsanti {{ui:Arc}} e {{ui:Deduct}} restano premuti finché sono attivi.

## Tavole (a sinistra)

- **Cerca tavole** filtra l'elenco per nome della tavola, nome del file o etichetta di pagina.
- Ogni tavola mostra una miniatura (disegnata mentre si scorre), il suo nome, e la sua scala oppure **Nessuna scala**.
- Sul lato destro di ogni riga è indicato quanti segni ha la tavola. Mentre una voce è evidenziata, mostra invece quanti segni di quella voce ci sono sulla tavola.
- Fare clic su una tavola per aprirla. {{key:PageDown}} e {{key:PageUp}} passano alla tavola successiva e a quella precedente nell'elenco.
- Quando un computo copre PDF non aperti, una nota sotto l'elenco li indica. Vedi [Salvare e riaprire un computo](topic:save-and-reopen).

I nomi delle tavole vengono dal PDF: un'etichetta di pagina come `A-101` diventa il nome della tavola. Una pagina senza etichetta prende il nome dal suo file e dal numero di pagina, come "Piante, pagina 3". Con più PDF aperti, le tavole etichettate mostrano anche il nome del file.

## La tavola (al centro)

- La barra sotto la tavola mostra il nome della tavola e la sua scala, oppure "Nessuna scala ancora: scegliere un predefinito o calibrare". I suoi pulsanti: {{ui:MarkupCraft}} (quando quell'app può ricevere il PDF; vedi [Avviare un computo e aprire un set di tavole](topic:open-plan-set)), {{ui:Compare}} (una versione precedente della tavola sovrapposta a questa: [Confrontare una tavola rivista](topic:compare-revisions)), "(n) da verificare" (segni contrassegnati, quando ce ne sono) e {{ui:3D}} (la [vista di verifica 3D](topic:check-in-3d)).
- Prima che sia aperto un PDF, al centro compare una breve guida in cinque passi.
- La rotellina fa zoom sul puntatore. Trascinare per spostare la vista. Vedi [Tastiera e mouse](topic:keyboard).
- Mentre si usa {{ui:Auto count}}, in cima alla tavola compare una barra con i suoi comandi.

## Voci (a destra)

In alto, l'elenco {{ui:Bid area}}: l'edificio, il piano o la fase in cui vanno i nuovi segni ([Aree di offerta](topic:bid-areas)).

- {{ui:New item}} apre un piccolo modulo: un nome, un tipo ({{ui:Linear (length)}}, {{ui:Area}} o {{ui:Count}}) e {{ui:Add}}.
- L'elenco mostra il colore di ogni voce, l'icona del tipo, il nome e la quantità. Fare clic su una voce per disegnare con essa e per evidenziarne i segni su ogni tavola. Fare di nuovo clic per smettere l'evidenziazione.
- Sotto l'elenco, **Voce: (nome)** è l'editor della voce: nome, tipo, colore, unità, altezza o profondità, sfrido, tariffe di materiale e manodopera, i valori misurati e la {{ui:Assembly}}. Vedi [Crea voci di computo](topic:create-items).
- **Segno selezionato** compare quando si seleziona un segno: a quale voce appartiene, la sua tavola, le sue misure, e pulsanti come {{ui:Add a cut-out}} e {{ui:Delete mark}}. Con più segni selezionati diventa **Segni selezionati**: quanti di ciascuna voce, e {{ui:Copy}}, {{ui:Duplicate}}, {{ui:Cut}} e {{ui:Delete marks}}.
- L'editor della voce termina con {{ui:Copy item}} e {{ui:Duplicate item}}: una voce con la sua composizione e i suoi costi, senza segni. Vedi [Copiare, incollare e duplicare segni](topic:copy-paste).

## Quantità (in basso)

- {{ui:By item}} elenca ogni voce e i suoi componenti di composizione con quantità, sfrido, tariffe e costi estesi. Si possono digitare sfrido e tariffe direttamente nella tabella.
- {{ui:By sheet}} elenca la quantità di ogni voce su ogni tavola.
- Compare un avviso che inizia con **Incompleto:** quando qualcosa è escluso dai totali.
- {{ui:Job total}} si trova a destra dell'intestazione.
- Il pulsante a freccia all'estrema destra nasconde o mostra la tabella, per dare più spazio alla tavola.

Vedi [Leggere le quantità e il preventivo](topic:read-quantities).

## Barra di stato (in basso)

Da sinistra a destra: la misura in tempo reale mentre si disegna (lunghezza, area, raggio o un risultato di verifica), la casella {{ui:Type}} mentre si digita una lunghezza, i messaggi di TakeoffCraft, il promemoria "Shift aggancia a 45°" (oppure "Aggancia a 45°; Shift libera l'angolo" quando è attivo in [Impostazioni](topic:settings)), il pulsante {{ui:Snap}} (aggancio alle linee del disegno, attivo quando è evidenziato; {{key:F3}}), e la percentuale di zoom.

:::tip
Leggere la barra di stato quando qualcosa non succede. TakeoffCraft spiega lì perché ha rifiutato un clic, per esempio "Questa tavola non ha ancora una scala".
:::

## Altri layout

Tutto quanto sopra è il layout {{ui:CadCraft classic}}, quello iniziale. {{ui:Settings}} ({{key:Mod+,}}) › {{ui:Global}} › {{ui:Layout}} ne offre altri due; gli stessi strumenti e tasti funzionano in tutti e tre, e riscegliere {{ui:CadCraft classic}} rimette ogni comando dove era.

| Layout | In TakeoffCraft |
|---|---|
| {{ui:Ribbon and project browser}} | La {{ui:Takeoff ribbon}} in alto ([Menu, tasti e mouse](topic:menus-keys-and-mouse)), una barra per lo strumento in uso, una scheda per ogni tavola aperta (anche Modello e i layout di un disegno sono tavole) con i predefiniti di scala e {{ui:Fit page}} sotto la tavola. Il pannello di sinistra contiene {{ui:Properties}} (la voce, la nota o il segno selezionato) sopra il {{ui:Takeoff browser}}: {{ui:Sheets}} (fare clic su una per aprirla in una scheda), {{ui:Conditions}} (fare clic su una per disegnare con essa) e {{ui:Estimate}} (il totale di ciascuna voce e il totale del lavoro); le miniature sono la sua seconda scheda. |
| {{ui:Toolbox and info box}} | La barra degli strumenti sopra la tavola, un riquadro informazioni con l'{{ui:Bid area}}, lo strumento in uso o la selezione e la barra della tavola, una colonna di strumenti di computo a sinistra, una scheda per ogni tavola, e {{ui:Snap}} e lo zoom sotto la tavola. |

Mentre la [vista di verifica 3D](topic:check-in-3d) è aperta, le schede delle tavole e la barra sotto la tavola si spostano da parte; chiudere la vista 3D per misurare di nuovo. Su un telefono è sempre attivo il layout per telefono.

## Schermo intero e temi

Il pulsante {{ui:Full screen}} nella barra dell'app, oppure {{key:Ctrl+Shift+F}} (Control su ogni piattaforma, anche su un Mac), passa tra normale, schermo intero e schermo intero con le barre nascoste. Con le barre nascoste, portare il puntatore sul bordo superiore per mostrarle di nuovo.

{{ui:Paper}} è il tema chiaro e {{ui:Model}} quello scuro. In {{ui:Model}} il disegno viene mostrato invertito (linee chiare su fondo scuro) solo sullo schermo; le esportazioni non cambiano mai.
