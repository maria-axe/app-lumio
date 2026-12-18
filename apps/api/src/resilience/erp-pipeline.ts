export interface StudyCompletionInput {
  studentId: string;
  courseId: string;
  xpEarned: number;
  simulateFailure?: boolean;
}

export interface PipelineContext extends StudyCompletionInput {
  normalizedAt?: string;
  erpDocumentCode?: string;
  sapPayload?: {
    BUKRS: string;
    KUNNR: string;
    MATNR: string;
    XP_SCORE: number;
    DOC_REF: string;
  };
}

// Padrão Pipeline: estágios plugáveis e composáveis
export type PipelineStage<T> = (ctx: T) => T;

export function runPipeline<T>(initial: T, stages: Array<PipelineStage<T>>): T {
  return stages.reduce((acc, stage) => stage(acc), initial);
}

export const validateStudyStage: PipelineStage<PipelineContext> = (ctx) => {
  if (!ctx.studentId?.trim() || !ctx.courseId?.trim()) {
    throw new Error('studentId e courseId são obrigatórios no pipeline ERP');
  }
  return ctx;
};

export const enrichStudyStage: PipelineStage<PipelineContext> = (ctx) => ({
  ...ctx,
  normalizedAt: new Date().toISOString(),
  erpDocumentCode: `LUMIO-${ctx.courseId.toUpperCase()}-${ctx.studentId.toUpperCase()}`,
});

export const sapFormatStage: PipelineStage<PipelineContext> = (ctx) => ({
  ...ctx,
  sapPayload: {
    BUKRS: 'BR01',
    KUNNR: ctx.studentId.toUpperCase(),
    MATNR: `COURSE_${ctx.courseId.toUpperCase()}`,
    XP_SCORE: ctx.xpEarned,
    DOC_REF: ctx.erpDocumentCode ?? 'LUMIO-REF',
  },
});

// Padrão Strategy / Adapter plugável para ERPs (SAP, Totvs, etc.)
export interface ErpSyncResponse {
  provider: string;
  accepted: boolean;
  protocol: string;
  detail: string;
}

export interface ErpConnector {
  readonly name: string;
  send(ctx: PipelineContext): Promise<ErpSyncResponse>;
}

export class SapMockAdapter implements ErpConnector {
  readonly name = 'SAP_ERP_MOCK';

  async send(ctx: PipelineContext): Promise<ErpSyncResponse> {
    if (ctx.simulateFailure) {
      throw new Error('SAP RFC/OData timeout simulado (503 Service Unavailable)');
    }
    return {
      provider: this.name,
      accepted: true,
      protocol: `SAP-${Date.now().toString(36).toUpperCase()}`,
      detail: `Lançamento ${ctx.sapPayload?.DOC_REF} sincronizado para empresa ${ctx.sapPayload?.BUKRS}`,
    };
  }
}
