import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Iniciando Seed da Fase 2 (Treinamentos)...");

  // Pega o Tenant padrão já criado na Fase 1
  const tenant = await prisma.tenant.findFirst();
  if (!tenant) {
    throw new Error("Nenhum Tenant encontrado. Rode o seed da Fase 1 primeiro.");
  }

  // Cria um Treinamento
  const training = await prisma.training.create({
    data: {
      tenantId: tenant.id,
      title: "Segurança da Informação e Compliance 2026",
      youtubeId: "dQw4w9WgXcQ", // Vídeo Mockado
      passScore: 70, // 70% de acerto necessário
      timeLimit: 5,  // 5 minutos
      questions: {
        create: [
          {
            text: "Qual a regra mais importante da política de 'Mesa Limpa'?",
            options: {
              create: [
                { text: "Deixar documentos confidenciais visíveis apenas para os colegas de setor.", isCorrect: false },
                { text: "Nunca deixar senhas anotadas em post-its colados no monitor.", isCorrect: true },
                { text: "Guardar os documentos em gavetas sem chave.", isCorrect: false }
              ]
            }
          },
          {
            text: "Ao receber um e-mail com remetente desconhecido solicitando clicar em um link urgente, o que você deve fazer?",
            options: {
              create: [
                { text: "Clicar no link apenas para ver do que se trata e fechar rapidamente.", isCorrect: false },
                { text: "Encaminhar para toda a equipe perguntando se alguém conhece.", isCorrect: false },
                { text: "Reportar imediatamente para o time de TI e não clicar no link.", isCorrect: true }
              ]
            }
          }
        ]
      }
    }
  });

  console.log(`Treinamento criado com sucesso! ID: ${training.id}`);
  console.log("Acesse: http://localhost:3000/dashboard/trainings/" + training.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
