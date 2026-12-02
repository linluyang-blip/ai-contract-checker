import Link from "next/link";
import { SealMark } from "./Icon";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper-2/50">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <SealMark className="h-7 w-7 text-[13px]" />
            <span className="font-serif font-bold">AI 合約審查器</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-7 text-ink-3">
            簽名之前，先讀懂每一條。用 AI 幫你標出合約裡的風險，帶著問題去談判。
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-3 text-xs tracking-[0.2em] text-ink-3">產品</p>
          <ul className="space-y-2 text-ink-2">
            <li><Link href="/#features" className="hover:text-ink">功能</Link></li>
            <li><Link href="/#sample" className="hover:text-ink">報告範例</Link></li>
            <li><Link href="/review" className="hover:text-ink">開始審查</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 text-xs tracking-[0.2em] text-ink-3">帳號</p>
          <ul className="space-y-2 text-ink-2">
            <li><Link href="/login" className="hover:text-ink">登入</Link></li>
            <li><Link href="/register" className="hover:text-ink">註冊</Link></li>
            <li><Link href="/#faq" className="hover:text-ink">常見問題</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-5 text-xs text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© AI 合約審查器</p>
          <p>審查結果由 AI 產生，僅供參考，不構成法律意見。</p>
        </div>
      </div>
    </footer>
  );
}
