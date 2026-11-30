---
title: 在 TakeoffCraft 中使用 AI 助手
summary: 让你自己的 AI 助手或脚本读取算量的工程量和估价、添加分项和标记、在 DWG 或 DXF 上计数和测量，并导出：权限、通过 CadCraft Studio 连接，以及活动日志。
keywords: ai, 助手, 代理, mcp, 模型上下文协议, 脚本, 自动化, 工程量, 估价, 权限, 断开, 活动
from: 297d4146
---

## 你将学到的

如何让 AI 助手（或你编写的脚本）与 TakeoffCraft 协同工作，以及如何决定它可以操作哪些内容。

TakeoffCraft **没有自己的 AI**，也不会向任何地方发送任何内容。你需自备助手：任何支持模型上下文协议（MCP）的程序均可。TakeoffCraft 仅向其提供工具，由你选择提供哪些。

## 启用

1. 打开 {{ui:设置}}（应用栏中的齿轮，或 {{key:Mod+,}}），进入 {{ui:TakeoffCraft}} 选项卡。
2. 在 {{ui:助手}} 下，勾选 **允许 AI 助手和脚本使用 TakeoffCraft**。在你勾选之前，它一直关闭。
3. 选择它可以执行的操作：**读取** 默认已勾选；仅在需要时才勾选 **编辑**、**保存** 或 **导出**。

未勾选的权限所对应的工具不会提供给助手；如果助手仍然请求其中某个工具，TakeoffCraft 会拒绝并将其记入活动日志。关闭此开关会立即结束所有连接；{{ui:重置 TakeoffCraft 设置}} 也会将其关闭。

## 连接你的助手

助手通过你计算机上的 **CadCraft Studio** 连接：Studio 运行一个小型服务器，仅本机可以访问，并由 Studio 每次启动时生成的令牌保护。在 Studio 中，选择 {{ui:连接助手}}，并将地址和令牌复制到你的助手中（Studio 会显示需要粘贴的确切设置）。切勿分享该令牌。

:::note
浏览器标签页无法为助手打开连接：在浏览器应用中，此开关无效，直到你使用计算机上的 CadCraft Studio。
:::

## 由你掌控

- **每个更改都是一步撤销**，并以助手的名称标注（例如“助手：…”）。{{key:Mod+Z}} 会将助手的最后一次更改整体撤回。
- **你能知道何时已有连接。** 应用栏中的一个按钮会在连接时显示助手的名称；点击它可查看其可执行的操作，或 **断开连接**。
- **活动。** {{ui:设置}} › {{ui:TakeoffCraft}} › {{ui:助手}} › {{ui:活动}} 列出每次调用：时间、工具、已完成或被拒绝。{{ui:保存日志}} 保存一份副本。

## 助手可以请求的内容

| 工具 | 权限 | 作用 |
|---|---|---|
| `app_info`、`sheets_list` | 读取 | 已打开的算量、其 PDF 和图纸，每张图纸的比例和标记 |
| `items_list` | 读取 | 分项及其单位、单价和组合公式 |
| `takeoff_quantities` | 读取 | 按分项或按图纸的工程量；无比例图纸上的标记会被列出，从不计为零 |
| `takeoff_estimate` | 读取 | TakeoffCraft 计算的带价格估价及其总计 |
| `takeoff_export` | 导出 | TakeoffCraft 自身的 CSV 或 XLSX 导出 |
| `items_add` | 编辑 | 添加分项及其单位、单价和损耗 |
| `marks_add` | 编辑 | 在图纸上测量线段、面积和计数。长度和面积仅在有比例的图纸上测量，从不在无比例的图纸上测量 |
| `cad_sheets`、`cad_catalog`、`cad_count` | 读取 | 对于你打开的 DWG 或 DXF：其图纸及比例、可计数的内容（块、图层和类型、文字），以及精确计数，即 {{ui:CAD 计数}} 所做的（[从图形计数](topic:count-from-a-drawing)） |
| `cad_count_add` | 编辑 | 在图形中计数，并在一步内为每个找到的对象放置一个计数标记；再次计数时只添加新增的 |
| `cad_measure` | 编辑 | 根据图形自身的线、圆弧、多段线和填充来测量线性或面积分项，即 {{ui:测量图形}} 所做的（[从图形测量](topic:measure-from-a-drawing)）；仅在有比例的图纸上 |
| `usd_export` | 导出 | 将已设比例图纸的测量线段、面积和计数导出为 USD（`.usdz`、`.usda` 或 `.usdc`）格式的 3D 核对模型，即 3D 核对视图中的 {{ui:USD 包（.usdz）}} 所写入的内容（[将 3D 核对视图导出为 USD](topic:usd)） |

勾选 **编辑** 后，助手可添加分项和标记（每次调用为一步撤销）；它无法移动、更改或删除已有的标记。

无需打开 TakeoffCraft 也可获得相同的工程量和估价：CadCraft MCP 服务器会在你指定的文件夹中打开 `.takeoffcraft` 文件（或较早的 `.takeoff.json`）（`takeoff_open`、`takeoff_quantities`、`takeoff_estimate`、`takeoff_export`），而 `cadcraft info Job.takeoff.json` 会在命令行中输出它们。它还可以将 DWG 或 DXF 作为新算量在其图纸上打开（按 TakeoffCraft 缩放它们的方式从图形缩放），使用相同的 `cad_*` 工具进行计数和测量，添加分项并保存算量（`takeoff_save`）；`cadcraft count plan.dwg --block SHELF-18X48 --sheet K-101` 则从命令行计数。

## 出现问题时

- **助手看不到 TakeoffCraft 工具：** 请检查此窗口中的开关是否已开启，以及该窗口是否已在 Studio 中打开。
- **“需要导出权限”：** 在 {{ui:助手}} 下勾选 **导出**，然后再次请求。
- **“401”或“token”错误：** 令牌已更改（Studio 重新启动，或 {{ui:新令牌}}）。请将新令牌复制到助手的设置中。

## 另请参阅

- [AI 助手使用示例](common:assistants-recipes)：带有所调用工具的实际示例。
