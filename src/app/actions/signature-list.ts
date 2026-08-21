"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { auth } from "../../../auth";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function fetchMySignaturesAction() {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Não autorizado" };

  try {
    const signatures = await prisma.acceptanceRecord.findMany({
      where: { userId: session.user.id },
      include: {
        policyVersion: {
          include: { policy: true }
        }
      },
      orderBy: { acceptedAt: "desc" }
    });

    return { success: true, signatures };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
