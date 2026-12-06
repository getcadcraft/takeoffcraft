---
title: Novidades na versão 0.7 (anteriores)
summary: Desenhos DWG e DXF abrem como folhas com a própria escala, contagens e comprimentos exatos vindos do próprio desenho, a proposta escolhida do subcontratado como preço de um pacote, convites de propostas com preços lacrados, ferramentas de assistente para desenhos e USD a partir da visão 3D de conferência.
keywords: novidades 0.7, versão anterior, notas de versão, registro de alterações, alterações, 0.7, versão, novos recursos, dwg, dxf, desenho, layouts, espaço modelo, escala do desenho, contagem a partir do desenho, contagem CAD, blocos, blocos dinâmicos, atributos, camadas, xref, desenho vinculado, medir desenho, polilinha, hachura, PDF marcado, proposta escolhida, usar uma proposta, enviar para propostas, convite de proposta, propostas lacradas, abertura de propostas, proposta atrasada, registros de subcontratados, csv, assistente, mcp, usd, usdz, unidades, listas de unidades, compacto, painéis, caixas de diálogo, português
from: 0a6c0a1d
---

Estas são as mudanças do TakeoffCraft 0.7, em comparação com a 0.6. Desenhos agora abrem como estão, sem plotar para PDF antes, e um pacote de propostas pode ir para os subcontratados e voltar precificado.

## Novo

### Desenhos DWG e DXF

- **Abrir um desenho como folhas.** {{ui:Abrir plantas}} no grupo {{ui:Arquivo}} ({{key:Mod+O}}, ou soltar os arquivos) aceita desenhos DWG e DXF junto com PDFs. O espaço modelo e cada layout viram folhas na lista {{ui:Folhas}}, e um levantamento pode cobrir desenhos e PDFs juntos. Nada é enviado. Veja [Abrir um desenho DWG ou DXF](topic:open-a-drawing).
- **A escala vem do desenho.** Um layout começa na escala de sua maior viewport, com nome de predefinição quando for uma, como 1/2" = 1'-0". O modelo começa nas unidades do desenho. Um desenho sem unidades mostra "Sem escala" até você calibrar. {{ui:Calibrar}}, {{ui:Conferir}} e {{ui:Predefinida}} ainda prevalecem. Veja [A escala](topic:open-a-drawing#the-scale).
- **Camadas e desenhos vinculados.** {{ui:Camadas}} na barra da folha mostra ou oculta as camadas do desenho. Camadas que o arquivo desligou ou congelou começam ocultas e não são contadas, a menos que você escolha. Um desenho vinculado (xref) aberto junto ao seu desenho principal é desenhado e contado onde é inserido; enquanto não estiver aberto, a barra de status diz o que está faltando. Veja [Camadas](topic:open-a-drawing#layers).
- **O PDF marcado funciona a partir de um desenho.** {{ui:Exportar}} › {{ui:PDF marcado}} desenha primeiro as folhas marcadas de um desenho como PDF, então a cópia mostra suas marcações e a legenda sem uma etapa de plotagem. Ele é desenhado em preto ou nas cores do desenho, sem tabelas de estilo de plotagem. Veja [Um PDF marcado](topic:export-estimate#a-marked-pdf).

### Contagens e comprimentos exatos a partir de um desenho

- **Conte o que o desenho diz que existe.** {{ui:Contagem CAD}} na barra da folha conta um bloco pelo nome (blocos aninhados, estados de blocos dinâmicos e matrizes de blocos incluídos), tudo de um tipo numa camada, ou um valor de texto ou atributo. Conta o que a folha mostra ou o desenho inteiro, uma vez. Adicionar as marcações é um passo de desfazer, e contar de novo adiciona só o que é novo. {{ui:Contagem automática}} continua para PDFs e para símbolos que não são blocos. Veja [Contar a partir de um desenho](topic:count-from-a-drawing).
- **Meça a partir das próprias linhas do desenho.** {{ui:Medir desenho}} pega as linhas, arcos, polilinhas, círculos, hachuras e sólidos que você clicar ou selecionar por janela como marcações de um item linear ou de área. Arcos, abaulamentos e os furos de uma hachura saem exatos; elipses e splines são medidas em cordas finas, e a barra informa isso. Veja [Medir a partir de um desenho](topic:measure-from-a-drawing).

### Propostas

- **Use a proposta de um subcontratado como preço do pacote.** Em {{ui:Exportar}} › {{ui:Pacotes de propostas e equalização…}}, escolha {{ui:Usar}} em uma proposta. Os itens do pacote continuam como quantitativos, uma linha **Proposta escolhida** carrega o preço, os itens que a proposta deixa de fora ficam com o seu próprio custo, e overhead, lucro e garantia se aplicam a ela. Trocar de proposta é um passo de desfazer; a pasta de trabalho e o resumo da proposta a carregam. Veja [Usar uma proposta como preço do pacote](topic:bid-leveling#use-a-bid-as-the-packages-price).
- **Envie um pacote para propostas.** {{ui:Enviar para propostas…}} em um pacote envia por e-mail a cada subcontratado um link para uma página que não exige conta: eles veem o escopo e as folhas como PDF, digitam um preço em cada linha ou marcam como não incluído, adicionam notas e até três arquivos, ou recusam. {{ui:Obter preços}} puxa o que voltou para a planilha de equalização, marcado como **web**. O envio só está aberto para contas que a equipe do CadCraft habilitou enquanto é testado (veja abaixo). Veja [Enviar um pacote para propostas](topic:bid-invitations).
- **Lacrado até a abertura.** Os preços podem ficar lacrados até um horário de abertura que você define: até lá ninguém vê um preço, nem você. Na abertura, todas as propostas aparecem de uma vez, e uma proposta que chegou depois do prazo é marcada como atrasada. Veja [Propostas lacradas e a abertura](topic:bid-invitations#sealed-bids-and-the-opening).
- **Registros de subcontratados.** Sua conta no getcadcraft.com guarda os contatos, especialidades, respostas de qualificação e as datas de seguro e licença de cada empresa (marcadas quando passam ou faltam menos de 30 dias), com as propostas anteriores. Importe e exporte como CSV, e escolha-os ao enviar um pacote. Veja [No site](topic:bid-invitations#on-the-website).

### Assistentes de IA

- **Assistentes podem adicionar ao levantamento.** Com **Editar** marcado, seu próprio assistente pode adicionar itens (`items_add`) e medir trechos, áreas e contagens em uma folha (`marks_add`; comprimentos e áreas só em folha com escala), cada chamada um passo de desfazer.
- **Ferramentas de desenho para assistentes.** Num DWG ou DXF aberto, um assistente pode listar suas folhas e o que pode ser contado, contar com exatidão, adicionar as marcações de contagem e medir a partir da geometria do desenho. Sem o TakeoffCraft aberto, o servidor MCP do CadCraft abre um desenho como um novo levantamento e o salva, e `cadcraft count` conta pela linha de comando. Veja [O que um assistente pode pedir](topic:use-with-ai-assistants#what-an-assistant-can-ask-for).

### USD

- **A visão 3D de conferência como USD.** {{ui:Pacote USD (.usdz)}} ao lado de {{ui:GLB}} na visão 3D de conferência grava cada parede, laje, chapa, poste de contagem e trecho como um objeto próprio, nomeado pelo seu item e carregando sua quantidade, em metros. Um assistente também pode exportar (`usd_export`). Veja [Exportar a visão 3D de conferência como USD](topic:usd).

## Em todos os aplicativos

- **Unidades.** {{ui:Configurações}} › {{ui:Geral}} › {{ui:Unidades}} tem uma lista para comprimento, área, volume, ângulo e inclinação, com os tamanhos exatos que as definições das unidades dão (o pé de levantamento dos EUA é uma unidade própria). Desligue as unidades que você nunca usa e elas saem das listas; marque uma com estrela e o novo trabalho começa nela. Um arquivo sempre mantém a própria unidade. No TakeoffCraft, as listas de {{ui:Unidade}} de um item seguem as chaves, um item novo começa na unidade de comprimento ou área marcada com estrela, quadrados de telhado (SQ), acres e hectares são novas unidades de área, e uma caixa de comprimento aceita o símbolo de qualquer unidade, como `3 yd`. Veja [Unidades, valores digitados e as listas de unidades](common:unit-lists).
- **Um layout mais denso e painéis que se recolhem.** {{ui:Configurações}} › {{ui:Geral}} › {{ui:Densidade do layout}} › {{ui:Compacta}} cabe mais na tela (telas de toque e celulares mantêm os botões grandes). Cada painel lateral tem uma barra de título estreita: arraste-a para acoplar ou flutuar o painel, solte-a na barra de outro painel para compartilhar uma moldura como guias, fixe-a para deslizar até a borda, ou oculte-a e traga-a de volta pela borda. Veja [Organizar os painéis](common:arrange-panels#make-the-layout-denser).
- **Caixas de diálogo se movem.** Arraste uma caixa de diálogo pela barra de título para tirá-la do caminho do desenho; ela volta ao lugar onde você a deixou. Dê um clique duplo na barra de título para centralizá-la de novo. Veja [Mover uma caixa de diálogo](common:arrange-panels#move-a-dialog).
- **Receitas para assistentes de IA.** Dez pedidos de exemplo para o seu assistente (organizar um desenho, plotar um conjunto, conferir desenhos, fazer perguntas a um modelo, totalizar um levantamento, testar uma variante de peça…), cada um com as ferramentas que chama e as permissões que precisa, e cada um repetido pelos nossos testes. Os aplicativos não contêm IA. Veja [Receitas para assistentes de IA](common:assistants-recipes).
- **Idiomas.** **Português (Portugal)** é novo em {{ui:Configurações}} › {{ui:Geral}} › {{ui:Idioma}}. Ele, **Português (Brasil)**, **Español (México)** e **Bahasa Indonesia** agora têm todas as palavras dos aplicativos, como rascunhos ainda não revisados por um falante nativo. Os tópicos de ajuda estão em inglês.
- **CadCraft Studio** informa por que uma verificação de atualização falhou (ainda não há arquivo para o seu sistema, sem rede, assinatura inválida) em vez de só dizer "Concluído", e deixa de trazer de volta um cartão de Novidades que você fechou até haver uma versão mais nova.

## Ainda não nesta versão

- **A 0.7 não tem assinatura de código.** A assinatura e o pacote da Microsoft Store passaram para a 0.8, porque a validação do certificado ainda não foi concluída. Confira o SHA-256 ao lado de cada arquivo em getcadcraft.com/download. No Windows, se o SmartScreen interromper o instalador, escolha {{ui:Mais informações}}, depois {{ui:Executar mesmo assim}}. No Mac, na primeira vez, clique com o botão direito no CadCraft Studio e escolha {{ui:Abrir}}. O CadCraft Studio ainda não está em uma loja de aplicativos, e ainda não há versão para iPad ou iPhone.
- As listas de ângulo e inclinação em {{ui:Unidades}} são salvas, mas nenhuma caixa as lê ainda.
- **Convites de propostas estão desligados para a maioria das contas.** Enquanto o recurso é testado, os e-mails para licitantes externos saem só de contas que a equipe do CadCraft habilitou. As páginas dos licitantes funcionam para todos os convites já enviados. Os demais: baixe o {{ui:CSV do escopo}}, envie-o por e-mail você mesmo e digite as propostas.
- Uma janela do CadCraft Studio ainda não consegue enviar convites de proposta: ela diz para usar o TakeoffCraft no navegador. Abrir um levantamento com pedidos enviados, equalização e escolher uma proposta funcionam no Studio.
- Aditivos, cartas de adjudicação, uma folha de escopo que cada licitante assina e lembretes automáticos antes de um seguro vencer não foram feitos. Uma proposta escolhida não reprecifica a área de proposta de uma alternativa.
- Desenhos: tabelas de estilo de plotagem e arquivos CTB não são aplicados, um DXF binário é recusado (salve como DXF ASCII ou DWG), desenhos vinculados são encontrados só entre os arquivos abertos, pelo nome do arquivo, e underlays de PDF, imagens e objetos OLE num desenho não são desenhados nem contados. As contagens e escalas foram conferidas em desenhos de exemplo, ainda não em desenhos de uma obra real abertos no programa que os criou.
- Um assistente pode adicionar itens e marcações, mas não pode mover, alterar nem apagar marcações que já existem.

Tudo o mais está em [Ainda não implementado](topic:not-built-yet).
