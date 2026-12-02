import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import Icon, { SealMark } from "./Icon";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <SealMark />
          <span className="leading-tight">
            <span className="block font-serif text-[15px] font-bold tracking-wide">AI 合約審查器</span>
            <span className="hidden text-[10px] tracking-[0.28em] text-ink-3 sm:block">CONTRACT REVIEW</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-ink-2 md:flex">
          <Link href="/#features" className="transition hover:text-ink">功能</Link>
          <Link href="/#how" className="transition hover:text-ink">流程</Link>
          <Link href="/#sample" className="transition hover:text-ink">報告範例</Link>
          <Link href="/#faq" className="transition hover:text-ink">常見問題</Link>
        </nav>

        {/* 讀 cookie 的部分放在 Suspense 裡，其他部分可以先顯示 */}
        <Suspense fallback={<div className="h-9 w-36 animate-pulse rounded-full bg-paper-2" />}>
          <UserNav />
        </Suspense>
      </div>
    </header>
  );
}

async function UserNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm">
        <Link href="/login" className="rounded-full px-3 py-2 text-ink-2 transition hover:text-ink sm:px-4">
          登入
        </Link>
        <Link
          href="/register"
          className="rounded-full bg-ink px-4 py-2 font-medium text-paper transition hover:opacity-85"
        >
          免費註冊
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2 whitespace-nowrap text-sm">
      <span className="hidden max-w-[180px] truncate text-ink-3 lg:inline">{user.email}</span>
      <Link
        href="/review"
        className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-medium text-paper transition hover:opacity-85"
      >
        工作台 <Icon name="arrowRight" className="h-3.5 w-3.5" />
      </Link>
      <Link
        href="/settings"
        aria-label="設定 API 金鑰"
        title="設定 API 金鑰"
        className="grid h-9 w-9 place-items-center rounded-full text-ink-2 transition hover:bg-paper-2 hover:text-ink"
      >
        <Icon name="key" className="h-4 w-4" />
      </Link>
      <form action={logout}>
        <button className="rounded-full px-3 py-2 text-ink-2 transition hover:text-ink">登出</button>
      </form>
    </div>
  );
}
