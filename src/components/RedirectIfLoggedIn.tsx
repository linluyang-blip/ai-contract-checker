import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

/** 放在登入／註冊頁：已登入的人直接回首頁 */
export default async function RedirectIfLoggedIn() {
  if (await getCurrentUser()) redirect("/review");
  return null;
}
