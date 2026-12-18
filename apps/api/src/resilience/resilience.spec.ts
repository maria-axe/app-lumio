import { ConflictException } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
import { CircuitBreaker } from './circuit-breaker';
import {
  enrichStudyStage,
  PipelineContext,
  runPipeline,
  sapFormatStage,
  SapMockAdapter,
  validateStudyStage,
} from './erp-pipeline';
import { IdempotencyService } from './idempotency.service';
import { PubSubDlqService } from './pubsub-dlq.service';

describe('Spec 04 — Idempotência, Circuit Breaker, Strategy/Pipeline (SAP) e Pub/Sub + DLQ', () => {
  let redis: RedisService;
  let idempotency: IdempotencyService;
  let pubsub: PubSubDlqService;

  beforeAll(() => {
    redis = new RedisService();
    idempotency = new IdempotencyService(redis);
    pubsub = new PubSubDlqService(redis);
  });

  afterAll(async () => {
    await redis.onModuleDestroy();
  });

  it('IdempotencyService deve executar apenas 1x e fazer replay na 2ª chamada com mesma chave', async () => {
    const key = `idem-test-${Date.now()}`;
    let executions = 0;

    const first = await idempotency.execute(key, async () => {
      executions += 1;
      return { protocol: 'SAP-001' };
    });

    const second = await idempotency.execute(key, async () => {
      executions += 1;
      return { protocol: 'SAP-002' };
    });

    expect(executions).toBe(1);
    expect(first.replayed).toBe(false);
    expect(second.replayed).toBe(true);
    expect(second.data.protocol).toBe('SAP-001');

    await redis.del(`idemp:${key}`);
  });

  it('IdempotencyService deve retornar 409 Conflict para requisição concorrente em andamento', async () => {
    const key = `idem-concurrent-${Date.now()}`;

    const slowCall = idempotency.execute(key, async () => {
      await new Promise((r) => setTimeout(r, 80));
      return { ok: true };
    });

    // Pequeno atraso para garantir que a 1ª já adquiriu o lock NX no Redis
    await new Promise((r) => setTimeout(r, 15));

    await expect(
      idempotency.execute(key, async () => ({ ok: true })),
    ).rejects.toBeInstanceOf(ConflictException);

    const res = await slowCall;
    expect(res.replayed).toBe(false);

    await redis.del(`idemp:${key}`);
  });

  it('CircuitBreaker deve transitar CLOSED -> OPEN -> HALF_OPEN -> CLOSED', async () => {
    const breaker = new CircuitBreaker({
      name: 'test-sap',
      failureThreshold: 3,
      resetTimeoutMs: 60,
    });

    const fail = async () => {
      throw new Error('SAP down');
    };

    for (let i = 0; i < 3; i += 1) {
      const r = await breaker.execute(fail, (reason) => ({ fallback: reason }));
      expect(r.usedFallback).toBe(true);
    }

    expect(breaker.getStatus().state).toBe('OPEN');

    // Enquanto OPEN, nem chama a action (fail-fast)
    let calledWhileOpen = false;
    const fastFail = await breaker.execute(
      async () => {
        calledWhileOpen = true;
        return { ok: true };
      },
      (reason) => ({ ok: false, reason }),
    );
    expect(calledWhileOpen).toBe(false);
    expect(fastFail.state).toBe('OPEN');

    // Aguarda resetTimeoutMs -> HALF_OPEN -> sucesso fecha circuito
    await new Promise((r) => setTimeout(r, 75));
    expect(breaker.getStatus().state).toBe('HALF_OPEN');

    const recovered = await breaker.execute(
      async () => ({ ok: true }),
      () => ({ ok: false }),
    );
    expect(recovered.usedFallback).toBe(false);
    expect(recovered.state).toBe('CLOSED');
  });

  it('Strategy/Pipeline + SapMockAdapter deve transformar payload e sincronizar', async () => {
    const ctx = runPipeline<PipelineContext>(
      { studentId: 'maria', courseId: 'english', xpEarned: 150 },
      [validateStudyStage, enrichStudyStage, sapFormatStage],
    );

    expect(ctx.sapPayload?.BUKRS).toBe('BR01');
    expect(ctx.sapPayload?.KUNNR).toBe('MARIA');
    expect(ctx.sapPayload?.MATNR).toBe('COURSE_ENGLISH');

    const adapter = new SapMockAdapter();
    const res = await adapter.send(ctx);
    expect(res.accepted).toBe(true);
    expect(res.provider).toBe('SAP_ERP_MOCK');
  });

  it('PubSubDlqService deve deduplicar evento repetido e rotear poison pill para DLQ', async () => {
    const validId = `evt-ok-${Date.now()}`;
    const first = await pubsub.publishAndConsume({
      eventId: validId,
      type: 'QUIZ_COMPLETED',
      payload: { xp: 20 },
    });
    expect(first.status).toBe('PROCESSED');

    const duplicate = await pubsub.publishAndConsume({
      eventId: validId,
      type: 'QUIZ_COMPLETED',
      payload: { xp: 20 },
    });
    expect(duplicate.status).toBe('DUPLICATE_SKIPPED');

    const poisonId = `evt-poison-${Date.now()}`;
    const dlq = await pubsub.publishAndConsume(
      {
        eventId: poisonId,
        type: 'INVALID_EVENT',
        payload: {},
        poison: true,
      },
      3,
    );
    expect(dlq.status).toBe('ROUTED_TO_DLQ');
    expect(dlq.attempts).toBe(3);

    await redis.del(`pubsub:dedup:${validId}`);
    await redis.del(`pubsub:dedup:${poisonId}`);
  });
});
