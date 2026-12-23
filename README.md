# Presuntaria

Marketplace de presuntos portugueses e ibéricos. O cliente paga à Presuntaria, cada fornecedor recebe um email apenas com a sua parte da encomenda e trata do envio, e a plataforma transfere o valor correspondente através da Stripe Connect, retendo a comissão configurada.

## Funcionalidades

- Storefront responsiva com catálogo, pesquisa, filtros, página de produto e carrinho persistente.
- Checkout validado no servidor; preços, stock e comissões nunca são aceitos do navegador.
- Reserva de stock durante o pagamento e libertação quando o checkout expira ou é cancelado.
- Stripe Checkout para receber o pagamento na conta da plataforma.
- Stripe Connect Express para onboarding dos fornecedores e transfers separados por fornecedor.
- Chaves de idempotência nos transfers e processamento repetível dos webhooks.
- Emails transacionais com Resend, agrupados por fornecedor e com registo de estado.
- Página pública de acompanhamento com dados pessoais limitados.
- Área administrativa com sessão assinada e cookie HTTP-only:
  - métricas e stock baixo;
  - gestão de produtos e fornecedores;
  - onboarding e verificação das contas Stripe;
  - comissões e valores por encomenda;
  - estado dos emails e transfers;
  - reenvio de emails e repetição de transfers pendentes;
  - atualização do estado de preparação e envio.
- Modo de demonstração local sem cobranças, transfers ou emails reais.

## Stack

- Next.js 16, React 19 e TypeScript
- Tailwind CSS
- Prisma ORM com SQLite
- Stripe Checkout e Stripe Connect
- Resend
- Zod
- Vitest

## Requisitos

- Node.js 22.12 ou superior, ou Node.js 24
- npm

## Início rápido

```bash
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

A loja fica disponível em `http://localhost:3000` e a gestão em `http://localhost:3000/admin/login`.

Antes de entrar na gestão local, substitui no `.env` os valores de `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `AUTH_SECRET`. O secret deve ter pelo menos 32 caracteres.

Com `DEMO_MODE=true`, o checkout cria e paga a encomenda localmente, regista os emails como simulados e não cria transfers. Não uses este modo num ambiente público.

## Fluxo de pagamento e fulfillment

1. A encomenda é criada com os preços atuais da base de dados e o stock é reservado.
2. Em modo real, a Stripe Checkout cobra o valor total na conta da Presuntaria.
3. O webhook confirma o pagamento e cria os registos de email e payout por fornecedor.
4. Cada fornecedor recebe apenas os seus produtos e os dados necessários para a entrega.
5. A plataforma cria um transfer Stripe por fornecedor, usando o `transfer_group` da encomenda e uma chave de idempotência própria do registo de payout.
6. A diferença entre o total do cliente e os transfers corresponde à comissão da Presuntaria.
7. Falhas de email ou transfer ficam visíveis na gestão e podem ser repetidas sem recriar a encomenda.

No MVP, o envio está marcado como **incluído**. Portes diferenciados, IVA, devoluções e reembolso automático ainda têm de ser configurados antes da produção.

## Configuração real

### Aplicação e base de dados

Define no `.env` ou nas variáveis do ambiente de hosting:

```bash
DEMO_MODE=false
NEXT_PUBLIC_APP_URL="https://www.example.com"
DATABASE_URL="file:./dev.db"
AUTH_SECRET="um-secret-aleatorio-com-pelo-menos-32-caracteres"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="uma-password-forte-e-unica"
```

O SQLite incluído no MVP exige um disco persistente. Num hosting serverless ou com sistema de ficheiros efémero, migra a datasource para PostgreSQL antes de publicar. Faz backup da base de dados e usa migrations versionadas para alterações futuras.

### Stripe

1. Cria uma conta Stripe e ativa o Stripe Connect para contas Express.
2. Define `STRIPE_SECRET_KEY`.
3. Na gestão, abre **Fornecedores**, confirma o país e o email de cada parceiro e executa **Configurar Stripe Connect**.
4. Depois do onboarding, usa **Verificar estado**. O checkout real só aceita produtos cujos fornecedores tenham a conta ativa.
5. Configura um webhook para `/api/webhooks/stripe` com os eventos:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.async_payment_failed`
   - `checkout.session.expired`
6. Define `STRIPE_WEBHOOK_SECRET` com o signing secret desse endpoint.

Os transfers são criados depois do pagamento. Verifica na Stripe os saldos disponíveis, os requisitos das contas Connected e as regras de payout do teu país.

### Resend

1. Verifica um domínio e um remetente no Resend.
2. Define `RESEND_API_KEY` e `EMAIL_FROM`.
3. Substitui os emails `example.com` dos fornecedores do seed pelos contactos reais na área de gestão.

### Conteúdo e requisitos legais

Os produtos, produtores e contactos do seed são fictícios. As imagens de demonstração estão em `public/images`, com autores, fontes e licenças na página `/creditos-imagens`. Substitui todo o conteúdo de demonstração e agrega, antes da abertura:

- termos e condições, privacidade e livro de reclamações;
- informação de IVA e faturação;
- portes, prazos, devoluções e reembolsos;
- contratos e RGPD com os fornecedores;
- monitorização, backups e procedimento de apoio ao cliente.

## Comandos

```bash
npm run dev        # ambiente de desenvolvimento
npm run build      # gera Prisma Client e compila a aplicação
npm run start      # serve o build de produção
npm run lint       # ESLint sem warnings
npm run typecheck  # TypeScript sem emissão
npm test           # testes unitários
npm run db:push    # sincroniza o schema SQLite local
npm run db:seed    # cria ou atualiza os dados fictícios
npm run db:studio  # inspeciona a base de dados
npm audit          # auditoria das dependências
```

## Estrutura

- `app/(store)` — loja, checkout e acompanhamento.
- `app/admin` — autenticação, gestão e server actions.
- `app/api/checkout` — criação da encomenda e da sessão Stripe.
- `app/api/webhooks/stripe` — confirmação, expiração e processamento posterior.
- `components` — storefront, carrinho e formulários administrativos.
- `lib/orders.ts` — stock, pagamentos, emails e transfers.
- `prisma` — schema e seed.
- `tests` — cálculos, validações e templates de email.
