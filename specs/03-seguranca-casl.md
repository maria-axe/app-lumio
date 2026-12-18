# Spec 03 — Segurança & Arquitetura (RBAC/ABAC com CASL)

- **Status**: `done`
- **Objetivo**: Implementar controle de acesso granular combinando **RBAC** (papéis: `ADMIN`, `TEACHER`, `STUDENT`) e **ABAC** (atributos: `ownerId`, `plan: 'FREE' | 'PRO'`) no backend **NestJS** com **CASL** (`@casl/ability`), usando `CaslAbilityFactory`, decorator `@CheckPolicies()` e `PoliciesGuard`, com testes em **Jest** e simulador interativo no `/lab`.

## 1. Modelo de Usuário e Políticas (RBAC + ABAC)
- **Papéis (RBAC)**:
  - `ADMIN`: `can('manage', 'all')` — acesso total (inclusive recarregar quota de qualquer workspace e aprovar conteúdos).
  - `TEACHER`: pode ler/consumir qualquer workspace, usar todos os quadros de IA e aprovar/publicar conteúdos pedagógicos (`approve` em `Content`), mas **não** pode resetar quota de terceiros.
  - `STUDENT`:
    - Pode ler e consumir quota **apenas do próprio workspace** (**ABAC**: `workspace.ownerId === user.id`).
    - Pode usar quadros básicos (`chat`, `quiz`, `materias`, `curiosidades`).
    - Quadro avançado (`dialogos` ou `export`) exige **`plan === 'PRO'`** (**ABAC**).
    - **Não** pode recarregar quota (`reset` em `Quota`) nem aprovar conteúdos (`approve` em `Content`).

## 2. Arquitetura no NestJS (`apps/api/src/casl/`)
- `auth-user.ts`: extrai o usuário da requisição via headers de estudo (`x-user-id`, `x-user-role`, `x-user-plan`) com fallback seguro para o usuário demo (`role: 'ADMIN'` por padrão em dev para não quebrar os quadros locais do Lumio quando sem headers).
- `casl-ability.factory.ts`: constrói `AppAbility` usando `AbilityBuilder(createMongoAbility)` com regras RBAC + ABAC.
- `check-policies.decorator.ts`: `@CheckPolicies(...handlers)` usando `SetMetadata`.
- `policies.guard.ts`: `CanActivate` que lê os handlers de política, constrói a `ability` para o usuário da requisição e lança `403 Forbidden` quando negado.

## 3. Endpoints Protegidos & Simulador
- `GET /auth/me/abilities`: retorna o perfil ativo e o resumo das permissões calculadas pelo CASL.
- `POST /quota/:workspaceId/reset`: exige permissão `reset` em `Quota` (apenas `ADMIN`; `STUDENT` e `TEACHER` recebem `403 Forbidden`).
- `POST /quota/:workspaceId/consume`: exige permissão `consume` em `Quota` respeitando **ABAC** (`ownerId === user.id` para `STUDENT`).
- `POST /api/dialogos`: exige permissão `use_pro_board` (RBAC `ADMIN`/`TEACHER` ou ABAC `STUDENT` com `plan === 'PRO'`).

## 4. Critérios de Aceite
1. Testes unitários (**Jest**) cobrindo RBAC e ABAC: `ADMIN` permitido em tudo; `TEACHER` aprova conteúdo mas bloqueado em `reset` de quota; `STUDENT` `FREE` bloqueado em `reset`, bloqueado em workspace de outro dono e bloqueado em recurso `PRO`; `STUDENT` `PRO` liberado em recurso `PRO` e no próprio workspace.
2. Requisições sem permissão retornam `403 Forbidden` com mensagem clara.
3. No `/lab`, o usuário pode alternar **Role (`STUDENT` / `TEACHER` / `ADMIN`)** e **Plano (`FREE` / `PRO`)** e testar ao vivo quais ações dão `200 OK` e quais dão `403 Forbidden`.
