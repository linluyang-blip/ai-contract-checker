import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

const VERSION = "v1";

/**
 * 從 AUTH_SECRET 衍生出專門用來加密 API 金鑰的 256-bit 密鑰。
 * 注意：更換 AUTH_SECRET 後，已儲存的金鑰會無法解密，使用者需重新輸入。
 */
function getKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("缺少環境變數 AUTH_SECRET（至少 32 字元）");
  return Buffer.from(hkdfSync("sha256", secret, "ai-contract-checker", "gemini-api-key", 32));
}

/**
 * AES-256-GCM 加密。`context`（例如使用者 ID）作為附加驗證資料，
 * 把密文綁定到該使用者：就算資料庫被竄改、把密文搬到別人帳號，也解不開。
 */
export function encryptSecret(plain: string, context: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  cipher.setAAD(Buffer.from(context));
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv.toString("base64url"), tag.toString("base64url"), data.toString("base64url")].join(":");
}

/** 解密失敗（密鑰更換、資料被竄改）回傳 null */
export function decryptSecret(payload: string, context: string): string | null {
  try {
    const [version, iv, tag, data] = payload.split(":");
    if (version !== VERSION || !iv || !tag || !data) return null;
    const decipher = createDecipheriv("aes-256-gcm", getKey(), Buffer.from(iv, "base64url"));
    decipher.setAAD(Buffer.from(context));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
