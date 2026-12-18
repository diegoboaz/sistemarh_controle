import { db } from "@/db";
import { vacancies } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const rows = await db.select().from(vacancies);
  const open = rows.filter((v) => v.status !== "Contratação");
  const late = rows.filter((v) => v.status === "Em Atraso");
  const avgDays = rows.length ? Math.round(rows.reduce((s, v) => s + v.daysOpen, 0) / rows.length) : 0;
  const avgCost = rows.length ? Math.round(rows.reduce((s, v) => s + v.costPerHire, 0) / rows.length) : 0;
  const totalCandidates = rows.reduce((s, v) => s + v.candidates, 0);
  const totalInterviews = rows.reduce((s, v) => s + v.interviews, 0);

  const byStage: Record<string, number> = {};
  rows.forEach((v) => { byStage[v.stage] = (byStage[v.stage] || 0) + 1; });

  const byDept: Record<string, { dept: string; vagas: number; atraso: number; custoMedio: number; diasMedios: number }> = {};
  rows.forEach((v) => {
    if (!byDept[v.department]) byDept[v.department] = { dept: v.department, vagas: 0, atraso: 0, custoMedio: 0, diasMedios: 0 };
    byDept[v.department].vagas++;
    if (v.status === "Em Atraso") byDept[v.department].atraso++;
    byDept[v.department].custoMedio += v.costPerHire;
    byDept[v.department].diasMedios += v.daysOpen;
  });
  Object.values(byDept).forEach((d) => { d.custoMedio = Math.round(d.custoMedio / d.vagas); d.diasMedios = Math.round(d.diasMedios / d.vagas); });

  const funnel = [
    { etapa: "Candidatos", value: totalCandidates },
    { etapa: "Entrevistas", value: totalInterviews },
    { etapa: "Finalistas", value: Math.round(totalInterviews * 0.42) },
    { etapa: "Propostas", value: Math.round(totalInterviews * 0.28) },
    { etapa: "Contratações", value: 18 },
  ];

  return NextResponse.json({
    rows: rows.sort((a, b) => b.daysOpen - a.daysOpen),
    kpis: { total: rows.length, open: open.length, late: late.length, avgDays, avgCost, slaCompliance: Math.round(((rows.length - late.length) / rows.length) * 100) },
    byStage: Object.entries(byStage).map(([name, value]) => ({ name, value })),
    byDept: Object.values(byDept),
    funnel,
  });
}
