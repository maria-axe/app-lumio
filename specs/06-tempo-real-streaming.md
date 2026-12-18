# Spec 06 — Tempo Real & Streaming (SSE + Socket.IO)

- **Status**: `done`
- **Objetivo**: Implementar comunicação em tempo real no NestJS e Next.js App Router aplicando cada protocolo no seu melhor caso de uso:
  1. **SSE (Server-Sent Events)**: `GET /realtime/stream?topic=...` — streaming unidirecional token a token de explicações pedagógicas da IA sobre HTTP padrão.
  2. **Socket.IO**: Gateway `@WebSocketGateway()` no NestJS emitindo notificações em tempo real (ex.: aprovação humana HITL concluída, evento de estudo ou alerta manual) para clientes conectados em `/lab`.

## Critérios de Aceite
1. `GET /realtime/stream` entrega chunks `text/event-stream` (`data: ...`) progressivamente até o evento final `done`.
2. `NotificationsGateway` (Socket.IO) aceita conexões CORS de `http://localhost:3000` e transmite notificações em tempo real (`notification` event) inclusive quando uma aprovação HITL é decidida na Spec 05.
3. No `/lab`, o usuário vê o texto sendo escrito token a token via `EventSource` (SSE) e recebe notificações instantâneas via `socket.io-client`.
