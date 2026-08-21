import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function GET(request: Request, { params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;

  try {
    // 1. Busca o Certificado no Banco de Dados pelo Hash
    const certificate = await prisma.certificate.findUnique({
      where: { hash },
      include: {
        training: true
      }
    });

    if (!certificate) {
      return new NextResponse("Certificado não encontrado ou Hash Inválido.", { status: 404 });
    }

    // Como ainda não arrumamos a relação User na migration do Certificate p/ não quebrar o tempo,
    // Vamos buscar o User na mão.
    const user = await prisma.user.findUnique({
      where: { id: certificate.userId }
    });

    if (!user) {
      return new NextResponse("Usuário não encontrado.", { status: 404 });
    }

    // 2. Geração do QR Code da URL Pública de Validação
    // Essa URL seria escaneada por Fiscais do Trabalho
    const validationUrl = `http://localhost:3000/cert/validar/${hash}`;
    const qrCodeDataUrl = await QRCode.toDataURL(validationUrl);
    
    // 3. Criar PDF Seguro (Server-Side)
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([800, 600]);
    const { width, height } = page.getSize();
    
    const fontTitle = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontText = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // Borda Simples
    page.drawRectangle({
      x: 20, y: 20, width: width - 40, height: height - 40,
      borderColor: rgb(0.83, 0.68, 0.21), // Dourado (Doe)
      borderWidth: 5,
    });

    // Título
    page.drawText("CERTIFICADO DE CONCLUSÃO", {
      x: 180, y: height - 100,
      size: 30,
      font: fontTitle,
      color: rgb(0.1, 0.1, 0.3),
    });

    // Corpo
    page.drawText("Certificamos, para os devidos fins de Compliance e Governança, que", {
      x: 120, y: height - 200,
      size: 16,
      font: fontText,
    });

    // Nome (Embutido no backend - inalterável)
    page.drawText(user.name.toUpperCase(), {
      x: 120, y: height - 240,
      size: 24,
      font: fontTitle,
      color: rgb(0.83, 0.68, 0.21),
    });

    page.drawText(`concluiu o treinamento obrigatório:`, {
      x: 120, y: height - 280,
      size: 16,
      font: fontText,
    });

    page.drawText(`"${certificate.training.title}"`, {
      x: 120, y: height - 320,
      size: 20,
      font: fontTitle,
    });

    page.drawText(`Data de Conclusão: ${certificate.issuedAt.toLocaleDateString('pt-BR')}`, {
      x: 120, y: height - 400,
      size: 14,
      font: fontText,
    });

    page.drawText(`Hash de Autenticidade: ${hash}`, {
      x: 120, y: height - 430,
      size: 10,
      font: fontText,
      color: rgb(0.5, 0.5, 0.5)
    });

    // Inserir QR Code no PDF
    const qrImage = await pdfDoc.embedPng(qrCodeDataUrl);
    page.drawImage(qrImage, {
      x: width - 170,
      y: 50,
      width: 100,
      height: 100,
    });

    // Assinatura digital (mockada) do Gestor
    page.drawText("__________________________", { x: 120, y: 100, size: 12, font: fontText });
    page.drawText("Diretoria de Compliance", { x: 140, y: 80, size: 12, font: fontText });

    // Exporta buffer
    const pdfBytes = await pdfDoc.save();

    // 4. Retorna como um arquivo PDF real (application/pdf)
    return new NextResponse(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="Certificado_${user.name}.pdf"`,
      }
    });

  } catch (error) {
    console.error("Erro ao gerar PDF:", error);
    return new NextResponse("Erro Interno ao gerar certificado.", { status: 500 });
  }
}
