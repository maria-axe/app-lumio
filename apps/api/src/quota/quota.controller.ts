import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthUser } from '../casl/auth-user';
import { AppAbility, quotaSubject } from '../casl/casl-ability.factory';
import { CheckPolicies } from '../casl/check-policies.decorator';
import { PoliciesGuard } from '../casl/policies.guard';
import { RedisService } from '../redis/redis.service';
import { LockMode, QuotaService } from './quota.service';

interface RequestWithCasl {
  user: AuthUser;
  ability: AppAbility;
}

@Controller('quota')
@UseGuards(PoliciesGuard)
export class QuotaController {
  constructor(
    private readonly quotaService: QuotaService,
    private readonly redis: RedisService,
  ) {}

  private resolveWorkspaceOwner(workspaceId: string): string {
    return workspaceId === 'demo-workspace' ? 'demo-owner' : workspaceId;
  }

  @Get(':workspaceId')
  getQuota(@Param('workspaceId') workspaceId: string, @Req() req: RequestWithCasl) {
    const ownerId = this.resolveWorkspaceOwner(workspaceId);
    if (!req.ability.can('read', quotaSubject(ownerId))) {
      throw new ForbiddenException(
        `ABAC negado: usuário '${req.user.id}' (${req.user.role}) não pode ler o workspace '${workspaceId}'`,
      );
    }
    return this.quotaService.getQuota(workspaceId);
  }

  @Post(':workspaceId/consume')
  async consume(
    @Param('workspaceId') workspaceId: string,
    @Req() req: RequestWithCasl,
    @Body() body: { amount?: number; mode?: LockMode },
  ) {
    const ownerId = this.resolveWorkspaceOwner(workspaceId);
    if (!req.ability.can('consume', quotaSubject(ownerId))) {
      throw new ForbiddenException(
        `ABAC negado: usuário '${req.user.id}' (${req.user.role}) não pode consumir créditos do workspace '${workspaceId}'`,
      );
    }

    const allowed = await this.redis.checkRateLimit(`rl:quota:${workspaceId}`, 60, 60);
    if (!allowed) {
      throw new HttpException(
        'Rate limit excedido para este workspace',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const amount = body?.amount ?? 10;
    const mode: LockMode = body?.mode === 'optimistic' ? 'optimistic' : 'pessimistic';
    return this.quotaService.consumeCredits(workspaceId, amount, mode);
  }

  @Post(':workspaceId/reset')
  @CheckPolicies((ability) => ability.can('reset', 'Quota'))
  async reset(
    @Param('workspaceId') workspaceId: string,
    @Body() body?: { credits?: number },
  ) {
    return this.quotaService.resetCredits(workspaceId, body?.credits ?? 100);
  }
}
