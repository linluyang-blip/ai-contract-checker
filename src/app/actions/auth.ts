"use server";

import bcrypt from "bcryptjs";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { createSession, deleteSession } from "@/lib/session";
import { User } from "@/models/User";

export type AuthState = { error?: string; email?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 12;

/**
 * 回傳錯誤訊息給表單。
 * 呼叫 refresh() 讓 Next 在 action 結束後切到一般的 render 階段；
 * 不然在 JS 尚未載入就送出表單（無 JS 的表單提交）時，dev 模式重新渲染頁面
 * 讀 cookies() 會丟出 Next.js 16.4 的 InvariantError。
 */
function fail(error: string, email: string): AuthState {
  refresh();
  return { error, email };
}

function readForm(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  };
}

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readForm(formData);
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (!EMAIL_RE.test(email)) return fail("請輸入有效的 Email", email);
  if (password.length < 8) return fail("密碼至少需要 8 個字元", email);
  if (password.length > 72) return fail("密碼最多 72 個字元", email); // bcrypt 上限
  if (password !== confirm) return fail("兩次輸入的密碼不一致", email);

  await connectDB();
  if (await User.exists({ email })) return fail("這個 Email 已經註冊過了", email);

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  let userId: string;
  try {
    const user = await User.create({ email, passwordHash });
    userId = user._id.toString();
  } catch (err) {
    // 兩個請求同時註冊同一個 Email 時，unique index 會擋下來
    if ((err as { code?: number }).code === 11000) {
      return fail("這個 Email 已經註冊過了", email);
    }
    throw err;
  }

  await createSession(userId);
  redirect("/review");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readForm(formData);
  if (!email || !password) return fail("請輸入 Email 和密碼", email);

  await connectDB();
  const user = await User.findOne({ email }).select("+passwordHash");
  // 帳號不存在或密碼錯誤都回同一句話，避免被拿來探測哪些 Email 有註冊
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !ok) return fail("Email 或密碼錯誤", email);

  await createSession(user._id.toString());
  redirect("/review");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
