import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const hashedPassword = await bcrypt.hash("senha123", 10);

  const tenant = await prisma.tenant.create({
    data: {
      name: "Gonçalves Jr. Advocacia",
      users: {
        create: {
          name: "Dr. Pedro Gonçalves Jr.",
          email: "admin@goncalvesjr.com.br",
          password: hashedPassword,
          role: "GESTOR",
        },
      },
    },
  });

  console.log("Seeding concluído!");
  console.log("Tenant ID:", tenant.id);
  console.log("Usuário criado: admin@goncalvesjr.com.br / senha123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
