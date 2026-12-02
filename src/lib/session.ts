import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 保持登入 7 天

function getKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("缺少環境變數 AUTH_SECRET（至少 32 字元）");
  return new TextEncoder().encode(secret);
}

/** 登入成功後呼叫：簽一個 JWT 放進 httpOnly cookie */
export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getKey());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true, // JavaScript 讀不到，防 XSS 偷 cookie
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // 防 CSRF
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** 讀 cookie 並驗證簽章與期限，失敗就回傳 null */
export async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: ["HS256"] });
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}
