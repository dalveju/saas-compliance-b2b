"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPolicyAction } from "@/app/actions/policy";

export default function NewPolicyPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return alert("Selecione um PDF.");

    // Create the FormData synchronously before any async operations
    // because e.currentTarget becomes null after the first await.
    const form = new FormData(e.currentTarget);
    
    setUploading(true);

    try {
      // 1. Upload File
      const fileData = new FormData();
      fileData.append("file", file);
      
      const uploadRes = await fetch("/api/files/upload", {
        method: "POST",
        body: fileData,
      });

      if (!uploadRes.ok) throw new Error("Falha no upload do arquivo");
      const { fileUrl } = await uploadRes.json();

      // 2. Create Policy DB Record via Server Action
      form.append("fileUrl", fileUrl);
      
      await createPolicyAction(form);

      alert("Política criada com sucesso!");
      router.push("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Ocorreu um erro ao criar a política.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-white p-8">
      <div className="max-w-3xl mx-auto bg-navy p-8 rounded-xl shadow-2xl border border-doe/20">
        <h1 className="text-3xl font-serif text-doe font-bold mb-6">Nova Política de Compliance</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 font-sans">Título da Política</label>
            <input 
              name="title" 
              required 
              className="mt-1 block w-full px-4 py-3 bg-obsidian border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-doe" 
              placeholder="Ex: Código de Ética e Conduta" 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 font-sans">Descrição Breve</label>
            <textarea 
              name="description" 
              rows={3} 
              className="mt-1 block w-full px-4 py-3 bg-obsidian border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-doe" 
              placeholder="Descreva o propósito desta política..."
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 font-sans mb-2">Arquivo PDF (Versão 1.0)</label>
            <div className="border-2 border-dashed border-gray-600 rounded-md p-6 text-center hover:border-doe transition-colors cursor-pointer relative bg-obsidian/50">
              <input 
                type="file" 
                accept="application/pdf" 
                onChange={handleFileChange} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                required
              />
              <span className="text-gray-400 font-sans text-sm">
                {file ? file.name : "Arraste e solte o PDF aqui ou clique para selecionar"}
              </span>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={uploading}
            className="w-full py-3 px-4 bg-doe text-obsidian font-bold rounded-md hover:bg-yellow-600 transition-colors uppercase tracking-wider disabled:opacity-50"
          >
            {uploading ? "Salvando e Publicando..." : "Criar Política"}
          </button>
        </form>
      </div>
    </div>
  );
}
