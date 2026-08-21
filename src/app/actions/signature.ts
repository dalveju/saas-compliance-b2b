"use server";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { auth } from "../../../auth";
import pg from "pg";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import crypto from "crypto";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function setupSignaturePinAction(pin: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autorizado");

  try {
    const hashedPin = await bcrypt.hash(pin, 10);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { signaturePin: hashedPin }
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function checkHasPinAction() {
  const session = await auth();
  if (!session?.user?.id) return { hasPin: false };

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  return { hasPin: !!user?.signaturePin };
}

export async function signPolicyAction(policyId: string, pin: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autorizado");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { position: true, department: true }
  });

  if (!user?.signaturePin) {
    return { success: false, error: "PIN não cadastrado" };
  }

  const pinMatches = await bcrypt.compare(pin, user.signaturePin);
  if (!pinMatches) {
    return { success: false, error: "PIN incorreto" };
  }

  // Obter IP
  const headersList = await headers();
  const ipAddress = headersList.get("x-forwarded-for") || "127.0.0.1";

  // Find the active policy version
  const activeVersion = await prisma.policyVersion.findFirst({
    where: { policyId: policyId, status: "PUBLICADO" },
    orderBy: { createdAt: "desc" }
  });

  if (!activeVersion) {
    return { success: false, error: "Versão publicada não encontrada para esta política" };
  }

  // Gerar Hash do Documento + Dados
  const timestamp = new Date().toISOString();
  const documentHashData = `${activeVersion.id}-${user.id}-${timestamp}-${ipAddress}`;
  const documentHash = crypto.createHash("sha256").update(documentHashData).digest("hex");

  // Hash do Recibo
  const receiptHash = crypto.createHash("sha256").update(documentHash + "RECEIPT").digest("hex");

  try {
    const record = await prisma.acceptanceRecord.create({
      data: {
        userId: user.id,
        policyVersionId: activeVersion.id,
        ipAddress,
        documentHash,
        receiptHash,
        userPositionAtTime: user.position?.name || "Colaborador",
        acceptedAt: new Date(timestamp)
      }
    });

    return { success: true, receiptHash: record.receiptHash };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function generateReceiptPDFAction(receiptHash: string) {
  try {
    const record = await prisma.acceptanceRecord.findUnique({
      where: { receiptHash },
      include: {
        user: true,
        policyVersion: {
          include: { policy: { include: { tenant: true } } }
        }
      }
    });

    if (!record) throw new Error("Recibo não encontrado");

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const { height } = page.getSize();
    let y = height - 50;

    const drawText = (text: string, size = 12, isBold = false) => {
      page.drawText(text, { x: 50, y, size, font: isBold ? boldFont : font, color: rgb(0, 0, 0) });
      y -= size + 8;
    };

    drawText(`CERTIFICADO DE ASSINATURA ELETRÔNICA`, 18, true);
    y -= 20;

    drawText(`Empresa: ${record.policyVersion.policy.tenant.name}`, 12, true);
    drawText(`Documento: ${record.policyVersion.policy.title} (Versão: ${record.policyVersion.version})`, 12);
    y -= 10;

    drawText(`DADOS DO ASSINANTE:`, 14, true);
    drawText(`Nome: ${record.user.name}`);
    drawText(`Email: ${record.user.email}`);
    drawText(`Cargo no momento: ${record.userPositionAtTime}`);
    y -= 10;

    drawText(`METADADOS DE AUTENTICAÇÃO:`, 14, true);
    drawText(`Data/Hora (UTC): ${record.acceptedAt.toISOString()}`);
    drawText(`Endereço IP: ${record.ipAddress}`);
    y -= 10;

    drawText(`CRIPTOGRAFIA E INTEGRIDADE:`, 14, true);
    drawText(`Hash SHA-256 do Documento:`);
    drawText(record.documentHash, 10);
    y -= 10;
    drawText(`Chave de Verificação (Recibo):`);
    drawText(record.receiptHash || "N/A", 10);

    y -= 40;
    drawText(`Este documento possui validade jurídica.`, 10, true);
    drawText(`A autenticidade pode ser verificada no portal da Plataforma.`, 10);

    const pdfBytes = await pdfDoc.save();
    return { success: true, pdfBase64: Buffer.from(pdfBytes).toString("base64") };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
