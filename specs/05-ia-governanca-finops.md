# Spec 05 — IA, Governança & FinOps (Vertex AI / Gemini + Genkit + BigQuery)

- **Status**: `done`
- **Objetivo**: Implementar orquestração de IA com governança corporativa no Lumio cobrindo todos os requisitos de IA da vaga:
  1. **Genkit + Gemini** com **Structured Outputs** tipados via **Zod** (sem parsing frágil de regex).
  2. **Grounding** (RAG controlado sobre a base pedagógica do Lumio, exigindo `sourceIds` no schema de saída para reduzir alucinações).
  3. **Human-in-the-Loop (HITL / Aprovação Humana)**: padrão *Draft-Review-Commit* — desafios/conteúdos gerados ficam em `PENDING_APPROVAL` no PostgreSQL até um `TEACHER` ou `ADMIN` (validado pelo **CASL** da Spec 03) aprovar ou rejeitar.
  4. **FinOps + BigQuery**: contabilização de tokens de entrada/saída, modelo, latência e custo estimado em USD por workspace/quadro gravada no PostgreSQL (`FinOpsMetric`) e exportada para um sink **BigQuery** (streaming insert configurável via `BIGQUERY_DATASET`/`BIGQUERY_TABLE` com fila local de auditoria quando sem credenciais GCP).

## 1. Modelo de Dados (Prisma / PostgreSQL)
- `AiApproval`:
  - `id` (cuid), `workspaceId`, `topic`, `status` (`PENDING_APPROVAL` | `APPROVED` | `REJECTED`), `draftJson` (Json), `sourceIds` (String[]), `confidenceScore` (Float), `reviewedBy` (String?), `reviewNote` (String?), `createdAt`, `updatedAt`.
- `FinOpsMetric`:
  - `id` (cuid), `workspaceId`, `board`, `model`, `inputTokens`, `outputTokens`, `estimatedCostUsd`, `latencyMs`, `exportedToBq` (Boolean), `createdAt`.

## 2. Endpoints REST (`apps/api/src/ai/ai-governance.controller.ts`)
- `POST /ai-gov/generate`: executa o flow **Genkit** com **Grounding** + **Structured Output (Zod)**, grava o rascunho em `AiApproval` (`PENDING_APPROVAL`) e registra a métrica **FinOps** (+ exportação BigQuery).
- `GET /ai-gov/approvals`: lista rascunhos pendentes e revisados.
- `POST /ai-gov/approvals/:id/decision`: exige permissão CASL `approve` em `Content` (`TEACHER` ou `ADMIN`) para aprovar (`APPROVED`) ou rejeitar (`REJECTED`).
- `GET /ai-gov/finops`: retorna resumo consolidado de tokens, custo total em USD e registros prontos para BigQuery.

## 3. Critérios de Aceite
1. Saída do flow validada estritamente por **Zod** contendo `question`, `options`, `correctIndex`, `explanation`, `confidenceScore` e `sourceIds` não vazios (Grounding).
2. Conteúdo gerado entra como `PENDING_APPROVAL` e só muda para `APPROVED`/`REJECTED` quando aprovado por usuário autorizado (CASL `TEACHER`/`ADMIN`).
3. Métrica **FinOps** gravada no PostgreSQL com cálculo de tokens/custo USD e payload formatado para **BigQuery**.
4. Testes **Jest** passando 100% + painel interativo no `/lab`.
