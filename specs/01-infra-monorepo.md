# Spec 01 — Infraestrutura, Monorepo & Docker Compose

- **Status**: `done`
- **Objetivo**: Criar a base Full Stack em TypeScript mantendo o projeto atual (`frontend/`, `server/`, `worker/`) intacto, adicionando `apps/api` (NestJS), `apps/web` (Next.js App Router) e `docker-compose.yml` para os serviços locais.

## 1. Estrutura de Pastas Alvo

```text
projeto-estudos/
├── apps/
│   ├── api/          # NestJS + TypeScript
│   └── web/          # Next.js (App Router) + TypeScript
├── packages/
│   └── shared/       # Tipos, DTOs e schemas Zod compartilhados
├── specs/            # Especificações SDD (este diretório)
└── docker-compose.yml
```

## 2. Serviços no `docker-compose.yml`
- **PostgreSQL 16**: porta `5432`, volume persistente e healthcheck (`pg_isready`).
- **Redis 7**: porta `6379`, healthcheck (`redis-cli ping`).
- **Google Cloud Pub/Sub Emulator** (ou serviço compatível): porta `8085` para simular tópicos, subscriptions e DLQ localmente.

## 3. Requisitos Técnicos
- `tsconfig.json` com `strict: true` em `apps/api`, `apps/web` e `packages/shared`.
- Endpoint `/health` no NestJS retornando status da API.
- Página inicial no Next.js App Router consumindo `/health` da API.
- Variáveis de ambiente documentadas em `.env.example`.

## 4. Critérios de Aceite
1. `docker compose up -d` sobe PostgreSQL e Redis saudáveis.
2. `apps/api` inicia em modo dev e responde `200 OK` em `GET /health`.
3. `apps/web` inicia em modo dev e exibe o status da API na página inicial.
4. Projeto legado (`frontend/`, `server/`, `worker/`) continua funcionando sem quebras.
