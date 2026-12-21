import { HttpException, HttpStatus, Injectable, Optional } from '@nestjs/common';
import { FinOpsBigQueryService } from '../ai/finops-bigquery.service';
import { QuotaService } from '../quota/quota.service';
import { NotificationsGateway } from '../realtime/notifications.gateway';
import {
  ChatInput,
  runNativeChat,
  runNativeCuriosidades,
  runNativeDialogos,
  runNativeMaterias,
  runNativePlacementFinish,
  runNativePlacementStart,
  runNativeQuiz,
} from './lumio-ai.client';

@Injectable()
export class LumioService {
  constructor(
    private readonly quotaService: QuotaService,
    @Optional() private readonly finops?: FinOpsBigQueryService,
    @Optional() private readonly notifications?: NotificationsGateway,
  ) {}

  private async runWithErrorMapping<T>(
    board: string,
    body: unknown,
    action: () => Promise<T>,
    consumeQuota = true,
  ): Promise<T> {
    const startedAt = Date.now();

    if (consumeQuota) {
      await this.quotaService.consumeCredits('demo-workspace', 1, 'pessimistic');
    }

    try {
      const result = await action();
      const latencyMs = Math.max(1, Date.now() - startedAt);

      if (consumeQuota && this.finops) {
        const inputChars = JSON.stringify(body ?? {}).length;
        const outputChars = JSON.stringify(result ?? {}).length;
        await this.finops.recordAndExport({
          workspaceId: 'demo-workspace',
          board,
          model: process.env.GEMINI_API_KEY ? 'gemini-2.0-flash' : 'groq-fallback',
          inputTokens: Math.max(10, Math.ceil(inputChars / 4)),
          outputTokens: Math.max(10, Math.ceil(outputChars / 4)),
          latencyMs,
        });
      }

      if (consumeQuota) {
        this.notifications?.broadcast(
          'lumio-ai',
          `Quadro ${board.toUpperCase()} processado`,
          `-1 crédito (Postgres FOR UPDATE) • ${latencyMs}ms • FinOps registrado`,
        );
      }

      return result;
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      const err = error as { status?: number; message?: string };
      const status =
        typeof err?.status === 'number' ? err.status : HttpStatus.INTERNAL_SERVER_ERROR;
      throw new HttpException(
        { error: err?.message ?? 'Erro interno na API Lumio' },
        status,
      );
    }
  }

  chat(body: unknown) {
    return this.runWithErrorMapping('chat', body, async () => {
      const { reply } = await runNativeChat((body ?? {}) as ChatInput);
      return { reply };
    });
  }

  quiz(body: unknown) {
    return this.runWithErrorMapping('quiz', body, () =>
      runNativeQuiz((body ?? {}) as { level?: string; subject?: string; asked?: string[] }),
    );
  }

  materias(body: unknown) {
    return this.runWithErrorMapping('materias', body, () =>
      runNativeMaterias((body ?? {}) as { subject?: string; asked?: string[] }),
    );
  }

  curiosidades(body: unknown) {
    return this.runWithErrorMapping('curiosidades', body, () =>
      runNativeCuriosidades((body ?? {}) as { asked?: string[] }),
    );
  }

  dialogos(body: unknown) {
    return this.runWithErrorMapping('dialogos', body, () =>
      runNativeDialogos((body ?? {}) as { subject?: string; level?: string; used?: string[] }),
    );
  }

  placementStart(body: unknown) {
    return this.runWithErrorMapping('placement', body, async () =>
      runNativePlacementStart((body ?? {}) as { subject?: string }),
    );
  }

  placementFinish(body: unknown) {
    return this.runWithErrorMapping(
      'placement-finish',
      body,
      async () => runNativePlacementFinish((body ?? {}) as { token?: string; answers?: number[] }),
      false,
    );
  }
}
