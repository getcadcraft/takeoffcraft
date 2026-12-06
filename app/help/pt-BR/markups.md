---
title: Notas, nuvens e destaques
summary: Marque dúvidas e alterações nas folhas com notas, nuvens de revisão e destaques, acompanhe cada um como aberto, respondido ou fechado, e envie tudo no PDF marcado.
keywords: marcação, marcações, nota, comentário, dúvida, rfi, nuvem, nuvem de revisão, destaque, status, aberta, respondida, fechada, revisão, lista de marcações
from: 8c49b9e3
---

As marcações servem para o que você precisa lembrar ou perguntar durante o levantamento: "confirmar o tipo de base", uma nuvem de revisão ao redor de uma parede alterada, uma nota destacada na planta. Elas ficam na folha com um status, são listadas em um só lugar e são impressas no PDF marcado. Elas **nunca são contadas**: sem quantidade, sem custo.

## Adicionar uma

Abra {{ui:Marcação}} na barra acima da folha e escolha:

| Marcação | Como |
|---|---|
| {{ui:Nota}} | Clique onde ela deve ficar, digite a nota e escolha {{ui:Adicionar}}. Ela aparece como um alfinete redondo, com a primeira linha ao lado. |
| {{ui:Nuvem}} | Clique em um canto, depois no oposto, e digite uma nota (ou deixe em branco). Uma nuvem de revisão com contorno ondulado vai ao redor da caixa. |
| {{ui:Destaque}} | Clique em dois cantos: uma caixa amarela transparente, com uma nota se preferir. |

{{key:Esc}} após o primeiro canto cancela. A ferramenta continua ativa para a próxima; {{key:V}} volta para {{ui:Selecionar}}.

## Status e edição

Clique em uma marcação com {{ui:Selecionar}} para selecioná-la. O painel da direita mostra **Marcação**: seu tipo e folha, seu **Status** — Aberta, Respondida ou Fechada — e seu texto, que você pode alterar. {{key:Delete}} (ou {{ui:Excluir}}) a remove; {{key:Mod+Z}} a traz de volta.

O alfinete de uma nota é laranja enquanto estiver aberta, azul quando respondida e cinza quando fechada; uma nuvem fechada fica cinza.

## A lista

**Marcações** no painel da direita lista todas as marcações do levantamento com o seu status, e informa quantas ainda estão abertas. Marque **Somente abertas** para ver o que falta resolver. Clique em uma linha para ir à sua folha e selecioná-la.

## Compartilhar

- {{ui:PDF marcado}} desenha as marcações nas páginas: destaques, nuvens e alfinetes, cada um com uma caixa que indica o status em maiúsculas (ABERTA, RESPONDIDA, FECHADA) e o seu texto. Uma página com marcações, mas sem marcas de levantamento, também é incluída.
- {{ui:XLSX}} acrescenta uma planilha **Marcações**: folha, tipo, status e texto, uma linha para cada uma.
- Elas são salvas no arquivo `.takeoffcraft` e em um [PDF com o levantamento dentro](topic:save-and-reopen#keep-the-takeoff-inside-the-pdf).
