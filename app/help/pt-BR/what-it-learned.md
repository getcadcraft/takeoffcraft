---
title: O que ele aprendeu com seus levantamentos
summary: O TakeoffCraft guarda os símbolos que você confirmou com a Contagem automática, seus conjuntos de condições, as composições que você mais usa e os padrões que você repete em todas as páginas, tudo dentro do próprio arquivo do levantamento. Veja, use, exclua.
keywords: aprender, aprendido, aprendizado, assistente, lembrar, símbolos, modelos, igual ao último trabalho, último trabalho, conjunto de condições, condições, reutilizar, composições, mais usadas, sugestões, repetir em todas as páginas, todas as páginas, legenda, padrão, limpar tudo, esquecer, privacidade
from: ea9f186f
---

O TakeoffCraft fica mais rápido conforme você faz mais levantamentos com ele. Ele aprende **somente com o que você aceita**:

- os símbolos que você marcou com uma caixa na [Contagem automática](topic:auto-count) e depois adicionou,
- os conjuntos de condições que você salva,
- as composições que você usa (uma vez por trabalho),
- os padrões de marcas que você repete em todas as páginas.

É uma correspondência simples nas suas próprias folhas, a mesma busca que a Contagem automática faz. Não é um modelo treinado. Tudo o que ele aprende fica **no arquivo deste levantamento** (`.takeoffcraft`), e nada é enviado a lugar nenhum. Para levar isso ao próximo trabalho, use [Igual ao último trabalho](topic:what-it-learned#same-as-last-job).

Escolha {{ui:Aprendido}} na barra de ferramentas (a lâmpada, ao lado de {{ui:Contagem automática}}) para ver tudo.

## Símbolos

Quando você desenha uma caixa em um símbolo com {{ui:Contagem automática}} e escolhe {{ui:Adicionar}}, o símbolo marcado é guardado, com o nível de correspondência que você aceitou.

- Em {{ui:Aprendido}}, escolha {{ui:Encontrar nesta folha}} ou {{ui:Encontrar em todas as folhas}}. A revisão habitual da Contagem automática abre: clique em uma caixa para deixá-la de fora, mova o controle deslizante e depois adicione-as. Nada é adicionado até que você faça isso.
- Quando você abre uma folha que ainda não tem nenhum dos símbolos aprendidos, uma barra no topo oferece {{ui:Encontrar …}} para ele. {{ui:Agora não}} a oculta nessa folha.
- Se o levantamento não tiver um item com esse nome, adicionar as marcas também adiciona o item (um passo de desfazer).
- Adicionar de novo o símbolo do mesmo item conta para o que ele já conhece; um símbolo de aparência diferente é guardado como um segundo.
- Como a Contagem automática, ele encontra o símbolo em ângulos retos e em folhas com outra escala.

## Conjuntos de condições

Um conjunto guarda as condições de um levantamento (itens com suas unidades, preços unitários, perda e composições), sem marcas.

1. Em {{ui:Aprendido}}, escolha {{ui:Salvar as condições deste levantamento como um conjunto…}} e dê um nome. Um conjunto com o mesmo nome é substituído.
2. Em um levantamento que tenha o conjunto, {{ui:Adicionar}} inclui as condições que ainda não existem nele. Condições com o mesmo nome e tipo são deixadas como estão. É um único passo de desfazer.

## Igual ao último trabalho

O arquivo do seu último trabalho guarda o que ele aprendeu. Para começar um novo trabalho a partir dele:

1. Abra as novas plantas e escolha {{ui:Aprendido}} › {{ui:Igual ao último trabalho…}}.
2. Escolha o arquivo `.takeoffcraft` do último trabalho (um `.takeoff.json` mais antigo também funciona).
3. Marque o que trazer: suas condições (somente as que este levantamento não tem), e o que ele aprendeu (símbolos, conjuntos, composições, padrões). Depois, {{ui:Trazer}}.

Suas condições também são guardadas como um conjunto com o nome desse trabalho. As marcas e quantidades dele permanecem no próprio arquivo. Tudo isso é um único passo de desfazer.

## Composições que você mais usa

Um item que tem uma composição conta como usado uma vez por trabalho, quando tem uma quantidade e você salva o levantamento. Um trabalho é o conjunto de arquivos de plantas de onde ele é levantado, então salvar o mesmo levantamento de novo não conta duas vezes. A lista em {{ui:Composições que você mais usa}} coloca primeiro as que você mais usa. Ela deixa de fora as que este levantamento já tem. {{ui:Adicionar}} inclui uma delas como você a usou por último, com todas as suas partes.

## Repetir em todas as páginas

Para marcas que são iguais em todas as páginas de um conjunto, como a contagem de uma legenda ou um detalhe típico:

1. Selecione as marcas em uma folha ([Selecionar as marcas](topic:copy-paste#select-the-marks)).
2. Em {{ui:Aprendido}}, escolha {{ui:Repetir as marcas selecionadas em todas as páginas…}}, dê um nome ao padrão e confirme.

Elas vão para todas as outras páginas abertas **do mesmo tamanho**, no mesmo lugar, em um único passo de desfazer. Comprimentos e áreas só vão para páginas com a mesma escala; contagens vão para qualquer página desse tamanho. Uma página que já as tenha é ignorada. O padrão é mantido, então as páginas que você abrir depois recebem a oferta na barra, ou use {{ui:Repetir em todas as páginas}} na lista.

## Veja, exclua

Tudo o que foi aprendido aparece em {{ui:Aprendido}}. A lixeira exclui uma coisa. {{ui:Limpar tudo}} exclui tudo o que foi aprendido e deixa seus itens e marcas em paz. Ambas podem ser desfeitas até você fechar o levantamento, e as duas são salvas com o levantamento.

Para parar de aprender em um levantamento, desmarque {{ui:Aprender com este levantamento}}. Nada novo é aprendido, e o que está listado permanece até você excluir.

## Bom saber

- Versões mais antigas do TakeoffCraft abrem um arquivo com coisas aprendidas normalmente. Elas ignoram essa parte e a descartam se salvarem o arquivo de novo.
- Um símbolo aprendido é uma pequena imagem do que você marcou com a caixa, guardada no arquivo (alguns quilobytes cada).
- Símbolos aprendidos são pesquisados como a Contagem automática pesquisa, então valem os mesmos limites: [Contar um símbolo automaticamente](topic:auto-count).
