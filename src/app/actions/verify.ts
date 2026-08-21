"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function verifyReceiptAction(receiptHash: string) {
  try {
    const record = await prisma.acceptanceRecord.findUnique({
      where: { receiptHash },
      include: {
        user: true,
        policyVersion: {
          include: { policy: { include: { tenant: true } } }
        }
      }
    });

    if (!record) {
      return { success: false, error: "Registro não encontrado ou Hash inválido." };
    }

    return { 
      success: true, 
      data: {
        tenantName: record.policyVersion.policy.tenant.name,
        policyTitle: record.policyVersion.policy.title,
        version: record.policyVersion.version,
        userName: record.user.name,
        userEmail: record.user.email,
        userPosition: record.userPositionAtTime,
        acceptedAt: record.acceptedAt.toISOString(),
        ipAddress: record.ipAddress,
        documentHash: record.documentHash
      }
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
