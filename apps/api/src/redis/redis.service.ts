import 'dotenv/config';
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

function normalizeRedisUrl(raw: string): string {
  let cleaned = raw.trim();
  // Strip accidental "redis-cli --tls -u " prefix copied from Upstash UI
  const urlMatch = cleaned.match(/(rediss?:\/\/\S+)/i);
  if (urlMatch) {
    cleaned = urlMatch[1];
  }
  // Upstash requires TLS (rediss://)
  if (cleaned.includes('upstash.io') && cleaned.startsWith('redis://')) {
    cleaned = `rediss://${cleaned.slice('redis://'.length)}`;
  }
  return cleaned;
}

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly client: Redis;

  constructor() {
    const rawUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
    const url = normalizeRedisUrl(rawUrl);
    const useTls = url.startsWith('rediss://');
    this.client = new Redis(url, {
      maxRetriesPerRequest: 1,
      connectTimeout: 5000,
      commandTimeout: 3000,
      enableReadyCheck: false,
      enableOfflineQueue: false,
      family: 0,
      ...(useTls ? { tls: { rejectUnauthorized: false } } : {}),
    });
    this.client.on('error', (err) => {
      console.warn('[RedisService] connection warning:', err.message);
    });
  }

  async ping(): Promise<string> {
    return this.client.ping();
  }

  async getJson<T>(key: string): Promise<T | null> {
    try {
      const raw = await this.client.get(key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async setJson(key: string, value: unknown, ttlSeconds = 30): Promise<void> {
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch {
      // fail-open when Redis is unavailable
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch {
      // fail-open
    }
  }

  async setNxPx(key: string, value: string, ttlMs: number): Promise<boolean> {
    const res = await this.client.set(key, value, 'PX', ttlMs, 'NX');
    return res === 'OK';
  }

  async setPx(key: string, value: string, ttlMs: number): Promise<void> {
    await this.client.set(key, value, 'PX', ttlMs);
  }

  async getRaw(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async checkRateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
    try {
      const count = await this.client.incr(key);
      if (count === 1) {
        await this.client.expire(key, windowSeconds);
      }
      return count <= limit;
    } catch {
      // fail-open so a Redis blip never blocks all API traffic
      return true;
    }
  }

  async onModuleDestroy() {
    await this.client.quit();
  }
}
