import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface RecordFinOpsInput {
  workspaceId: string;
  board: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

export interface BigQueryInsertRow {
  insertId: string;
  json: {
    metric_id: string;
    workspace_id: string;
    board: string;
    model: string;
    input_tokens: number;
    output_tokens: number;
    estimated_cost_usd: number;
    latency_ms: number;
    created_at: string;
  };
}

// Preços de referência por 1 milhão de tokens (USD) — Gemini Flash
const MODEL_PRICING_PER_1M: Record<string, { input: number; output: number }> = {
  'gemini-2.0-flash': { input: 0.1, output: 0.4 },
  'gemini-2.5-flash': { input: 0.15, output: 0.6 },
  'genkit-grounded-fallback': { input: 0.05, output: 0.2 },
};

@Injectable()
export class FinOpsBigQueryService {
  private readonly bqExportBuffer: BigQueryInsertRow[] = [];

  constructor(private readonly prisma: PrismaService) {}

  estimateCostUsd(model: string, inputTokens: number, outputTokens: number): number {
    const pricing = MODEL_PRICING_PER_1M[model] ?? MODEL_PRICING_PER_1M['gemini-2.0-flash'];
    const cost = (inputTokens / 1_000_000) * pricing.input + (outputTokens / 1_000_000) * pricing.output;
    return Number(cost.toFixed(8));
  }

  async recordAndExport(input: RecordFinOpsInput) {
    const estimatedCostUsd = this.estimateCostUsd(
      input.model,
      input.inputTokens,
      input.outputTokens,
    );

    const metric = await this.prisma.finOpsMetric.create({
      data: {
        workspaceId: input.workspaceId,
        board: input.board,
        model: input.model,
        inputTokens: input.inputTokens,
        outputTokens: input.outputTokens,
        estimatedCostUsd,
        latencyMs: input.latencyMs,
        exportedToBq: false,
      },
    });

    const bqRow: BigQueryInsertRow = {
      insertId: metric.id,
      json: {
        metric_id: metric.id,
        workspace_id: metric.workspaceId,
        board: metric.board,
        model: metric.model,
        input_tokens: metric.inputTokens,
        output_tokens: metric.outputTokens,
        estimated_cost_usd: metric.estimatedCostUsd,
        latency_ms: metric.latencyMs,
        created_at: metric.createdAt.toISOString(),
      },
    };

    const exported = await this.tryStreamToBigQuery(bqRow);
    if (exported) {
      await this.prisma.finOpsMetric.update({
        where: { id: metric.id },
        data: { exportedToBq: true },
      });
    }

    this.bqExportBuffer.unshift(bqRow);
    if (this.bqExportBuffer.length > 20) this.bqExportBuffer.pop();

    return {
      metric: { ...metric, exportedToBq: exported },
      bigQuerySink: {
        mode: exported ? 'BIGQUERY_STREAMING_INSERT' : 'LOCAL_BQ_BUFFER',
        dataset: process.env.BIGQUERY_DATASET ?? 'lumio_finops',
        table: process.env.BIGQUERY_TABLE ?? 'ai_usage_metrics',
        row: bqRow,
      },
    };
  }

  private async tryStreamToBigQuery(row: BigQueryInsertRow): Promise<boolean> {
    const projectId = process.env.BIGQUERY_PROJECT_ID;
    const dataset = process.env.BIGQUERY_DATASET;
    const table = process.env.BIGQUERY_TABLE;
    const token = process.env.BIGQUERY_ACCESS_TOKEN;

    if (!projectId || !dataset || !table || !token) {
      return false;
    }

    try {
      const url = `https://bigquery.googleapis.com/bigquery/v2/projects/${projectId}/datasets/${dataset}/tables/${table}/insertAll`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rows: [row] }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async getSummary(workspaceId = 'demo-workspace') {
    const metrics = await this.prisma.finOpsMetric.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      take: 25,
    });

    const totals = metrics.reduce(
      (acc, m) => ({
        requests: acc.requests + 1,
        inputTokens: acc.inputTokens + m.inputTokens,
        outputTokens: acc.outputTokens + m.outputTokens,
        totalCostUsd: Number((acc.totalCostUsd + m.estimatedCostUsd).toFixed(8)),
      }),
      { requests: 0, inputTokens: 0, outputTokens: 0, totalCostUsd: 0 },
    );

    return {
      workspaceId,
      bigQueryTarget: `${process.env.BIGQUERY_PROJECT_ID ?? 'lumio-local'}.${process.env.BIGQUERY_DATASET ?? 'lumio_finops'}.${process.env.BIGQUERY_TABLE ?? 'ai_usage_metrics'}`,
      totals,
      recentMetrics: metrics.slice(0, 8),
      bigQueryBufferCount: this.bqExportBuffer.length,
    };
  }
}
