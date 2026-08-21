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
  
  // Criar Tenant Teste
  const tenant = await prisma.tenant.create({
    data: {
      name: "Acme Corp (Teste)",
    }
  });

  // Criar GESTOR
  const user = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      name: "Gestor de Teste",
      email: "gestor@acme.com",
      password: hash,
      role: "GESTOR"
    }
  });

  console.log("=== USUÁRIO GESTOR CRIADO ===");
  console.log("Email:", user.email);
  console.log("Senha: 123456");
}

main().catch(console.error).finally(() => prisma.$disconnect());
