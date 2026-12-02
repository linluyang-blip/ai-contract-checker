import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getApiKeyStatus } from "@/lib/apiKey";
import ContractChecker from "./ContractChecker";

export const metadata: Metadata = { title: "工作台｜AI 合約審查器" };

export default function ReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <div className="h-10 w-64 animate-pulse rounded-lg bg-paper-2" />
          <div className="mt-10 h-56 animate-pulse rounded-2xl bg-paper-2" />
        </div>
      }
    >
      <ProtectedChecker />
    </Suspense>
  );
}

/** 未登入就導向登入頁 */
async function ProtectedChecker() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const keyStatus = await getApiKeyStatus(user.id);
  return <ContractChecker email={user.email} hasKey={!!keyStatus} />;
}
