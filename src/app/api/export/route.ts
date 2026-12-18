import { db } from "@/db";
import { collaborators } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const dept = req.nextUrl.searchParams.get("dept");
  const type = req.nextUrl.searchParams.get("type") || "executivo";

  const rows = dept && dept !== "all"
    ? await db.select().from(collaborators).where(eq(collaborators.department, dept))
    : await db.select().from(collaborators);

  const ativos = rows.filter((c) => c.status === "Ativo");
  const highRisk = ativos.filter((c) => c.flightRisk > 70);
  const desligados = rows.filter((c) => c.status === "Desligado");

  const wb = new ExcelJS.Workbook();
  wb.creator = "People Analytics Hub — Pipeline Python ETL";
  wb.created = new Date();

  const headerFill: ExcelJS.Fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F766E" } };
  const headerFont = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 } as ExcelJS.Font;
  const titleFont = { bold: true, size: 14, color: { argb: "FF0F172A" } } as ExcelJS.Font;

  function styleSheet(ws: ExcelJS.Worksheet, title: string, subtitle: string) {
    ws.getRow(1).values = [title];
    ws.getRow(1).font = titleFont;
    ws.getRow(2).values = [subtitle];
    ws.getRow(2).font = { italic: true, size: 9, color: { argb: "FF64748B" } };
    ws.getRow(3).values = [`Gerado em: ${new Date().toLocaleString("pt-BR")} • Fonte: PostgreSQL via Pipeline ETL (06:00) • LGPD: CPF anonimizado via hash`];
    ws.getRow(3).font = { size: 8, color: { argb: "FF64748B" } };
    ws.views = [{ state: "frozen", ySplit: 5 }];
  }

  function addTable(ws: ExcelJS.Worksheet, startRow: number, headers: string[], data: (string | number)[][]) {
    const headerRow = ws.getRow(startRow);
    headers.forEach((h, i) => { headerRow.getCell(i + 1).value = h; headerRow.getCell(i + 1).fill = headerFill; headerRow.getCell(i + 1).font = headerFont; headerRow.getCell(i + 1).alignment = { horizontal: "center" }; });
    data.forEach((r, ri) => {
      const row = ws.getRow(startRow + 1 + ri);
      r.forEach((v, ci) => { row.getCell(ci + 1).value = v; });
      if (ri % 2 === 1) row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
    });
    ws.autoFilter = { from: { row: startRow, column: 1 }, to: { row: startRow, column: headers.length } };
    headers.forEach((_, i) => { ws.getColumn(i + 1).width = 18; });
    ws.getColumn(2).width = 32;
  }

  // Sheet 1: Ativos
  const ws1 = wb.addWorksheet("Ativos");
  styleSheet(ws1, "Base de Colaboradores Ativos — HRBP", "Dados tratados pelo ETL Python • Pronto para Power Query (Atualizar Tudo)");
  addTable(ws1, 5,
    ["Matrícula", "Nome", "Departamento", "Cargo", "Gênero", "Idade", "Salário (R$)", "Salário Mercado", "Gap %", "Tempo de Casa (anos)", "Meses s/ Promoção", "Performance (1-5)", "Distância (km)", "Geração", "Risco Turnover %", "CPF (LGPD hash)", "Gestor", "Faltas (12m)"],
    ativos.map((c) => [c.matricula, c.name, c.department, c.role, c.gender, c.age, c.salary, c.marketSalary, Math.round(((c.marketSalary - c.salary) / c.marketSalary) * 1000) / 10, c.tenureYears, c.monthsWithoutPromotion, c.performance, c.distanceKm, c.generation, c.flightRisk, c.cpfHash, c.manager, c.absenceDays])
  );

  // Sheet 2: Plano de Retenção
  const ws2 = wb.addWorksheet("Plano_Retencao_Urgente");
  styleSheet(ws2, "Plano de Retenção Urgente — Flight Risk > 70%", "Colaboradores em zona crítica • Ação recomendada em até 15 dias");
  addTable(ws2, 5,
    ["Matrícula", "Nome", "Departamento", "Cargo", "Salário", "Meses s/ Promoção", "Performance", "Risco %", "Ação Recomendada", "Prazo"],
    highRisk.map((c) => [c.matricula, c.name, c.department, c.role, c.salary, c.monthsWithoutPromotion, c.performance, c.flightRisk, c.monthsWithoutPromotion > 30 ? "Avaliar promoção + ajuste salarial" : c.performance <= 2 ? "Plano de desenvolvimento + 1:1 semanal" : "Conversa de carreira + bônus de retenção", "15 dias"])
  );

  // Sheet 3: Turnover
  const ws3 = wb.addWorksheet("Turnover");
  styleSheet(ws3, "Desligamentos — Turnover Voluntário vs Involuntário", "Base para Power BI (modelo estrela) e análise de causas");
  addTable(ws3, 5,
    ["Matrícula", "Nome", "Departamento", "Cargo", "Tipo de Desligamento", "Tempo de Casa", "Performance", "Risco no Desligamento %"],
    desligados.map((c) => [c.matricula, c.name, c.department, c.role, c.terminationType || "—", c.tenureYears, c.performance, c.flightRisk])
  );

  // Sheet 4: Dicionário
  const ws4 = wb.addWorksheet("Dicionario_Dados");
  styleSheet(ws4, "Dicionário de Dados — Governança", "Definições para Excel, Power BI e auditoria LGPD");
  addTable(ws4, 5, ["Campo", "Definição", "Origem", "Atualização"], [
    ["flightRisk", "Probabilidade de pedido de demissão (Random Forest) — 0 a 100", "Modelo ML no ETL Python", "Diária 06:00"],
    ["cpfHash", "CPF anonimizado via hash SHA-256 (LGPD)", "ETL Python — views anonimizadas", "Diária 06:00"],
    ["tenureYears", "Tempo de casa em anos (data admissão → hoje)", "TOTVS Folha", "Diária 06:00"],
    ["monthsWithoutPromotion", "Meses desde última promoção", "TOTVS / Avaliação", "Diária 06:00"],
    ["salaryGap", "Diferença salarial vs mercado (Pesquisa Salarial)", "Remuneração — Excel Power Query", "Mensal"],
    ["absenceDays", "Dias de falta/atestado últimos 12 meses", "Ponto eletrônico", "Diária 06:00"],
  ]);

  // Sheet 5: Resumo executivo if requested
  if (type === "executivo") {
    const ws5 = wb.addWorksheet("Resumo_Executivo");
    styleSheet(ws5, "Resumo Executivo — Visão Diretoria", "Mesmos números do Power BI (fonte única: PostgreSQL)");
    const payroll = ativos.reduce((s, c) => s + c.salary, 0);
    addTable(ws5, 5, ["Indicador", "Valor", "Observação"], [
      ["Headcount Ativo", ativos.length, "Colaboradores com status Ativo"],
      ["Desligados (base)", desligados.length, "Turnover acumulado da base"],
      ["Taxa de Turnover", rows.length ? Math.round((desligados.length / rows.length) * 1000) / 10 + "%" : "0%", "Desligados / Total"],
      ["Massa Salarial Mensal", "R$ " + payroll.toLocaleString("pt-BR"), "Soma salários ativos"],
      ["Salário Médio", "R$ " + Math.round(payroll / Math.max(1, ativos.length)).toLocaleString("pt-BR"), "Média ativos"],
      ["Flight Risk Crítico (>70%)", highRisk.length, "Ação imediata de retenção"],
      ["% Feminino", ativos.length ? Math.round((ativos.filter((c) => c.gender === "Feminino").length / ativos.length) * 1000) / 10 + "%" : "0%", "Diversidade"],
    ]);
  }

  const buffer = await wb.xlsx.writeBuffer();
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="relatorio_hrbp_${dept && dept !== "all" ? dept.toLowerCase().replace(/\s/g, "_") : "geral"}.xlsx"`,
    },
  });
}
