import { Body, Controller, Get, Optional, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthUser, extractUserFromHeaders } from '../casl/auth-user';
import { CheckPolicies } from '../casl/check-policies.decorator';
import { PoliciesGuard } from '../casl/policies.guard';
import { NotificationsGateway } from '../realtime/notifications.gateway';
import { AiGovernanceService } from './ai-governance.service';
import { FinOpsBigQueryService } from './finops-bigquery.service';

@Controller('ai-gov')
export class AiGovernanceController {
  constructor(
    private readonly aiGov: AiGovernanceService,
    private readonly finops: FinOpsBigQueryService,
    @Optional() private readonly notifications?: NotificationsGateway,
  ) {}

  @Post('generate')
  generate(@Body() body: { topic?: string; workspaceId?: string; useMock?: boolean }) {
    return this.aiGov.generateForHumanReview({
      topic: body?.topic?.trim() || 'Present Perfect vs Past Simple',
      workspaceId: body?.workspaceId ?? 'demo-workspace',
      useMock: body?.useMock,
    });
  }

  @Get('approvals')
  listApprovals(@Query('workspaceId') workspaceId?: string) {
    return this.aiGov.listApprovals(workspaceId ?? 'demo-workspace');
  }

  @Post('approvals/:id/decision')
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can('approve', 'Content'))
  async decide(
    @Param('id') id: string,
    @Req() req: { headers: Record<string, string | string[] | undefined>; user?: AuthUser },
    @Body() body: { decision: 'APPROVED' | 'REJECTED'; reviewNote?: string },
  ) {
    const reviewer = req.user ?? extractUserFromHeaders(req.headers ?? {});
    const updated = await this.aiGov.decideApproval(id, body.decision, reviewer, body.reviewNote);
    this.notifications?.broadcast(
      'hitl-approvals',
      `Revisão HITL: ${updated.status}`,
      `Conteúdo '${updated.topic}' (${updated.id}) marcado como ${updated.status} por ${reviewer.role}`,
    );
    return updated;
  }

  @Get('finops')
  getFinOps(@Query('workspaceId') workspaceId?: string) {
    return this.finops.getSummary(workspaceId ?? 'demo-workspace');
  }
}
