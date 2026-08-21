"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { decrypt, encrypt } from "../../lib/encryption";
import bcrypt from "bcryptjs";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function fetchTrackedReportAction(protocol: string, passwordRaw: string) {
  try {
    const report = await prisma.report.findUnique({
      where: { protocol },
      include: { messages: { orderBy: { createdAt: "asc" } } }
    });

    if (!report) throw new Error("Protocolo não encontrado.");

    const isValid = await bcrypt.compare(passwordRaw, report.passwordHash);
    if (!isValid) throw new Error("Senha inválida.");

    // Descriptografa dados para exibir ao denunciante
    const decryptedDesc = decrypt(report.description);
    
    // Mapeia mensagens
    const safeMessages = report.messages.map(m => ({
      id: m.id,
      content: decrypt(m.content),
      isFromInvestigator: m.isFromInvestigator,
      createdAt: m.createdAt
    }));

    return {
      success: true,
      report: {
        protocol: report.protocol,
        status: report.status,
        category: report.category,
        description: decryptedDesc,
        messages: safeMessages
      }
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function sendReplyAction(protocol: string, content: string) {
  try {
    const report = await prisma.report.findUnique({ where: { protocol } });
    if (!report) throw new Error("Denúncia não encontrada.");

    const encryptedContent = encrypt(content);

    await prisma.reportMessage.create({
      data: {
        reportId: report.id,
        isFromInvestigator: false, // Denunciante respondendo
        content: encryptedContent
      }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
