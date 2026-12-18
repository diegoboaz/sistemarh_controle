"use client";
import { useState } from "react";
import { Card, Badge } from "@/components/ui";
import { Database, FileSpreadsheet, BarChart3, BrainCircuit, ArrowRight, CheckCircle2, ShieldCheck, Clock, Users, TrendingUp, MousePointerClick } from "lucide-react";
import { StoryBanner, Quiz } from "@/components/Leigo";

const LAYERS = [
  { n: "1", title: "Fontes de Dados (Extract)", color: "bg-slate-900", items: ["APIs de Recrutamento: Gupy, Kenoby", "Folha/ERP: TOTVS, SAP, ADP", "Pesquisas de Clima: Forms/Excel no SharePoint", "Ponto eletrônico e avaliações de desempenho"], tech: "requests • pandas • APIs REST" },
  { n: "2", title: "ETL e Automação (Python)", color: "bg-teal-700", items: ["Limpeza e padronização de departamentos", "Cálculo de Tenure, gerações e gap salarial", "LGPD: hash de CPF e views anonimizadas", "ML: Random Forest de Flight Risk", "Alertas automáticos (e-mail/Teams) se turnover > 5%"], tech: "pandas • SQLAlchemy • Scikit-Learn • smtplib" },
  { n: "3", title: "Armazenamento (Single Source of Truth)", color: "bg-amber-600", items: ["PostgreSQL / SQL Server / BigQuery", "Tabelas fato e dimensões (modelo estrela)", "Arquivos .parquet e .xlsx limpos no SharePoint", "Dicionário de dados e trilha de auditoria"], tech: "PostgreSQL • Parquet • SharePoint" },
  { n: "4", title: "Consumo e Integração", color: "bg-violet-700", items: ["Este app (Python/Streamlit → Next.js): preditivo e operacional", "Power BI via Power Query: KPIs macro para diretoria", "Excel via Power Query: DP/Remuneração com “Atualizar Tudo”", "Mesmo número em todos os canais"], tech: "Power Query (M) • Excel • Streamlit/Next.js" },
];

const LAYERS_SIMPLE = [
  { emoji: "📥", simples: "Os dados nascem em vários lugares: sistema de vagas, folha de pagamento, ponto eletrônico. É como ingredientes chegando de mercados diferentes.", analogia: "Pense em uma feira: cada barraca vende uma coisa." },
  { emoji: "🧹", simples: "Um programa (Python) junta tudo, limpa, organiza e protege os dados sensíveis. É o 'chef' que prepara tudo.", analogia: "Como lavar e cortar os ingredientes antes de cozinhar." },
  { emoji: "🗄️", simples: "Tudo organizado vai para um banco de dados central. Um lugar só, sem cópias diferentes. Todo mundo lê da mesma fonte.", analogia: "Uma biblioteca única: todos pegam o mesmo livro." },
  { emoji: "📊", simples: "Daí cada um usa do seu jeito: a diretoria vê no Power BI, o DP usa o Excel, e você usa este app. Mas o número é o MESMO em todos!", analogia: "O mesmo bolo, servido em pratos diferentes." },
];

export default function Arquitetura() {
  const [selLayer, setSelLayer] = useState(0);
  return (
    <div className="space-y-6">
      <StoryBanner emoji="🏗️" title="Como os dados viajam até você?" story="Imagine uma viagem em 4 paradas: os dados nascem nos sistemas (vagas, folha), um robô organiza tudo, guarda em um lugar central e entrega para você no Excel, Power BI ou neste app. Clique em cada parada abaixo para entender!" analogy="É como o caminho do leite: vaca → caminhão → fábrica → mercado → sua casa. Cada etapa tem um papel!" />
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900">Arquitetura do Ecossistema de Dados de RH</h1>
        <p className="text-sm text-slate-500 mt-1">Python como motor central — não para substituir Excel ou Power BI, mas para alimentá-los com dados confiáveis.</p>
      </div>

      <div className="rounded-2xl bg-teal-50 border border-teal-200 p-4 flex flex-wrap items-center gap-2">
        <span className="font-black text-sm flex items-center gap-2"><MousePointerClick size={16} className="text-teal-700" /> Clique em cada camada para entender em linguagem simples:</span>
        {LAYERS.map((l, i) => (
          <button key={l.n} onClick={() => setSelLayer(i)} className={`text-xs font-bold px-3 py-2 rounded-full border ${selLayer === i ? "bg-teal-700 text-white border-teal-700" : "bg-white border-slate-300"}`}>{LAYERS_SIMPLE[i].emoji} {l.title.split(" (")[0]}</button>
        ))}
      </div>
      <div className="rounded-2xl bg-white border-2 border-teal-300 p-5 shadow-sm">
        <p className="text-3xl">{LAYERS_SIMPLE[selLayer].emoji} <b>Camada {LAYERS[selLayer].n}: {LAYERS[selLayer].title}</b></p>
        <p className="text-sm text-slate-700 mt-2 leading-relaxed">{LAYERS_SIMPLE[selLayer].simples}</p>
        <p className="text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3 text-amber-900">🏠 <b>Imagine assim:</b> {LAYERS_SIMPLE[selLayer].analogia}</p>
      </div>

      {/* Flow */}
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        {LAYERS.map((l, i) => (
          <div key={l.n} className="relative">
            <button onClick={() => setSelLayer(i)} className={`w-full text-left bg-white rounded-2xl border-2 shadow-sm overflow-hidden h-full transition ${selLayer === i ? "border-teal-600 shadow-lg" : "border-slate-200"}`}>
              <div className={`${l.color} text-white px-5 py-4`}>
                <div className="flex items-center gap-3"><span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-black">{l.n}</span><h3 className="font-bold leading-tight">{l.title}</h3></div>
              </div>
              <div className="p-5">
                <ul className="space-y-2 text-sm text-slate-600">
                  {l.items.map((it) => <li key={it} className="flex gap-2"><CheckCircle2 size={15} className="text-teal-600 shrink-0 mt-0.5" />{it}</li>)}
                </ul>
                <p className="mt-4 text-[11px] font-mono bg-slate-100 rounded-lg px-2 py-1.5 text-slate-600">{l.tech}</p>
              </div>
            </button>
            {i < 3 && <ArrowRight className="hidden xl:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-slate-400" size={20} />}
          </div>
        ))}
      </div>

      {/* Why Power Query */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="Por que Power Query se já temos Python?" subtitle="Governança e Self-Service">
          <div className="space-y-3 text-sm text-slate-600">
            <p>O Python faz o trabalho sujo e pesado (unir 50 planilhas, limpar textos, bater em APIs) e entrega uma <b>Fato_Colaboradores</b> perfeita no banco ou no SharePoint.</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 p-4">
                <BarChart3 className="text-amber-600 mb-2" size={22} />
                <p className="font-bold text-slate-900">No Power BI</p>
                <p className="text-xs mt-1">Power Query conecta no banco, cria <code>dCalendario</code>, mescla metas e carrega o modelo estrela para a diretoria.</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <FileSpreadsheet className="text-emerald-600 mb-2" size={22} />
                <p className="font-bold text-slate-900">No Excel</p>
                <p className="text-xs mt-1">Planilha modelo de Cargos & Salários já conectada na base limpa. Basta abrir e clicar em “Atualizar Tudo”.</p>
              </div>
            </div>
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs text-teal-900"><b>Resultado:</b> o número do Excel é exatamente igual ao do Power BI — fonte única, zero divergência.</div>
          </div>
        </Card>

        <Card title="Orquestração Diária — 06:00" subtitle="Extract → Transform → Load → Alertas">
          <div className="space-y-3">
            {[
              ["06:00", "Airflow / GitHub Actions / Agendador Windows dispara o script Python"],
              ["06:05", "Extract: requests (Gupy) + pandas (planilhas de ponto/absenteísmo)"],
              ["06:20", "Transform: padroniza depts, calcula tenure, categoriza gerações, aplica LGPD (hash)"],
              ["06:35", "Load: SQLAlchemy grava no PostgreSQL + gera .xlsx/.parquet no SharePoint"],
              ["06:40", "ML: Random Forest recalcula Flight Risk para todos os ativos"],
              ["06:45", "Alertas: se turnover > 5% na área, e-mail/Teams ao Gerente de RH com anexo"],
            ].map(([t, d]) => (
              <div key={t} className="flex gap-3 text-sm">
                <span className="font-mono font-bold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg px-2 py-1 h-fit text-xs">{t}</span>
                <p className="text-slate-600">{d}</p>
              </div>
            ))}
            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1"><Clock size={14} /> Duração média: 45 segundos • Retry automático em caso de falha de API</div>
          </div>
        </Card>
      </div>

      {/* Interview defense */}
      <Card title="🎤 Como Defender Este Projeto em uma Entrevista de RH" subtitle="4 pontos que demonstram maturidade analítica">
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { icon: Clock, title: "1. Fim do Trabalho Braçal (Automação)", quote: "“Construí o ETL em Python para que a equipe de RH pare de perder 3 dias por mês fechando indicadores no PROCV e passe a gastar tempo analisando pessoas.”", color: "bg-teal-50 text-teal-700" },
            { icon: Users, title: "2. Respeito às Ferramentas do Usuário (Integração)", quote: "“Sei que o DP prefere Excel e a Diretoria prefere Power BI. O Python prepara o banco e o Power Query consome essa fonte limpa — mesmo número em todos os canais.”", color: "bg-emerald-50 text-emerald-700" },
            { icon: TrendingUp, title: "3. Visão Preditiva (Maturidade Analítica)", quote: "“Usei o app em Python onde o Power BI tem limitações: rodar modelos de Flight Risk e análise de equidade salarial em tempo real.”", color: "bg-violet-50 text-violet-700" },
            { icon: ShieldCheck, title: "4. Segurança e LGPD", quote: "“Como lidamos com dados sensíveis, centralizar o ETL no Python permite criar views anonimizadas antes mesmo do dado chegar ao Power Query ou Power BI.”", color: "bg-amber-50 text-amber-700" },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-slate-200 p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}><c.icon size={20} /></div>
              <p className="font-bold mt-3">{c.title}</p>
              <p className="text-sm text-slate-600 italic mt-2 leading-relaxed">{c.quote}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Stack */}
      <Card title="Stack Tecnológica desta Aplicação" subtitle="Equivalente moderno ao protótipo Streamlit — mesma arquitetura, experiência web completa">
        <div className="grid md:grid-cols-3 gap-3 text-sm">
          {[
            ["Front-end", "Next.js (App Router) + Recharts + Tailwind — dashboards interativos e responsivos"],
            ["Back-end / ETL", "API Routes + Drizzle ORM + PostgreSQL — simula o pipeline Python (pandas/SQLAlchemy)"],
            ["Excel / Power BI", "ExcelJS (exportação formatada) + código Power Query (M) pronto para colar no Power BI"],
            ["Machine Learning", "Flight Risk via Random Forest (coeficientes reproduzidos no simulador what-if)"],
            ["LGPD", "Hash SHA-256 de CPF no ETL, views anonimizadas e controle de acesso por perfil"],
            ["Orquestração", "Pipeline das 06:00 com monitor, retry e alertas automáticos (Teams/e-mail)"],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl bg-slate-50 border border-slate-200 p-4"><p className="font-bold">{t}</p><p className="text-xs text-slate-500 mt-1">{d}</p></div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge color="teal"><Database size={11} /> PostgreSQL — Single Source of Truth</Badge>
          <Badge color="emerald"><BrainCircuit size={11} /> Python ETL + ML</Badge>
          <Badge color="amber"><BarChart3 size={11} /> Power BI via Power Query</Badge>
          <Badge color="slate"><FileSpreadsheet size={11} /> Excel via Power Query</Badge>
        </div>
      </Card>

      <Quiz />
    </div>
  );
}
