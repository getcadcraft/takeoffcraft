---
title: Price library
summary: Keep your items, rates and assemblies in a library, import it from a CSV or a past estimate, add items from it to any takeoff, and update a takeoff's prices from it.
section: tasks
order: 82
keywords: library, trade packs, price list, price book, cost database, import csv, rates, assemblies, reuse, template items, update prices, reprice
---

The **price library** holds items you use on job after job: their type, unit, height, waste, material and labor rates, and their assembly. It is kept in this browser, apart from any takeoff, so every takeoff you open here can use it.

Open it with {{ui:Library}} at the top of the {{ui:Items}} panel.

## Fill the library

- {{ui:Import CSV…}} reads a spreadsheet saved as CSV (see the columns below). Items whose name and type are already in the library are replaced; the rest are added. Rows it cannot read are skipped, and it says which and why.
- {{ui:Add this takeoff's items}} copies every item of the open takeoff into the library, with its rates and assembly (not its marks).
- The estimate CSV TakeoffCraft exports ([Export the estimate](topic:export-estimate)) imports as it is: last job's prices seed the next one. Each item brings its height or depth, waste, rates and assembly. An item with a second kind of mark ({{ui:Also measure}}) comes in as one item per kind; its assembly stays with the item's own type.

- {{ui:Trade packs…}} adds free assemblies for a trade, such as drywall, electrical or concrete, without prices. See [Trade packs](topic:trade-packs).

{{ui:Export CSV}} saves the library as a CSV, to keep a copy, to edit it in a spreadsheet or to give it to a colleague. Each item's crew ([Labor by crew](topic:create-items#labor-by-crew)) and CSI number go with it. A waste or a rate that is not given stays an empty cell. The trade pack an item came from, its sources and its notes do not. {{ui:Clear}} empties it (click twice).

:::note
Formulas, heights and depths are read from the estimate CSV's Notes column, so keep that column if you edit the file. An older estimate CSV has no heights or depths: the import then says how many items need one and names the first. Type it in after you add the item, or its assembly comes out wrong.
:::

:::note
The library lives in this browser's storage. Another browser, another computer or a private window has its own (or none). Export it to move it.
:::

## Use it in a takeoff

- Tick items (type in {{ui:Find in the library}} to narrow the list) and choose {{ui:Add to takeoff}}. They are added with their assemblies in one step that {{key:Mod+Z}} takes back. A name already in the takeoff gets a number, like `Carpet (2)`.
- {{ui:Update prices}} gives the takeoff's items the library's waste and rates, for every item whose name and type match a library item, and the same for assembly components of the same name. Heights, units and formulas stay as they are. One {{key:Mod+Z}} puts all the old prices back.

:::note
**A price per m² is not a price per SF.** An item that the library has in another unit than the takeoff stays as it was, with its waste and its assembly, and the message after {{ui:Update prices}} names it. A part of an assembly whose own unit is another one stays too. Nothing is converted. To take the library's price, import a list with the price per the takeoff's unit. Or give the item in the takeoff the library's unit and choose {{ui:Update prices}} again; the formulas of its assembly then count in that unit, so check them ([Units of the formula variables](topic:units#units-of-the-formula-variables)).

**"Set your rate" is not a price of $0.00.** An item that says "set your rate" in the library changes nothing in the takeoff, so the rates and the waste you typed there stay. An item that came from a [trade pack](topic:trade-packs) gives only the rates above $0.00 it has in the library, never its waste. Every other item that has a rate, or a part with one, gives its waste and both its rates.

**An empty cell is not a 0.** A waste or a rate that your price list leaves empty, or has no column for, changes nothing in the takeoff, for the item and for each of its parts. The import says how many items lack a figure and names the first, and the library shows such a rate as "not given". In an item you add from the library it is 0 until you type it. Type a 0 in the list where you mean 0: in an item with a rate it replaces what you typed in the takeoff. Lists imported before TakeoffCraft kept the two apart have a 0 in those places, so import them again.
:::

## The CSV columns

The first row names the columns, in any order; other columns are ignored.

| Column | What goes in it |
|---|---|
| Item (or Name) | The item's name. Required. |
| Type | Linear, Area or Count (a unit works too: LF, SF, m², EA). Left empty, the unit decides. |
| Unit | LF or m; SF, SY or m² (`m2` works too); EA. Empty: the unit given as the type, or else the type's usual unit (LF, SF or EA). {{ui:Update prices}} compares it with the item's unit, so fill it in when your rates are per m or m². A component's unit can be any word, like `bag`; empty, it is EA. |
| Waste % | `10` or `10%`. Empty: not given, which is not 0. |
| Material per unit, Labor per unit | Rates like `2.10` or `$1,250`. Empty: not given, which is not a price of $0.00. |
| Height (or Depth) | `9'-0"`, `9`, or `2.7` for metric units. |
| Component, Formula | A row with a Component name (or the Type `Component`) is part of the assembly of the item above it. Its Unit, Waste and rates are its own; its Formula uses the item's letters, see [Assemblies and formulas](topic:assemblies). |
| CSI number | Like `09 21 16`, or just the division, `09`. |
| Crew production per hour, Crew size, Crew wage per hour each | For labor by crew: how much the whole crew puts in per hour, in the item's unit; how many people; what each earns. Fill in all three: a row with a production but no crew size or wage is skipped. Leave the production empty to price labor by Labor per unit. |

When a row has a crew, its labor comes from the crew. {{ui:Export CSV}} writes the rate the crew comes to under Labor per unit; changing that rate alone does not change the labor, and the import says so.

```
Item,Type,Unit,Waste %,Material per unit,Labor per unit,Height,Component,Formula
Partition type A,Linear,LF,10,2.10,3.33,9'-0",,
,Component,EA,,4.25,,,Studs 16 in. o.c.,ceil(L / 1.333) + N
VCT flooring,Area,SF,5,1.85,1.10,,,
Duplex outlets,Count,EA,,3.50,45,,,
```

Commas, semicolons or tabs between columns all work. So does a file in UTF-8 or in the older Windows encoding for Western European languages.
