# Quiosque — Pedidos na Praia

Aplicação web demonstrativa de **pedidos para quiosque de praia**, construída em HTML, CSS e JavaScript puros (sem frameworks). O projeto nasceu como exercício de UI/UX no Figma e foi transformado em produto funcional: cardápio digital com busca, montagem do pedido, confirmação com número e acompanhamento de status em tempo real.

> Peça pelo celular, sem sair da areia.

## Sobre o projeto

O Quiosque simula a experiência completa de pedir em um quiosque de praia pelo celular: o cliente abre o cardápio, escolhe os itens, informa nome e número da mesa/guarda-sol, confirma o pedido e acompanha o preparo (Recebido → Em preparo → Pronto para retirada). É um projeto de portfólio — nenhum pedido ou pagamento real é processado.

O desenho foi pensado para o contexto real de uso: **celular, sol forte e pressa**. Por isso a interface é mobile-first, com alvos de toque grandes, alto contraste e um fluxo curto entre abrir o app e confirmar o pedido.

## Tecnologias utilizadas

- **HTML5 semântico** — landmarks, hierarquia de títulos, formulários rotulados e atributos ARIA
- **CSS3 vanilla** — variáveis customizadas (design tokens), Grid, Flexbox, animações e media queries
- **JavaScript vanilla** — SPA com telas trocadas via JS, busca insensível a acentos, `localStorage` e `Intl.NumberFormat` para preços em R$
- **Google Fonts** — Baloo 2 (títulos) e Nunito (texto)
- **SVG inline** — todos os ícones e a ilustração de boas-vindas são vetores embutidos (zero arquivos de imagem)

## Estrutura do projeto

```text
quiosque-app/
├── index.html   # Estrutura: boas-vindas, cardápio, pedido, confirmação e modal
├── style.css    # Design system, telas, componentes e responsividade
├── app.js       # Cardápio, busca, carrinho, persistência e status do pedido
└── README.md    # Este documento
```

## Funcionalidades

### Boas-vindas
- Ilustração em SVG da cena de praia (sol, mar, quiosque e guarda-sol)
- Botão **Começar** em destaque e explicação do fluxo em 3 passos

### Cardápio
- 23 itens em 4 categorias: **Bebidas**, **Porções**, **Lanches** e **Doces e Gelados**
- **Busca em tempo real** que ignora acentos e maiúsculas ("acai" encontra "Açaí")
- Filtro por categoria com chips acessíveis (`aria-pressed`)
- Contador de resultados anunciado para leitores de tela (`aria-live`)

### Detalhe do item (modal)
- Quantidade com botões +/−, observação opcional e preço atualizado em tempo real
- Foco preso no modal (focus trap), fechamento com `Esc` ou clique fora e retorno de foco ao item

### Pedido (carrinho)
- Alterar quantidades, remover itens e ver observações de cada linha
- Campos opcionais de nome e número da mesa/guarda-sol
- Taxa de serviço opcional de 10%, com subtotal e total formatados em R$
- **Persistência em `localStorage`**: o pedido sobrevive ao recarregar a página

### Confirmação e status
- Número do pedido gerado (ex.: `Q-042`) e resumo completo da compra
- Status simulado que avança sozinho: **Recebido → Em preparo → Pronto para retirada**
- Barra de progresso, etapas visuais e mensagens anunciadas via `aria-live`

## Decisões de design e acessibilidade

- **Mobile-first**: layout em coluna de aplicativo (até 640 px; 760 px em telas maiores, com cardápio em 2 colunas)
- **Leitura sob o sol**: texto escuro sobre areia clara, botões primários em verde-mar escuro e coral escuro — todos com contraste AA ou superior
- **Alvos de toque ≥ 48 px** em botões, chips, steppers e itens do cardápio
- **Teclado completo**: skip link, foco visível, navegação por Tab em todas as telas e modal com trap de foco
- **`prefers-reduced-motion`** respeitado: animações e transições são desligadas
- **SEO/meta**: título, descrição, Open Graph, Twitter Card, `theme-color` e favicon SVG

## Como executar

Abra o `index.html` no navegador ou sirva a pasta com qualquer servidor estático:

```bash
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

Não há etapa de build nem dependências além da fonte do Google Fonts.

## Histórico

O projeto começou como atividade prática de UI/UX no Figma (telas de boas-vindas e cardápio de um quiosque de praia). Esta versão leva o conceito ao código: o protótipo virou uma aplicação funcional completa, do cardápio ao acompanhamento do pedido, mantendo a proposta original — pedir rápido, com leitura fácil sob o sol.
