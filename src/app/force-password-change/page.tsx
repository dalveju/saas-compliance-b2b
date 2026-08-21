"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePersonalPasswordAction } from "@/app/actions/userManagement";

export default function ForcePasswordChangePage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("As senhas não coincidem.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      const res = await updatePersonalPasswordAction(password);
      if (res.success) {
        // Redireciona para o login forçando a reautenticação
        // pois o JWT antigo ainda carrega a flag mustChangePassword = true
        // Para resolver elegantemente no lado do cliente sem ter que deslogar forçado, 
        // a melhor prática B2B é deslogar o usuário e pedir para ele logar com a nova senha recém-criada!
        window.location.href = "/api/auth/signout?callbackUrl=/login";
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Erro ao atualizar senha.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center p-4 font-sans text-white">
      <div className="w-full max-w-md bg-navy p-8 rounded-xl shadow-2xl border border-doe/20 text-center">
        <span className="text-5xl mb-4 block">🔐</span>
        <h1 className="text-2xl font-serif text-doe font-bold mb-2">Redefinição Obrigatória</h1>
        <p className="text-gray-400 mb-6 text-sm">
          Sua senha foi resetada pelo Gestor da sua empresa. Por motivos de segurança, você precisa criar uma nova senha pessoal intransferível agora.
        </p>

        {errorMsg && (
          <div className="bg-red-900/50 text-red-200 border border-red-500 p-3 rounded mb-6 text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-left">
            <label className="block text-gray-400 mb-1 font-bold text-sm">Nova Senha</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full p-3 rounded bg-black border border-gray-800 text-white"
              placeholder="Mínimo 6 caracteres"
            />
          </div>
          <div className="text-left">
            <label className="block text-gray-400 mb-1 font-bold text-sm">Confirmar Nova Senha</label>
            <input 
              type="password" 
              required
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full p-3 rounded bg-black border border-gray-800 text-white"
              placeholder="Digite novamente"
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-doe text-navy font-bold py-3 rounded hover:bg-yellow-600 transition-colors mt-4 disabled:opacity-50 uppercase tracking-wider"
          >
            {loading ? "Salvando..." : "Salvar e Continuar"}
          </button>
        </form>
      </div>
    </div>
  );
}
