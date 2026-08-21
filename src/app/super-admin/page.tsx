"use client";

import { useEffect, useState } from "react";
import { fetchTenantsAction, toggleTenantStatusAction } from "../actions/superAdmin";

export default function SuperAdminPage() {
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTenants = async () => {
    setLoading(true);
    const res = await fetchTenantsAction();
    if (res.success) {
      setTenants(res.tenants);
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTenants();
  }, []);

  const handleToggle = async (id: string, currentStatus: boolean) => {
    // Optimistic UI update
    setTenants(prev => prev.map(t => t.id === id ? { ...t, isActive: !currentStatus } : t));
    await toggleTenantStatusAction(id, currentStatus);
  };

  if (loading) return <div className="p-8 text-white">Carregando painel Mestre...</div>;
  if (error) return <div className="p-8 text-red-500 font-bold">{error}</div>;

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center border-b border-gray-800 pb-4 mb-2">
          <h1 className="text-4xl font-serif text-doe">
            Painel Super Admin
          </h1>
          <a href="/api/auth/signout?callbackUrl=/login" className="bg-red-900/50 text-red-200 border border-red-800 px-4 py-2 rounded text-sm font-bold hover:bg-red-800 transition-colors">
            Sair
          </a>
        </div>
        <p className="text-gray-400 mb-8">Gestão de Inadimplência e Uso de Tenants do SaaS.</p>

        <div className="bg-navy border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
          <table className="w-full text-left">
            <thead className="bg-black/50 border-b border-gray-800">
              <tr>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase">Empresa (Tenant)</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase text-center">Usuários</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase text-center">Denúncias</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase text-center">Data Cadastro</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase text-right">Status / Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {tenants.map(t => (
                <tr key={t.id} className="hover:bg-black/30 transition-colors">
                  <td className="p-4">
                    <p className="font-bold text-gray-200">{t.name}</p>
                    <p className="text-[10px] text-gray-500 font-mono">{t.id}</p>
                  </td>
                  <td className="p-4 text-center font-mono text-gray-300">{t._count.users}</td>
                  <td className="p-4 text-center font-mono text-gray-300">{t._count.reports}</td>
                  <td className="p-4 text-center text-sm text-gray-400">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-4">
                      {t.isActive ? (
                        <span className="px-2 py-1 bg-green-900/30 text-green-400 text-xs font-bold rounded border border-green-800">Ativo</span>
                      ) : (
                        <span className="px-2 py-1 bg-red-900/30 text-red-400 text-xs font-bold rounded border border-red-800">Suspenso</span>
                      )}
                      
                      <button 
                        onClick={() => handleToggle(t.id, t.isActive)}
                        className={`text-xs font-bold px-3 py-1 rounded border transition-colors ${
                          t.isActive 
                            ? "border-red-900 text-red-500 hover:bg-red-900/50" 
                            : "border-green-900 text-green-500 hover:bg-green-900/50"
                        }`}
                      >
                        {t.isActive ? "BLOQUEAR" : "REATIVAR"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {tenants.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">Nenhuma empresa cadastrada.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
