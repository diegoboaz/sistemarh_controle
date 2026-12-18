import { db } from "@/db";
import { pipelineRuns, collaborators } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const runs = await db.select().from(pipelineRuns).orderBy(desc(pipelineRuns.startedAt)).limit(20);
  const successRate = runs.length ? Math.round((runs.filter((r) => r.status === "Sucesso").length / runs.length) * 100) : 0;
  const totalRecords = runs.reduce((s, r) => s + r.records, 0);
  const avgDuration = runs.length ? Math.round((runs.reduce((s, r) => s + r.durationSec, 0) / runs.length) * 10) / 10 : 0;
  const sample = await db.select().from(collaborators).limit(6);
  return NextResponse.json({ runs, successRate, totalRecords, avgDuration, sample });
}

export async function POST(req: NextRequest) {
  await ensureSeeded();
  const body = await req.json().catch(() => ({}));
  const source = body.source || "Pipeline Manual — Execução Imediata";
  const [run] = await db.insert(pipelineRuns).values({
    source,
    status: "Sucesso",
    records: 480 + Math.floor(Math.random() * 120),
    durationSec: Math.round((42 + Math.random() * 80) * 10) / 10,
    log: "Extract (Gupy/TOTVS) → Transform (LGPD hash, tenure, geração) → Load PostgreSQL → Views Power BI/Excel atualizadas ✓",
    startedAt: new Date(),
    finishedAt: new Date(),
  }).returning();
  return NextResponse.json({ run });
}
