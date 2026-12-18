import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

export interface PubSubEvent {
  eventId: string;
  type: string;
  payload: Record<string, unknown>;
  poison?: boolean;
  publishedAt: string;
}

export interface DlqEntry {
  event: PubSubEvent;
  attempts: number;
  lastError: string;
  routedToDlqAt: string;
}

const PUBSUB_HOST = process.env.PUBSUB_EMULATOR_HOST ?? 'http://localhost:8085';
const PROJECT_ID = 'lumio-local';
const MAIN_TOPIC = 'lumio-events';
const DLQ_TOPIC = 'lumio-events-dlq';

@Injectable()
export class PubSubDlqService {
  private readonly processedLog: Array<{ eventId: string; type: string; processedAt: string }> = [];
  private readonly dlqEntries: DlqEntry[] = [];
  private topicsReady = false;

  constructor(private readonly redis: RedisService) {}

  private async ensureTopics(): Promise<boolean> {
    if (this.topicsReady) return true;
    try {
      await Promise.all([
        fetch(`${PUBSUB_HOST}/v1/projects/${PROJECT_ID}/topics/${MAIN_TOPIC}`, {
          method: 'PUT',
        }),
        fetch(`${PUBSUB_HOST}/v1/projects/${PROJECT_ID}/topics/${DLQ_TOPIC}`, {
          method: 'PUT',
        }),
      ]);
      this.topicsReady = true;
      return true;
    } catch {
      return false;
    }
  }

  private async publishToTopic(topic: string, event: PubSubEvent): Promise<string | null> {
    const ready = await this.ensureTopics();
    if (!ready) return null;
    try {
      const dataBase64 = Buffer.from(JSON.stringify(event), 'utf8').toString('base64');
      const res = await fetch(
        `${PUBSUB_HOST}/v1/projects/${PROJECT_ID}/topics/${topic}:publish`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [
              {
                data: dataBase64,
                attributes: { eventId: event.eventId, type: event.type },
              },
            ],
          }),
        },
      );
      if (!res.ok) return null;
      const body = (await res.json()) as { messageIds?: string[] };
      return body.messageIds?.[0] ?? null;
    } catch {
      return null;
    }
  }

  async publishAndConsume(
    input: { eventId?: string; type: string; payload: Record<string, unknown>; poison?: boolean },
    maxRetries = 3,
  ) {
    const event: PubSubEvent = {
      eventId: input.eventId ?? `evt-${Date.now().toString(36)}`,
      type: input.type,
      payload: input.payload,
      poison: Boolean(input.poison),
      publishedAt: new Date().toISOString(),
    };

    const pubsubMessageId = await this.publishToTopic(MAIN_TOPIC, event);

    // Deduplicação idempotente no consumidor (at-least-once delivery protection)
    const dedupKey = `pubsub:dedup:${event.eventId}`;
    const isNew = await this.redis.setNxPx(dedupKey, '1', 5 * 60 * 1000);
    if (!isNew) {
      return {
        status: 'DUPLICATE_SKIPPED' as const,
        eventId: event.eventId,
        pubsubMessageId,
      };
    }

    let lastError = '';
    for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
      try {
        if (event.poison) {
          throw new Error(`Mensagem envenenada (poison pill) na tentativa ${attempt}/${maxRetries}`);
        }
        this.processedLog.unshift({
          eventId: event.eventId,
          type: event.type,
          processedAt: new Date().toISOString(),
        });
        if (this.processedLog.length > 20) this.processedLog.pop();

        return {
          status: 'PROCESSED' as const,
          attempts: attempt,
          eventId: event.eventId,
          pubsubMessageId,
        };
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
        // Backoff curto para estudo/testes (10ms, 20ms, 40ms)
        await new Promise((resolve) => setTimeout(resolve, 10 * 2 ** (attempt - 1)));
      }
    }

    // Esgotou retries -> roteia para DLQ (Dead Letter Queue)
    const dlqMessageId = await this.publishToTopic(DLQ_TOPIC, event);
    const entry: DlqEntry = {
      event,
      attempts: maxRetries,
      lastError,
      routedToDlqAt: new Date().toISOString(),
    };
    this.dlqEntries.unshift(entry);
    if (this.dlqEntries.length > 20) this.dlqEntries.pop();

    return {
      status: 'ROUTED_TO_DLQ' as const,
      attempts: maxRetries,
      eventId: event.eventId,
      pubsubMessageId,
      dlqMessageId,
      lastError,
    };
  }

  getStatus() {
    return {
      emulatorHost: PUBSUB_HOST,
      mainTopic: MAIN_TOPIC,
      dlqTopic: DLQ_TOPIC,
      processedCount: this.processedLog.length,
      recentProcessed: this.processedLog.slice(0, 5),
      dlqCount: this.dlqEntries.length,
      dlqEntries: this.dlqEntries.slice(0, 5),
    };
  }
}
