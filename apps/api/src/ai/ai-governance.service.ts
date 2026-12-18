import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { genkit, z } from 'genkit';
import { AuthUser } from '../casl/auth-user';
import { PrismaService } from '../prisma/prisma.service';
import { FinOpsBigQueryService } from './finops-bigquery.service';
import { retrieveGroundedDocs } from './grounding-corpus';

export const GroundedQuizInputSchema = z.object({
  topic: z.string().min(2).describe('Tópico pedagógico para gerar o desafio'),
  workspaceId: z.string().default('demo-workspace'),
  useMock: z.boolean().optional(),
});

export const GroundedQuizOutputSchema = z.object({
  question: z.string().describe('Enunciado claro da questão de múltipla escolha'),
  options: z.array(z.string()).length(4).describe('Exatamente 4 alternativas objetivas'),
  correctIndex: z.number().int().min(0).max(3).describe('Índice da alternativa correta (0 a 3)'),
  explanation: z.string().describe('Explicação didática ancorada nos documentos fornecidos'),
  confidenceScore: z.number().min(0).max(1).describe('Confiança do modelo de 0 a 1'),
  sourceIds: z
    .array(z.string())
    .min(1)
    .describe('IDs exatos dos documentos da base usados no Grounding'),
});

export type GroundedQuizOutput = z.infer<typeof GroundedQuizOutputSchema>;

@Injectable()
export class AiGovernanceService {
  private readonly ai = genkit({});

  private readonly groundedQuizFlow = this.ai.defineFlow(
    {
      name: 'lumioGroundedQuizFlow',
      inputSchema: GroundedQuizInputSchema,
      outputSchema: z.object({
        draft: GroundedQuizOutputSchema,
        model: z.string(),
        inputTokens: z.number().int(),
        outputTokens: z.number().int(),
      }),
    },
    async (input) => {
      const docs = retrieveGroundedDocs(input.topic, 2);
      const contextBlock = docs
        .map((d) => `[${d.id}] ${d.title}: ${d.content}`)
        .join('\n');

      const prompt = [
        'Você é o motor pedagógico do Lumio. Responda SOMENTE em JSON válido.',
        'Baseie-se ESTRITAMENTE nos documentos abaixo (Grounding) e cite os IDs exatos em sourceIds:',
        contextBlock,
        `Tópico solicitado: ${input.topic}`,
        'Formato JSON obrigatório: { "question": string, "options": [4 strings], "correctIndex": 0..3, "explanation": string, "confidenceScore": 0..1, "sourceIds": string[] }',
      ].join('\n\n');

      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && !input.useMock) {
        const live = await this.callGeminiStructured(apiKey, prompt);
        if (live) return live;
      }

      // Fallback determinístico ancorado nos documentos recuperados (usado em testes/offline)
      const primary = docs[0];
      const fallbackDraft = GroundedQuizOutputSchema.parse({
        question: `Com base no material "${primary.title}", qual afirmação está correta sobre ${input.topic}?`,
        options: [
          primary.content,
          'Não existe regra definida para este tópico no material de referência.',
          'O conceito se aplica apenas a situações sem relação com o contexto fornecido.',
          'Nenhuma das alternativas anteriores está ancorada na base.',
        ],
        correctIndex: 0,
        explanation: `Conforme [${primary.id}] (${primary.title}): ${primary.content}`,
        confidenceScore: 0.92,
        sourceIds: docs.map((d) => d.id),
      });

      return {
        draft: fallbackDraft,
        model: 'genkit-grounded-fallback',
        inputTokens: Math.ceil(prompt.length / 4),
        outputTokens: Math.ceil(JSON.stringify(fallbackDraft).length / 4),
      };
    },
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly finops: FinOpsBigQueryService,
  ) {}

  private async callGeminiStructured(apiKey: string, prompt: string) {
    const model = 'gemini-2.0-flash';
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          }),
        },
      );
      if (!res.ok) return null;
      const body = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
      };
      const rawText = body.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) return null;

      const parsed = GroundedQuizOutputSchema.parse(JSON.parse(rawText));
      return {
        draft: parsed,
        model,
        inputTokens: body.usageMetadata?.promptTokenCount ?? Math.ceil(prompt.length / 4),
        outputTokens: body.usageMetadata?.candidatesTokenCount ?? Math.ceil(rawText.length / 4),
      };
    } catch {
      return null;
    }
  }

  async generateForHumanReview(input: {
    topic: string;
    workspaceId?: string;
    useMock?: boolean;
  }) {
    const workspaceId = input.workspaceId ?? 'demo-workspace';
    const startedAt = Date.now();

    const flowResult = await this.groundedQuizFlow({
      topic: input.topic,
      workspaceId,
      useMock: input.useMock,
    });

    const latencyMs = Math.max(1, Date.now() - startedAt);

    // HITL (Draft-Review-Commit): grava como PENDING_APPROVAL aguardando revisão humana
    const approval = await this.prisma.aiApproval.create({
      data: {
        workspaceId,
        topic: input.topic,
        status: 'PENDING_APPROVAL',
        draftJson: flowResult.draft,
        sourceIds: flowResult.draft.sourceIds,
        confidenceScore: flowResult.draft.confidenceScore,
      },
    });

    // FinOps + BigQuery Sink
    const finopsRecord = await this.finops.recordAndExport({
      workspaceId,
      board: 'quiz-governed',
      model: flowResult.model,
      inputTokens: flowResult.inputTokens,
      outputTokens: flowResult.outputTokens,
      latencyMs,
    });

    return {
      approval,
      finops: finopsRecord,
    };
  }

  async listApprovals(workspaceId = 'demo-workspace') {
    return this.prisma.aiApproval.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      take: 15,
    });
  }

  async decideApproval(
    id: string,
    decision: 'APPROVED' | 'REJECTED',
    reviewer: AuthUser,
    reviewNote?: string,
  ) {
    if (decision !== 'APPROVED' && decision !== 'REJECTED') {
      throw new BadRequestException("decision deve ser 'APPROVED' ou 'REJECTED'");
    }

    const existing = await this.prisma.aiApproval.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Aprovação '${id}' não encontrada`);
    }

    return this.prisma.aiApproval.update({
      where: { id },
      data: {
        status: decision,
        reviewedBy: `${reviewer.role}:${reviewer.id}`,
        reviewNote: reviewNote ?? (decision === 'APPROVED' ? 'Aprovado para publicação no Lumio' : 'Rejeitado na revisão humana'),
      },
    });
  }
}
