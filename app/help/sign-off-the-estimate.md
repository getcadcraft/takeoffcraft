---
title: Missing rates and signing the estimate off
summary: See which lines of the estimate have a quantity and no rate, sign the estimate off under your name so the file records who, when and what total, and click a figure to select the marks it came from.
section: tasks
order: 46
keywords: estimate, sign off, sign-off, signed, approve, approval, missing rate, no rate, unpriced, rate, total, quantity surveyor, record, audit, select marks, figure, trace
---

## What you'll do

Check that every line of the estimate is priced, then put your name to it. The takeoff file records who signed, when, and for what total.

## Lines with no rate

In **Quantities › By item**, a line that has a quantity and no material or labor rate carries **no rate**, and the bar above the table says how many there are. Such a line adds nothing to the total. An item with no rate of its own is not flagged when one of its components is priced: an assembly is priced through its parts. The exported estimate says **No rate** in the Notes column of each such line and counts them.

## Sign the estimate off

1. Click **Sign off the estimate** above the Quantities table.
2. The dialog states the total you are signing and lists the lines with no rate. Type your name and, if you like, your role.
3. Click **Sign off**. The bar now reads "Signed off by … on …" with the total. Save the takeoff to keep it in the file.

The sign-off belongs to the figures you signed. Any later change to a quantity, a rate or a line clears it, and TakeoffCraft tells you. Undo brings back the estimate you signed, and its sign-off with it. Renaming a line is not a change of a figure. **Remove the sign-off** takes it away.

A takeoff file that was edited outside TakeoffCraft after it was signed opens without the sign-off, with a note saying so. So does one that was signed in version 0.17 or earlier with an amount that came out a cent or more too high, as [large amounts](topic:entry-formats) could: check the total and sign it off again. The exported estimate (CSV and XLSX) names the sign-off under the totals.

Only a person signs. An AI assistant can read whether the estimate is signed off and which rates are missing; it has no way to sign.

## Hand the takeoff over

When the estimate is signed off, choose {{ui:Hand over}} next to the sign-off. If it is not signed off, the dialog says to sign off first.

The dialog lists what was reviewed: how many marks were seen, how many lines have no rate, and how many pages have no marks. A mark counts as seen when you reach it with {{ui:Next mark to check}} (which steps through marks flagged for review and marks nobody has looked at yet); a mark whose points or cut-outs are changed later is unseen again. The list is not a gate: you can hand over anyway, and the counts are written into the file.

{{ui:Save the handover file}} writes a copy of the takeoff with who handed it over, when, the sign-off, the review counts and a seal. The seal is the print of the figures the sign-off covers. Tick {{ui:Also save the PDF with the takeoff inside}} to get the PDF as well. Your own takeoff stays as it is, editable.

When someone opens the copy, a bar says "Handed over by … on …, read only". Every change to the takeoff is refused with one message. You can still view, filter, measure to check a dimension (the measurement is not kept), export and print. Autosave and Save do not write over it. If a figure was changed outside TakeoffCraft after the handover, the bar adds "Changed outside TakeoffCraft after it was handed over", and the file still opens read only. A copy handed over from version 0.17 or earlier with an amount that came out too high there says this too, although nobody changed it.

{{ui:Make a working copy}} turns it into a new takeoff with everything in it and no sign-off. The file keeps a line "From the handover of … on …".

An AI assistant can read whether a takeoff was handed over; it cannot hand over. An older TakeoffCraft ignores the handover and opens the file as an ordinary takeoff, with no read-only bar.

## Click a figure to see where it came from

Click a quantity or an amount of a line to select the marks it was measured from. When they are on another sheet, that sheet opens. Click a figure of the **Job total** line to select every mark on the sheet. A typed quantity has no marks.

## Good to know

- The sign-off records a name as typed. It is a record in the file, not an electronic signature.
- With bid packages awarded to subcontractors or alternates in the takeoff, the total signed is the base bid shown as **Job total**.
