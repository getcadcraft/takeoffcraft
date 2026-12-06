---
title: Menus, teclas e mouse
summary: Escolha um estilo de menu que combine com a sua forma de trabalhar, dê a qualquer comando a sua própria tecla, mova comandos entre menus e defina o que a roda e os botões do mouse fazem.
keywords: estilo de menu, menus, barra de menus, faixa de opções, abas da faixa de opções, barra de ferramentas, atalhos de teclado, teclas de atalho, teclas, personalizar, remapear, reatribuir, mouse, roda, inverter, direção do zoom, botão do meio, botão direito, pan, exportar, importar, troca, familiar, mesa de levantamento, condições
from: 9c9e8a6f
---

Os comandos do TakeoffCraft são os mesmos, não importa como você os acesse. Um **estilo de menu** apenas decide onde eles ficam na tela, como são chamados ali e quais teclas os executam. Escolha um em {{ui:Configurações}} ({{key:Mod+,}}) › {{ui:TakeoffCraft}} › {{ui:Menus, teclas e mouse}}; a mudança é imediata, e este navegador a guarda.

## Os três estilos

| Estilo | O que você recebe |
|---|---|
| {{ui:TakeoffCraft}} | Barra de ferramentas própria do TakeoffCraft: Arquivo, Editar, Exibir, Exportar, Escala e Levantamento, com as teclas de uma letra das ferramentas. O início. |
| {{ui:Mesa de levantamento}} | Uma barra de menus ({{ui:Arquivo}}, {{ui:Editar}}, {{ui:Exibir}}, {{ui:Escala}}, {{ui:Levantamento}}, {{ui:Itens}}, {{ui:Marcação}}, {{ui:Exportar}}) sobre uma linha de ferramentas de levantamento, do jeito que os programas de levantamento na tela organizam as suas. Os itens são chamados de condições nessa linha. As mesmas teclas, mais {{key:N}} para um novo item. As predefinições de escala vão para a barra da folha, ao lado da escala da folha. |
| {{ui:Faixa de opções do levantamento}} | Abas da faixa de opções com nomes conforme o trabalho: {{ui:Levantamento}} (medir, dar forma, escala, a partir do desenho, condições), {{ui:Editar}}, {{ui:Exibir}}, {{ui:Marcação}} e {{ui:Orçamento}} (a pasta de trabalho, os PDFs marcados, a proposta), com um menu {{ui:Arquivo}} e uma linha rápida para abrir, salvar, desfazer e refazer. As ferramentas que você usa o dia todo ficam grandes, e as vizinhas ficam pequenas e empilhadas. As mesmas teclas; as predefinições de escala vão para a barra da folha. |

Os três estilos mantêm as teclas do TakeoffCraft: {{key:V}} selecionar, {{key:L}} linear, {{key:A}} área, {{key:O}} círculo, {{key:B}} ambiente, {{key:P}} caminho (escolhe as linhas do PDF), {{key:X}} recorte, {{key:C}} contagem, {{key:S}} contagem automática, {{key:K}} calibrar, {{key:D}} conferir, {{key:R}} modo arco, {{key:E}} modo dedução, {{key:F}} e {{key:W}} para ajustar, {{key:3}} a visualização 3D de conferência, {{key:F3}} snap, e {{key:Mod+Z}}, {{key:Mod+Y}}, {{key:Mod+S}}, {{key:Mod+O}}, {{key:Mod+C}}, {{key:Mod+X}}, {{key:Mod+V}}, {{key:Mod+D}}, {{key:Mod+A}}.

As ferramentas da barra da folha (notas, nuvens, destaques, Comparar, 3D) esperam até que um PDF esteja aberto; se forem escolhidas antes, a linha de status informa isso.

:::tip
Uma tecla que pertence ao layout próprio do TakeoffCraft, mas que o seu estilo atribuiu a outro comando, não faz nada, e a linha de status diz para onde foi o comando ("Em Minhas teclas, Contagem é Ctrl+Alt+C"). {{key:Delete}}, {{key:Esc}}, {{key:Enter}}, {{key:Tab}}, {{key:Space}} e as setas sempre mantêm o seu significado. Enquanto você desenha um trecho ou um contorno, cola ou revisa uma contagem automática, as letras e os números de um comprimento digitado continuam com o desenho.
:::

## Personalize

1. Escolha o estilo mais próximo do que você quer e clique em {{ui:Personalizar…}}.
2. Em {{ui:Teclas e menus}}, encontre um comando (a caixa de busca ajuda). Clique em {{ui:Adicionar uma tecla}} e pressione a tecla, ou duas teclas seguidas para uma tecla de duas letras. Clique em uma tecla para retirá-la.
3. Com a barra de menus, {{ui:Onde fica}} move o comando para outro menu, ou para {{ui:Só por teclas}}.
4. Em {{ui:Mouse}}, defina a roda e os botões que fazem pan na folha.
5. Dê um nome e clique em {{ui:Salvar}}.

Salvar um estilo embutido cria a sua própria cópia ("Minha Mesa de levantamento"); o embutido nunca muda. Uma tecla atribuída a dois comandos aparece em vermelho e precisa ser corrigida antes de você salvar.

## Mouse

- **Roda do mouse**: {{ui:Rolar para cima aproxima}} (o padrão) ou {{ui:Rolar para cima afasta}}, e a velocidade. Um pinçar no trackpad sempre dá zoom no sentido em que os dedos se movem.
- **Fazer pan na folha com**: o botão do meio, o botão direito, ou os dois. Um arraste com o botão esquerdo sobre o papel vazio e {{key:Space}} com um arraste sempre fazem pan; um clique com o botão direito sem arrastar sempre conclui um trecho ou um contorno.
- **Arrastar nas visualizações 3D**: {{ui:Próprio de cada visualização}} mantém os botões da visualização 3D de conferência (esquerdo e do meio orbitam, direito faz pan). Ou defina os botões do meio e direito para orbitar, fazer pan, dar zoom ou nada; {{key:Shift}} com o botão troca orbitar e pan. O botão esquerdo sempre orbita e seleciona.

## Leve para outros lugares

{{ui:Exportar}} salva o estilo em uso como um pequeno arquivo `.ccinput.json`; {{ui:Importar…}} adiciona um, de outro computador ou de um colega. Um arquivo importado só pode apontar para os comandos do próprio TakeoffCraft: o que houver além disso é deixado de fora e contado na linha de status. {{ui:Excluir este estilo}} remove um dos seus.

:::note
Estas configurações ficam neste navegador. {{ui:Usar este estilo em todos os aplicativos}}, sob os cartões de estilo, faz com que cada aplicativo abra no estilo correspondente (sua própria barra de ferramentas, uma barra de menus ou uma faixa de opções), com as alterações que você fez em cada aplicativo. O TakeoffCraft não tem um estilo com linha de comando: quando um é escolhido para todos os aplicativos, o TakeoffCraft mantém a sua própria barra de ferramentas.
:::

A {{ui:Faixa de opções do levantamento}} também é a faixa de opções do layout {{ui:Faixa de opções e navegador do projeto}} ({{ui:Configurações}} › {{ui:Global}} › {{ui:Layout}}): veja [A tela do TakeoffCraft](topic:workspace).

Relacionados: [Teclado e mouse](topic:keyboard) · [Configurações do TakeoffCraft](topic:settings) · [Vindo de outros programas de levantamento](topic:coming-from)
