import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

export const dynamic = 'force-dynamic';

export async function GET() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const user = await prisma.user.findUnique({
      where: { email: "admin@goncalvesjr.com.br" }
    });
    
    if (!user) return NextResponse.json({ error: "User not found in DB!" });

    // Test password match
    const passwordsMatch = await bcrypt.compare("admin123", user.password);

    // Get tenant status
    const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId } });

    return NextResponse.json({ 
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
      },
      tenant: {
        id: tenant?.id,
        isActive: tenant?.isActive
      },
      passwordMatch: passwordsMatch
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message });
  }
}
