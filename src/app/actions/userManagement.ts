"use server";

import { auth } from "../../../auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function resetPasswordAction(userId: string) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "GESTOR") {
    throw new Error("Não autorizado");
  }

  // Verificar se o usuário pertence ao mesmo Tenant
  const targetUser = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!targetUser || targetUser.tenantId !== session.user.tenantId) {
    throw new Error("Usuário não encontrado.");
  }

  // Definir senha provisória padrão
  const tempPasswordHash = await bcrypt.hash("mudar123", 10);

  await prisma.user.update({
    where: { id: userId },
    data: {
      password: tempPasswordHash,
      mustChangePassword: true
    }
  });

  return { success: true };
}

export async function updatePersonalPasswordAction(newPassword: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Não logado");
  }

  if (newPassword.length < 6) {
    throw new Error("A nova senha deve ter no mínimo 6 caracteres.");
  }

  const hash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      password: hash,
      mustChangePassword: false
    }
  });

  return { success: true };
}

export async function fetchUsersAction() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "GESTOR") {
    throw new Error(`Não autorizado. Seu perfil é: ${session?.user?.role || 'Desconhecido'}. Apenas GESTOR pode acessar esta tela.`);
  }

  const users = await prisma.user.findMany({
    where: { tenantId: session.user.tenantId as string },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      mustChangePassword: true
    },
    orderBy: { name: "asc" }
  });

  return { success: true, data: users };
}

export async function createUserAction(name: string, email: string) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "GESTOR") {
    throw new Error("Não autorizado");
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error("E-mail já cadastrado no sistema.");
  }

  // Senha padrão temporária
  const tempPasswordHash = await bcrypt.hash("mudar123", 10);

  const newUser = await prisma.user.create({
    data: {
      tenantId: session.user.tenantId as string,
      name,
      email,
      password: tempPasswordHash,
      role: "COLABORADOR",
      mustChangePassword: true
    }
  });

  return { success: true, userId: newUser.id };
}

export async function deleteUserAction(userId: string) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "GESTOR") {
    throw new Error("Não autorizado");
  }

  // Prevenir suicídio da própria conta
  if (session.user.id === userId) {
    throw new Error("Você não pode deletar sua própria conta.");
  }

  // Verificar se o usuário pertence ao tenant do Gestor
  const targetUser = await prisma.user.findUnique({ where: { id: userId } });
  if (!targetUser || targetUser.tenantId !== session.user.tenantId) {
    throw new Error("Usuário não encontrado.");
  }

  // Exclusão manual em cascata
  await prisma.trainingSession.deleteMany({ where: { userId } });
  await prisma.certificate.deleteMany({ where: { userId } });
  await prisma.acceptanceRecord.deleteMany({ where: { userId } });
  
  await prisma.user.delete({ where: { id: userId } });

  return { success: true };
}
