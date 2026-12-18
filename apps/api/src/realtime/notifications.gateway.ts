import {
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

export interface RealtimeNotification {
  id: string;
  channel: string;
  title: string;
  detail: string;
  timestamp: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  },
})
export class NotificationsGateway {
  @WebSocketServer()
  server!: Server;

  broadcast(channel: string, title: string, detail: string): RealtimeNotification {
    const payload: RealtimeNotification = {
      id: `ntf-${Date.now().toString(36)}`,
      channel,
      title,
      detail,
      timestamp: new Date().toISOString(),
    };
    this.server?.emit('notification', payload);
    return payload;
  }

  @SubscribeMessage('ping_room')
  handlePing(@MessageBody() data: { message?: string }) {
    return {
      event: 'pong_room',
      data: {
        echo: data?.message ?? 'pong',
        timestamp: new Date().toISOString(),
      },
    };
  }
}
