# ChefBook

Loja digital de eBooks de receitas. Next.js 14 (App Router), TypeScript, Tailwind CSS, React Three Fiber, Framer Motion e Supabase.

## Arrancar em 5 minutos

```bash
npm install
cp .env.example .env.local   # preencher as chaves
npm run dev                  # http://localhost:3000
```

Sem Supabase configurado, o site abre em modo de demonstração com o catálogo de `lib/seed-ebooks.json`. A loja, o carrinho e as animações funcionam. O checkout, os formulários e o painel pedem a base de dados.

## Configurar o Supabase

1. Crie um projeto em supabase.com.
2. No **SQL Editor**, execute `supabase/schema.sql` e depois `supabase/seed.sql` (o catálogo inicial).
3. Copie `Project URL`, `anon key` e `service_role key` para `.env.local`.
4. Em **Authentication → Users**, crie o utilizador administrador (email e palavra-passe).
5. No SQL Editor: `update public.profiles set role = 'admin' where email = 'o-seu-email';`
6. Entre em `/entrar` e abra o painel em `/admin`. Carregue os PDFs (e as capas, se tiver) em **eBooks → editar**.

## Pagamentos

Nenhum pagamento é simulado. Cada método só aparece como ativo quando as suas credenciais estão no `.env`.

| Método | Fluxo | Ficheiro |
|---|---|---|
| M-Pesa (Vodacom) | C2B síncrono da Open API. O cliente confirma o PIN no telemóvel e a resposta `INS-0` marca a encomenda como paga. | `lib/payments/mpesa.ts` |
| e-Mola (Movitel) | Pedido de pagamento e confirmação assíncrona por webhook assinado (HMAC-SHA256 no cabeçalho `x-signature`) em `/api/payments/webhook/emola`. | `lib/payments/emola.ts` |

**Pagamento manual (sem contrato com o operador).** Se a API de um método não estiver configurada mas `MPESA_MANUAL_NUMBER` / `EMOLA_MANUAL_NUMBER` estiverem preenchidos, o cliente envia o valor para esse número, indica na página da encomenda o código da transação do SMS (e pode enviar o comprovativo pelo WhatsApp). A loja confirma em `/admin/encomendas` depois de ver o SMS do operador. Cada código só pode ser usado numa encomenda. Ficheiro: `lib/payments/manual.ts`.

- **M-Pesa:** registe-se em developer.mpesa.vm.co.mz, teste com `MPESA_ENV=sandbox` e mude para `production` depois de a Vodacom aprovar a conta.
- **e-Mola:** a API de comerciante é fornecida pela Movitel (ou por um agregador) mediante contrato. Ajuste os nomes dos campos em `charge()` e em `parseEmolaWebhook()` à documentação que receber.
- **Outro método:** crie um ficheiro em `lib/payments/` que implemente `PaymentProvider` e registe-o em `lib/payments/index.ts`.

Segurança: os preços são sempre lidos da base de dados no servidor, as chaves ficam só no servidor e as escritas públicas passam por rotas `/api` com validação (zod) e limite de pedidos.

## Entrega do eBook

Os PDFs ficam no bucket privado `ebooks-pdf`. Quando a encomenda passa a `paid`, a página `/encomenda/[id]?t=token` gera links de download assinados, válidos durante 1 hora e renovados sempre que a página é aberta. O cliente é levado para essa página logo após pagar.

Para enviar também o link por email, ligue um serviço como Resend ou SendGrid em `markOrderPaid()` (`lib/orders.ts`).

## Depoimentos

Só quem tem uma encomenda paga pode deixar um depoimento, a partir da página da encomenda. Nada é publicado antes de ser aprovado em `/admin/depoimentos`.

## Painel (`/admin`)

Vendas e faturação, eBooks (adicionar, editar, eliminar, preço, publicar, carregar capa e PDF), encomendas (filtrar, confirmar pagamento manual, cancelar, devolver), clientes (notas, eliminar), depoimentos e mensagens (contactos e newsletter, com exportação CSV). O acesso é protegido por middleware, pelo papel `admin` e por Row Level Security.

## Publicar

Recomendado: Vercel. Importe o repositório, copie as variáveis do `.env.local` e defina `NEXT_PUBLIC_SITE_URL` com o domínio final. A rota de checkout tem `maxDuration = 120` segundos, porque o M-Pesa espera pela confirmação do cliente. No plano gratuito da Vercel o limite é menor, por isso convém um plano que permita 120 s, ou passar o M-Pesa para o modo assíncrono.
