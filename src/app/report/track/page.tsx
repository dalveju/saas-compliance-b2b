"use client";

import { useState } from "react";
import { fetchTrackedReportAction, sendReplyAction } from "../../actions/track";

export default function TrackReportPage() {
  const [protocol, setProtocol] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [report, setReport] = useState<any>(null);
  const [replyText, setReplyText] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetchTrackedReportAction(protocol, password);
    if (res.success) {
      setReport(res.report);
    } else {
      setError(res.error || "Erro de validação.");
    }
    setLoading(false);
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setLoading(true);
    const res = await sendReplyAction(report.protocol, replyText);
    if (res.success) {
      setReplyText("");
      // Recarrega o chat
      const reload = await fetchTrackedReportAction(protocol, password);
      if (reload.success) setReport(reload.report);
    } else {
      alert(res.error);
    }
    setLoading(false);
  };

  if (report) {
    return (
      <div className="min-h-screen bg-obsidian text-white p-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-navy border border-gray-800 rounded-xl p-6 shadow-xl mb-6">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-serif text-doe">Protocolo: {report.protocol}</h1>
              <span className="px-3 py-1 bg-black text-gray-300 text-xs font-bold uppercase rounded border border-gray-700">
                Status: {report.status}
              </span>
            </div>
            <p className="text-sm text-gray-400 mb-2">Categoria: {report.category}</p>
            <div className="bg-black/50 p-4 rounded text-sm text-gray-300 italic">
              "{report.description}"
            </div>
          </div>

          <div className="bg-navy border border-gray-800 rounded-xl p-6 shadow-xl">
            <h2 className="text-xl font-serif text-doe mb-6">Chat de Apuração</h2>
            
            <div className="space-y-4 mb-6 max-h-96 overflow-y-auto pr-2">
              {report.messages.map((m: any) => (
                <div key={m.id} className={`flex ${m.isFromInvestigator ? "justify-start" : "justify-end"}`}>
                  <div className={`p-4 rounded-lg max-w-[80%] ${m.isFromInvestigator ? "bg-gray-800 text-gray-200" : "bg-doe/20 text-doe border border-doe/30"}`}>
                    <p className="text-xs font-bold mb-1 opacity-70">
                      {m.isFromInvestigator ? "Comitê de Ética" : "Você"}
                    </p>
                    <p className="text-sm">{m.content}</p>
                  </div>
                </div>
              ))}
              {report.messages.length === 0 && (
                <p className="text-center text-gray-500 text-sm">Nenhuma mensagem ainda.</p>
              )}
            </div>

            <form onSubmit={handleReply} className="flex gap-2">
              <input 
                type="text" 
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder="Envie uma mensagem ou adicione mais informações..."
                className="flex-1 bg-black border border-gray-700 rounded p-3 text-white focus:border-doe outline-none"
              />
              <button 
                type="submit" 
                disabled={loading || !replyText.trim()}
                className="px-6 bg-doe text-obsidian font-bold uppercase rounded hover:bg-yellow-600 transition-colors disabled:opacity-50"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <form onSubmit={handleLogin} className="bg-navy border border-gray-800 p-8 rounded-xl shadow-2xl max-w-sm w-full">
        <h1 className="text-2xl font-serif text-doe mb-6 text-center">Acompanhar Denúncia</h1>
        
        {error && <p className="text-red-400 text-xs font-bold mb-4 text-center">{error}</p>}

        <div className="mb-4">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Protocolo</label>
          <input 
            type="text" 
            value={protocol} 
            onChange={e => setProtocol(e.target.value.toUpperCase())}
            className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-doe outline-none font-mono" 
            placeholder="TK-0000-BR"
            required 
          />
        </div>

        <div className="mb-6">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Senha Segura</label>
          <input 
            type="password" 
            value={password} 
            onChange={e => setPassword(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-doe outline-none font-mono" 
            required 
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full py-3 bg-doe text-obsidian font-bold uppercase tracking-wider rounded hover:bg-yellow-600 transition-colors disabled:opacity-50"
        >
          {loading ? "Descriptografando..." : "Acessar"}
        </button>
      </form>
    </div>
  );
}
