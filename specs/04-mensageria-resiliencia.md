# Spec 04 — Mensageria, Resiliência & Arquitetura Plugável

- **Status**: `done`
- **Objetivo**: Implementar os pilares de sistemas distribuídos e resiliência exigidos pela vaga:
  1. **Idempotência sob concorrência** (`Idempotency-Key` com lock atômico no Redis `SET ... NX PX`).
  2. **Circuit Breaker** (`CLOSED`, `OPEN`, `HALF_OPEN`) com *fallback* protegendo integrações externas.
  3. **Mensageria assíncrona (Pub/Sub + Retry + DLQ)** usando o container `lumio-pubsub` (`localhost:8085`) com deduplicação e envio de mensagens inválidas/envenenadas para a **Dead Letter Queue (DLQ)**.
  4. **Diferencial — Strategy/Pipeline + Adapter ERP/SAP**: pipeline plugável de transformação de eventos de estudo (ex.: matrícula/certificado Lumio) integrado a um `SapMockAdapter` intercambiável.

## 1. Arquitetura (`apps/api/src/resilience/`)
- `idempotency.service.ts`:
  - Usa `SET idemp:<key> ... PX <ttl> NX` no Redis para garantir exclusividade atômica sob concorrência.
  - Se a chave já está `IN_PROGRESS` → `409 Conflict`.
  - Se a chave já está `COMPLETED` → retorna a resposta cacheada (`replayed: true`) sem reexecutar a operação.
- `circuit-breaker.ts`:
  - Máquina de estados `CLOSED` → `OPEN` (após `failureThreshold` falhas seguidas) → `HALF_OPEN` (após `resetTimeoutMs`) → `CLOSED`.
  - Quando `OPEN`, falha rápido e executa o `fallback` sem sobrecarregar o serviço externo.
- `erp-pipeline.ts`:
  - **Pipeline**: estágios plugáveis (`validateStage` → `enrichStage` → `sapFormatStage`).
  - **Strategy / Adapter**: interface `ErpConnector` com estratégia `SapMockAdapter` (simula latência/falha controlada para testar o Circuit Breaker).
- `pubsub-dlq.service.ts`:
  - Publica eventos no tópico `lumio-events` do **Google Cloud Pub/Sub Emulator** (`http://localhost:8085`).
  - Worker/Consumer com deduplicação idempotente, retry exponencial (até `maxRetries = 3`) e roteamento automático para o tópico **DLQ (`lumio-events-dlq`)** quando as tentativas se esgotam.

## 2. Endpoints REST (`apps/api/src/resilience/resilience.controller.ts`)
- `POST /resilience/erp/sync`: recebe header `Idempotency-Key` + `{ studentId, courseId, simulateFailure? }` → passa por **Idempotência (Redis)** → **Pipeline** → **Circuit Breaker** → **SAP Mock** → publica evento no **Pub/Sub**.
- `POST /resilience/pubsub/publish`: publica evento de teste (pode marcar `poison: true` para simular falha de processamento e ver cair na **DLQ**).
- `GET /resilience/status`: retorna estado atual do **Circuit Breaker**, estatísticas do **Pub/Sub** e fila **DLQ** (com opção de *replay*).

## 3. Critérios de Aceite
1. **Idempotência**: enviar a mesma `Idempotency-Key` duas vezes executa a operação apenas 1 vez e retorna `replayed: true` na 2ª; requisições simultâneas com a mesma chave evitam execução duplicada (`409 Conflict` na concorrente).
2. **Circuit Breaker**: 3 falhas consecutivas abrem o circuito (`OPEN`) e acionam o *fallback* imediatamente; após o `resetTimeoutMs`, entra em `HALF_OPEN` e fecha (`CLOSED`) ao suceder.
3. **Pub/Sub + DLQ**: mensagem válida é processada com sucesso (e deduplicada se reenviada); mensagem envenenada (`poison: true`) falha após 3 tentativas e vai para a **DLQ**.
4. Testes **Jest** passando 100% + painel interativo no `/lab`.
