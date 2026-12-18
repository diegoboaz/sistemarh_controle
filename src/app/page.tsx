"use client";
import { useEffect, useState } from "react";
import { KpiCard, Card, Badge, fmtBRL, fmtNum } from "@/components/ui";
import { Users, UserMinus, Wallet, AlertTriangle, TrendingDown, Clock, CalendarX, Scale } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, PieChart, Pie, Cell, LineChart, Line, ScatterChart, Scatter, ZAxis, ReferenceLine } from "recharts";
import { StoryBanner, Explain, InsightPlayground, Quiz } from "@/components/Leigo";

const COLORS = ["#0f766e", "#f59e0b", "#dc2626", "#2563eb", "#7c3aed", "#0891b2", "#65a30d", "#db2777"];
const DEPT_COLORS: Record<string, string> = { Tecnologia: "#0f766e", Produto: "#0891b2", Vendas: "#f59e0b", Marketing: "#db2777", Financeiro: "#2563eb", Operações: "#65a30d", RH: "#7c3aed", Jurídico: "#64748b" };

export default function Home() {
  const [data, setData] = useState<any>(null);
  const [dept, setDept] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/dashboard?dept=${dept}`).then((r) => r.json()).then((d) => { setData(d); setLoading(false); });
  }, [dept]);

  if (loading || !data) return <div className="p-10 text-center text-slate-500">Carregando dados do Data Warehouse…</div>;
  const k = data.kpis;

  return (
    <div className="space-y-6">
      <StoryBanner emoji="🏢" title="Imagine uma empresa com 400 pessoas…" story="Esta página mostra, em números simples, como está a saúde da equipe: quantas pessoas trabalham aqui, quantas saíram, se estão felizes e quem pode sair em breve. É como o boletim escolar da empresa — só que de pessoas!" analogy="Pense em um time de futebol: você quer saber quantos jogadores tem, quantos se machucaram (faltas), quantos pediram para sair e quem está insatisfeito. Aqui é a mesma coisa, com números." />
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl md:text-3xl font-black text-slate-900">Visão Executiva</h1>
            <Badge color="emerald">● Dados atualizados às 06:00 via ETL Python</Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">Headcount, turnover, absenteísmo e diversidade — a mesma fonte que alimenta o Power BI e o Excel.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500">Departamento</label>
          <select value={dept} onChange={(e) => setDept(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white font-medium">
            <option value="all">Todos</option>
            {data.departments?.map((d: string) => <option key={d} value={d}>{d}</option>)}
          </select>
          <a href={`/api/export?dept=${dept}&type=executivo`} className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-4 py-2 rounded-xl">📥 Excel Executivo</a>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Headcount Ativo" value={fmtNum(k.headcount)} sub={`${fmtNum(k.desligados)} desligados na base`} icon={<Users size={20} />} />
        <KpiCard label="Turnover Acumulado" value={`${k.turnoverRate}%`} sub={`${k.voluntaryRate}% voluntário • ${100 - k.voluntaryRate}% involuntário`} accent="bg-red-50 text-red-700" icon={<TrendingDown size={20} />} />
        <KpiCard label="Massa Salarial / mês" value={fmtBRL(k.payroll)} sub={`Média ${fmtBRL(k.avgSalary)} • Tenure ${k.avgTenure} anos`} accent="bg-amber-50 text-amber-700" icon={<Wallet size={20} />} />
        <KpiCard label="⚠️ Flight Risk Crítico" value={`${k.highRisk} pessoas`} sub={`${k.mediumRisk} em risco moderado (>45%)`} accent="bg-red-50 text-red-700" icon={<AlertTriangle size={20} />} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Absenteísmo Médio" value={`${k.avgAbsence} dias`} sub="Faltas/atestados últimos 12 meses" accent="bg-slate-100 text-slate-700" icon={<CalendarX size={20} />} />
        <KpiCard label="Diversidade — Feminino" value={`${k.femalePct}%`} sub="Liderança: 38,4% (meta 45%)" accent="bg-violet-50 text-violet-700" icon={<Scale size={20} />} />
        <KpiCard label="Tempo Médio de Casa" value={`${k.avgTenure} anos`} sub="Retenção saudável: > 3 anos" icon={<Clock size={20} />} />
        <KpiCard label="Custo de Substituição" value={fmtBRL(k.highRisk * k.avgSalary * 6)} sub="Se os críticos saírem (6× salário)" accent="bg-red-50 text-red-700" icon={<UserMinus size={20} />} />
      </div>

      <Explain title="🤔 O que significam esses números? Clique aqui!">
        <b>Headcount (395):</b> quantas pessoas trabalham aqui agora. <b>Turnover (17,7%):</b> de cada 100 pessoas, quase 18 saíram — é a rotatividade. <b>Massa salarial:</b> quanto a empresa paga por mês. <b>Flight Risk:</b> um 'termômetro' que prevê quem pode pedir demissão. <b>Absenteísmo:</b> faltas e atestados. <b>Diversidade:</b> quantas mulheres (e homens) fazem parte do time. Abra o <b>Glossário Simples</b> no topo para ver cada termo com exemplo!
      </Explain>

      <InsightPlayground data={data} dept={dept} setDept={setDept} />

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-5 gap-4">
        <Card title="Turnover por Departamento" subtitle="Voluntário vs involuntário — clique para filtrar" className="lg:col-span-3">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byDept} onClick={(s: any) => { if (s?.activePayload?.[0]?.payload?.dept) setDept(s.activePayload[0].payload.dept); }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dept" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v: any) => `${v}%`} />
                <Legend />
                <Bar dataKey="turnover" name="Turnover %" radius={[6, 6, 0, 0]}>
                  {data.byDept.map((d: any, i: number) => <Cell key={i} fill={DEPT_COLORS[d.dept] || COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Diversidade & Gerações" subtitle="Composição do headcount ativo" className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-xs font-bold text-slate-500 mb-2">POR GÊNERO</p>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={data.byGender} dataKey="value" nameKey="name" innerRadius={42} outerRadius={62} paddingAngle={3}>
                    {data.byGender.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie><Tooltip /></PieChart>
                </ResponsiveContainer>
              </div>
              {data.byGender.map((g: any) => <p key={g.name} className="text-xs flex justify-between py-0.5"><span>{g.name}</span><b>{g.value}</b></p>)}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 mb-2">POR GERAÇÃO</p>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={data.byGeneration} dataKey="value" nameKey="name" innerRadius={42} outerRadius={62} paddingAngle={3}>
                    {data.byGeneration.map((_: any, i: number) => <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} />)}
                  </Pie><Tooltip /></PieChart>
                </ResponsiveContainer>
              </div>
              {data.byGeneration.map((g: any) => <p key={g.name} className="text-xs flex justify-between py-0.5"><span>{g.name}</span><b>{g.value}</b></p>)}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card title="Absenteísmo & Horas Extras (2025)" subtitle="Taxa média mensal por departamento">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.absSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v: any, n: any) => n === "Taxa %" ? `${v}%` : `${fmtNum(Number(v))}h`} />
                <Legend />
                <Line type="monotone" dataKey="taxa" name="Taxa %" stroke="#dc2626" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="horasExtras" name="Horas Extras" stroke="#f59e0b" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 mt-2">⚠️ Pico em dez/25 correlaciona com horas extras — sinal de burnout em Operações.</p>
        </Card>

        <Card title="Equidade Salarial por Área" subtitle="Salário médio Feminino vs Masculino (gap %)">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.equity} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="dept" tick={{ fontSize: 11 }} width={85} />
                <Tooltip formatter={(v: any) => fmtBRL(v)} />
                <Legend />
                <Bar dataKey="Feminino" fill="#db2777" radius={[0, 4, 4, 0]} />
                <Bar dataKey="Masculino" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {data.equity.map((e: any) => <Badge key={e.dept} color={Math.abs(e.gap) > 8 ? "red" : "emerald"}>{e.dept}: gap {e.gap}%</Badge>)}
          </div>
        </Card>

        <Card title="Distribuição de Tempo de Casa" subtitle="Retenção por faixa de tenure">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.tenureBuckets}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="faixa" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Colaboradores" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 mt-2">Curva em “U”: risco maior nos primeiros 12 meses e após 5 anos sem promoção.</p>
        </Card>
      </div>

      {/* High risk table */}
      <Card title="🚨 Plano de Retenção Urgente — Flight Risk > 70%" subtitle="Gerado pelo modelo Random Forest no ETL • Ação em até 15 dias" action={<a href="/preditivo" className="text-sm font-semibold text-teal-700 hover:underline">Abrir simulador →</a>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
              <th className="py-2 pr-3">Colaborador</th><th className="py-2 pr-3">Departamento</th><th className="py-2 pr-3">Cargo</th><th className="py-2 pr-3">Meses s/ Promoção</th><th className="py-2 pr-3">Performance</th><th className="py-2 pr-3">Risco</th><th className="py-2">Ação Recomendada</th>
            </tr></thead>
            <tbody>
              {data.highRiskList.map((c: any) => (
                <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 pr-3 font-medium">{c.name}<span className="block text-xs text-slate-400">Matr. {c.matricula} • {c.cpfHash}</span></td>
                  <td className="py-2.5 pr-3">{c.department}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{c.role}</td>
                  <td className="py-2.5 pr-3">{c.monthsWithoutPromotion} meses</td>
                  <td className="py-2.5 pr-3">{c.performance}/5</td>
                  <td className="py-2.5 pr-3"><Badge color="red">{c.flightRisk}%</Badge></td>
                  <td className="py-2.5 text-xs text-slate-600">{c.monthsWithoutPromotion > 30 ? "Avaliar promoção + ajuste salarial" : c.performance <= 2 ? "Plano de desenvolvimento + 1:1 semanal" : "Conversa de carreira + bônus de retenção"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Explain title="👆 O que é essa tabela?">
          São as pessoas com 'sinal vermelho' no termômetro de risco. Não é para demitir ninguém — é para <b>conversar antes</b> que a pessoa peça demissão! A coluna 'Ação Recomendada' sugere o que fazer: promoção, conversa de carreira ou plano de desenvolvimento.
        </Explain>
      </Card>

      <Quiz />
    </div>
  );
}
