# Spec-Driven Development (SDD) — Índice de Especificações

Este diretório centraliza todas as especificações técnicas do projeto de estudos, alinhadas aos requisitos da vaga Full Stack (TypeScript, NestJS, Next.js App Router, PostgreSQL/Prisma, Redis, BigQuery, Pub/Sub/DLQ, Genkit/Gemini, CASL, Socket.IO/SSE, Jest, Playwright e Docker Compose).

## Como funciona o fluxo SDD aqui
1. **Especificar**: Antes de codar uma fase, a spec define objetivos, contratos, arquitetura e critérios de aceite.
2. **Implementar**: O código é desenvolvido estritamente para atender aos critérios da spec.
3. **Validar**: Testes (Jest / Playwright) e checks locais comprovam os critérios de aceite.
4. **Atualizar Status**: O status na tabela abaixo é atualizado conforme o avanço.

## Roadmap de Specs

| Spec | Título | Tecnologias-Chave | Status |
| :--- | :--- | :--- | :--- |
| [01-infra-monorepo.md](./01-infra-monorepo.md) | Infraestrutura, Monorepo & Docker Compose | TypeScript, NestJS, Next.js (App Router), Docker Compose, Postgres, Redis, Pub/Sub | `done` |
| [02-persistencia-locks-cache.md](./02-persistencia-locks-cache.md) | Persistência, Transações, Locks & Cache | PostgreSQL, Prisma (`$transaction`, `FOR UPDATE`, `version`), Redis | `done` |
| [03-seguranca-casl.md](./03-seguranca-casl.md) | Segurança & Arquitetura (RBAC/ABAC) | CASL (`@casl/prisma`), NestJS Guards & Decorators | `done` |
| [04-mensageria-resiliencia.md](./04-mensageria-resiliencia.md) | Mensageria, Resiliência & Arquitetura Plugável | Pub/Sub, Filas, DLQ, Idempotência, Circuit Breaker, Strategy/Pipeline, SAP Mock | `done` |
| [05-ia-governanca-finops.md](./05-ia-governanca-finops.md) | IA, Governança & FinOps | Vertex AI / Gemini, Genkit, Zod Structured Outputs, Grounding, HITL, BigQuery | `done` |
| [06-tempo-real-streaming.md](./06-tempo-real-streaming.md) | Tempo Real & Streaming | SSE (IA streaming), Socket.IO (notificações), Next.js Client Components | `done` |
| [07-testes-observabilidade-docs.md](./07-testes-observabilidade-docs.md) | Qualidade, Observabilidade & Documentação | Jest, Playwright, Logs estruturados (Datadog), Swagger/OpenAPI, ADRs | `done` |
