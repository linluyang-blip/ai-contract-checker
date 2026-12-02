"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthState } from "@/app/actions/auth";
import Icon, { type IconName } from "./Icon";

const inputClass =
  "w-full rounded-xl border border-line-strong bg-card px-4 py-3 text-[15px] outline-none transition placeholder:text-ink-3 focus:border-ink focus:ring-4 focus:ring-ink/5";

const PERKS: { icon: IconName; text: string }[] = [
  { icon: "alert", text: "風險條款分級，最危險的排最前面" },
  { icon: "pen", text: "每一條都附上具體修改建議" },
  { icon: "history", text: "報告自動保存，隨時回頭查看" },
];

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [state, action, pending] = useActionState<AuthState, FormData>(
    isRegister ? register : login,
    undefined
  );

  return (
    <main className="paper-grain flex flex-1 items-center">
      <div className="mx-auto grid w-full max-w-5xl gap-0 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:py-20">
        {/* 品牌面板 */}
        <aside className="relative hidden overflow-hidden rounded-l-3xl bg-ink p-12 text-paper lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-seal/30 blur-3xl" />
          <div className="relative">
            <p className="text-xs tracking-[0.3em] text-paper/50">AI 合約審查器</p>
            <p className="mt-8 font-serif text-3xl font-bold leading-snug">
              {isRegister ? (
                <>
                  每一份合約，
                  <br />
                  都值得被認真讀過。
                </>
              ) : (
                <>
                  歡迎回來。
                  <br />
                  今天要看哪一份？
                </>
              )}
            </p>
          </div>
          <ul className="relative space-y-4 text-sm text-paper/70">
            {PERKS.map((p) => (
              <li key={p.text} className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg border border-paper/15">
                  <Icon name={p.icon} className="h-4 w-4 text-seal" />
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </aside>

        {/* 表單 */}
        <section className="rounded-3xl border border-line bg-card p-8 shadow-card sm:p-12 lg:rounded-l-none lg:border-l-0">
          <p className="text-xs tracking-[0.3em] text-seal">{isRegister ? "建立帳號" : "登入"}</p>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight">
            {isRegister ? "開始你的第一份審查" : "登入你的帳號"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-3">
            {isRegister ? "註冊後即可上傳合約，紀錄只有你自己看得到。" : "登入以查看與上傳你的合約審查。"}
          </p>

          <form action={action} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Email</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                defaultValue={state?.email}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-2 flex items-baseline justify-between text-sm font-medium">
                密碼
                {isRegister && <span className="text-xs font-normal text-ink-3">至少 8 個字元</span>}
              </span>
              <input
                name="password"
                type="password"
                required
                minLength={isRegister ? 8 : undefined}
                maxLength={72}
                autoComplete={isRegister ? "new-password" : "current-password"}
                className={inputClass}
              />
            </label>
            {isRegister && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">確認密碼</span>
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  className={inputClass}
                />
              </label>
            )}

            {state?.error && (
              <p
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high"
              >
                <Icon name="alert" className="h-4 w-4 shrink-0" />
                {state.error}
              </p>
            )}

            <button
              disabled={pending}
              className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 font-medium text-paper transition hover:opacity-90 disabled:opacity-50"
            >
              {pending ? "處理中…" : isRegister ? "建立帳號" : "登入"}
              {!pending && <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-0.5" />}
            </button>
          </form>

          <p className="mt-8 border-t border-line pt-6 text-center text-sm text-ink-3">
            {isRegister ? "已經有帳號了？" : "還沒有帳號？"}{" "}
            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
            >
              {isRegister ? "登入" : "免費註冊"}
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
