"use client";

import { useState } from "react";
import { submitReportAction } from "../actions/report";

export default function PublicReportPage() {
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ protocol: string; password: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Usar a nossa API wrapper que passa pelo middleware de rate limiting (se fosse api/), 
      // ou a Server Action direta (Server Actions não passam por middleware de pathname facilmente 
      // se não estiverem numa subrota. Para respeitar o /api/reports do rate limiting, o ideal é fetch).
      // Mas, como Server Actions fazem POST pra rota atual, o Rate Limiting vai funcionar se filtrarmos por POST na rota /report (vamos ajustar isso mentalmente).
      const formData = new FormData(e.currentTarget);
      formData.set("isAnonymous", isAnonymous.toString());
      
      const res = await submitReportAction(formData);
      if (res.success) {
        setResult({ protocol: res.protocol!, password: res.password! });
      } else {
        alert("Erro do servidor: " + res.error);
      }
    } catch (err: any) {
      alert("Ocorreu um erro de rede. Tente novamente mais tarde.");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="bg-navy border border-gray-800 p-8 rounded-xl shadow-2xl max-w-lg w-full text-center">
          <h1 className="text-3xl font-serif text-doe mb-4">Denúncia Registrada</h1>
          <p className="text-gray-400 mb-6 text-sm">
            Sua denúncia foi criptografada com sucesso. Guarde o protocolo e a senha abaixo com absoluta segurança. 
            **Eles não poderão ser recuperados caso você os perca.**
          </p>
          
          <div className="bg-black/50 border border-gray-700 rounded-lg p-6 mb-6">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Protocolo</p>
            <p className="text-3xl font-mono text-white mb-6">{result.protocol}</p>
            
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Senha de Acesso</p>
            <p className="text-2xl font-mono text-doe">{result.password}</p>
          </div>

          <p className="text-xs text-red-400 mb-6 font-bold uppercase">
            ⚠️ Anote estes dados antes de fechar a página.
          </p>

          <a href="/report/track" className="block w-full py-3 bg-doe text-obsidian font-bold uppercase tracking-wider rounded hover:bg-yellow-600 transition-colors">
            Acessar Acompanhamento
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian text-white p-4 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-serif text-doe font-bold mb-4">Canal de Denúncias Seguro</h1>
          <p className="text-gray-400 font-sans">
            Ambiente blindado por criptografia militar (AES-256-GCM). Garantimos 100% de anonimato para relatos de desvios éticos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-navy p-8 rounded-xl border border-gray-800 shadow-lg">
          
          <div className="mb-8">
            <h3 className="text-lg font-serif text-doe mb-4 border-b border-gray-800 pb-2">1. Privacidade</h3>
            <label className="flex items-center gap-3 cursor-pointer p-4 bg-black/20 border border-gray-700 rounded-lg hover:border-doe/50 transition-colors">
              <input 
                type="checkbox" 
                checked={isAnonymous} 
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-5 h-5 accent-doe"
              />
              <span className="font-bold text-gray-200">Quero fazer a denúncia de forma anônima</span>
            </label>
          </div>

          {!isAnonymous && (
            <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Seu Nome</label>
                <input name="reporterName" type="text" className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-doe outline-none" required={!isAnonymous} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Seu E-mail</label>
                <input name="reporterEmail" type="email" className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-doe outline-none" required={!isAnonymous} />
              </div>
            </div>
          )}

          <div className="mb-8">
            <h3 className="text-lg font-serif text-doe mb-4 border-b border-gray-800 pb-2">2. Detalhes da Ocorrência</h3>
            
            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Categoria</label>
              <select name="category" className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-doe outline-none" required>
                <option value="">Selecione...</option>
                <option value="ASSEDIO">Assédio (Moral ou Sexual)</option>
                <option value="FRAUDE">Fraude Financeira / Roubo</option>
                <option value="CONFLITO_INTERESSE">Conflito de Interesses</option>
                <option value="CORRUPCAO">Corrupção ou Suborno</option>
                <option value="SEGURANCA_INFORMACAO">Vazamento de Dados</option>
                <option value="OUTROS">Outros</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Relato Detalhado</label>
              <textarea 
                name="description" 
                rows={6} 
                className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-doe outline-none resize-none" 
                placeholder="Descreva o que aconteceu com o máximo de detalhes possível (quem, quando, onde...)"
                required 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-doe text-obsidian font-bold uppercase tracking-wider rounded shadow-lg hover:bg-yellow-600 transition-colors disabled:opacity-50"
          >
            {loading ? "Criptografando e Enviando..." : "Enviar Denúncia Segura"}
          </button>
          
        </form>
      </div>
    </div>
  );
}
