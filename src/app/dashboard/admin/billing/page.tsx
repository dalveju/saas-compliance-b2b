"use client";

import { useEffect, useState } from "react";
import { fetchBillingStatusAction, createCheckoutSessionAction, createCustomerPortalSessionAction } from "@/app/actions/billing";
import { useRouter } from "next/navigation";

export default function BillingPage() {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const router = useRouter();

  // Substitua este ID pelo Price ID do seu painel da Stripe (ex: price_1xyz...)
  const DEMO_PRICE_ID = "price_1PxyzStripeDemoId"; 

  useEffect(() => {
    fetchBillingStatusAction().then(res => {
      setStatus(res);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const handleSubscribe = async () => {
    setActionLoading(true);
    try {
      const res = await createCheckoutSessionAction(DEMO_PRICE_ID);
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err: any) {
      alert("Erro ao redirecionar para a Stripe: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleManage = async () => {
    setActionLoading(true);
    try {
      const res = await createCustomerPortalSessionAction();
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err: any) {
      alert("Erro ao redirecionar para o portal da Stripe: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-white">Carregando plano...</div>;

  const isSuspended = status?.isActive === false;

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto font-sans">
      <h1 className="text-3xl font-serif text-doe mb-2">Gestão de Assinatura (Billing)</h1>
      <p className="text-gray-400 mb-8">
        Gerencie seu plano, faturas e métodos de pagamento.
      </p>

      {isSuspended && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 p-6 rounded-xl flex items-center shadow-lg mb-8">
          <span className="text-3xl mr-4">⚠️</span>
          <div>
            <h3 className="font-bold text-lg">Assinatura Suspensa</h3>
            <p>Seus colaboradores não estão conseguindo acessar a plataforma. Atualize o seu método de pagamento para reativar o acesso automaticamente.</p>
          </div>
        </div>
      )}

      <div className="bg-navy border border-gray-800 p-8 rounded-xl shadow-2xl">
        <div className="flex justify-between items-center border-b border-gray-800 pb-6 mb-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">Status Atual do Plano</h2>
            <p className="text-gray-400 text-sm">
              Plano: <span className="font-bold text-doe">{status?.planName || "Básico"}</span>
            </p>
          </div>
          <div>
            {status?.subscriptionStatus === "active" ? (
              <span className="bg-green-900/30 text-green-400 font-bold px-4 py-2 rounded-lg border border-green-800">
                Ativo
              </span>
            ) : status?.subscriptionStatus === "past_due" ? (
              <span className="bg-yellow-900/30 text-yellow-400 font-bold px-4 py-2 rounded-lg border border-yellow-800">
                Pagamento Atrasado
              </span>
            ) : status?.subscriptionStatus === "canceled" ? (
              <span className="bg-red-900/30 text-red-400 font-bold px-4 py-2 rounded-lg border border-red-800">
                Cancelado
              </span>
            ) : (
              <span className="bg-gray-800 text-gray-400 font-bold px-4 py-2 rounded-lg">
                Sem Assinatura Ativa
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {!status?.subscriptionStatus || status?.subscriptionStatus === "canceled" ? (
            <div className="bg-black/50 p-6 rounded border border-gray-800 text-center">
              <h3 className="text-lg font-bold text-doe mb-2">Assinar Plano Enterprise</h3>
              <p className="text-gray-400 text-sm mb-6">Acesso completo a todas as ferramentas de Compliance e Governança.</p>
              <button 
                onClick={handleSubscribe} 
                disabled={actionLoading}
                className="bg-doe text-navy font-bold py-3 px-8 rounded hover:bg-yellow-600 transition-colors"
              >
                {actionLoading ? "Aguarde..." : "Ir para Checkout Seguro (Stripe)"}
              </button>
            </div>
          ) : (
            <div className="bg-black/50 p-6 rounded border border-gray-800 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-white mb-1">Gerenciar Faturas e Cartões</h3>
                <p className="text-gray-400 text-sm">Baixe recibos, altere seu cartão ou mude de plano através do portal da Stripe.</p>
              </div>
              <button 
                onClick={handleManage} 
                disabled={actionLoading}
                className="bg-gray-800 text-white font-bold py-2 px-6 rounded hover:bg-gray-700 transition-colors border border-gray-600"
              >
                {actionLoading ? "Redirecionando..." : "Acessar Portal"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
