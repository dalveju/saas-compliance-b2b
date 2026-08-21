"use client";

import { useEffect, useState } from "react";
import { fetchAdminReportsAction, updateReportStatusAction } from "../../../../app/actions/adminReports";

const COLUMNS = ["NOVA", "EM_ANALISE", "AGUARDANDO_RESPOSTA", "CONCLUIDA"];

export default function AdminReportsKanban() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    const res = await fetchAdminReportsAction();
    if (res.success) setReports(res.reports);
    setLoading(false);
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleStatusChange = async (reportId: string, newStatus: string) => {
    // Optimistic UI update
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: newStatus } : r));
    await updateReportStatusAction(reportId, newStatus);
  };

  if (loading) return <div className="p-8 text-white">Carregando Denúncias...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-serif text-doe mb-2">Comitê de Ética</h1>
      <p className="text-gray-400 mb-8">Gerenciamento e Apuração de Denúncias Criptografadas</p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {COLUMNS.map(col => {
          const colReports = reports.filter(r => r.status === col);
          return (
            <div key={col} className="bg-navy border border-gray-800 rounded-lg p-4 flex flex-col h-[75vh]">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 pb-2 border-b border-gray-800">
                {col.replace("_", " ")} ({colReports.length})
              </h2>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {colReports.map(report => (
                  <div key={report.id} className="bg-black/60 border border-gray-700 rounded p-4 hover:border-doe/50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-doe font-mono text-xs font-bold">{report.protocol}</span>
                      <span className="text-gray-500 text-[10px]">{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-gray-300 font-bold mb-2 uppercase">{report.category}</p>
                    <p className="text-sm text-gray-400 mb-4 line-clamp-3">
                      "{report.description}"
                    </p>
                    
                    <div className="flex justify-between items-center border-t border-gray-800 pt-3">
                      <span className="text-xs text-gray-500">
                        {report.isAnonymous ? "Anônimo" : report.reporterName}
                      </span>
                      
                      <select 
                        className="bg-black text-xs text-gray-300 border border-gray-700 rounded outline-none p-1"
                        value={report.status}
                        onChange={(e) => handleStatusChange(report.id, e.target.value)}
                      >
                        {COLUMNS.map(c => <option key={c} value={c}>Mover: {c}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
                {colReports.length === 0 && (
                  <div className="text-center text-gray-600 text-xs py-10 border border-dashed border-gray-800 rounded">
                    Nenhum ticket
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
