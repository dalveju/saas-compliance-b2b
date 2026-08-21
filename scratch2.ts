import { config } from "dotenv";
config();
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hash = await bcrypt.hash("123456", 10);
  
  // Find Acme Corp Tenant
  const tenant = await prisma.tenant.findFirst({
    where: { name: "Acme Corp (Teste)" }
  });

  if (!tenant) throw new Error("Tenant not found");

  // Criar COLABORADOR
  const user = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      name: "João Colaborador",
      email: "colaborador@acme.com",
      password: hash,
      role: "COLABORADOR"
    }
  });

  console.log("=== USUÁRIO COLABORADOR CRIADO ===");
  console.log("Email:", user.email);
  console.log("Senha: 123456");
}

main().catch(console.error).finally(() => prisma.$disconnect());
