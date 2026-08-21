import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function run() { 
  const pv = await prisma.policyVersion.findFirst(); 
  console.log("REAL_ID:", pv?.id); 
} 
run().finally(() => prisma.$disconnect());
