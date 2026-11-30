---
title: What's new in 0.11 (earlier)
summary: Take quantities off a building model (IFC), check the takeoff in 3D where a click finds the row, each PDF page's size and paper name, and buildings per parcel from Land records.
section: start
order: 7
keywords: whats new 0.11, earlier release, whats new, what's new, 0.11, release notes, changelog, changes, version, new features, model takeoff, ifc, building model, quantities, 3d, check in 3d, click an element, find its row, page size, paper name, ansi, arch, a series, mixed set, land records, buildings per parcel, footprint, floor area, coverage, measure readouts, square feet, meters, path tool, esc, cancel, dock, interface style, icons, theme
---

This is what changed in TakeoffCraft in CadCraft Studio 0.11, compared with 0.10. The big part is model takeoff: TakeoffCraft is no longer 2D only.

## New

- **Model takeoff.** Take quantities off a building model (IFC), grouped by category, type, level or material, and add them to the takeoff. See [Take quantities off a building model](topic:model-takeoff).
- **See it in 3D.** The model shows in a 3D view, and a click on an element finds its row. See [Check the takeoff in 3D](topic:check-in-3d).
- **Page sizes and paper names.** Each PDF page shows its size in mm or inches and its paper name (A, B and C series, ANSI, ARCH), with a list by size for a mixed set. See [Page sizes and paper names](topic:page-sizes-and-paper-names).
- **Buildings per parcel.** With the Land records add-on in CivilCraft, each parcel's footprint, floor area, coverage and ratio come in as a takeoff.

## Fixed

- Live measure readouts said square feet while lengths showed in meters.
- The Path tool: Esc and the touch bar Cancel cleared the selection instead of the staged path.

## In every app

- **One dock manager.** A ribbon set becomes a palette and back, and any tool group docks to an edge of the sheet, tabs, floats or takes its own window. See [Dock a group of tools beside the drawing, and bring your windows back](common:dock-tool-groups).
- **Arrange by dragging** and save it as your own layout, and each app keeps its own layout. See [Arrange your own layout and save your setups](common:layout-own).
- **Interface style** is the one name in {{ui:Settings}} for the choice of arrangement. See [Pick an interface style](common:interface-styles).
- **The command line** can sit in the status strip, float, take its own window or hide.
- **One set of icons** in every layout, and **sun and moon** buttons for the light and dark theme. See [One set of icons in every layout](common:icons-one-set) and [Light and dark: the sun and the moon](common:theme-light-dark).
- A menu or pop-up no longer falls off an edge of its panel or the window.

## Said plainly

- Model takeoff reads IFC. Reading a project file from another program is not in this release.
- The new tools were checked by automated tests in a browser, not yet by a person on a real project.
- Languages beyond English are machine drafts, and some words new in 0.11 are still English only.

For the version before this one, see [What's new in 0.10](topic:whats-new-0-10).
