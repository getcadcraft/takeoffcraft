---
title: Bring in quantities from an IFC 4.3 file
summary: Open an IFC 4.3 file of a road, railway, bridge or earthworks and get a count per class, with the lengths, areas and volumes the file states, as typed quantities.
section: tasks
order: 13
keywords: ifc, ifc4x3, ifc 4.3, road, railway, bridge, pavement, kerb, course, earthworks, bearing, infrastructure, quantities, bim, civil, typed quantities, curb
---

An IFC 4.3 file can hold roads, railways, bridges, marine works and the parts they are made of: pavements, courses, curbs, rails, earthworks, bearings, piles and more. TakeoffCraft reads those and turns them into typed quantities you can price.

## Open the file

1. Choose {{ui:Open plans}} in the {{ui:File}} group, or press {{key:Mod+O}}.
2. Select the IFC file (you can select it with PDFs), or drop it on TakeoffCraft.

One typed quantity is made for each class and predefined type, for example "Pavement (flexible): count", and, when the file states them, "length" in m, "area" in m² and "volume" in m³. The note on each item says how many elements were counted and how many stated no quantity. Opening a newer file of the same name updates those quantities instead of adding more.

The volume is the one the file calls `NetVolume`, else `GrossVolume`, else `Volume`. The area is the net surface, footprint, element or side area (`NetSurfaceArea`, `NetFootprintArea`, `NetArea`, `NetSideArea`), else the gross one. An area or volume with any other name does not become an item, because only you know if it is the one you price: an earthworks cut, for example, can state an `UndisturbedVolume` and a `LooseVolume`.

## Quantities to check

When the file states something that is not in an item, a list opens after the import:

- Areas and volumes with other names, with their totals. To price one, make a [typed quantity](topic:create-items#typed-quantities-no-drawing) in m² or m³ and type its total.
- Quantities of a part of an element, such as one layer of a pavement. Their amount may already be in the total of the whole element, so check before you add it.
- `CrossSectionArea`, the size of a section. It is not added up, because the sum over several elements is not an area you can price.
- A quantity in a unit that TakeoffCraft cannot read. Its amount is left out, not guessed.
- A name that one element states more than once with different amounts. The first amount is used, and the list shows both.
- Items from an earlier opening of the file that it has no quantity for now. They keep their old quantity.

## What it does not do

- It reads the quantity sets (IfcElementQuantity) the file carries. It does not measure the 3D shapes, so an element with no quantity set is counted but adds no length, area or volume.
- Only the infrastructure classes of IFC 4.3 are read. A building file (walls, doors, slabs) is not turned into quantities here; a file that is not IFC 4.3 says so and brings nothing in.
- The units are the file's own, converted to m, m² and m³. A quantity that names its own unit is read in that unit, any other in the project's.
