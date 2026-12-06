---
title: Verifica il computo in 3D
summary: Vedi i muri, le solette e i conteggi della tavola aperta posati sul disegno, ruotali attorno e fai clic su uno per selezionarne il segno.
keywords: png, immagine, foto, screenshot, impila, piani, livelli, quota, glb, gltf, esporta 3d, spessore del muro, altezza di base, apertura, altezza dell'architrave, 3d, tre d, verifica, vista, muri, altezza del muro, soletta, profondità, volume, orbita, modello, selezione, isometrica, prospettiva
from: eb44a6b6
---

La vista 3D è una verifica, non un secondo disegno: pone il computo della tavola sullo schermo, in piedi sulla tavola stessa, così un muro mancante, una soletta doppia o un conteggio sbagliato si notano a colpo d'occhio.

Prima di iniziare: la tavola deve avere una scala ([Imposta la scala](topic:set-the-scale)). Altezze e profondità richiedono piedi reali, quindi su una tavola senza scala {{ui:3D}} lo segnala e resta sulla tavola piana.

## Aprire la vista 3D

1. Mostrare la tavola da verificare.
2. Scegliere {{ui:3D}} nella barra che mostra il nome e la scala della tavola, oppure premere {{key:3}}.
   La prima volta, la vista 3D impiega un momento a caricarsi. La tavola viene disegnata sul terreno, e il computo vi si erge sopra con il colore di ciascuna voce.
3. Per tornare indietro, scegliere di nuovo {{ui:3D}}, {{ui:Back to the sheet}} oppure premere {{key:3}}. Scegliere uno strumento di disegno (Lineare, Area, Conteggio e così via) riporta anch'esso alla tavola, perché i segni vengono disegnati sulla tavola piana.

La vista mostra la tavola sullo schermo; per cambiare tavola si usa l'elenco delle tavole, oppure {{key:PageDown}} e {{key:PageUp}}, e la vista 3D segue. Per vedere più piani insieme, impilarli (vedi sotto).

## Che cosa si vede

| Segno | In 3D |
|---|---|
| Tratto lineare, voce con altezza | Un muro di quell'altezza lungo il tratto. I tratti curvi seguono la curva. |
| Tratto lineare, voce senza altezza | Una linea sulla tavola. Assegnare alla voce un'altezza sotto **Voce** per farla sollevare. |
| Area, voce con profondità | Una soletta di quella profondità, con i vuoti aperti. |
| Area, voce senza profondità | Una piastra sottile di 2", così resta visibile. |
| Conteggio | Un piccolo palo su ogni punto contato. |

L'altezza è il campo {{ui:Height}} di una voce lineare, e la profondità è il campo {{ui:Depth}} di una voce di area, sotto **Voce** (vedi [Crea voci di computo](topic:create-items)). Modificandoli, la vista 3D si aggiorna subito. La nota sotto il nome della tavola indica che cosa contiene la tavola, per esempio "Questa tavola in 3D: 2 muri, 1 soletta, 3 conteggi", e quanti tratti o aree non hanno altezza o profondità. I clic passano attraverso di essa verso la vista.

I numeri non cambiano in 3D: l'area di un muro è la sua lunghezza esatta per l'altezza, e il volume di una soletta è la sua area netta (contorno meno i vuoti, curve esatte) per la profondità. Le curve sono disegnate come brevi tratti rettilinei solo sullo schermo.

## Guardarsi intorno

| Azione | Che cosa fa |
|---|---|
| Trascinare, oppure trascinare con il pulsante centrale | Orbita attorno al computo. |
| {{key:Shift}} + trascinare, oppure trascinare con il pulsante destro | Pan. |
| Rotellina del mouse | Zoom avanti e indietro sul puntatore. |
| Scorrimento a due dita sul trackpad | Orbita ({{key:Shift}} fa pan). Un pizzico fa zoom. |
| {{ui:Iso}}, {{ui:Top}}, {{ui:Front}}, {{ui:Back}}, {{ui:Left}}, {{ui:Right}}, {{ui:Bottom}} | Viste standard, inquadrate sul computo. La vista 3D si apre in {{ui:Iso}}. |
| {{ui:Perspective}} | Prospettiva attiva o disattivata (parallela quando è disattivata). |
| {{ui:Zoom extents}} oppure {{key:F}} | L'intera tavola. |
| {{ui:Sheet}} | Mostra o nasconde il disegno sul terreno. |
| Il cubo di vista, in alto a destra | Fare clic su una faccia, uno spigolo o un vertice per guardare da lì; trascinarlo per orbitare; trascinare il suo anello della bussola per ruotare; il pulsante a forma di casa riporta a {{ui:Iso}}. |

L'angolo mostra un cubo di vista, un piccolo indicatore degli assi X, Y, Z, oppure nulla: scegliere in {{ui:Settings}}, nella scheda TakeoffCraft, sotto **Indicatore d'angolo** ([Impostazioni di TakeoffCraft](topic:settings)). La tavola piana non ha un indicatore d'angolo.

:::touch
Un dito orbita; due dita fanno pizzico per lo zoom e spostamento per il pan. Un tocco seleziona.
:::

## Muri con spessore, base e aperture

Un tratto lineare con altezza viene disegnato come una striscia sottile. Per vederlo come un vero muro, assegnare alla voce la sua forma sotto **In 3D** nelle sue impostazioni:

- **Spessore del muro** (8", 0.2 m): il muro diventa un solido, centrato sulla linea tracciata, con angoli raccordati a 45°.
- **Altezza di base**: il muro parte a quella distanza sopra il pavimento (un controsoffitto, una fila di pensili superiori). Anche le voci di area la hanno: un soffitto a 9'-0".
- **Altezza dell'architrave**: un tratto detratto (una porta, [Detrai una parte di un tratto](topic:measure-linear#deduct-a-part-of-a-run)) mantiene il muro sopra quell'altezza, così una porta appare come porta. Senza di essa, un tratto detratto lascia un vuoto fino in cima.

Spessore e altezza di base modellano solo la vista 3D: le quantità restano quelle di prima. L'altezza dell'architrave viene anche conteggiata: il muro rimasto sopra ogni tratto detratto (lunghezza per altezza del muro meno l'architrave) si aggiunge all'area del muro della voce, così entra nei totali, nell'elenco Voci, nel preventivo e nelle sue esportazioni.

## Impilare i piani

1. Aprire i PDF di ogni piano.
2. Nella vista 3D, scegliere {{ui:Levels…}} e digitare la quota di ciascun piano, come `0` per il piano terra e `12'` per il successivo. Un campo vuoto esclude una tavola.
3. Scegliere {{ui:Stack}}. Ogni tavola con un livello mostra il suo computo alla sua altezza; la tavola sullo schermo giace sotto il proprio piano, le altre sono delineate. La nota indica quanti piani sono impilati.

Le tavole si allineano in base alla loro posizione sulla pagina, quindi funziona per piante tracciate allo stesso modo (stessa dimensione e posizione della tavola). Una tavola con un livello ma senza scala viene esclusa, e la nota lo dice. Scegliere di nuovo {{ui:Stack}} per una tavola alla volta. I livelli vengono salvati con il computo.

## Salvare la vista 3D come immagine

Scegliere {{ui:PNG}} nella barra 3D per un'immagine della vista così come appare sullo schermo (`… 3D.png`); {{key:Shift}} + clic su {{ui:PNG}} la rende il doppio (`… 3D@2x.png`), per la stampa.

## Salvare la vista 3D come modello

Scegliere {{ui:GLB}} nella barra 3D. Si ottiene un file `.glb` (glTF, binario) di ciò che la vista mostra — il piano sullo schermo, oppure tutti i piani impilati — che altri programmi 3D possono aprire: un oggetto per segno, con il nome della sua voce, nel colore della voce, in metri con Y verso l'alto. La tavola stessa e i contorni non vi sono inclusi.

## Selezionare un segno dal 3D

Fare clic su un muro, una soletta, una piastra o un palo. Il suo segno diventa il segno selezionato, esattamente come se lo si fosse cliccato sulla tavola: compare sotto **Segno selezionato**, la sua voce diventa quella corrente, e la barra di stato indica la sua lunghezza e altezza, oppure la sua area, profondità e iarde cubiche. {{key:Shift}} + clic aggiunge segni alla selezione o li toglie. {{key:Delete}} elimina i segni selezionati e {{key:Mod+Z}} li riporta; {{key:Esc}} non seleziona nulla. Tornati sulla tavola, gli stessi segni restano selezionati.

:::tip
Il disegno segue il tema: in Modello, la tavola sul terreno diventa scura come la vista piana.
:::
