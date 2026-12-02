"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { removeApiKey, storeApiKey } from "@/lib/apiKey";
import { API_KEY_PATTERN, describeGeminiError, verifyApiKey } from "@/lib/gemini";
import { getSessionUserId } from "@/lib/session";

export type ApiKeyState = { error?: string; success?: string } | undefined;

/** 和 auth.ts 的 fail() 同理：呼叫 refresh() 讓設定頁的狀態跟著更新，也避開無 JS 送出時的 InvariantError */
function done(state: ApiKeyState): ApiKeyState {
  refresh();
  return state;
}

export async function saveApiKey(_prev: ApiKeyState, formData: FormData): Promise<ApiKeyState> {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const apiKey = String(formData.get("apiKey") ?? "").trim();
  if (!apiKey) return done({ error: "請輸入 API 金鑰" });
  if (!API_KEY_PATTERN.test(apiKey)) return done({ error: "金鑰格式不正確，請確認是否完整複製" });

  try {
    await verifyApiKey(apiKey);
  } catch (err) {
    const known = describeGeminiError(err);
    if (known?.code === "INVALID_API_KEY") return done({ error: "這把金鑰無法使用，請確認是否正確或已被停用" });
    // 額度用完代表金鑰本身有效，照樣儲存
    if (known?.code !== "QUOTA_EXCEEDED") {
      console.error("[saveApiKey] verify failed", err);
      return done({ error: "暫時無法驗證金鑰，請稍後再試" });
    }
  }

  await storeApiKey(userId, apiKey);
  return done({ success: "金鑰已驗證並加密儲存，可以開始審查合約了" });
}

export async function deleteApiKey() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  await removeApiKey(userId);
  refresh();
}
