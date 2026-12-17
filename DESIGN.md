```yaml
name: Odontaro
fonte: tailwind.config.js + src/app/layout.tsx
cores:
  primary: '#004953' # ação, títulos da área interna, marca
  secondary: '#F9F07E' # destaque sobre primary; texto sempre primary
  ink: '#06343b' # texto principal
  muted: '#5c6b70' # texto de apoio
  surface: '#f4f7f7' # rebaixo (itens de lista, fundos suaves)
  canvas: '#f3f5f7' # fundo da área interna; ainda sem token Tailwind
  cream: '#fbf6df' # bloco de marketing, não painel
  footer: '#0c2429' # rodapé público
  white: '#ffffff' # cartão, campo, diálogo
  line: '#e2e8f0' # borda estrutural (slate-200)
  success: '#047857' # emerald-700 sobre emerald-50
  error: '#b91c1c' # red-700 sobre red-50
  warning: '#b45309' # amber-700 sobre amber-50
  info: '#1d4ed8' # blue-700 sobre blue-50
tipografia:
  familia: 'Montserrat, ui-sans-serif, system-ui, sans-serif'
  variavel: '--font-montserrat'
  pesos: [400, 500, 600, 700]
  escala:
    eyebrow: '11px / 600 / tracking 0.08–0.16em / uppercase'
    meta: '12px / 400–500'
    ui: '14px / 400–600 / leading-5 ou leading-6'
    secao: '16–18px / 600–700'
    titulo: '20px, 24px a partir de sm / 700 / tracking-tight'
    kpi: '28–36px / 600–700 / tracking-tight'
espacamento:
  base: 4
  pagina: '16px (sm 24px, lg 32px) nas laterais; 24px embaixo'
  pilha: '16px entre blocos; 12px entre campos'
  cartao: '16–24px internos'
raios:
  controle: '8px (rounded-lg) — botão, campo, ícone'
  painel-sm: '12px (rounded-xl) — nav, alerta, toast, popover'
  cartao: '16px (rounded-2xl) — cartão e diálogo'
  pilula: '999px — avatar, status, segmentos da recepção'
sombras:
  cartao: '0 10px 30px -24px rgba(15,23,42,0.45)'
  dialogo: '0 24px 60px -24px rgba(15,23,42,0.45)'
  toast: '0 12px 30px -10px rgba(6,52,59,0.65)'
  popover: '0 16px 40px -24px rgba(15,23,42,0.45)'
breakpoints:
  sm: 640
  md: 768
  lg: 1024
  xl: 1280
```

# Odontaro — interface

Painel B2B para a recepção e a direção de uma clínica odontológica, mais a vitrine pública e o painel de TV. A leitura em segundos é: quem está na cadeira, o que entra no caixa e quem voltar a chamar. Tom clínico e calmo: verde-petróleo, amarelo-creme e cinza frio. Densidade média no painel; a recepção (`/atendimentos`) pode ser mais compacta porque a fila é operacional.

Hierarquia fixa da área interna: menu de 248px em `primary`, cabeçalho com um título e uma linha de contexto, miolo em cartões brancos sobre o canvas `#f3f5f7`. Uma ação preenchida em `primary` por bloco. `secondary` marca o item ativo, o plano e o chamado que precisa saltar — nunca vira cor de parágrafo.

Três superfícies, três regras:

- **Área interna** (`InternalTemplate`): estes tokens.
- **Público** (início, entrar, cadastro, recuperar senha): fundo branco, coluna estreita (420–520px) nos formulários, `cream` só no bloco de chamada, `footer` só no rodapé.
- **TV** (`src/modules/tv/tv-panel.css`): tela distante, fundo escuro e números grandes. Os tokens `--tv-*`, `--acao` e `--tv-destaque` ficam lá. Não os traga para o painel.

## Cores

Use as classes do `tailwind.config.js` (`bg-primary`, `text-ink`, `text-muted`, `bg-surface`, `bg-cream`, `bg-footer`). Hex solto só quando o token ainda não existe: o canvas da casca é `#f3f5f7`.

| Papel      | Valor                                | Uso e limite                                                                                                                                                                                                                                                                       |
| ---------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ação       | `primary` #004953                    | Botão primário, título da página, item de foco. Texto branco por cima. Hover `primary/90` ou `#003840` nos botões soltos da recepção.                                                                                                                                              |
| Destaque   | `secondary` #F9F07E                  | Fundo de item ativo, selo do plano, CTA sobre bloco escuro (reativação). Texto sempre `primary`. Em branco o amarelo some: não use como texto nem como botão padrão da lista.                                                                                                      |
| Tinta      | `ink` #06343b                        | Nome, valor, rótulo de campo. Contraste confortável em branco e no canvas.                                                                                                                                                                                                         |
| Apoio      | `muted` #5c6b70 ou `slate-500`       | Descrição de página, detalhe de linha. `slate-400` só em sobrelinha curta ou metadado de tabela; em frase corrida falha contraste.                                                                                                                                                 |
| Superfície | branco / `surface` / canvas          | Cartão e campo são brancos. `surface` é o miolo de um item (notificação, linha rebaixada). Canvas é o chão da casca, não o cartão.                                                                                                                                                 |
| Linha      | `slate-200`, às vezes `slate-200/80` | Borda de 1px. Não combine borda forte com sombra forte: cartão leva a sombra longa e baixa **ou** `shadow-sm` com borda suave.                                                                                                                                                     |
| Estados    | emerald, red, amber, blue            | São os de `Alert` e `Toast` (`src/components/feedback`). Fundo `-50`, texto e ícone `-700`/`-900`, faixa esquerda de 4px. Sucesso também em selo de paciente ativo (`#e8f6ec` / `#1c8a45`) e ponto de status pago. Erro de campo é `text-red-600` e `aria-invalid:border-red-600`. |
| Marketing  | `cream`, `footer`                    | `cream` no CTA da home. `footer` no rodapé escuro, texto `white/75`. Fora dessas peças, não pintam o produto.                                                                                                                                                                      |

No menu escuro, texto inativo é `white/85`, hover `white/10`, foco com `outline-secondary`. No claro, foco é `outline-2 outline-offset-2 outline-primary`.

## Tipografia

Montserrat entra pelo `next/font` em `src/app/layout.tsx` (`variable: --font-montserrat`, `subsets: latin`, `display: swap`). O `body` já é `font-sans text-ink antialiased`. Não troque a família e não carregue uma segunda fonte de interface.

Pesos que já aparecem: 400 no corpo, 500 no rótulo e no item de menu, 600 no nome e no botão, 700 no título. Evite 800.

Escala real, para reutilizar em vez de inventar tamanho:

- Sobrelinha: `text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400` (cabeçalho de tabela, dia da agenda, rótulo de seção do prontuário em `tracking-[0.08em]`).
- Interface: `text-sm`. É o tamanho de menu, campo, célula e descrição.
- Título de página: `text-xl font-bold tracking-tight text-primary sm:text-2xl`, com `truncate` quando divide a linha com a toolbar.
- Título de diálogo e de estado vazio: `text-lg font-bold text-primary`.
- Número de KPI: `text-2xl` a `text-4xl`, `font-semibold` ou `font-bold`, `tracking-tight`.

`leading-tight` em título. `leading-5` na descrição do `Alert`. `leading-6` em parágrafo de estado vazio e de marketing. Toast usa `text-xs leading-4` porque é um aviso curto, não um bloco de leitura.

`tabular-nums` hoje está no painel de TV, para senha e relógio não dançarem. No painel, dinheiro passa por `formatBRL` (`src/modules/finance/lib/money.ts`: `R$ 1.234,56`) e horário é texto de agenda. Ao mexer em coluna de valor, hora ou contador da fila, acrescente `tabular-nums` na mesma família. Não introduza mono no painel; a TV já tem `--fonte-mono` para o placar.

Idioma da interface: pt-BR. Fale de paciente, consulta, caixa, fila e retorno. Sem slogan genérico de SaaS.

## Layout e espaçamento

A base é a escala do Tailwind (4px). Passos habituais: 8, 12, 16, 20, 24, 32.

A casca (`src/modules/internal/components/InternalTemplate.tsx`) é a moldura de `/painel`, `/agendamentos`, `/pacientes`, `/financeiro`, `/reativacao`, `/atendimentos` e das superfícies em `src/modules/clinic-tools/surfaces.tsx` (CRM, indicadores, site, conversas, integrações). Menu fixo de 248px, `lg:sticky`, escondido abaixo de `lg` atrás de overlay `bg-ink/40`. Conteúdo: `px-4 pb-6 sm:px-6 lg:px-8`. Cabeçalho sticky `z-20`, `py-5`, fundo `bg-[#f3f5f7]/95` com `backdrop-blur`.

Grade que já existe: indicadores do painel em `sm:grid-cols-2 lg:grid-cols-4` com `gap-4`; agenda e financeiro em coluna única que parte em duas no `lg`; formulário de paciente limitado a `max-w-5xl`. Não force 12 colunas. Abaixo de `lg` a toolbar desce ou quebra (`flex-wrap` no financeiro e nos atendimentos); o menu vira gaveta.

Formulários públicos ficam numa coluna (`max-w-[420px]` login e senha, `max-w-[520px]` cadastro), centrada, fundo branco. A home usa `max-w-4xl` no bloco `cream` e `rounded-3xl` — esse raio é só de marketing.

Camadas já usadas: tooltip `z-10`, cabeçalho `z-20`, overlay e popover de notificação `z-30`, menu e diálogos da fila `z-40`, diálogo de agenda/financeiro, modal legal, toast e bloqueio de sessão `z-50`. Não invente uma escala nova por cima.

Movimento: `transition-colors` em controle. Pulso de carregamento é `animate-pulse`. O toast usa `toast-progress` em `globals.css`. Não use `transition-all`.

## Componentes e estados

Peças compartilhadas ficam em `src/components`. O que não está lá é padrão local: copie a classe existente, não crie um kit paralelo.

**Botão** (`Button`): `primary`, `secondary`, `outline`, `ghost`, `link`. Tamanhos `sm` (h-10), `md` (py-3), `lg` (h-12), `icon` (h-11 w-11). `primary` é o commit (salvar, confirmar, limpar filtro). `secondary` é o par com borda `slate-300` — o nome é o da variante, a cor de fundo é branca. `outline` é o contorno de 2px em `primary`. `ghost` e `link` são navegação secundária. `href` interno vira `Link`. `disabled:opacity-50` e `pointer-events-none`. Foco visível já está no componente. Um primário por grupo; o outro é `secondary` ou `link`. `fullWidth` só em coluna estreita (login, estado vazio).

Na recepção, os botões de chamar e pagar são pílula local (`rounded-full`, h-10, `bg-primary` ou borda). Mantenha a pílula nesse fluxo. No resto do painel o raio do botão continua `rounded-lg`.

**Campo:** não há `Input` compartilhado. Login: `h-11 rounded-lg border-slate-200 pl-10` quando há ícone. Agenda e financeiro: `h-10 rounded-lg border-slate-200 px-3 text-sm`, foco `border-primary ring-2 ring-primary/15`. Rótulo `text-sm font-medium` no login; no prontuário, sobrelinha de 11px. Erro em `text-xs text-red-600` ligado ao campo. Placeholder `slate-400`. Selecione e data usam a mesma classe do texto.

**Cartão:** seção branca `rounded-2xl border border-slate-200/80` com a sombra de cartão e `p-5` ou `px-5 py-4`. Título interno `text-base font-semibold text-ink`. Não coloque cartão dentro de cartão: lista, tabela e gráfico nascem no mesmo branco. A recepção usa `rounded-[22px]` e `shadow-sm` nos painéis de fila, tarefas e caixa; esse raio não vaza para as outras rotas. Os blocos de CRM e indicadores são o `Panel` de `surfaces.tsx` (`rounded-2xl border p-5`, título `text-lg`), mais seco — não os vista com o KPI colorido do painel.

**Tabela:** a de transações (`TransactionsPanel`) e a de pacientes (`PatientList`) são a referência. Cabeçalho em sobrelinha, corpo `text-sm`, divisória `border-slate-100`, valor à direita. Largura mínima com `overflow-x-auto` (`min-w-[720px]` no financeiro) em vez de espremer colunas. Vazio é uma célula `py-8 text-center text-sm text-slate-500` ou o `EmptyData`. Status é pílula (`rounded-full`, 10–12px, fundo suave) ou ponto de 8px mais rótulo — não os dois no mesmo campo.

**Diálogo:** não há primitivo único. Agenda, transação e termos (`LegalModal`) são o modelo: overlay `fixed inset-0 z-50 bg-ink/40 p-4`, painel `max-w-md` (termos `max-w-lg`) `rounded-2xl bg-white p-6`, sombra de diálogo, `role="dialog"` `aria-modal` e título com id. Fecha no overlay; o painel dá `stopPropagation`. Ações alinhadas à direita, `Button` `sm`: cancelar `secondary`, confirmar `primary`. `WalkInDialog` e `PayDialog` ainda usam botão `bg-slate-900` solto — ao editá-los, converta para `Button` e para a classe de campo acima. Não crie gaveta: o produto abre essas tarefas em diálogo.

**Alerta** (`Alert`): faixa persistente no fluxo (erro de login). Variantes `success | error | warning | info`. `error` e `warning` são `role="alert"` assertive; as outras, `status` polite. Título e descrição `text-sm`; ação é link sublinhado, não um segundo botão primário.

**Toast** (`Toast`): canto inferior direito, `z-50`, fundo `ink`,some sozinho (5s). Uma frase de título e uma de detalhe. Ação, se houver, em amarelo claro sobre o escuro. Não empilhe toast e alerta para o mesmo fato.

**Tooltip** (`Tooltip`): balão `bg-primary text-white text-xs`, posições `top | right | bottom | left`. Abre no hover e no foco. Uso curto (regra de senha). Não esconda instrução obrigatória só no tooltip.

**Skeleton** (`Skeleton`, `SkeletonText`, `SkeletonShapes`, `SkeletonDashboard`, `SkeletonPatientList`): `animate-pulse bg-slate-100`, raio `lg | md | full`. O cabeçalho da casca, enquanto a rota não resolve, usa barras `bg-slate-200`. Prefira o skeleton à frase “Carregando…” quando o bloco tem forma conhecida (lista, quatro KPIs). A fila de atendimentos pode manter a frase, porque a lista ainda não tem skeleton próprio.

**Estado vazio** (`EmptyData`): marca com pasta e `secondary`, título, uma frase, botão primário e um link. A dica leva um quadradinho `secondary`. Não troque por ilustração genérica nem por “Nenhum dado encontrado” sem ação.

**Logotipo** (`Logotype` e o dente da casca): quadrado `rounded-lg` com o dente. No claro, fundo `primary` e dente `secondary`. No menu, o inverso (`bg-secondary text-primary`) e o nome em branco `text-xl font-bold tracking-tight`. É a mesma marca nos dois lugares.

**Ícones:** SVG inline no próprio arquivo, `strokeWidth` 1.8, `h-4 w-4` ou `h-5 w-5`, `aria-hidden`. Não há biblioteca de ícones. Não use emoji no lugar de ícone.

**Odontograma** (`ToothGlyph`, `ToothFaces`): desenho clínico do dente. Não substitua por ícone decorativo nem por card genérico.

Estados de controle, sempre:

- Hover: clareia o primário (`/90`), o ghost ganha `bg-primary/5`, a borda do `secondary` vai para `primary`.
- Foco: anel de 2px, offset 2px, cor `primary` (ou `secondary` no menu). Não remova o anel.
- Disabled: opacidade 50 no `Button`; 60–70 nos controles soltos da fila. Sem evento de ponteiro.
- Loading: skeleton no bloco; no botão, desabilite e mantenha o rótulo. Não troque o botão por um spinner central de página.
- Erro de formulário: borda vermelha no campo e texto `red-600` embaixo. Erro de operação: `Alert`. Confirmação passageira: `Toast`.

## O que evitar

- Trazer para o painel as cores da TV (`#d8f852`, `#1f56ff`, fundo `#0d1016`). A TV é outra distância de leitura.
- `secondary` como texto em fundo claro, ou amarelo espalhado em vários botões da mesma tela.
- Nova família de fonte, Inter solta, ou mono no painel.
- Kit paralelo (outro botão, outro input, shadcn com zinco, roxo de “IA”). Estenda `Button`, `Alert`, `Toast`, `Skeleton` e `EmptyData`.
- Cartão dentro de cartão, gradiente roxo-azul, vidro fosco fora do cabeçalho da casca, sombra colorida, `rounded-3xl` no painel.
- Copiar o `bg-slate-900` dos diálogos da fila. A ação do produto é `primary`.
- Inventar gaveta, kanban, tabela genérica ou mapa corporal. CRM e indicadores já têm painel simples; a agenda é calendário; o prontuário tem odontograma.
- Duas ações primárias no mesmo bloco, ou estado vazio sem o que fazer em seguida.
- `slate-400` em frase de leitura. Metadado curto pode; instrução não.
- Emoji como ícone, `transition-all`, e hex novo quando a classe do token já existe.
- Raio de pílula (`rounded-full`) em botão de formulário. Pílula fica em status, avatar e nos controles da recepção.
