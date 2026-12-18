import { HttpException, HttpStatus, Injectable, Optional } from '@nestjs/common';
import { existsSync } from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import { FinOpsBigQueryService } from '../ai/finops-bigquery.service';
import { QuotaService } from '../quota/quota.service';
import { NotificationsGateway } from '../realtime/notifications.gateway';

interface LumioHandlers {
  handleChat: (body: unknown, opts?: { env?: NodeJS.ProcessEnv }) => Promise<{ reply: string }>;
  handleQuiz: (body: unknown, opts?: { env?: NodeJS.ProcessEnv }) => Promise<unknown>;
  handleMaterias: (body: unknown, opts?: { env?: NodeJS.ProcessEnv }) => Promise<unknown>;
  handleCuriosidades: (body: unknown, opts?: { env?: NodeJS.ProcessEnv }) => Promise<unknown>;
  handleDialogos: (body: unknown, opts?: { env?: NodeJS.ProcessEnv }) => Promise<unknown>;
  handlePlacementStart: (body: unknown, opts?: { env?: NodeJS.ProcessEnv }) => Promise<unknown>;
  handlePlacementFinish: (body: unknown, opts?: { env?: NodeJS.ProcessEnv }) => Promise<unknown>;
}

const dynamicImport = new Function('specifier', 'return import(specifier)') as (
  specifier: string,
) => Promise<LumioHandlers>;

@Injectable()
export class LumioService {
  private handlersPromise: Promise<LumioHandlers> | null = null;

  constructor(
    private readonly quotaService: QuotaService,
    @Optional() private readonly finops?: FinOpsBigQueryService,
    @Optional() private readonly notifications?: NotificationsGateway,
  ) {}

  private loadHandlers(): Promise<LumioHandlers> {
    if (!this.handlersPromise) {
      const fromApiDir = path.resolve(process.cwd(), '../../server/api-handlers.js');
      const fromRootDir = path.resolve(process.cwd(), 'server/api-handlers.js');
      const resolved = existsSync(fromApiDir) ? fromApiDir : fromRootDir;
      this.handlersPromise = dynamicImport(pathToFileURL(resolved).href);
    }
    return this.handlersPromise;
  }

  private async runWithErrorMapping<T>(
    board: string,
    body: unknown,
    action: (handlers: LumioHandlers) => Promise<T>,
    consumeQuota = true,
  ): Promise<T> {
    const startedAt = Date.now();

    if (consumeQuota) {
      await this.quotaService.consumeCredits('demo-workspace', 1, 'pessimistic');
    }

    try {
      const handlers = await this.loadHandlers();
      const result = await action(handlers);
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
    return this.runWithErrorMapping('chat', body, (h) => h.handleChat(body, { env: process.env }));
  }

  quiz(body: unknown) {
    return this.runWithErrorMapping('quiz', body, (h) => h.handleQuiz(body, { env: process.env }));
  }

  materias(body: unknown) {
    return this.runWithErrorMapping('materias', body, (h) =>
      h.handleMaterias(body, { env: process.env }),
    );
  }

  curiosidades(body: unknown) {
    return this.runWithErrorMapping('curiosidades', body, (h) =>
      h.handleCuriosidades(body, { env: process.env }),
    );
  }

  dialogos(body: unknown) {
    return this.runWithErrorMapping('dialogos', body, (h) =>
      h.handleDialogos(body, { env: process.env }),
    );
  }

  placementStart(body: unknown) {
    return this.runWithErrorMapping('placement', body, (h) =>
      h.handlePlacementStart(body, { env: process.env }),
    );
  }

  placementFinish(body: unknown) {
    return this.runWithErrorMapping(
      'placement-finish',
      body,
      (h) => h.handlePlacementFinish(body, { env: process.env }),
      false,
    );
  }
}
