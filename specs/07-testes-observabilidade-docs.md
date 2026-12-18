# Spec 07 — Qualidade, Observabilidade & Documentação

- **Status**: `done`
- **Objetivo**: Fechar o ciclo profissional de entrega exigido pela vaga:
  1. **Logs Estruturados (padrão Datadog)**: Interceptor global no NestJS gerando logs JSON com `dd.trace_id`, `correlationId`, `method`, `path`, `statusCode`, `durationMs`, `service` e `env`.
  2. **Documentação Técnica OpenAPI/Swagger**: UI interativa em `http://localhost:3001/docs` gerada automaticamente pelo `@nestjs/swagger`.
  3. **Testes E2E com Playwright**: suíte automatizada em `apps/web/e2e/lumio.spec.ts` validando o Lumio (`/`) e o Lab SDD (`/lab`) ponta a ponta.
  4. **Guia de Estudos (`docs/ESTUDOS.md`)**: documentação didática consolidando todas as 7 specs para preparação de entrevista.

## Critérios de Aceite
1. `http://localhost:3001/docs` serve a documentação OpenAPI/Swagger completa.
2. Requisições na API emitem logs estruturados JSON com `correlationId` e header `x-correlation-id` na resposta.
3. Suíte **Jest** (backend) e **Playwright** (E2E) passam 100%.
4. `docs/ESTUDOS.md` criado e revisado.
