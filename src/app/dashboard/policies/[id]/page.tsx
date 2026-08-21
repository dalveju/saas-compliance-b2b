"use client";

import { useEffect, useRef, useState, use } from "react";
import { signPolicyAction, checkHasPinAction, setupSignaturePinAction } from "@/app/actions/signature";
import { useRouter } from "next/navigation";

// Neste exemplo simples, vamos passar os dados via props simulando o que o banco traria
export default function PolicyReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  
  const [canAccept, setCanAccept] = useState(false);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // URL fictícia de PDF (aqui você passaria a URL retornada pela API)
  // Como é apenas uma demonstração do frontend, vamos simular que o arquivo seja longo
  const fileUrl = "58a8fca8-a859-41c0-8a37-4a60f079be4f.pdf"; // Simulando o UUID gerado
  
  const [hasPin, setHasPin] = useState(true);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showSetupPinModal, setShowSetupPinModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  useEffect(() => {
    checkHasPinAction().then(res => {
      setHasPin(res.hasPin);
    });
  }, []);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      // Se chegou a 95% do documento, libera o botão
      if (scrollTop + clientHeight >= scrollHeight * 0.95) {
        setCanAccept(true);
      }
    }
  };

  const handleStartAccept = () => {
    setPinError("");
    if (!hasPin) {
      setShowSetupPinModal(true);
    } else {
      setShowPinModal(true);
    }
  };

  const handleSetupPin = async () => {
    setPinError("");
    if (pinInput.length < 4) {
      setPinError("O PIN deve ter no mínimo 4 dígitos.");
      return;
    }
    setLoading(true);
    const res = await setupSignaturePinAction(pinInput);
    setLoading(false);
    if (res.success) {
      setHasPin(true);
      setShowSetupPinModal(false);
      setPinInput("");
      setShowPinModal(true);
    } else {
      setPinError("Erro ao cadastrar PIN: " + res.error);
    }
  };

  const handleAcceptWithPin = async () => {
    setPinError("");
    if (!pinInput) {
      setPinError("Digite seu PIN para assinar.");
      return;
    }
    setLoading(true);
    try {
      const res = await signPolicyAction(unwrappedParams.id, pinInput);
      if (res.success) {
        alert("Documento assinado digitalmente com sucesso!");
        router.push("/dashboard/my-signatures");
      } else {
        setPinError(res.error || "Erro ao assinar.");
        setLoading(false);
      }
    } catch (e) {
      setPinError("Erro ao processar assinatura.");
      setLoading(false);
    } 
  };

  return (
    <div className="min-h-screen bg-obsidian text-white p-4 md:p-8 flex flex-col items-center font-sans">
      <div className="max-w-4xl w-full bg-navy p-4 md:p-6 rounded-xl shadow-2xl border border-doe/20">
        <h1 className="text-2xl font-serif text-doe mb-2">Leitura Obrigatória: Código de Ética</h1>
        <p className="text-gray-400 text-sm mb-6">
          Você deve ler o documento até o final para habilitar o botão de aceite. O seu IP e Timestamp serão gravados.
        </p>

        {/* Leitor Embutido (Zero Atrito) - Bloqueio de download pode ser reforçado via CSS e iframe properties */}
        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          className="w-full h-[600px] bg-gray-100 rounded-md overflow-y-scroll relative"
        >
           {/* Como os iframes de PDF nativos roubam o evento de scroll, numa implementação comercial usamos react-pdf para renderizar as páginas em canvas ou divs. 
               Aqui vamos criar um scroll longo para simular o efeito do DRT. */}
           <div className="p-8 text-black h-[1500px] flex flex-col justify-between">
              <div>
                 <h2 className="text-3xl font-bold mb-4">Página 1</h2>
                 <p className="mb-4">Este é um ambiente simulado para validar o bloqueio do botão de aceite (Zero Atrito).</p>
                 <p>Role até o fim para assinar.</p>
              </div>
              <div className="text-center opacity-50">
                 <p>... conteúdo do PDF renderizado via Canvas ...</p>
              </div>
              <div>
                 <h2 className="text-3xl font-bold mb-4">Última Página</h2>
                 <p>Fim do documento.</p>
              </div>
           </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button 
            onClick={handleStartAccept}
            disabled={!canAccept || loading}
            className={`py-3 px-8 font-bold rounded-md uppercase tracking-wider transition-colors 
              ${canAccept 
                ? "bg-doe text-obsidian hover:bg-yellow-600" 
                : "bg-gray-700 text-gray-500 cursor-not-allowed"}`}
          >
            {loading ? "Aguarde..." : "Assinar Digitalmente"}
          </button>
        </div>

        {/* Modal Setup PIN */}
        {showSetupPinModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-navy p-6 rounded-xl border border-gray-800 max-w-sm w-full">
              <h2 className="text-xl font-bold text-doe mb-4">Criar PIN de Assinatura</h2>
              <p className="text-gray-400 text-sm mb-4">
                Como esta é sua primeira assinatura, crie um PIN numérico (4 a 6 dígitos). Ele será sua assinatura digital com validade jurídica.
              </p>
              <input 
                type="password" 
                maxLength={6}
                value={pinInput}
                onChange={e => setPinInput(e.target.value.replace(/\D/g, ''))}
                disabled={loading}
                className="w-full bg-obsidian border border-gray-800 p-3 rounded text-white text-center text-2xl tracking-widest mb-4 disabled:opacity-50"
                placeholder="****"
              />
              {pinError && (
                <div className="bg-red-900/50 text-red-200 p-3 rounded text-sm mb-4 border border-red-500">
                  {pinError}
                </div>
              )}
              <div className="flex justify-end gap-4">
                <button onClick={() => {setShowSetupPinModal(false); setPinError("");}} disabled={loading} className="text-gray-500 hover:text-white transition-colors">Cancelar</button>
                <button onClick={handleSetupPin} disabled={loading} className="bg-doe text-navy font-bold py-2 px-6 rounded">
                  {loading ? "Salvando..." : "Salvar PIN"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Assinatura PIN */}
        {showPinModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-navy p-6 rounded-xl border border-gray-800 max-w-sm w-full">
              <h2 className="text-xl font-bold text-doe mb-4">Assinatura Eletrônica</h2>
              <p className="text-gray-400 text-sm mb-4">
                Digite seu PIN para assinar este documento digitalmente. Seu endereço IP e Timestamp serão registrados.
              </p>
              <input 
                type="password" 
                maxLength={6}
                value={pinInput}
                onChange={e => setPinInput(e.target.value.replace(/\D/g, ''))}
                disabled={loading}
                className="w-full bg-obsidian border border-gray-800 p-3 rounded text-white text-center text-2xl tracking-widest mb-4 disabled:opacity-50"
                placeholder="****"
              />
              {pinError && (
                <div className="bg-red-900/50 text-red-200 p-3 rounded text-sm mb-4 border border-red-500">
                  {pinError}
                </div>
              )}
              <div className="flex justify-end gap-4">
                <button onClick={() => {setShowPinModal(false); setPinError("");}} disabled={loading} className="text-gray-500 hover:text-white transition-colors">Cancelar</button>
                <button onClick={handleAcceptWithPin} disabled={loading} className="bg-red-600 text-white font-bold py-2 px-4 md:px-6 rounded hover:bg-red-700 disabled:opacity-50">
                  {loading ? "Autenticando..." : "Assinar (Legalmente Válido)"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
