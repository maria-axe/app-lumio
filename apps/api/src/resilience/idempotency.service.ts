import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

interface IdempotencyRecord<T> {
  status: 'IN_PROGRESS' | 'COMPLETED';
  result?: T;
  updatedAt: string;
}

export interface IdempotentResult<T> {
  idempotencyKey: string;
  replayed: boolean;
  data: T;
}

const DEFAULT_TTL_MS = 10 * 60 * 1000; // 10 minutos

@Injectable()
export class IdempotencyService {
  constructor(private readonly redis: RedisService) {}

  async execute<T>(
    key: string | undefined,
    work: () => Promise<T>,
    ttlMs = DEFAULT_TTL_MS,
  ): Promise<IdempotentResult<T>> {
    const cleanKey = key?.trim();
    if (!cleanKey) {
      throw new BadRequestException('Header Idempotency-Key é obrigatório');
    }

    const redisKey = `idemp:${cleanKey}`;
    const lockPayload: IdempotencyRecord<T> = {
      status: 'IN_PROGRESS',
      updatedAt: new Date().toISOString(),
    };

    // Lock atômico no Redis: apenas 1 requisição concorrente consegue gravar NX
    const acquired = await this.redis.setNxPx(redisKey, JSON.stringify(lockPayload), ttlMs);

    if (!acquired) {
      const existingRaw = await this.redis.getRaw(redisKey);
      if (existingRaw) {
        const existing = JSON.parse(existingRaw) as IdempotencyRecord<T>;
        if (existing.status === 'COMPLETED' && existing.result !== undefined) {
          return {
            idempotencyKey: cleanKey,
            replayed: true,
            data: existing.result,
          };
        }
      }
      throw new ConflictException(
        `Requisição concorrente já em processamento para Idempotency-Key '${cleanKey}'`,
      );
    }

    try {
      const data = await work();
      const donePayload: IdempotencyRecord<T> = {
        status: 'COMPLETED',
        result: data,
        updatedAt: new Date().toISOString(),
      };
      await this.redis.setPx(redisKey, JSON.stringify(donePayload), ttlMs);
      return {
        idempotencyKey: cleanKey,
        replayed: false,
        data,
      };
    } catch (error) {
      // Libera a chave em caso de falha para permitir retry seguro
      await this.redis.del(redisKey);
      throw error;
    }
  }
}
