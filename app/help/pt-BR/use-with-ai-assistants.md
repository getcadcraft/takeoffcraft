---
title: Usar o TakeoffCraft com um assistente de IA
summary: Deixe seu próprio assistente de IA ou script ler os quantitativos e o orçamento do levantamento, adicionar itens e marcações, contar e medir em um DWG ou DXF, e exportar: permissões, conexão pelo CadCraft Studio e o registro de atividade.
keywords: ia, assistente, agente, mcp, model context protocol, script, automação, quantitativos, orçamento, permissões, desconectar, atividade
from: 5f914d83
---

## O que você vai aprender

Como deixar um assistente de IA (ou um script que você escreveu) trabalhar com o TakeoffCraft, e como decidir o que ele pode tocar.

O TakeoffCraft **não tem IA própria** e não envia nada a lugar nenhum. Você traz o assistente: qualquer programa que fale o Model Context Protocol (MCP). O TakeoffCraft só lhe dá ferramentas, e você escolhe quais.

## Ligar

1. Abra {{ui:Configurações}} (a engrenagem na barra do aplicativo, ou {{key:Mod+,}}) e vá para a guia {{ui:TakeoffCraft}}.
2. Em {{ui:Assistentes}}, marque **Permitir que assistentes de IA e scripts usem o TakeoffCraft**. Ela fica desligada até você fazer isso.
3. Escolha o que ele pode fazer: **Ler** vem marcado por padrão; marque **Editar**, **Salvar** ou **Exportar** só quando precisar.

Ferramentas fora das permissões que você marcou não são oferecidas ao assistente, e se ele pedir uma assim mesmo, o TakeoffCraft recusa e registra no registro de atividade. Desligar a chave encerra todas as conexões de uma vez; {{ui:Redefinir configurações do TakeoffCraft}} também a desliga.

## Conectar seu assistente

Os assistentes se conectam pelo **CadCraft Studio** no seu computador: o Studio executa um pequeno servidor que só este computador consegue acessar, protegido por um token que ele gera a cada inicialização. No Studio, escolha {{ui:Conectar um assistente}} e copie o endereço e o token para o seu assistente (o Studio mostra as configurações exatas para colar). Nunca compartilhe o token.

:::note
Uma aba do navegador não consegue abrir uma conexão para um assistente: nos aplicativos de navegador a chave não tem efeito até você usar o CadCraft Studio no seu computador.
:::

## Você continua no controle

- **Cada mudança é um passo de desfazer**, rotulado com o nome do assistente para ela (por exemplo "Assistente: …"). {{key:Mod+Z}} desfaz a última mudança do assistente por inteiro.
- **Você sabe quando há um conectado.** Um botão na barra do aplicativo mostra o nome do assistente enquanto ele está conectado; clique nele para ver o que ele pode fazer, ou para **Desconectar**.
- **Atividade.** {{ui:Configurações}} › {{ui:TakeoffCraft}} › {{ui:Assistentes}} › {{ui:Atividade}} lista cada chamada: quando, qual ferramenta, concluída ou recusada. {{ui:Salvar o registro}} guarda uma cópia.

## O que um assistente pode pedir

| Ferramenta | Permissão | O que faz |
|---|---|---|
| `app_info`, `sheets_list` | Ler | O levantamento aberto, seus PDFs e folhas, a escala de cada folha e as marcações |
| `items_list` | Ler | Os itens com suas unidades, taxas e fórmulas de composição |
| `takeoff_quantities` | Ler | Quantitativos por item ou por folha; marcações em folhas sem escala são listadas, nunca contadas como zero |
| `takeoff_estimate` | Ler | O orçamento precificado como o TakeoffCraft calcula, com seus totais |
| `takeoff_export` | Exportar | A exportação CSV ou XLSX do próprio TakeoffCraft |
| `items_add` | Editar | Adiciona itens com suas unidades, taxas e perda |
| `marks_add` | Editar | Mede trechos, áreas e contagens em uma folha. Comprimentos e áreas só em folha com escala, nunca em uma sem escala |
| `cad_sheets`, `cad_catalog`, `cad_count` | Ler | Num DWG ou DXF que você abriu: suas folhas e escalas, o que pode ser contado (blocos, camadas e tipos, textos) e contagens exatas, como {{ui:Contagem CAD}} as faz ([Contar a partir de um desenho](topic:count-from-a-drawing)) |
| `cad_count_add` | Editar | Conta no desenho e põe uma marca de contagem em cada objeto encontrado, em um único passo; contar de novo adiciona só o que é novo |
| `cad_measure` | Editar | Mede um item linear ou de área a partir das linhas, arcos, polilinhas e hachuras do próprio desenho, como faz {{ui:Medir desenho}} ([Medir a partir de um desenho](topic:measure-from-a-drawing)); só em folha com escala |
| `usd_export` | Exportar | Trechos, áreas e contagens medidos de uma folha com escala como um modelo 3D de conferência em USD (`.usdz`, `.usda` ou `.usdc`), como faz {{ui:Pacote USD (.usdz)}} na visão 3D de conferência ([Exportar a visão 3D de conferência como USD](topic:usd)) |

Com **Editar** marcado, um assistente adiciona itens e marcações (cada chamada é um passo de desfazer); ele não consegue mover, alterar nem apagar marcações que já existem.

Os mesmos quantitativos e o mesmo orçamento estão disponíveis sem abrir o TakeoffCraft: o servidor MCP do CadCraft abre um arquivo `.takeoffcraft` (ou um `.takeoff.json` mais antigo) em uma pasta que você indicar (`takeoff_open`, `takeoff_quantities`, `takeoff_estimate`, `takeoff_export`), e `cadcraft info Job.takeoff.json` os imprime na linha de comando. Ele também abre um DWG ou DXF como um novo levantamento nas suas folhas (escaladas a partir do desenho como o TakeoffCraft as escala), conta e mede nele com as mesmas ferramentas `cad_*`, adiciona itens e salva o levantamento (`takeoff_save`); `cadcraft count plan.dwg --block SHELF-18X48 --sheet K-101` conta a partir da linha de comando.

## Se algo não funcionar

- **O assistente não vê as ferramentas do TakeoffCraft:** verifique se a chave está ligada nesta janela e se a janela está aberta no Studio.
- **"precisa da permissão de exportação":** marque **Exportar** em {{ui:Assistentes}} e peça de novo.
- **Erros "401" ou "token":** o token mudou (o Studio reiniciou, ou {{ui:Novo token}}). Copie o novo para as configurações do assistente.

## Comece pelo que ele pode fazer, e tarefas longas

Antes de começar, um assistente conectado pelo Studio pode pedir uma visão geral: quais aplicativos estão abertos e aceitando assistentes, o que você permitiu em cada um, o que as ferramentas de cada aplicativo podem ler, mudar, salvar ou exportar (uma linha para cada), quais delas só conferem, as unidades com que o aplicativo trabalha, os fluxos prontos que o acompanham e quais ferramentas combinam entre si (por exemplo: testar uma mudança com uma prévia primeiro e depois rodar uma conferência). Ela é montada a partir do que os aplicativos e os complementos permitidos oferecem agora, então nunca fica desatualizada.

O assistente também fica sabendo quando essa lista muda. Quando você abre um aplicativo, liga ou desliga assistentes, muda o que é permitido, ou permite ou retira as ferramentas de um complemento, um assistente conectado pelo comando de conexão do Studio é avisado em poucos segundos e pede a nova lista por conta própria. Um que se conecta por endereço e token vê a mudança na próxima vez que pedir.

Tarefas longas informam quanto falta e podem ser interrompidas. Quando um assistente desiste de esperar uma chamada longa, o Studio também para de esperar e manda o aplicativo parar. Uma mudança que já está sendo feita é concluída, nunca fica pela metade, então continua sendo um passo que você pode desfazer. As notas de progresso chegam aos assistentes que rodam o servidor de linha de comando; pelo Studio, ainda não chegam.

## Veja também

- [Receitas para assistentes de IA](common:assistants-recipes): exemplos práticos, cada um com as ferramentas que chama.
