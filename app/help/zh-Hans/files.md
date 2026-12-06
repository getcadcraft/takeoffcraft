---
title: TakeoffCraft 打开和保存的文件
summary: 输入 PDF，输出算量项目文件、电子表格和标记 PDF——各自包含什么、保存到哪里，以及在线、离线和不同浏览器之间有何变化。
keywords: 文件, 格式, pdf, takeoffcraft, takeoff.json, 项目文件, xlsx, csv, 标记 pdf, 下载, 保存, 打开, 离线
from: ba6be2e5
---

## 可打开的文件

| 文件 | 打开方式 | 说明 |
|---|---|---|
| PDF（`.pdf`） | {{ui:Open plans}}、{{key:Mod+O}}，或拖放到页面上 | 可一次打开多个。每一页成为一张图纸。 |
| 算量项目（`.takeoffcraft`，或旧版 `.takeoff.json`） | {{ui:Open takeoff}}，或拖放到页面上 | 你的分项、比例和标记。可与其 PDF 一起拖放。两种名称保存的内容相同；旧格式仍像以前一样打开。 |

拖放到页面上的其他文件会被跳过，状态栏会显示其名称。

- **受密码保护的 PDF** 无法打开：“（名称）受密码保护。请打开未受保护的副本。”
- **同一个 PDF 打开两次** 时只会打开一次：“（名称）已打开。” TakeoffCraft 通过内容而非文件名识别文件。
- **扫描版 PDF** 可以像其他 PDF 一样打开和测量；TakeoffCraft 不需要 PDF 中的文字。
- **大型图纸集**：每个 PDF 在打开时都会被完整读取（用于生成指纹），因此非常大的文件需要一点时间。缩略图会在你滚动时逐个绘制。

## 可保存的内容

{{ui:File}} 组中的 {{ui:Close}} 会关闭当前算量及其图纸，并返回起始页；若存在未保存的更改，会先询问。

每次保存都是一次下载。你的 PDF 不会被写回任何内容。

| 你选择 | 你得到 | 内容 |
|---|---|---|
| {{ui:Save takeoff}} | `(name).takeoffcraft` | 分项、组合、单价、图纸比例以及每个标记，按内容与每个 PDF 对应。不含 PDF 页面。 |
| {{ui:XLSX}} | `(name).xlsx` | 四个工作表：估算（含实时公式）、按图纸、标记、比例。 |
| {{ui:CSV}} | `(name).csv` | 以纯数值形式呈现的估算，每个分项和组件一行。 |
| {{ui:Marked PDF}} | `(PDF 名称) (takeoff).pdf` | 每个带有标记的已打开 PDF 的副本，页面上绘制了算量内容并附有图例。每个 PDF 一个文件。 |

文件名取自你在本算量中打开的第一个 PDF。目前没有重命名框：如需其他名称，请重命名下载的文件。

参见 [导出估算和标记 PDF](topic:export-estimate) 与 [导出列](topic:export-columns)。

## 下载文件保存的位置

浏览器会将下载文件保存在其通常的每个下载位置，通常是“下载”文件夹。可在 {{pick:mac=访达|windows=文件资源管理器|linux=文件管理器}} 中找到它。如果浏览器设置为每次都询问保存位置，它会询问你。

:::chromium
包含多个带标记 PDF 的 {{ui:Marked PDF}} 会同时下载多个文件。Chrome 和 Edge 可能会询问一次是否允许本站点下载多个文件。请选择“允许”。
:::

:::safari
除非你在 Safari 设置的“通用”下更改了下载位置，否则 Safari 会保存到“下载”文件夹。
:::

## 为什么项目文件与 PDF 是分开的

`.takeoffcraft` 文件只保存你的算量内容。它通过内容（每个文件的指纹）重新找到对应的 PDF，因此：

- 重命名或移动 PDF 没有影响。
- 被其他程序修改或重新保存过的 PDF 会被视为不同文件，即使文件名相同。
- 未打开的 PDF 上的标记仍会计入合计。

参见 [保存并重新打开算量](topic:save-and-reopen)。

## 在线与离线

无论在线还是离线，你的 PDF 和算量都不会离开你的计算机。网络连接只影响 TakeoffCraft 本身的加载。

要在无网络连接时工作，请先在联网时保存应用：

1. 在顶部的应用栏中选择 {{ui:Save for offline}}。
   保存时，按钮会计数显示“正在保存第 12 个，共 40 个”。
2. 等待 {{ui:Offline ready}} 出现。

保存 TakeoffCraft 会在你的浏览器中保留应用、本帮助、PDF 阅读器、{{ui:Marked PDF}} 所用的 PDF 写入器以及自动计数工作线程，约 6 MB。一旦显示 {{ui:Offline ready}}，一切都可以离线使用：打开 PDF、测量、{{ui:Auto count}}、{{ui:Save takeoff}}、{{ui:XLSX}}、{{ui:CSV}} 和 {{ui:Marked PDF}}。

| 按钮显示 | 含义 |
|---|---|
| {{ui:Save for offline}} | 尚未在此浏览器中保存。选择它即可保存。 |
| 正在保存 (n)/(m) | 正在保存。 |
| {{ui:Offline ready}} | 已保存。选择它可进行 {{ui:Save again (get the newest version)}} 或 {{ui:Remove the offline copy}}。 |
| {{ui:Could not save}} | 部分文件未能下载。请检查网络连接，然后再次选择它。 |
| {{ui:Offline not available}} | 此浏览器窗口无法保存离线副本（私密窗口和部分受管理的计算机会阻止此功能）。 |

更多内容，包括各浏览器中已保存副本的保留时长：[离线使用](common:offline)。

:::offline
你目前处于离线状态。如果应用栏显示 {{ui:Offline ready}}，则一切都可以使用。如果没有，则本标签页中尚未加载的部分（{{ui:Marked PDF}} 所用的 PDF 写入器、自动计数工作线程）现在无法加载，此时 {{ui:Marked PDF}} 会停止并显示“无法写入标记 PDF”。无论如何，你的算量都是安全的：{{ui:Save takeoff}}、{{ui:XLSX}} 和 {{ui:CSV}} 无需网络连接。在重新联网之前，请勿重新加载标签页。
:::

:::online
你当前处于在线状态。在进行现场勘查或出差之前，请选择 {{ui:Save for offline}} 并等待 {{ui:Offline ready}} 出现。
:::

## 电子表格

XLSX 保留实时公式，因此电子表格程序在打开文件时会重新计算估算，并在你于其中更改单价或损耗时保持结果正确。该工作簿已在 LibreOffice Calc 中检查，它将每个合计都重新计算到相同的分。尚未在 Excel 中打开过。

CSV 为带字节顺序标记（BOM）的纯数值，因此电子表格程序能正确读取 m² 等字符。

## 桌面端与云端

:::desktop
从 0.5 版起，桌面应用为 CadCraft Studio：TakeoffCraft 与其他七个应用一起安装在一个安装包中。没有单独的 TakeoffCraft 安装程序。
:::

云端保存尚不可用。请将你的 `.takeoffcraft` 文件与该工作的 PDF 放在一起，并像备份其他文件一样进行备份。参见 [文件存放位置](common:your-files)。
