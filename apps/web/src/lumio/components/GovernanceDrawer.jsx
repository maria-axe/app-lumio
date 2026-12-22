import { usePlatform } from '../contexts/PlatformContext.jsx';
import { useFocusTrap } from '../lib/useFocusTrap.js';

export default function GovernanceDrawer() {
  const platform = usePlatform();
  const drawerRef = useFocusTrap(platform.drawerOpen, platform.closeDrawer);

  if (!platform.drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={platform.closeDrawer}
        aria-hidden="true"
      />
      <aside
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Central de Governança e Arquitetura"
        className="relative z-10 w-full max-w-md h-full overflow-y-auto bg-white dark:bg-duo-surface-dark border-l border-duo-border dark:border-duo-border-dark shadow-2xl p-5 flex flex-col gap-5 outline-none"
      >
        <div className="flex items-center justify-between border-b border-duo-border dark:border-duo-border-dark pb-3.5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-duo-blue dark:text-duo-blue-dark">
              Arquitetura Full Stack
            </p>
            <h2 className="text-lg font-extrabold text-duo-text dark:text-duo-text-dark">
              Central Lumio Enterprise
            </h2>
          </div>
          <button
            type="button"
            onClick={platform.closeDrawer}
            className="w-11 h-11 md:w-9 md:h-9 rounded-lg border border-duo-border dark:border-duo-border-dark flex items-center justify-center text-sm font-bold hover:border-duo-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
            aria-label="Fechar painel"
          >
            ✕
          </button>
        </div>

        {/* 1. CASL RBAC + ABAC */}
        <section className="rounded-xl border border-duo-border dark:border-duo-border-dark bg-duo-bg/60 dark:bg-duo-bg-dark/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Perfil Ativo (CASL RBAC / ABAC)</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-duo-blue/15 text-duo-blue dark:text-duo-blue-dark">
              {platform.role} · {platform.plan}
            </span>
          </div>
          <p className="text-xs text-duo-text/75 dark:text-duo-text-dark/65">
            Mude para <strong>STUDENT + FREE</strong> e tente abrir o quadro <strong>Diálogos</strong> ou recarregar créditos para ver o bloqueio <code>403</code> do CASL no próprio Lumio!
          </p>
          <div className="flex flex-wrap gap-1.5">
            {['STUDENT', 'TEACHER', 'ADMIN'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => platform.setRole(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  platform.role === r
                    ? 'bg-duo-blue text-white border-duo-blue'
                    : 'bg-white dark:bg-duo-surface-dark border-duo-border dark:border-duo-border-dark'
                }`}
              >
                {r}
              </button>
            ))}
            {['FREE', 'PRO'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => platform.setPlan(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  platform.plan === p
                    ? 'bg-duo-green dark:bg-duo-green-dark text-white dark:text-slate-950 border-transparent'
                    : 'bg-white dark:bg-duo-surface-dark border-duo-border dark:border-duo-border-dark'
                }`}
              >
                Plano {p}
              </button>
            ))}
          </div>
        </section>

        {/* 2. Postgres Quota + Redis + FinOps BigQuery */}
        <section className="rounded-xl border border-duo-border dark:border-duo-border-dark bg-duo-bg/60 dark:bg-duo-bg-dark/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Quota (Postgres Lock) &amp; FinOps</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              Redis: {platform.cacheStatus}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg bg-white dark:bg-duo-surface-dark p-3 border border-duo-border/70 dark:border-duo-border-dark">
              <span className="block text-xs font-bold uppercase text-duo-text/70 dark:text-duo-text-dark/70">
                Créditos IA
              </span>
              <strong className="text-xl font-black">{platform.credits ?? '--'}</strong>
            </div>
            <div className="rounded-lg bg-white dark:bg-duo-surface-dark p-3 border border-duo-border/70 dark:border-duo-border-dark">
              <span className="block text-xs font-bold uppercase text-duo-text/70 dark:text-duo-text-dark/70">
                FinOps (BigQuery)
              </span>
              <strong className="text-sm font-black block mt-1">
                ${platform.finops.totalCostUsd.toFixed(6)}
              </strong>
              <span className="text-xs opacity-80">{platform.finops.requests} chamadas</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={platform.busyAction}
              onClick={platform.resetQuota}
              className="flex-1 py-2 px-3 rounded-lg bg-duo-blue text-white text-xs font-bold hover:opacity-90 disabled:opacity-50"
            >
              Recarregar 100 (ADMIN)
            </button>
            <button
              type="button"
              disabled={platform.busyAction}
              onClick={platform.refreshAll}
              className="py-2 px-3 rounded-lg border border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark text-xs font-bold"
            >
              Atualizar
            </button>
          </div>
        </section>

        {/* 3. ERP SAP + Pub/Sub Sync */}
        <section className="rounded-xl border border-duo-border dark:border-duo-border-dark bg-duo-bg/60 dark:bg-duo-bg-dark/60 p-4 space-y-2">
          <h3 className="text-sm font-extrabold">Integração SAP ERP + Pub/Sub</h3>
          <p className="text-xs text-duo-text/75 dark:text-duo-text-dark/65">
            Toda vez que você ganha XP em qualquer quadro do Lumio, o sistema sincroniza de forma <strong>idempotente</strong> com o adapter SAP protegido por <strong>Circuit Breaker</strong> e publica no <strong>Pub/Sub</strong>.
          </p>
          {platform.erpLastSync ? (
            <div className="rounded-lg bg-white dark:bg-duo-surface-dark p-2.5 text-xs font-mono border border-duo-border/70 dark:border-duo-border-dark">
              Protocolo: <strong>{platform.erpLastSync.protocol}</strong> • Circuit:{' '}
              <strong>{platform.erpLastSync.circuitState}</strong> • XP: {platform.erpLastSync.xp}
            </div>
          ) : (
            <p className="text-xs italic opacity-70">Ganhe XP em um quadro ou desafio para disparar o sync automático.</p>
          )}
        </section>

        {/* 4. Feed Socket.IO em Tempo Real */}
        <section className="rounded-xl border border-duo-border dark:border-duo-border-dark bg-duo-bg/60 dark:bg-duo-bg-dark/60 p-4 space-y-2 flex-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Eventos Socket.IO ao Vivo</h3>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                platform.socketConnected
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
              }`}
            >
              {platform.socketConnected ? 'Online' : 'Conectando...'}
            </span>
          </div>
          {platform.notifications.length === 0 ? (
            <p className="text-xs opacity-70">Nenhum evento recebido ainda nesta sessão.</p>
          ) : (
            <ul className="space-y-1.5 max-h-48 overflow-y-auto">
              {platform.notifications.map((n) => (
                <li
                  key={n.id}
                  className="rounded-lg bg-white dark:bg-duo-surface-dark p-2.5 text-xs border border-duo-border/60 dark:border-duo-border-dark"
                >
                  <strong className="block">{n.title}</strong>
                  <span className="opacity-75">{n.detail}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex gap-2 pt-1">
          <a
            href="/lab"
            className="flex-1 text-center py-2 px-3 rounded-lg border border-duo-blue/40 bg-duo-blue/10 text-duo-blue dark:text-duo-blue-dark text-xs font-bold hover:bg-duo-blue/20"
          >
            Raio-X Completo (/lab)
          </a>
          <a
            href={`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}/docs`}
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center py-2 px-3 rounded-lg border border-duo-border dark:border-duo-border-dark text-xs font-bold hover:border-duo-blue"
          >
            Swagger API ↗
          </a>
        </div>
      </aside>
    </div>
  );
}
