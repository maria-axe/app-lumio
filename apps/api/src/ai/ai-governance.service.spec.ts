import { PrismaService } from '../prisma/prisma.service';
import { AiGovernanceService, GroundedQuizOutputSchema } from './ai-governance.service';
import { FinOpsBigQueryService } from './finops-bigquery.service';

describe('Spec 05 — Genkit + Zod Structured Outputs, Grounding, HITL e FinOps/BigQuery', () => {
  let prisma: PrismaService;
  let finops: FinOpsBigQueryService;
  let service: AiGovernanceService;

  const workspaceId = `test-ai-${Date.now()}`;

  beforeAll(async () => {
    prisma = new PrismaService();
    await prisma.onModuleInit();
    finops = new FinOpsBigQueryService(prisma);
    service = new AiGovernanceService(prisma, finops);
  });

  afterAll(async () => {
    await prisma.aiApproval.deleteMany({ where: { workspaceId } });
    await prisma.finOpsMetric.deleteMany({ where: { workspaceId } });
    await prisma.onModuleDestroy();
  });

  it('deve gerar desafio validado por Zod com Grounding (sourceIds), criar aprovação HITL e gravar FinOps/BigQuery', async () => {
    const result = await service.generateForHumanReview({
      topic: 'Present Perfect vs Past Simple',
      workspaceId,
      useMock: true,
    });

    // 1. Structured Output validado por Zod
    const parsedDraft = GroundedQuizOutputSchema.parse(result.approval.draftJson);
    expect(parsedDraft.options).toHaveLength(4);
    expect(parsedDraft.sourceIds).toContain('DOC-EN-B1-01');
    expect(parsedDraft.confidenceScore).toBeGreaterThan(0);

    // 2. HITL: nasce em PENDING_APPROVAL
    expect(result.approval.status).toBe('PENDING_APPROVAL');

    // 3. FinOps + BigQuery Sink
    expect(result.finops.metric.inputTokens).toBeGreaterThan(0);
    expect(result.finops.metric.outputTokens).toBeGreaterThan(0);
    expect(result.finops.metric.estimatedCostUsd).toBeGreaterThan(0);
    expect(result.finops.bigQuerySink.row.json.workspace_id).toBe(workspaceId);

    // 4. Aprovação humana (Draft-Review-Commit)
    const approved = await service.decideApproval(
      result.approval.id,
      'APPROVED',
      { id: 'prof-1', role: 'TEACHER', plan: 'PRO' },
      'Validado pela coordenação',
    );
    expect(approved.status).toBe('APPROVED');
    expect(approved.reviewedBy).toBe('TEACHER:prof-1');

    // 5. Resumo consolidado de FinOps
    const summary = await finops.getSummary(workspaceId);
    expect(summary.totals.requests).toBe(1);
    expect(summary.totals.totalCostUsd).toBeGreaterThan(0);
  });
});
