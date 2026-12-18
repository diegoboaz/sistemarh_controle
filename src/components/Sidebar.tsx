"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, BrainCircuit, PlugZap, Network, Database, Clock3, ShieldCheck } from "lucide-react";

const NAV = [
  { href: "/", label: "Visão Executiva", icon: LayoutDashboard, desc: "KPIs & Turnover" },
  { href: "/recrutamento", label: "Funil de Recrutamento", icon: Users, desc: "ATS • SLA • Custo" },
  { href: "/preditivo", label: "People Analytics Preditivo", icon: BrainCircuit, desc: "Flight Risk • ML" },
  { href: "/integracoes", label: "Hub de Integrações", icon: PlugZap, desc: "Excel • Power BI • ETL" },
  { href: "/arquitetura", label: "Arquitetura & LGPD", icon: Network, desc: "Ecossistema de dados" },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="hidden lg:flex w-72 shrink-0 flex-col bg-slate-900 text-white min-h-screen sticky top-0 h-screen">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-600 flex items-center justify-center font-black text-lg">PA</div>
          <div>
            <p className="font-bold leading-tight">People Analytics Hub</p>
            <p className="text-xs text-slate-400">Python • Power BI • Excel</p>
          </div>
        </div>
        <div className="mt-5 rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Pipeline ETL ativo</div>
          <p className="text-[11px] text-slate-400 mt-1">Última carga hoje às 06:00 • PostgreSQL • 480 registros</p>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-300"><Clock3 size={12} /> Próxima execução em 18h 42min</div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV.map((item) => {
          const active = path === item.href;
          return (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 transition ${active ? "bg-teal-600 text-white shadow-lg shadow-teal-900/40" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}>
              <item.icon size={20} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold leading-tight">{item.label}</p>
                <p className={`text-[11px] ${active ? "text-teal-100" : "text-slate-500"}`}>{item.desc}</p>
              </div>
              {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="rounded-xl bg-amber-400/10 border border-amber-400/20 p-3">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold"><ShieldCheck size={14} /> LGPD ATIVA</div>
          <p className="text-[11px] text-slate-400 mt-1">CPF mascarado via hash SHA-256 no ETL. Views anonimizadas para Power BI.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400 px-1"><Database size={14} /> Single Source of Truth</div>
        <p className="text-[10px] text-slate-500 px-1">Mesmo número no Excel, Power BI e neste app.</p>
      </div>
    </aside>
  );
}
