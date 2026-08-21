"use server";

import { auth } from "../../../auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function createPolicyAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "GESTOR" && session.user.role !== "SUPER_ADMIN")) {
    throw new Error("Não autorizado.");
  }

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const fileUrl = formData.get("fileUrl") as string; // The URL returned from our upload API

  if (!title || !fileUrl) {
    throw new Error("Título e Arquivo são obrigatórios. (Recebido: " + title + ", " + fileUrl + ")");
  }

  if (!session.user.tenantId) {
    throw new Error("Sessão não possui tenantId. Role: " + session.user.role);
  }

  try {
    // Transaction to create Policy and its first Version
    const policy = await prisma.policy.create({
      data: {
        title,
        description,
        tenantId: session.user.tenantId,
        versions: {
          create: {
            version: "1.0",
            fileUrl: fileUrl,
            status: "PUBLICADO", // Simplifying for now, should ideally be RASCUNHO -> APROVADO
          },
        },
      },
    });

    return { success: true, policyId: policy.id };
  } catch (error: any) {
    console.error("PRISMA ERROR DETAILS:", error);
    throw new Error(`Erro ao salvar no banco (Prisma): ${error.message}`);
  }
}
