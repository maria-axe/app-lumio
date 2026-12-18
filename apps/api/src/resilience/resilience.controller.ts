import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { CircuitBreaker } from './circuit-breaker';
import {
  enrichStudyStage,
  ErpConnector,
  ErpSyncResponse,
  PipelineContext,
  runPipeline,
  sapFormatStage,
  SapMockAdapter,
  validateStudyStage,
} from './erp-pipeline';
import { IdempotencyService } from './idempotency.service';
import { PubSubDlqService } from './pubsub-dlq.service';

@Controller('resilience')
export class ResilienceController {
  private readonly sapBreaker = new CircuitBreaker({
    name: 'sap-erp-connector',
    failureThreshold: 3,
    resetTimeoutMs: 15000,
  });

  private readonly erpConnector: ErpConnector = new SapMockAdapter();

  constructor(
    private readonly idempotency: IdempotencyService,
    private readonly pubsubDlq: PubSubDlqService,
  ) {}

  @Get('status')
  getStatus() {
    return {
      circuitBreaker: this.sapBreaker.getStatus(),
      erpConnector: this.erpConnector.name,
      pubsub: this.pubsubDlq.getStatus(),
    };
  }

  @Post('circuit/reset')
  resetCircuit() {
    this.sapBreaker.reset();
    return { circuitBreaker: this.sapBreaker.getStatus() };
  }

  @Post('erp/sync')
  async syncToErp(
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Body()
    body: {
      studentId?: string;
      courseId?: string;
      xpEarned?: number;
      simulateFailure?: boolean;
    },
  ) {
    return this.idempotency.execute(idempotencyKey, async () => {
      // 1. Executa Pipeline plugável de transformação para formato SAP
      const ctx: PipelineContext = runPipeline<PipelineContext>(
        {
          studentId: body?.studentId ?? 'aluno-demo',
          courseId: body?.courseId ?? 'english-b1',
          xpEarned: body?.xpEarned ?? 120,
          simulateFailure: Boolean(body?.simulateFailure),
        },
        [validateStudyStage, enrichStudyStage, sapFormatStage],
      );

      // 2. Envia ao Strategy/Adapter SAP protegido por Circuit Breaker com Fallback
      const erpResult = await this.sapBreaker.execute<ErpSyncResponse>(
        () => this.erpConnector.send(ctx),
        (reason) => ({
          provider: this.erpConnector.name,
          accepted: false,
          protocol: 'FALLBACK-QUEUED',
          detail: `Fallback ativado (${reason}). Evento preservado no Pub/Sub para retry assíncrono.`,
        }),
      );

      // 3. Publica evento assíncrono no Pub/Sub Emulator
      const eventResult = await this.pubsubDlq.publishAndConsume({
        eventId: `erp-${idempotencyKey}`,
        type: 'ERP_STUDY_SYNC',
        payload: {
          sapPayload: ctx.sapPayload,
          usedFallback: erpResult.usedFallback,
        },
        poison: false,
      });

      return {
        pipeline: ctx.sapPayload,
        circuit: erpResult,
        pubsub: eventResult,
      };
    });
  }

  @Post('pubsub/publish')
  async publishEvent(
    @Body()
    body: {
      eventId?: string;
      type?: string;
      payload?: Record<string, unknown>;
      poison?: boolean;
    },
  ) {
    return this.pubsubDlq.publishAndConsume({
      eventId: body?.eventId,
      type: body?.type ?? 'STUDY_COMPLETED',
      payload: body?.payload ?? { board: 'quiz', xp: 20 },
      poison: Boolean(body?.poison),
    });
  }
}
