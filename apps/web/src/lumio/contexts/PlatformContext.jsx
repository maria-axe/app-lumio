import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { io } from 'socket.io-client';
import { setActiveAuthHeaders } from '../lib/api.js';
import { useProgress } from './ProgressContext.jsx';

const PlatformContext = createContext(null);

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const WORKSPACE_ID = 'demo-workspace';

export function PlatformProvider({ children }) {
  const progress = useProgress();

  const [role, setRole] = useState('ADMIN');
  const [plan, setPlan] = useState('PRO');
  const [userId] = useState('demo-owner');

  const [credits, setCredits] = useState(null);
  const [cacheStatus, setCacheStatus] = useState('MISS');
  const [finops, setFinops] = useState({ requests: 0, totalCostUsd: 0 });
  const [erpLastSync, setErpLastSync] = useState(null);
  const [approvals, setApprovals] = useState([]);

  const [socketConnected, setSocketConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  const toastTimerRef = useRef(null);
  const prevXpRef = useRef(progress.xp);

  const showToast = useCallback((title, detail, tone = 'info') => {
    setToast({ title, detail, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4200);
  }, []);

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      'x-user-role': role,
      'x-user-plan': plan,
      'x-user-id': userId,
    }),
    [role, plan, userId],
  );

  useEffect(() => {
    setActiveAuthHeaders({
      'x-user-role': role,
      'x-user-plan': plan,
      'x-user-id': userId,
    });
  }, [role, plan, userId]);

  const refreshAll = useCallback(async () => {
    try {
      const [qRes, fRes, aRes] = await Promise.all([
        fetch(`${API_URL}/quota/${WORKSPACE_ID}`, {
          cache: 'no-store',
          headers: authHeaders(),
        }),
        fetch(`${API_URL}/ai-gov/finops?workspaceId=${WORKSPACE_ID}`, {
          cache: 'no-store',
        }),
        fetch(`${API_URL}/ai-gov/approvals?workspaceId=${WORKSPACE_ID}`, {
          cache: 'no-store',
        }),
      ]);

      if (qRes.ok) {
        const q = await qRes.json();
        setCredits(q.workspace?.credits ?? null);
        setCacheStatus(q.cache ?? 'MISS');
      }
      if (fRes.ok) {
        const f = await fRes.json();
        setFinops({
          requests: f.totals?.requests ?? 0,
          totalCostUsd: f.totals?.totalCostUsd ?? 0,
        });
      }
      if (aRes.ok) {
        const a = await aRes.json();
        setApprovals(Array.isArray(a) ? a : []);
      }
    } catch {
      // ignore initial offline race
    }
  }, [authHeaders]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Socket.IO connection for real-time notifications inside Lumio
  useEffect(() => {
    const socket = io(API_URL, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('notification', (payload) => {
      setNotifications((prev) => [payload, ...prev].slice(0, 12));
      showToast(payload.title, payload.detail, 'info');
      refreshAll();
    });
    return () => {
      socket.disconnect();
    };
  }, [refreshAll, showToast]);

  // Automatic Idempotent SAP ERP + Pub/Sub + Circuit Breaker sync when XP increases!
  useEffect(() => {
    if (progress.xp > prevXpRef.current) {
      const gained = progress.xp - prevXpRef.current;
      prevXpRef.current = progress.xp;
      const idemKey = `lumio-xp-${progress.xp}`;

      fetch(`${API_URL}/resilience/erp/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idemKey,
        },
        body: JSON.stringify({
          studentId: userId,
          courseId: 'lumio-practice',
          xpEarned: progress.xp,
          simulateFailure: false,
        }),
      })
        .then((r) => r.json())
        .then((res) => {
          const protocol = res?.data?.circuit?.data?.protocol ?? 'SAP-OK';
          const circuitState = res?.data?.circuit?.state ?? 'CLOSED';
          setErpLastSync({
            xp: progress.xp,
            gained,
            protocol,
            circuitState,
            replayed: Boolean(res?.replayed),
          });
          showToast(
            `+${gained} XP sincronizado no SAP`,
            `Protocolo ${protocol} • Circuit ${circuitState} • Pub/Sub OK`,
            'success',
          );
        })
        .catch(() => {});
    } else {
      prevXpRef.current = progress.xp;
    }
  }, [progress.xp, userId, showToast]);

  const resetQuota = useCallback(async () => {
    setBusyAction(true);
    try {
      const res = await fetch(`${API_URL}/quota/${WORKSPACE_ID}/reset`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ credits: 100 }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('Bloqueado pelo CASL (403)', data.message ?? 'Apenas ADMIN recarrega créditos', 'error');
        return false;
      }
      showToast('Créditos recarregados!', 'Saldo restaurado para 100 no PostgreSQL', 'success');
      await refreshAll();
      return true;
    } finally {
      setBusyAction(false);
    }
  }, [authHeaders, refreshAll, showToast]);

  const generateHitlChallenge = useCallback(
    async (topic = 'Present Perfect vs Past Simple') => {
      setBusyAction(true);
      try {
        const res = await fetch(`${API_URL}/ai-gov/generate`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ topic, workspaceId: WORKSPACE_ID }),
        });
        const data = await res.json();
        if (res.ok) {
          showToast(
            'Desafio gerado via Genkit + Zod',
            `Aguardando aprovação humana (HITL) • Fontes: ${data.approval?.sourceIds?.join(', ')}`,
            'info',
          );
          await refreshAll();
        }
        return data;
      } finally {
        setBusyAction(false);
      }
    },
    [authHeaders, refreshAll, showToast],
  );

  const decideHitlChallenge = useCallback(
    async (id, decision) => {
      setBusyAction(true);
      try {
        const res = await fetch(`${API_URL}/ai-gov/approvals/${id}/decision`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ decision }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast('Negado pelo CASL (403)', data.message ?? 'Apenas TEACHER ou ADMIN aprovam', 'error');
          return false;
        }
        await refreshAll();
        return true;
      } finally {
        setBusyAction(false);
      }
    },
    [authHeaders, refreshAll, showToast],
  );

  const value = useMemo(
    () => ({
      role,
      setRole,
      plan,
      setPlan,
      credits,
      cacheStatus,
      finops,
      erpLastSync,
      approvals,
      socketConnected,
      notifications,
      toast,
      dismissToast: () => setToast(null),
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      busyAction,
      refreshAll,
      resetQuota,
      generateHitlChallenge,
      decideHitlChallenge,
      showToast,
    }),
    [
      role,
      plan,
      credits,
      cacheStatus,
      finops,
      erpLastSync,
      approvals,
      socketConnected,
      notifications,
      toast,
      drawerOpen,
      busyAction,
      refreshAll,
      resetQuota,
      generateHitlChallenge,
      decideHitlChallenge,
      showToast,
    ],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider');
  return ctx;
}
