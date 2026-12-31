---
title: Bring a tag schedule in as quantities
summary: A tag schedule exported from the building model (CSV) becomes typed quantities in the takeoff, one per tag, so the model's counts and areas sit beside what you measured.
section: tasks
order: 77
keywords: tags, tag schedule, building model, bimcraft, ifc, quantities, csv, schedule, import, typed quantity
---

{{ui:Tags}} on the toolbar brings in a tag schedule that BimCraft saved as a CSV file. Each distinct tag becomes a typed quantity, the same kind CivilCraft's cut and fill become.

1. In BimCraft, make the tag schedule you want and save it as CSV.
2. Choose {{ui:Tags}} and pick the file.
3. Say which column names the line ({{ui:Name the line by}}, usually the tag) and which holds the number ({{ui:Quantity from}}). With {{ui:Count the rows}} each row counts as one.
4. Choose the unit. A length in millimeters becomes meters with {{ui:Multiply by}} 0.001.
5. {{ui:Add the quantities}}.

Rows with the same tag are added together. Tags are the same when they differ only in capitals or in extra spaces. Any other difference, in any script, makes another tag: `W-1`, `W.1` and `W 1` are three quantities, and `+3.00` and `-3.00` are two. Rows with no tag are added together in one quantity named "—".

A cell that is not a number is left out and counted in the summary. A few of them do not change where the dialog starts: a column named count, quantity, area, length or volume is offered when at least half of its filled-in cells are numbers. A column named only "Area" can also list places, so when some of its cells are not numbers, a complete count or quantity column is offered instead. With fewer than half, the dialog starts with {{ui:Count the rows}} and names the columns that read like a quantity. If one of them holds the numbers, choose it and check the unit: otherwise each row counts as 1.

One schedule brings in at most 500 tags, those with the largest quantities, from its first 100,000 rows. If it holds more, the dialog and the status line say how many were left out. To bring in every tag, split the schedule into files with different names and bring those in instead of the whole schedule.

Bringing the same schedule again updates the quantities you already have instead of adding more; their names, rates and waste stay yours. The dialog starts with the columns, the unit and the multiplier you used the last time, if the file still has those columns. For a schedule that came in with an earlier version, which did not keep them, it starts with the columns that fit the quantities you have. When the rows were counted because no column had enough numbers yet, it offers the column once they are filled in.

A schedule is known by its file name. When some of its tags are already in the takeoff from a file with another name (a browser saves a second download as `doors (1).csv`), the dialog asks before anything is added. Under {{ui:This schedule is}}, choose the earlier schedule to update its quantities. Choose {{ui:Another schedule: add its quantities as well}} only when both count, for example the doors of two levels.

A tag that is no longer in the schedule, or has no number in it now, keeps its old quantity. The dialog and the status line name these tags: delete their items yourself if the design dropped them.

## Good to know

A typed quantity is not measured on a sheet, so it has no marks. Nothing is sent anywhere; the file is read here. The item says which file it came from and how many rows it adds up.

An earlier version added a schedule a second time without asking when its file had another name. If a takeoff has the same tags twice, look at which file each item came from, and delete the items of one of the two.

In a takeoff saved with an earlier version, one quantity can hold different tags added together: tags that differ only in punctuation or accents, long tags that differ only at the end, or any tags not written in Latin letters. Bring the schedule in again, with the same file name, to take them apart. The quantity goes on as the tag it is named after and keeps its rates and waste. The other tags come in as new quantities with no rates yet. If no tag in the schedule has its name, because you renamed it or the tag is gone, it goes on as the one of its tags with the largest quantity: check its name and rates. The dialog names the quantities that may hold several tags. From then on, bring the schedule in with this version or a newer one, because an earlier version would add every tag a second time.
