"use client";

import { use, useState, useEffect } from "react";
import YouTube, { YouTubeEvent, YouTubeProps } from "react-youtube";
import { useRouter } from "next/navigation";

export default function TrainingVideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [videoFinished, setVideoFinished] = useState(false);
  const [player, setPlayer] = useState<any>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [loading, setLoading] = useState(false);

  // Exemplo estático: O ID do YouTube (normalmente viria do banco de dados)
  const youtubeVideoId = "dQw4w9WgXcQ"; 

  const opts: YouTubeProps['opts'] = {
    height: '480',
    width: '100%',
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      modestbranding: 1,
      rel: 0,
      fs: 0,
      cc_load_policy: 1
    },
  };

  const onStateChange = (event: YouTubeEvent) => {
    if (event.data === 0) {
      setVideoFinished(true);
    }
  };

  const onReady = (event: YouTubeEvent) => {
    setPlayer(event.target);
  };

  // Trava de Atenção: Pausa o vídeo de forma segura sem travar a thread
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && player) {
        player.pauseVideo();
        setShowWarning(true);
      }
    };

    const handleBlur = () => {
      // Usamos setTimeout para dar tempo ao navegador de atualizar o activeElement
      setTimeout(() => {
        // Se o foco foi para o Iframe do YouTube (clicou no Play/Pause), nós ignoramos!
        if (document.activeElement?.tagName === "IFRAME") {
          return;
        }
        
        // Se não for o Iframe, significa que o usuário deu Alt+Tab ou clicou fora do navegador
        if (player) {
          player.pauseVideo();
          setShowWarning(true);
        }
      }, 50);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [player]);

  const resumeVideo = () => {
    setShowWarning(false);
    if (player) {
      player.playVideo();
    }
  };

  const startQuiz = async () => {
    setLoading(true);
    // Aqui chamaremos a Server Action para gravar o `startedAt`
    // E depois redirecionaremos para a página do Quiz
    setTimeout(() => {
      router.push(`/dashboard/trainings/${id}/quiz`);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-obsidian text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-navy p-4 md:p-8 rounded-xl shadow-2xl border border-doe/20 relative">
          <h1 className="text-3xl font-serif text-doe mb-4">Treinamento Obrigatório: Segurança da Informação</h1>
          <p className="text-gray-400 font-sans mb-8">
            Assista ao vídeo integralmente. A barra de progresso foi desabilitada por motivos de auditoria (Compliance). 
            O botão para iniciar a prova será liberado automaticamente ao término do vídeo.
          </p>

          {/* Modal Anti-Fraude de Foco */}
          {showWarning && (
            <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center rounded-xl flex-col p-8 text-center backdrop-blur-sm">
              <span className="text-6xl mb-4">⚠️</span>
              <h2 className="text-2xl font-bold text-red-500 mb-4 uppercase tracking-wider">Foco Perdido</h2>
              <p className="text-gray-300 max-w-lg mb-8">
                O treinamento foi pausado porque você minimizou a janela ou mudou de aba. Por motivos de Compliance, 
                é necessário manter o foco ativo nesta tela para contabilizar a sua carga horária.
              </p>
              <button 
                onClick={resumeVideo}
                className="bg-doe text-obsidian px-8 py-3 rounded font-bold uppercase hover:bg-yellow-600 transition-colors"
              >
                Retomar Treinamento
              </button>
            </div>
          )}

          {/* Wrapper do YouTube Anti-Fraude */}
          <div className="border border-gray-700 rounded-lg overflow-hidden bg-black mb-8 pointer-events-auto">
            <YouTube 
              videoId={youtubeVideoId} 
              opts={opts} 
              onStateChange={onStateChange}
              onReady={onReady}
              className="w-full"
            />
          </div>

          <button 
            onClick={startQuiz}
            disabled={!videoFinished || loading}
            className={`w-full py-4 font-bold uppercase tracking-wider rounded transition-all ${
              videoFinished 
                ? "bg-doe text-obsidian hover:bg-yellow-600 shadow-lg" 
                : "bg-gray-800 text-gray-500 cursor-not-allowed"
            }`}
          >
            {loading ? "Preparando Prova..." : videoFinished ? "Iniciar Prova" : "Assista ao vídeo até o final para liberar a prova"}
          </button>

          {/* Atalho de Desenvolvedor (Aparece apenas em ambiente local) */}
          {process.env.NODE_ENV === 'development' && (
             <button 
               onClick={startQuiz}
               className="mt-4 w-full py-2 bg-red-900/50 text-red-200 text-xs uppercase tracking-wider rounded border border-red-800/50 hover:bg-red-800 transition-colors"
             >
               🛠️ Pular Vídeo (Atalho de Dev)
             </button>
          )}

        </div>
      </div>
    </div>
  );
}
