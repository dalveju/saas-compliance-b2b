"use server";

import { auth } from "../../../auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export type QuestionPayload = {
  text: string;
  options: { text: string; isCorrect: boolean }[];
};

export async function createTrainingAction(
  title: string,
  youtubeUrl: string,
  passingScore: number,
  questions: QuestionPayload[]
) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "GESTOR") {
    throw new Error("Não autorizado");
  }

  if (!title || !youtubeUrl) {
    throw new Error("Título e URL do YouTube são obrigatórios.");
  }

  if (questions.length === 0) {
    throw new Error("Adicione pelo menos uma pergunta ao questionário.");
  }

  // Extração do ID do YouTube a partir da URL
  // Suporta vários formatos (youtube.com/watch?v=ID, youtu.be/ID)
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
  const match = youtubeUrl.match(regex);
  const youtubeId = match ? match[1] : youtubeUrl; // fallback se o usuário já tiver colado o ID puro

  if (youtubeId.length !== 11) {
    throw new Error("URL do YouTube inválida.");
  }

  // Criação Atômica: Training -> Questions -> Options
  const training = await prisma.training.create({
    data: {
      title,
      youtubeId,
      passScore: passingScore,
      timeLimit: 60, // Fixo para simplificar
      tenantId: session.user.tenantId as string,
      questions: {
        create: questions.map(q => ({
          text: q.text,
          options: {
            create: q.options.map(opt => ({
              text: opt.text,
              isCorrect: opt.isCorrect
            }))
          }
        }))
      }
    }
  });

  return { success: true, trainingId: training.id };
}

export async function deleteTrainingAction(trainingId: string) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "GESTOR") {
    throw new Error("Não autorizado");
  }

  // Verifica se o treinamento pertence ao tenant
  const training = await prisma.training.findUnique({
    where: { id: trainingId }
  });

  if (!training || training.tenantId !== session.user.tenantId) {
    throw new Error("Treinamento não encontrado.");
  }

  // A deleção em cascata (Cascade) depende de como o schema foi configurado. 
  // O Prisma exige exclusão manual das dependências caso não haja onDelete: Cascade no schema.
  // Como não configuramos Cascade no schema, excluímos manualmente na ordem reversa:
  
  // 1. Encontrar as perguntas
  const questions = await prisma.question.findMany({ where: { trainingId } });
  const questionIds = questions.map(q => q.id);

  // 2. Excluir as opções
  await prisma.option.deleteMany({ where: { questionId: { in: questionIds } } });

  // 3. Excluir perguntas
  await prisma.question.deleteMany({ where: { trainingId } });

  // 4. Excluir sessões e certificados associados
  await prisma.trainingSession.deleteMany({ where: { trainingId } });
  await prisma.certificate.deleteMany({ where: { trainingId } });

  // 5. Excluir treinamento
  await prisma.training.delete({ where: { id: trainingId } });

  return { success: true };
}
