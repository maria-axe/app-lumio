import * as dotenv from 'dotenv';
import * as path from 'node:path';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { StructuredLoggerInterceptor } from './observability/structured-logger.interceptor';

// Load apps/api/.env (Postgres/Redis) and root .env (GEMINI_API_KEY / GROQ_API_KEY)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const rawOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
  const origin = rawOrigins.includes(',')
    ? rawOrigins.split(',').map((item) => item.trim()).filter(Boolean)
    : rawOrigins;

  app.enableCors({
    origin,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-user-id',
      'x-user-role',
      'x-user-plan',
      'Idempotency-Key',
      'x-correlation-id',
    ],
  });

  app.useGlobalInterceptors(new StructuredLoggerInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Lumio Full Stack API')
    .setDescription(
      'API NestJS do projeto Lumio SDD: PostgreSQL/Prisma Locks, Redis, CASL RBAC/ABAC, Idempotência, Circuit Breaker, Pub/Sub+DLQ, Genkit/Gemini HITL+FinOps, SSE e Socket.IO',
    )
    .setVersion('1.0.0')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3001);
  await app.listen(port, '0.0.0.0');
}

bootstrap();
