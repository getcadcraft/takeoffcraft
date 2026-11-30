---
title: Vindo de outros programas de levantamento
summary: Como os hábitos de programas dedicados a levantamento e de ferramentas de marcação de PDF se mapeiam para o TakeoffCraft, e as diferenças que pegam as pessoas de surpresa.
keywords: migração, migrar, condições, peças, ferramentas de medição, lista de marcações, vínculo de quantidade, hábitos de levantamento, diferenças, comparar
from: 91c2a47a
---

Se você já fez levantamentos com o PlanSwift ou com as ferramentas de medição do Bluebeam Revu, a maior parte do TakeoffCraft vai parecer familiar: um conjunto de plantas, uma escala por folha, coisas que você mede e um total precificado. A forma como as peças se encaixam é diferente em alguns pontos, e esses pontos estão abaixo.

Se você conhece o PlanSwift ou o On-Screen Takeoff, escolha o estilo de menu {{ui:Mesa de levantamento}} em {{ui:Configurações}} › {{ui:TakeoffCraft}} › {{ui:Menus, teclas e mouse}}: uma barra de menus com Arquivo, Editar, Exibir, Escala, Levantamento, Itens, Marcação e Exportar sobre uma linha de ferramentas de levantamento, com as predefinições de escala na barra da folha. Veja [Menus, teclas e mouse](topic:menus-keys-and-mouse).

## Hábitos mapeados

| Você está acostumado a | No TakeoffCraft |
|---|---|
| Abrir um trabalho ou projeto que armazena as plantas (PlanSwift) | Abra os PDFs e o projeto `.takeoffcraft` lado a lado. O projeto armazena somente o levantamento; os PDFs continuam sendo seus arquivos. |
| Uma lista de marcações com notas, nuvens e destaques (Bluebeam) | {{ui:Marcação}} na barra da folha: notas, nuvens e destaques com um status (Aberta, Respondida, Fechada), listados em **Marcações** e desenhados no PDF marcado. Veja [Notas, nuvens e destaques](topic:markups). |
| Medições salvas como marcações dentro do PDF (Bluebeam) | O levantamento fica no arquivo `.takeoffcraft`. {{ui:PDF marcado}} grava uma cópia com o levantamento desenhado, para compartilhar; {{ui:PDF com o levantamento dentro}} grava uma cópia que carrega o levantamento, para reabrir no TakeoffCraft. |
| Itens de levantamento (PlanSwift), ferramentas de medição personalizadas salvas na Tool Chest (Bluebeam) | **Itens** em {{ui:Itens}}: nome, tipo, cor, unidade, altura ou profundidade, perda, preços unitários. |
| Peças e composições com fórmulas (PlanSwift) | A {{ui:Composição}} do item: componentes com uma fórmula que usa `L H A N P`. |
| Definir a escala da página, ou calibrar (ambos) | A lista {{ui:Predefinida}} ou {{ui:Calibrar}} no grupo {{ui:Escala}}, por folha. {{ui:Conferir}} mede uma dimensão conhecida. |
| Aplicar uma escala a um intervalo de páginas | Ainda não: defina cada folha. |
| Viewports com escalas diferentes em uma mesma folha (Bluebeam) | Ainda não: uma escala por folha. |
| Ferramentas de polilinha e área (Bluebeam), levantamento linear e de área (PlanSwift) | {{ui:Linear}} ({{key:L}}) e {{ui:Área}} ({{key:A}}). |
| Segurar Shift para linhas retas | {{key:Shift}} faz snap em passos de 45°, a mesma ideia. |
| Snap nas linhas do desenho | Ativado por padrão: extremidades, pontos médios, interseções e o ponto mais próximo em uma linha, com {{key:F3}} para desativar, como nos programas CAD. |
| Ferramenta de contagem (ambos) | {{ui:Contagem}} ({{key:C}}). |
| Busca visual de símbolos (Bluebeam) | {{ui:Contagem automática}} ({{key:S}}): desenhe uma caixa em um símbolo, revise e adicione. |
| Recortes ou deduções em áreas | {{ui:Recorte}} ({{key:X}}) sobre uma área selecionada, e recortes redondos. |
| Deduções em trechos lineares | Desenhe o trecho reto por cima e pressione {{key:E}} ({{ui:Deduzir}}) para o vão. Veja [Medir trechos lineares](topic:measure-linear). |
| Segmentos de arco em uma polilinha | {{ui:Arco}} ({{key:R}}): clique em um ponto da curva e depois no fim dela. |
| A lista de Marcações com colunas de quantidade (Bluebeam) | A tabela {{ui:Quantitativos}}, {{ui:Por item}} ou {{ui:Por folha}}. |
| Planilha de orçamento com preços (PlanSwift) | A mesma tabela: perda, material e mão de obra por unidade, totais estendidos, {{ui:Total da obra}}. |
| Exportar para o Excel | {{ui:XLSX}} com fórmulas ativas, ou {{ui:CSV}}. |
| Esc para parar uma ferramenta | {{key:Esc}} cancela e volta para {{ui:Selecionar}}. |
| Clique com o botão direito para concluir | Aqui, clicar com o botão direito também conclui um trecho ou fecha uma área. Não há menu de clique com o botão direito. |

## Diferenças que pegam as pessoas de surpresa

**O levantamento não está dentro do seu PDF.** Nada do que você faz altera seus PDFs. Salve o arquivo `.takeoffcraft` e mantenha-o junto dos desenhos. Enviar a alguém o PDF marcado não envia um levantamento editável: envie o arquivo do projeto e os PDFs originais, ou um [PDF com o levantamento dentro](topic:save-and-reopen#keep-the-takeoff-inside-the-pdf).

**Os PDFs são reconhecidos pelo conteúdo, não pelo nome.** Uma folha revisada salva sobre o nome de arquivo antigo é, para o TakeoffCraft, um arquivo novo, sem escala e sem marcas. As suas marcas antigas continuam na versão antiga e seguem sendo contadas. Veja [Salvar e reabrir um levantamento](topic:save-and-reopen#when-a-pdf-has-changed).

**Marcas sem escala ficam de fora, não são contadas como zero.** Se uma folha não tem escala, seus trechos e áreas não são contados, e a tabela diz "Incompleto". Em muitos programas, você veria apenas 0. Veja [Definir a escala](topic:set-the-scale#why-unscaled-sheets-are-not-counted-as-zero).

**Não há adivinhação do tamanho da página.** As predefinições assumem que o PDF foi impresso em tamanho real. Um PDF em meio tamanho ou "ajustar à página" precisa de {{ui:Calibrar}}. Sempre use {{ui:Conferir}}.

**Um item, um tipo principal, mais se você pedir.** Um item é linear, de área ou de contagem, e o tipo dele fica travado assim que tiver marcas. Uma condição que dá tanto a área quanto o perímetro é um item de área: o perímetro é a variável `P`. Uma parede com comprimento e área é um item linear com uma altura. Para um item com várias condições, como um cômodo com piso, rodapé e portas, marque os outros tipos em **Também medir**: cada um é precificado na sua própria linha. Veja [Um item, vários tipos de marcas](topic:create-items#one-item-several-kinds-of-marks).

**As fórmulas trabalham com totais.** As fórmulas de composição usam os totais do item em todas as folhas, não cada trecho separadamente. `N` (o número de trechos ou áreas) existe para extras por trecho, como um montante extra por parede.

**O perímetro inclui os recortes.** O `P` de uma área soma as bordas dos seus furos. Veja [Medir áreas com recortes](topic:measure-areas#read-the-area).

**Arrastar faz pan.** Um arrasto com o botão esquerdo na folha faz pan, em todas as ferramentas exceto {{ui:Contagem automática}}. Você nunca precisa trocar para uma ferramenta de pan. A roda dá zoom; ela não rola a página.

**Uma cópia de recuperação, não uma nuvem.** O TakeoffCraft guarda uma cópia do seu trabalho neste navegador e a oferece de volta após uma falha ([Se a guia ou o navegador parar](topic:save-and-reopen#if-the-tab-or-the-browser-stops)), mas salvar o levantamento é com você: {{key:Mod+S}}. O salvamento na nuvem ainda não está disponível.

**Tudo fica no navegador.** Não há nada para instalar, e as plantas nunca são enviadas. Para um aplicativo de desktop, o TakeoffCraft vem no CadCraft Studio, junto com os outros sete aplicativos.

## Ainda não disponível aqui

Regiões de escala por folha ainda não foram implementadas. Veja [O que ainda não foi implementado](topic:not-built-yet) para a lista completa e o que fazer no lugar.
