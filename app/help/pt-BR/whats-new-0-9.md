---
title: Novidades na versão 0.9 (anteriores)
summary: Leia comprimentos em metros, centímetros ou milímetros, áreas métricas em m2 com área de parede, predefinições de escala 1:75 e 1:150, unidades de peso e temperatura, Arco com dez métodos, e cursores ao vivo, Seguir e uma lista de pessoas.
keywords: novidades 0.9, versão anterior, novidades, notas de versão, 0.9, mostrar comprimentos como, metros, centímetros, milímetros, métrico, seguir o global, unidades, unidades de exibição, m2, metros quadrados, área de parede, predefinições de escala, 1:75, 1:150, peso, quilogramas, kg, tonelada, ton, lb, temperatura, celsius, fahrenheit, arco, métodos de arco, arco de 3 pontos, raio, ao vivo, cursores, seguir, lista de pessoas, turma, dicas, layout, alterações, 0.8, 0.8.1, versão, novos recursos, contar tudo, legenda, legenda de símbolos, conjunto inteiro, memória de preços, trabalhos anteriores, último trabalho, preço típico, fornecedor, estoque, prazo de entrega, backorder, lista de pedido, falta, painel de problemas, assistente, idiomas, dispositivos de entrada, linhas da barra de ferramentas, dwg
from: 861f74f4
---

Estas são as mudanças do TakeoffCraft 0.9, em comparação com a 0.8.1. É uma versão pequena para este aplicativo: os comprimentos agora podem ser lidos em metros, centímetros ou milímetros, áreas e escalas seguem o trabalho métrico corretamente, e o Arco tem dez formas de desenhar. Sessões Live também mostram quem está onde.

## Novo

### Leia comprimentos em metros, centímetros ou milímetros

- **Mostrar comprimentos como.** {{ui:Configurações}} › {{ui:TakeoffCraft}} tem {{ui:Mostrar comprimentos como}} com {{ui:Seguir o Global}}, {{ui:Pés-polegadas}}, m, cm e mm. {{ui:Seguir o Global}} usa a unidade métrica de comprimento que você marcou com estrela em {{ui:Configurações}} › {{ui:Global}} › {{ui:Unidades}}, e pés e polegadas quando nenhuma está marcada. Isso muda como os comprimentos aparecem na folha, na barra de status e nos painéis, incluindo alturas, profundidade, espessura e os níveis. Um número puro digitado em um campo de altura é lido na unidade mostrada.
- **Só exibição.** Quantitativos, custos e exportações são calculados a partir dos comprimentos exatos. A escolha de 1/16, 1/8 e 1/4 de polegada aparece só para pés e polegadas. Veja [Mostrar comprimentos em metros](topic:show-lengths-in-meters).
- **Unidades de peso.** Um item de {{ui:Quantidade digitada (sem desenho)}} agora pode estar em lb, TON, kg ou t, e ser precificado por unidade.
- **Temperatura.** Todo item tem um campo opcional {{ui:Temperatura}} no editor do item, digitado em graus C ou F. {{ui:Mostrar temperaturas como}} em {{ui:Configurações}} › {{ui:TakeoffCraft}} oferece {{ui:Seguir o Global}}, °C ou °F.

### Áreas e escalas para trabalho métrico

- **Áreas em m2 no desenho.** Uma área medida com um item métrico agora mostra m2 na etiqueta do desenho e no painel de marcações, além da tabela, em vez de SF. A regra: m2 quando o item é precificado em métrico ou quando os comprimentos são mostrados em m, cm ou mm, e SF caso contrário.
- **Área de parede.** Um item linear com altura também mostra a área de parede (comprimento vezes altura) na lista de Itens e como linha de nota abaixo da tabela de quantitativos por item.
- **Predefinições de escala 1:75 e 1:150.** Estão na lista {{ui:Predefinida}} no grupo {{ui:Escala}}, que agora tem 32 escalas. Veja [Predefinições de escala](topic:scale-presets).

### Arco com dez métodos

- Enquanto {{ui:Arco}} estiver ativo (botão da barra de ferramentas ou {{key:R}}), uma caixa {{ui:Método do arco}} aparece na barra da folha: 3 pontos, Início, Centro, Fim, Início, Centro, Ângulo, Início, Centro, Comprimento, Início, Fim, Ângulo, Início, Fim, Direção, Início, Fim, Raio, Centro, Início, Fim, Centro, Início, Ângulo e Centro, Início, Comprimento. Ângulo, comprimento, raio e direção podem ser clicados ou digitados. Funciona em trechos lineares, áreas e recortes. Arquivos salvos antes da 0.9 abrem da mesma forma. Veja [Desenhar arcos com dez métodos](topic:draw-arcs-ten-methods).

### Trabalhar em conjunto

- **Veja os cursores uns dos outros.** Em uma sessão Live, o ponteiro de cada pessoa aparece na folha com o nome e a cor dela, com uma caixa tracejada em volta das marcações que ela selecionou. Pessoas em outra folha são listadas com o nome dessa folha. Veja [Trabalhar em Live com outras pessoas](topic:work-live).
- **Siga uma pessoa, e a lista de pessoas.** O botão {{ui:Pessoas}} em uma sessão Live lista cada pessoa com a ferramenta que usa, a folha em que está e quando editou pela última vez. {{ui:Seguir}} move sua visão com a dela, e o anfitrião pode usar {{ui:Pedir a todos que me sigam}}. Veja [Seguir um colega em uma sessão Live](topic:follow-a-teammate).

## Em todos os aplicativos

- **Dicas e a dica de início.** O texto que aparece ao passar o mouse é uma dica do Bootstrap, e a dica de início pode ser fechada.
- **Barras de guias com rolagem.** A barra de guias de um painel que não cabe rola em vez de ser cortada.
- **Títulos das guias.** A guia do navegador mostra `<documento> - TakeoffCraft | CadCraft`.
- **Layout.** A lista de layouts em {{ui:Configurações}} é uma lista suspensa que mostra o layout escolhido.
- **Idioma.** O idioma que você escolhe agora chega às palavras que a própria página imprime, como Novo, Abrir e Salvar. Idiomas diferentes do inglês são rascunhos de máquina até um falante nativo ter revisado.

## Limites declarados

- Exibição de comprimentos, unidades de peso e temperatura e as novas predefinições foram conferidos por testes e na página. Nem todo painel em todas as unidades foi conferido à mão.
- A lista de pessoas ainda não passou por uma verificação manual com uma turma real de professor e alunos.
- Idiomas diferentes do inglês são rascunhos de máquina.
- Os instaladores do Windows não têm assinatura de código (Mais informações, depois Executar mesmo assim). A imagem de disco do macOS não é notarizada (clique com o botão direito, depois Abrir).

## Anteriores: 0.8 e 0.8.1

Estas são as mudanças do TakeoffCraft 0.8 (lançado em 2026-11-01) e 0.8.1 (2026-11-02), em comparação com a 0.7. Um símbolo de legenda agora pode ser contado em todo o conjunto de uma vez, um levantamento novo pode começar com os preços dos seus trabalhos anteriores, e o levantamento pode ser conferido com o estoque de um fornecedor. A 0.8.1 é uma versão de correções.

### Novo

**Contar tudo no conjunto**

- **Desenhe a caixa da legenda uma vez.** {{ui:Contar tudo}} na barra de ferramentas lê uma legenda de símbolos: arraste uma caixa em volta dos símbolos e dos nomes impressos ao lado. Cada símbolo é listado com a imagem e o nome, e o nome vira o nome do item. Desmarque o que não quiser e escolha {{ui:Contar em N folhas}}. Uma barra mostra a folha que está sendo pesquisada, {{ui:Cancelar}} interrompe a execução, e a página continua utilizável.
- **Todas as folhas em uma execução.** Cada símbolo é contado em todas as folhas abertas. Uma folha desenhada em outra escala é pesquisada nessa escala, e os símbolos são encontrados girados em qualquer ângulo reto. Os próprios símbolos da legenda não são contados na sua folha.
- **Revise antes de adicionar qualquer coisa.** Cada total tem um link por folha ("E-103: 4") que leva a essa folha. Clique em uma caixa de um achado para deixá-la de fora, e clique de novo para trazê-la de volta. O nível de semelhança (50% a 100%) só filtra o que foi encontrado; nada é pesquisado de novo.
- **Um passo de desfazer.** {{ui:Adicionar N marcações}} cria um item de contagem por símbolo com uma marcação em cada achado. Um nome que já é um item de contagem seu é reaproveitado. {{key:Ctrl+Z}} desfaz todos os itens e marcações. O que você aceita também alimenta {{ui:Aprendido}}.
- **Símbolos em qualquer ângulo.** Marque {{ui:Símbolos em qualquer ângulo}} antes de contar para encontrar também símbolos girados por um ângulo que não seja reto. A busca então gira cada símbolo a cada 15 graus, e um símbolo que não é redondo pode levar até seis vezes mais tempo.
- **O que é.** Correspondência simples de símbolos nas suas próprias folhas, sem modelo treinado, e nada sai do seu computador. Num conjunto de 200 folhas inventado, levou 9.4 segundos de ponta a ponta no Chrome em um desktop rápido; conjuntos reais de plantas serão mais lentos. Veja [Contar tudo no conjunto](topic:count-everything).

**Memória de preços dos seus trabalhos**

- **O TakeoffCraft lembra suas taxas.** Ao salvar um levantamento, cada item precificado usado é lembrado pelo nome e tipo: taxa de material, taxa de mão de obra, perda e unidade. Os últimos 12 trabalhos são guardados para cada nome. Fica guardado neste computador junto à Biblioteca de preços, nunca dentro de um arquivo de levantamento, e nada é enviado a lugar nenhum.
- **Comece um levantamento novo a partir dela.** {{ui:Preços}} na barra de ferramentas mostra, para cada item, as taxas do último trabalho, as taxas típicas e a faixa. {{ui:Usar o último}} ou {{ui:Usar o típico}} precificam um item, e {{ui:Precificar N itens sem preço pela memória}} preenche cada item que ainda não tem preço. Cada uso é um passo de desfazer.
- **Trabalhos anteriores.** {{ui:Aprender com um levantamento anterior…}} lembra os itens precificados de um levantamento salvo (.json).
- **Veja, mude, esqueça.** {{ui:Tudo o que foi lembrado}} lista cada nome; o botão de lixeira esquece um, e {{ui:Limpar todos os preços}} esquece todos. Desligue {{ui:Lembrar meus preços quando eu salvar um levantamento}} para parar. Um preço por EA nunca vai para um item por LF. Veja [Memória de preços dos seus trabalhos anteriores](topic:price-memory).

**Estoque e prazos do fornecedor**

- **Confira com a lista de um fornecedor.** {{ui:Suprimento}} na barra de ferramentas recebe a lista de estoque de um fornecedor ({{ui:Adicionar um arquivo de fornecedor…}}), um CSV ou uma planilha, e confere o que o levantamento precisa, com a perda, contra ela. Até cinco arquivos são guardados. Nada é enviado e nada pergunta a um fornecedor: você traz o arquivo.
- **O que ele diz.** Os itens em falta aparecem primeiro: "Falta 120 EA", "Prazo de entrega 21 dias", "Em backorder", "Unidade diferente", "Sem dado de estoque" ou "Em estoque". {{ui:Maior espera desejada (dias)}} começa em 14.
- **Lista de pedido.** {{ui:Lista de pedido (CSV)}} baixa os itens em falta com a quantidade faltante, o fornecedor e o prazo de entrega.
- **Preços para a Biblioteca.** Se o arquivo tiver preços, {{ui:Preços na Biblioteca}} define o preço de material de cada entrada da Biblioteca com o mesmo nome e unidade. Refaça o preço a partir da Biblioteca para trazê-los ao levantamento.
- **No painel de Problemas.** Uma falta é um aviso e uma espera longa é uma nota, sob "Estoque do fornecedor". Você pode aceitar uma com um motivo, e o motivo fica salvo no levantamento. Veja [Conferir o estoque do fornecedor e os prazos de entrega](topic:supplier-stock).

**IA e assistentes**

- **Ferramentas para os três.** Com assistentes permitidos em {{ui:Configurações}}, um assistente pode ler uma legenda (`legend_open`), executar a contagem (`legend_count_start`, depois `legend_count_status` e `legend_count_result`) e adicioná-la (`legend_count_add`, que pode mostrar uma prévia antes). Pode ler os preços lembrados (`prices_list`) e precificar itens a partir deles (`prices_apply`, que pode mostrar uma prévia antes), e ler a conferência com o fornecedor (`supply_check`). Adicionar um arquivo de fornecedor continua sendo tarefa sua. Veja [Usar o TakeoffCraft com assistentes de IA](topic:use-with-ai-assistants).

**Em todos os aplicativos**

- **Idiomas.** Cinquenta e quatro idiomas no total; dez são novos (lituano, letão, bósnio, marata, telugu, albanês, africâner, filipino, suaíli e uzbeque). Idiomas diferentes do inglês são rascunhos de máquina até um falante nativo ter revisado.
- **Dispositivos de entrada.** {{ui:Configurações}} › {{ui:Global}} › {{ui:Dispositivos de entrada}} define o que um trackpad, os botões laterais de um mouse, uma caneta, um mouse 3D, um controle de jogo ou um controlador MIDI fazem, para todos os aplicativos ou para um só. Veja [Usar um trackpad, mouse 3D ou controle](common:input-devices).
- **Linhas da barra de ferramentas.** {{ui:Configurações}} › {{ui:Geral}} › {{ui:Linhas da barra de ferramentas}} oferece {{ui:Quebrar}} (o padrão), {{ui:2 linhas}} e {{ui:1 linha}}; grupos que não cabem rolam para os lados. Veja [Organizar os painéis](common:arrange-panels).
- **Painel de problemas.** O painel compartilhado de avisos e notas agora traz a conferência de estoque do fornecedor, ao lado das outras verificações.
- **Complementos.** Os complementos seguem a lista da sua conta. Veja [Complementos e sua lista de contas](common:addons-basics).
- **Conecte sua IA.** O CadCraft Studio é o centro: conecte seu assistente uma vez para os oito aplicativos. O Studio não tem IA própria.

### Corrigido na 0.8.1

- **Seção de classes do DWG.** A seção de classes de um arquivo DWG era lida com o tipo errado. Isso foi corrigido no TakeoffCraft e em outros quatro aplicativos.
- **O Studio muda de idioma enquanto roda.** Antes, o Studio e suas edições empacotadas eram só em inglês. Isso não foi testado na versão de desktop em todas as plataformas; avise-nos se o idioma não mudar.

### Ainda não nesta versão

- **Sem assinatura de código.** O Windows pode avisar, e no Mac você clica com o botão direito e escolhe {{ui:Abrir}} na primeira vez. As versões para lojas (Microsoft Store, Google Play, App Store) estão em suspenso, e a versão para iPad e iPhone não foi refeita para a 0.8.1.
- **Atualizações do Studio.** O instalador do Windows e os pacotes do Linux verificam uma vez por dia e perguntam antes. O zip portátil só avisa, e o macOS e o APK não se atualizam sozinhos. O .dmg do macOS da 0.8 acompanha a versão.
- **Conecte sua IA.** A conexão com um clique dentro do Studio, o conector hospedado de IA no navegador, sua própria chave de API dentro do Studio e um pacote MCP publicado não estão prometidos nesta versão.
- **Contar tudo.** Precisa de símbolos desenhados do mesmo jeito que na legenda, e um símbolo com uma parede ou uma linha longa atravessando pode ser perdido. Símbolos espelhados não são encontrados, e uma folha sem escala desenhada em outro tamanho é pesquisada no tamanho da legenda. Confira os achados da primeira folha antes de confiar no resto.
- **Estoque do fornecedor.** Os números de estoque são tão atuais quanto o arquivo que você adiciona. A conferência nunca pergunta a um fornecedor.
- **Idiomas.** A barra de aplicativo em tâmil transborda.

Tudo o mais está em [Ainda não implementado](topic:not-built-yet). Para a versão anterior, veja [Novidades na versão 0.7](topic:whats-new-0-7).
