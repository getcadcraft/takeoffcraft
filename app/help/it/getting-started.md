---
title: Come iniziare con TakeoffCraft
summary: Che cosa fa TakeoffCraft, dove funziona, e la prima voce misurata e prezzata da un set di tavole PDF.
keywords: inizio, primo computo, avvio rapido, introduzione, preventivo, computo di quantità, set di tavole, pdf
from: 9dc5cdb0
---

TakeoffCraft misura set di tavole, PDF e disegni DWG o DXF, e trasforma le misure in un preventivo prezzato. Si aprono i file (un disegno conta direttamente dai suoi blocchi: vedi [Aprire un disegno DWG o DXF](topic:open-a-drawing)), si assegna a ogni tavola una scala (un disegno porta la propria), si creano **voci** (un tipo di muro, una finitura di pavimento, un apparecchio) e si fa clic sulle tavole per misurarle. Quantità, costi e il totale del lavoro si aggiornano man mano. Si può esportare il preventivo come foglio di calcolo e una copia dei PDF con il computo disegnato sopra.

Se si è già fatto un computo con altri programmi, leggere subito [Provenienza da altri software di computo](topic:coming-from). Alcune cose qui funzionano diversamente.

## Dove funziona

TakeoffCraft funziona nel browser web. Aprire TakeoffCraft e lo schermo è pronto subito; non c'è nulla da installare.

- **I PDF restano sul computer.** Vengono aperti dal browser e non vengono mai caricati. Il salvataggio è un download.
- Funziona nelle versioni correnti di Chrome, Edge, Firefox e Safari. Vedi [Browser e computer](common:browsers).
- Funziona senza connessione internet, una volta scelto {{ui:Save for offline}} nella barra dell'app e quando indica {{ui:Offline ready}}. Vedi [Lavorare offline](common:offline).
- Il salvataggio su cloud non è ancora disponibile. Per un'app desktop, TakeoffCraft è incluso in CadCraft Studio, insieme alle altre sette app.

## Il primo computo in dieci passi

Questa guida misura un tipo di muro e lo prezza. Richiede pochi minuti su una pianta qualsiasi.

1. Scegliere {{ui:Open plans}} nel gruppo {{ui:File}} della barra degli strumenti (oppure premere {{key:Mod+O}}), selezionare uno o più PDF e scegliere Apri. Si possono anche rilasciare i PDF in un punto qualsiasi della pagina.
   Le tavole compaiono a sinistra e la prima tavola si apre al centro.
2. Trovare la scala stampata della tavola nel suo riquadro del titolo, o sotto il titolo del disegno.
3. Aprire l'elenco {{ui:Preset}} nel gruppo {{ui:Scale}} e scegliere quella scala, per esempio `1/4" = 1'-0"`.
   La barra sotto la tavola ora dice "Scala 1/4" = 1'-0"".
4. Scegliere {{ui:Check}} (oppure premere {{key:D}}) e fare clic sui due estremi di una quota stampata sul disegno.
   La lettura nella barra di stato in basso a sinistra dovrebbe corrispondere alla quota stampata. Se non corrisponde, vedi [Imposta la scala](topic:set-the-scale).
5. Nel pannello {{ui:Items}} a destra, scegliere {{ui:New item}}, digitare un nome come `Interior wall type A`, lasciare il tipo su {{ui:Linear (length)}} e scegliere {{ui:Add}}.
6. Scegliere {{ui:Linear}} nella barra degli strumenti (oppure premere {{key:L}}).
7. Fare clic sull'inizio di un muro, poi su ogni angolo lungo di esso. Fare doppio clic, premere {{key:Enter}} oppure fare clic destro per terminare il tratto.
   Il tratto viene disegnato nel colore della voce, e la sua lunghezza compare accanto alla voce.
8. Nell'editor della voce sotto {{ui:Items}}, digitare `9'-0"` in {{ui:Height}}, `0.85` in {{ui:Material $/LF}} e `1.20` in {{ui:Labor $/LF}}.
   La tabella {{ui:Quantities}} in basso mostra la lunghezza, il materiale e la manodopera estesi, e il {{ui:Job total}}.
9. Scegliere {{ui:Save takeoff}} (oppure premere {{key:Mod+S}}).
   Il browser scarica un file `.takeoffcraft`. Contiene le voci, le scale e i segni, e si riapre sopra gli stessi PDF.
10. Aprire il menu {{ui:Export}} nella barra degli strumenti e scegliere {{ui:XLSX}} per scaricare il preventivo come foglio di calcolo.

:::tip
Premere {{key:Esc}} per fermare qualsiasi operazione e tornare allo strumento {{ui:Select}}. {{key:Mod+Z}} annulla ogni modifica.
:::

## Che cosa leggere dopo

- [La schermata di TakeoffCraft](topic:workspace) descrive ogni parte della finestra.
- [Avviare un computo e aprire un set di tavole](topic:open-plan-set) tratta più PDF e l'elenco delle tavole.
- [Crea voci di computo](topic:create-items) spiega tipi, unità, sfrido e tariffe.
- [Composizioni e formule](topic:assemblies) trasforma una misura in montanti, lastre di pannello e altro.
- [Tastiera e mouse](topic:keyboard) elenca ogni tasto.
