---
title: Iniciar um levantamento e abrir um conjunto de plantas
summary: Abra um ou vários PDFs como um conjunto de plantas, encontre o seu caminho entre as folhas e mova-se entre elas.
keywords: abrir, conjunto de plantas, vários pdfs, arquivos múltiplos, folhas, desenhos, rótulos de página, lista de folhas, navegar, soltar, transferência, abrir em outro aplicativo, marcação
from: 96acce4e
---

Um conjunto de plantas costuma ser formado por vários PDFs: arquitetônico, estrutural, mecânico. O TakeoffCraft os abre lado a lado como uma só lista de folhas, e um único levantamento pode cobrir todos eles.

## Abrir os PDFs

1. Escolha {{ui:Abrir plantas}} no grupo {{ui:Arquivo}}, ou pressione {{key:Mod+O}}. (Os outros estilos de menu chamam isso de {{ui:Abrir PDFs…}}.)
2. Na caixa de diálogo de arquivos, selecione todos os PDFs do conjunto. Mantenha {{pick:mac=Command|windows=Ctrl|linux=Ctrl}} pressionado para escolher vários, ou {{key:Shift}} para escolher um intervalo.
3. Escolha Abrir. Uma mensagem "Abrindo (name)…" aparece enquanto cada arquivo é lido. Depois, cada página aparece em {{ui:Folhas}}, e a primeira página do primeiro PDF novo é aberta.

Você também pode arrastar os PDFs do {{pick:mac=Finder|windows=Explorador de Arquivos|linux=seu gerenciador de arquivos}} e soltá-los em qualquer lugar do TakeoffCraft. Um quadro "Solte PDFs, desenhos DWG ou DXF, ou um projeto .takeoffcraft" aparece enquanto você arrasta.

Para adicionar mais PDFs depois, faça o mesmo de novo. Os PDFs que já estão abertos são ignorados.

A tela inicial também lista os PDFs e levantamentos que você abriu recentemente, nos navegadores que permitem a uma página abrir um arquivo de novo (Chrome e Edge). Clique em um para abri-lo; o navegador pode pedir permissão antes. Veja [Seus arquivos](common:your-files).

:::note
Nada é enviado. O navegador lê os PDFs no seu computador, e eles saem do TakeoffCraft quando você fecha a guia ou escolhe {{ui:Novo}}.
:::

## Desenhos ao lado dos PDFs

{{ui:Abrir plantas}} também aceita desenhos DWG e DXF, sozinhos ou junto com PDFs: o espaço modelo e os layouts de cada desenho se tornam folhas na mesma lista. Veja [Abrir um desenho DWG ou DXF](topic:open-a-drawing) e depois [Contar a partir de um desenho](topic:count-from-a-drawing).

## Um PDF recebido de outro aplicativo

Outro aplicativo da linha pode entregar a você o PDF que tem aberto: ele abre o TakeoffCraft em uma nova guia, e o PDF se abre ali como se você tivesse soltado. A barra de status diz "Aberto (name), recebido de (app). O arquivo original não foi alterado." Nada é enviado; o arquivo passa pelo armazenamento do próprio navegador e sai dele assim que é aberto.

Se a barra de status disser que o PDF "não chegou", a guia esperou demais ou o PDF já foi aberto em outra guia: abra-o com {{ui:Abrir plantas}}.

No sentido inverso, quando o MarkupCraft está em execução onde você está e pode receber um arquivo, a barra da folha abaixo do desenho tem um botão {{ui:MarkupCraft}}: ele abre o PDF da folha na tela no MarkupCraft, em uma nova guia, para revisar e marcá-lo.

## Encontrar uma folha

- Role a lista {{ui:Folhas}} à esquerda e clique em uma folha.
- Digite em **Pesquisar folhas**, no topo da lista, para filtrar pelo número da folha, nome do arquivo ou rótulo de página. A contagem ao lado de {{ui:Folhas}} mostra "3 de 40" enquanto um filtro estiver ativo.
- Pressione {{key:PageDown}} para a próxima folha e {{key:PageUp}} para a anterior. Elas seguem a lista como filtrada.

:::mac
Em um teclado de Mac sem as teclas Page Up e Page Down, pressione fn com a seta para cima ou para baixo.
:::

## Como as folhas são nomeadas

- Uma página cujo PDF lhe dá um rótulo, como `A-101`, recebe o nome desse rótulo.
- Uma página sem rótulo (ou cujo rótulo é apenas o número da página) recebe o nome "(nome do arquivo), página (n)".
- Com vários PDFs abertos, as folhas com rótulo também levam o nome do arquivo: "A-101 — Arquitetônico".

Ainda não é possível digitar os nomes das folhas à mão.

## Olhar ao redor de uma folha

- Gire a roda do mouse para dar zoom no ponteiro.
- Arraste com o botão esquerdo ou do meio para fazer pan. Com {{ui:Contagem automática}}, ou quando você começa no canto de uma marca, mantenha {{key:Space}} pressionado enquanto arrasta, ou arraste com o botão do meio.
- Pressione {{key:F}} ou escolha {{ui:Ajustar página}} para ver a folha inteira; {{key:W}} ou {{ui:Ajustar largura}} ajusta à sua largura.
- Pressione {{key:Plus}} ou {{key:=}} para dar zoom para dentro, e {{key:Minus}} para dar zoom para fora, em torno do centro da visualização.

Cada folha lembra o seu próprio zoom e posição enquanto permanece aberta.

## Próximo passo

Antes de medir uma folha, ela precisa de uma escala: [Definir a escala](topic:set-the-scale).
