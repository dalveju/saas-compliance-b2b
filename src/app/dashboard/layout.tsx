"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Se estivermos na raiz do dashboard, não precisa do botão de Voltar
  const isRoot = pathname === "/dashboard";

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col font-sans">
      {/* Navbar Global */}
      <header className="bg-navy border-b border-gray-800 p-4 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-xl font-serif text-doe font-bold hover:text-yellow-600 transition-colors">
              Gonçalves Jr. Compliance
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            {!isRoot && (
              <button 
                onClick={() => router.back()} 
                className="bg-gray-800 text-gray-300 px-4 py-2 rounded text-sm font-bold hover:bg-gray-700 transition-colors"
              >
                ⬅ Voltar
              </button>
            )}
            <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors hidden md:block">
              Home
            </Link>
            <a href="/api/auth/signout?callbackUrl=/login" className="text-sm text-red-400 hover:text-red-300 transition-colors font-bold ml-4">
              Sair
            </a>
          </div>
        </div>
      </header>

      {/* Conteúdo da Página */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
