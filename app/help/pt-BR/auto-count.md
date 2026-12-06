---
title: Contar um símbolo automaticamente
summary: Marque um símbolo com uma caixa, deixe o TakeoffCraft encontrar os outros nesta folha ou em todas as folhas abertas, revise as correspondências com o controle deslizante e adicione-as de uma vez.
keywords: qualquer ângulo, girado, virado, outra escala, escala diferente, contagem automática, contar automaticamente, busca de símbolos, encontrar símbolos, padrão, modelo, semelhança, detectar, ferramenta de contagem
from: db838dbc
---

{{ui:Contagem automática}} encontra todas as cópias de um símbolo depois que você marca um com uma caixa. Depois você revisa as correspondências na folha e adiciona as que aceita como marcas de contagem. É um auxiliar, não uma garantia: revise sempre antes de adicionar.

## Encontrar os símbolos

1. Crie ou clique em um item de contagem em {{ui:Itens}}.
2. Abra uma folha onde o símbolo aparece.
3. Escolha {{ui:Contagem automática}} (guia Levantamento, grupo Medir; no layout clássico, a barra de ferramentas), ou pressione {{key:S}}.
   Uma barra aparece no topo da folha: "Arraste uma caixa em volta de um símbolo nesta folha."
4. Para pesquisar em todas as folhas abertas, e não só nesta, marque {{ui:Buscar em todas as folhas abertas}}.
5. Aproxime o zoom para ver bem o símbolo e depois arraste uma caixa justa em volta de uma cópia dele. Inclua o símbolo inteiro; o papel em branco ao redor é cortado.
   A barra mostra "Pesquisando…" com uma barra de progresso e um botão {{ui:Cancelar}}. A página continua respondendo: você pode dar zoom, fazer pan e mudar de folha. Escolher outra ferramenta, ou {{key:Esc}}, cancela a busca.
6. Ao terminar, as correspondências aparecem na folha como caixas na cor do item, e a barra mostra um resumo como "22 correspondências, 19 para adicionar (3 já contados). Clique em uma caixa para rejeitar ou restaurar."

Em {{ui:Contagem automática}}, arrastar sobre a folha desenha uma caixa em vez de fazer pan. Para fazer pan, segure {{key:Space}} e arraste, ou arraste com o botão do meio.

## Revisar as correspondências

- **Clique em uma caixa** para rejeitá-la. Uma caixa rejeitada fica tracejada e riscada. Clique de novo para restaurá-la.
- **Mova o controle deslizante {{ui:Semelhança}}** (de 50% a 95%, começando em 75%). Valores mais altos mostram só as correspondências próximas; valores mais baixos mostram as mais aproximadas. O controle só filtra o que foi encontrado; ele não pesquisa de novo.
- **Já contado**: correspondências em um ponto que já tem uma marca de contagem deste item começam rejeitadas, para que você não conte nada duas vezes.
- **Outras folhas**: quando você pesquisou em todas as folhas abertas, mude de folha pela lista de {{ui:Folhas}} ou com {{key:PageDown}} e revise cada uma. O resumo informa em quantas folhas há correspondências.

## Adicioná-las

Escolha {{ui:Adicionar}}. O botão diz quantas, por exemplo "Adicionar 19 marcas".
As marcas de contagem são adicionadas no centro de cada caixa aceita: "19 marcas de contagem adicionadas a "Tomada duplex". Ctrl+Z remove todas."

O lote inteiro é um único passo de desfazer, então um {{key:Mod+Z}} o remove.

Para descartar a revisão sem adicionar nada, escolha {{ui:Descartar}} ou pressione {{key:Esc}}. Escolher outra ferramenta também a descarta.

## O que ela encontra e o que deixa passar

TakeoffCraft compara o desenho, como pixels, com o símbolo que você marcou.

- Encontra o símbolo girado em 0°, 90°, 180° e 270°. Marque {{ui:Qualquer ângulo (mais lento)}} na barra de contagem automática antes de desenhar a caixa para encontrá-lo também em qualquer ângulo: ela testa a cada 15° e depois refina cada achado até grau e meio. Isso leva cerca de seis vezes mais tempo. Não encontra um símbolo espelhado (a menos que o símbolo pareça igual espelhado).
- Com {{ui:Buscar em todas as folhas abertas}} marcado, uma folha em outra escala é pesquisada no tamanho que o símbolo tem ali: um aparelho desenhado em escala numa planta de 1/8" tem metade do tamanho que tem numa planta de 1/4", e ainda assim é encontrado. Essa folha também é pesquisada no tamanho da própria caixa, para etiquetas e símbolos impressos num único tamanho em todas as folhas. Isso exige uma escala nas duas folhas; uma folha sem escala é pesquisada apenas no tamanho da caixa.
- Símbolos muito parecidos podem corresponder entre si: uma tomada duplex e uma quádrupla, ou duas etiquetas de aparelho que diferem por uma letra. Suba o controle até restarem só as corretas e rejeite as outras à mão.
- Um símbolo atravessado por outras linhas, hachuras ou textos pontua menos e pode precisar de um ajuste mais baixo no controle.
- Caixas muito pequenas são recusadas: "Essa caixa é pequena demais. Desenhe-a em volta do símbolo inteiro." Uma caixa vazia também é recusada: "Essa caixa está quase vazia. Desenhe-a em volta de um símbolo."
- Uma folha que ficaria muito grande no tamanho necessário para este símbolo é ignorada, e o resumo diz "1 folha grande demais para pesquisar neste tamanho de símbolo." Marque um símbolo maior ou conte essa folha à mão.

Se nada for encontrado, a barra de status diz "Nenhuma correspondência. Reduza o controle Semelhança ou marque o símbolo com uma caixa mais justa."

## Velocidade e navegadores

A busca roda em um processo em segundo plano, então a página continua respondendo e você pode cancelar a qualquer momento. Cada folha é primeiro desenhada no tamanho de trabalho na própria página, o que pode fazer uma folha muito grande pausar por um instante. Funciona no Chrome, Edge, Firefox e Safari atuais. Pesquisar muitas folhas demora mais; a barra de progresso avança folha por folha. Offline, a contagem automática funciona quando a barra do aplicativo mostra {{ui:Pronto para uso off-line}}: {{ui:Salvar para uso off-line}} mantém o processo em segundo plano também. Veja [Trabalhar offline](common:offline).
