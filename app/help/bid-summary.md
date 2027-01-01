---
title: Bid summary and proposal
summary: Add labor burden, sales tax, overhead, profit and bond to the estimate, write inclusions and exclusions, and download a proposal PDF to send.
section: tasks
order: 101
keywords: bid, labor burden, burden, payroll, proposal, quote, overhead, profit, markup, margin, sales tax, bond, inclusions, exclusions, terms, signature, client, price
---

The estimate prices what you took off. The **bid summary** turns it into a price: it adds sales tax, overhead, profit and bond, and makes a **proposal PDF** with your inclusions and exclusions.

Open it from {{ui:Export}} › {{ui:Bid summary & proposal…}}. Everything in it is saved with the takeoff, and each change can be undone.

## The markups

Type a percent in any of the five (leave the others at 0). They are worked out in this order, each on what is above it:

| Line | Worked out as |
|---|---|
| Material, Labor | The estimate's totals (the base bid when the takeoff has [alternates](topic:bid-areas#alternates-base-bid-plus-adds-and-deducts)). |
| Labor burden | Burden % × labor: payroll taxes, insurance and benefits on your crews' wages. |
| **Cost** | Material + labor + labor burden. |
| Sales tax on material | Tax % × material. |
| Overhead | Overhead % × (cost + tax). |
| Profit | Profit % × (cost + tax + overhead). |
| Bond | Bond % × everything above. |
| **Bid** | The sum of the lines. |

A percent can have up to four decimals: a sales tax of 8.875% is worked out as 8.875%. If you type more, the percent is rounded to four, the box shows the rounded percent, and a message says so.

Each line is rounded to the cent. The workbook shows the same lines under the Estimate worksheet's total, with live formulas. The summary updates as you type: {{key:Enter}} takes a percent. Each alternate is shown with the same markups on its own cost, so the owner sees what taking it really changes.

## The proposal

Fill in what the proposal should say:

- **Project** (the takeoff's name when empty), **To** (the client) and **From** (your company).
- **Inclusions** and **Exclusions**: one per line; a leading dash or bullet is fine.
- **Terms**: free text, such as "Valid for 30 days."
- **List the items and quantities**: the scope, item by item, with quantities and no prices. [Typed quantities](topic:create-items#typed-quantities-no-drawing) and counts that came from a file are in it like what you measured. Untick it for a lump-sum proposal.

**Project** holds up to 200 characters, **To** and **From** 400 each, and **Inclusions**, **Exclusions** and **Terms** 4,000 each. A longer text is never cut: a message under the box says how long it is, and until you shorten it, it is not saved and no proposal is made. Send longer conditions as a document of their own, and name it under **Terms**.

Choose {{ui:Proposal PDF}}. The PDF (`<takeoff> - proposal.pdf`) has the date, the price block with each markup and the bid, the alternates, the scope, the inclusions and exclusions, the terms, and lines to sign and date. If some quantities could not be measured (a sheet without a scale), it says so under the price.

## In the exports

Once the takeoff has a bid summary, the CSV ends with it and the workbook gets a **Bid summary** sheet, with each line, its percent and its amount. The workbook's percent cells hold the exact percent and show two decimals, so a percent with more is also written after the line's name. See [Export the estimate](topic:export-estimate).

## In older versions

TakeoffCraft 0.17 and earlier cut a proposal text that was too long without saying so: if the **Terms** of a takeoff saved there stop in the middle of a sentence, type the rest again. Their **Scope** leaves out typed quantities and counts that came from a file.

They also keep two decimals of a percent. A takeoff with a sales tax of 8.875% opens there with 8.88%, so its bid is a little different, and a takeoff saved there keeps 8.88%. Percents with up to two decimals are the same in every version.
