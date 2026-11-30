---
title: Arquivos que o TakeoffCraft abre e salva
summary: PDFs na entrada, um arquivo de projeto de levantamento, planilhas e PDFs marcados na saída — o que cada um contém, para onde vai e o que muda online, offline e entre navegadores.
keywords: arquivos, formatos, pdf, takeoffcraft, takeoff.json, arquivo de projeto, xlsx, csv, pdf marcado, download, salvar, abrir, offline
from: d3bc667d
---

## O que ele abre

| Arquivo | Como | Observações |
|---|---|---|
| PDF (`.pdf`) | {{ui:Abrir plantas}}, {{key:Mod+O}}, ou solte na página | Vários de uma vez. Cada página vira uma folha. |
| Projeto de levantamento (`.takeoffcraft`, ou um `.takeoff.json` mais antigo) | {{ui:Abrir levantamento}}, ou solte na página | Seus itens, escalas e marcas. Você pode soltá-lo junto com os seus PDFs. Os dois nomes guardam a mesma coisa; o mais antigo abre como sempre abriu. |

Outros arquivos soltos na página são ignorados, e a barra de status os informa.

- **PDFs protegidos por senha** não abrem: "(name) está protegido por senha. Abra uma cópia sem proteção."
- **O mesmo PDF duas vezes** é aberto uma só vez: "(name) já está aberto." O TakeoffCraft reconhece os arquivos pelo conteúdo, não pelo nome.
- **PDFs escaneados** abrem e são medidos como os outros; o TakeoffCraft não precisa do texto do PDF.
- **Conjuntos grandes de plantas**: cada PDF é lido por inteiro ao abrir (para gerar sua impressão digital), então um arquivo muito grande demora um pouco. As miniaturas são desenhadas uma por vez conforme você rola.

## O que ele salva

Cada salvamento é um download. Nada é gravado de volta nos seus PDFs.

| Você escolhe | Você recebe | O que contém |
|---|---|---|
| {{ui:Salvar levantamento}} | `(name).takeoffcraft` | Itens, composições, preços unitários, escalas das folhas e todas as marcas, vinculados a cada PDF pelo seu conteúdo. Nenhuma página de PDF. |
| {{ui:XLSX}} | `(name).xlsx` | Quatro planilhas: Orçamento (com fórmulas ativas), Por folha, Marcas, Escalas. |
| {{ui:CSV}} | `(name).csv` | O orçamento como valores simples, uma linha por item e componente. |
| {{ui:PDF marcado}} | `(PDF name) (takeoff).pdf` | Uma cópia de cada PDF aberto que tenha marcas, com o levantamento desenhado nas suas páginas e uma legenda. Um arquivo por PDF. |

O nome vem do primeiro PDF que você abriu neste levantamento. Ainda não há uma caixa para renomear: renomeie o arquivo baixado se quiser outro nome.

Veja [Exportar o orçamento e um PDF marcado](topic:export-estimate) e [Colunas de exportação](topic:export-columns).

## Onde ficam os downloads

O navegador os salva onde salva todo download, geralmente na pasta Downloads. Encontre-a no {{pick:mac=Finder|windows=Explorador de Arquivos|linux=seu gerenciador de arquivos}}. Se o seu navegador estiver configurado para perguntar onde salvar cada arquivo, ele perguntará.

:::chromium
{{ui:PDF marcado}} com vários PDFs marcados baixa vários arquivos de uma vez. O Chrome e o Edge podem perguntar uma vez se este site pode baixar vários arquivos. Escolha Permitir.
:::

:::safari
O Safari salva em Downloads, a menos que você tenha alterado o local de download nas Configurações do Safari, em Geral.
:::

## Por que o arquivo de projeto e os PDFs são separados

O arquivo `.takeoffcraft` guarda somente o seu levantamento. Ele encontra os PDFs de novo pelo conteúdo (uma impressão digital de cada arquivo), então:

- Renomear ou mover um PDF não importa.
- Um PDF que foi alterado ou salvo de novo por outro programa conta como um arquivo diferente, mesmo com o mesmo nome.
- Marcas em PDFs que não estão abertos continuam contando nos totais.

Veja [Salvar e reabrir um levantamento](topic:save-and-reopen).

## Online e offline

Seus PDFs e levantamentos nunca saem do seu computador, online ou offline. A conexão importa apenas para carregar o próprio TakeoffCraft.

Para trabalhar sem conexão, salve o aplicativo antes, enquanto estiver online:

1. Escolha {{ui:Salvar para uso off-line}} na barra do aplicativo, no topo.
   O botão conta, "Salvando 12 de 40", enquanto salva.
2. Aguarde {{ui:Pronto para uso off-line}}.

Salvar o TakeoffCraft mantém no seu navegador o aplicativo, esta ajuda, o leitor de PDF, o gravador de PDF usado por {{ui:PDF marcado}} e o worker da contagem automática, cerca de 6 MB. Quando ele disser {{ui:Pronto para uso off-line}}, tudo funciona offline: abrir PDFs, medir, {{ui:Contagem automática}}, {{ui:Salvar levantamento}}, {{ui:XLSX}}, {{ui:CSV}} e {{ui:PDF marcado}}.

| O botão diz | Significado |
|---|---|
| {{ui:Salvar para uso off-line}} | Ainda não salvo neste navegador. Escolha para salvar. |
| Salvando (n) de (m) | Salvando agora. |
| {{ui:Pronto para uso off-line}} | Salvo. Escolha para {{ui:Salvar de novo (obter a versão mais nova)}} ou {{ui:Remover a cópia off-line}}. |
| {{ui:Não foi possível salvar}} | Alguns arquivos não foram baixados. Verifique sua conexão e escolha de novo. |
| {{ui:Uso off-line indisponível}} | Esta janela do navegador não consegue manter uma cópia offline (janelas privadas e alguns computadores gerenciados bloqueiam isso). |

Mais, incluindo por quanto tempo uma cópia salva dura em cada navegador: [Trabalhar offline](common:offline).

:::offline
Você está offline. Se a barra do aplicativo mostrar {{ui:Pronto para uso off-line}}, tudo funciona. Se não mostrar, as partes que o TakeoffCraft ainda não carregou nesta guia (o gravador de PDF para {{ui:PDF marcado}}, o worker da contagem automática) não podem ser carregadas agora, e {{ui:PDF marcado}} para com "Não foi possível gravar o PDF marcado". Seu levantamento está seguro de qualquer forma: {{ui:Salvar levantamento}}, {{ui:XLSX}} e {{ui:CSV}} não precisam de conexão. Não recarregue a guia até estar online de novo.
:::

:::online
Você está online. Antes de uma visita ao local ou de um voo, escolha {{ui:Salvar para uso off-line}} e aguarde {{ui:Pronto para uso off-line}}.
:::

## Planilhas

O XLSX mantém fórmulas ativas: um programa de planilhas recalcula o orçamento ao abrir o arquivo e o mantém correto quando você altera um preço ou a perda ali. A pasta de trabalho foi verificada no LibreOffice Calc, que recalculou cada total com a mesma precisão de centavo. Ela ainda não foi aberta no Excel.

O CSV contém valores simples com uma marca de ordem de bytes, para que os programas de planilhas leiam corretamente caracteres como m².

## Desktop e nuvem

:::desktop
A partir da versão 0.5, o aplicativo de desktop é o CadCraft Studio: o TakeoffCraft e os outros sete aplicativos em uma só instalação. Não há um instalador separado do TakeoffCraft.
:::

O salvamento na nuvem ainda não está disponível. Mantenha seus arquivos `.takeoffcraft` junto dos PDFs do trabalho e faça cópias de segurança como de qualquer outro arquivo. Veja [Onde seus arquivos ficam](common:your-files).
