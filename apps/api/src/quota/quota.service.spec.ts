import { BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { QuotaService } from './quota.service';

describe('QuotaService — Concorrência, Locks e Redis Cache (Spec 02)', () => {
  let prisma: PrismaService;
  let redis: RedisService;
  let service: QuotaService;

  const workspaceId = `test-ws-${Date.now()}`;

  beforeAll(async () => {
    prisma = new PrismaService();
    redis = new RedisService();
    await prisma.onModuleInit();
    service = new QuotaService(prisma, redis);
  });

  afterAll(async () => {
    await prisma.workspace.deleteMany({ where: { id: workspaceId } });
    await redis.del(`quota:${workspaceId}`);
    await prisma.onModuleDestroy();
    await redis.onModuleDestroy();
  });

  beforeEach(async () => {
    await prisma.quotaLedger.deleteMany({ where: { workspaceId } });
    await prisma.workspace.deleteMany({ where: { id: workspaceId } });
    await redis.del(`quota:${workspaceId}`);
    await service.ensureWorkspace(workspaceId);
  });

  it('deve usar Redis Cache-Aside (MISS na 1ª leitura e HIT na 2ª, invalidando após mutação)', async () => {
    const first = await service.getQuota(workspaceId);
    expect(first.cache).toBe('MISS');
    expect(first.workspace.credits).toBe(100);

    const second = await service.getQuota(workspaceId);
    expect(second.cache).toBe('HIT');
    expect(second.workspace.credits).toBe(100);

    await service.consumeCredits(workspaceId, 10, 'pessimistic');

    const afterMutation = await service.getQuota(workspaceId);
    expect(afterMutation.cache).toBe('MISS');
    expect(afterMutation.workspace.credits).toBe(90);
  });

  it('deve impedir saldo negativo com 15 consumos simultâneos usando Pessimistic Lock (FOR UPDATE)', async () => {
    const attempts = Array.from({ length: 15 }, () =>
      service.consumeCredits(workspaceId, 10, 'pessimistic'),
    );

    const results = await Promise.allSettled(attempts);
    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    expect(fulfilled).toHaveLength(10);
    expect(rejected).toHaveLength(5);

    for (const r of rejected) {
      if (r.status === 'rejected') {
        expect(r.reason).toBeInstanceOf(BadRequestException);
      }
    }

    const finalState = await service.getQuota(workspaceId);
    expect(finalState.workspace.credits).toBe(0);

    const ledgerCount = await prisma.quotaLedger.count({ where: { workspaceId } });
    expect(ledgerCount).toBe(10);
  });

  it('deve detectar conflito concorrente usando Optimistic Lock (version)', async () => {
    const attempts = Array.from({ length: 5 }, () =>
      service.consumeCredits(workspaceId, 10, 'optimistic'),
    );

    const results = await Promise.allSettled(attempts);
    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const conflicts = results.filter(
      (r) => r.status === 'rejected' && r.reason instanceof ConflictException,
    );

    expect(fulfilled.length).toBeGreaterThanOrEqual(1);
    expect(conflicts.length).toBeGreaterThanOrEqual(1);

    const finalState = await service.getQuota(workspaceId);
    expect(finalState.workspace.credits).toBe(100 - fulfilled.length * 10);
  });
});
