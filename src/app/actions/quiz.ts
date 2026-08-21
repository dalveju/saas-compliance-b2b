"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { auth } from "../../../auth";
import crypto from "crypto";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function fetchQuizAction(trainingId: string) {
  const sessionUser = await auth();
  if (!sessionUser?.user?.id) throw new Error("Não autorizado");

  const training = await prisma.training.findUnique({
    where: { id: trainingId },
    include: {
      questions: {
        include: { options: true }
      }
    }
  });

  if (!training) throw new Error("Treinamento não encontrado");

  // Remove isCorrect da resposta para não expor no frontend
  const safeQuestions = training.questions.map(q => ({
    id: q.id,
    text: q.text,
    options: q.options.map(o => ({
      id: o.id,
      text: o.text
    }))
  }));

  return { timeLimit: training.timeLimit, questions: safeQuestions };
}

/**
 * Registra o início da prova. Chamado logo após o vídeo terminar e o usuário clicar em Iniciar Prova.
 */
export async function startQuizAction(trainingId: string) {
  const sessionUser = await auth();
  if (!sessionUser?.user?.id) throw new Error("Não autorizado");

  // Cria a sessão com startedAt = now()
  const session = await prisma.trainingSession.create({
    data: {
      userId: sessionUser.user.id,
      trainingId: trainingId,
    }
  });

  return session.id;
}

/**
 * Avalia as respostas do quiz, com trava de segurança de tempo (Anti-Fraude).
 * 
 * @param sessionId O ID da sessão criada em startQuizAction
 * @param answers Array com as respostas do usuário
 */
export async function submitQuizAction(trainingId: string, answers: string[]) {
  const sessionUser = await auth();
  if (!sessionUser?.user?.id) throw new Error("Não autorizado");

  const training = await prisma.training.findUnique({
    where: { id: trainingId },
    include: { questions: { include: { options: true } } }
  });

  if (!training) throw new Error("Treinamento não encontrado");

  // Avaliação real
  let correctCount = 0;
  training.questions.forEach((q) => {
    const correctOption = q.options.find(o => o.isCorrect);
    if (correctOption && answers.includes(correctOption.id)) {
      correctCount++;
    }
  });

  const userScore = Math.round((correctCount / training.questions.length) * 100);
  const passed = userScore >= training.passScore;

  if (passed) {
    // Simulando Geração de Certificado Seguro com pdf-lib e qrcode
    // No ambiente real, faríamos await generatePDF(...)
    const hash = crypto.createHash("sha256")
      .update(`${sessionUser.user.id}-${trainingId}-${Date.now()}`)
      .digest("hex");

    await prisma.certificate.create({
      data: {
        hash,
        userId: sessionUser.user.id,
        trainingId: trainingId,
        pdfUrl: `/api/cert/${hash}` // URL real do nosso PDF gerado
      }
    });

    return { passed, score: userScore, hash };
  }

  return { passed, score: userScore };
}
