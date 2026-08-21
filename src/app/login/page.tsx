"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError("Credenciais inválidas. Tente novamente.");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError("Ocorreu um erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-obsidian text-white">
      <div className="w-full max-w-md p-8 space-y-8 bg-navy rounded-xl shadow-2xl border border-doe/20">
        <div className="text-center">
          <h1 className="text-4xl font-serif text-doe font-bold tracking-wide">
            Gonçalves Jr.
          </h1>
          <p className="mt-2 text-sm font-sans text-gray-400 uppercase tracking-widest">
            Advocacia Digital
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6 mt-8">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-300 font-sans"
            >
              E-mail Corporativo
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-4 py-3 bg-obsidian border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-doe focus:border-transparent transition-all"
              placeholder="seu.nome@goncalvesjr.com.br"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-300 font-sans"
            >
              Senha
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-4 py-3 bg-obsidian border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-doe focus:border-transparent transition-all"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="text-red-400 text-sm font-sans text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-doe text-obsidian font-bold rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-doe transition-colors font-sans uppercase tracking-wider disabled:opacity-70"
          >
            {loading ? "Autenticando..." : "Entrar na Plataforma"}
          </button>
        </form>
        
        <div className="text-center mt-6">
           <p className="text-xs text-gray-500 font-sans">
             Sistema protegido por Criptografia e Trilha de Auditoria (SaaS Compliance)
           </p>
        </div>
      </div>
    </div>
  );
}
