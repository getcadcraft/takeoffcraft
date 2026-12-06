---
title: Cosa ha appreso dai computi
summary: TakeoffCraft conserva i simboli confermati con il conteggio automatico, i set di condizioni salvati, le composizioni più usate e gli schemi ripetuti su ogni pagina, tutto nel file del computo. Vederli, usarli, eliminarli.
keywords: apprendere, appreso, apprendimento, assistente, ricordare, simboli, modelli, stessa cosa dell'ultimo lavoro, ultimo lavoro, set di condizioni, condizioni, riutilizzare, composizioni, più usate, suggerimenti, ripeti su ogni pagina, ogni pagina, cartiglio, schema, cancella tutto, dimentica, privacy
from: ea9f186f
---

TakeoffCraft diventa più rapido man mano che si fanno computi con esso. Impara **solo da ciò che si accetta**:

- i simboli racchiusi con [Conteggio automatico](topic:auto-count) e poi aggiunti,
- i set di condizioni che si salvano,
- le composizioni che si usano (una volta per lavoro),
- gli schemi di segni che si ripetono su ogni pagina.

È una semplice corrispondenza sulle proprie tavole, la stessa ricerca che esegue il Conteggio automatico. Non è un modello addestrato. Tutto ciò che impara è conservato **nel file di questo computo** (`.takeoffcraft`), e nulla viene inviato da nessuna parte. Per portarlo al lavoro successivo, usare [Come l'ultimo lavoro](topic:what-it-learned#same-as-last-job).

Scegliere {{ui:Learned}} nella barra degli strumenti (la lampadina, accanto a {{ui:Auto count}}) per vedere tutto.

## Simboli

Quando si racchiude un simbolo con {{ui:Auto count}} e si sceglie {{ui:Add}}, il simbolo racchiuso viene conservato, con il livello di corrispondenza accettato.

- In {{ui:Learned}}, scegliere {{ui:Find on this sheet}} oppure {{ui:Find on every sheet}}. Si apre la solita verifica del conteggio automatico: fare clic su un riquadro per escluderlo, spostare il cursore, poi aggiungerli. Non si aggiunge nulla finché non lo si fa.
- Aprendo una tavola che non ha ancora nessuna copia di un simbolo appreso, una barra in alto propone **Trova …** per esso. {{ui:Not now}} la nasconde per quella tavola.
- Se il computo non ha una voce con quel nome, aggiungere i segni aggiunge anche la voce (un solo passaggio di annullamento).
- Aggiungere di nuovo il simbolo della stessa voce conta verso quello già noto; un simbolo di aspetto diverso viene conservato come secondo.
- Come il Conteggio automatico, trova il simbolo ad angolo retto e sulle tavole a un'altra scala.

## Set di condizioni

Un set conserva le condizioni di un computo (voci con le loro unità, tariffe, sfrido e composizioni), senza segni.

1. In {{ui:Learned}}, scegliere {{ui:Save this takeoff's conditions as a set…}} e dare un nome. Un set con lo stesso nome viene sostituito.
2. In un computo che ha il set, {{ui:Add}} inserisce le condizioni che non ha ancora. Le condizioni con lo stesso nome e tipo restano invariate. È un solo passaggio di annullamento.

## Come l'ultimo lavoro

Il file dell'ultimo lavoro conserva ciò che ha appreso. Per iniziare un nuovo lavoro da esso:

1. Aprire i nuovi PDF, poi scegliere {{ui:Learned}} › {{ui:Same as last job…}}.
2. Scegliere il file `.takeoffcraft` dell'ultimo lavoro (funziona anche un più vecchio `.takeoff.json`).
3. Selezionare cosa portare dentro: le sue condizioni (solo quelle che questo computo non ha), e ciò che ha appreso (simboli, set, composizioni, schemi). Poi {{ui:Bring them in}}.

Le sue condizioni vengono anche conservate come un set con il nome di quel lavoro. I suoi segni e le sue quantità restano nel proprio file. Tutto insieme è un solo passaggio di annullamento.

## Composizioni più usate

Una voce che ha una composizione conta come usata una volta per lavoro quando ha una quantità e si salva il computo. Un lavoro è l'insieme dei file di tavole da cui è misurato, quindi salvare di nuovo lo stesso computo non conta due volte. L'elenco sotto {{ui:Assemblies you use most}} mette per primo quelle più usate. Lascia fuori quelle che questo computo ha già. {{ui:Add}} ne inserisce una come l'ultima volta che è stata usata, con tutte le sue parti.

## Ripeti su ogni pagina

Per segni uguali su ogni pagina di un set, come il conteggio di un cartiglio o un dettaglio tipico:

1. Selezionare i segni su una tavola ([Selezionare i segni](topic:copy-paste#select-the-marks)).
2. In {{ui:Learned}}, scegliere **Ripeti i segni selezionati su ogni pagina…**, dare un nome allo schema e confermare.

Vengono messi su ogni altra pagina aperta **della stessa dimensione**, nello stesso punto, in un solo passaggio di annullamento. Lunghezze e aree vanno solo sulle pagine con la stessa scala; i conteggi vanno su qualsiasi pagina di quella dimensione. Una pagina che li ha già viene saltata. Lo schema viene conservato, quindi le pagine aperte in seguito ricevono la proposta nella barra, oppure si usa {{ui:Repeat on every page}} nell'elenco.

## Vederli, eliminarli

Tutto ciò che è appreso è elencato in {{ui:Learned}}. Il cestino elimina una cosa. {{ui:Clear all}} elimina tutto ciò che è appreso e lascia voci e segni dove sono. Entrambi si possono annullare finché non si chiude il computo, e vengono salvati con il computo.

Per smettere di apprendere in un computo, deselezionare {{ui:Learn from this takeoff}}. Non si impara nulla di nuovo, e ciò che è elencato resta finché non lo si elimina.

## Da sapere

- Le versioni precedenti di TakeoffCraft aprono un file con cose apprese normalmente. Ignorano quella parte, e la eliminano se salvano di nuovo il file.
- Un simbolo appreso è una piccola immagine di ciò che è stato racchiuso, conservata nel file (qualche kilobyte ciascuna).
- I simboli appresi vengono cercati come le ricerche del Conteggio automatico, quindi valgono gli stessi limiti: [Conteggio automatico di un simbolo](topic:auto-count).
