"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { auth } from "../../../auth";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function fetchTenantsAction() {
  const sessionUser = await auth();
  if (sessionUser?.user?.role !== "SUPER_ADMIN") {
    throw new Error("Acesso negado. Apenas SUPER_ADMIN.");
  }

  try {
    const tenants = await prisma.tenant.findMany({
      include: {
        _count: {
          select: { users: true, reports: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return { success: true, tenants };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function toggleTenantStatusAction(tenantId: string, currentStatus: boolean) {
  const sessionUser = await auth();
  if (sessionUser?.user?.role !== "SUPER_ADMIN") {
    throw new Error("Acesso negado. Apenas SUPER_ADMIN.");
  }

  try {
    await prisma.tenant.update({
      where: { id: tenantId },
      data: { isActive: !currentStatus }
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
