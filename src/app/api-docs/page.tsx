"use client";

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 font-mono flex flex-col items-center">
      <div className="max-w-4xl w-full bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700">
        <h1 className="text-3xl font-bold text-green-400 mb-6">Swagger / OpenAPI (v1.0)</h1>
        <p className="text-gray-400 mb-8">Esta é uma representação da documentação das rotas internas do SaaS via OpenAPI.</p>
        
        <div className="space-y-4">
          <div className="bg-gray-700 p-4 rounded-md border-l-4 border-blue-500">
            <span className="bg-blue-600 text-white font-bold px-2 py-1 rounded mr-4">GET</span>
            <span className="text-xl">/api/files/[id]</span>
            <p className="text-gray-300 text-sm mt-2">Retorna o PDF da política para o leitor embutido.</p>
          </div>
          
          <div className="bg-gray-700 p-4 rounded-md border-l-4 border-green-500">
            <span className="bg-green-600 text-white font-bold px-2 py-1 rounded mr-4">POST</span>
            <span className="text-xl">/api/files/upload</span>
            <p className="text-gray-300 text-sm mt-2">Faz o upload do arquivo para o Storage S3 e retorna o Hash SHA-256 e a URL.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
