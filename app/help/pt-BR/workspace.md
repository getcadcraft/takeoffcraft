---
title: A tela do TakeoffCraft
summary: Um tour pela janela, pelo nome na tela — a barra de ferramentas, a lista de folhas, a folha, o painel Itens, a tabela Quantitativos e a barra de status.
keywords: tela, layout, layouts, faixa de opções, navegador do projeto, caixa de ferramentas, caixa de informações, barra de ferramentas, painéis, lista de folhas, painel de itens, quantitativos, barra de status, tour, interface
from: 27a9c34d
---

O TakeoffCraft ocupa a janela do navegador abaixo da barra do aplicativo CadCraft. De cima para baixo e da esquerda para a direita:

| Parte | Onde fica | Para que serve |
|---|---|---|
| Barra do aplicativo | No topo | O nome do aplicativo, a versão, {{ui:Sobre o TakeoffCraft}}, {{ui:Ajuda}} ({{key:F1}}), {{ui:Salvar para uso off-line}}, {{ui:Configurações}} ({{key:Mod+,}}), o botão {{ui:Tela cheia}} e a chave de tema {{ui:Papel}} / {{ui:Modelo}}. |
| Barra de ferramentas | Abaixo da barra do aplicativo | Todos os comandos, em grupos: {{ui:Arquivo}}, {{ui:Editar}}, {{ui:Exibir}}, {{ui:Exportar}}, {{ui:Escala}}, {{ui:Levantamento}}. |
| Folhas | Esquerda | Cada página de cada PDF aberto, com uma miniatura, sua escala e sua contagem de marcas. |
| A folha | Meio | A página aberta. Você mede aqui. |
| Itens | Direita | Os itens do levantamento, as configurações do item selecionado e a marca selecionada. |
| Quantitativos | Inferior | Quantidades e custos por item ou por folha, e o total da obra. |
| Barra de status | Parte inferior | A medição ao vivo, mensagens, a dica de 45° e o zoom. |

## A barra de ferramentas

Passe o ponteiro sobre qualquer botão para ver o que ele faz e a sua tecla.

| Grupo | Botões |
|---|---|
| {{ui:Arquivo}} | {{ui:Novo}} (levantamento vazio), {{ui:Abrir PDFs}} ({{key:Mod+O}}), {{ui:Abrir levantamento}} (um projeto `.takeoffcraft`, ou um `.takeoff.json` mais antigo), {{ui:Salvar levantamento}} ({{key:Mod+S}}) |
| {{ui:Exportar}} | Um menu: {{ui:XLSX}}, {{ui:CSV}}, {{ui:PDF marcado}} |
| {{ui:Escala}} | {{ui:Calibrar}} ({{key:K}}), {{ui:Conferir}} ({{key:D}}), e a lista {{ui:Predefinida}} |
| {{ui:Levantamento}} | {{ui:Selecionar}} ({{key:V}}), {{ui:Linear}} ({{key:L}}), {{ui:Área}} ({{key:A}}), {{ui:Círculo}} ({{key:O}}), {{ui:Arco}} ({{key:R}}, uma chave liga/desliga), {{ui:Deduzir}} ({{key:E}}, uma chave liga/desliga), {{ui:Recorte}} ({{key:X}}), {{ui:Contagem}} ({{key:C}}), {{ui:Contagem automática}} ({{key:S}}) |
| {{ui:Editar}} | {{ui:Desfazer}} ({{key:Mod+Z}}), {{ui:Refazer}} ({{key:Mod+Y}}), {{ui:Copiar}} ({{key:Mod+C}}), {{ui:Colar}} ({{key:Mod+V}}), e {{ui:Mais}}: {{ui:Recortar}}, {{ui:Copiar}}, {{ui:Colar}}, {{ui:Colar no mesmo local}}, {{ui:Duplicar}}, {{ui:Excluir}}, {{ui:Selecionar tudo}}, {{ui:Limpar seleção}} |
| {{ui:Exibir}} | {{ui:Ajustar página}} ({{key:F}}), {{ui:Ajustar largura}} ({{key:W}}) |

A ferramenta que você está usando aparece pressionada. Os botões {{ui:Arco}} e {{ui:Deduzir}} permanecem pressionados enquanto estiverem ativos.

## Folhas (à esquerda)

- **Pesquisar folhas** filtra a lista pelo nome da folha, nome do arquivo ou rótulo da página.
- Cada folha mostra uma miniatura (desenhada conforme você rola), seu nome, e a sua escala ou **Sem escala**.
- O lado direito de cada linha mostra quantas marcas a folha tem. Enquanto um item estiver destacado, mostra quantas marcas desse item estão na folha.
- Clique em uma folha para abri-la. {{key:PageDown}} e {{key:PageUp}} passam para a folha seguinte e anterior na lista.
- Quando um levantamento cobre PDFs que não estão abertos, uma nota sob a lista os nomeia. Veja [Salvar e reabrir um levantamento](topic:save-and-reopen).

Os nomes das folhas vêm do PDF: um rótulo de página como `A-101` se torna o nome da folha. Uma página sem rótulo recebe o nome do arquivo e o número da página, como "Plantas, página 3". Com vários PDFs abertos, as folhas com rótulo também mostram o nome do arquivo.

## A folha (no meio)

- A barra sob a folha mostra o nome da folha e sua escala, ou "Sem escala ainda: escolha uma predefinição ou calibre". Seus botões: {{ui:MarkupCraft}} (quando esse aplicativo pode receber o PDF; veja [Iniciar um levantamento e abrir um conjunto de plantas](topic:open-plan-set)), {{ui:Comparar}} (uma versão mais antiga da folha sobre esta: [Comparar uma folha revisada](topic:compare-revisions)), "(n) para conferir" (marcas sinalizadas, quando houver) e {{ui:3D}} (a [visualização 3D de conferência](topic:check-in-3d)).
- Antes de qualquer PDF ser aberto, o meio mostra um guia curto de cinco passos.
- A roda dá zoom no ponteiro. Arraste para fazer pan. Veja [Teclado e mouse](topic:keyboard).
- Enquanto você usa {{ui:Contagem automática}}, uma barra com seus controles aparece no topo da folha.

## Itens (à direita)

No topo, a lista {{ui:Área da proposta}}: o prédio, pavimento ou fase em que as novas marcas entram ([Áreas da proposta](topic:bid-areas)).

- {{ui:Novo item}} abre um pequeno formulário: um nome, um tipo ({{ui:Linear (comprimento)}}, {{ui:Área}} ou {{ui:Contagem}}) e {{ui:Adicionar}}.
- A lista mostra a cor, o ícone de tipo, o nome e a quantidade de cada item. Clique em um item para desenhar com ele e destacar as suas marcas em todas as folhas. Clique nele de novo para parar de destacar.
- Abaixo da lista, **Item: (nome)** é o editor do item: nome, tipo, cor, unidade, altura ou profundidade, perda, preços unitários de material e de mão de obra, os valores medidos e a {{ui:Composição}}. Veja [Criar itens do levantamento](topic:create-items).
- **Marca selecionada** aparece quando você seleciona uma marca: a qual item ela pertence, sua folha, suas medidas, e botões como {{ui:Adicionar um recorte}} e {{ui:Excluir marcação}}. Com várias marcas selecionadas, passa a ser **Marcas selecionadas**: quantas de cada item, e {{ui:Copiar}}, {{ui:Duplicar}}, {{ui:Recortar}} e {{ui:Excluir marcações}}.
- O editor do item termina com {{ui:Copiar item}} e {{ui:Duplicar item}}: um item com sua composição e custos, sem marcas. Veja [Copiar, colar e duplicar marcas](topic:copy-paste).

## Quantitativos (na parte inferior)

- {{ui:Por item}} lista cada item e os componentes da sua composição com quantidade, perda, preços unitários e custos estendidos. Você pode digitar a perda e os preços unitários direto na tabela.
- {{ui:Por folha}} lista a quantidade de cada item em cada folha.
- Um aviso que começa com **Incompleto:** aparece quando algo fica de fora dos totais.
- {{ui:Total da obra}} fica à direita do cabeçalho.
- O botão de seta à direita oculta ou mostra a tabela para dar mais espaço à folha.

Veja [Ler quantidades e o orçamento](topic:read-quantities).

## Barra de status (na parte inferior)

Da esquerda para a direita: a medição ao vivo enquanto você desenha (comprimento, área, raio ou um resultado de conferência), a caixa {{ui:Digite}} enquanto você digita um comprimento, mensagens do TakeoffCraft, o lembrete "Shift faz snap em 45°" (ou "Faz snap em 45°; Shift libera o ângulo" quando isso está ativo em [Configurações](topic:settings)), o botão {{ui:Snap}} (snap nas linhas do desenho, ligado quando destacado; {{key:F3}}), e a porcentagem de zoom.

:::tip
Leia a barra de status quando algo não acontecer. O TakeoffCraft explica ali por que recusou um clique, por exemplo "Esta folha ainda não tem escala".
:::

## Outros layouts

Tudo acima é o layout {{ui:CadCraft clássico}}, o início. {{ui:Configurações}} ({{key:Mod+,}}) › {{ui:Global}} › {{ui:Layout}} oferece mais dois; as mesmas ferramentas e teclas funcionam nos três, e escolher {{ui:CadCraft clássico}} de novo devolve cada controle ao lugar onde estava.

| Layout | No TakeoffCraft |
|---|---|
| {{ui:Faixa de opções e navegador do projeto}} | A {{ui:Faixa de opções do levantamento}} no topo ([Menus, teclas e mouse](topic:menus-keys-and-mouse)), uma barra para a ferramenta em uso, uma guia para cada folha que você abre (o Modelo e os layouts de um desenho também são folhas), com as predefinições de escala e {{ui:Ajustar página}} sob a folha. O painel da esquerda traz {{ui:Propriedades}} (o item, nota ou marca selecionada) sobre o {{ui:Navegador do levantamento}}: {{ui:Folhas}} (clique em uma para abri-la em uma guia), {{ui:Condições}} (clique em uma para desenhar com ela) e {{ui:Orçamento}} (o total de cada item e o total da obra); as miniaturas são a sua segunda guia. |
| {{ui:Caixa de ferramentas e caixa de informações}} | A barra de ferramentas sobre a folha, uma caixa de informações com a {{ui:Área da proposta}}, a ferramenta em uso ou a seleção e a barra da folha, uma coluna das ferramentas de levantamento à esquerda, uma guia para cada folha, e {{ui:Snap}} e o zoom sob a folha. |

Enquanto a [visualização 3D de conferência](topic:check-in-3d) estiver aberta, as guias das folhas e a barra sob a folha saem de cena; feche a visualização 3D para medir de novo. Em um celular, o layout de celular sempre é usado.

## Tela cheia e temas

O botão {{ui:Tela cheia}} na barra do aplicativo, ou {{key:Ctrl+Shift+F}} (Control em todas as plataformas, também no Mac), alterna entre normal, tela cheia e tela cheia com as barras ocultas. Com as barras ocultas, mova o ponteiro até a borda superior para mostrá-las de novo.

{{ui:Papel}} é o tema claro e {{ui:Modelo}} o escuro. Em {{ui:Modelo}}, o desenho é mostrado invertido (linhas claras sobre fundo escuro) somente na tela; as exportações nunca são alteradas.
