import Link from 'next/link';
import '../globals.css';
import {
  InteractiveDashboard,
  type HealthData,
  type QuotaData,
} from '@/components/InteractiveDashboard';

async function getInitialData(): Promise<{
  health: HealthData | null;
  quota: QuotaData | null;
}> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
  try {
    const [healthRes, quotaRes] = await Promise.all([
      fetch(`${apiUrl}/health`, { cache: 'no-store' }),
      fetch(`${apiUrl}/quota/demo-workspace`, { cache: 'no-store' }),
    ]);

    const health = healthRes.ok ? ((await healthRes.json()) as HealthData) : null;
    const quota = quotaRes.ok ? ((await quotaRes.json()) as QuotaData) : null;
    return { health, quota };
  } catch {
    return { health: null, quota: null };
  }
}

export default async function LabPage() {
  const { health, quota } = await getInitialData();
  return (
    <div className="lab-shell">
      <div style={{ maxWidth: 1020, margin: '0 auto', padding: '1rem 1.5rem 0' }}>
        <Link
          href="/"
          style={{
            display: 'inline-block',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: '#818cf8',
            textDecoration: 'none',
          }}
        >
          ← Voltar para os quadros do Lumio
        </Link>
      </div>
      <InteractiveDashboard initialHealth={health} initialQuota={quota} />
    </div>
  );
}
