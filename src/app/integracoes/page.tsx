"use client";
import { useEffect, useState } from "react";
import { Card, Badge, fmtNum } from "@/components/ui";
import { FileSpreadsheet, BarChart3, Play, CheckCircle2, XCircle, Database, ShieldCheck, Copy, Check, Download, ExternalLink, RefreshCw } from "lucide-react";
import { StoryBanner, PipelineSimulator, Explain } from "@/components/Leigo";

const SOURCES = [
  { name: "Gupy API", type: "Recrutamento", icon: "🎯", status: "Conectado", records: "36 vagas", freq: "Diária 06:00" },
  { name: "Kenoby ATS", type: "Recrutamento", icon: "📋", status: "Conectado", records: "12 vagas", freq: "Diária 06:00" },
  { name: "TOTVS Folha / ERP", type: "Folha & Colaboradores", icon: "🧾", status: "Conectado", records: "480 colaboradores", freq: "Diária 06:00" },
  { name: "SAP SuccessFactors", type: "Talento", icon: "🏢", status: "Conectado", records: "480 perfis", freq: "Diária 06:00" },
  { name: "Ponto Eletrônico", type: "Absenteísmo", icon: "⏱️", status: "Conectado", records: "96 registros/mês", freq: "Diária 06:00" },
  { name: "SharePoint / Forms", type: "Clima & Pesquisa", icon: "📊", status: "Conectado", records: "412 respostas", freq: "Semanal (seg)" },
];

const M_CODE = `let
    Fonte = PostgreSQL.Database("dw-rh.internal", "people_analytics"),
    FatoColaboradores = Fonte{[Name="fato_colaboradores"]}[Data],
    dCalendario = Fonte{[Name="d_calendario"]}[Data],
    DimDepartamento = Fonte{[Name="dim_departamento"]}[Data],
    ModeloEstrela = Table.NestedJoin(FatoColaboradores, {"department_id"}, DimDepartamento, {"id"}, "Dept", JoinKind.LeftOuter)
in
    ModeloEstrela`;

export default function Integracoes() {
  const [data, setData] = useState<any>(null);
  const [dept, setDept] = useState("all");
  const [copied, setCopied] = useState("");
  const [running, setRunning] = useState(false);
  const [showCpf, setShowCpf] = useState(false);

  const load = () => fetch("/api/pipeline").then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const runPipeline = async () => {
    setRunning(true);
    await fetch("/api/pipeline", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source: "Execução Manual — Dashboard" }) });
    await new Promise((r) => setTimeout(r, 900));
    setRunning(false);
    load();
  };

  const copy = (text: string, key: string) => { navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(""), 2000); };

  if (!data) return <div className="p-10 text-center text-slate-500">Carregando monitor ETL…</div>;

  return (
    <div className="space-y-6">
      <StoryBanner emoji="🤖" title="O robô que organiza tudo às 6h da manhã" story="Todo dia às 6h, um programa (Python) junta dados de vários sistemas — vagas, folha de pagamento, ponto — limpa, protege o CPF das pessoas e guarda tudo em um lugar só. Depois, o Excel e o Power BI só precisam clicar em 'Atualizar'. Sem copiar e colar manual!" analogy="É como uma cozinha profissional: os ingredientes chegam de vários lugares (mercado, horta, padaria), o chef lava, corta e organiza tudo, e aí os pratos saem prontos para cada mesa (Excel, Power BI e este app)." />
      <PipelineSimulator />
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900">Hub de Integrações — Self-Service RH</h1>
        <p className="text-sm text-slate-500 mt-1">O Python faz o trabalho pesado. Excel e Power BI consomem a base limpa via Power Query — sem PROCV manual.</p>
      </div>

      {/* Sources */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SOURCES.map((s) => (
          <div key={s.name} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <span className="text-2xl">{s.icon}</span>
              <Badge color="emerald"><CheckCircle2 size={11} /> {s.status}</Badge>
            </div>
            <p className="font-bold mt-3">{s.name}</p>
            <p className="text-xs text-slate-500">{s.type} • {s.records}</p>
            <p className="text-xs text-slate-400 mt-2">Sincronização: {s.freq} via <code className="bg-slate-100 px-1 rounded">requests</code> / <code className="bg-slate-100 px-1 rounded">pandas</code></p>
          </div>
        ))}
      </div>

      {/* ETL Monitor */}
      <Card title="Monitor do Pipeline ETL — Orquestrado às 06:00" subtitle="Apache Airflow / GitHub Actions / Agendador Windows • Extract → Transform (LGPD) → Load PostgreSQL" action={
        <button onClick={runPipeline} disabled={running} className="flex items-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-xl">
          {running ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />} {running ? "Executando…" : "Executar Agora"}
        </button>
      }>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center"><p className="text-2xl font-black">{data.successRate}%</p><p className="text-xs text-slate-500">Taxa de sucesso</p></div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center"><p className="text-2xl font-black">{fmtNum(data.totalRecords)}</p><p className="text-xs text-slate-500">Registros processados</p></div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center"><p className="text-2xl font-black">{data.avgDuration}s</p><p className="text-xs text-slate-500">Duração média</p></div>
        </div>
        <div className="overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200"><th className="py-2 pr-3">Fonte</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Registros</th><th className="py-2 pr-3">Duração</th><th className="py-2 pr-3">Início</th><th className="py-2">Log</th></tr></thead>
            <tbody>
              {data.runs.map((r: any) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="py-2 pr-3 font-medium">{r.source}</td>
                  <td className="py-2 pr-3"><Badge color={r.status === "Sucesso" ? "emerald" : "red"}>{r.status === "Sucesso" ? <CheckCircle2 size={11} /> : <XCircle size={11} />} {r.status}</Badge></td>
                  <td className="py-2 pr-3">{fmtNum(r.records)}</td>
                  <td className="py-2 pr-3">{r.durationSec}s</td>
                  <td className="py-2 pr-3 text-slate-500 text-xs">{new Date(r.startedAt).toLocaleString("pt-BR")}</td>
                  <td className="py-2 text-xs text-slate-500">{r.log}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          <b>Automação extra:</b> se o turnover de uma área passar de 5% no mês, o Python dispara e-mail automático (<code>smtplib</code>) e alerta no Teams para o Gerente de RH com relatório em anexo.
        </div>
      </Card>

      {/* Excel + Power BI */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="📊 Integração Excel / Power Query" subtitle="Para Remuneração e DP — basta clicar em “Atualizar Tudo”">
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
              <b>Como funciona:</b> o Python entrega a <code>Fato_Colaboradores</code> limpa no PostgreSQL/SharePoint. A planilha modelo de Cargos & Salários já vem conectada via Power Query — sem baixar relatório da folha.
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500">Departamento</label>
              <select value={dept} onChange={(e) => setDept(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white flex-1">
                <option value="all">Todos os departamentos</option>
                {["Tecnologia", "Produto", "Vendas", "Marketing", "Financeiro", "Operações", "RH", "Jurídico"].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a href={`/api/export?dept=${dept}&type=executivo`} className="flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm px-4 py-3 rounded-xl"><Download size={16} /> Relatório Executivo (.xlsx)</a>
              <a href={`/api/export?dept=${dept}&type=retencao`} className="flex items-center justify-center gap-2 bg-white border-2 border-emerald-700 text-emerald-800 font-semibold text-sm px-4 py-3 rounded-xl"><FileSpreadsheet size={16} /> Plano de Retenção</a>
            </div>
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-900 text-white px-3 py-2 flex items-center justify-between text-xs"><span>Abas do arquivo gerado</span><Badge color="teal">5 abas formatadas</Badge></div>
              <ul className="text-sm divide-y divide-slate-100">
                {["Ativos — base completa com gap salarial e risco", "Plano_Retencao_Urgente — Flight Risk > 70% com ação recomendada", "Turnover — voluntário vs involuntário", "Dicionario_Dados — governança e definições", "Resumo_Executivo — mesmos números do Power BI"].map((a) => <li key={a} className="px-3 py-2 flex gap-2"><CheckCircle2 size={14} className="text-emerald-600 mt-0.5 shrink-0" />{a}</li>)}
              </ul>
            </div>
            <p className="text-xs text-slate-500">Cores corporativas, filtros automáticos, cabeçalho congelado e fonte única — pronto para levar a uma reunião de diretoria.</p>
          </div>
        </Card>

        <Card title="⚡ Visão Diretoria — Power BI" subtitle="Modelo estrela conectado ao Data Warehouse alimentado pelo Python">
          <div className="space-y-4">
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
              <b>Governança + Self-Service:</b> o Python une 50 planilhas e bate em APIs; o Power Query no Power BI conecta no banco, cria <code>dCalendario</code>, mescla metas e carrega o modelo estrela.
            </div>
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center">
              <BarChart3 size={36} className="mx-auto text-slate-400" />
              <p className="font-bold mt-2">Dashboard Executivo — Power BI Service</p>
              <p className="text-xs text-slate-500 mt-1">Em produção, este painel é embarcado via iframe ou link corporativo.<br />Aqui você vê a prévia com os mesmos dados:</p>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="bg-white rounded-lg border border-slate-200 p-2"><p className="font-black text-teal-700">408</p><p className="text-[10px] text-slate-500">Headcount</p></div>
                <div className="bg-white rounded-lg border border-slate-200 p-2"><p className="font-black text-red-600">16,0%</p><p className="text-[10px] text-slate-500">Turnover</p></div>
                <div className="bg-white rounded-lg border border-slate-200 p-2"><p className="font-black text-amber-600">2,8%</p><p className="text-[10px] text-slate-500">Absenteísmo</p></div>
              </div>
              <a href="https://app.powerbi.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-4 text-sm font-semibold text-teal-700 hover:underline">Abrir no Power BI Service <ExternalLink size={14} /></a>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-slate-600">CÓDIGO POWER QUERY (M) — COPIE PARA O POWER BI</p>
                <button onClick={() => copy(M_CODE, "m")} className="flex items-center gap-1 text-xs font-semibold text-teal-700 border border-teal-200 px-2 py-1 rounded-lg">{copied === "m" ? <Check size={12} /> : <Copy size={12} />} {copied === "m" ? "Copiado!" : "Copiar"}</button>
              </div>
              <pre className="bg-slate-900 text-emerald-300 text-[11px] rounded-xl p-4 overflow-x-auto leading-relaxed">{M_CODE}</pre>
            </div>
          </div>
        </Card>
      </div>

      {/* LGPD */}
      <Card title="🔒 LGPD na Prática — Anonimização no ETL" subtitle="CPF mascarado via hash antes de chegar ao Excel/Power BI • Views com acesso por perfil">
        <div className="grid lg:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold">Amostra: CPF original vs hash</p>
              <button onClick={() => setShowCpf(!showCpf)} className="text-xs font-semibold border border-slate-300 px-3 py-1.5 rounded-lg">{showCpf ? "Ocultar originais" : "Mostrar originais (auditoria)"}</button>
            </div>
            <div className="space-y-2">
              {data.sample.map((c: any, i: number) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                  <span className="font-medium">{c.name}</span>
                  <span className="font-mono text-xs">{showCpf ? `***.${String(100 + i * 37)}.${String(200 + i * 13)}-**` : c.cpfHash}</span>
                  <Badge color={showCpf ? "amber" : "emerald"}>{showCpf ? "Auditoria" : "Anonimizado"}</Badge>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="font-bold flex items-center gap-2"><ShieldCheck size={16} className="text-teal-700" /> Regras aplicadas no Python</p>
              <ul className="mt-2 space-y-1.5 text-slate-600 text-xs leading-relaxed">
                <li>• <b>Hash SHA-256</b> em CPF, RG e endereço — irreversível para quem não tem acesso</li>
                <li>• <b>Views anonimizadas</b> para Power BI (sem salário nominal, só faixa)</li>
                <li>• <b>Controle de acesso</b> por perfil: HRBP vê sua diretoria, DP vê folha, Diretoria vê agregado</li>
                <li>• <b>Trilha de auditoria</b>: quem exportou, quando e qual filtro (log do ETL)</li>
                <li>• <b>Retenção</b>: dados brutos 90 dias, agregados 5 anos</li>
              </ul>
            </div>
            <div className="rounded-xl bg-slate-900 text-white p-4">
              <p className="text-xs font-bold text-slate-400">PIPELINE PYTHON (RESUMO)</p>
              <pre className="text-[11px] mt-2 text-emerald-300 leading-relaxed">{`# 06:00 — Airflow / GitHub Actions
gupy = requests.get(API_GUPY)
folha = pd.read_excel("totvs.xlsx")
df = cruzar(gupy, folha, ponto)
df["cpf_hash"] = df["cpf"].apply(sha256)
df["tenure"] = (hoje - df["admissao"]).dt.days/365
df["flight_risk"] = model.predict(df)
df.to_sql("fato_colaboradores", engine)`}</pre>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
