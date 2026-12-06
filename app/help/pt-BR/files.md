---
title: Arquivos que o TakeoffCraft abre e salva
summary: PDFs de entrada, um arquivo de projeto de levantamento, planilhas e PDFs marcados de saída - o que cada um contém, para onde vai e o que muda online, offline e entre navegadores.
keywords: arquivos, formatos, pdf, takeoffcraft, takeoff.json, arquivo de projeto, xlsx, csv, pdf marcado, baixar, salvar, abrir, offline
from: ba6be2e5
---

## O que ele abre

| Arquivo | Como | Observações |
|---|---|---|
| PDF (`.pdf`) | {{ui:Abrir plantas}}, {{key:Mod+O}}, ou soltar na página | Vários de uma vez. Cada página vira uma folha. |
| Projeto de levantamento (`.takeoffcraft`, ou um `.takeoff.json` mais antigo) | {{ui:Abrir levantamento}}, ou soltar na página | Seus itens, escalas e marcações. Você pode soltá-lo junto com os PDFs dele. Os dois nomes guardam a mesma coisa; o mais antigo abre como sempre abriu. |

Outros arquivos soltos na página são ignorados, e a barra de status os nomeia.

- **PDFs protegidos por senha** não abrem: "(nome) está protegido por senha. Abra uma cópia sem proteção."
- **O mesmo PDF duas vezes** é aberto uma só vez: "(nome) já está aberto." O TakeoffCraft reconhece os arquivos pelo conteúdo, não pelo nome.
- **PDFs digitalizados** abrem e são medidos como qualquer outro; o TakeoffCraft não precisa do texto do PDF.
- **Conjuntos grandes de plantas**: cada PDF é lido por inteiro ao abrir (para gerar sua impressão digital), então um arquivo muito grande demora um pouco. As miniaturas são desenhadas uma por vez conforme você rola.

## O que ele salva

{{ui:Fechar}} no grupo {{ui:Arquivo}} fecha o levantamento aberto e as plantas dele e volta ao início, perguntando antes quando há alterações não salvas.

Cada salvamento é um download. Nada é gravado de volta nos seus PDFs.

| Você escolhe | Você recebe | O que contém |
|---|---|---|
| {{ui:Salvar levantamento}} | `(nome).takeoffcraft` | Itens, composições, taxas, escalas das folhas e cada marcação, ligada a cada PDF pelo conteúdo. Nenhuma página de PDF. |
| {{ui:XLSX}} | `(nome).xlsx` | Quatro planilhas: Estimate (com fórmulas dinâmicas), By sheet, Marks, Scales. |
| {{ui:CSV}} | `(nome).csv` | O orçamento como valores simples, uma linha por item e componente. |
| {{ui:PDF marcado}} | `(nome do PDF) (takeoff).pdf` | Uma cópia de cada PDF aberto que tenha marcações, com o levantamento desenhado nas páginas e uma legenda. Um arquivo por PDF. |

O nome é tirado do primeiro PDF que você abriu neste levantamento. Ainda não há uma caixa para renomear: renomeie o arquivo baixado se quiser outro nome.

Veja [Exportar o orçamento e um PDF marcado](topic:export-estimate) e [Colunas de exportação](topic:export-columns).

## Onde ficam os downloads

Seu navegador salva onde salva todo download, geralmente na pasta Downloads. Encontre-a em {{pick:mac=Finder|windows=Explorador de Arquivos|linux=seu gerenciador de arquivos}}. Se o seu navegador estiver configurado para perguntar onde salvar cada arquivo, ele vai perguntar.

:::chromium
{{ui:PDF marcado}} com vários PDFs marcados baixa vários arquivos de uma vez. O Chrome e o Edge podem perguntar uma vez se este site pode baixar vários arquivos. Escolha Permitir.
:::

:::safari
O Safari salva em Downloads, a menos que você tenha mudado o local de download em Ajustes do Safari, em Geral.
:::

## Por que o arquivo de projeto e os PDFs são separados

O arquivo `.takeoffcraft` guarda só o seu levantamento. Ele encontra os PDFs de novo pelo conteúdo (uma impressão digital de cada arquivo), então:

- Renomear ou mover um PDF não importa.
- Um PDF que foi alterado ou salvo de novo por outro programa conta como arquivo diferente, mesmo com o mesmo nome.
- Marcações em PDFs que não estão abertos ainda contam nos totais.

Veja [Salvar e reabrir um levantamento](topic:save-and-reopen).

## Online e offline

Seus PDFs e levantamentos nunca saem do seu computador, online ou offline. A conexão só importa para carregar o próprio TakeoffCraft.

Para trabalhar sem conexão, salve antes o aplicativo, enquanto estiver online:

1. Escolha {{ui:Salvar para uso off-line}} na barra do aplicativo, no topo.
   O botão conta, "Salvando 12 de 40", enquanto salva.
2. Aguarde {{ui:Pronto para uso off-line}}.

Salvar o TakeoffCraft mantém no navegador o aplicativo, esta ajuda, o leitor de PDF, o gravador de PDF usado por {{ui:PDF marcado}} e o processo de contagem automática, cerca de 6 MB. Quando ele disser {{ui:Pronto para uso off-line}}, tudo funciona offline: abrir PDFs, medir, {{ui:Contagem automática}}, {{ui:Salvar levantamento}}, {{ui:XLSX}}, {{ui:CSV}} e {{ui:PDF marcado}}.

| O botão diz | Significado |
|---|---|
| {{ui:Salvar para uso off-line}} | Ainda não salvo neste navegador. Escolha-o para salvar. |
| Salvando (n) de (m) | Salvando agora. |
| {{ui:Pronto para uso off-line}} | Salvo. Escolha-o para {{ui:Salvar de novo (obter a versão mais nova)}} ou {{ui:Remover a cópia off-line}}. |
| {{ui:Não foi possível salvar}} | Alguns arquivos não foram baixados. Verifique sua conexão e escolha-o de novo. |
| {{ui:Uso off-line indisponível}} | Esta janela do navegador não consegue manter uma cópia offline (janelas privadas e alguns computadores gerenciados bloqueiam isso). |

Mais, incluindo por quanto tempo uma cópia salva dura em cada navegador: [Trabalhar offline](common:offline).

:::offline
Você está offline. Se a barra do aplicativo mostrar {{ui:Pronto para uso off-line}}, tudo funciona. Se não mostrar, as partes que o TakeoffCraft ainda não carregou nesta aba (o gravador de PDF para {{ui:PDF marcado}}, o processo de contagem automática) não podem carregar agora, e {{ui:PDF marcado}} para com "Não foi possível gravar o PDF marcado". Seu levantamento está seguro de qualquer forma: {{ui:Salvar levantamento}}, {{ui:XLSX}} e {{ui:CSV}} não precisam de conexão. Não recarregue a aba até estar online de novo.
:::

:::online
Você está online. Antes de uma visita à obra ou um voo, escolha {{ui:Salvar para uso off-line}} e aguarde {{ui:Pronto para uso off-line}}.
:::

## Planilhas

O XLSX mantém fórmulas dinâmicas, então um programa de planilhas recalcula o orçamento ao abrir o arquivo e o mantém correto quando você muda uma taxa ou a perda ali. A pasta de trabalho foi verificada no LibreOffice Calc, que recalculou cada total até o mesmo centavo. Ainda não foi aberta no Excel.

O CSV são valores simples com marca de ordem de bytes (BOM), então os programas de planilha leem corretamente caracteres como m².

## Desktop e nuvem

:::desktop
A partir da 0.5, o aplicativo de desktop é o CadCraft Studio: TakeoffCraft e os outros sete aplicativos em uma só instalação. Não há um instalador separado do TakeoffCraft.
:::

O salvamento na nuvem ainda não está disponível. Mantenha seus arquivos `.takeoffcraft` junto com os PDFs da obra e faça cópias de segurança como de qualquer outro arquivo. Veja [Onde seus arquivos ficam](common:your-files).
