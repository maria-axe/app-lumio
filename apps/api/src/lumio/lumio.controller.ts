import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { CheckPolicies } from '../casl/check-policies.decorator';
import { PoliciesGuard } from '../casl/policies.guard';
import { RedisService } from '../redis/redis.service';
import { LumioService } from './lumio.service';

@Controller('api')
export class LumioController {
  constructor(
    private readonly lumioService: LumioService,
    private readonly redis: RedisService,
  ) {}

  private async enforceRateLimit(route: string) {
    const allowed = await this.redis.checkRateLimit(`rl:api:${route}`, 30, 60);
    if (!allowed) {
      throw new HttpException({ error: 'Too many requests' }, HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'lumio-nestjs-api' };
  }

  @Post('chat')
  async chat(@Body() body: unknown) {
    await this.enforceRateLimit('chat');
    return this.lumioService.chat(body);
  }

  @Post('chat/stream')
  async chatStream(@Body() body: unknown, @Res() res: Response) {
    await this.enforceRateLimit('chat');

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
      const { reply } = await this.lumioService.chat(body);
      const chunks = reply.split(/(\s+)/).filter((part) => part.length > 0);

      for (const token of chunks) {
        if (res.writableEnded) break;
        res.write(`data: ${JSON.stringify({ type: 'token', token })}\n\n`);
        await new Promise((r) => setTimeout(r, 22));
      }

      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ type: 'done', reply })}\n\n`);
        res.end();
      }
    } catch (err: unknown) {
      const message =
        err instanceof HttpException
          ? ((err.getResponse() as { error?: string; message?: string })?.error ??
            (err.getResponse() as { message?: string })?.message ??
            err.message)
          : 'Erro ao transmitir resposta da IA';

      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ type: 'error', error: message })}\n\n`);
        res.end();
      }
    }
  }

  @Post('quiz')
  async quiz(@Body() body: unknown) {
    await this.enforceRateLimit('quiz');
    return this.lumioService.quiz(body);
  }

  @Post('materias')
  async materias(@Body() body: unknown) {
    await this.enforceRateLimit('materias');
    return this.lumioService.materias(body);
  }

  @Post('curiosidades')
  async curiosidades(@Body() body: unknown) {
    await this.enforceRateLimit('curiosidades');
    return this.lumioService.curiosidades(body);
  }

  @Post('dialogos')
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can('use_pro_board', 'Board'))
  async dialogos(@Body() body: unknown) {
    await this.enforceRateLimit('dialogos');
    return this.lumioService.dialogos(body);
  }

  @Post('placement/start')
  async placementStart(@Body() body: unknown) {
    await this.enforceRateLimit('placement');
    return this.lumioService.placementStart(body);
  }

  @Post('placement/finish')
  async placementFinish(@Body() body: unknown) {
    return this.lumioService.placementFinish(body);
  }
}
