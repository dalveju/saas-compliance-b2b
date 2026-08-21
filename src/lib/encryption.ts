import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
// Em produção, isso deve vir do .env (deve ter exatamente 32 bytes/caracteres)
// Ex: process.env.ENCRYPTION_KEY || "fallback_key_for_dev_only_32bytes"
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "vOvHAEt4qwPzU2xZ7F9oJ3mK8yR1cX5g"; 

/**
 * Criptografa um texto usando AES-256-GCM.
 * Retorna uma string no formato: iv:authTag:encryptedData (tudo em hex)
 */
export function encrypt(text: string): string {
  if (!text) return text;
  
  const iv = crypto.randomBytes(12); // GCM recomenda IV de 12 bytes
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
  
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

/**
 * Descriptografa um texto gerado pela função encrypt.
 */
export function decrypt(encryptedText: string): string {
  if (!encryptedText) return encryptedText;
  if (!encryptedText.includes(":")) return encryptedText; // Fallback se não estiver criptografado

  const parts = encryptedText.split(":");
  if (parts.length !== 3) throw new Error("Formato de criptografia inválido");

  const iv = Buffer.from(parts[0], "hex");
  const authTag = Buffer.from(parts[1], "hex");
  const encryptedData = parts[2];

  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");
  
  return decrypted;
}
