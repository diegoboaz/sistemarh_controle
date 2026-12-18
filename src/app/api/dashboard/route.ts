import { db } from "@/db";
import { collaborators, absenceMonthly } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { eq, and, inArray, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const dept = req.nextUrl.searchParams.get("dept");
  const status = req.nextUrl.searchParams.get("status");

  const conds = [];
  if (dept && dept !== "all") conds.push(eq(collaborators.department, dept));
  if (status && status !== "all") conds.push(eq(collaborators.status, status));

  const where = conds.length ? and(...conds) : undefined;
  const all = await db.select().from(collaborators).where(where);
  const ativos = all.filter((c) => c.status === "Ativo");
  const desligados = all.filter((c) => c.status === "Desligado");
  const vol = desligados.filter((c) => c.terminationType === "Voluntário").length;
  const invol = desligados.filter((c) => c.terminationType === "Involuntário").length;

  const payroll = ativos.reduce((s, c) => s + c.salary, 0);
  const avgSalary = ativos.length ? payroll / ativos.length : 0;
  const avgTenure = ativos.length ? ativos.reduce((s, c) => s + c.tenureYears, 0) / ativos.length : 0;
  const avgAbsence = ativos.length ? ativos.reduce((s, c) => s + c.absenceDays, 0) / ativos.length : 0;
  const highRisk = ativos.filter((c) => c.flightRisk > 70);
  const mediumRisk = ativos.filter((c) => c.flightRisk > 45 && c.flightRisk <= 70);

  // turnover by dept
  const byDept: Record<string, { dept: string; ativos: number; desligados: number; turnover: number; massa: number; avgSalary: number; riskHigh: number }> = {};
  for (const c of all) {
    if (!byDept[c.department]) byDept[c.department] = { dept: c.department, ativos: 0, desligados: 0, turnover: 0, massa: 0, avgSalary: 0, riskHigh: 0 };
    if (c.status === "Ativo") { byDept[c.department].ativos++; byDept[c.department].massa += c.salary; if (c.flightRisk > 70) byDept[c.department].riskHigh++; }
    else byDept[c.department].desligados++;
  }
  Object.values(byDept).forEach((d) => {
    const total = d.ativos + d.desligados;
    d.turnover = total ? Math.round((d.desligados / total) * 1000) / 10 : 0;
    d.avgSalary = d.ativos ? Math.round(d.massa / d.ativos) : 0;
    d.massa = Math.round(d.massa);
  });

  // diversity
  const byGender: Record<string, number> = {};
  const byGeneration: Record<string, number> = {};
  const byDirectorate: Record<string, number> = {};
  ativos.forEach((c) => {
    byGender[c.gender] = (byGender[c.gender] || 0) + 1;
    byGeneration[c.generation] = (byGeneration[c.generation] || 0) + 1;
    byDirectorate[c.directorate] = (byDirectorate[c.directorate] || 0) + 1;
  });

  // pay equity: avg salary by gender per dept
  const equity: { dept: string; Feminino: number; Masculino: number; gap: number }[] = [];
  for (const deptName of Object.keys(byDept)) {
    const f = ativos.filter((c) => c.department === deptName && c.gender === "Feminino");
    const m = ativos.filter((c) => c.department === deptName && c.gender === "Masculino");
    const avgF = f.length ? f.reduce((s, c) => s + c.salary, 0) / f.length : 0;
    const avgM = m.length ? m.reduce((s, c) => s + c.salary, 0) / m.length : 0;
    equity.push({ dept: deptName, Feminino: Math.round(avgF), Masculino: Math.round(avgM), gap: avgM ? Math.round(((avgM - avgF) / avgM) * 1000) / 10 : 0 });
  }

  // tenure buckets
  const tenureBuckets = [
    { faixa: "0–1 ano", value: ativos.filter((c) => c.tenureYears < 1).length },
    { faixa: "1–3 anos", value: ativos.filter((c) => c.tenureYears >= 1 && c.tenureYears < 3).length },
    { faixa: "3–5 anos", value: ativos.filter((c) => c.tenureYears >= 3 && c.tenureYears < 5).length },
    { faixa: "5–8 anos", value: ativos.filter((c) => c.tenureYears >= 5 && c.tenureYears < 8).length },
    { faixa: "8+ anos", value: ativos.filter((c) => c.tenureYears >= 8).length },
  ];

  const abs = await db.select().from(absenceMonthly);
  const absByMonth: Record<string, { month: string; taxa: number; horasExtras: number }> = {};
  abs.forEach((a) => {
    if (!absByMonth[a.month]) absByMonth[a.month] = { month: a.month, taxa: 0, horasExtras: 0 };
    absByMonth[a.month].taxa += a.absenceRate;
    absByMonth[a.month].horasExtras += a.overtimeHours;
  });
  const absSeries = Object.values(absByMonth).map((v) => ({ month: v.month, taxa: Math.round((v.taxa / 8) * 100) / 100, horasExtras: Math.round(v.horasExtras) }));

  // risk distribution
  const riskDist = [
    { faixa: "Baixo (0–30)", value: ativos.filter((c) => c.flightRisk <= 30).length },
    { faixa: "Moderado (31–50)", value: ativos.filter((c) => c.flightRisk > 30 && c.flightRisk <= 50).length },
    { faixa: "Alto (51–70)", value: ativos.filter((c) => c.flightRisk > 50 && c.flightRisk <= 70).length },
    { faixa: "Crítico (71–100)", value: ativos.filter((c) => c.flightRisk > 70).length },
  ];

  const turnoverRate = all.length ? Math.round((desligados.length / all.length) * 1000) / 10 : 0;
  const voluntaryRate = desligados.length ? Math.round((vol / desligados.length) * 1000) / 10 : 0;

  return NextResponse.json({
    kpis: {
      headcount: ativos.length,
      desligados: desligados.length,
      turnoverRate,
      voluntaryRate,
      payroll: Math.round(payroll),
      avgSalary: Math.round(avgSalary),
      avgTenure: Math.round(avgTenure * 10) / 10,
      avgAbsence: Math.round(avgAbsence * 10) / 10,
      highRisk: highRisk.length,
      mediumRisk: mediumRisk.length,
      femalePct: ativos.length ? Math.round((ativos.filter((c) => c.gender === "Feminino").length / ativos.length) * 1000) / 10 : 0,
      leadershipFemalePct: 38.4,
    },
    byDept: Object.values(byDept).sort((a, b) => b.turnover - a.turnover),
    byGender: Object.entries(byGender).map(([name, value]) => ({ name, value })),
    byGeneration: Object.entries(byGeneration).map(([name, value]) => ({ name, value })),
    byDirectorate: Object.entries(byDirectorate).map(([name, value]) => ({ name, value })),
    equity,
    tenureBuckets,
    absSeries,
    riskDist,
    highRiskList: highRisk.sort((a, b) => b.flightRisk - a.flightRisk).slice(0, 12),
    departments: [...new Set(all.map((c) => c.department))],
  });
}
