"use server";

import { auth } from "../../../auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import crypto from "crypto";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function acceptPolicyAction(policyVersionId: string, documentHash: string, ipAddress: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Não autorizado");
  }

  // Check if already accepted
  const existing = await prisma.acceptanceRecord.findFirst({
    where: {
      userId: session.user.id as string,
      policyVersionId,
    }
  });

  if (existing) {
    return { success: true, message: "Você já assinou este documento." };
  }

  await prisma.acceptanceRecord.create({
    data: {
      userId: session.user.id as string,
      policyVersionId,
      ipAddress,
      documentHash,
      userPositionAtTime: session.user.role // Simples auditoria de momentog grabbing the position
    }
  });

  return { success: true };
}
