---
title: Getting started with TakeoffCraft
summary: What TakeoffCraft does, where it runs, and your first measured and priced item from a PDF plan set.
section: start
order: 10
keywords: start, first takeoff, quick start, introduction, estimate, quantity takeoff, plan set, pdf, list of files, file list, CSV, spreadsheet, file register
---

TakeoffCraft measures plan sets, PDFs and DWG or DXF drawings, and turns the measurements into a priced estimate. You open the files (a drawing counts straight from its blocks: see [Open a DWG or DXF drawing](topic:open-a-drawing)), give each sheet a scale (a drawing brings its own), make **items** (a wall type, a floor finish, a fixture), and click on the sheets to take them off. Quantities, costs and the job total update as you go. You can export the estimate as a spreadsheet and a copy of the PDFs with your takeoff drawn in.

If you have done takeoff in other programs, read [Coming from other takeoff software](topic:coming-from) next. Some things work differently here.

## Where it runs

TakeoffCraft runs in your web browser. Open TakeoffCraft and the screen is ready at once; there is nothing to install.

- **Your PDFs stay on your computer.** They are opened by the browser and never uploaded. Saving is a download.
- It works in current Chrome, Edge, Firefox and Safari. See [Browsers and computers](common:browsers).
- It works with no internet connection once you choose {{ui:Save for offline}} in the app bar and it says {{ui:Offline ready}}. See [Working offline](common:offline).
- Cloud saving is not available yet. For a desktop app, TakeoffCraft comes in CadCraft Studio, with the other seven apps.

**Recent files on the start screen** appear as tiles with a small picture of each file as it looked at its last save; the two buttons beside {{ui:Recent files}} switch to a plain list and back. The pictures stay on this computer, are never sent anywhere, and go when you take a file off the list. {{ui:Add a description}} under a tile or row takes one line of your own words (up to 200 characters); it is kept with that file's entry on this computer only, not written into the file. Files are listed in Chrome, Edge and CadCraft Studio; where saving is a download, the picture goes to the file you opened. A picture is taken when you save the takeoff. Press Enter to keep a description, or Escape to leave it as it was. The start screen shows the six newest files and remembers for each app whether you chose tiles or the list. A file not saved since the pictures arrived shows a plain icon until its next save. In the lab build, {{ui:Sort}} beside the two view buttons puts the files shown in another order: {{ui:Last used}}, {{ui:Name (A to Z)}}, {{ui:Name (Z to A)}} or {{ui:Oldest first}} (numbers in names count as numbers). It changes the order only, never which files are shown; the choice is kept for this app on this computer, and {{ui:Save list}} keeps its own order (every file, newest first). A phone's short start card does not show it. In the lab build, {{ui:Find}} in the same heading narrows the list as you type: a file stays when every word you type is in its name, its folder or its description (capitals and accents do not matter), and the matching letters of the name are marked. It searches all the files of this app that the recent list keeps (up to the twenty), including those past the number shown, in the order {{ui:Sort}} chooses, and a line says how many match. {{key:Esc}} or the × button empties the box, and it starts empty after a reload. It does not look inside files, in the Documents panel or in your account. A phone's short start card does not show it. In the lab build, {{ui:Save list}} under the list saves recent-files.csv, a spreadsheet file with one line for each file of this app in the recent list: name, folder, size in bytes, last changed, last opened, last saved here and your description. It includes the files past those shown, up to the twenty the app keeps, so it is a list of recent files and not of every file in a folder. In a browser the file is downloaded and the folder column is empty; CadCraft Studio asks where to save it. A file saved as a download has no size. Text that a spreadsheet would run as a formula is kept as text, with an apostrophe in front. A phone's short start card does not show the button. Above it, **Open now** names the files open in this window (when there are two or more; a click goes to that one), and **Last session** brings back the files that were open when the app was last closed, with **Reopen all** and a button for each; the browser may ask to allow each file again, a file that is gone says so, and the list is offered once. **Clear the list** empties it too.

## Your first takeoff in ten steps

This walk-through measures one wall type and prices it. It takes a few minutes on any plan you have.

1. Choose {{ui:Open plans}} in the {{ui:File}} group of the toolbar (or press {{key:Mod+O}}), pick one or more PDFs, and choose Open. You can also drop the PDFs anywhere on the page.
   The sheets appear on the left and the first sheet opens in the middle.
2. Find the sheet's printed scale in its title block or under a drawing title.
3. Open the {{ui:Preset}} list in the {{ui:Scale}} group and pick that scale, for example `1/4" = 1'-0"`.
   The bar at the bottom of the sheet now says "Scale 1/4" = 1'-0"".
4. Choose {{ui:Check}} (or press {{key:D}}) and click the two ends of a dimension printed on the drawing.
   The readout in the status bar at the bottom left should match the printed dimension. If it does not, see [Set the scale](topic:set-the-scale).
5. In the {{ui:Items}} panel on the right, choose {{ui:New item}}, type a name like `Interior wall type A`, leave the type on {{ui:Linear (length)}}, and choose {{ui:Add}}.
6. Choose {{ui:Linear}} in the toolbar (or press {{key:L}}).
7. Click the start of a wall, then each corner along it. Double-click, press {{key:Enter}} or right-click to finish the run.
   The run is drawn in the item's color and its length appears next to the item.
8. In the item editor under {{ui:Items}}, type `9'-0"` in {{ui:Height}}, `0.85` in {{ui:Material $/LF}} and `1.20` in {{ui:Labor $/LF}}.
   The {{ui:Quantities}} table at the bottom shows the length, the extended material and labor, and the {{ui:Job total}}.
9. Choose {{ui:Save takeoff}} (or press {{key:Mod+S}}).
   Your browser downloads a `.takeoffcraft` file. It holds your items, scales and marks, and reopens on top of the same PDFs.
10. Open the {{ui:Export}} menu in the toolbar and choose {{ui:XLSX}} to download the estimate as a spreadsheet.

:::tip
Press {{key:Esc}} to stop whatever you are doing and go back to the {{ui:Select}} tool. {{key:Mod+Z}} undoes any change.
:::

In the lab build, {{ui:Tour of the screen}} goes over the tools, the sheet, the sheet list, Properties, Quantities, command search and Help, one at a time, on the layout you have. Open it from {{ui:Help}} or from the start card; a part your layout does not show is skipped.

In the lab build, a first start offers a short card: {{ui:Show me around}} opens it, and its second step, {{ui:Choose your layout}}, draws up to four screen layouts with the one in use selected. Pick one and the app changes at once; going on without a pick keeps what you have. The last step offers the {{ui:Tour of the screen}} for the layout you chose. The first thing you draw closes the card, and on a phone the layout step is left out.

## What to read next

- [The TakeoffCraft screen](topic:workspace) names every part of the window.
- [Start a takeoff and open a plan set](topic:open-plan-set) covers several PDFs and the sheets list.
- [Create takeoff items](topic:create-items) explains types, units, waste and rates.
- [Assemblies and formulas](topic:assemblies) turns one measurement into studs, sheets of board and more.
- [Keyboard and mouse](topic:keyboard) lists every key.
