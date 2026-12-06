---
title: Menu, tasti e mouse
summary: Scegli uno stile di menu che corrisponda al modo in cui si lavora, assegna a ogni comando un tasto proprio, sposta i comandi tra i menu, e imposta cosa fanno la rotellina e i pulsanti del mouse.
keywords: stile di menu, menu, barra dei menu, barra multifunzione, schede della barra multifunzione, barra degli strumenti, scorciatoie da tastiera, tasti di scelta rapida, tasti, personalizza, riassegna, mouse, rotellina, inverti, direzione dello zoom, pulsante centrale, pulsante destro, pan, esporta, importa, passaggio, familiare, takeoff desk, condizioni
from: 9c9e8a6f
---

I comandi di TakeoffCraft sono gli stessi qualunque sia il modo in cui si raggiungono. Uno **stile di menu** decide solo dove si trovano sullo schermo, come si chiamano e quali tasti li eseguono. Sceglierne uno in {{ui:Settings}} ({{key:Mod+,}}) › {{ui:TakeoffCraft}} › {{ui:Menus, keys and mouse}}; la modifica è immediata, e questo browser la ricorda.

## I tre stili

| Stile | Che cosa si ottiene |
|---|---|
| {{ui:TakeoffCraft}} | La barra degli strumenti di TakeoffCraft: File, Modifica, Vista, Esporta, Scala e Computo, con i tasti a una lettera per gli strumenti. Il punto di partenza. |
| {{ui:Takeoff desk}} | Una barra dei menu ({{ui:File}}, {{ui:Edit}}, {{ui:View}}, {{ui:Scale}}, {{ui:Takeoff}}, {{ui:Items}}, {{ui:Markup}}, {{ui:Export}}) sopra una riga degli strumenti di computo, nel modo in cui li dispongono i programmi di computo su schermo. Le voci si chiamano condizioni nella riga. Gli stessi tasti, più {{key:N}} per una nuova voce. I predefiniti di scala passano alla barra della tavola, accanto alla scala della tavola. |
| {{ui:Takeoff ribbon}} | Schede della barra multifunzione con nomi legati al lavoro: {{ui:Takeoff}} (misurare, dare forma, scala, dal disegno, condizioni), {{ui:Edit}}, {{ui:View}}, {{ui:Markup}} ed {{ui:Estimate}} (la cartella di lavoro, i PDF segnati, l'offerta), con un menu {{ui:File}} e una riga rapida per apri, salva, annulla e ripristina. Gli strumenti usati tutto il giorno sono grandi, quelli vicini piccoli e impilati. Gli stessi tasti; i predefiniti di scala passano alla barra della tavola. |

Tutti e tre gli stili mantengono i tasti di TakeoffCraft: {{key:V}} seleziona, {{key:L}} lineare, {{key:A}} area, {{key:O}} cerchio, {{key:B}} stanza, {{key:P}} percorso (sceglie le linee del PDF), {{key:X}} vuoto, {{key:C}} conteggio, {{key:S}} conteggio automatico, {{key:K}} calibra, {{key:D}} verifica, {{key:R}} modo arco, {{key:E}} modo detrazione, {{key:F}} e {{key:W}} per adattare, {{key:3}} la vista di verifica 3D, {{key:F3}} snap, e {{key:Mod+Z}}, {{key:Mod+Y}}, {{key:Mod+S}}, {{key:Mod+O}}, {{key:Mod+C}}, {{key:Mod+X}}, {{key:Mod+V}}, {{key:Mod+D}}, {{key:Mod+A}}.

Gli strumenti della barra della tavola (note, nuvole, evidenziazioni, {{ui:Compare}}, 3D) attendono che sia aperto un PDF; se scelti prima, la riga di stato lo indica.

:::tip
Un tasto che appartiene al layout di TakeoffCraft ma che lo stile assegna a un altro comando non fa nulla, e la riga di stato indica dove è finito il suo comando ("In I miei tasti, Conteggio è Ctrl+Alt+C"). {{key:Delete}}, {{key:Esc}}, {{key:Enter}}, {{key:Tab}}, {{key:Space}} e le frecce mantengono sempre il loro significato. Mentre si disegna un tratto o un contorno, si incolla o si verifica un conteggio automatico, le lettere e i numeri di una lunghezza digitata restano con il disegno.
:::

## Personalizzarlo

1. Scegliere lo stile più vicino a ciò che si desidera, poi fare clic su {{ui:Customize…}}.
2. In {{ui:Keys and menus}}, trovare un comando (la casella di ricerca aiuta). {{ui:Add a key}} e premere il tasto, oppure due tasti di seguito per una scorciatoia a due lettere. Fare clic su un tasto per toglierlo.
3. Con la barra dei menu, {{ui:Where it sits}} sposta il comando in un altro menu, oppure in {{ui:Keys only}}.
4. In {{ui:Mouse}}, impostare la rotellina e i pulsanti che fanno scorrere la tavola.
5. Dare un nome e fare clic su {{ui:Save}}.

Salvando uno stile predefinito si crea una copia propria ("Il mio Takeoff desk"); lo stile integrato non cambia mai. Un tasto assegnato a due comandi appare in rosso e va corretto prima di poter salvare.

## Mouse

- **Rotellina del mouse**: {{ui:Scroll up zooms in}} (l'inizio) oppure {{ui:Scroll up zooms out}}, e con quale velocità. Un pizzico sul trackpad fa sempre zoom nel verso in cui si muovono le dita.
- **Pan della tavola con**: il pulsante centrale, il pulsante destro, o entrambi. Un trascinamento sinistro su carta vuota e {{key:Space}} con un trascinamento fanno sempre pan; un clic destro senza trascinamento termina sempre un tratto o un contorno.
- **Trascinamento nelle viste 3D**: {{ui:Ogni vista ha i suoi}} mantiene i pulsanti della vista di verifica 3D (sinistro e centrale orbitano, destro fa pan). Oppure impostare il pulsante centrale e il destro su orbita, pan, zoom o nulla; {{key:Shift}} con il pulsante scambia orbita e pan. Il pulsante sinistro orbita e seleziona sempre.

## Portarlo con sé

{{ui:Export}} salva lo stile in uso come un piccolo file `.ccinput.json`; {{ui:Import…}} ne aggiunge uno, da un altro computer o da un collega. Un file importato può puntare solo ai comandi propri di TakeoffCraft: qualsiasi altra cosa viene lasciata fuori e conteggiata nella riga di stato. {{ui:Delete this style}} rimuove uno dei propri.

:::note
Queste impostazioni restano in questo browser. {{ui:Use this style in every app}} sotto le schede degli stili fa aprire ogni app nel suo stile corrispondente (la propria barra degli strumenti, una barra dei menu o una barra multifunzione), con le modifiche fatte in ciascuna app. TakeoffCraft non ha uno stile con una riga di comando: quando uno viene scelto per ogni app, TakeoffCraft mantiene la propria barra degli strumenti.

La {{ui:Takeoff ribbon}} è anche la barra multifunzione del layout {{ui:Ribbon and project browser}} ({{ui:Settings}} › {{ui:Global}} › {{ui:Layout}}): vedi [La schermata di TakeoffCraft](topic:workspace).
:::

Vedi anche: [Tastiera e mouse](topic:keyboard) · [Impostazioni di TakeoffCraft](topic:settings) · [Provenienza da altri software di computo](topic:coming-from)
