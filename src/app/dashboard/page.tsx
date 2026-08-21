"use client";

import { useEffect, useState } from "react";
import { fetchDashboardStatsAction } from "../actions/dashboard";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Link from "next/link";

const COLORS = ['#D4AF37', '#2A2E33'];

export default function DashboardClient() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStatsAction().then(res => {
      if (res.success) setStats(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8 text-white font-sans">Carregando Analytics...</div>;
  if (!stats) return <div className="p-8 text-red-500 font-sans">Erro ao carregar os dados.</div>;

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-serif text-doe mb-2">Painel Executivo</h1>
        <p className="text-gray-400 font-sans">Visão Global de Compliance, Treinamentos e Denúncias</p>
      </div>

      {/* Cards Superiores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><span className="text-6xl">📜</span></div>
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Políticas Assinadas</h3>
          <p className="text-4xl font-mono text-white mb-2">{stats.policies.signed} <span className="text-lg text-gray-500">/ {stats.policies.expected}</span></p>
          <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
            <div className="bg-doe h-full transition-all" style={{ width: `${stats.policies.rate}%` }}></div>
          </div>
        </div>

        <div className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><span className="text-6xl">🎓</span></div>
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">EAD & Certificados</h3>
          <p className="text-4xl font-mono text-white mb-2">{stats.ead.completed} <span className="text-lg text-gray-500">Aprovados</span></p>
          <p className="text-sm text-doe font-bold">{stats.ead.certificates} Certificados Emitidos</p>
        </div>

        <div className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10"><span className="text-6xl">⚖️</span></div>
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Canal de Denúncias</h3>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-4xl font-mono text-white">{stats.reports.open}</p>
              <p className="text-xs text-red-400 font-bold uppercase mt-1">Abertas</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-mono text-gray-400">{stats.reports.closed}</p>
              <p className="text-xs text-gray-500 font-bold uppercase mt-1">Concluídas</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Políticas */}
      <div className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg mt-6 mb-6">
        <h3 className="text-lg font-serif text-doe mb-4">Mural de Políticas</h3>
        <div className="space-y-3">
          {stats.policies.list?.map((policy: any) => (
            <Link 
              key={policy.id} 
              href={`/dashboard/policies/${policy.id}`}
              className="flex justify-between items-center p-4 bg-black/50 border border-gray-800 rounded hover:border-doe/50 transition-colors"
            >
              <div>
                <p className="font-bold text-white">{policy.title} <span className="text-xs text-gray-500">v{policy.version}</span></p>
                <p className="text-sm text-gray-400">Clique para ler o documento e assinar digitalmente.</p>
              </div>
              <div>
                {policy.isSigned ? (
                  <span className="bg-green-900/30 text-green-400 text-xs font-bold px-3 py-1 rounded border border-green-800">Assinado</span>
                ) : (
                  <span className="bg-red-900/30 text-red-400 text-xs font-bold px-3 py-1 rounded border border-red-800">Pendente</span>
                )}
              </div>
            </Link>
          ))}
          {(!stats.policies.list || stats.policies.list.length === 0) && (
            <p className="text-sm text-gray-500">Nenhuma política disponível.</p>
          )}
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-serif text-doe mb-6">Índice de Saúde (Compliance)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.complianceData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {stats.complianceData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #1f2937', color: '#fff' }}
                  itemStyle={{ color: '#D4AF37' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-xs text-gray-400 uppercase tracking-widest mt-2">Volume de Adesão vs Pendências</p>
          {stats.userRole === "GESTOR" && (
            <div className="bg-navy border border-gray-800 p-6 rounded-xl flex flex-col justify-between shadow-lg hover:border-doe/50 transition-colors mt-4">
              <h3 className="text-xl font-bold text-doe mb-2">Comitê de Ética</h3>
              <p className="text-sm text-gray-400 mb-4">Painel de apuração de denúncias e mensagens.</p>
              <Link href="/dashboard/admin/reports" className="w-full bg-doe text-navy font-bold py-2 rounded-lg hover:bg-doe/80 transition-colors text-center">
                Comitê de Ética
              </Link>
            </div>
          )}

          {/* Módulo Super Admin */}
          {stats.userRole === "SUPER_ADMIN" && (
            <div className="bg-navy border border-red-800 p-6 rounded-xl flex flex-col justify-between shadow-lg hover:border-red-500/50 transition-colors mt-4">
              <h3 className="text-xl font-bold text-red-500 mb-2">Sala de Comando</h3>
              <p className="text-sm text-gray-400 mb-4">Gestão Global de Assinaturas e Tenants.</p>
              <Link href="/super-admin" className="w-full bg-red-600 text-white font-bold py-2 rounded-lg hover:bg-red-700 transition-colors text-center">
                Acessar Super Admin
              </Link>
            </div>
          )}
        </div>

        <div className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-serif text-doe mb-6">Fluxo de Denúncias</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.reports.byStatus} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#1f2937' }}
                  contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #1f2937', color: '#fff' }}
                />
                <Bar dataKey="value" fill="#D4AF37" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Acesso aos Módulos */}
      <h3 className="text-xl font-serif text-doe mt-10 mb-4 border-b border-gray-800 pb-2">Acesso Rápido</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {(stats.userRole === "GESTOR" || stats.userRole === "SUPER_ADMIN") && (
          <>
            <Link href="/dashboard/policies/new" className="p-4 bg-black border border-gray-800 rounded hover:border-doe/50 text-center transition-all group">
              <p className="font-bold text-gray-300 group-hover:text-doe">Nova Política</p>
            </Link>
            <Link href="/dashboard/admin/signatures" className="p-4 bg-black border border-gray-800 rounded hover:border-doe/50 text-center transition-all group">
              <p className="font-bold text-gray-300 group-hover:text-doe">Gestão de Assinaturas</p>
            </Link>
            <Link href="/dashboard/admin/billing" className="p-4 bg-black border border-gray-800 rounded hover:border-doe/50 text-center transition-all group">
              <p className="font-bold text-gray-300 group-hover:text-doe">Financeiro / Plano</p>
            </Link>
            <Link href="/dashboard/admin/users" className="p-4 bg-black border border-gray-800 rounded hover:border-doe/50 text-center transition-all group">
              <p className="font-bold text-gray-300 group-hover:text-doe">Gestão de Equipe</p>
            </Link>
          </>
        )}
        <Link href="/dashboard/trainings" className="p-4 bg-black border border-gray-800 rounded hover:border-doe/50 text-center transition-all group">
          <p className="font-bold text-gray-300 group-hover:text-doe">Meus Treinamentos</p>
        </Link>
        <Link href="/dashboard/my-signatures" className="p-4 bg-black border border-gray-800 rounded hover:border-doe/50 text-center transition-all group">
          <p className="font-bold text-gray-300 group-hover:text-doe">Minhas Assinaturas</p>
        </Link>
        {(stats.userRole === "GESTOR" || stats.userRole === "SUPER_ADMIN") && (
          <Link href="/dashboard/admin/trainings" className="p-4 bg-black border border-gray-800 rounded hover:border-doe/50 text-center transition-all group">
            <p className="font-bold text-gray-300 group-hover:text-doe">Gestão EAD</p>
          </Link>
        )}
        <Link href="/dashboard/admin/reports" className="p-4 bg-black border border-doe/30 rounded hover:border-doe text-center transition-all group shadow-[0_0_15px_rgba(212,175,55,0.1)]">
          <p className="font-bold text-doe">Comitê de Ética</p>
        </Link>
      </div>
    </div>
  );
}
