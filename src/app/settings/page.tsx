import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getApiKeyStatus } from "@/lib/apiKey";
import { deleteApiKey } from "@/app/actions/apiKey";
import Icon from "@/components/Icon";
import ApiKeyForm from "./ApiKeyForm";

export const metadata: Metadata = { title: "設定｜AI 合約審查器" };

export default function SettingsPage() {
  return (
    <main className="paper-grain flex-1">
      <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 lg:py-16">
        <p className="text-xs tracking-[0.3em] text-seal">設定</p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">Gemini API 金鑰</h1>
        <p className="mt-3 max-w-xl leading-7 text-ink-2">
          本服務採用「自備金鑰（BYOK）」模式：合約審查會使用你自己的 Google Gemini API 金鑰，
          費用與額度都直接計在你的 Google 帳號下。
        </p>

        <Suspense fallback={<div className="mt-10 h-72 animate-pulse rounded-2xl bg-paper-2" />}>
          <KeySettings />
        </Suspense>

        <section className="mt-10 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-line p-6">
            <h2 className="flex items-center gap-2 font-serif font-bold">
              <Icon name="key" className="h-4 w-4 text-seal" />
              如何取得金鑰
            </h2>
            <ol className="mt-4 space-y-2 text-sm leading-7 text-ink-2">
              <li>1. 前往 Google AI Studio 並登入 Google 帳號</li>
              <li>2. 點選「Create API key」建立金鑰</li>
              <li>3. 複製金鑰，貼到上方欄位並儲存</li>
            </ol>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline decoration-line-strong underline-offset-4 hover:decoration-ink"
            >
              開啟 Google AI Studio <Icon name="external" className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="rounded-2xl border border-line p-6">
            <h2 className="flex items-center gap-2 font-serif font-bold">
              <Icon name="lock" className="h-4 w-4 text-seal" />
              我們如何保管
            </h2>
            <ul className="mt-4 space-y-2 text-sm leading-7 text-ink-2">
              <li>· 以 AES-256-GCM 加密後才存入資料庫</li>
              <li>· 只在審查合約時於伺服器端解密使用</li>
              <li>· 儲存後不會再傳回瀏覽器，只顯示末 4 碼</li>
              <li>· 可隨時刪除</li>
            </ul>
          </div>
        </section>

        <p className="mt-6 rounded-xl border border-risk-medium/20 bg-risk-medium-bg px-5 py-4 text-sm leading-7 text-risk-medium">
          提醒：依 Google 的條款，使用未啟用計費的免費方案金鑰時，送出的內容可能被 Google 用於改善其產品。
          審查敏感合約前，建議使用已啟用計費的金鑰。
        </p>
      </div>
    </main>
  );
}

async function KeySettings() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const status = await getApiKeyStatus(user.id);

  return (
    <section className="mt-10 overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5 sm:px-8">
        {status ? (
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-risk-low-bg text-risk-low">
              <Icon name="check" className="h-4 w-4" />
            </span>
            <div>
              <p className="font-medium">
                已設定金鑰 <span className="font-mono text-ink-2">••••{status.hint}</span>
              </p>
              {status.updatedAt && (
                <p className="text-xs text-ink-3">更新於 {new Date(status.updatedAt).toLocaleString("zh-TW")}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-risk-medium-bg text-risk-medium">
              <Icon name="alert" className="h-4 w-4" />
            </span>
            <div>
              <p className="font-medium">尚未設定金鑰</p>
              <p className="text-xs text-ink-3">設定後才能開始審查合約</p>
            </div>
          </div>
        )}
        {status && (
          <form action={deleteApiKey}>
            <button className="rounded-full border border-line-strong px-4 py-2 text-sm text-ink-2 transition hover:border-risk-high hover:text-risk-high">
              刪除金鑰
            </button>
          </form>
        )}
      </div>
      <div className="px-6 py-6 sm:px-8">
        <ApiKeyForm hasKey={!!status} />
      </div>
    </section>
  );
}
