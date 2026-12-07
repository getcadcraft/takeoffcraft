# Kitchen job: quantities and job total

app: takeoffcraft
version: 0.13
status: ready
license: Apache-2.0

## What it does

Opens a small kitchen renovation that was already taken off (seven items, 21 marks on one plan sheet) and shows the live Quantities table: each item's measured quantity, its material and labor cost, and the Job total. Nothing is stored in the table; every number is measured again from the marks.

The two files are public sample files, free to use: `kitchen-plan-sheet.pdf` (the drawing) and `takeoffcraft-kitchen-bid.takeoff.json` (the takeoff).

## Run it

1. Open TakeoffCraft (in the browser at https://getcadcraft.com/use/takeoffcraft, or in CadCraft Studio). If a green "New to TakeoffCraft?" box shows, choose **No thanks**.
2. Choose **File**, then **Open PDFs…**, and pick `kitchen-plan-sheet.pdf`.
3. Choose **File**, then **Open a takeoff…**, and pick `takeoffcraft-kitchen-bid.takeoff.json`. The status bar says it opened 7 items and 21 marks.
4. Read the **Quantities** table at the bottom (scroll it for the last rows) and the **Job total** at the right of its header. Scroll the mouse wheel over the sheet to zoom in on the colored boxes and lines: each one is a mark of an item in the **Items** list.

## What you should see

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

![Quantities and job total in TakeoffCraft 0.13](screenshot.png)
