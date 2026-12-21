<p align="center">
  <img src="apps/web/public/img/app-icon.svg" alt="Lumi — Mascote Vaga-lume do Lumio" width="112" />
</p>

<h1 align="center">
  <img src="apps/web/public/img/logo.svg" alt="Lumio" width="220" />
</h1>

<p align="center">
  <b>Plataforma Full Stack de estudos com IA, governança e resiliência em tempo real.</b>
</p>

<p align="center">
  <a href="https://github.com/maria-axe/app-lumio/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/maria-axe/app-lumio/ci.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=CI" alt="CI Status" />
  </a>
  <a href="https://app-lumio.vercel.app">
    <img src="https://img.shields.io/badge/Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Demo Online na Vercel" />
  </a>
  <a href="https://lumio-api-5jt8.onrender.com/docs">
    <img src="https://img.shields.io/badge/Swagger-Render-46E3B7?style=flat-square&logo=render&logoColor=black" alt="Swagger API" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/github/license/maria-axe/app-lumio?style=flat-square&color=blue" alt="License MIT" />
  </a>
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/NestJS-10-E0234E?style=flat-square&logo=nestjs&logoColor=white" alt="NestJS 10" />
</p>

<p align="center">
  <a href="#-o-que-faz">O que faz</a> •
  <a href="#-arquitetura">Arquitetura</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-stack-técnica">Stack</a> •
  <a href="#-documentação">Documentação</a>
</p>

<p align="center">
  <img src="docs/screenshots/lumio-preview.png" alt="Lumio — Interface de cadastro e quadros de estudo" width="820" />
</p>

---

## 🎯 O que faz

O **Lumio** une uma experiência de estudos **mobile-first acessível (WCAG 2.2)** com uma arquitetura **Full Stack orientada a especificações (`specs/`)**:

- **7 Quadros de Estudo:** Chat com **SSE Streaming**, Quiz de Idiomas, Matérias Escolares, Curiosidades, Diálogos protegidos por **CASL (`PRO`)**, Memória e Caça-Palavras.
- **UX de Estudo & Personalização:** Cronômetro **Pomodoro** integrado, **9 temas completos** (Arco-íris + Rosa + Preto, em Claro e Escuro com contraste WCAG AA/AAA), **15 temas de interesse** e **Lumi vetorial animado** (6 opções por categoria: cor, roupa, cor da roupa, sapato, cor do sapato e acessório, com animação escrevendo no bloco de notas).
- **PWA Instalável:** Manifesto atualizado, Service Worker versionado (`lumio-pwa-v1`), página `offline.html` e suporte a instalação no Android, Desktop e iOS Safari.
- **Governança & Resiliência:** Controle **RBAC/ABAC (CASL)**, Locks no **PostgreSQL** (`FOR UPDATE` e Optimistic Lock), **Redis** (Cache-Aside, Rate Limit e Idempotência), **Circuit Breaker**, **Pub/Sub + DLQ**, **Genkit + HITL + FinOps** e **SAP Mock Adapter** (`Pipeline + Strategy`).
- **Lab SDD (`/lab`):** Painel técnico interativo para inspecionar métricas, locks, cache, permissões e streaming em tempo real.

---

## 📊 Arquitetura

```mermaid
flowchart LR
  User["Aluno (Web / Mobile)"] --> Web["Vercel: Next.js 15 (apps/web)"]
  Web -->|"REST / SSE / Socket.IO"| Api["Render: NestJS 10 (apps/api)"]
  Api -->|"Prisma + FOR UPDATE / Optimistic Lock"| Pg[("Neon: PostgreSQL")]
  Api -->|"Cache-Aside / Rate Limit / Idempotency"| Redis[("Upstash: Redis")]
  Api -->|"Eventos + Retry + DLQ"| PubSub["Pub/Sub + DLQ"]
  Api -->|"Genkit + Gemini / Groq + FinOps"| AI["IA & BigQuery Sink"]
  Api -->|"Pipeline + Strategy"| SAP["SAP Mock Adapter"]
```

### Fluxo de uma requisição com IA e Governança

```mermaid
sequenceDiagram
  autonumber
  actor Aluno
  participant Web as Next.js (apps/web)
  participant API as NestJS + CASL (apps/api)
  participant Redis as Redis
  participant DB as PostgreSQL (Prisma)

  Aluno->>Web: Envia ação no quadro
  Web->>API: POST /api/* (x-user-role, x-user-plan)
  API->>Redis: Verifica Rate Limit / Cache
  API->>DB: Debita 1 crédito (SELECT ... FOR UPDATE)
  API-->>Web: Resposta / Tokens SSE + Evento Socket.IO
```

---

## 🚀 Quick Start

Suba toda a stack localmente em menos de 1 minuto:

```bash
# 1. Subir PostgreSQL (5432), Redis (6379) e Pub/Sub Emulator (8085)
docker compose up -d

# 2. Instalar dependências e sincronizar o banco
npm --prefix apps/api install && npm --prefix apps/web install
npx --prefix apps/api prisma db push

# 3. Rodar Backend (:3001) + Frontend (:3000)
npm run sdd:dev
```

| Ambiente | URL |
|---|---|
| **App Lumio (Produção)** | https://app-lumio.vercel.app |
| **Swagger API (Produção)** | https://lumio-api-5jt8.onrender.com/docs |
| **Local (App / Lab / Docs)** | `http://localhost:3000/` • `/lab` • `:3001/docs` |

### Testes

```bash
npm run typecheck   # TypeScript (API + Web)
npm test            # Jest (apps/api)
npm run test:e2e    # Playwright E2E (apps/web)
```

---

## 🛠️ Stack Técnica

| Camada | Ferramentas |
|---|---|
| **Frontend** | TypeScript, Next.js 15 (App Router), React 19, Tailwind CSS, Socket.IO Client, SSE |
| **Backend** | NestJS 10, Prisma ORM, Swagger/OpenAPI, Logs JSON estruturados (Datadog) |
| **Dados & Cache** | PostgreSQL (`$transaction`, Pessimistic/Optimistic Locks), Redis (`ioredis`), BigQuery sink |
| **IA & Segurança** | Genkit + Zod, Gemini + Groq fallback, Grounding, HITL, FinOps, `@casl/ability` |
| **Resiliência & ERP** | Idempotency-Key, Circuit Breaker, Pub/Sub + DLQ, Pipeline + Strategy (`SapMockAdapter`) |
| **Qualidade & CI** | Jest, Playwright E2E, Docker Compose, GitHub Actions |

---

## 📚 Documentação

- [Guia Didático de Estudos (docs/ESTUDOS.md)](docs/ESTUDOS.md) — explicação clara de cada tecnologia e padrão usado no projeto.
- [Especificações SDD (specs/README.md)](specs/README.md) — Specs `01` a `07` da evolução do projeto.

---

## 🛡️ Licença

Distribuído sob a licença **MIT**. Veja [LICENSE](LICENSE) para mais detalhes.
