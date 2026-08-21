"use client";

import { useState } from "react";
import { importUsersAction } from "@/app/actions/importUsers";
import { useRouter } from "next/navigation";

export default function ImportUsersPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const router = useRouter();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    
    if (!file) {
      setErrorMsg("Por favor, selecione um arquivo .xlsx");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const result = await importUsersAction(formData);
      
      setSuccessMsg(`Importação concluída! Cadastrados: ${result.inserted} | Duplicados ignorados: ${result.duplicated}`);
      setTimeout(() => {
        router.push("/dashboard");
      }, 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erro desconhecido ao importar planilha.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-white p-4 md:p-8 font-sans">
      <div className="max-w-3xl mx-auto bg-navy p-6 md:p-8 rounded-xl shadow-2xl border border-doe/20">
        <h1 className="text-3xl font-serif text-doe font-bold mb-6">Onboarding em Lote (Excel)</h1>
        <p className="text-gray-400 font-sans mb-8">
          Arraste uma planilha `.xlsx` com as colunas <strong>Nome</strong> e <strong>Email</strong> para cadastrar os colaboradores na plataforma. O sistema detectará automaticamente duplicidades.
        </p>

        {errorMsg && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-xl mb-6 shadow-md">
            <h3 className="font-bold text-lg mb-1">Erro na Importação</h3>
            <p>{errorMsg}</p>
          </div>
        )}
        
        {successMsg && (
          <div className="bg-green-900/50 border border-green-500 text-green-200 p-4 rounded-xl mb-6 shadow-md">
            <h3 className="font-bold text-lg mb-1">Sucesso</h3>
            <p>{successMsg}</p>
            <p className="text-sm mt-2 opacity-70">Redirecionando para o dashboard...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div 
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors cursor-pointer relative
              ${dragActive ? "border-doe bg-doe/10" : "border-gray-600 bg-obsidian/50 hover:border-doe/50"}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input 
              type="file" 
              accept=".xlsx, .xls"
              onChange={handleChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            
            {file ? (
              <div className="flex flex-col items-center">
                <svg className="w-12 h-12 text-doe mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-doe font-bold text-lg">{file.name}</p>
                <p className="text-gray-400 text-sm mt-1">Pronto para importar</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <svg className="w-12 h-12 text-gray-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <p className="text-gray-300 font-sans text-lg">
                  Arraste e solte seu arquivo .xlsx aqui
                </p>
                <p className="text-gray-500 text-sm mt-2">ou clique para procurar no computador</p>
              </div>
            )}
          </div>

          <button 
            type="submit" 
            disabled={!file || loading}
            className="w-full py-4 px-4 bg-doe text-obsidian font-bold rounded-md hover:bg-yellow-600 transition-colors uppercase tracking-wider disabled:opacity-50"
          >
            {loading ? "Processando e Validando..." : "Importar Colaboradores"}
          </button>
        </form>
      </div>
    </div>
  );
}
