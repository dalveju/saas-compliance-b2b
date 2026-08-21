"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTrainingAction, QuestionPayload } from "@/app/actions/createTraining";

export default function NewTrainingPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [passingScore, setPassingScore] = useState(70);
  
  // Estrutura inicial do Quiz: 1 pergunta com 2 alternativas
  const [questions, setQuestions] = useState<QuestionPayload[]>([
    { text: "", options: [{ text: "", isCorrect: true }, { text: "", isCorrect: false }] }
  ]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { text: "", options: [{ text: "", isCorrect: true }, { text: "", isCorrect: false }] }
    ]);
  };

  const removeQuestion = (qIndex: number) => {
    setQuestions(questions.filter((_, i) => i !== qIndex));
  };

  const updateQuestionText = (qIndex: number, text: string) => {
    const newQs = [...questions];
    newQs[qIndex].text = text;
    setQuestions(newQs);
  };

  const addOption = (qIndex: number) => {
    const newQs = [...questions];
    newQs[qIndex].options.push({ text: "", isCorrect: false });
    setQuestions(newQs);
  };

  const removeOption = (qIndex: number, oIndex: number) => {
    const newQs = [...questions];
    newQs[qIndex].options = newQs[qIndex].options.filter((_, i) => i !== oIndex);
    setQuestions(newQs);
  };

  const updateOptionText = (qIndex: number, oIndex: number, text: string) => {
    const newQs = [...questions];
    newQs[qIndex].options[oIndex].text = text;
    setQuestions(newQs);
  };

  const setCorrectOption = (qIndex: number, oIndex: number) => {
    const newQs = [...questions];
    newQs[qIndex].options.forEach((opt, i) => {
      opt.isCorrect = (i === oIndex);
    });
    setQuestions(newQs);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // Validação Básica Frontend
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].text) {
        return setErrorMsg(`A pergunta ${i + 1} não tem enunciado.`);
      }
      if (questions[i].options.length < 2) {
        return setErrorMsg(`A pergunta ${i + 1} precisa de pelo menos 2 alternativas.`);
      }
      let hasCorrect = false;
      for (let j = 0; j < questions[i].options.length; j++) {
        if (!questions[i].options[j].text) {
          return setErrorMsg(`A pergunta ${i + 1} tem alternativas vazias.`);
        }
        if (questions[i].options[j].isCorrect) hasCorrect = true;
      }
      if (!hasCorrect) {
        return setErrorMsg(`A pergunta ${i + 1} precisa de uma alternativa correta selecionada.`);
      }
    }

    setLoading(true);
    try {
      const res = await createTrainingAction(title, youtubeUrl, passingScore, questions);
      if (res.success) {
        alert("Treinamento EAD criado com sucesso!");
        router.push("/dashboard/admin/trainings");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Erro ao salvar treinamento.");
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto font-sans">
      <h1 className="text-3xl font-serif text-doe mb-2">Criador de Treinamento EAD</h1>
      <p className="text-gray-400 mb-8">
        Adicione o material de estudo via YouTube e construa a prova de certificação para os colaboradores.
      </p>

      {errorMsg && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded-xl mb-6 shadow-md">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Bloco 1: Informações Gerais */}
        <div className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Conteúdo Base</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-400 mb-1 font-bold text-sm">Título do Treinamento *</label>
              <input 
                type="text" 
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ex: LGPD para Varejo"
                className="w-full p-3 rounded bg-black border border-gray-800 text-white"
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-1 font-bold text-sm">URL do YouTube (Não Listado) *</label>
              <input 
                type="url" 
                required
                value={youtubeUrl}
                onChange={e => setYoutubeUrl(e.target.value)}
                placeholder="https://youtu.be/..."
                className="w-full p-3 rounded bg-black border border-gray-800 text-white"
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-1 font-bold text-sm">Nota de Corte (% de Acerto) *</label>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  min="0" max="100"
                  required
                  value={passingScore}
                  onChange={e => setPassingScore(Number(e.target.value))}
                  className="w-24 p-3 rounded bg-black border border-gray-800 text-white text-center"
                />
                <span className="text-gray-400">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bloco 2: Construtor do Quiz */}
        <div className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-6">
            <h2 className="text-xl font-bold text-white">Questionário (Quiz)</h2>
            <button 
              type="button" 
              onClick={addQuestion}
              className="bg-gray-800 text-white px-4 py-2 rounded text-sm hover:bg-gray-700 transition-colors"
            >
              + Nova Pergunta
            </button>
          </div>

          <div className="space-y-8">
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="bg-black/50 border border-gray-800 p-6 rounded-lg relative">
                <button 
                  type="button" 
                  onClick={() => removeQuestion(qIndex)}
                  className="absolute top-4 right-4 text-red-500 hover:text-red-400 font-bold text-sm"
                  title="Remover Pergunta"
                >
                  X
                </button>
                <label className="block text-gray-400 mb-1 font-bold text-sm">Pergunta {qIndex + 1}</label>
                <input 
                  type="text" 
                  required
                  value={q.text}
                  onChange={e => updateQuestionText(qIndex, e.target.value)}
                  placeholder="Enunciado da pergunta..."
                  className="w-full p-3 rounded bg-black border border-gray-700 text-white mb-4"
                />

                <div className="pl-4 border-l-2 border-gray-800 space-y-3">
                  <label className="block text-gray-500 font-bold text-xs uppercase tracking-wider">Alternativas</label>
                  {q.options.map((opt, oIndex) => (
                    <div key={oIndex} className="flex items-center gap-3">
                      <input 
                        type="radio" 
                        name={`correct-${qIndex}`}
                        checked={opt.isCorrect}
                        onChange={() => setCorrectOption(qIndex, oIndex)}
                        className="w-5 h-5 text-doe cursor-pointer"
                        title="Marcar como alternativa correta"
                      />
                      <input 
                        type="text" 
                        required
                        value={opt.text}
                        onChange={e => updateOptionText(qIndex, oIndex, e.target.value)}
                        placeholder={`Alternativa ${oIndex + 1}`}
                        className={`flex-1 p-2 rounded bg-black border text-white ${opt.isCorrect ? 'border-doe' : 'border-gray-800'}`}
                      />
                      <button 
                        type="button" 
                        onClick={() => removeOption(qIndex, oIndex)}
                        className="text-gray-500 hover:text-red-400 px-2"
                        title="Remover Alternativa"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                  <button 
                    type="button" 
                    onClick={() => addOption(qIndex)}
                    className="text-doe text-sm font-bold hover:text-yellow-600 mt-2 block"
                  >
                    + Adicionar Alternativa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-doe text-navy font-bold py-4 rounded hover:bg-yellow-600 transition-colors disabled:opacity-50 uppercase tracking-widest"
        >
          {loading ? "Salvando Treinamento..." : "Finalizar e Publicar Treinamento"}
        </button>
      </form>
    </div>
  );
}
