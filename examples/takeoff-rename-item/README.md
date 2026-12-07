# Rename and recolor an item

app: takeoffcraft
version: 0.13
status: ready
license: Apache-2.0

## What it does

Changes the name and the color of one takeoff item and shows that everything that belongs to it follows: its row in the Items list, its row in the Quantities table, and every one of its marks on the sheet. The quantities and the Job total do not change, because only the label changed.

The two files are public sample files, free to use: `kitchen-plan-sheet.pdf` (the drawing) and `takeoffcraft-kitchen-bid.takeoff.json` (the kitchen takeoff).

## Run it

1. Open TakeoffCraft (in the browser at https://getcadcraft.com/use/takeoffcraft, or in CadCraft Studio). If a green "New to TakeoffCraft?" box shows, choose **No thanks**.
2. Choose **File**, then **Open PDFs…**, and pick `kitchen-plan-sheet.pdf`. Then choose **File**, then **Open a takeoff…**, and pick `takeoffcraft-kitchen-bid.takeoff.json`.
3. In the **Items** list on the right, double-click **Paint walls**, type `Interior paint` and press **Enter**.
4. With that item selected, click the hex box beside **Color** in the **Properties** panel on the left (it reads `#1f77b4`), select its text, type `#00a3a3` and press **Enter**.
5. Scroll the mouse wheel over the sheet to zoom in, and look at the two blue boxes, and at the Quantities table.

## What you should see

The item is called `Interior paint` in the Items list, the Properties panel and the Quantities table, its color square is teal in all of them, and its two boxes on the sheet are teal. The numbers are what they were:

```
Interior paint   410.00  SF   $82.00   $225.50   $307.50
Job total                     $1,969.10  $1,498.90  $3,468.00
```

The header of the table still shows `Job total $3,468.00`.

![The renamed, recolored item in TakeoffCraft 0.13](screenshot.png)
