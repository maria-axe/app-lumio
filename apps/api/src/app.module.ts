import { Module } from '@nestjs/common';
import { AiGovernanceController } from './ai/ai-governance.controller';
import { AiGovernanceService } from './ai/ai-governance.service';
import { FinOpsBigQueryService } from './ai/finops-bigquery.service';
import { AuthController } from './casl/auth.controller';
import { CaslAbilityFactory } from './casl/casl-ability.factory';
import { PoliciesGuard } from './casl/policies.guard';
import { HealthController } from './health/health.controller';
import { LumioController } from './lumio/lumio.controller';
import { LumioService } from './lumio/lumio.service';
import { PrismaService } from './prisma/prisma.service';
import { QuotaController } from './quota/quota.controller';
import { QuotaService } from './quota/quota.service';
import { NotificationsGateway } from './realtime/notifications.gateway';
import { RealtimeController } from './realtime/realtime.controller';
import { RedisService } from './redis/redis.service';
import { IdempotencyService } from './resilience/idempotency.service';
import { PubSubDlqService } from './resilience/pubsub-dlq.service';
import { ResilienceController } from './resilience/resilience.controller';

@Module({
  imports: [],
  controllers: [
    HealthController,
    QuotaController,
    LumioController,
    AuthController,
    ResilienceController,
    AiGovernanceController,
    RealtimeController,
  ],
  providers: [
    PrismaService,
    RedisService,
    QuotaService,
    LumioService,
    CaslAbilityFactory,
    PoliciesGuard,
    IdempotencyService,
    PubSubDlqService,
    FinOpsBigQueryService,
    AiGovernanceService,
    NotificationsGateway,
  ],
})
export class AppModule {}
