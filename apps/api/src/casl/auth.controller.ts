import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { extractUserFromHeaders } from './auth-user';
import { CaslAbilityFactory } from './casl-ability.factory';
import { CheckPolicies } from './check-policies.decorator';
import { PoliciesGuard } from './policies.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly caslAbilityFactory: CaslAbilityFactory) {}

  @Get('me/abilities')
  getAbilities(@Req() req: { headers: Record<string, string | string[] | undefined> }) {
    const user = extractUserFromHeaders(req.headers ?? {});
    return this.caslAbilityFactory.summarizeForUser(user);
  }

  @Post('content/approve')
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability) => ability.can('approve', 'Content'))
  approveContent(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Body() body?: { contentId?: string },
  ) {
    const user = extractUserFromHeaders(req.headers ?? {});
    return {
      approved: true,
      contentId: body?.contentId ?? 'quiz-demo-01',
      approvedBy: user,
      timestamp: new Date().toISOString(),
    };
  }
}
