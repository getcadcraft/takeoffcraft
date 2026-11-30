---
title: O que ainda não foi implementado
summary: Recursos do levantamento que esta versão não tem e o que fazer no lugar, hoje.
keywords: limites, ausente, ainda não, roteiro, planejado, alternativa, por trecho, nuvem, desktop
from: cf875805
---

O TakeoffCraft está em desenvolvimento. Esta lista mostra o que a versão atual não faz e como concluir o trabalho mesmo assim.

## Medição

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Inserir um ponto no meio de um trecho ou contorno | Exclua a marca e desenhe-a de novo. |
| Seleção por caixa (janela) | {{key:Shift}} + clique em cada marca, ou {{key:Mod+A}} para todas as marcas da folha. Veja [Copiar, colar e duplicar marcas](topic:copy-paste). |
| Girar, espelhar ou redimensionar uma cópia colada | Cole em uma folha na mesma escala e com a mesma orientação; desenhe o restante à mão. |
| Ler a escala de uma folha escaneada, ou de uma barra gráfica de escala | Escolha a predefinição, ou calibre pelo comprimento da barra. |
| Mais de uma escala por folha (áreas de detalhe, plantas ampliadas) | Meça a parte na escala da folha, e faça o levantamento do detalhe na sua própria folha ampliada, se o conjunto tiver uma. |

## Itens e precificação

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Fórmulas de composição que usam outros tipos de marcas de um item (as portas de um item de ambiente nas fórmulas do seu piso) | As fórmulas usam os totais do tipo principal; precifique os outros tipos nas suas próprias linhas. |
| Fórmulas de composição calculadas trecho por trecho | As fórmulas usam os totais do item; use `N` para extras por trecho. |
| Fórmulas que usam as quantidades de outro item | Repita a medição nesse item, ou calcule na exportação para planilha. |
| Equipes em componentes de composição, ou um dia de trabalho diferente de 8 horas | Atribua a equipe ao item; leia os dias de equipe, para outra duração de dia, como horas de equipe ÷ o seu dia. |
| Marcações além de notas, nuvens e destaques (setas, cotas, carimbos), ou respostas em uma nota | Escreva no texto da nota; altere o status conforme for resolvida. |
| Uma biblioteca de preços compartilhada por uma equipe, ou guardada na sua conta | A biblioteca fica neste navegador: exporte-a como CSV e importe no outro computador. |
| Pacotes de serviço revisados por orçamentistas em atividade | Cada pacote é um ponto de partida: confira as suas premissas com o seu trabalho e os seus produtos antes de precificar. Veja [Pacotes de serviço](topic:trade-packs). |
| Preços nos pacotes de serviço | Os pacotes trazem apenas composições: defina seus próprios preços unitários, ou importe sua lista de preços como CSV. |
| Renomear o levantamento | O nome vem do primeiro PDF; renomeie os arquivos baixados. |
| Nomear folhas manualmente | As folhas recebem nome dos rótulos de página do PDF; pesquise pelo nome do arquivo e pela página. |

## Desenhos (DWG e DXF)

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Tabelas de estilo de plotagem, atribuições de caneta e arquivos CTB nas folhas de um desenho | Um desenho é desenhado em preto, ou nas suas cores escurecidas para o papel; as espessuras de linha vêm do desenho. |
| Abrir um DXF binário, ou um DWG anterior ao AutoCAD 2000 | Salve-o como DXF ASCII ou como um DWG mais recente. |
| Encontrar um desenho vinculado (xref) pela pasta em que está | Abra também o arquivo do desenho vinculado, junto com o principal: ele é encontrado pelo nome do arquivo entre os arquivos abertos. |
| Medir polilinhas 3D, malhas, sólidos e regiões | Conte-os por camada e tipo, ou meça a vista em planta com as ferramentas Linear e Área. |
| Texto em um PDF marcado a partir de um desenho em escritas que não são latinas | Caracteres que a Helvetica não tem glifo para aparecem como "?" no PDF marcado; o desenho na tela não é afetado. |
| Entregar um desenho a outro aplicativo a partir da barra da folha | Abra o mesmo arquivo nesse aplicativo. |
| Um desenho que carrega o levantamento dentro de si, como {{ui:PDF com o levantamento dentro}} faz para PDFs | {{ui:Salvar levantamento}}: o arquivo `.takeoffcraft` reabre no mesmo desenho, encontrado pelo seu conteúdo. |
| Desenhar ou contar PDFs de fundo, imagens e objetos OLE colocados em um desenho | As imagens aparecem apenas como um quadro. Abra o próprio PDF de fundo como folha. |

## Contagem automática

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Encontrar símbolos em uma folha sem escala desenhados em outro tamanho | Defina a escala da folha, ou pesquise-a com uma caixa desenhada ali. |
| Encontrar símbolos espelhados | Conte-os à mão, ou pesquise de novo com uma caixa em volta de um espelhado. |

## Arquivos e compartilhamento

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Um PDF que mostre as marcas e carregue o levantamento | {{ui:PDF marcado}} para as pessoas verem as marcas; {{ui:PDF com o levantamento dentro}} para reabrir no TakeoffCraft. |
| Um CSV de quantidades por folha ou das marcas | Use {{ui:XLSX}}: suas planilhas Por folha e Marcas têm esses dados. |
| Salvamento na nuvem | Ainda não disponível. Salve os arquivos de projeto no seu computador e faça cópias de segurança. |
| Um aplicativo de desktop separado do TakeoffCraft | A partir da versão 0.5, o aplicativo de desktop é o CadCraft Studio, com os oito aplicativos em uma só instalação. O TakeoffCraft também roda no navegador. |

## Tela e entrada

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Um menu de clique com o botão direito (ou de pressão longa) | Use a barra de ferramentas, os painéis e as teclas. Uma pressão longa conclui um trecho ou um contorno. |
| Girar a visualização | Páginas giradas no PDF já aparecem na posição correta. |

## Visualização 3D

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Desenhar ou editar marcas em 3D | Volte à folha ({{key:3}}) para desenhar; selecionar e excluir funcionam em 3D. |
| Alinhar pavimentos empilhados plotados em posições diferentes nas suas páginas | Empilhe pavimentos plotados do mesmo jeito; confira os outros uma folha de cada vez. |
| Postes de contagem com o tamanho do objeto contado | Todo poste em uma folha tem o mesmo tamanho; ele marca onde está uma contagem, não o que ela é. |

## Propostas

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Adendos a um pacote que já foi enviado, cartas de adjudicação, uma folha de escopo que cada proponente aprova | Envie um novo pacote e redija a adjudicação você mesmo. [Enviar um pacote para propostas](topic:bid-invitations) trata do que está implementado. |
| Enviar convites para propostas a partir de qualquer conta: enquanto está em teste, o envio de e-mails a proponentes externos está desativado, exceto para contas que a equipe do CadCraft habilitou | Baixe o {{ui:CSV do escopo}}, envie-o por e-mail você mesmo e digite as propostas. |
| Enviar pacotes de propostas a partir de uma janela do Studio | Envie a partir do TakeoffCraft no navegador. |
| Reprecificar a área da proposta de uma alternativa com uma proposta escolhida | Alternativas e subtotais de {{ui:Área da proposta}} usam os seus próprios preços; ajuste a alternativa à mão. |
| Lembretes automáticos antes que a data de seguro ou licença de um subempreiteiro vença | A data é sinalizada na página de Subempreiteiros quando já passou ou faltam 30 dias; confira-a ao convidar. |

## Painéis

| Ainda não implementado | Em vez disso, hoje |
|---|---|
| Mover a tabela {{ui:Quantitativos}} | Somente os painéis {{ui:Folhas}} e {{ui:Itens}} se movem. Veja [Organizar os painéis](common:arrange-panels). |

## Planilhas

A pasta de trabalho XLSX foi verificada no LibreOffice Calc, que recalculou cada total com a mesma precisão de centavo do TakeoffCraft. Ela ainda não foi aberta no Excel. Se um programa de planilhas mostrar algo inesperado, a exportação CSV contém o mesmo orçamento como valores simples.
