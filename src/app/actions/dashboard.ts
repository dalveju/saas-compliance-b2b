"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { auth } from "../../../auth";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function fetchDashboardStatsAction() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autorizado");

  const tenantId = session.user.tenantId as string;

  try {
    // 1. Políticas
    const usersCount = await prisma.user.count({ where: { tenantId } });
    const policies = await prisma.policy.findMany({
      where: { tenantId },
      include: { versions: { include: { acceptances: true } } }
    });
    
    let totalPoliciesExpected = 0;
    let totalPoliciesSigned = 0;

    policies.forEach(p => {
      // Pega a versão ativa
      const activeVersion = p.versions.find(v => v.status === "PUBLICADO");
      if (activeVersion) {
        totalPoliciesExpected += usersCount; // assumindo que todos devem assinar
        totalPoliciesSigned += activeVersion.acceptances.length;
      }
    });

    const policiesCompliance = totalPoliciesExpected > 0 
      ? Math.round((totalPoliciesSigned / totalPoliciesExpected) * 100) 
      : 0;

    // 2. EAD / Treinamentos
    const sessions = await prisma.trainingSession.findMany({
      where: { user: { tenantId } }
    });
    const completedSessions = sessions.filter(s => s.passed).length;
    const certificates = await prisma.certificate.count({ where: { training: { tenantId } } });

    // 3. Denúncias
    const reports = await prisma.report.findMany({ where: { tenantId } });
    const reportsOpen = reports.filter(r => r.status !== "CONCLUIDA").length;
    const reportsClosed = reports.filter(r => r.status === "CONCLUIDA").length;

    // Distribuição por Status
    const reportsByStatus = [
      { name: "Nova", value: reports.filter(r => r.status === "NOVA").length },
      { name: "Em Análise", value: reports.filter(r => r.status === "EM_ANALISE").length },
      { name: "Aguardando", value: reports.filter(r => r.status === "AGUARDANDO_RESPOSTA").length },
      { name: "Concluída", value: reportsClosed }
    ];

    // Compliance Geral (Média de assinaturas e EAD)
    const eadCompliance = sessions.length > 0 ? Math.round((completedSessions / sessions.length) * 100) : 0;
    
    // Dados para gráfico de rosca (Donut)
    const complianceData = [
      { name: "Conforme", value: policiesCompliance + eadCompliance },
      { name: "Pendente", value: 200 - (policiesCompliance + eadCompliance) } // 200 = 100% pol + 100% ead
    ];

    return {
      success: true,
      data: {
        policies: { 
          signed: totalPoliciesSigned, 
          expected: totalPoliciesExpected, 
          rate: policiesCompliance,
          list: policies.map(p => ({
            id: p.id,
            title: p.title,
            version: p.versions.find(v => v.status === "PUBLICADO")?.version || "1.0",
            isSigned: p.versions.find(v => v.status === "PUBLICADO")?.acceptances.some(a => a.userId === session.user.id)
          }))
        },
        ead: { completed: completedSessions, total: sessions.length, certificates },
        reports: { open: reportsOpen, closed: reportsClosed, byStatus: reportsByStatus },
        complianceData,
        userRole: session.user.role
      }
    };

  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
