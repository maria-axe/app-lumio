import { Body, Controller, MessageEvent, Post, Query, Sse } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { concat, interval, map, Observable, of, take } from 'rxjs';
import { retrieveGroundedDocs } from '../ai/grounding-corpus';
import { NotificationsGateway } from './notifications.gateway';

@ApiTags('Realtime (SSE & Socket.IO)')
@Controller('realtime')
export class RealtimeController {
  constructor(private readonly notifications: NotificationsGateway) {}

  @Sse('stream')
  @ApiOperation({ summary: 'Streaming token-a-token via Server-Sent Events (SSE)' })
  streamExplanation(@Query('topic') topic = 'Present Perfect vs Past Simple'): Observable<MessageEvent> {
    const [doc] = retrieveGroundedDocs(topic, 1);
    const fullText = `[${doc.id}] ${doc.title}: ${doc.content}`;
    const tokens = fullText.split(' ');

    const tokenStream$ = interval(45).pipe(
      take(tokens.length),
      map((idx): MessageEvent => ({
        type: 'token',
        data: {
          index: idx,
          token: tokens[idx] + (idx < tokens.length - 1 ? ' ' : ''),
          done: false,
        },
      })),
    );

    const doneEvent$ = of<MessageEvent>({
      type: 'done',
      data: { done: true, sourceId: doc.id, totalTokens: tokens.length },
    });

    return concat(tokenStream$, doneEvent$);
  }

  @Post('notify')
  @ApiOperation({ summary: 'Dispara notificação em tempo real via Socket.IO' })
  sendNotification(@Body() body?: { channel?: string; title?: string; detail?: string }) {
    return this.notifications.broadcast(
      body?.channel ?? 'lumio-jobs',
      body?.title ?? 'Job concluído com sucesso',
      body?.detail ?? 'Notificação entregue em tempo real via Socket.IO Gateway',
    );
  }
}
