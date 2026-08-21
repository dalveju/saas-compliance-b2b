"use client";

import { useEffect, useState } from "react";
import { fetchTrainingsListAction } from "@/app/actions/listTrainings";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function TrainingsListPage() {
  const [trainings, setTrainings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchTrainingsListAction().then(res => {
      if (res.success) setTrainings(res.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8 text-white font-sans">Carregando treinamentos...</div>;

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto font-sans">
      <h1 className="text-4xl font-serif text-doe mb-2">Meus Treinamentos (EAD)</h1>
      <p className="text-gray-400 mb-8">Acesse os cursos obrigatórios da sua empresa e conquiste seus certificados.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainings.map(training => {
          const session = training.sessions?.[0];
          const hasPassed = session?.passed;
          const cert = training.certificates?.[0];

          return (
            <div key={training.id} className="bg-navy border border-gray-800 rounded-xl overflow-hidden shadow-lg flex flex-col">
              {/* Thumbnail Simulado */}
              <div className="h-40 bg-gray-900 relative">
                <img 
                  src={`https://img.youtube.com/vi/${training.youtubeId}/hqdefault.jpg`}
                  alt={training.title}
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">▶️</span>
                </div>
                {cert && (
                  <div className="absolute top-2 right-2 bg-green-900/80 text-green-400 text-xs font-bold px-2 py-1 rounded border border-green-800">
                    CERTIFICADO
                  </div>
                )}
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-bold text-white text-lg mb-2">{training.title}</h3>
                <p className="text-xs text-gray-500 font-mono mb-4">Meta: {training.passScore}% de acerto</p>

                <div className="mt-auto pt-4 flex gap-2">
                  {!hasPassed ? (
                    <button 
                      onClick={() => router.push(`/dashboard/trainings/${training.id}`)}
                      className="flex-1 bg-doe text-navy font-bold py-2 rounded text-sm hover:bg-yellow-600 transition-colors"
                    >
                      {session ? "Continuar Curso" : "Iniciar Curso"}
                    </button>
                  ) : (
                    <>
                      <button 
                        onClick={() => router.push(`/dashboard/trainings/${training.id}`)}
                        className="flex-1 bg-gray-800 text-white font-bold py-2 rounded text-sm hover:bg-gray-700 transition-colors"
                      >
                        Revisar
                      </button>
                      {cert && (
                        <a 
                          href={cert.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 bg-green-900 text-green-200 border border-green-800 font-bold py-2 rounded text-sm text-center hover:bg-green-800 transition-colors"
                        >
                          Baixar Certificado
                        </a>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {trainings.length === 0 && (
          <div className="col-span-full p-8 text-center bg-black border border-gray-800 rounded">
            <p className="text-gray-500">Nenhum treinamento atribuído a você no momento.</p>
          </div>
        )}
      </div>
    </div>
  );
}
