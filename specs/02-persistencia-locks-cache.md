# Spec 02 — Persistência, Transações, Locks & Cache

- **Status**: `done`
- **Objetivo**: Implementar persistência real no **PostgreSQL** via **Prisma ORM**, demonstrando na prática **transações (`$transaction`)**, **Pessimistic Lock (`SELECT ... FOR UPDATE`)**, **Optimistic Lock (`version`)** e **Redis** (cache-aside + rate limit), com testes de concorrência em **Jest** e integração ao dashboard Next.js.

## 1. Modelo de Dados (Prisma / PostgreSQL)
- `Workspace`:
  - `id` (string, PK — ex.: `"demo-workspace"`)
  - `name` (string)
  - `credits` (int — saldo de créditos de IA)
  - `version` (int — controle para Optimistic Concurrency Control)
  - `updatedAt` / `createdAt`
- `QuotaLedger`:
  - `id` (cuid, PK)
  - `workspaceId` (FK -> `Workspace`)
  - `delta` (int — negativo para consumo, positivo para recarga)
  - `balanceAfter` (int)
  - `strategy` (`PESSIMISTIC_LOCK` | `OPTIMISTIC_LOCK` | `RESET`)
  - `createdAt`

## 2. Endpoints REST (`apps/api`)
- `GET /quota/:workspaceId`:
  - Usa **Redis Cache-Aside** (TTL 30s). Retorna `{ workspace, ledger, cache: 'HIT' | 'MISS' }`.
- `POST /quota/:workspaceId/consume`:
  - Body: `{ amount: number, mode?: 'pessimistic' | 'optimistic' }`.
  - **Modo `pessimistic`** (padrão): `$transaction` + `$queryRaw` com `SELECT id, credits, version FROM "Workspace" WHERE id = $1 FOR UPDATE`, valida `credits >= amount`, decrementa saldo, grava `QuotaLedger` e invalida cache no Redis.
  - **Modo `optimistic`**: lê `version` atual, executa `updateMany` condicional `where: { id, version, credits: { gte: amount } }` incrementando `version`, retorna `409 Conflict` em colisão concorrente.
- `POST /quota/:workspaceId/reset`:
  - Recarrega o saldo para `100` créditos dentro de `$transaction`, registra no `QuotaLedger` e invalida o cache Redis.

## 3. Boas Práticas Aplicadas
- Seção crítica mínima dentro de `$transaction` (sem chamadas externas).
- Invalidação explícita do cache Redis após mutação (`DEL quota:<workspaceId>`).
- Rate limit leve por workspace no Redis (`INCR` + `EXPIRE`).

## 4. Critérios de Aceite
1. Schema Prisma aplicado no PostgreSQL (`lumio-postgres`) com seed automático do `demo-workspace`.
2. Teste de concorrência (**Jest**) disparando **15 requisições simultâneas** de `10 créditos` sobre um saldo de `100`: exatamente **10 aprovadas**, **5 rejeitadas (`400 Bad Request`)**, saldo final **exatamente `0`** (nunca negativo) e `10` registros no `QuotaLedger`.
3. `GET /quota/demo-workspace` retorna `cache: "MISS"` na 1ª chamada e `cache: "HIT"` na 2ª (via Redis).
4. Dashboard Next.js consome e recarrega créditos reais no banco e exibe se o dado veio do Redis (`HIT`/`MISS`).
