import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Observable, tap } from 'rxjs';

@Injectable()
export class StructuredLoggerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const http = context.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();

    const correlationId =
      (req.headers?.['x-correlation-id'] as string | undefined) ?? randomUUID();
    const startedAt = Date.now();

    if (typeof res.setHeader === 'function' && !res.headersSent) {
      res.setHeader('x-correlation-id', correlationId);
    }

    return next.handle().pipe(
      tap({
        next: () => {
          this.writeLog('info', req, res.statusCode, correlationId, Date.now() - startedAt);
        },
        error: (err: { status?: number; message?: string }) => {
          this.writeLog(
            'error',
            req,
            err?.status ?? 500,
            correlationId,
            Date.now() - startedAt,
            err?.message,
          );
        },
      }),
    );
  }

  private writeLog(
    level: 'info' | 'error',
    req: { method?: string; originalUrl?: string; url?: string },
    statusCode: number,
    correlationId: string,
    durationMs: number,
    errorMessage?: string,
  ) {
    // Formato JSON estruturado pronto para ingestão no Datadog (dd.service / dd.trace_id)
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      service: 'lumio-api',
      env: process.env.NODE_ENV ?? 'development',
      dd: {
        service: 'lumio-api',
        env: process.env.NODE_ENV ?? 'development',
        trace_id: correlationId.replace(/-/g, '').slice(0, 16),
      },
      correlationId,
      http: {
        method: req.method,
        path: req.originalUrl ?? req.url,
        status_code: statusCode,
      },
      durationMs,
      ...(errorMessage ? { error: errorMessage } : {}),
    };

    if (process.env.NODE_ENV !== 'test') {
      process.stdout.write(JSON.stringify(entry) + '\n');
    }
  }
}
