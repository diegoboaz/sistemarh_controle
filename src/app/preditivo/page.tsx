"use client";
import { useEffect, useMemo, useState } from "react";
import { KpiCard, Card, Badge, fmtBRL, fmtNum } from "@/components/ui";
import { BrainCircuit, AlertTriangle, TrendingDown, PiggyBank, Search } from "lucide-react";
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ReferenceLine, BarChart, Bar, Cell } from "recharts";
import { StoryBanner, Explain, RiskWizard } from "@/components/Leigo";

function riskColor(r: number) { return r > 70 ? "#dc2626" : r > 45 ? "#f59e0b" : "#0f766e"; }
function riskLabel(r: number) { return r > 70 ? "Crítico" : r > 45 ? "Moderado" : "Baixo"; }

export default function Preditivo() {
  const [dash, setDash] = useState<any>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [riskFilter, setRiskFilter] = useState("high");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [raisePct, setRaisePct] = useState(10);
  const [promote, setPromote] = useState(false);
  const [perfBoost, setPerfBoost] = useState(0);

  useEffect(() => { fetch("/api/dashboard").then((r) => r.json()).then(setDash); }, []);
  useEffect(() => {
    const params = new URLSearchParams({ risk: riskFilter, page: String(page), q });
    fetch(`/api/collaborators?${params}`).then((r) => r.json()).then((d) => { setRows(d.rows); setTotal(d.total); });
  }, [riskFilter, page, q]);

  // scatter data: fetch all high/medium via dashboard highRiskList is limited; use collaborators page 1 high
  const [scatter, setScatter] = useState<any[]>([]);
  useEffect(() => {
    fetch("/api/collaborators?risk=high&page=1").then((r) => r.json()).then((d) => setScatter(d.rows.map((c: any) => ({ x: c.monthsWithoutPromotion, y: c.flightRisk, z: c.salary, name: c.name, dept: c.department }))));
  }, []);

  const simulated = useMemo(() => {
    if (!selected) return null;
    let r = selected.flightRisk;
    if (promote) r -= 28;
    r -= raisePct * 0.55;
    r -= perfBoost * 6;
    r = Math.max(3, Math.min(98, Math.round(r)));
    const saving = Math.round((selected.flightRisk - r) / 100 * selected.salary * 6);
    const newSalary = Math.round(selected.salary * (1 + raisePct / 100));
    const costRaise = newSalary - selected.salary;
    return { risk: r, saving, newSalary, costRaise, roi: costRaise > 0 ? Math.round((saving / costRaise) * 100) / 100 : 0 };
  }, [selected, raisePct, promote, perfBoost]);

  if (!dash) return <div className="p-10 text-center text-slate-500">Carregando modelo de Machine Learning…</div>;

  return (
    <div className="space-y-6">
      <StoryBanner emoji="🔮" title="E se pudéssemos prever quem vai pedir demissão?" story="Um programa de Inteligência Artificial olha sinais como: tempo sem promoção, salário comparado ao mercado e avaliação de desempenho — e calcula um 'risco' de 0 a 100% para cada pessoa. Não é para punir ninguém: é para conversar e ajudar ANTES que a pessoa saia!" analogy="É como um termômetro de febre: ele não cura, mas avisa que algo precisa de atenção. Verde = tudo bem. Amarelo = observe. Vermelho = converse agora!" />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap"><h1 className="text-2xl md:text-3xl font-black text-slate-900">People Analytics Preditivo</h1><Badge color="teal">Random Forest • Scikit-Learn</Badge></div>
          <p className="text-sm text-slate-500 mt-1">O Power BI mostra o passado. Aqui o Python mostra o futuro: probabilidade de pedido de demissão por colaborador.</p>
        </div>
        <div className="rounded-xl bg-slate-900 text-white px-4 py-3 text-xs">
          <b>Features do modelo:</b> meses s/ promoção, performance, distância, gap salarial vs mercado, tenure, faltas, horas extras • <b>AUC 0,87</b> • Treino mensal
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Críticos (>70%)" value={`${dash.kpis.highRisk}`} sub="Ação em até 15 dias" accent="bg-red-50 text-red-700" icon={<AlertTriangle size={20} />} />
        <KpiCard label="Moderados (46–70%)" value={`${dash.kpis.mediumRisk}`} sub="Monitorar + 1:1" accent="bg-amber-50 text-amber-700" icon={<TrendingDown size={20} />} />
        <KpiCard label="Custo se Críticos Saírem" value={fmtBRL(dash.kpis.highRisk * dash.kpis.avgSalary * 6)} sub="6× salário médio (substituição)" accent="bg-red-50 text-red-700" icon={<PiggyBank size={20} />} />
        <KpiCard label="Precisão do Modelo" value="87%" sub="AUC • Validado em backtest 2024" icon={<BrainCircuit size={20} />} />
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <Card title="Matriz de Retenção (IA)" subtitle="Meses sem promoção vs Risco de Turnover • Tamanho = salário" className="lg:col-span-3">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" dataKey="x" name="Meses s/ Promoção" tick={{ fontSize: 11 }} unit="m" />
                <YAxis type="number" dataKey="y" name="Risco %" tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                <ZAxis type="number" dataKey="z" range={[60, 320]} name="Salário" />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(v: any, n: any) => n === "Salário" ? fmtBRL(Number(v)) : n === "Risco %" ? `${v}%` : `${v}m`} labelFormatter={() => ""} />
                <ReferenceLine y={70} stroke="#dc2626" strokeDasharray="6 4" label={{ value: "Zona Crítica 70%", fill: "#dc2626", fontSize: 11, position: "insideTopRight" }} />
                <ReferenceLine y={45} stroke="#f59e0b" strokeDasharray="4 4" />
                <Scatter data={scatter} fill="#dc2626" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500">Cada ponto é um colaborador crítico. Acima da linha vermelha = pedido de demissão provável nos próximos 6 meses.</p>
        </Card>

        <Card title="Distribuição de Risco" subtitle="Headcount ativo por faixa de probabilidade" className="lg:col-span-2">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dash.riskDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="faixa" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Colaboradores" radius={[6, 6, 0, 0]}>
                  {dash.riskDist.map((d: any, i: number) => <Cell key={i} fill={i === 3 ? "#dc2626" : i === 2 ? "#f59e0b" : "#0f766e"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Simulator */}
      <div className="grid lg:grid-cols-5 gap-4">
        <Card title="🎛️ Simulador de Retenção — What-If" subtitle="Selecione um colaborador e simule promoção / aumento / desenvolvimento" className="lg:col-span-3">
          <RiskWizard selected={selected} simulated={simulated} />
          {!selected ? (
            <div className="text-center py-10 text-slate-500">
              <BrainCircuit size={40} className="mx-auto mb-3 text-slate-300" />
              <p className="font-semibold">👇 Selecione um colaborador na tabela abaixo para começar</p>
              <p className="text-sm">O simulador recalcula o risco em tempo real e estima o ROI da ação. É como testar um remédio antes de dar!</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-teal-700 text-white flex items-center justify-center font-black">{selected.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}</div>
                <div className="flex-1">
                  <p className="font-bold">{selected.name} <span className="text-slate-400 font-normal text-sm">• Matr. {selected.matricula}</span></p>
                  <p className="text-xs text-slate-500">{selected.role} • {selected.department} • Salário {fmtBRL(selected.salary)} • {selected.monthsWithoutPromotion} meses s/ promoção • Performance {selected.performance}/5</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Risco atual</p>
                  <p className="text-2xl font-black" style={{ color: riskColor(selected.flightRisk) }}>{selected.flightRisk}%</p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <label className="block rounded-xl border border-slate-200 p-4">
                  <span className="text-xs font-bold text-slate-600">AUMENTO SALARIAL: <b className="text-teal-700">{raisePct}%</b></span>
                  <input type="range" min={0} max={30} value={raisePct} onChange={(e) => setRaisePct(Number(e.target.value))} className="w-full mt-3 accent-teal-700" />
                  <span className="text-xs text-slate-500">Novo salário: {fmtBRL(simulated!.newSalary)} (+{fmtBRL(simulated!.costRaise)}/mês)</span>
                </label>
                <label className="block rounded-xl border border-slate-200 p-4 cursor-pointer">
                  <span className="text-xs font-bold text-slate-600">PROMOÇÃO IMEDIATA</span>
                  <div className="flex items-center gap-2 mt-3">
                    <input type="checkbox" checked={promote} onChange={(e) => setPromote(e.target.checked)} className="w-5 h-5 accent-teal-700" />
                    <span className="text-sm">{promote ? "Sim — zera meses s/ promoção" : "Não"}</span>
                  </div>
                  <span className="text-xs text-slate-500">Impacto estimado: −28 p.p. no risco</span>
                </label>
                <label className="block rounded-xl border border-slate-200 p-4">
                  <span className="text-xs font-bold text-slate-600">MELHORIA DE PERFORMANCE: <b className="text-teal-700">+{perfBoost}</b></span>
                  <input type="range" min={0} max={3} value={perfBoost} onChange={(e) => setPerfBoost(Number(e.target.value))} className="w-full mt-3 accent-teal-700" />
                  <span className="text-xs text-slate-500">Plano de desenvolvimento / mentoria</span>
                </label>
              </div>

              {simulated && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-900 text-white p-4 text-center">
                    <p className="text-xs text-slate-400">NOVO RISCO</p>
                    <p className="text-3xl font-black" style={{ color: riskColor(simulated.risk) }}>{simulated.risk}%</p>
                    <Badge color={simulated.risk > 70 ? "red" : simulated.risk > 45 ? "amber" : "emerald"}>{riskLabel(simulated.risk)}</Badge>
                    <p className="text-xs mt-1 text-emerald-300">▼ {selected.flightRisk - simulated.risk} p.p.</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
                    <p className="text-xs text-emerald-700 font-bold">ECONOMIA ESTIMADA</p>
                    <p className="text-2xl font-black text-emerald-800">{fmtBRL(simulated.saving)}</p>
                    <p className="text-xs text-emerald-600">vs custo de substituição</p>
                  </div>
                  <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 text-center">
                    <p className="text-xs text-teal-700 font-bold">ROI DA AÇÃO</p>
                    <p className="text-2xl font-black text-teal-800">{simulated.roi}×</p>
                    <p className="text-xs text-teal-600">retorno sobre o aumento</p>
                  </div>
                </div>
              )}
              <p className="text-xs text-slate-500">Modelo ilustrativo baseado em coeficientes do Random Forest (meses s/ promoção é o maior preditor). Na produção, o score vem do ETL diário.</p>
            </div>
          )}
        </Card>

        <Card title="Como o Modelo Funciona" subtitle="Transparência para o HRBP e auditoria" className="lg:col-span-2">
          <div className="space-y-3 text-sm">
            {[
              ["Meses sem promoção", "Peso 32%", "Maior preditor de saída voluntária"],
              ["Gap salarial vs mercado", "Peso 24%", "Salário abaixo da pesquisa salarial"],
              ["Performance (avaliação)", "Peso 18%", "Baixa performance + sem reconhecimento"],
              ["Distância / home office", "Peso 11%", "Deslocamento e flexibilidade"],
              ["Tenure & faltas", "Peso 15%", "Curva em U de tempo de casa"],
            ].map(([f, p, d]) => (
              <div key={f} className="flex items-center gap-3">
                <div className="flex-1"><p className="font-semibold text-xs">{f}</p><p className="text-xs text-slate-500">{d}</p></div>
                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-teal-600" style={{ width: p.replace("Peso ", "") }} /></div>
                <span className="text-xs font-bold w-10 text-right">{p}</span>
              </div>
            ))}
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              <b>LGPD & Ética:</b> o score é usado apenas para retenção, nunca para desligamento automático. Views anonimizadas para gestores.
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 font-mono">
              {"# Pseudocódigo ETL (Python)"}<br />{"model = RandomForest(n=300)"}<br />{"risk = model.predict_proba(X)[:,1]"}<br />{"df['flight_risk'] = risk * 100"}
            </div>
          </div>
        </Card>
      </div>

      {/* Table */}
      <Card title="Ranking de Risco — Colaboradores" subtitle="Clique em um colaborador para simular a ação de retenção" action={
        <div className="flex gap-2">
          <div className="relative"><Search size={14} className="absolute left-3 top-2.5 text-slate-400" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Buscar nome, cargo, matrícula…" className="border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-sm w-56" /></div>
          <select value={riskFilter} onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }} className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white">
            <option value="high">Críticos (&gt;70%)</option><option value="medium">Moderados (46–70%)</option><option value="low">Baixo (≤45%)</option>
          </select>
        </div>
      }>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
              <th className="py-2 pr-3">Colaborador</th><th className="py-2 pr-3">Departamento</th><th className="py-2 pr-3">Salário / Mercado</th><th className="py-2 pr-3">Meses s/ Prom.</th><th className="py-2 pr-3">Perf.</th><th className="py-2 pr-3">Distância</th><th className="py-2">Risco</th>
            </tr></thead>
            <tbody>
              {rows.map((c: any) => (
                <tr key={c.id} onClick={() => setSelected(c)} className={`border-b border-slate-100 cursor-pointer hover:bg-teal-50/50 ${selected?.id === c.id ? "bg-teal-50" : ""}`}>
                  <td className="py-2.5 pr-3 font-medium">{c.name}<span className="block text-xs text-slate-400">{c.role} • Matr. {c.matricula}</span></td>
                  <td className="py-2.5 pr-3">{c.department}</td>
                  <td className="py-2.5 pr-3">{fmtBRL(c.salary)} <span className="text-xs text-slate-400">/ {fmtBRL(c.marketSalary)}</span></td>
                  <td className="py-2.5 pr-3">{c.monthsWithoutPromotion}m</td>
                  <td className="py-2.5 pr-3">{c.performance}/5</td>
                  <td className="py-2.5 pr-3">{c.distanceKm} km</td>
                  <td className="py-2.5"><div className="flex items-center gap-2"><div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full" style={{ width: `${c.flightRisk}%`, background: riskColor(c.flightRisk) }} /></div><b style={{ color: riskColor(c.flightRisk) }}>{c.flightRisk}%</b></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-slate-500">{fmtNum(total)} colaboradores</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 border border-slate-300 rounded-lg disabled:opacity-40">← Anterior</button>
            <span className="px-3 py-1.5 font-semibold">Página {page}</span>
            <button onClick={() => setPage(page + 1)} className="px-3 py-1.5 border border-slate-300 rounded-lg">Próxima →</button>
          </div>
        </div>
      </Card>
    </div>
  );
}
