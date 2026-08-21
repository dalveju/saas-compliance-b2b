import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export default async function CertificatesPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // Busca os certificados do usuário autenticado
  const userCertificates = await prisma.certificate.findMany({
    where: { userId: session.user.id },
    include: { training: true },
    orderBy: { issuedAt: "desc" }
  });

  return (
    <div className="min-h-screen bg-obsidian text-white p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-12 border-b border-doe/20 pb-4">
          <div>
            <h1 className="text-3xl font-serif text-doe font-bold">
              Meus Certificados
            </h1>
            <p className="text-gray-400 font-sans text-sm mt-1">
              Consulte e baixe os seus certificados de conclusão de treinamentos.
            </p>
          </div>
          <a href="/dashboard" className="px-4 py-2 bg-navy border border-gray-600 rounded text-sm hover:bg-gray-800 transition-colors font-sans">
            Voltar ao Painel
          </a>
        </header>

        {userCertificates.length === 0 ? (
          <div className="bg-navy p-8 rounded-xl border border-gray-800 text-center">
            <p className="text-gray-400">Você ainda não possui certificados.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userCertificates.map(cert => (
              <div key={cert.id} className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg flex flex-col justify-between">
                <div>
                  <span className="text-xs text-gray-500 uppercase tracking-wider block mb-2">
                    Emitido em: {cert.issuedAt.toLocaleDateString("pt-BR")}
                  </span>
                  <h3 className="font-bold text-white text-lg mb-6 leading-tight">{cert.training.title}</h3>
                </div>
                <a 
                  href={cert.pdfUrl} 
                  target="_blank"
                  className="inline-block py-2 px-4 border border-doe text-doe rounded-md hover:bg-doe hover:text-obsidian transition-colors font-bold uppercase tracking-wider text-sm text-center"
                >
                  Visualizar PDF
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
