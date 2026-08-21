"use client";

import { useEffect, useState } from "react";
import { fetchAdminTrainingsAction } from "@/app/actions/listTrainings";
import { deleteTrainingAction } from "@/app/actions/createTraining";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminTrainingsPage() {
  const [trainings, setTrainings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadTrainings = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminTrainingsAction();
      if (res.success) setTrainings(res.data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTrainings();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Tem certeza que deseja apagar o treinamento "${title}"? Isso excluirá todas as sessões, certificados e opções atreladas.`)) {
      try {
        const res = await deleteTrainingAction(id);
        if (res.success) {
          loadTrainings(); // reload
        }
      } catch (error: any) {
        alert(error.message || "Erro ao deletar treinamento.");
      }
    }
  };

  if (loading) return <div className="p-8 text-white">Carregando painel EAD...</div>;

  return (
    <div className="min-h-screen bg-obsidian text-white p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-10 border-b border-gray-800 pb-4">
          <div>
            <h1 className="text-3xl font-serif text-doe font-bold">
              Gestão de Treinamentos (EAD)
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Gerencie os cursos corporativos e monitore a adesão.
            </p>
          </div>
          <div className="flex gap-4">
            <Link href="/dashboard" className="px-4 py-2 bg-navy border border-gray-600 rounded text-sm hover:bg-gray-800 transition-colors">
              Voltar
            </Link>
            <Link href="/dashboard/admin/trainings/new" className="px-4 py-2 bg-doe text-navy font-bold rounded text-sm hover:bg-yellow-600 transition-colors">
              + Criar Treinamento
            </Link>
          </div>
        </header>

        <div className="bg-navy rounded-xl border border-gray-800 shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800 bg-black/20">
            <h2 className="text-lg font-serif text-doe">Meus Treinamentos</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
              <thead className="text-xs text-gray-500 uppercase bg-black/40 border-b border-gray-800">
                <tr>
                  <th className="px-6 py-4">Título</th>
                  <th className="px-6 py-4 text-center">Nota de Corte</th>
                  <th className="px-6 py-4 text-center">Iniciados</th>
                  <th className="px-6 py-4 text-center">Certificados</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {trainings.map((t, idx) => (
                  <tr key={t.id} className={`border-b border-gray-800 hover:bg-gray-800/50 transition-colors ${idx % 2 === 0 ? 'bg-transparent' : 'bg-black/10'}`}>
                    <td className="px-6 py-4">
                      <p className="text-white font-bold">{t.title}</p>
                      <p className="text-xs text-gray-500 font-mono">ID: {t.id.split("-")[0]}</p>
                    </td>
                    <td className="px-6 py-4 text-center font-mono">
                      {t.passScore}%
                    </td>
                    <td className="px-6 py-4 text-center font-mono text-gray-300">
                      {t._count.sessions}
                    </td>
                    <td className="px-6 py-4 text-center font-mono text-doe font-bold">
                      {t._count.certificates}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDelete(t.id, t.title)}
                        className="text-red-400 hover:text-red-300 font-bold px-3 py-1 bg-red-900/20 border border-red-900/50 rounded text-xs transition-colors"
                      >
                        Apagar
                      </button>
                    </td>
                  </tr>
                ))}
                {trainings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-500">Nenhum treinamento cadastrado.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
