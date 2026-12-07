# TakeoffCraft examples

Small things you can run in TakeoffCraft in a minute, then read and change. Each one is a folder in [`examples/`](examples/) with the file to open or load, the steps, and what you should see when it works.

| [![Kitchen job: quantities and job total, in TakeoffCraft](examples/takeoff-kitchen-bid/screenshot.png)](examples/takeoff-kitchen-bid/) | [![Count every symbol in a plan set, in TakeoffCraft](examples/takeoff-count-everything/screenshot.png)](examples/takeoff-count-everything/) | [![Rename and recolor an item, in TakeoffCraft](examples/takeoff-rename-item/screenshot.png)](examples/takeoff-rename-item/) |
|---|---|---|
| **[Kitchen job: quantities and job total](examples/takeoff-kitchen-bid/)** | **[Count every symbol in a plan set](examples/takeoff-count-everything/)** | **[Rename and recolor an item](examples/takeoff-rename-item/)** |

## Run one now

Nothing to install: TakeoffCraft runs in the browser, and your files stay on your computer. This is **[Kitchen job: quantities and job total](examples/takeoff-kitchen-bid/)**.

1. Open TakeoffCraft (in the browser at https://getcadcraft.com/use/takeoffcraft, or in CadCraft Studio). If a green "New to TakeoffCraft?" box shows, choose **No thanks**.
2. Choose **File**, then **Open PDFs…**, and pick [`kitchen-plan-sheet.pdf`](examples/takeoff-kitchen-bid/kitchen-plan-sheet.pdf).
3. Choose **File**, then **Open a takeoff…**, and pick [`takeoffcraft-kitchen-bid.takeoff.json`](examples/takeoff-kitchen-bid/takeoffcraft-kitchen-bid.takeoff.json). The status bar says it opened 7 items and 21 marks.
4. Read the **Quantities** table at the bottom (scroll it for the last rows) and the **Job total** at the right of its header. Scroll the mouse wheel over the sheet to zoom in on the colored boxes and lines: each one is a mark of an item in the **Items** list.

The status bar says `Opened takeoffcraft-kitchen-bid.takeoff.json: 7 items, 21 marks.` and the Quantities table reads:

```
Item                   Quantity  Unit  Material   Labor      Total
Gypsum board           410.00    SF    $225.50    $369.00    $594.50
Paint walls            410.00    SF    $82.00     $225.50    $307.50
Rubber base            96.00     LF    $105.60    $134.40    $240.00
Install base cabinets  14        EA    $0.00      $770.00    $770.00
Wall shelving          32.00     LF    $256.00    $0.00      $256.00
Patch slab             1.00      LS    $450.00    $0.00      $450.00
Mobilization           1.00      LS    $850.00    $0.00      $850.00
Job total                              $1,969.10  $1,498.90  $3,468.00
```

The header of the table shows `Job total $3,468.00`.

## The examples

| Example | What it shows |
|---|---|
| [Kitchen job: quantities and job total](examples/takeoff-kitchen-bid/) | Opens a small kitchen renovation that was already taken off (seven items, 21 marks on one plan sheet) and shows the live Quantities table: each item's measured quantity, its material and labor cost, and the Job total. |
| [Count every symbol in a plan set](examples/takeoff-count-everything/) | Reads a symbol legend once and counts every symbol in it on every sheet of a 12-sheet electrical set, in about twenty seconds. |
| [Rename and recolor an item](examples/takeoff-rename-item/) | Changes the name and the color of one takeoff item and shows that everything that belongs to it follows: its row in the Items list, its row in the Quantities table, and every one of its marks on the sheet. |

Every example was run on TakeoffCraft 0.13 in the browser, and its page quotes what the app showed.

## More, outside this repository

The [examples repository](https://github.com/getcadcraft/examples) holds the examples of all eight apps, with recipes for the command line and for your own AI assistant.

## Add your own

An example is a folder with a `README.md` (what it does, how to run it, what you should see), the file to open or load and a `screenshot.png`. Open a pull request, or send it to us at [getcadcraft.com/suggest](https://getcadcraft.com/suggest). Examples here are Apache-2.0, like the rest of the repository.
