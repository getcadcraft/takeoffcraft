---
title: Salvar e reabrir um levantamento
summary: Salve o levantamento como um projeto .takeoffcraft, reabra-o com os mesmos PDFs, e veja o que acontece quando um PDF está ausente ou foi alterado.
keywords: levantamento dentro do pdf, incorporar, anexo, salvar, abrir, reabrir, projeto, takeoffcraft, takeoff.json, retomar, continuar, pdf revisado, pdf alterado, pdf ausente, cópia de segurança, salvamento automático, recuperar, falha
from: d40b4e01
---

Um levantamento é salvo como um pequeno arquivo de projeto, `(name).takeoffcraft`. (Versões mais antigas salvavam `(name).takeoff.json`; esses arquivos abrem do mesmo jeito e guardam a mesma coisa.) Ele guarda seus itens, composições, preços unitários, a escala de cada folha e cada marca. Ele **não** guarda os PDFs; ele os encontra de novo pelo conteúdo.

## Salvar

1. Escolha {{ui:Salvar levantamento}} no grupo {{ui:Arquivo}}, ou pressione {{key:Mod+S}}.
   Seu navegador baixa `(name).takeoffcraft`. A barra de status diz "(name).takeoffcraft salvo. Ele reabre sobre os mesmos PDFs (eles são reconhecidos pelo conteúdo)."
2. Mova o arquivo para junto dos PDFs do trabalho, para que os dois fiquem juntos.

Cada salvamento baixa um novo arquivo. O navegador pode nomear o segundo como `(name) (1).takeoffcraft`; guarde o mais recente.

O nome vem do primeiro PDF que você abriu neste levantamento.

:::note
Salvar levantamento continua sendo a única forma de manter um levantamento como arquivo. Enquanto você trabalha, o TakeoffCraft também guarda uma cópia de recuperação neste navegador (veja abaixo), e o salvamento na nuvem ainda não está disponível. Se você tentar fechar a guia com alterações não salvas, o navegador pergunta se você quer sair.
:::

## Manter o levantamento dentro do PDF

{{ui:Exportar}} › {{ui:PDF com o levantamento dentro}} baixa uma cópia de cada PDF aberto, com nome como `Plans (with takeoff).pdf`, que carrega o levantamento inteiro como anexo: itens, marcas, escalas, áreas de proposta, tudo o que o arquivo `.takeoffcraft` guarda. As suas páginas não são alteradas, então ele se parece e imprime como o original, e outros leitores de PDF listam o levantamento entre os anexos.

Abra esse PDF no TakeoffCraft (de qualquer forma que abra PDFs) e ele pergunta **Este PDF tem um levantamento dentro**: escolha {{ui:Abrir o levantamento}} para recuperá-lo, ou {{ui:Somente o PDF}} para abrir apenas o desenho. A cópia representa o PDF de onde foi feita, então um arquivo `.takeoffcraft` salvo de qualquer um dos dois abre nos dois.

Com vários PDFs, cada cópia carrega o levantamento inteiro; abra-as juntas. Salvar de novo a partir de uma cópia substitui o levantamento dentro dela, não adiciona um segundo. O arquivo `.takeoffcraft` continua sendo o arquivo a manter: ele é pequeno, e é o que o salvamento automático e o aplicativo de desktop gravam.

## Se a guia ou o navegador parar

Alguns segundos após cada alteração, o TakeoffCraft guarda uma cópia do levantamento no armazenamento do próprio navegador, junto com os seus PDFs quando eles somam 64 MB ou menos. Nada é enviado. Quando você salva o levantamento, inicia um novo ou abre outro projeto, a cópia é descartada.

Se a guia falhar, o navegador ou o computador parar, ou você sair com alterações não salvas, na próxima vez que abrir o TakeoffCraft ele pergunta **Recuperar seu trabalho?** e lista o levantamento pelo nome. Escolha **Recuperar** para tê-lo de volta: os itens, marcas e escalas retornam, e os seus PDFs são abertos de novo se foram guardados. A barra de status diz "(name) recuperado. Ele ainda não foi salvo em um arquivo: Salvar levantamento o mantém." Quando os PDFs eram grandes demais para guardar, abra-os de novo; as marcas aparecem nas suas folhas. Mais: [Recuperar seu trabalho](common:recover).

## Reabrir

1. Abra o TakeoffCraft.
2. Solte o arquivo `.takeoffcraft` (ou um `.takeoff.json` mais antigo) e os seus PDFs na página juntos. Ou escolha {{ui:Abrir plantas}} para os PDFs e {{ui:Abrir levantamento}} para o projeto, em qualquer ordem.
   A barra de status diz "(name) aberto: 12 itens, 340 marcas." Cada folha recupera a sua escala, e as marcas aparecem nas folhas.

A ordem dos PDFs não importa, e também não importam os seus nomes de arquivo ou pastas. O TakeoffCraft reconhece cada PDF por uma impressão digital do seu conteúdo.

Se você abrir um projeto enquanto o levantamento atual tiver alterações não salvas, o TakeoffCraft pergunta antes: **Cancelar**, **Descartar alterações**, ou **Salvar levantamento primeiro**. Abrir um projeto substitui os itens e marcas atuais; os PDFs que já estão abertos continuam abertos.

## Quando um PDF está ausente

Se você abrir o projeto sem todos os seus PDFs, a barra de status acrescenta "Abra os PDFs dele para ver as marcas (listados em Folhas)." Sob a lista de folhas, uma nota diz:

"Este levantamento também cobre PDFs que não estão abertos. As suas quantidades são contadas; abra-os para ver e editar as marcas:"

seguido pelos nomes e tamanhos dos arquivos. As marcas deles continuam contando em todos os totais e exportações, com as escalas em que foram medidas. Abra esses PDFs para ver e editar as marcas.

## Quando um PDF foi alterado

Um PDF que foi revisado, ou apenas salvo de novo por outro programa, tem conteúdo diferente, então é um **arquivo diferente** para o TakeoffCraft, mesmo com o mesmo nome. Na nota sob a lista de folhas, esse arquivo diz "um arquivo com este nome está aberto, mas o conteúdo é diferente".

- As marcas continuam ligadas à versão antiga. Elas seguem sendo contadas, nas suas posições e escalas antigas.
- O PDF revisado abre como novas folhas, sem escala e sem marcas.

Para mover o levantamento para a revisão, abra os dois PDFs e use {{ui:Comparar}} na nova folha: [Comparar uma folha revisada e mover o levantamento](topic:compare-revisions).

## Um arquivo danificado ou estranho

O TakeoffCraft verifica cada arquivo de projeto antes de usá-lo. Mensagens que você pode ver:

- "(file) não é um projeto do TakeoffCraft (não é um JSON válido)."
- "Este não é um arquivo de projeto do TakeoffCraft."
- "Este projeto foi salvo por um TakeoffCraft mais novo. Abra-o lá."
- "3 marcas foram danificadas e deixadas de fora." (o restante abre)

## Histórico de desfazer

O histórico de desfazer começa novo quando você abre um projeto. Salvar não o limpa.
