"use client";

import { useEffect, useState } from "react";
import { fetchMySignaturesAction } from "@/app/actions/signature-list";
import { generateReceiptPDFAction } from "@/app/actions/signature";

export default function MySignaturesPage() {
  const [signatures, setSignatures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchMySignaturesAction().then(res => {
      if (res.success) setSignatures(res.signatures);
      setLoading(false);
    });
  }, []);

  const handleDownload = async (receiptHash: string, id: string) => {
    if (!receiptHash) return alert("Hash não encontrado.");
    setDownloadingId(id);
    try {
      const res = await generateReceiptPDFAction(receiptHash);
      if (res.success && res.pdfBase64) {
        const link = document.createElement('a');
        link.href = `data:application/pdf;base64,${res.pdfBase64}`;
        link.download = `Recibo_Assinatura_${receiptHash.substring(0, 8)}.pdf`;
        link.click();
      } else {
        alert(res.error || "Erro ao gerar PDF.");
      }
    } catch (e) {
      alert("Erro ao baixar recibo.");
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) return <div className="p-8 text-white font-sans">Carregando assinaturas...</div>;

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-serif text-doe mb-2">Minhas Assinaturas</h1>
        <p className="text-gray-400 font-sans">Todos os documentos que você assinou digitalmente com seu PIN.</p>
      </div>

      <div className="bg-navy border border-gray-800 rounded-xl overflow-hidden shadow-lg">
        {signatures.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Nenhuma assinatura encontrada.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/50 border-b border-gray-800">
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Documento</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Data/Hora</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">IP</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-sm">
              {signatures.map((sig) => (
                <tr key={sig.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-white">
                    {sig.policyVersion.policy.title}
                    <span className="ml-2 text-xs text-gray-500">v{sig.policyVersion.version}</span>
                  </td>
                  <td className="p-4 text-gray-400">
                    {new Date(sig.acceptedAt).toLocaleString('pt-BR')}
                  </td>
                  <td className="p-4 text-gray-400">{sig.ipAddress}</td>
                  <td className="p-4">
                    {sig.receiptHash ? (
                      <button 
                        onClick={() => handleDownload(sig.receiptHash, sig.id)}
                        disabled={downloadingId === sig.id}
                        className="bg-doe text-navy font-bold py-1 px-4 rounded text-xs hover:bg-yellow-600 transition-colors disabled:opacity-50"
                      >
                        {downloadingId === sig.id ? "Gerando..." : "Baixar Recibo (PDF)"}
                      </button>
                    ) : (
                      <span className="text-xs text-gray-500 italic">Assinatura Legado (Sem Recibo)</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
