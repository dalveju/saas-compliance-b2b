import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

// Initialize Prisma client globally to avoid connection exhaustion in dev
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

let prisma: PrismaClient;
if (globalForPrisma.prisma) {
  prisma = globalForPrisma.prisma;
} else {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  prisma = new PrismaClient({ adapter });
}

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) return null;

          const user = await prisma.user.findUnique({
            where: { email: credentials.email as string },
          });

          if (!user) {
            console.log("Login failed: User not found");
            return null;
          }

          if (user.role === "COLABORADOR") {
            const tenant = await prisma.tenant.findUnique({
              where: { id: user.tenantId ?? undefined }
            });
            if (!tenant || !tenant.isActive) {
              console.log("Login failed: Tenant is inactive and user is COLABORADOR");
              throw new Error("Sua assinatura foi suspensa. Contate o suporte da sua empresa.");
            }
          }

          if (!user || !user.password || !credentials.password) return null;
          
          const passwordsMatch = await bcrypt.compare(
            credentials.password as string,
            user.password
          );

          if (passwordsMatch) {
            return {
              id: user.id,
              email: user.email,
              name: user.name,
              tenantId: user.tenantId,
              role: user.role,
              mustChangePassword: user.mustChangePassword
            } as any;
          }

          console.log("Login failed: Password mismatch");
          return null;
        } catch (error) {
          console.error("Authorize error:", error);
          return null;
        }
      },
    }),
  ],
});
