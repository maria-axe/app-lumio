# Lumio — Plataforma Full Stack de Estudos com IA (Spec-Driven)

Plataforma de estudos interativa com o mascote **Lumi** e arquitetura Full Stack moderna em **TypeScript**, construída de ponta a ponta via **Spec-Driven Development (`specs/`)**.

## Stack e Arquitetura

- **Frontend (`apps/web`):** Next.js 15 (App Router), React 19, Tailwind CSS, Socket.IO Client e SSE Streaming.
  - `/` — Plataforma de estudos **Lumio** (7 quadros: Chat com SSE, Quiz, Matérias, Curiosidades, Diálogos protegido por CASL `PRO`, Memória e Caça-Palavras), cronômetro Pomodoro integrado, Central Enterprise e Desafios Curados (Genkit + HITL).
  - `/lab` — Painel técnico interativo para inspeção de Locks, Cache, CASL, Resiliência, Genkit, FinOps e Realtime.
- **Backend (`apps/api`):** NestJS, Prisma ORM, PostgreSQL, Redis, Genkit + Zod, `@casl/ability`, Socket.IO, SSE, Swagger (`/docs`) e logs JSON estruturados compatíveis com Datadog.
- **Infra (`docker-compose.yml`):** PostgreSQL (`5432`), Redis (`6379`) e Google Cloud Pub/Sub Emulator (`8085`).
- **Documentação e Specs:**
  - `docs/ESTUDOS.md` — Guia didático completo para estudo e entrevistas técnicas.
  - `specs/` — Especificações `01` a `07` documentando cada camada da arquitetura.

## Como rodar localmente

```bash
# 1. Subir Postgres, Redis e Pub/Sub Emulator
docker compose up -d

# 2. Instalar dependências (primeira vez)
npm --prefix apps/api install
npm --prefix apps/web install

# 3. Sincronizar schema Prisma no PostgreSQL
npx --prefix apps/api prisma db push

# 4. Rodar API (porta 3001) + Web (porta 3000)
npm run sdd:dev
```

Links locais:
- **Lumio:** `http://localhost:3000/`
- **Lab SDD:** `http://localhost:3000/lab`
- **Swagger / OpenAPI:** `http://localhost:3001/docs`

## Testes e Validação

```bash
npm run typecheck   # TypeScript (API + Web)
npm test            # Jest (apps/api)
npm run test:e2e    # Playwright E2E (apps/web)
```
