"use server";

import { auth } from "../../../auth";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import * as xlsx from "xlsx";
import bcrypt from "bcryptjs";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function importUsersAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "GESTOR") {
    throw new Error("Não autorizado.");
  }

  const file = formData.get("file") as File;
  if (!file) throw new Error("Arquivo não encontrado.");

  // Ler o buffer do arquivo
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Fazer o parsing do Excel
  const workbook = xlsx.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  // Transformar a aba em um array de objetos JSON
  const rawData: Array<Record<string, any>> = xlsx.utils.sheet_to_json(worksheet);

  let insertedCount = 0;
  let duplicatedCount = 0;

  // Gerar senha padrão para novos usuários do Excel
  const defaultPassword = await bcrypt.hash("mudar123", 10);

  // Iterar pelas linhas do Excel (Idealmente usando transações ou insertMany)
  for (const row of rawData) {
    // Normalizar as chaves do objeto para minúsculas
    const normalizedRow: Record<string, any> = {};
    for (const key in row) {
      normalizedRow[key.trim().toLowerCase()] = row[key];
    }

    const nome = normalizedRow["nome"] || normalizedRow["name"] || normalizedRow["nome completo"] || "Colaborador (Importado)";
    const email = normalizedRow["email"] || normalizedRow["e-mail"] || normalizedRow["e mail"];

    if (!email) continue;

    const emailStr = String(email).trim().toLowerCase();

    // Validar duplicado
    const existing = await prisma.user.findUnique({
      where: { email: emailStr }
    });

    if (existing) {
      duplicatedCount++;
      continue;
    }

    // Criar o usuário 
    // Em um cenário real completo, nós faríamos o link com os IDs de cargo e departamento,
    // se não existirem no banco de dados nós criaríamos dinamicamente!
    await prisma.user.create({
      data: {
        name: String(nome).trim(),
        email: emailStr,
        password: defaultPassword,
        tenantId: session.user.tenantId,
        role: "COLABORADOR" // Cargo de sistema
      }
    });

    insertedCount++;
  }

  if (insertedCount === 0 && duplicatedCount === 0) {
    if (rawData.length === 0) {
      throw new Error("A planilha parece estar vazia ou a primeira aba não tem dados.");
    }
    const sampleKeys = Object.keys(rawData[0]);
    throw new Error(`Nenhum usuário foi importado. Verifique os nomes das colunas na primeira linha. Colunas encontradas: ${sampleKeys.join(", ")}`);
  }

  return { success: true, inserted: insertedCount, duplicated: duplicatedCount };
}
