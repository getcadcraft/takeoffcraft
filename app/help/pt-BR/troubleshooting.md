---
title: Solução de problemas
summary: Sintomas, causas e correções para as mensagens e surpresas que você pode encontrar no TakeoffCraft, citadas como o aplicativo as mostra.
keywords: problemas, erros, não funciona, correção, ajuda, recusado, não mede, sem escala, marcas ausentes, falha na exportação, offline, toque
from: c769b545
---

O TakeoffCraft explica a maioria das recusas na barra de status, na parte inferior da janela. Encontre a mensagem abaixo.

## Abrindo arquivos

| Mensagem ou sintoma | Causa | Correção |
|---|---|---|
| O leitor de PDF não pôde ser carregado. Recarregue a página para tentar de novo. | O leitor de PDF do aplicativo não carregou, geralmente porque você está offline e o aplicativo nunca foi salvo para uso offline. | Reconecte e recarregue. Depois escolha {{ui:Salvar para uso off-line}} e aguarde {{ui:Pronto para uso off-line}}; veja [Trabalhar offline](common:offline). |
| (name) está protegido por senha. Abra uma cópia sem proteção. | O PDF precisa de senha para abrir. | Peça uma cópia sem proteção, ou remova a senha em um programa de PDF em que você confie. |
| (name) não pôde ser lido como PDF (…) | O arquivo está danificado ou não é realmente um PDF. | Baixe-o de novo, ou salve-o de novo pelo programa que o criou. |
| (name) já está aberto. | O mesmo PDF (mesmo conteúdo) já está aberto. | Nada a fazer. |
| O TakeoffCraft abre PDFs, desenhos e projetos .takeoffcraft (projetos .json mais antigos também). Ignorados: … | Outros tipos de arquivo foram soltos. | Converta os desenhos para PDF primeiro. |
| Nada acontece ao soltar arquivos | Os arquivos foram soltos fora da janela do navegador, ou o navegador abriu o PDF em uma nova guia. | Solte sobre a própria página do TakeoffCraft; o quadro "Solte PDFs, desenhos DWG ou DXF, ou um projeto .takeoffcraft" aparece quando funcionará. |
| Abrir um conjunto grande demora um pouco | Cada PDF é lido por inteiro para gerar sua impressão digital. | Aguarde a mensagem "Abrindo (name)…" sumir. As miniaturas aparecem conforme você rola. |

## Medição

| Mensagem ou sintoma | Causa | Correção |
|---|---|---|
| Abra um PDF primeiro. | Nenhuma folha está aberta. | Abra um PDF. |
| Esta folha ainda não tem escala, então não pode ser medida. Escolha uma escala predefinida ou calibre primeiro (as contagens funcionam sem ela). | As ferramentas linear, área, círculo e recorte precisam de escala. | [Definir a escala](topic:set-the-scale). |
| Crie primeiro um item linear (dê-lhe um nome em Itens), depois clique na folha. | Não existe item desse tipo. | Preencha o formulário {{ui:Novo item}} que abriu e escolha {{ui:Adicionar}}. |
| Escolha primeiro um item para levantar (painel Itens). | O item atual foi excluído. | Clique em um item em {{ui:Itens}}. |
| Um trecho precisa de pelo menos dois pontos. | Você concluiu após um clique. | Clique em pelo menos dois pontos. |
| Uma área precisa de pelo menos três pontos. | Poucos cantos. | Clique em pelo menos três cantos. |
| O contorno cruza a si mesmo, então a área ficaria errada. Desenhe-o de novo sem cruzar. | Uma forma de oito. | Desenhe como duas áreas, ou percorra a borda em ordem. |
| Esses pontos não delimitam área alguma. | Todos os pontos estão em uma mesma linha. | Clique em cantos que delimitem um espaço. |
| Selecione primeiro uma marca de área (ferramenta Selecionar), depois escolha Recorte e desenhe o furo dentro dela. | {{ui:Recorte}} precisa de uma área selecionada. | Pressione {{key:V}}, clique na área, depois {{key:X}}. |
| Um recorte precisa ficar totalmente dentro da área. | O furo cruza ou sai do contorno. | Desenhe o furo dentro da área. |
| Os recortes não podem se sobrepor. | Dois furos se sobrepõem. | Desenhe um furo em volta dos dois, ou mantenha-os separados. |
| … O ponto foi devolvido ao lugar. | Um canto arrastado faria o contorno cruzar a si mesmo ou empurraria um furo para fora. | Arraste para um lugar que mantenha a forma válida. |
| Clique em um ponto na borda do círculo, longe do centro. | O segundo clique ficou perto demais do centro. | Clique mais afastado. |
| Os cliques fazem pan na folha em vez de adicionar pontos | O ponteiro se moveu mais do que alguns pixels com o botão pressionado; isso conta como arraste. | Clique sem mover, especialmente no trackpad. |
| Shift não faz snap | Você está colocando um ponto em um arco, ou desenhando um círculo. | O snap de 45° vale apenas para segmentos retos. |
| Os pontos saltam para uma linha próxima | O snap nas linhas do desenho está ativado. | Dê zoom para clicar entre as linhas, ou pressione {{key:F3}} para desativar o Snap. |
| Nenhum marcador de snap aparece | O Snap está desativado, a folha é um escaneado, ou a ferramenta não faz snap (Contagem, Contagem automática, colagem). | Pressione {{key:F3}}; em um escaneado não há linhas para fazer snap. |
| O comprimento está errado | A escala está errada (muitas vezes um PDF redimensionado com uma predefinição). | Use {{ui:Conferir}} em uma dimensão conhecida, depois {{ui:Calibrar}}. |

## Escala

| Mensagem ou sintoma | Causa | Correção |
|---|---|---|
| Escolha dois pontos mais afastados. | Os pontos de calibração estão quase um sobre o outro. | Calibre em uma dimensão maior. |
| Uma mensagem na caixa de calibração, como "Essa distância não pôde ser lida" | A distância está em um formato que o TakeoffCraft não consegue ler. | Veja [Entrada de comprimento, preço unitário e percentual](topic:entry-formats). |
| Esta folha ainda não tem escala, então não há nada para conferir. Calibre-a ou escolha uma predefinição. | {{ui:Conferir}} em uma folha sem escala. | Defina uma escala primeiro. |
| A lista {{ui:Predefinida}} está em cinza | Nenhuma folha está aberta. | Abra um PDF. |

## Quantidades e fórmulas

| Mensagem ou sintoma | Causa | Correção |
|---|---|---|
| Incompleto: … (fora dos totais) | Um erro de fórmula, ou marcas em folhas sem escala. | Veja [Ler quantidades e o orçamento](topic:read-quantities#the-incomplete-warning). |
| +(n) sem escala ao lado de um item | Algumas das suas marcas estão em folhas sem escala. | Defina uma escala para essas folhas. |
| Erro de fórmula: … | A fórmula não pode ser calculada. | Veja [Linguagem de fórmulas](topic:formulas#errors). |
| Este item tem marcas, então seu tipo não pode mudar. | O tipo fica travado quando há marcas. | Crie um novo item do outro tipo e desenhe as marcas com ele. |
| Um item precisa de um nome. | O campo de nome foi esvaziado. | Digite um nome. |
| Digite um valor como 12.50. / Digite um percentual como 10 ou 7.5. | Um preço unitário ou perda não pôde ser lido. | Veja [Entrada de comprimento, preço unitário e percentual](topic:entry-formats). |
| Um total parece duplicado | O item tem preços unitários próprios e componentes que trazem o mesmo custo. | Defina os preços unitários próprios do item como 0 quando os componentes carregarem o custo. |
| As marcas deste item estão em PDFs que não estão abertos. | Você clicou em um item cujas marcas estão todas em PDFs que você não abriu. | Abra esses PDFs; os nomes deles estão listados em {{ui:Folhas}}. |

## Contagem automática

| Mensagem ou sintoma | Causa | Correção |
|---|---|---|
| Essa caixa é pequena demais. Desenhe-a em volta do símbolo inteiro. | A caixa é minúscula. | Dê zoom e desenhe a caixa em volta do símbolo inteiro. |
| Essa caixa está quase vazia. Desenhe-a em volta de um símbolo. | A caixa tem apenas papel. | Desenhe a caixa em volta do próprio símbolo. |
| Nenhuma correspondência. Diminua o controle {{ui:Semelhança}}, ou desenhe a caixa mais justa no símbolo. | Nada atingiu pontuação suficiente. | Desenhe a caixa bem justa no símbolo, ou arraste o controle {{ui:Semelhança}} para baixo. |
| Correspondências demais, incluindo símbolos errados | Símbolos parecidos pontuam perto do real. | Suba o controle {{ui:Semelhança}} e clique nas caixas erradas para rejeitá-las. |
| Correspondências ausentes em outras folhas | Essas folhas desenham o símbolo em outro tamanho, ou em um ângulo que não é um passo de 90°. | Pesquise essas folhas com uma caixa desenhada ali, ou conte à mão. |
| (n) folhas eram grandes demais para pesquisar neste tamanho de símbolo. | A folha ficaria grande demais no tamanho de trabalho. | Desenhe uma caixa em um símbolo maior, ou conte essa folha à mão. |
| A pesquisa falhou: … | A pesquisa em segundo plano parou. | Tente de novo; recarregue a página se se repetir (salve antes). Offline, só funciona quando a barra do aplicativo mostrar {{ui:Pronto para uso off-line}}. |
| Arrastar desenha uma caixa em vez de fazer pan | É assim que a {{ui:Contagem automática}} funciona. | Mantenha {{key:Space}} pressionado e arraste, ou arraste com o botão do meio. |

## Salvando e exportando

| Mensagem ou sintoma | Causa | Correção |
|---|---|---|
| Nada para exportar ainda: crie um item e faça o levantamento dele. | Não há itens. | Crie um item primeiro. |
| Ainda não há marcas nos PDFs abertos. | {{ui:PDF marcado}} não tem o que desenhar nos PDFs abertos. | Abra os PDFs que têm marcas. |
| Este PDF está protegido por senha ou criptografado, então não é possível gravar uma cópia marcada. … | O PDF está criptografado. | Exporte {{ui:XLSX}} no lugar, ou use uma cópia sem criptografia do PDF (ela então precisa do próprio levantamento, já que é outro arquivo). |
| Não foi possível gravar o PDF marcado: … | Muitas vezes: offline, e o aplicativo não foi salvo para uso offline, então o gravador de PDF está ausente. | Fique online e escolha {{ui:PDF marcado}} de novo. Para evitar isso, escolha {{ui:Salvar para uso off-line}} e aguarde {{ui:Pronto para uso off-line}}. |
| Só um PDF marcado foi baixado | O navegador bloqueou vários downloads de uma vez. | Permita vários downloads para este site e exporte de novo. |
| (file) não é um projeto do TakeoffCraft (não é um JSON válido). / Este não é um arquivo de projeto do TakeoffCraft. | Arquivo errado, ou um arquivo danificado. | Escolha o arquivo `.takeoffcraft` (ou um `.takeoff.json` mais antigo). |
| Este projeto foi salvo por um TakeoffCraft mais novo. Abra-o lá. | O arquivo vem de uma versão mais nova. | Abra-o na versão mais nova. |
| (n) marcas foram danificadas e deixadas de fora. | Parte do arquivo foi danificada ou editada à mão. | O restante abriu. Desenhe de novo as marcas que faltam, ou abra uma cópia mais antiga. |
| Marcas ausentes após reabrir | Os PDFs não estão abertos, ou um deles foi alterado. | Veja [Salvar e reabrir um levantamento](topic:save-and-reopen#when-a-pdf-has-changed). |
| O navegador pergunta "Sair do site?" | Há alterações não salvas. | Fique e salve com {{key:Mod+S}}. |

## Teclas e mouse

| Sintoma | Causa | Correção |
|---|---|---|
| As teclas de letra não fazem nada | O cursor está em um campo (busca, editor de item, tabela). | Clique na folha, ou pressione {{key:Tab}} para sair do campo. |
| A roda dá zoom em vez de rolar | A roda sempre dá zoom na folha. | Arraste para fazer pan. |
| A página inteira ficou maior ou menor | Zoom do navegador ({{key:Mod+Plus}} ou {{key:Mod+Minus}}). | Pressione {{key:Mod+0}}. Dê zoom na folha com a roda, ou com {{key:Plus}} e {{key:Minus}} sem modificadores. |
| Uma marca desapareceu quando pressionei Backspace | Backspace exclui a marca selecionada quando você não está desenhando. | {{key:Mod+Z}} a traz de volta. |
| Clicar com o botão direito não conclui em um Mac | Control+clique chega como um clique normal. | Use um clique com dois dedos com o clique secundário ativado, ou pressione {{key:Enter}}. |

## Telas sensíveis ao toque

Em uma tela sensível ao toque:

- **Toque** coloca um ponto (ou seleciona uma marca com {{ui:Selecionar}}). Um dedo arrastando faz pan.
- **Dois dedos** pinçam para dar zoom em torno do ponto entre eles, e fazem pan quando se movem juntos. Colocar um segundo dedo cancela o que o primeiro começou, então um pinçar nunca deixa um ponto para trás.
- **Concluir** um trecho ou um contorno com uma **pressão longa** (o clique com o botão direito), um **toque duplo**, ou {{ui:Concluir}} na barra na parte inferior da folha. A mesma barra tem {{ui:Posterior}} (leva o último ponto de volta) e {{ui:Cancelar}}. Áreas também se fecham tocando o primeiro ponto.
- Os dedos têm alvos maiores: os pontos fazem snap, fecham e são escolhidos a partir de mais longe, e as alças dos cantos são maiores.

Digitar comprimentos exige teclado; o teclado na tela funciona quando a caixa {{ui:Digite}} está em foco.

Em um tablet, um teclado e um mouse ou trackpad tornam o levantamento bem mais fácil.

## Trabalhar offline

| Botão ou sintoma | Causa | Correção |
|---|---|---|
| {{ui:Não foi possível salvar}} | Alguns arquivos do aplicativo não foram baixados ao salvar para uso offline. | Verifique sua conexão e escolha o botão de novo. |
| {{ui:Uso off-line indisponível}} | Janelas privadas e alguns computadores gerenciados bloqueiam cópias offline. | Use uma janela normal, ou outro navegador. |
| "Salvando…" nunca começa | Você está offline; salvar precisa de conexão. | Salve enquanto estiver online. |
| O aplicativo está antigo após uma atualização | A cópia offline é de um dia anterior. | Online, escolha {{ui:Pronto para uso off-line}}, depois {{ui:Salvar de novo (obter a versão mais nova)}}. |
| Você quer o espaço de volta | A cópia offline tem cerca de 6 MB. | Escolha {{ui:Pronto para uso off-line}}, depois {{ui:Remover a cópia off-line}}. |

Veja [Trabalhar offline](common:offline).

## Ainda com problemas

Recarregue a página se o aplicativo parar de responder. Seu levantamento se perde ao recarregar, a menos que você o tenha salvo, então salve primeiro com {{key:Mod+S}}, se puder. Para dúvidas sobre o navegador, veja [Navegadores e computadores](common:browsers).
