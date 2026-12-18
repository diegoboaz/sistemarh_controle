import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { LeigoProvider, TopActions } from "@/components/Leigo";
import Link from "next/link";
import { LayoutDashboard, Users, BrainCircuit, PlugZap, Network } from "lucide-react";

export const metadata: Metadata = {
  title: "People Analytics Hub — Python + Power BI + Excel",
  description: "Ecossistema integrado de People Analytics: ETL Python, Machine Learning de Flight Risk, Power BI e Excel via Power Query.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <LeigoProvider>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex-1 min-w-0 flex flex-col">
            <header className="lg:hidden sticky top-0 z-40 bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
              <span className="font-bold">People Analytics Hub</span>
              <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-full">ETL 06:00 ✓</span>
            </header>
            <nav className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-3 py-2 flex gap-2 overflow-x-auto">
              {[
                { href: "/", label: "Executiva", icon: LayoutDashboard },
                { href: "/recrutamento", label: "Recrutamento", icon: Users },
                { href: "/preditivo", label: "Preditivo", icon: BrainCircuit },
                { href: "/integracoes", label: "Integrações", icon: PlugZap },
                { href: "/arquitetura", label: "Arquitetura", icon: Network },
              ].map((n) => (
                <Link key={n.href} href={n.href} className="flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold px-3 py-2 rounded-full bg-slate-100 text-slate-700">
                  <n.icon size={14} /> {n.label}
                </Link>
              ))}
            </nav>
            <div className="bg-white border-b border-slate-200 px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
              <p className="text-xs text-slate-500"><b className="text-slate-800">Novo por aqui?</b> Faça o tour guiado ou abra o glossário — tudo em linguagem simples 👇</p>
              <TopActions />
            </div>
            <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1500px] w-full mx-auto">{children}</main>
            <footer className="px-6 py-4 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
              People Analytics Hub • Fonte única: PostgreSQL alimentado pelo ETL Python (06:00) • LGPD: CPF anonimizado • Mesmo número no Excel, Power BI e app
            </footer>
          </div>
        </div>
        </LeigoProvider>
      </body>
    </html>
  );
}
