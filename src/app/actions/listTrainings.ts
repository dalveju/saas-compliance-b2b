"use server";

import { auth } from "../../../auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function fetchTrainingsListAction() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Não logado");
  }

  const trainings = await prisma.training.findMany({
    where: { tenantId: session.user.tenantId as string },
    orderBy: { createdAt: "desc" },
    include: {
      sessions: {
        where: { userId: session.user.id },
        orderBy: { startedAt: "desc" },
        take: 1
      },
      certificates: {
        where: { userId: session.user.id },
        take: 1
      }
    }
  });

  return { success: true, data: trainings };
}

export async function fetchAdminTrainingsAction() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "GESTOR") {
    throw new Error("Não autorizado");
  }

  const trainings = await prisma.training.findMany({
    where: { tenantId: session.user.tenantId as string },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          certificates: true,
          sessions: true
        }
      }
    }
  });

  return { success: true, data: trainings };
}
