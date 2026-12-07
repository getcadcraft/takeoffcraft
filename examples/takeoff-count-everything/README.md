# Count every symbol in a plan set

app: takeoffcraft
version: 0.13
status: ready
license: Apache-2.0

## What it does

Reads a symbol legend once and counts every symbol in it on every sheet of a 12-sheet electrical set, in about twenty seconds. You then add the finds as count items with a mark on each one, and the Quantities table and the Items list show the totals.

The file is a public sample set, free to use: `takeoffcraft-count-everything.pdf` (a made-up electrical set; sheet 1 holds the legend and sheets 2 to 12 the plans).

## Run it

1. Open TakeoffCraft (in the browser at https://getcadcraft.com/use/takeoffcraft, or in CadCraft Studio). If a green "New to TakeoffCraft?" box shows, choose **No thanks**.
2. Choose **File**, then **Open PDFs…**, and pick `takeoffcraft-count-everything.pdf`. Click the arrow at the right of the **Quantities** header to hide the table, then choose **Fit page**, so the legend on sheet 1 shows in full.
3. Choose **Count everything** in the Takeoff ribbon and drag a box around the SYMBOL LEGEND (the symbols and their names). The panel lists six symbols with their names.
4. Choose **Count on 12 sheets**. When it says how many it found, scroll the panel and choose **Add 797 marks**.
5. Bring the Quantities table back with the same arrow, and look at the **Items** list.

## What you should see

The panel says `Found 797 in 11 sheets` and how long it took (about 15 to 25 seconds here), then the status bar says `Added 797 marks to 6 items. Ctrl+Z takes them all back.` The six count items and their totals:

```
Duplex receptacle   275 EA
Quad receptacle     207 EA
Ceiling light       132 EA
Wall switch          88 EA
Exit sign            28 EA
Smoke detector       67 EA
```

Open any plan sheet (here, sheet 2) to see a colored mark on every symbol that was counted.

![Count everything results in TakeoffCraft 0.13](screenshot.png)
