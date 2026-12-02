import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDB } from "./mongodb";
import { getSessionUserId } from "./session";
import { User } from "@/models/User";

export type CurrentUser = { id: string; email: string };

/** 目前登入的會員；未登入、session 無效或帳號已不存在都回傳 null */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const userId = await getSessionUserId();
  if (!userId || !isValidObjectId(userId)) return null;
  await connectDB();
  const user = await User.findById(userId).select("email").lean();
  return user ? { id: String(user._id), email: user.email } : null;
}
