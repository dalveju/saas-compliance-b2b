"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { decrypt, encrypt } from "../../lib/encryption";
import pg from "pg";
import { auth } from "../../../auth";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function fetchAdminReportsAction() {
  const sessionUser = await auth();
  if (!sessionUser?.user?.id) throw new Error("Não autorizado");

  try {
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      include: { messages: true }
    });

    const safeReports = reports.map(r => ({
      id: r.id,
      protocol: r.protocol,
      status: r.status,
      category: r.category,
      isAnonymous: r.isAnonymous,
      description: decrypt(r.description),
      reporterName: r.reporterName ? decrypt(r.reporterName) : null,
      reporterEmail: r.reporterEmail ? decrypt(r.reporterEmail) : null,
      createdAt: r.createdAt,
      messageCount: r.messages.length
    }));

    return { success: true, reports: safeReports };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateReportStatusAction(reportId: string, newStatus: string) {
  const sessionUser = await auth();
  if (!sessionUser?.user?.id) throw new Error("Não autorizado");

  try {
    await prisma.report.update({
      where: { id: reportId },
      data: { status: newStatus as any }
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
