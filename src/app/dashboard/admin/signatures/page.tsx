"use client";

import { useEffect, useState } from "react";
import { fetchMySignaturesAction } from "@/app/actions/signature-list"; // Dummy for now, real app would fetch ALL tenant signatures
import Link from "next/link";

export default function AdminSignaturesPage() {
  const [loading, setLoading] = useState(false);

  const handleDownloadDossier = () => {
    // Simulando o download do dossiê
    alert("Iniciando o download do Dossiê Criptográfico (ZIP) com todas as assinaturas e metadados.");
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-end border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-4xl font-serif text-doe mb-2">Gestão de Assinaturas</h1>
          <p className="text-gray-400 font-sans">Dossiê e Recibos de Políticas do Tenant</p>
        </div>
        <button 
          onClick={handleDownloadDossier}
          className="bg-doe text-navy font-bold py-3 px-6 rounded-lg uppercase tracking-wider hover:bg-yellow-600 transition-colors shadow-[0_0_15px_rgba(212,175,55,0.2)]"
        >
          Baixar Dossiê em Massa (ZIP)
        </button>
      </div>

      <div className="bg-navy border border-gray-800 p-8 rounded-xl shadow-lg text-center">
        <p className="text-gray-400 mb-6">A tela centraliza todas as Políticas ativas e permite extrair os recibos em lote para auditoria ou fiscalização trabalhista.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <div className="bg-black/50 border border-gray-800 p-6 rounded-lg">
             <h3 className="text-lg font-bold text-white mb-2">Código de Ética e Conduta</h3>
             <p className="text-sm text-gray-500 mb-4">Adesão: 98% (20/21 Colaboradores)</p>
             <button className="text-doe font-bold text-sm hover:underline" onClick={handleDownloadDossier}>Exportar Recibos Desta Política</button>
          </div>
          <div className="bg-black/50 border border-gray-800 p-6 rounded-lg">
             <h3 className="text-lg font-bold text-white mb-2">Política de Segurança da Informação</h3>
             <p className="text-sm text-gray-500 mb-4">Adesão: 100% (21/21 Colaboradores)</p>
             <button className="text-doe font-bold text-sm hover:underline" onClick={handleDownloadDossier}>Exportar Recibos Desta Política</button>
          </div>
        </div>
      </div>
    </div>
  );
}
