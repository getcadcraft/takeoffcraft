---
title: Conferir o levantamento em 3D
summary: Veja as paredes, lajes e contagens da folha aberta de pé sobre o desenho, orbite ao redor delas e clique em uma para selecionar a marca dela.
keywords: png, imagem, figura, captura de tela, empilhar, pavimentos, níveis, cota, glb, gltf, exportar 3D, espessura da parede, altura da base, vão, verga da porta, 3d, três d, conferir, vista, paredes, altura da parede, laje, profundidade, volume, orbitar, modelo, seleção por clique, isométrica, perspectiva
from: eb44a6b6
---

A visualização 3D é uma conferência, não um segundo desenho: ela coloca em pé, sobre a própria folha, o levantamento da folha que está na tela, para que uma parede faltando, uma laje duplicada ou uma contagem solta apareçam de imediato.

Antes de começar: a folha precisa de uma escala ([Definir a escala](topic:set-the-scale)). Alturas e profundidades precisam de medidas reais; por isso, em uma folha sem escala, {{ui:3D}} avisa isso e permanece na folha plana.

## Abrir a visualização 3D

1. Mostre a folha que você quer conferir.
2. Escolha {{ui:3D}} na barra que mostra o nome e a escala da folha, ou pressione {{key:3}}.
   Na primeira vez, a visualização 3D demora um pouco para carregar. A folha é desenhada no chão, e o levantamento fica de pé sobre ela, na cor de cada item.
3. Para voltar, escolha {{ui:3D}} de novo, {{ui:Voltar à folha}}, ou pressione {{key:3}}. Escolher uma ferramenta de desenho (Linear, Área, Contagem e assim por diante) também volta à folha, já que as marcas são desenhadas na folha plana.

Ela mostra a folha na tela; troque de folha na lista de folhas, ou com {{key:PageDown}} e {{key:PageUp}}, e a visualização 3D acompanha. Para ver vários pavimentos ao mesmo tempo, empilhe-os (abaixo).

## O que você vê

| Marca | Em 3D |
|---|---|
| Trecho linear, item com altura | Uma parede com essa altura ao longo do trecho. Trechos curvos seguem a curva. |
| Trecho linear, item sem altura | Uma linha na folha. Informe uma altura para o item em **Item** para colocá-la de pé. |
| Área, item com profundidade | Uma laje com essa profundidade, com os recortes abertos. |
| Área, item sem profundidade | Uma placa fina de 2", para que ela continue aparecendo. |
| Contagem | Um pequeno poste em cada ponto contado. |

A altura é o campo {{ui:Altura}} de um item linear, e a profundidade é o campo {{ui:Profundidade}} de um item de área, em **Item** (veja [Criar itens do levantamento](topic:create-items)). Altere o valor e a visualização 3D é atualizada na hora. A nota sob o nome da folha informa o que ela contém, por exemplo "Esta folha em 3D: 2 paredes, 1 laje, 3 contagens", e quantos trechos ou áreas não têm altura ou profundidade. Os cliques passam pela nota e chegam à visualização.

Os números não mudam em 3D: a área de uma parede é o seu comprimento exato vezes a altura, e o volume de uma laje é a sua área líquida (contorno menos recortes, com curvas exatas) vezes a profundidade. As curvas são desenhadas como pequenos trechos retos somente na tela.

## Girar a visão

| Ação | O que faz |
|---|---|
| Arraste, ou arraste com o botão do meio | Orbitar ao redor do levantamento. |
| {{key:Shift}} + arraste, ou arraste com o botão direito | Pan. |
| Roda do mouse | Zoom para dentro e para fora, no ponteiro. |
| Deslizar com dois dedos no trackpad | Orbitar ({{key:Shift}} faz pan). Pinçar dá zoom. |
| {{ui:Iso}}, {{ui:Superior}}, {{ui:Frontal}}, {{ui:Posterior}}, {{ui:Esquerda}}, {{ui:Direita}}, {{ui:Inferior}} | Vistas padrão, enquadradas no levantamento. A visualização 3D abre em {{ui:Iso}}. |
| {{ui:Perspectiva}} | Perspectiva ligada ou desligada (paralela quando desligada). |
| {{ui:Zoom extensão}} ou {{key:F}} | A folha inteira. |
| {{ui:Folha}} | Mostra ou oculta o desenho no chão. |
| O cubo de vista, no canto superior direito | Clique em uma face, aresta ou canto para olhar de lá; arraste-o para orbitar; arraste o anel da bússola para girar; o botão de casa volta para {{ui:Iso}}. |

O canto mostra um cubo de vista, um pequeno ícone de eixos X, Y, Z, ou nada: escolha em {{ui:Configurações}}, na guia TakeoffCraft, em **Indicador de canto** ([Configurações do TakeoffCraft](topic:settings)). A folha plana não tem indicador de canto.

:::touch
Um dedo orbita; dois dedos pinçam para dar zoom e se movem para fazer pan. Um toque seleciona.
:::

## Paredes com espessura, base e vãos

Um item linear com altura fica de pé como uma faixa fina. Para vê-lo como uma parede real, informe a forma do item em **Em 3D**, nas suas configurações:

- **Espessura da parede** (8", 0.2 m): a parede vira um sólido, centralizado na linha que você desenhou, com cantos em meia-esquadria.
- **Altura da base**: a parede começa essa distância acima do piso (um sofito, um trecho de armário superior). Itens de área também têm esse campo: um forro em 9'-0".
- **Altura da verga**: um segmento deduzido (uma porta, [Deduzir parte de um trecho](topic:measure-linear#deduct-a-part-of-a-run)) mantém a parede acima dessa altura, então uma porta aparece como porta. Sem ele, um segmento deduzido deixa uma abertura até o topo.

Espessura e altura da base só dão forma à visualização 3D: as quantidades continuam as mesmas. A altura da verga também é contada: a parede que sobra acima de cada segmento deduzido (seu comprimento vezes a altura da parede, menos a verga) é somada à área de parede do item, então chega aos totais, à lista de Itens, ao orçamento e às suas exportações.

## Empilhar os pavimentos

1. Abra os PDFs de cada pavimento.
2. Na visualização 3D, escolha {{ui:Níveis…}} e digite a cota de cada pavimento, como `0` para o térreo e `12'` para o seguinte. Um campo em branco deixa a folha de fora.
3. Escolha {{ui:Empilhar}}. Cada folha com nível mostra seu levantamento na altura dela; a folha na tela fica sob o próprio pavimento, e as outras aparecem só com contorno. A nota informa quantos pavimentos estão empilhados.

As folhas se alinham pela posição na página, então isso funciona para plantas de pavimentos plotadas do mesmo jeito (mesmo tamanho e posição de folha). Uma folha com nível, mas sem escala, fica de fora, e a nota informa isso. Escolha {{ui:Empilhar}} de novo para tratar uma folha de cada vez. Os níveis são salvos com o levantamento.

## Salvar a visualização 3D como imagem

Escolha {{ui:PNG}} na barra 3D para uma imagem da visualização como ela está na tela (`… 3D.png`); {{key:Shift}} + clique em {{ui:PNG}} a deixa com o dobro do tamanho (`… 3D@2x.png`), para impressão.

## Salvar a visualização 3D como modelo

Escolha {{ui:GLB}} na barra 3D. Você recebe um arquivo `.glb` (glTF, binário) do que a visualização mostra — o pavimento na tela, ou todos os pavimentos empilhados — que outros programas 3D abrem: um objeto por marca, com o nome do seu item, na cor do item, em metros, com Y para cima. A própria folha e os contornos não estão incluídos.

## Selecionar uma marca no 3D

Clique em uma parede, laje, placa ou poste. Sua marca se torna a marca selecionada, exatamente como se você tivesse clicado nela na folha: ela aparece em **Marca selecionada**, o item dela se torna o atual, e a barra de status mostra o comprimento e a altura, ou a área, a profundidade e as cubic yards. {{key:Shift}} + clique adiciona marcas à seleção ou as retira. {{key:Delete}} exclui as marcas selecionadas, e {{key:Mod+Z}} as traz de volta; {{key:Esc}} não seleciona nada. De volta à folha, as mesmas marcas continuam selecionadas.

:::tip
O desenho segue o tema: em Modelo, a folha no chão fica escura, como a visão plana.
:::
