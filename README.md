# Plataforma SaaS de Compliance e Governança Corporativa

Este é o repositório base para a plataforma multitenant de Gestão de Políticas (Legal Hold) e Treinamentos (Fase 1 e 2).
O projeto foi construído sobre as tecnologias mais modernas e focando em escalabilidade, segurança (Trilhas de Auditoria) e qualidade de código.

## 🚀 Tecnologias Utilizadas

- **Framework:** Next.js 15+ (App Router, Server Actions, Turbopack)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS (com Design System Obsidian & Dourado)
- **Banco de Dados:** PostgreSQL (via Prisma ORM)
- **Autenticação:** NextAuth (v5)

## 📦 Como Rodar o Projeto

### Pré-requisitos
- Node.js v18+ 
- NPM ou Yarn
- PostgreSQL (pode ser via Docker ou banco em nuvem)

### Passo a Passo

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configuração de Variáveis de Ambiente:**
   Crie um arquivo `.env` na raiz do projeto contendo as seguintes chaves:
   ```env
   # URL de Conexão do seu Banco de Dados PostgreSQL
   DATABASE_URL="postgres://usuario:senha@localhost:5432/meubanco"
   
   # Chave Secreta para a criptografia dos tokens do NextAuth
   AUTH_SECRET="gerar-hash-seguro-aqui"
   ```

3. **Iniciando o Banco de Dados (Prisma):**
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

4. **Popular Banco de Dados Inicial (Seed):**
   *(Opcional: Cria a estrutura de Tenant e um Usuário Gestor padrão)*
   ```bash
   npx tsx seed.ts
   ```

5. **Subir o Servidor de Desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse a aplicação em `http://localhost:3000`.

## 🐳 Rodando via Docker (Recomendado para Produção)

Para executar o projeto de forma isolada, utilize os comandos:
```bash
docker build -t saas-compliance-app .
docker run -p 3000:3000 saas-compliance-app
```
*(Lembre-se de passar o arquivo .env no comando docker run via `--env-file .env`)*

## 📚 Documentação da API (Swagger/OpenAPI)
A documentação interativa das rotas da API pode ser acessada em ambiente local através da rota:
`http://localhost:3000/api-docs`

---
*Documento mantido pelas diretrizes do DRT 2.0*
