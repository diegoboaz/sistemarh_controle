"use client";
import { useEffect, useState } from "react";
import { KpiCard, Card, Badge, fmtBRL, fmtNum } from "@/components/ui";
import { Briefcase, Timer, DollarSign, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, FunnelChart, Funnel, LabelList } from "recharts";
import { StoryBanner, Explain, FunnelExplainer } from "@/components/Leigo";

export default function Recrutamento() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { fetch("/api/vacancies").then((r) => r.json()).then(setData); }, []);
  if (!data) return <div className="p-10 text-center text-slate-500">Carregando funil ATS (Gupy/Kenoby)…</div>;
  const k = data.kpis;

  return (
    <div className="space-y-6">
      <StoryBanner emoji="🎯" title="Como uma vaga vira uma contratação?" story="Imagine um funil de cozinha: entram centenas de candidatos, mas só alguns chegam até o final. Esta página mostra onde as vagas estão travadas e quais estão atrasadas. SLA é só o 'prazo combinado' — se passar, fica em vermelho!" analogy="É como uma fila de castings de filme: 100 pessoas fazem teste, 20 passam para a segunda fase, 5 chegam na final e 1 é contratada." />
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900">Funil de Recrutamento (ATS)</h1>
        <p className="text-sm text-slate-500 mt-1">SLA de vagas, custo por contratação e vagas em atraso — dados sincronizados via API Gupy/Kenoby no ETL das 06:00.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Vagas Abertas" value={fmtNum(k.total)} sub={`${k.open} em andamento`} icon={<Briefcase size={20} />} />
        <KpiCard label="Vagas em Atraso (SLA)" value={fmtNum(k.late)} sub="Acima do prazo contratado" accent="bg-red-50 text-red-700" icon={<AlertCircle size={20} />} />
        <KpiCard label="Tempo Médio de Vaga" value={`${k.avgDays} dias`} sub={`SLA médio: 45 dias • Compliance ${k.slaCompliance}%`} accent="bg-amber-50 text-amber-700" icon={<Timer size={20} />} />
        <KpiCard label="Custo Médio por Contratação" value={fmtBRL(k.avgCost)} sub="Recrutamento + anúncio + horas" icon={<DollarSign size={20} />} />
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <Card title="Funil de Seleção — Conversão" subtitle="Candidatos → Contratações (últimos 90 dias)" className="lg:col-span-2">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip />
                <Funnel dataKey="value" data={data.funnel} isAnimationActive>
                  <LabelList position="right" dataKey="etapa" fill="#0f172a" fontSize={12} />
                  <LabelList position="inside" dataKey="value" fill="#fff" fontSize={12} fontWeight="bold" />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
          <FunnelExplainer funnel={data.funnel} />
          <div className="space-y-1 mt-2">
            {data.funnel.map((f: any, i: number) => {
              const conv = i === 0 ? 100 : Math.round((f.value / data.funnel[0].value) * 1000) / 10;
              return <p key={f.etapa} className="text-xs flex justify-between"><span>{f.etapa}</span><b>{fmtNum(f.value)} • {conv}% do topo</b></p>;
            })}
          </div>
        </Card>

        <Card title="Vagas por Etapa do Processo" subtitle="Onde as vagas estão travadas" className="lg:col-span-3">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byStage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Vagas" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 mt-2">💡 Gargalo em “Entrevista com Gestor” indica agenda de gestores — automação de agendamento via Python reduz 4 dias.</p>
        </Card>
      </div>

      <Card title="Custo e Tempo por Departamento" subtitle="Priorize vagas críticas com maior custo de atraso">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.byDept}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="dept" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="d" />
              <Tooltip formatter={(v: any, n: any) => n === "Custo Médio" ? fmtBRL(Number(v)) : `${v} dias`} />
              <Legend />
              <Bar yAxisId="left" dataKey="custoMedio" name="Custo Médio" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar yAxisId="right" dataKey="diasMedios" name="Dias Médios" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="Vagas em Atraso — Ação Imediata" subtitle="Ordenadas por dias abertos • SLA estourado exige plano com o gestor">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
              <th className="py-2 pr-3">Vaga</th><th className="py-2 pr-3">Departamento</th><th className="py-2 pr-3">Etapa</th><th className="py-2 pr-3">Dias Abertos / SLA</th><th className="py-2 pr-3">Candidatos</th><th className="py-2 pr-3">Recrutador</th><th className="py-2">Status</th>
            </tr></thead>
            <tbody>
              {data.rows.slice(0, 14).map((v: any) => (
                <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 pr-3 font-medium">{v.title}</td>
                  <td className="py-2.5 pr-3">{v.department}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{v.stage}</td>
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2"><span className="font-bold">{v.daysOpen}d</span><span className="text-slate-400">/ {v.slaDays}d</span>
                      <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${v.daysOpen > v.slaDays ? "bg-red-500" : "bg-teal-600"}`} style={{ width: `${Math.min(100, (v.daysOpen / v.slaDays) * 100)}%` }} /></div>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3">{v.candidates} cand. • {v.interviews} entr.</td>
                  <td className="py-2.5 pr-3 text-slate-600">{v.recruiter}</td>
                  <td className="py-2.5"><Badge color={v.status === "Em Atraso" ? "red" : v.status === "Atenção" ? "amber" : "emerald"}>{v.status === "Em Atraso" ? <AlertCircle size={11} /> : <CheckCircle2 size={11} />} {v.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 rounded-xl bg-teal-50 border border-teal-200 p-4 text-sm text-teal-900">
          <b>Automação Python:</b> se uma vaga passar de 80% do SLA, o ETL dispara alerta no Teams para o recrutador e o gestor. Se passar de 100%, entra no relatório executivo do Power BI.
        </div>
      </Card>
    </div>
  );
}
