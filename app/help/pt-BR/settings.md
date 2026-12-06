---
title: Configurações do TakeoffCraft
summary: Mostrar polegadas até 1/16, 1/8 ou 1/4, começar novos itens com uma porcentagem de perda, escolher onde começa o controle da contagem automática, encaixar nas linhas do desenho ou em 45° sem segurar Shift, definir a largura de porta que o preenchimento de ambiente fecha e escolher o indicador de canto da visão 3D.
keywords: configurações, preferências, opções, precisão, frações, polegadas, arredondamento, perda, perda padrão, contagem automática, limite, semelhança, controle deslizante, snap, 45, ângulo, shift, cubo de vista, ícone de eixos, indicador de canto, 3d, pesquisar configurações, encontrar uma configuração
from: 3d3bc4b2
---

Abra {{ui:Configurações}} com a engrenagem na barra do aplicativo ou com {{key:Mod+,}}. A primeira guia, {{ui:TakeoffCraft}}, guarda as configurações que pertencem a este aplicativo; {{ui:Geral}} guarda as que todos os aplicativos do CadCraft compartilham (tema, painéis, barra de ferramentas). As configurações do TakeoffCraft existem só no aplicativo: você as muda aqui, e este navegador as lembra. {{ui:Redefinir configurações do TakeoffCraft}} as devolve ao padrão.

## Pés e polegadas

Mostrar comprimentos até o 1/16" mais próximo (o padrão), 1/8" ou 1/4". Isso muda como os comprimentos aparecem na folha, nos painéis, nos quantitativos e na barra de status.

Só a exibição é arredondada. Quantitativos, custos e exportações são calculados a partir dos comprimentos exatos, e as exportações sempre mostram 1/16".

## Perda inicial

A porcentagem de perda com que todo item novo começa: 0% (o padrão), 2%, 3%, 5%, 7.5%, 10%, 15% ou 20%. Você ainda pode digitar outra perda para cada item, no editor do item ou direto na tabela de quantitativos. Os itens que você já tem mantêm a própria perda.

## Contagem automática: onde começa o controle de semelhança

Onde o controle {{ui:Semelhança}} fica quando uma busca de [Contagem automática](topic:auto-count) termina, de 50% a 95%; 75% é o padrão. Valores mais baixos oferecem mais parecidos para você rejeitar; valores mais altos oferecem menos. Você ainda pode mover o controle durante cada revisão.

## Snap nas linhas do próprio desenho

Ligado por padrão. Enquanto você mede ou calibra, um ponto perto de uma linha do PDF salta para a extremidade dela, o ponto médio, um cruzamento ou o ponto mais próximo nela. {{key:F3}} e {{ui:Snap}} na barra de status também ligam e desligam isso. Mais: [Snap nas linhas do desenho](topic:snap-to-the-drawing).

## Preenchimento de ambiente: a largura de abertura que ele fecha

{{ui:O preenchimento de ambiente fecha vãos de até}} define a largura de um vão de porta ou de uma falha que a ferramenta {{ui:Ambiente}} trata como fechado: de 3'-0" a 8'-0", 4'-0" por padrão. Mais largo que sua porta mais larga faz um ambiente invadir o seguinte; mais estreito que uma porta deixa o ambiente aberto. Veja [Preencher um ambiente com um clique](topic:measure-areas#fill-a-room-with-one-click).

## Snap a 45° sem segurar Shift

Desligado por padrão. Quando ligado, trechos, contornos, recortes e cantos arrastados vão para 0°, 45°, 90° ou 135° a partir do último ponto, sem segurar {{key:Shift}}; segure {{key:Shift}} para clicar em qualquer ângulo. A barra de status então diz "Encaixa em 45°; Shift libera o ângulo". O ponto que você clica sobre a curva de um arco e os círculos nunca encaixam; a extremidade de um arco encaixa.

## Tamanho do marcador de contagem

Quão grandes são os pontos de contagem: {{ui:Extra pequeno}}, {{ui:Pequeno}}, {{ui:Médio}} (o padrão: o tamanho que os pontos sempre tiveram) ou {{ui:Grande}}. O tamanho se mantém na tela em todo zoom, e o PDF marcado desenha cada ponto no mesmo tamanho no papel, qualquer que seja o tamanho da folha, então o PDF a 100% parece com a tela. Mais: [Contar à mão](topic:count-by-hand#dot-size-on-screen-and-in-the-pdf).

## Indicador de canto

Só para a [visão 3D de conferência](topic:check-in-3d): {{ui:Cubo de vista}} (o padrão: um cubo no canto superior direito para clicar, arrastar e girar), {{ui:Ícone de eixos}} (um pequeno marcador X, Y, Z no canto inferior direito) ou {{ui:Nenhum}}. Muda na hora e fica guardado neste navegador. A folha plana nunca mostra nenhum.

## Ferramenta Caminho: o maior vão que ela une

{{ui:Ferramenta Caminho: maior vão para unir}} é a distância máxima entre duas extremidades de linha para que contem como um só caminho, em pontos de PDF (0.05 a 60; 1.5 por padrão). As linhas de um desenho muitas vezes param um pouco antes umas das outras. Valores maiores unem mais; valores menores mantêm as linhas separadas. {{key:[}} e {{key:]}} mudam o valor enquanto você escolhe, e este campo acompanha. Veja [Escolher as linhas](topic:pick-the-lines).

## Pesquisar as configurações

Digite na caixa **Pesquisar configurações** no topo de {{ui:Configurações}} (ou pressione {{key:Ctrl+F}} com Configurações aberta) para achar uma configuração sem saber em qual guia ou seção ela está. A busca olha o nome da configuração, o texto de ajuda e o nome da seção em que ela está, nas duas guias. Cada palavra que você digita restringe a lista; uma seção cujo próprio nome corresponde mostra tudo nela. Enquanto você pesquisa, a lista de seções sai do caminho e cada correspondência aparece uma após a outra, com as partes dobradas que contêm uma correspondência abertas. Se nada corresponder, Configurações diz "Nenhuma configuração corresponde". Pressione {{key:Esc}} para limpar a caixa (pressione de novo para fechar Configurações), ou escolha uma guia para voltar à visão normal.
