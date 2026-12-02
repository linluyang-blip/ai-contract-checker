import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDB } from "./mongodb";
import { decryptSecret, encryptSecret } from "./crypto";
import { User } from "@/models/User";

export type ApiKeyStatus = { hint: string; updatedAt: string | null } | null;

/** 設定頁用：只回傳末 4 碼與更新時間，永遠不回傳金鑰本身 */
export async function getApiKeyStatus(userId: string): Promise<ApiKeyStatus> {
  if (!isValidObjectId(userId)) return null;
  await connectDB();
  const user = await User.findById(userId).select("geminiKeyHint geminiKeyUpdatedAt").lean();
  if (!user?.geminiKeyHint) return null;
  return { hint: user.geminiKeyHint, updatedAt: user.geminiKeyUpdatedAt?.toISOString() ?? null };
}

/** 審查時用：解密出使用者的金鑰；沒設定或解不開都回傳 null */
export async function getUserApiKey(userId: string): Promise<string | null> {
  if (!isValidObjectId(userId)) return null;
  await connectDB();
  const user = await User.findById(userId).select("+geminiKeyEnc").lean();
  if (!user?.geminiKeyEnc) return null;
  return decryptSecret(user.geminiKeyEnc, userId);
}

export async function storeApiKey(userId: string, apiKey: string) {
  await connectDB();
  await User.updateOne(
    { _id: userId },
    {
      $set: {
        geminiKeyEnc: encryptSecret(apiKey, userId),
        geminiKeyHint: apiKey.slice(-4),
        geminiKeyUpdatedAt: new Date(),
      },
    }
  );
}

export async function removeApiKey(userId: string) {
  await connectDB();
  await User.updateOne({ _id: userId }, { $unset: { geminiKeyEnc: 1, geminiKeyHint: 1, geminiKeyUpdatedAt: 1 } });
}
