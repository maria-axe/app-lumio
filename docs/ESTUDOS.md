# Guia de Estudos — Arquitetura Full Stack do Lumio SDD

Este guia explica **em linguagem simples e direta** tudo o que foi implementado nas **7 Specs** do projeto Lumio, **onde está no código** e **como explicar cada assunto em uma entrevista técnica**.

---

## Mapa Geral do Projeto

- **Frontend (`apps/web`)**: **Next.js (App Router) + TypeScript + Tailwind CSS**
  - `/` e `/board/[id]`: seus quadros reais do **Lumio** (`Chat`, `Quiz`, `Matérias`, `Curiosidades`, `Diálogos`, `Memória`, `Caça-Palavras`).
  - `/lab`: painel interativo de raio-X para testar ao vivo Postgres, Locks, Redis, CASL, Idempotência, Circuit Breaker, Pub/Sub+DLQ, Genkit/HITL/FinOps, SSE e Socket.IO.
- **Backend (`apps/api`)**: **NestJS + TypeScript**
  - API modular com Injeção de Dependência, Guards, Interceptors, WebSockets e Swagger em `http://localhost:3001/docs`.
- **Infraestrutura (`docker-compose.yml`)**:
  - **PostgreSQL 16** (`localhost:5432`): banco relacional principal.
  - **Redis 7** (`localhost:6379`): memória rápida para cache, rate limit, idempotência e deduplicação.
  - **Pub/Sub Emulator** (`localhost:8085`): mensageria assíncrona compatível com Google Cloud Pub/Sub.

---

## Spec 01 — Next.js (App Router) + NestJS + Docker Compose

### O que faz cada um?
- **Next.js (App Router)**: cuida da interface React, roteamento por pastas (`src/app/`), *Server Components* (carregam dados no servidor) e *Client Components* (`'use client'`, para cliques, estados, SSE e Socket.IO).
- **NestJS**: backend estruturado para regras de negócio pesadas (transações, locks, filas, WebSockets, Guards de permissão e Swagger).
- **Docker Compose**: sobe toda a infraestrutura local com um único comando (`docker compose up -d`).

### Arquivos-chave
- `docker-compose.yml`
- `apps/web/next.config.ts` (proxy `/api/:path*` → NestJS `:3001`)
- `apps/api/src/main.ts` e `apps/api/src/app.module.ts`

---

## Spec 02 — PostgreSQL + Prisma (Transações e Locks) + Redis

### O problema real: Concorrência (*Race Condition*)
Cada chamada de IA custa dinheiro, então o Lumio controla uma carteira de **créditos** (`Workspace.credits`) e um extrato (`QuotaLedger`).  
Se um usuário tem `10` créditos e dispara **5 requisições ao mesmo tempo**, sem proteção todas leem `10` e o saldo fica negativo.

### As 2 soluções com Prisma + PostgreSQL (e quando usar cada uma)

| Tipo de Lock | Como funciona | Quando usar na prática |
| :--- | :--- | :--- |
| **Pessimistic Lock** (`SELECT ... FOR UPDATE`) | Abre `$transaction` + `$queryRaw` e **trava a linha** no banco até o `COMMIT`. Quem chega depois espera na fila. | **Alta concorrência / dinheiro / estoque**: débito de créditos de IA, saldo bancário, estoque, reserva de ingressos (nunca pode ficar negativo). |
| **Optimistic Lock** (coluna `version`) | **Não trava** o banco; só atualiza se a `version` ainda for a mesma (`v1 → v2`). Se alguém mudou antes, retorna **`409 Conflict`**. | **Baixa concorrência / cadastros**: dois usuários editando o mesmo pedido/documento no ERP (evita um sobrescrever o outro sem querer). |

- **Dica de entrevista**: no Prisma, o `FOR UPDATE` precisa de `$transaction` + `$queryRaw`; mantenha a transação curta (sem chamadas HTTP dentro) e use `FOR UPDATE SKIP LOCKED` quando vários *workers* puxam tarefas de uma fila no banco.

### O papel do Redis
- **Cache-Aside**: na 1ª leitura (`MISS`), busca no Postgres e salva no Redis com TTL de 30s. Na 2ª leitura (`HIT`), responde direto da RAM. Ao consumir/recarregar, **invalida** (`DEL`) a chave para evitar dado obsoleto.
- **Rate Limit**: usa `INCR` + `EXPIRE` para limitar requisições por minuto (`429 Too Many Requests`).

### Arquivos-chave
- `apps/api/prisma/schema.prisma`
- `apps/api/src/quota/quota.service.ts`
- `apps/api/src/redis/redis.service.ts`
- `apps/api/src/quota/quota.service.spec.ts` (teste Jest com 15 consumos simultâneos)

---

## Spec 03 — Segurança RBAC/ABAC com CASL

### RBAC vs. ABAC
- **RBAC (*Role-Based*)**: decide pelo **papel** (`ADMIN`, `TEACHER`, `STUDENT`). Ex.: só `ADMIN` reseta créditos; `TEACHER` e `ADMIN` aprovam conteúdo.
- **ABAC (*Attribute-Based*)**: decide por **atributos** do usuário ou do recurso. Ex.: `STUDENT` só consome o **próprio workspace** (`ownerId === user.id`), e o quadro de Diálogos exige `plan === 'PRO'`.

### Como funciona no NestJS
1. `CaslAbilityFactory` (`apps/api/src/casl/casl-ability.factory.ts`): monta as regras `can(...)` e `cannot(...)` para o usuário da requisição.
2. `@CheckPolicies(...)` (`apps/api/src/casl/check-policies.decorator.ts`): decorator aplicado nos endpoints.
3. `PoliciesGuard` (`apps/api/src/casl/policies.guard.ts`): intercepta a requisição **antes** do controller e lança **`403 Forbidden`** se não autorizado.

---

## Spec 04 — Mensageria (Pub/Sub + DLQ), Idempotência, Circuit Breaker e Strategy/Pipeline (SAP)

### 1. Idempotência sob Concorrência (`Idempotency-Key`)
- **Problema**: se a internet oscilar e o cliente reenviar um `POST` de pagamento/sincronização, a operação pode ser executada 2 vezes.
- **Solução** (`apps/api/src/resilience/idempotency.service.ts`): usa `SET idemp:<chave> ... PX <ttl> NX` no Redis (operação atômica).
  - 1ª chamada: executa e salva o resultado.
  - 2ª chamada com mesma chave: devolve o resultado cacheado (`replayed: true`) sem reexecutar.
  - Chamada simultânea enquanto a 1ª ainda roda: devolve **`409 Conflict`**.

### 2. Circuit Breaker (`CLOSED` → `OPEN` → `HALF_OPEN`)
- **Problema**: se um ERP externo (como o SAP) cair ou ficar lento, sua API trava esperando resposta e cai em cascata.
- **Solução** (`apps/api/src/resilience/circuit-breaker.ts`):
  - `CLOSED`: tráfego normal.
  - Após 3 falhas seguidas → **`OPEN`**: para de chamar o serviço externo (fail-fast) e executa o **`fallback`** imediatamente.
  - Após o `resetTimeoutMs` → **`HALF_OPEN`**: testa uma chamada; se funcionar, volta para `CLOSED`.

### 3. Strategy / Pipeline + ERP SAP Mock
- **Pipeline** (`apps/api/src/resilience/erp-pipeline.ts`): encadeia estágios pequenos e testáveis (`validateStudyStage` → `enrichStudyStage` → `sapFormatStage`).
- **Strategy / Adapter**: a interface `ErpConnector` permite trocar `SapMockAdapter` por outro ERP (ex.: Totvs, NetSuite) sem alterar o resto do sistema.

### 4. Pub/Sub + Retry + DLQ (*Dead Letter Queue*)
- **Solução** (`apps/api/src/resilience/pubsub-dlq.service.ts`):
  - Publica eventos no tópico `lumio-events` do Pub/Sub Emulator (`localhost:8085`).
  - Consumidor **idempotente** (deduplica `eventId` no Redis para lidar com entrega *at-least-once*).
  - Mensagens com erro persistente (*poison pills*) tentam até 3x com *backoff* e depois são enviadas para a **DLQ (`lumio-events-dlq`)** para análise/replay sem travar a fila principal.

---

## Spec 05 — IA, Governança & FinOps (Genkit + Gemini + Zod + Grounding + HITL + BigQuery)

1. **Genkit + Structured Outputs (Zod)** (`apps/api/src/ai/ai-governance.service.ts`):
   - Em vez de pedir texto solto e usar regex frágil, definimos um schema **Zod** (`GroundedQuizOutputSchema`) com `.describe()` em cada campo, garantindo JSON estrito e tipado.
2. **Grounding** (`apps/api/src/ai/grounding-corpus.ts`):
   - Injetamos documentos da base pedagógica do Lumio no prompt e exigimos `sourceIds` obrigatórios no JSON de saída, ancorando a IA em fatos reais e reduzindo alucinações.
3. **Human-in-the-Loop (HITL — Draft-Review-Commit)**:
   - O desafio gerado pela IA nasce no Postgres como `PENDING_APPROVAL` (`AiApproval`) e só é aprovado (`APPROVED`) ou rejeitado (`REJECTED`) por um `TEACHER` ou `ADMIN` (validado pelo **CASL**).
4. **FinOps + BigQuery** (`apps/api/src/ai/finops-bigquery.service.ts`):
   - Contabiliza `inputTokens`, `outputTokens`, `latencyMs` e `estimatedCostUsd`, grava no PostgreSQL (`FinOpsMetric`) e formata o registro no padrão *Streaming Insert* (`insertAll`) do **BigQuery**.

---

## Spec 06 — Tempo Real & Streaming (SSE vs. Socket.IO)

- **SSE (Server-Sent Events)** (`GET /realtime/stream`): comunicação **unidirecional** (servidor → cliente) sobre HTTP padrão. Ideal para **streaming de texto da IA** token a token (`EventSource` no frontend).
- **Socket.IO** (`apps/api/src/realtime/notifications.gateway.ts`): comunicação **bidirecional** com salas/reconexão automática. Ideal para **notificações em tempo real** (ex.: avisar no `/lab` no exato instante em que uma aprovação HITL é concluída).

---

## Spec 07 — Qualidade, Observabilidade & Documentação

1. **Jest (Unitário + Integração)** (`npm --prefix apps/api test`): valida locks concorrentes no Postgres, cache Redis, CASL RBAC/ABAC, Idempotência, Circuit Breaker, Pub/Sub+DLQ e Genkit+HITL+FinOps.
2. **Playwright (E2E)** (`npm --prefix apps/web run test:e2e`): abre o navegador real e testa `/` (Lumio) e `/lab` (Healthcheck, Quota e streaming SSE) ponta a ponta.
3. **Logs Estruturados (padrão Datadog)** (`apps/api/src/observability/structured-logger.interceptor.ts`): emite JSON com `dd.service`, `dd.env`, `dd.trace_id`, `correlationId`, `status_code` e `durationMs`, e devolve o header `x-correlation-id`.
4. **Swagger / OpenAPI**: documentação interativa disponível em **`http://localhost:3001/docs`**.

---

## Onde testar cada requisito direto na tela do Lumio (`http://localhost:3000`)

1. **Barra superior (`Topbar`) + Central Lumio Enterprise** (`apps/web/src/lumio/components/GovernanceDrawer.jsx`):
   - Mostra créditos de IA em tempo real (PostgreSQL + Redis), bolinha verde do **Socket.IO**, papel **CASL (`STUDENT`/`TEACHER`/`ADMIN` + `FREE`/`PRO`)**, custo **FinOps ($ USD)** e último protocolo **SAP ERP + Pub/Sub**.
   - Dica de teste: mude para `STUDENT + FREE` na Central e tente abrir o quadro **Diálogos** ou clicar em **Recarregar 100** para ver o bloqueio **`403 Forbidden`** do CASL dentro do Lumio!
2. **Quadro Chat (`ChatBoard.jsx`)**:
   - Usa **Streaming SSE** (`POST /api/chat/stream`) digitando a resposta do tutor token a token, debita 1 crédito com `FOR UPDATE` no Postgres, registra **FinOps/BigQuery**, dispara notificação **Socket.IO** e soma **+5 XP** (sincronizando de forma idempotente no **SAP Mock + Pub/Sub**).
3. **Seção "Desafios Curados pela Coordenação" na Home (`HomePage.jsx`)**:
   - Clique em **+ Gerar Desafio (Genkit)** para criar uma questão ancorada com **Zod + Grounding (`sourceIds`)** em estado `PENDING_APPROVAL` (**HITL**).
   - Clique em **Aprovar e Publicar (HITL)** (como `TEACHER` ou `ADMIN`) e responda a questão para ganhar **+15 XP** e ver o toast em tempo real do **SAP + Circuit Breaker + Pub/Sub**!

---

## Comandos Rápidos para Revisão e Testes

```bash
# 1. Subir PostgreSQL, Redis e Pub/Sub Emulator
docker compose up -d

# 2. Rodar Backend (NestJS) e Frontend (Next.js)
npm --prefix apps/api run dev
npm --prefix apps/web run dev

# 3. Rodar todos os testes automatizados (Jest + Playwright)
npm --prefix apps/api test
npm --prefix apps/web run test:e2e
```
