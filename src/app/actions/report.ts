"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { encrypt } from "../../lib/encryption";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function submitReportAction(formData: FormData) {
  try {
    const tenant = await prisma.tenant.findFirst();
    if (!tenant) throw new Error("Erro interno de tenant.");

    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const isAnonymous = formData.get("isAnonymous") === "true";
    let reporterName = formData.get("reporterName") as string | null;
    let reporterEmail = formData.get("reporterEmail") as string | null;

    if (isAnonymous) {
      reporterName = null;
      reporterEmail = null;
    }

    // Gera protocolo único: ex TK-8F92-BR
    const protocol = `TK-${crypto.randomBytes(2).toString("hex").toUpperCase()}-BR`;
    
    // Gera senha segura
    const rawPassword = crypto.randomBytes(4).toString("hex");
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    // Criptografa dados sensíveis antes de ir pro banco (AES-256-GCM)
    const encryptedDescription = encrypt(description);
    const encryptedName = reporterName ? encrypt(reporterName) : null;
    const encryptedEmail = reporterEmail ? encrypt(reporterEmail) : null;

    await prisma.report.create({
      data: {
        tenantId: tenant.id,
        protocol,
        passwordHash,
        isAnonymous,
        category: category as any,
        description: encryptedDescription,
        reporterName: encryptedName,
        reporterEmail: encryptedEmail,
        status: "NOVA",
      }
    });

    return {
      success: true,
      protocol,
      password: rawPassword
    };
  } catch (error: any) {
    return { success: false, error: error.message || "Unknown error" };
  }
}
