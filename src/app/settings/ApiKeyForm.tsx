"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveApiKey, type ApiKeyState } from "@/app/actions/apiKey";
import Icon from "@/components/Icon";

export default function ApiKeyForm({ hasKey }: { hasKey: boolean }) {
  const [state, action, pending] = useActionState<ApiKeyState, FormData>(saveApiKey, undefined);

  return (
    <form action={action}>
      <label className="block">
        <span className="mb-2 block text-sm font-medium">{hasKey ? "更換金鑰" : "貼上你的 Gemini API 金鑰"}</span>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            name="apiKey"
            type="password"
            required
            autoComplete="off"
            spellCheck={false}
            placeholder="貼上金鑰"
            className="min-w-0 flex-1 rounded-xl border border-line-strong bg-card px-4 py-3 font-mono text-[15px] outline-none transition placeholder:text-ink-3 focus:border-ink focus:ring-4 focus:ring-ink/5"
          />
          <button
            disabled={pending}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-paper transition hover:opacity-90 disabled:opacity-50"
          >
            {pending ? "驗證中…" : "驗證並儲存"}
          </button>
        </div>
      </label>

      {state?.error && (
        <p role="alert" className="mt-4 flex items-center gap-2 rounded-xl border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
          <Icon name="alert" className="h-4 w-4 shrink-0" />
          {state.error}
        </p>
      )}
      {state?.success && (
        <p role="status" className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-risk-low/20 bg-risk-low-bg px-4 py-3 text-sm text-risk-low">
          <Icon name="check" className="h-4 w-4 shrink-0" />
          {state.success}
          <Link href="/review" className="ml-auto inline-flex items-center gap-1 font-medium underline underline-offset-4">
            前往工作台 <Icon name="arrowRight" className="h-3.5 w-3.5" />
          </Link>
        </p>
      )}
    </form>
  );
}
