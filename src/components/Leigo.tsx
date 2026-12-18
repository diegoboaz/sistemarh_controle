"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { X, BookOpen, GraduationCap, Lightbulb, ChevronRight, ChevronLeft, Play, RotateCcw, CheckCircle2, HelpCircle, Sparkles, MousePointerClick, Eye, EyeOff } from "lucide-react";

// ---------- Contexto Modo Leigo ----------
const LeigoCtx = createContext<{ leigo: boolean; toggle: () => void }>({ leigo: true, toggle: () => {} });
export const useLeigo = () => useContext(LeigoCtx);

export function LeigoProvider({ children }: { children: ReactNode }) {
  const [leigo, setLeigo] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem("modo-leigo");
    if (saved !== null) setLeigo(saved === "1");
  }, []);
  const toggle = () => { const n = !leigo; setLeigo(n); localStorage.setItem("modo-leigo", n ? "1" : "0"); };
  return <LeigoCtx.Provider value={{ leigo, toggle }}>{children}</LeigoCtx.Provider>;
}

// ---------- Banner de História ----------
export function StoryBanner({ emoji, title, story, analogy }: { emoji: string; title: string; story: string; analogy?: string }) {
  const { leigo } = useLeigo();
  if (!leigo) return null;
  return (
    <div className="rounded-2xl bg-teal-700 text-white p-5 md:p-6 shadow-md">
      <div className="flex gap-4">
        <span className="text-4xl shrink-0">{emoji}</span>
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-200">💡 Modo Leigo — Entenda em 30 segundos</p>
          <h2 className="font-black text-lg md:text-xl mt-1">{title}</h2>
          <p className="text-sm text-teal-50 mt-2 leading-relaxed">{story}</p>
          {analogy && <p className="mt-3 text-xs bg-white/10 border border-white/20 rounded-xl px-3 py-2">🏠 <b>Imagine assim:</b> {analogy}</p>}
        </div>
      </div>
    </div>
  );
}

// ---------- Explicação expansível ----------
export function Explain({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { leigo } = useLeigo();
  if (!leigo) return null;
  return (
    <div className="mt-2">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
        {open ? <EyeOff size={12} /> : <Eye size={12} />} {open ? "Ocultar explicação" : title}
      </button>
      {open && <div className="mt-2 text-xs leading-relaxed bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900">{children}</div>}
    </div>
  );
}

// ---------- Glossário ----------
const GLOSSARIO = [
  { termo: "Headcount", simples: "Quantas pessoas trabalham na empresa agora.", exemplo: "Se a empresa tem 395 pessoas ativas, o headcount é 395." },
  { termo: "Turnover", simples: "Quantas pessoas saíram em um período. É como a 'rotatividade' de um restaurante.", exemplo: "Turnover de 17% = de cada 100 pessoas, 17 saíram." },
  { termo: "Turnover Voluntário", simples: "A pessoa pediu demissão porque quis.", exemplo: "Foi para outra empresa, mudou de cidade, etc." },
  { termo: "Turnover Involuntário", simples: "A empresa desligou a pessoa.", exemplo: "Corte de custos, desempenho, fim de contrato." },
  { termo: "Absenteísmo", simples: "Faltas e atestados. Mede quantos dias as pessoas não trabalharam.", exemplo: "Média de 6,6 dias por ano = quase 1 dia a cada 2 meses." },
  { termo: "Massa Salarial", simples: "Quanto a empresa gasta por mês só com salários.", exemplo: "R$ 4,4 milhões/mês = soma de todos os salários." },
  { termo: "Flight Risk (Risco de Saída)", simples: "Um 'termômetro' que prevê quem pode pedir demissão nos próximos meses.", exemplo: "Risco 85% = sinal vermelho, precisa conversar urgente." },
  { termo: "SLA de Vaga", simples: "Prazo combinado para preencher uma vaga. Ex: 45 dias.", exemplo: "Vaga aberta há 69 dias com SLA 34 = está em atraso!" },
  { termo: "Custo por Contratação", simples: "Quanto custa contratar alguém (anúncios, horas do recrutador, etc).", exemplo: "R$ 11 mil em média por contratação." },
  { termo: "ETL / Pipeline", simples: "Um robô que todo dia às 6h junta dados de vários sistemas, limpa e organiza.", exemplo: "É como separar o lixo reciclável: junta tudo e organiza." },
  { termo: "LGPD", simples: "Lei que protege dados pessoais. CPF e salário são sensíveis.", exemplo: "Aqui o CPF vira um código secreto (hash) no relatório." },
  { termo: "Power Query", simples: "Um botão mágico no Excel/Power BI que atualiza os dados sozinho.", exemplo: "Você clica em 'Atualizar Tudo' e pronto, sem copiar e colar." },
  { termo: "Tenure (Tempo de Casa)", simples: "Há quanto tempo a pessoa trabalha na empresa.", exemplo: "Tenure médio de 5 anos = equipe experiente." },
  { termo: "Equidade Salarial", simples: "Pessoas com mesma função ganhando salários parecidos, sem diferença por gênero.", exemplo: "Gap de 5% = mulheres ganham 5% menos em média." },
  { termo: "Funil de Recrutamento", simples: "Como um funil de cozinha: entram muitos candidatos, saem poucos contratados.", exemplo: "100 candidatos → 10 entrevistas → 1 contratação." },
];

export function GlossaryButton() {
  const [open, setOpen] = useState(false);
  const [busca, setBusca] = useState("");
  const filtrados = GLOSSARIO.filter((g) => g.termo.toLowerCase().includes(busca.toLowerCase()) || g.simples.toLowerCase().includes(busca.toLowerCase()));
  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-xs font-bold bg-white border border-slate-300 hover:border-teal-600 hover:text-teal-700 px-3 py-2 rounded-xl transition">
        <BookOpen size={14} /> Glossário Simples
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-teal-700 text-white">
              <div><h3 className="font-black text-lg">📖 Glossário em Linguagem Simples</h3><p className="text-xs text-teal-100">Sem jargão. Clique em um termo para entender.</p></div>
              <button onClick={() => setOpen(false)} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"><X size={16} /></button>
            </div>
            <div className="p-4 border-b border-slate-100">
              <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="🔍 Buscar um termo… ex: turnover, SLA, LGPD" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" />
            </div>
            <div className="overflow-y-auto p-4 space-y-2">
              {filtrados.map((g) => <GlossaryItem key={g.termo} {...g} />)}
              {filtrados.length === 0 && <p className="text-center text-slate-500 text-sm py-8">Nenhum termo encontrado. Tente outra palavra!</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function GlossaryItem({ termo, simples, exemplo }: { termo: string; simples: string; exemplo: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left rounded-xl border border-slate-200 hover:border-teal-400 p-3 transition bg-white">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm">{termo}</span>
        <ChevronRight size={16} className={`text-slate-400 transition ${open ? "rotate-90" : ""}`} />
      </div>
      <p className="text-sm text-slate-600 mt-1">{simples}</p>
      {open && <p className="text-xs bg-teal-50 border border-teal-200 rounded-lg px-3 py-2 mt-2 text-teal-900">💡 <b>Exemplo:</b> {exemplo}</p>}
    </button>
  );
}

// ---------- Tour Guiado ----------
const TOUR = [
  { emoji: "👋", titulo: "Bem-vindo ao People Analytics!", texto: "Este é um painel que mostra como as pessoas estão na empresa — quem está feliz, quem pode sair, onde estão as vagas. É como um 'raio-x' da equipe, feito com dados.", dica: "Navegue pelas abas no menu lateral." },
  { emoji: "📊", titulo: "Visão Executiva = o resumo da empresa", texto: "Aqui você vê os números principais: quantas pessoas trabalham, quantas saíram, quanto custa a folha. Pense nisso como o placar de um jogo.", dica: "Clique em 'O que significa?' em cada número para entender." },
  { emoji: "🎯", titulo: "Recrutamento = o funil de vagas", texto: "Mostra como as vagas são preenchidas: muitos candidatos entram, poucos são contratados. Se uma vaga passa do prazo (SLA), ela fica em vermelho.", dica: "Visite a aba 'Funil de Recrutamento'." },
  { emoji: "🔮", titulo: "Preditivo = prever quem pode sair", texto: "Um programa de computador (Inteligência Artificial) calcula o 'risco' de cada pessoa pedir demissão. É como um termômetro: verde = tranquilo, vermelho = precisa conversar.", dica: "Teste o simulador na aba 'Preditivo'." },
  { emoji: "🔗", titulo: "Integrações = Excel e Power BI conectados", texto: "Os dados são organizados todo dia às 6h por um robô (Python). Depois, o Excel e o Power BI só precisam clicar em 'Atualizar' — sem copiar e colar manual.", dica: "Baixe o Excel de exemplo na aba 'Integrações'." },
  { emoji: "🎓", titulo: "Pronto para explorar!", texto: "Use o Glossário Simples e o Modo Leigo sempre que tiver dúvida. Todos os números têm explicação em linguagem comum. Boa exploração!", dica: "Clique em 'Entendi!' para começar." },
];

export function TourButton() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(true);
  useEffect(() => { setSeen(localStorage.getItem("tour-visto") === "1"); }, []);
  const start = () => { setOpen(true); setStep(0); };
  const finish = () => { setOpen(false); localStorage.setItem("tour-visto", "1"); setSeen(true); };
  const t = TOUR[step];
  return (
    <>
      <button onClick={start} className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition ${seen ? "bg-white border border-slate-300 hover:border-teal-600 hover:text-teal-700" : "bg-amber-400 text-slate-900 animate-pulse"}`}>
        <GraduationCap size={14} /> Tour Guiado {!seen && "• Novo!"}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={finish}>
          <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl text-center" onClick={(e) => e.stopPropagation()}>
            <span className="text-6xl">{t.emoji}</span>
            <h3 className="font-black text-xl mt-4">{t.titulo}</h3>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">{t.texto}</p>
            <p className="text-xs bg-teal-50 border border-teal-200 rounded-xl px-3 py-2 mt-4 text-teal-900">👉 {t.dica}</p>
            <div className="flex justify-center gap-1.5 mt-5">
              {TOUR.map((_, i) => <span key={i} className={`w-2.5 h-2.5 rounded-full ${i === step ? "bg-teal-600" : "bg-slate-200"}`} />)}
            </div>
            <div className="flex gap-2 mt-5">
              {step > 0 && <button onClick={() => setStep(step - 1)} className="flex-1 border border-slate-300 rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1"><ChevronLeft size={16} /> Voltar</button>}
              {step < TOUR.length - 1 ? (
                <button onClick={() => setStep(step + 1)} className="flex-1 bg-teal-700 text-white rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-1">Próximo <ChevronRight size={16} /></button>
              ) : (
                <button onClick={finish} className="flex-1 bg-teal-700 text-white rounded-xl py-2.5 text-sm font-bold">Entendi! Vamos explorar 🎉</button>
              )}
            </div>
            <button onClick={finish} className="text-xs text-slate-400 mt-3 hover:underline">Pular tour</button>
          </div>
        </div>
      )}
    </>
  );
}

// ---------- Barra de ações global ----------
export function TopActions() {
  const { leigo, toggle } = useLeigo();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <TourButton />
      <GlossaryButton />
      <button onClick={toggle} className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border transition ${leigo ? "bg-teal-700 text-white border-teal-700" : "bg-white border-slate-300 text-slate-600"}`}>
        <Lightbulb size={14} /> Modo Leigo: {leigo ? "LIGADO" : "DESLIGADO"}
      </button>
    </div>
  );
}

// ---------- Playground Interativo de Insights ----------
export function InsightPlayground({ data, dept, setDept }: { data: any; dept: string; setDept: (d: string) => void }) {
  const { leigo } = useLeigo();
  const [pergunta, setPergunta] = useState(0);
  if (!leigo || !data) return null;
  const k = data.kpis;
  const pior = [...data.byDept].sort((a: any, b: any) => b.turnover - a.turnover)[0];
  const melhor = [...data.byDept].sort((a: any, b: any) => a.turnover - b.turnover)[0];
  const nomeDept = dept === "all" ? "toda a empresa" : `o departamento de ${dept}`;
  const perguntas = [
    {
      q: "🤔 Quantas pessoas saíram?",
      a: `De cada 100 pessoas em ${nomeDept}, cerca de ${k.turnoverRate} saíram. Isso é o turnover. ${k.voluntaryRate}% delas pediram demissão (voluntário) e o resto foi desligamento pela empresa.`,
      emoji: "🚪",
    },
    {
      q: "😟 Quem pode sair em breve?",
      a: `${k.highRisk} pessoas estão em 'sinal vermelho' (risco acima de 70%). Se elas saírem, a empresa gastaria cerca de R$ ${(k.highRisk * k.avgSalary * 6 / 1000000).toFixed(1)} milhões só para contratar substitutos. Por isso conversamos com elas antes!`,
      emoji: "🔮",
    },
    {
      q: "🏆 Qual área retém melhor?",
      a: `${melhor.dept} é a área que menos perde pessoas (turnover de ${melhor.turnover}%). Já ${pior.dept} é a que mais perde (${pior.turnover}%). Vale investigar o que está diferente lá.`,
      emoji: "🏆",
    },
    {
      q: "💰 Quanto custa a equipe?",
      a: `A folha custa R$ ${(k.payroll / 1000000).toFixed(1)} milhões por mês. Em média, cada pessoa ganha R$ ${k.avgSalary.toLocaleString("pt-BR")} e fica ${k.avgTenure} anos na empresa.`,
      emoji: "💰",
    },
  ];
  const p = perguntas[pergunta];
  return (
    <div className="rounded-2xl border-2 border-teal-200 bg-teal-50/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-black text-slate-900 flex items-center gap-2"><Sparkles size={18} className="text-teal-700" /> 🎮 Brinque com os dados — Pergunte e Descubra</h3>
        <select value={dept} onChange={(e) => setDept(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white font-medium">
          <option value="all">Toda a empresa</option>
          {data.departments?.map((d: string) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <p className="text-xs text-slate-500 mt-1">Escolha uma pergunta e veja a resposta em linguagem simples. Depois mude o departamento e compare!</p>
      <div className="flex flex-wrap gap-2 mt-4">
        {perguntas.map((pg, i) => (
          <button key={pg.q} onClick={() => setPergunta(i)} className={`text-xs font-bold px-3 py-2 rounded-full border transition ${pergunta === i ? "bg-teal-700 text-white border-teal-700" : "bg-white border-slate-300 hover:border-teal-500"}`}>{pg.q}</button>
        ))}
      </div>
      <div className="mt-4 bg-white rounded-xl border border-teal-200 p-4 flex gap-3">
        <span className="text-3xl shrink-0">{p.emoji}</span>
        <div>
          <p className="font-bold text-sm">{p.q}</p>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">{p.a}</p>
        </div>
      </div>
      <p className="text-[11px] text-slate-400 mt-3 flex items-center gap-1"><MousePointerClick size={12} /> Dica: clique nas barras dos gráficos para filtrar por departamento!</p>
    </div>
  );
}

// ---------- Quiz Interativo ----------
export function Quiz() {
  const { leigo } = useLeigo();
  const [respostas, setRespostas] = useState<Record<number, number>>({});
  const [mostrar, setMostrar] = useState(false);
  if (!leigo) return null;
  const perguntas = [
    { q: "O que significa 'turnover de 17%'?", opcoes: ["17 pessoas trabalham na empresa", "De cada 100 pessoas, 17 saíram", "A empresa lucrou 17%"], certa: 1, exp: "Turnover = rotatividade. 17% significa que 17 de cada 100 pessoas saíram." },
    { q: "O que é o 'Flight Risk'?", opcoes: ["Um jogo de avião", "Um termômetro que prevê quem pode pedir demissão", "Um tipo de férias"], certa: 1, exp: "É a Inteligência Artificial que calcula a chance de uma pessoa sair." },
    { q: "Para que serve o Excel conectado (Power Query)?", opcoes: ["Para jogar planilhas fora", "Para atualizar os dados com 1 clique, sem copiar e colar", "Para imprimir relatórios"], certa: 1, exp: "Você clica em 'Atualizar Tudo' e os dados fresquinhos aparecem sozinhos." },
  ];
  const acertos = perguntas.filter((p, i) => respostas[i] === p.certa).length;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-black flex items-center gap-2"><HelpCircle size={18} className="text-teal-700" /> 🎓 Teste Rápido — Você Entendeu?</h3>
      <p className="text-xs text-slate-500 mt-1">Responda e veja a explicação na hora. Sem nota, sem pressão!</p>
      <div className="space-y-4 mt-4">
        {perguntas.map((p, i) => (
          <div key={i} className="rounded-xl border border-slate-200 p-4">
            <p className="font-bold text-sm">{i + 1}. {p.q}</p>
            <div className="grid gap-2 mt-2">
              {p.opcoes.map((op, j) => {
                const escolhida = respostas[i] === j;
                const certa = mostrar && j === p.certa;
                const errada = mostrar && escolhida && j !== p.certa;
                return (
                  <button key={j} onClick={() => setRespostas({ ...respostas, [i]: j })} className={`text-left text-sm px-3 py-2 rounded-lg border transition ${certa ? "bg-emerald-50 border-emerald-400 text-emerald-900" : errada ? "bg-red-50 border-red-400 text-red-900" : escolhida ? "bg-teal-50 border-teal-500" : "border-slate-200 hover:border-teal-400"}`}>
                    {String.fromCharCode(65 + j)}) {op} {certa && "✅"} {errada && "❌"}
                  </button>
                );
              })}
            </div>
            {mostrar && respostas[i] !== undefined && <p className="text-xs mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-amber-900">💡 {p.exp}</p>}
          </div>
        ))}
      </div>
      <button onClick={() => setMostrar(true)} disabled={Object.keys(respostas).length < 3} className="mt-4 w-full bg-teal-700 disabled:opacity-40 text-white font-bold py-3 rounded-xl text-sm">
        {Object.keys(respostas).length < 3 ? `Responda às 3 perguntas (${Object.keys(respostas).length}/3)` : "Ver resultado! 🎉"}
      </button>
      {mostrar && (
        <div className="mt-3 text-center rounded-xl bg-teal-50 border border-teal-200 p-4">
          <p className="text-2xl">{acertos === 3 ? "🏆" : acertos === 2 ? "👏" : "💪"}</p>
          <p className="font-black">{acertos} de 3 corretas!</p>
          <p className="text-xs text-slate-600">{acertos === 3 ? "Você entendeu tudo! Agora explore os dashboards com confiança." : "Releia as explicações acima e tente de novo — ou use o Glossário!"}</p>
          <button onClick={() => { setRespostas({}); setMostrar(false); }} className="mt-2 text-xs font-bold text-teal-700 flex items-center gap-1 mx-auto"><RotateCcw size={12} /> Tentar novamente</button>
        </div>
      )}
    </div>
  );
}

// ---------- Simulador do Pipeline (animado) ----------
const ETAPAS = [
  { emoji: "📥", nome: "1. Coletar", simples: "O robô busca dados na Gupy, na folha (TOTVS) e no ponto eletrônico.", tecnico: "requests + pandas" },
  { emoji: "🧹", nome: "2. Limpar", simples: "Organiza nomes de departamentos, corrige textos e junta tudo em uma tabela só.", tecnico: "pandas — padronização" },
  { emoji: "🔒", nome: "3. Proteger (LGPD)", simples: "O CPF de cada pessoa vira um código secreto. Ninguém vê o número real no relatório.", tecnico: "hash SHA-256" },
  { emoji: "🧮", nome: "4. Calcular", simples: "Calcula tempo de casa, geração e o 'risco de saída' de cada pessoa.", tecnico: "tenure + Random Forest" },
  { emoji: "🗄️", nome: "5. Guardar", simples: "Tudo vai para um banco de dados central — a 'fonte única da verdade'.", tecnico: "PostgreSQL via SQLAlchemy" },
  { emoji: "📤", nome: "6. Entregar", simples: "Excel, Power BI e este app leem do mesmo lugar. Todo mundo vê o mesmo número!", tecnico: "Power Query (M)" },
];

export function PipelineSimulator() {
  const { leigo } = useLeigo();
  const [etapa, setEtapa] = useState(-1);
  const [playing, setPlaying] = useState(false);
  if (!leigo) return null;
  const play = () => {
    setPlaying(true); setEtapa(0);
    let i = 0;
    const timer = setInterval(() => {
      i++;
      if (i >= ETAPAS.length) { clearInterval(timer); setPlaying(false); }
      else setEtapa(i);
    }, 1600);
  };
  const reset = () => { setEtapa(-1); setPlaying(false); };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-black flex items-center gap-2">🤖 Veja o Robô Trabalhando — Pipeline em 6 Passos</h3>
        <div className="flex gap-2">
          <button onClick={play} disabled={playing} className="flex items-center gap-1.5 bg-teal-700 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl"><Play size={14} /> {playing ? "Trabalhando…" : "▶ Ver o robô trabalhar"}</button>
          <button onClick={reset} className="flex items-center gap-1.5 border border-slate-300 text-xs font-bold px-3 py-2 rounded-xl"><RotateCcw size={14} /> Reiniciar</button>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 mt-4">
        {ETAPAS.map((e, i) => {
          const ativa = etapa === i;
          const feita = etapa > i;
          return (
            <button key={e.nome} onClick={() => setEtapa(i)} className={`rounded-xl border-2 p-3 text-center transition ${ativa ? "border-teal-600 bg-teal-50 scale-105 shadow-md" : feita ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50 opacity-60"}`}>
              <span className="text-2xl block">{feita && !ativa ? "✅" : e.emoji}</span>
              <p className="font-bold text-xs mt-1">{e.nome}</p>
            </button>
          );
        })}
      </div>
      {etapa >= 0 && (
        <div className="mt-4 bg-teal-700 text-white rounded-xl p-4">
          <p className="font-bold">{ETAPAS[etapa].emoji} {ETAPAS[etapa].nome}</p>
          <p className="text-sm text-teal-50 mt-1">{ETAPAS[etapa].simples}</p>
          <p className="text-[11px] font-mono text-teal-200 mt-2">Tecnicamente: {ETAPAS[etapa].tecnico}</p>
          <div className="flex gap-2 mt-3">
            <button disabled={etapa === 0} onClick={() => setEtapa(etapa - 1)} className="text-xs bg-white/20 px-3 py-1.5 rounded-lg disabled:opacity-40">← Anterior</button>
            <button disabled={etapa === ETAPAS.length - 1} onClick={() => setEtapa(etapa + 1)} className="text-xs bg-white text-teal-800 font-bold px-3 py-1.5 rounded-lg disabled:opacity-40">Próximo passo →</button>
          </div>
        </div>
      )}
      {etapa === ETAPAS.length - 1 && <p className="mt-3 text-center text-sm font-bold text-emerald-700">🎉 Pronto! Todo dia às 6h esse ciclo acontece sozinho. É por isso que os números estão sempre atualizados!</p>}
    </div>
  );
}

// ---------- Funil Explicado ----------
export function FunnelExplainer({ funnel }: { funnel: any[] }) {
  const { leigo } = useLeigo();
  const [sel, setSel] = useState(0);
  if (!leigo) return null;
  const textos = [
    "Muita gente se candidata às vagas. É como a porta de entrada de uma loja.",
    "Os recrutadores conversam com os melhores candidatos. Aqui já filtra bastante!",
    "Só os finalistas chegam até o gestor da área. São poucos, mas muito bons.",
    "A empresa faz uma proposta de salário para quem passou em tudo.",
    "A pessoa aceita e entra para o time! 🎉 É o objetivo de todo o funil.",
  ];
  const f = funnel[sel];
  const pct = sel === 0 ? 100 : Math.round((f.value / funnel[0].value) * 1000) / 10;
  return (
    <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
      <p className="font-bold text-sm flex items-center gap-2"><MousePointerClick size={15} className="text-teal-700" /> Clique em cada etapa do funil para entender</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {funnel.map((et, i) => (
          <button key={et.etapa} onClick={() => setSel(i)} className={`text-xs font-bold px-3 py-2 rounded-full border ${sel === i ? "bg-teal-700 text-white border-teal-700" : "bg-white border-slate-300"}`}>{et.etapa}: {et.value}</button>
        ))}
      </div>
      <div className="mt-3 bg-white rounded-lg border border-teal-200 p-3">
        <p className="text-sm"><b>{f.etapa}:</b> {textos[sel]}</p>
        <p className="text-xs text-slate-500 mt-1">De cada 100 candidatos, apenas <b>{pct}</b> chegam até aqui.</p>
      </div>
    </div>
  );
}

// ---------- Assistente de Risco passo a passo ----------
export function RiskWizard({ selected, simulated }: { selected: any; simulated: any }) {
  const { leigo } = useLeigo();
  const [passo, setPasso] = useState(0);
  if (!leigo || !selected) return null;
  const passos = [
    { titulo: "Passo 1 — Quem é a pessoa?", texto: `${selected.name} trabalha como ${selected.role} em ${selected.department}. Ganha ${selected.salary.toLocaleString("pt-BR")} por mês e está há ${selected.tenureYears} anos na empresa.` },
    { titulo: "Passo 2 — Há quanto tempo sem promoção?", texto: `${selected.monthsWithoutPromotion} meses sem promoção. Quanto mais tempo sem crescer, maior a chance de a pessoa procurar outra empresa. Este é o sinal mais forte do modelo!` },
    { titulo: "Passo 3 — Como está o desempenho?", texto: `A avaliação dela é ${selected.performance} de 5. Quem tem nota baixa e não recebe reconhecimento tende a sair mais.` },
    { titulo: "Passo 4 — O termômetro final", texto: `Juntando tudo, o risco dela é ${selected.flightRisk}%. ${selected.flightRisk > 70 ? "🔴 Sinal vermelho! Precisa conversar e agir em até 15 dias." : selected.flightRisk > 45 ? "🟡 Sinal amarelo. Vale uma conversa de carreira." : "🟢 Sinal verde. Pessoa estável, continue reconhecendo!"}` },
    { titulo: "Passo 5 — O que podemos fazer?", texto: simulated ? `Com as ações que você escolheu (aumento de ${simulated.costRaise.toLocaleString("pt-BR")}/mês), o risco cai para ${simulated.risk}% e economizamos cerca de R$ ${simulated.saving.toLocaleString("pt-BR")} em custo de substituição. ROI de ${simulated.roi}×!` : "Use os controles ao lado para simular: aumento, promoção e desenvolvimento." },
  ];
  const p = passos[passo];
  return (
    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
      <p className="font-black text-sm flex items-center gap-2"><GraduationCap size={16} className="text-amber-700" /> Aprenda passo a passo — como o risco é calculado</p>
      <div className="flex gap-1.5 mt-3">{passos.map((_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i <= passo ? "bg-amber-500" : "bg-amber-200"}`} />)}</div>
      <p className="font-bold text-sm mt-3">{p.titulo}</p>
      <p className="text-sm text-slate-700 mt-1 leading-relaxed">{p.texto}</p>
      <div className="flex gap-2 mt-3">
        <button disabled={passo === 0} onClick={() => setPasso(passo - 1)} className="text-xs font-bold border border-amber-300 bg-white px-3 py-1.5 rounded-lg disabled:opacity-40">← Voltar</button>
        <button disabled={passo === passos.length - 1} onClick={() => setPasso(passo + 1)} className="text-xs font-bold bg-amber-500 text-white px-3 py-1.5 rounded-lg disabled:opacity-40">Próximo passo →</button>
        <span className="text-xs text-slate-500 ml-auto self-center">Passo {passo + 1} de {passos.length}</span>
      </div>
    </div>
  );
}
