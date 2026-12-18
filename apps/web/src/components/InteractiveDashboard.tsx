'use client';

import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export interface HealthData {
  status: string;
  service: string;
  dependencies?: {
    postgres: string;
    redis: string;
  };
  timestamp: string;
}

export interface QuotaData {
  workspace: {
    id: string;
    name: string;
    credits: number;
    version: number;
    updatedAt: string;
  };
  ledger: Array<{
    id: string;
    delta: number;
    balanceAfter: number;
    strategy: string;
    createdAt: string;
  }>;
  cache: 'HIT' | 'MISS';
}

interface SpecItem {
  id: string;
  title: string;
  stack: string;
  done: boolean;
}

const INITIAL_SPECS: SpecItem[] = [
  { id: '01', title: 'Infra, Monorepo & Docker Compose', stack: 'Next.js, NestJS, Postgres, Redis, Pub/Sub', done: true },
  { id: '02', title: 'Persistência, Transações & Locks', stack: 'PostgreSQL, Prisma ($transaction, FOR UPDATE), Redis', done: true },
  { id: '03', title: 'Segurança RBAC/ABAC', stack: 'CASL, NestJS Guards & Decorators', done: true },
  { id: '04', title: 'Mensageria, Resiliência & ERP', stack: 'Pub/Sub, DLQ, Idempotência, Circuit Breaker, SAP Mock', done: true },
  { id: '05', title: 'IA, Governança & FinOps', stack: 'Genkit, Gemini, Zod, Grounding, HITL, BigQuery', done: true },
  { id: '06', title: 'Tempo Real & Streaming', stack: 'SSE (IA streaming), Socket.IO', done: true },
  { id: '07', title: 'Testes, Observabilidade & Docs', stack: 'Jest, Playwright, Logs Datadog, Swagger', done: true },
];

const WORKSPACE_ID = 'demo-workspace';

export function InteractiveDashboard({
  initialHealth,
  initialQuota,
}: {
  initialHealth: HealthData | null;
  initialQuota: QuotaData | null;
}) {
  const [health, setHealth] = useState<HealthData | null>(initialHealth);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [pinging, setPinging] = useState(false);

  const [quota, setQuota] = useState<QuotaData | null>(initialQuota);
  const [busy, setBusy] = useState(false);
  const [lockMode, setLockMode] = useState<'pessimistic' | 'optimistic'>('pessimistic');

  // Spec 03 — CASL (RBAC + ABAC) simulator state
  const [role, setRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN'>('ADMIN');
  const [plan, setPlan] = useState<'FREE' | 'PRO'>('PRO');
  const [userId, setUserId] = useState<'demo-owner' | 'outro-aluno'>('demo-owner');
  const [caslResult, setCaslResult] = useState<string>('Selecione um perfil e teste as ações abaixo');

  // Spec 04 — Idempotency, Circuit Breaker, SAP Pipeline & Pub/Sub DLQ
  const [idempKey, setIdempKey] = useState<string>('sync-lumio-001');
  const [resilienceOutput, setResilienceOutput] = useState<string>(
    'Teste Idempotência, Circuit Breaker (SAP Mock) e Pub/Sub + DLQ abaixo',
  );

  // Spec 05 — Genkit + Zod Grounding + HITL + FinOps/BigQuery
  const [aiTopic, setAiTopic] = useState<string>('Present Perfect vs Past Simple');
  const [lastApprovalId, setLastApprovalId] = useState<string | null>(null);
  const [aiGovOutput, setAiGovOutput] = useState<string>(
    'Gere um rascunho ancorado (Grounding + Zod) e aprove/rejeite via HITL + CASL',
  );

  // Spec 06 — SSE Streaming & Socket.IO Notifications
  const [sseText, setSseText] = useState<string>('');
  const [streaming, setStreaming] = useState<boolean>(false);
  const [socketConnected, setSocketConnected] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<string[]>([]);

  const [logs, setLogs] = useState<string[]>([
    'Spec 03 ativa: CASL RBAC/ABAC + PostgreSQL Locks + Redis',
  ]);

  const [specs, setSpecs] = useState<SpecItem[]>(INITIAL_SPECS);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

  useEffect(() => {
    const socket = io(apiUrl, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('notification', (payload: { title: string; detail: string; channel: string }) => {
      const time = new Date().toLocaleTimeString('pt-BR');
      setNotifications((prev) =>
        [`[${time}] (${payload.channel}) ${payload.title}: ${payload.detail}`, ...prev].slice(0, 6),
      );
    });
    return () => {
      socket.disconnect();
    };
  }, [apiUrl]);

  function handleStartSseStream() {
    setSseText('');
    setStreaming(true);
    const source = new EventSource(
      `${apiUrl}/realtime/stream?topic=${encodeURIComponent(aiTopic)}`,
    );
    source.addEventListener('token', (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as { token: string };
      setSseText((prev) => prev + payload.token);
    });
    source.addEventListener('done', () => {
      setStreaming(false);
      source.close();
      pushLog(`SSE stream concluído para '${aiTopic}'`);
    });
    source.onerror = () => {
      setStreaming(false);
      source.close();
    };
  }

  async function handleTriggerSocketNotification() {
    await fetch(`${apiUrl}/realtime/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'lumio-lab',
        title: 'Evento em Tempo Real',
        detail: `Disparado pelo perfil ${role} no /lab`,
      }),
    });
  }

  function authHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'x-user-role': role,
      'x-user-plan': plan,
      'x-user-id': userId,
    };
  }

  function pushLog(message: string) {
    const time = new Date().toLocaleTimeString('pt-BR');
    setLogs((prev) => [`[${time}] ${message}`, ...prev].slice(0, 6));
  }

  async function refreshQuota() {
    const start = performance.now();
    const res = await fetch(`${apiUrl}/quota/${WORKSPACE_ID}`, {
      cache: 'no-store',
      headers: authHeaders(),
    });
    const elapsed = Math.round(performance.now() - start);
    const data = await res.json();
    if (!res.ok) {
      pushLog(`GET /quota bloqueado (${res.status}): ${data.message ?? 'Forbidden'}`);
      return;
    }
    setQuota(data as QuotaData);
    pushLog(`GET /quota → Cache ${data.cache} em ${elapsed}ms (saldo=${data.workspace.credits}, v${data.workspace.version})`);
  }

  async function handlePingApi() {
    setPinging(true);
    const start = performance.now();
    try {
      const res = await fetch(`${apiUrl}/health`, { cache: 'no-store' });
      const elapsed = Math.round(performance.now() - start);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as HealthData;
      setHealth(data);
      setLatencyMs(elapsed);
      pushLog(`GET /health OK em ${elapsed}ms (PG=${data.dependencies?.postgres}, Redis=${data.dependencies?.redis})`);
    } catch {
      setHealth(null);
      setLatencyMs(null);
      pushLog('Falha ao conectar na API NestJS');
    } finally {
      setPinging(false);
    }
  }

  async function handleConsumeCredit() {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/quota/${WORKSPACE_ID}/consume`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ amount: 10, mode: lockMode }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = `Rejeitado (${res.status}): ${data.message ?? 'erro'}`;
        pushLog(msg);
        setCaslResult(msg);
      } else {
        pushLog(`POST /consume (${lockMode}) OK → saldo=${data.workspace.credits}`);
        setCaslResult(`200 OK — Consumo liberado para ${role}/${plan} (${userId})`);
      }
      await refreshQuota();
    } catch {
      pushLog('Erro de rede ao consumir créditos');
    } finally {
      setBusy(false);
    }
  }

  async function handleBurstTest() {
    setBusy(true);
    pushLog(`Disparando 5 consumos simultâneos (${lockMode})...`);
    try {
      const calls = Array.from({ length: 5 }, () =>
        fetch(`${apiUrl}/quota/${WORKSPACE_ID}/consume`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ amount: 10, mode: lockMode }),
        }).then((r) => r.status),
      );
      const statuses = await Promise.all(calls);
      const ok = statuses.filter((s) => s >= 200 && s < 300).length;
      const conflict = statuses.filter((s) => s === 409).length;
      const forbidden = statuses.filter((s) => s === 403).length;
      const badReq = statuses.filter((s) => s === 400).length;
      pushLog(`Rajada (${lockMode}): ${ok} OK, ${conflict} (409), ${forbidden} (403), ${badReq} (400)`);
      await refreshQuota();
    } finally {
      setBusy(false);
    }
  }

  async function handleResetCredits() {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/quota/${WORKSPACE_ID}/reset`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ credits: 100 }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = `POST /reset negado (${res.status}): ${data.message ?? 'Forbidden'}`;
        pushLog(msg);
        setCaslResult(msg);
      } else {
        pushLog('POST /reset → saldo restaurado para 100 no PostgreSQL');
        setCaslResult(`200 OK — Reset liberado para ${role}`);
        await refreshQuota();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleApproveContent() {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/auth/content/approve`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ contentId: 'quiz-english-b1' }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = `POST /auth/content/approve negado (${res.status}): ${data.message ?? 'Forbidden'}`;
        pushLog(msg);
        setCaslResult(msg);
      } else {
        const msg = `200 OK — Conteúdo '${data.contentId}' aprovado por ${role}`;
        pushLog(msg);
        setCaslResult(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleInspectAbilities() {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/auth/me/abilities`, {
        cache: 'no-store',
        headers: authHeaders(),
      });
      const data = await res.json();
      setCaslResult(JSON.stringify(data.permissions, null, 2));
      pushLog(`GET /auth/me/abilities (${role}/${plan}/${userId})`);
    } finally {
      setBusy(false);
    }
  }

  async function handleErpSync(simulateFailure: boolean) {
    setBusy(true);
    try {
      const keyToUse = simulateFailure ? `fail-${Date.now()}` : idempKey;
      const res = await fetch(`${apiUrl}/resilience/erp/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': keyToUse,
        },
        body: JSON.stringify({
          studentId: userId,
          courseId: 'english-b1',
          xpEarned: 150,
          simulateFailure,
        }),
      });
      const data = await res.json();
      setResilienceOutput(JSON.stringify(data, null, 2));
      pushLog(
        simulateFailure
          ? `SAP falha simulada → Circuit: ${data.data?.circuit?.state ?? res.status}`
          : `SAP Sync (key=${keyToUse}) → replayed=${data.replayed}, circuit=${data.data?.circuit?.state}`,
      );
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishPubSub(poison: boolean) {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/resilience/pubsub/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: poison ? 'POISON_EVENT' : 'STUDY_COMPLETED',
          payload: { board: 'quiz', xp: 25 },
          poison,
        }),
      });
      const data = await res.json();
      setResilienceOutput(JSON.stringify(data, null, 2));
      pushLog(`Pub/Sub (${poison ? 'poison' : 'ok'}) → ${data.status} (${data.attempts ?? 1} tentativa(s))`);
    } finally {
      setBusy(false);
    }
  }

  async function handleResilienceStatus() {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/resilience/status`, { cache: 'no-store' });
      const data = await res.json();
      setResilienceOutput(JSON.stringify(data, null, 2));
      pushLog(`Resilience status: Circuit=${data.circuitBreaker?.state}, DLQ=${data.pubsub?.dlqCount}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleResetCircuit() {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/resilience/circuit/reset`, { method: 'POST' });
      const data = await res.json();
      setResilienceOutput(JSON.stringify(data, null, 2));
      pushLog('Circuit Breaker resetado para CLOSED');
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateGovernedAi() {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/ai-gov/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: aiTopic, workspaceId: WORKSPACE_ID }),
      });
      const data = await res.json();
      setLastApprovalId(data.approval?.id ?? null);
      setAiGovOutput(JSON.stringify(data, null, 2));
      pushLog(
        `Genkit flow OK → HITL=${data.approval?.status}, sources=${data.approval?.sourceIds?.join(',')}, custo=$${data.finops?.metric?.estimatedCostUsd}`,
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleHitlDecision(decision: 'APPROVED' | 'REJECTED') {
    if (!lastApprovalId) return;
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/ai-gov/approvals/${lastApprovalId}/decision`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      setAiGovOutput(JSON.stringify(data, null, 2));
      pushLog(
        res.ok
          ? `HITL ${decision} por ${role} (id=${lastApprovalId})`
          : `HITL negado pelo CASL (${res.status}): ${data.message ?? 'Forbidden'}`,
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleFetchFinOps() {
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/ai-gov/finops?workspaceId=${WORKSPACE_ID}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setAiGovOutput(JSON.stringify(data, null, 2));
      pushLog(`FinOps/BigQuery: ${data.totals?.requests} reqs, $${data.totals?.totalCostUsd} USD`);
    } finally {
      setBusy(false);
    }
  }

  function toggleSpec(id: string) {
    setSpecs((prev) =>
      prev.map((spec) => (spec.id === id ? { ...spec, done: !spec.done } : spec)),
    );
  }

  const completedCount = specs.filter((s) => s.done).length;
  const progressPct = Math.round((completedCount / specs.length) * 100);

  return (
    <main className="container">
      <header className="header">
        <div>
          <p className="eyebrow">Spec-Driven Development • Spec 03 Ativa</p>
          <h1 className="title">Lumio Full Stack Lab</h1>
          <p className="subtitle">Next.js + NestJS + PostgreSQL (Locks) + Redis + CASL (RBAC/ABAC)</p>
        </div>
        <div className="badge" data-testid="api-status-badge">
          <span className={`dot ${health?.status === 'ok' ? 'ok' : 'offline'}`} />
          <span>{health?.status === 'ok' ? 'Stack Online' : 'Verifique API'}</span>
          {latencyMs !== null && <span className="muted">• {latencyMs}ms</span>}
        </div>
      </header>

      <div className="grid">
        <section className="card">
          <h2>Healthcheck NestJS + Infra</h2>
          <p className="muted">Endpoint: {apiUrl}/health</p>
          <pre className="code-box" data-testid="health-json">
            {health ? JSON.stringify(health, null, 2) : 'Sem resposta da API'}
          </pre>
          <div className="row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePingApi}
              disabled={pinging}
            >
              {pinging ? 'Verificando...' : 'Testar API agora'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => refreshQuota()}
              disabled={busy}
            >
              Ler Quota (Redis Cache)
            </button>
          </div>
        </section>

        <section className="card">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <h2 style={{ marginBottom: 0 }}>Quota Real (Postgres + Redis)</h2>
            {quota && (
              <span className={`pill ${quota.cache === 'HIT' ? 'done' : 'pending'}`}>
                Redis: {quota.cache}
              </span>
            )}
          </div>
          <p className="muted">
            Workspace: <strong>{WORKSPACE_ID}</strong> • Versão OCC: <strong>v{quota?.workspace.version ?? '-'}</strong>
          </p>
          <div style={{ margin: '0.85rem 0' }}>
            <div className="metric" data-testid="credits-value">
              {quota?.workspace.credits ?? '--'}{' '}
              <span className="muted" style={{ fontSize: '1rem' }}>créditos</span>
            </div>
          </div>
          <div className="row" style={{ marginBottom: '0.75rem' }}>
            <button
              type="button"
              className={`btn ${lockMode === 'pessimistic' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setLockMode('pessimistic')}
            >
              Pessimistic (FOR UPDATE)
            </button>
            <button
              type="button"
              className={`btn ${lockMode === 'optimistic' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setLockMode('optimistic')}
            >
              Optimistic (version)
            </button>
          </div>
          <div className="row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConsumeCredit}
              disabled={busy}
            >
              Consumir 10
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleBurstTest}
              disabled={busy}
            >
              Rajada 5x Simultânea
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetCredits}
              disabled={busy}
            >
              Recarregar 100
            </button>
          </div>
          <ul className="log-list" aria-label="Log de eventos">
            {logs.map((entry, idx) => (
              <li key={`${idx}-${entry}`}>{entry}</li>
            ))}
          </ul>
        </section>

        <section className="card card-full">
          <h2>Segurança RBAC / ABAC com CASL (Spec 03)</h2>
          <p className="muted" style={{ marginBottom: '0.9rem' }}>
            Simule o papel (RBAC), o plano e o dono do workspace (ABAC) para testar <code>200 OK</code> vs <code>403 Forbidden</code> ao vivo no NestJS.
          </p>

          <div className="row" style={{ marginBottom: '0.75rem' }}>
            <span className="muted">Papel (RBAC):</span>
            {(['STUDENT', 'TEACHER', 'ADMIN'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`btn ${role === r ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setRole(r)}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="row" style={{ marginBottom: '0.9rem' }}>
            <span className="muted">Atributos (ABAC):</span>
            {(['FREE', 'PRO'] as const).map((p) => (
              <button
                key={p}
                type="button"
                className={`btn ${plan === p ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPlan(p)}
              >
                Plano {p}
              </button>
            ))}
            {(['demo-owner', 'outro-aluno'] as const).map((u) => (
              <button
                key={u}
                type="button"
                className={`btn ${userId === u ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setUserId(u)}
              >
                User: {u}
              </button>
            ))}
          </div>

          <div className="row" style={{ marginBottom: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleInspectAbilities}
              disabled={busy}
            >
              Ver Permissões CASL
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleApproveContent}
              disabled={busy}
            >
              Testar Aprovar Conteúdo (TEACHER/ADMIN)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetCredits}
              disabled={busy}
            >
              Testar Recarregar Quota (só ADMIN)
            </button>
          </div>

          <pre className="code-box" data-testid="casl-result">
            {caslResult}
          </pre>
        </section>

        <section className="card card-full">
          <h2>Mensageria (Pub/Sub + DLQ), Idempotência, Circuit Breaker &amp; SAP (Spec 04)</h2>
          <p className="muted" style={{ marginBottom: '0.85rem' }}>
            Clique 2x em <strong>Sync SAP (Idempotente)</strong> para ver <code>replayed: true</code>; clique 3x em <strong>Simular Falha SAP</strong> para abrir o Circuit Breaker (<code>OPEN</code>); ou envie uma <strong>Poison Pill</strong> para a DLQ do Pub/Sub.
          </p>
          <div className="row" style={{ marginBottom: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleErpSync(false)}
              disabled={busy}
            >
              Sync SAP (Key: {idempKey})
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIdempKey(`sync-lumio-${Math.floor(Math.random() * 900 + 100)}`)}
            >
              Nova Idempotency-Key
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleErpSync(true)}
              disabled={busy}
            >
              Simular Falha SAP (Circuit Breaker)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetCircuit}
              disabled={busy}
            >
              Resetar Circuito
            </button>
          </div>
          <div className="row" style={{ marginBottom: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handlePublishPubSub(false)}
              disabled={busy}
            >
              Publicar Evento Pub/Sub (OK)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handlePublishPubSub(true)}
              disabled={busy}
            >
              Publicar Poison Pill → DLQ
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResilienceStatus}
              disabled={busy}
            >
              Ver Status Circuit + DLQ
            </button>
          </div>
          <pre className="code-box" data-testid="resilience-result">
            {resilienceOutput}
          </pre>
        </section>

        <section className="card card-full">
          <h2>IA, Governança (Genkit + Zod + Grounding + HITL) &amp; FinOps / BigQuery (Spec 05)</h2>
          <p className="muted" style={{ marginBottom: '0.85rem' }}>
            Gera um desafio via <strong>Genkit Flow</strong> validado por <strong>Zod</strong> com citações obrigatórias (<code>sourceIds</code>), pausa em <code>PENDING_APPROVAL</code> (<strong>HITL</strong>) para aprovação de <code>TEACHER</code>/<code>ADMIN</code> e exporta custo/tokens para o sink <strong>BigQuery</strong>.
          </p>
          <div className="row" style={{ marginBottom: '0.75rem' }}>
            {(['Present Perfect vs Past Simple', 'Uso da Crase', 'Resiliência em Sistemas Distribuídos'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`btn ${aiTopic === t ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setAiTopic(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="row" style={{ marginBottom: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGenerateGovernedAi}
              disabled={busy}
            >
              Gerar com Genkit (HITL)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleHitlDecision('APPROVED')}
              disabled={busy || !lastApprovalId}
            >
              Aprovar Rascunho (CASL)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleHitlDecision('REJECTED')}
              disabled={busy || !lastApprovalId}
            >
              Rejeitar Rascunho
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleFetchFinOps}
              disabled={busy}
            >
              Ver FinOps / BigQuery
            </button>
          </div>
          <pre className="code-box" data-testid="aigov-result">
            {aiGovOutput}
          </pre>
        </section>

        <section className="card card-full">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <h2 style={{ marginBottom: 0 }}>Tempo Real: SSE (Streaming) &amp; Socket.IO (Spec 06) + Swagger (Spec 07)</h2>
            <span className={`pill ${socketConnected ? 'done' : 'pending'}`}>
              Socket.IO: {socketConnected ? 'Conectado' : 'Desconectado'}
            </span>
          </div>
          <p className="muted" style={{ marginBottom: '0.85rem' }}>
            <strong>SSE</strong> faz streaming unidirecional token a token; <strong>Socket.IO</strong> entrega notificações push em tempo real (inclusive quando você aprova um rascunho HITL acima).
          </p>
          <div className="row" style={{ marginBottom: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStartSseStream}
              disabled={streaming}
            >
              {streaming ? 'Transmitindo SSE...' : 'Iniciar Streaming SSE'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleTriggerSocketNotification}
            >
              Enviar Notificação Socket.IO
            </button>
            <a
              href={`${apiUrl}/docs`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ textDecoration: 'none' }}
            >
              Abrir Swagger /docs ↗
            </a>
          </div>
          <pre className="code-box" data-testid="sse-output">
            {sseText || 'Clique em "Iniciar Streaming SSE" para ver os tokens chegando em tempo real...'}
          </pre>
          <ul className="log-list" aria-label="Notificações Socket.IO">
            {notifications.length > 0 ? (
              notifications.map((n, idx) => <li key={`${idx}-${n}`}>{n}</li>)
            ) : (
              <li>Aguardando eventos Socket.IO (clique em Enviar Notificação ou aprove um rascunho HITL)...</li>
            )}
          </ul>
        </section>

        <section className="card card-full">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div>
              <h2>Checklist das Specs</h2>
              <p className="muted">Progresso do roadmap ({completedCount}/{specs.length})</p>
            </div>
            <strong>{progressPct}%</strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="spec-list">
            {specs.map((spec) => (
              <button
                key={spec.id}
                type="button"
                className={`spec-item ${spec.done ? 'done' : ''}`}
                onClick={() => toggleSpec(spec.id)}
              >
                <div>
                  <strong>Spec {spec.id} — {spec.title}</strong>
                  <div className="muted">{spec.stack}</div>
                </div>
                <span className={`pill ${spec.done ? 'done' : 'pending'}`}>
                  {spec.done ? 'Concluída' : 'Pendente'}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
