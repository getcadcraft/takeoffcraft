---
title: What's new in 0.15.1
summary: Tour of the screen, first start with live layout previews, assistants that press buttons, and everything since 0.13 in one place; then the newest lab work.
section: start
order: 5
keywords: whats new, what's new, 0.15.1, 0.15, 0.14.2, 0.14, 0.13, release notes, changelog, changes, version, new features, tour of the screen, first start, assistants, recent files, layer colored handles, rail, focus, notebook, white label, quantity changes, hand over, ifc, lua, search settings, report a problem
---

This is what changed in TakeoffCraft from 0.13 to 0.15.1, newest first, and then what is new in the lab since. Earlier notes: What's new in 0.12.1 (earlier).

## In the lab build (0.16)
- **A library folder for My objects.** Keep your own objects as files in a folder you choose, with no sign-in; a shared or synced folder carries them to your other computers. See [Your own objects](topic:my-objects).
- **Several assistant calls at once.** A connected assistant can send up to 50 independent tool calls in one request; each is checked, answered and undone on its own. See [Assistants](topic:use-with-ai-assistants#several-calls-at-once-in-the-lab).
- **Keys as a text file.** TakeoffCraft: {{ui:Settings}} › {{ui:TakeoffCraft}} › {{ui:Menus, keys and mouse}} has {{ui:Save keys as text}} and {{ui:Read keys from text}}: one `key = command` a line, refused lines named by number.
- **Charts and graphs in the Python notebook.** With the Python add-on, a table under a cell can be shown as a {{ui:Line}}, {{ui:Bar}}, {{ui:Scatter}} or {{ui:Pie}} chart, {{ui:Show as graph}} draws a code cell's steps and the names passed between them, and Ask cells can be answered by a model server on your own computer (the Your own AI key add-on).
- **Ask cells in the Python notebook.** With the Python add-on, an {{ui:Ask}} cell puts a question to your assistant and keeps the answer under it, with the project summary if you tick it, and {{ui:Insert project summary}} adds the units, counts and names of the open file as a text cell.
- **Sort your recent files.** {{ui:Sort}} under {{ui:Recent files}} on the start screen orders them by last use, by name either way, or oldest first. See [Get started](topic:getting-started).
- **Find a recent file.** {{ui:Find}} under {{ui:Recent files}} on the start screen narrows the list by name, folder or description, and looks through every file the list keeps, not only those shown. See [Get started](topic:getting-started).
- **Say what kind of report it is, and attach the log and a copy of the file.** {{ui:Report a problem}} (in {{ui:About}}) has three choices above the text, {{ui:A problem}}, {{ui:An idea}} and {{ui:A question}}, and two boxes you tick: {{ui:Attach the activity log}} (with {{ui:See what is sent}}) and {{ui:Attach a copy of the open file}} (your open takeoff file, with its size). They travel in one zip that only our staff see, kept 14 days; nothing is sent until {{ui:Send}}.
- **Interface size: Automatic.** {{ui:Settings}} › {{ui:General}} › {{ui:Interface size}} has a new last entry, {{ui:Automatic}}: the bars, panels, dialogs and the touch toolbar take a size from the width of your display (90 % on a 13 inch laptop, 100 % on a 1920 monitor, 120 % from 2400 points, 130 % from 3200), a line under the list says which, and the size follows when you move the window to another screen. A size you chose before is never changed. Every app follows the choice.

- **Assistant suggestions you have not decided are kept** in this browser and offered again when you open the file: **Bring back** or **Discard**. A file never saved keeps none. See [Let it only suggest](topic:use-with-ai-assistants).
- **An assistant or script can work the window itself: list and press buttons, run commands, type answers and take a picture of the window.** It is off until you tick **Press buttons and take pictures of the window** under Assistants in Settings. See [Use TakeoffCraft with an assistant](topic:use-with-ai-assistants).

## New in 0.15.1

- **Tour of the screen:** Help and the start card walk you around the screen, following the layout you use.
- **First start:** choose a layout from live previews, then the tour of the screen is offered once.
- **Assistants:** an AI connect button that copies the server settings; a connected assistant can take a picture of the window and press its buttons by name; suggestions still waiting are kept and offered again when you reopen the file.
- **Start screen:** Save list saves your recent files as a spreadsheet file.
- **Add-on updates** download only the files that changed.
- **Fixes:** a dialog saved on a big screen is shown whole on a smaller one; a smaller start card on phones; a device seen as a game controller no longer pans the view on its own.
- **CadCraft Studio on Android:** the apps no longer close right after the splash screen on an updated system web view.

## New in 0.15

- **Layer-colored selection handles.** In Settings › Global, on by default and kept with your account: selection handles take the layer color of the object. Turn it off to keep the app's own handle color. See [Settings](topic:settings).
- **Layouts Rail and Focus.** Rail is one icon rail with fly-out tool sets; Focus is a near-empty screen with a tool wheel.
- **Python Notebook.** Text and code cells run one at a time and are saved to a notebook file.
- **Start screens** show recent files as tiles with a small picture and a one-line description of your own.
- **Help › What's new** shows every released version newer than yours, newest first, up to 12.
- **Working cards** can be tucked into one status pill: Hide on the card, then list, Stop or Show from the pill.
- **White Label.** A paid license holder's own name beside the app name in the header of Studio and all eight apps, set in Account › Purchases on the website. See [White Label](topic:white-label).
- **Drafting is now an add-on.** Add the layout.drafting add-on from the Library and it shows in the layout list.

## New in 0.14.2

- **Review:** Accept all for the marks to check, once you have looked them over.
- **Quantity changes:** a panel beside the drawing that you can drag aside.
- **Count blocks:** legend symbols are no longer counted as items.
- **Report a problem** is a button beside Help and Settings.
- **Account sync** (Settings › Global, under Account): signed in, your settings, swatches, palettes and material sets follow you to every device and app, with history and backups.
- **Add-ons** that come with the apps now speak every interface language (machine drafts).

## New in 0.14

- **Quantity changes.** See what each item measured before and after a revision, with the difference in its unit, in percent and in money, and save it as CSV, XLSX or a PDF page; it also compares two saved takeoff files. See [Compare revisions](topic:compare-revisions).
- **Hand over.** Save a signed-off takeoff as a sealed copy that opens read only, with a list of what was reviewed. See [Sign off the estimate](topic:sign-off-the-estimate).
- **IFC in Open plans.** Open plans takes an IFC model and counts its objects by name. See [Open an IFC file](topic:open-an-ifc-file).
- **Lua scripts.** A Language choice in the scripting panel puts Lua 5.4 beside Python.
- **A tone when a long job ends.** Turn it on in Settings to hear a short tone when a long job finishes. See [Settings](topic:settings).
- **One set of icons.** Every toolbar, ribbon and menu shows the final tool drawings, in the browser and in Studio.

## New in 0.13

- **Search in Settings.** Type in the Search settings box at the top of Settings. See [Settings](topic:settings).
- **Report a problem with a picture.** About has a form that can carry a picture of the window or the sheet with arrows, boxes and text on it.
