<p align="center">
  <img src="apps/web/public/img/mascot-3d.jpg" alt="Lumi — Mascote Vaga-lume 3D do Lumio" width="140" style="border-radius: 24px;" />
</p>

<p align="center">
  <img src="apps/web/public/img/logo.svg" alt="Lumio" width="240" />
</p>

<p align="center">
  <strong>Plataforma Full Stack de Estudos com IA, Governança e Arquitetura Orientada a Especificações (SDD)</strong>
</p>

<p align="center">
  <a href="https://app-lumio.vercel.app">
    <img src="https://img.shields.io/badge/Demo%20Online-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Demo Online na Vercel" />
  </a>
  <a href="https://lumio-api-5jt8.onrender.com/docs">
    <img src="https://img.shields.io/badge/API%20Swagger-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black" alt="Swagger API no Render" />
  </a>
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/NestJS-10-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS 10" />
  <img src="https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL + Prisma" />
  <img src="https://img.shields.io/badge/Redis-Upstash-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis" />
</p>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Nunito&weight=800&size=20&duration=3200&pause=900&color=38BDF8&center=true&vCenter=true&width=680&lines=Pratique+Idiomas%2C+Mat%C3%A9rias+Escolares+e+Jogos+com+IA;Streaming+SSE+%E2%80%A2+Socket.IO+%E2%80%A2+CASL+RBAC%2FABAC;Postgres+Locks+%E2%80%A2+Redis+Cache+%E2%80%A2+Pub%2FSub+%2B+DLQ+%E2%80%A2+Genkit+HITL" alt="Lumio Features" />
</p>

---

## O que é o Lumio?

O **Lumio** é uma plataforma interativa de estudos guiada pelo mascote **Lumi 3D**, combinando uma experiência **mobile-first acessível (WCAG 2.2)** com uma arquitetura **Full Stack corporativa** construída via **Spec-Driven Development (`specs/`)**.

### Principais recursos do App (`/`)
- **7 Quadros de Estudo Interativos:**
  - **Chat com IA (SSE Streaming):** conversa no idioma-alvo com resposta palavra por palavra e correção em PT-BR.
  - **Quiz de Idiomas:** desafios inéditos de *listening* e *speaking* com captura de voz e métricas FinOps.
  - **Matérias Escolares:** questões de Português, Matemática, História, Geografia e Ciências.
  - **Curiosidades:** perguntas dinâmicas de cultura geral.
  - **Diálogos (`CASL PRO`):** compreensão de diálogos protegida por controle de acesso **ABAC (`plan === 'PRO'`)**.
  - **Memória** e **Caça-Palavras:** jogos locais de vocabulário sem custo de tokens.
- **Teste de Nivelamento (`A1`–`C2`):** assinatura HMAC-SHA256 sem expor gabarito ao cliente.
- **Experiência de Estudo Moderna:** cronômetro **Pomodoro** integrado, **5 temas completos** (Claro e Escuro com menu translúcido), **Lumi 3D personalizável** (cores, roupas 3D e acessórios) e metas diárias de XP.
- **Central Enterprise & Trilha Curada (`Genkit + HITL`):** painel para testar controle de acesso **CASL** (`ADMIN`, `TEACHER`, `STUDENT` / `FREE`, `PRO`), créditos no Postgres com **Pessimistic/Optimistic Locks**, **FinOps**, notificações via **Socket.IO** e sincronização idempotente com **SAP Mock Adapter**.
- **Lab SDD (`/lab`):** painel técnico em tempo real para inspecionar Locks, Cache-Aside, Circuit Breaker, Pub/Sub + DLQ, BigQuery sink e SSE.

---

## Arquitetura & Fluxo

```mermaid
flowchart LR
  User["Aluno (Navegador / Mobile)"] --> Web["Vercel: Next.js 15 App Router (apps/web)"]
  Web -->|"REST / SSE / Socket.IO"| Api["Render: NestJS API (apps/api)"]
  Api -->|"Prisma + FOR UPDATE / Optimistic Lock"| Pg[("Neon: PostgreSQL")]
  Api -->|"Cache-Aside / Rate Limit / Idempotency"| Redis[("Upstash: Redis")]
  Api -->|"Async Events + Retry + DLQ"| PubSub["Pub/Sub + DLQ"]
  Api -->|"Gemini / Groq + Genkit + FinOps"| AI["Vertex / Gemini / Groq"]
  Api -->|"Strategy / Pipeline"| SAP["SAP Mock Adapter (ERP)"]
```

---

## Linguagens, Frameworks e Ferramentas

| Camada | Tecnologias |
|---|---|
| **Linguagem** | TypeScript (`apps/api`, `apps/web`, `packages/shared`) |
| **Frontend** | Next.js 15 (App Router), React 19, Tailwind CSS, Socket.IO Client, SSE |
| **Backend** | NestJS 10, Prisma ORM, Swagger / OpenAPI (`/docs`), Logs JSON estruturados (Datadog) |
| **Banco & Cache** | PostgreSQL (Transações, `SELECT ... FOR UPDATE`, Optimistic Lock) & Redis (`ioredis`) |
| **IA & Governança** | Genkit + Zod (Structured Outputs), Gemini + Groq fallback, Grounding, HITL e FinOps (BigQuery sink) |
| **Segurança & Resiliência** | `@casl/ability` (RBAC + ABAC), Rate Limiting, Idempotência (`SET NX PX`), Circuit Breaker, Pub/Sub + DLQ, Pipeline + Strategy (`SapMockAdapter`) |
| **Qualidade & Infra** | Jest (unit/integration), Playwright (E2E), Docker Compose, GitHub Actions CI |

---

## Como rodar localmente

### Pré-requisitos
- Node.js `>= 20.3`
- Docker & Docker Compose

### Passo a passo

```bash
# 1. Subir PostgreSQL (5432), Redis (6379) e Pub/Sub Emulator (8085)
docker compose up -d

# 2. Instalar dependências
npm --prefix apps/api install
npm --prefix apps/web install

# 3. Criar/sincronizar tabelas no PostgreSQL
npx --prefix apps/api prisma db push

# 4. Iniciar API (:3001) e Web (:3000) juntos
npm run sdd:dev
```

### Links locais
- **Lumio (App):** `http://localhost:3000/`
- **Lab SDD (Painel Técnico):** `http://localhost:3000/lab`
- **Swagger / OpenAPI:** `http://localhost:3001/docs`

### Testes e Validação

```bash
npm run typecheck   # Checagem TypeScript (API + Web)
npm test            # Testes Jest (apps/api)
npm run test:e2e    # Testes E2E Playwright (apps/web)
```

---

## Documentação e Specs

- [Guia Didático de Estudos (docs/ESTUDOS.md)](docs/ESTUDOS.md) — explicação passo a passo de cada conceito da arquitetura para estudo e entrevistas.
- [Índice das Especificações (specs/README.md)](specs/README.md) — Specs `01` a `07` do desenvolvimento orientado a especificações.
