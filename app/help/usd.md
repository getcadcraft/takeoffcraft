---
title: Export the 3D check view as USD
summary: Write the walls, slabs, plates and runs of the 3D check view as a USD package, each with its item and quantity.
section: tasks
order: 140
keywords: usd, usdz, openusd, export, 3d, check view, walls, slabs, rendering
---

In the 3D check view, choose {{ui:USD package (.usdz)}} beside {{ui:GLB}}.

Each object (a wall, a slab, a plate, a count post or a run) is one object in the file, named after its item, carrying the item's name and the quantity the view measured. Slabs and plates are see-through as in the view. The file is in meters with Z up.

## The quantity of an object

The quantity is the text `cadcraft:quantity` on the object: plain numbers, each with its unit, and a comma between two. It is in LF, SF and CY whatever unit the item reports in.

| Object | Quantity | For example |
|---|---|---|
| Wall | length and wall area | `20 LF, 180 SF` |
| Run | length | `10.5 LF` |
| Slab | area and volume (cubic yards) | `196 SF, 2.4198 CY` |
| Plate | area | `196 SF` |
| Count post | the count | `1 EA` |

It is what that one mark measures, before waste. A [typical group](topic:typical-groups) is drawn once, so its objects carry the quantities of one unit, not of all its repeats.
