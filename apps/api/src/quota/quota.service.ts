import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

export type LockMode = 'pessimistic' | 'optimistic';

export interface QuotaSnapshot {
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

const CACHE_TTL_SECONDS = 30;

@Injectable()
export class QuotaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private cacheKey(workspaceId: string) {
    return `quota:${workspaceId}`;
  }

  async ensureWorkspace(workspaceId: string) {
    return this.prisma.workspace.upsert({
      where: { id: workspaceId },
      update: {},
      create: {
        id: workspaceId,
        name: workspaceId === 'demo-workspace' ? 'Lumio Demo Workspace' : workspaceId,
        credits: 100,
        version: 1,
      },
    });
  }

  async getQuota(workspaceId: string): Promise<QuotaSnapshot> {
    const key = this.cacheKey(workspaceId);
    const cached = await this.redis.getJson<Omit<QuotaSnapshot, 'cache'>>(key);
    if (cached) {
      return { ...cached, cache: 'HIT' };
    }

    await this.ensureWorkspace(workspaceId);

    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
    });
    if (!workspace) {
      throw new NotFoundException(`Workspace '${workspaceId}' não encontrado`);
    }

    const ledgerRows = await this.prisma.quotaLedger.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const payload: Omit<QuotaSnapshot, 'cache'> = {
      workspace: {
        id: workspace.id,
        name: workspace.name,
        credits: workspace.credits,
        version: workspace.version,
        updatedAt: workspace.updatedAt.toISOString(),
      },
      ledger: ledgerRows.map((row) => ({
        id: row.id,
        delta: row.delta,
        balanceAfter: row.balanceAfter,
        strategy: row.strategy,
        createdAt: row.createdAt.toISOString(),
      })),
    };

    await this.redis.setJson(key, payload, CACHE_TTL_SECONDS);
    return { ...payload, cache: 'MISS' };
  }

  async consumeCredits(workspaceId: string, amount: number, mode: LockMode = 'pessimistic') {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new BadRequestException('amount deve ser um inteiro positivo');
    }

    await this.ensureWorkspace(workspaceId);

    const result =
      mode === 'optimistic'
        ? await this.consumeOptimistic(workspaceId, amount)
        : await this.consumePessimistic(workspaceId, amount);

    await this.redis.del(this.cacheKey(workspaceId));
    return result;
  }

  private async consumePessimistic(workspaceId: string, amount: number) {
    return this.prisma.$transaction(
      async (tx) => {
        // Pessimistic row-level lock: serializes concurrent writers on this workspace row
        const rows = await tx.$queryRaw<Array<{ id: string; credits: number; version: number }>>`
          SELECT id, credits, version
          FROM "Workspace"
          WHERE id = ${workspaceId}
          FOR UPDATE
        `;

        const current = rows[0];
        if (!current) {
          throw new NotFoundException(`Workspace '${workspaceId}' não encontrado`);
        }

        if (current.credits < amount) {
          throw new BadRequestException(
            `Saldo insuficiente: disponível=${current.credits}, solicitado=${amount}`,
          );
        }

        const updated = await tx.workspace.update({
          where: { id: workspaceId },
          data: {
            credits: { decrement: amount },
            version: { increment: 1 },
          },
        });

        const entry = await tx.quotaLedger.create({
          data: {
            workspaceId,
            delta: -amount,
            balanceAfter: updated.credits,
            strategy: 'PESSIMISTIC_LOCK',
          },
        });

        return {
          mode: 'pessimistic' as const,
          workspace: updated,
          ledgerEntry: entry,
        };
      },
      { maxWait: 5000, timeout: 10000 },
    );
  }

  private async consumeOptimistic(workspaceId: string, amount: number) {
    // Optimistic Concurrency Control (OCC) via version column
    const current = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
    });

    if (!current) {
      throw new NotFoundException(`Workspace '${workspaceId}' não encontrado`);
    }

    if (current.credits < amount) {
      throw new BadRequestException(
        `Saldo insuficiente: disponível=${current.credits}, solicitado=${amount}`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedCount = await tx.workspace.updateMany({
        where: {
          id: workspaceId,
          version: current.version,
          credits: { gte: amount },
        },
        data: {
          credits: { decrement: amount },
          version: { increment: 1 },
        },
      });

      if (updatedCount.count === 0) {
        throw new ConflictException(
          'Conflito de concorrência (Optimistic Lock): o saldo foi alterado por outra requisição. Tente novamente.',
        );
      }

      const updated = await tx.workspace.findUniqueOrThrow({
        where: { id: workspaceId },
      });

      const entry = await tx.quotaLedger.create({
        data: {
          workspaceId,
          delta: -amount,
          balanceAfter: updated.credits,
          strategy: 'OPTIMISTIC_LOCK',
        },
      });

      return {
        mode: 'optimistic' as const,
        workspace: updated,
        ledgerEntry: entry,
      };
    });
  }

  async resetCredits(workspaceId: string, credits = 100) {
    await this.ensureWorkspace(workspaceId);

    const result = await this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<Array<{ id: string; credits: number }>>`
        SELECT id, credits
        FROM "Workspace"
        WHERE id = ${workspaceId}
        FOR UPDATE
      `;

      const prevCredits = rows[0]?.credits ?? 0;
      const updated = await tx.workspace.update({
        where: { id: workspaceId },
        data: {
          credits,
          version: { increment: 1 },
        },
      });

      const entry = await tx.quotaLedger.create({
        data: {
          workspaceId,
          delta: credits - prevCredits,
          balanceAfter: updated.credits,
          strategy: 'RESET',
        },
      });

      return { workspace: updated, ledgerEntry: entry };
    });

    await this.redis.del(this.cacheKey(workspaceId));
    return result;
  }
}
