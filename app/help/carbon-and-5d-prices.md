---
title: Embodied carbon and a 5D price table
summary: Carbon adds up the embodied carbon of the takeoff from each item's quantity and an open factor table, and sends the takeoff's rates to BimCraft as a price table for 5D costs.
section: tasks
order: 76
keywords: carbon, embodied carbon, kgco2e, co2, factors, a1-a3, transport, waste, 5d, price table, cost, bimcraft, epd
---

{{ui:Carbon}} on the toolbar adds up the embodied carbon of what you have measured, and turns your rates into a price table the building model can use. It is an estimate, not an assessment.

## Embodied carbon

Each item's quantity, with its waste, is multiplied by a row of the factor table. A row is matched by the words of the item's name ("concrete slab" finds a row with the keyword concrete). The table is the same open table BimCraft uses, so a file you load here works there. **The rows that come with the program are starter values: generic, unchecked and not from any database.** The dialog says so beside the figures; replace them with your own source before you rely on a number.

**The starter rows count only volumes.** They are all per kilogram, so on their own they count [typed quantities](topic:create-items#typed-quantities-no-drawing) in CY or m³, and nothing that you measure on a sheet. For a length, an area or a count, load a row of your own: see *Count what you measure on a sheet* below.

1. Choose {{ui:Carbon}}. The counted items are listed with their kilograms of CO2e; the total is above. The items under {{ui:Left out}} are not in the total.
2. Tick {{ui:A4 transport}} or {{ui:A5 site waste}} to count those stages too, for the rows that give a figure for them. The product stage is always counted.
3. To use another row for an item, or none, use the list on its line. An item under {{ui:Left out}} has the list too.
4. {{ui:Factors from a file…}} loads a factor table (JSON or CSV) made from your own source; its rows replace the starter rows with the same id. {{ui:Factors (JSON)}} saves yours.

A factor is per meter, square meter, cubic meter, item or kilogram. A line measured in feet or square feet is converted. A kilogram factor needs a volume (cubic yards or meters) and the row's density. An item whose factor needs a quantity it does not measure is listed under {{ui:Left out}} with the reason, never guessed. The running total in the status bar shows the same figure.

Your factor rows, your choices and the stages you count are saved in the takeoff's file.

## Count what you measure on a sheet

A length needs a factor per meter, an area one per square meter and a count one per item. Write the rows in a small CSV file, with commas between the columns, and load it with {{ui:Factors from a file…}}:

```
id,match,basis,a1a3
slab-150,concrete slab,m2,43.2
```

- `id`: a short name for the row, in letters, digits and dashes. The id of a starter row, like `concrete`, replaces that row.
- `match`: the words to find in the item's name. The row with the longest match is used, so write the item's own name.
- `basis`: `m`, `m2`, `m3`, `item` or `kg`. A `kg` row also needs a `density` column, in kg per cubic meter.
- `a1a3`: the kilograms of CO2e of the product stage, per meter, square meter and so on. Columns `a4` and `a5` are optional.
- `checked`: optional. Put `yes` once you have checked the figure against its source. Until then the line says *starter value, unchecked*, for a row of your own too.

A wall line with a height can also use a factor per square meter: its wall area is counted then.

The 43.2 only shows how such a figure is worked out. The starter row for concrete is 0.12 kg CO2e per kilogram at 2,400 kg per cubic meter, so a slab 0.15 m thick is 0.12 × 2,400 × 0.15 = 43.2 kg CO2e per square meter, as generic and unchecked as the starter row. Use the figure of your own source. It holds for one thickness: an item's {{ui:Depth}} is not read here.

Or type the volume: a typed quantity in CY or m³ with the material in its name is counted with the starter rows. It is then a line of your estimate too.

## A price table for 5D costs

{{ui:5D prices (JSON)}} and {{ui:5D prices (CSV)}} save the takeoff's rates as a price table: one row per priced item with its material and labor rate per unit and its waste. Load it in BimCraft's cost pane (Embodied carbon and 5D cost) to price the building model's tasks with the same rates that made the bid. Items measured in a unit the table does not have, and items with no rate, are left out.

## With your assistant

If you allow assistants in Settings, they can read the carbon (carbon_check). Loading factors is yours to do.

## Good to know

Nothing is sent anywhere. The figures are only as good as the factors you load.
