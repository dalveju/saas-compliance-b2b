"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { submitQuizAction, fetchQuizAction } from "@/app/actions/quiz";

export default function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [quizData, setQuizData] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    // Fetch quiz data on mount
    fetchQuizAction(id).then(data => {
      // Embaralhamento (Anti-Cola)
      const shuffledQuestions = data.questions.sort(() => Math.random() - 0.5).map((q: any) => ({
        ...q,
        options: q.options.sort(() => Math.random() - 0.5)
      }));
      setQuizData({ ...data, questions: shuffledQuestions });
      setTimeLeft(data.timeLimit * 60); // min to sec
    });
  }, [id]);

  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      handleAutoSubmit();
      return;
    }
    const timerId = setInterval(() => {
      setTimeLeft(t => (t ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

  const handleAutoSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    alert("Tempo Esgotado! Enviando prova automaticamente...");
    submit();
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    submit();
  };

  const submit = async () => {
    try {
      const answersArray = Object.values(answers);
      const result = await submitQuizAction(id, answersArray);
      if (result.passed) {
        alert("Parabéns! Você foi aprovado. Clique em OK para visualizar seu Certificado Seguro.");
        // Abre o PDF gerado em uma nova aba
        window.open(`/api/cert/${result.hash}`, "_blank");
      } else {
        alert(`Reprovado! Sua nota foi ${result.score}%. Você não atingiu a nota de corte.`);
      }
      router.push("/dashboard");
    } catch (e: any) {
      alert(e.message || "Prova anulada.");
      router.push("/dashboard");
    }
  }

  const formatTime = (seconds: number | null) => {
    if (seconds === null) return "--:--";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!quizData) return <div className="p-8 text-white">Carregando prova de forma segura...</div>;

  return (
    <div className="min-h-screen bg-obsidian text-white p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-navy p-8 rounded-xl shadow-2xl border border-doe/20 relative">
          
          <div className="absolute top-0 right-0 bg-red-900 text-white font-mono font-bold px-4 py-2 rounded-bl-lg rounded-tr-xl">
            TIMER: {formatTime(timeLeft)}
          </div>

          <h1 className="text-2xl font-serif text-doe mb-6 mt-4">Avaliação de Retenção</h1>
          
          <form onSubmit={handleManualSubmit} className="space-y-8">
            {quizData.questions.map((q: any, i: number) => (
              <div key={q.id} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                 <p className="font-bold mb-4">{i + 1}. {q.text}</p>
                 <div className="space-y-2">
                   {q.options.map((opt: any) => (
                     <label key={opt.id} className="flex items-center space-x-3 cursor-pointer">
                       <input 
                         type="radio" 
                         name={`q_${q.id}`} 
                         value={opt.id}
                         onChange={() => setAnswers(prev => ({ ...prev, [q.id]: opt.id }))}
                         required
                         className="text-doe focus:ring-doe bg-gray-900" 
                       />
                       <span>{opt.text}</span>
                     </label>
                   ))}
                 </div>
              </div>
            ))}

            <button 
              type="submit" 
              disabled={submitting}
              className="w-full py-4 bg-doe text-obsidian font-bold uppercase rounded hover:bg-yellow-600 transition disabled:opacity-50"
            >
              {submitting ? "Corrigindo e Gerando Certificado..." : "Finalizar Prova"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
