import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const { auth } = NextAuth(authConfig);

// Rate limiting state (simplificado para demonstração em memória)
// Em produção serverless, deveria usar Redis (Upstash) ou DB
const rateLimitMap = new Map<string, { count: number, timestamp: number }>();
const LIMIT = 5; // max requests
const WINDOW_MS = 60 * 1000; // 1 minuto

export default auth((req: NextRequest) => {
  // 1. Rate Limiting para rotas públicas sensíveis (Canal de Denúncia)
  if (req.nextUrl.pathname.startsWith("/api/reports") && req.method === "POST") {
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "127.0.0.1";
    const now = Date.now();
    const windowStart = now - WINDOW_MS;

    const currentLimit = rateLimitMap.get(ip);

    if (!currentLimit || currentLimit.timestamp < windowStart) {
      rateLimitMap.set(ip, { count: 1, timestamp: now });
    } else {
      if (currentLimit.count >= LIMIT) {
        return new NextResponse(
          JSON.stringify({ error: "Too many requests, please try again later." }),
          { status: 429, headers: { "Content-Type": "application/json" } }
        );
      }
      currentLimit.count += 1;
      rateLimitMap.set(ip, currentLimit);
    }
  }

  // 2. Prossegue para o roteamento/NextAuth normal
  return NextResponse.next();
});

export const config = {
  // O middleware roda em quase todas as rotas
  matcher: ["/((?!_next/static|_next/image|.*\\.png$).*)"],
};
