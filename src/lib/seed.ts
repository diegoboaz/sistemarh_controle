import { db } from "@/db";
import { collaborators, vacancies, pipelineRuns, absenceMonthly } from "@/db/schema";
import { sql } from "drizzle-orm";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DEPARTMENTS: Record<string, string> = {
  Tecnologia: "Produto & Tecnologia",
  Produto: "Produto & Tecnologia",
  Vendas: "Comercial",
  Marketing: "Comercial",
  Financeiro: "Operações & Finanças",
  Operações: "Operações & Finanças",
  RH: "Pessoas",
  Jurídico: "Pessoas",
};

const ROLES: Record<string, string[]> = {
  Tecnologia: ["Engenheiro de Software Sênior", "Engenheiro de Software Pleno", "DevOps Engineer", "QA Sênior", "Tech Lead"],
  Produto: ["Product Manager", "Product Designer", "Analista de Produto"],
  Vendas: ["Executivo de Contas Enterprise", "SDR", "Gerente de Vendas", "Customer Success"],
  Marketing: ["Analista de Marketing", "Growth Specialist", "Brand Manager"],
  Financeiro: ["Analista Financeiro", "Controller", "Analista de FP&A"],
  Operações: ["Analista de Operações", "Coordenador de Logística", "Especialista de Processos"],
  RH: ["Analista de RH", "HRBP", "Analista de Remuneração", "Recrutador Sênior"],
  Jurídico: ["Advogado Trabalhista", "Paralegal", "Compliance Analyst"],
};

const FIRST = ["Ana","Bruno","Carla","Diego","Eduardo","Fernanda","Gabriel","Helena","Igor","Juliana","Karen","Lucas","Mariana","Nicolas","Patrícia","Rafael","Sofia","Thiago","Vanessa","Yuri","Beatriz","Caio","Larissa","Marcos","Natália","Otávio","Paula","Renata","Sérgio","Tatiane","Victor","Aline","Felipe","Camila","André","Daniela","Gustavo","Isabela","Leonardo","Mônica"];
const LAST = ["Silva","Santos","Oliveira","Souza","Pereira","Costa","Rodrigues","Almeida","Nascimento","Lima","Araújo","Fernandes","Carvalho","Gomes","Martins","Rocha","Ribeiro","Alves","Monteiro","Mendes","Barros","Freitas","Batista","Cavalcanti","Moreira","Teixeira","Cardoso","Correia","Pinto","Dias"];

function generation(age: number) {
  if (age >= 18 && age <= 27) return "Gen Z";
  if (age <= 43) return "Millennials";
  if (age <= 59) return "Gen X";
  return "Boomers";
}

function hashCpf(matricula: string) {
  let h = 0;
  for (let i = 0; i < matricula.length; i++) h = (h * 31 + matricula.charCodeAt(i)) >>> 0;
  return "sha256:" + h.toString(16).padStart(8, "0") + "…" + (h % 997).toString(16);
}

export function computeRisk(months: number, performance: number, distance: number, salaryGapPct: number, tenure: number, rand: number) {
  const base = months * 0.95 + (5 - performance) * 6 + distance * 0.4 + Math.max(0, salaryGapPct) * 0.6 + (tenure < 1 ? 6 : tenure < 2 ? 3 : 0) + rand * 10 - 6;
  return Math.round(Math.min(98, Math.max(3, base)));
}

let seeding: Promise<void> | null = null;

export async function ensureSeeded() {
  if (seeding) return seeding;
  seeding = (async () => {
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(collaborators);
    if (count > 0) return;

    const rnd = mulberry32(42);
    const depts = Object.keys(DEPARTMENTS);
    const rows: (typeof collaborators.$inferInsert)[] = [];

    for (let i = 0; i < 480; i++) {
      const dept = depts[Math.floor(rnd() * depts.length)];
      const roles = ROLES[dept];
      const role = roles[Math.floor(rnd() * roles.length)];
      const age = 21 + Math.floor(rnd() * 38);
      const gender = rnd() < 0.48 ? "Feminino" : rnd() < 0.96 ? "Masculino" : "Não-Binário";
      const baseSalary = 3800 + rnd() * 14000;
      const marketSalary = baseSalary * (0.88 + rnd() * 0.3);
      const salary = Math.round(baseSalary);
      const tenureYears = Math.round((0.3 + rnd() * 9.5) * 10) / 10;
      const months = 2 + Math.floor(rnd() * 46);
      const performance = 1 + Math.floor(rnd() * 5);
      const distance = Math.round((2 + rnd() * 32) * 10) / 10;
      const salaryGap = ((marketSalary - salary) / marketSalary) * 100;
      const flightRisk = computeRisk(months, performance, distance, salaryGap, tenureYears, rnd());
      const isOff = rnd() < 0.16;
      const hireYear = 2025 - Math.floor(tenureYears);
      const hireDate = `${hireYear}-${String(1 + Math.floor(rnd() * 12)).padStart(2, "0")}-${String(1 + Math.floor(rnd() * 28)).padStart(2, "0")}`;
      const matricula = String(1001 + i);
      rows.push({
        matricula,
        name: `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`,
        department: dept,
        directorate: DEPARTMENTS[dept],
        role,
        gender,
        age,
        salary,
        marketSalary: Math.round(marketSalary),
        hireDate,
        tenureYears,
        monthsWithoutPromotion: months,
        status: isOff ? "Desligado" : "Ativo",
        terminationType: isOff ? (rnd() < 0.62 ? "Voluntário" : "Involuntário") : null,
        performance,
        distanceKm: distance,
        generation: generation(age),
        flightRisk,
        cpfHash: hashCpf(matricula),
        manager: `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`,
        absenceDays: Math.floor(rnd() * 14),
        overtimeHours: Math.round(rnd() * 60 * 10) / 10,
      });
    }
    await db.insert(collaborators).values(rows);

    const titles = ["Engenheiro de Software Sênior","Product Manager","Executivo de Contas","Analista de Dados","HRBP","Analista Financeiro","Designer de Produto","SDR","Tech Lead","Customer Success"];
    const stages = ["Triagem","Entrevista Técnica","Entrevista com Gestor","Proposta","Contratação"];
    const vacRows = [];
    for (let i = 0; i < 36; i++) {
      const dept = depts[Math.floor(rnd() * depts.length)];
      const sla = 30 + Math.floor(rnd() * 30);
      const daysOpen = 5 + Math.floor(rnd() * 65);
      vacRows.push({
        title: titles[Math.floor(rnd() * titles.length)],
        department: dept,
        stage: stages[Math.floor(rnd() * stages.length)],
        daysOpen,
        slaDays: sla,
        costPerHire: Math.round(4500 + rnd() * 18000),
        recruiter: `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`,
        status: daysOpen > sla ? "Em Atraso" : daysOpen > sla * 0.75 ? "Atenção" : "No Prazo",
        candidates: 8 + Math.floor(rnd() * 60),
        interviews: 2 + Math.floor(rnd() * 12),
      });
    }
    await db.insert(vacancies).values(vacRows);

    const months = ["jan/25","fev/25","mar/25","abr/25","mai/25","jun/25","jul/25","ago/25","set/25","out/25","nov/25","dez/25"];
    const absRows = [];
    for (const m of months) {
      for (const dept of depts) {
        absRows.push({
          month: m,
          department: dept,
          absenceRate: Math.round((1.2 + rnd() * 3.8) * 100) / 100,
          overtimeHours: Math.round((800 + rnd() * 2200) * 10) / 10,
          headcount: 35 + Math.floor(rnd() * 45),
        });
      }
    }
    await db.insert(absenceMonthly).values(absRows);

    const sources = ["Gupy API (Vagas)","TOTVS Folha (Colaboradores)","Ponto Eletrônico","Pesquisa de Clima (SharePoint)","Kenoby ATS","SAP SucessFactors"];
    const runs = [];
    for (let i = 0; i < 18; i++) {
      const src = sources[i % sources.length];
      const ok = rnd() > 0.12;
      runs.push({
        source: src,
        status: ok ? "Sucesso" : "Falha — retry agendado",
        records: ok ? 120 + Math.floor(rnd() * 900) : 0,
        durationSec: Math.round((18 + rnd() * 140) * 10) / 10,
        log: ok ? "Extract → Transform (LGPD hash) → Load PostgreSQL ✓" : "Timeout na API — fila de retry às 06:30",
        startedAt: new Date(Date.now() - i * 1000 * 60 * 60 * 26),
        finishedAt: new Date(Date.now() - i * 1000 * 60 * 60 * 26 + 60000),
      });
    }
    await db.insert(pipelineRuns).values(runs);
  })();
  return seeding;
}
