import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@db.prisma.io:5432/postgres?schema=public" });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const user = await prisma.user.findFirst();

  if (user) {
    await prisma.user.update({
      where: { id: user.id },
      data: { role: "SUPER_ADMIN" }
    });
    console.log(`Usuário ${user.email} promovido para SUPER_ADMIN!`);
  } else {
    console.log("Nenhum usuário encontrado.");
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
