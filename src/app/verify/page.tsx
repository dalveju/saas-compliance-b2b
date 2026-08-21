"use client";

import { useState } from "react";
import { verifyReceiptAction } from "@/app/actions/verify";

export default function VerifyPage() {
  const [hash, setHash] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hash) return;
    
    setLoading(true);
    setError("");
    setResult(null);
    
    const res = await verifyReceiptAction(hash.trim());
    if (res.success) {
      setResult(res.data);
    } else {
      setError(res.error || "Erro ao verificar.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col items-center justify-center p-6 font-sans">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-serif text-doe mb-4">Portal de Autenticidade</h1>
          <p className="text-gray-400">Verificação de integridade de assinaturas eletrônicas emitidas pela Plataforma.</p>
        </div>

        <form onSubmit={handleVerify} className="bg-navy p-8 rounded-xl shadow-2xl border border-gray-800 mb-8">
          <label className="block text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">Chave de Verificação (Recibo Hash)</label>
          <input
            type="text"
            value={hash}
            onChange={(e) => setHash(e.target.value)}
            className="w-full bg-black/50 border border-gray-700 p-4 rounded text-white font-mono mb-4 focus:outline-none focus:border-doe focus:ring-1 focus:ring-doe"
            placeholder="Cole o código alfanumérico do PDF aqui..."
          />
          <button 
            type="submit"
            disabled={loading || !hash}
            className="w-full bg-doe text-navy font-bold py-4 rounded uppercase tracking-wider hover:bg-yellow-600 transition-colors disabled:opacity-50"
          >
            {loading ? "Verificando Autenticidade..." : "Validar Assinatura"}
          </button>
        </form>

        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 p-6 rounded-xl flex items-center shadow-lg">
            <span className="text-3xl mr-4">⚠️</span>
            <div>
              <h3 className="font-bold text-lg">Assinatura Inválida</h3>
              <p>{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div className="bg-green-900/30 border border-green-600 p-8 rounded-xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20"><span className="text-6xl">✔️</span></div>
            <h2 className="text-2xl font-bold text-green-400 mb-6 flex items-center">
              <span className="mr-2">Autenticidade Comprovada</span>
            </h2>
            
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-gray-800 pb-4">
                <div>
                  <p className="text-gray-500 uppercase text-xs font-bold mb-1">Empresa</p>
                  <p className="font-bold">{result.tenantName}</p>
                </div>
                <div>
                  <p className="text-gray-500 uppercase text-xs font-bold mb-1">Documento</p>
                  <p className="font-bold">{result.policyTitle} (v{result.version})</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-gray-800 pb-4">
                <div>
                  <p className="text-gray-500 uppercase text-xs font-bold mb-1">Assinante</p>
                  <p className="font-bold">{result.userName}</p>
                  <p className="text-gray-400">{result.userEmail}</p>
                </div>
                <div>
                  <p className="text-gray-500 uppercase text-xs font-bold mb-1">Cargo no Ato</p>
                  <p className="font-bold">{result.userPosition}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-gray-800 pb-4">
                <div>
                  <p className="text-gray-500 uppercase text-xs font-bold mb-1">Data e Hora (UTC)</p>
                  <p className="font-mono">{new Date(result.acceptedAt).toLocaleString('pt-BR')}</p>
                </div>
                <div>
                  <p className="text-gray-500 uppercase text-xs font-bold mb-1">Endereço IP</p>
                  <p className="font-mono">{result.ipAddress}</p>
                </div>
              </div>

              <div>
                <p className="text-gray-500 uppercase text-xs font-bold mb-1">Hash SHA-256 (Conteúdo Original)</p>
                <p className="font-mono break-all text-doe bg-black/50 p-3 rounded mt-2 border border-gray-800">{result.documentHash}</p>
              </div>
            </div>
            
            <div className="mt-8 bg-gray-900 p-4 rounded text-xs text-gray-400 border border-gray-800">
              <p>Este registro está gravado em banco de dados imutável. A validação criptográfica (SHA-256) assegura que o documento não sofreu nenhuma alteração posterior à assinatura.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
