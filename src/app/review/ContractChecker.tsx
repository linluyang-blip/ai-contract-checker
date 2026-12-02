"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReviewRecord } from "@/lib/types";
import { ACCEPTED_EXTENSIONS, ACCEPTED_LABEL, MAX_FILE_SIZE, resolveMimeType } from "@/lib/types";
import Icon from "@/components/Icon";
import ReviewReport, { RiskBadge } from "@/components/ReviewReport";

const ACCEPT = Object.keys(ACCEPTED_EXTENSIONS).join(",");

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function ContractChecker({ email, hasKey }: { email: string; hasKey: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; needsKey?: boolean } | null>(null);
  const [current, setCurrent] = useState<ReviewRecord | null>(null);
  const [history, setHistory] = useState<ReviewRecord[] | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) setHistory(await res.json());
    } catch {
      /* 紀錄讀不到不影響主要功能 */
    }
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/reviews")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: ReviewRecord[]) => alive && setHistory(data))
      .catch(() => alive && setHistory([]));
    return () => {
      alive = false;
    };
  }, []);

  function show(record: ReviewRecord) {
    setCurrent(record);
    requestAnimationFrame(() => reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function pickFile(f: File | undefined) {
    setError(null);
    if (!f) return;
    if (!resolveMimeType(f.name, f.type)) {
      setError({ message: `只支援 ${ACCEPTED_LABEL} 檔案` });
      return;
    }
    if (f.size > MAX_FILE_SIZE) {
      setError({ message: "檔案不能超過 4MB，手機照片可以先壓縮或截圖再上傳" });
      return;
    }
    setFile(f);
  }

  function clearFile() {
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function submit() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setCurrent(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/reviews", { method: "POST", body });
      if (res.status === 401) {
        // session 過期：回登入頁
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        const needsKey = data.code === "NO_API_KEY" || data.code === "INVALID_API_KEY";
        setError({ message: data.error ?? "審查失敗", needsKey });
        return;
      }
      clearFile();
      show(data);
      loadHistory();
    } catch (err) {
      setError({ message: err instanceof Error ? err.message : "審查失敗" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="paper-grain flex-1">
      <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.3em] text-seal">工作台</p>
            <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">審查一份新合約</h1>
          </div>
          <p className="text-sm text-ink-3">{email}</p>
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-8">
            {!hasKey && (
              <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-seal/25 bg-seal-soft/50 p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-card text-seal">
                  <Icon name="key" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg font-bold">先設定你的 Gemini API 金鑰</p>
                  <p className="mt-1 text-sm leading-6 text-ink-2">
                    本服務使用你自己的金鑰進行審查，可在 Google AI Studio 免費申請，只需設定一次。
                  </p>
                </div>
                <Link
                  href="/settings"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:opacity-90"
                >
                  前往設定 <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
              </section>
            )}

            {/* 上傳區 */}
            <section
              className={`rounded-2xl border border-line bg-card p-3 shadow-card ${hasKey ? "" : "pointer-events-none opacity-50"}`}
              inert={!hasKey}
            >
              <div
                role="button"
                tabIndex={hasKey ? 0 : -1}
                aria-label="選擇合約檔案"
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && !loading) {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  if (!loading) pickFile(e.dataTransfer.files[0]);
                }}
                onClick={() => !loading && inputRef.current?.click()}
                className={`relative flex min-h-56 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed px-6 py-10 text-center outline-none transition focus-visible:ring-2 focus-visible:ring-seal/40 ${
                  dragging ? "border-seal bg-seal-soft/60" : "border-line-strong bg-paper/60 hover:border-ink-3"
                } ${loading ? "cursor-wait" : ""}`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPT}
                  className="hidden"
                  onChange={(e) => pickFile(e.target.files?.[0])}
                />

                {loading ? (
                  <>
                    <div className="scan-line pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-seal/10 to-transparent" />
                    <span className="relative grid h-14 w-14 place-items-center rounded-full border border-line bg-card">
                      <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-seal" />
                      <Icon name="file" className="h-6 w-6 text-ink-2" />
                    </span>
                    <p className="mt-5 font-serif text-lg font-bold">AI 正在逐條閱讀合約…</p>
                    <p className="mt-1 text-sm text-ink-3">約需 10–60 秒，請不要關閉頁面</p>
                  </>
                ) : file ? (
                  <>
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink text-paper">
                      <Icon name="file" className="h-6 w-6" />
                    </span>
                    <p className="mt-5 max-w-full truncate font-serif text-lg font-bold">{file.name}</p>
                    <p className="mt-1 text-sm text-ink-3">{formatSize(file.size)} · 點擊可更換檔案</p>
                  </>
                ) : (
                  <>
                    <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-card text-seal">
                      <Icon name="upload" className="h-6 w-6" />
                    </span>
                    <p className="mt-5 font-serif text-lg font-bold">拖曳合約到這裡，或點擊選擇檔案</p>
                    <p className="mt-2 text-sm text-ink-3">支援 {ACCEPTED_LABEL}，最大 4MB</p>
                    <p className="mt-1 text-xs text-ink-3">拍照上傳時請確保光線充足、文字清楚</p>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-2 pt-4">
                <p className="flex items-center gap-2 text-xs text-ink-3">
                  <Icon name="lock" className="h-3.5 w-3.5" />
                  檔案與報告只會保存在你的帳號中
                </p>
                <div className="flex items-center gap-2">
                  {file && !loading && (
                    <button
                      onClick={clearFile}
                      className="rounded-full px-4 py-2.5 text-sm text-ink-2 transition hover:text-ink"
                    >
                      移除
                    </button>
                  )}
                  <button
                    onClick={submit}
                    disabled={!file || loading}
                    className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-paper transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    {loading ? "審查中…" : "開始審查"}
                    {!loading && <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-0.5" />}
                  </button>
                </div>
              </div>
            </section>

            {error && (
              <p className="flex items-start gap-3 rounded-xl border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="flex-1">{error.message}</span>
                {error.needsKey && (
                  <Link href="/settings" className="shrink-0 font-medium underline underline-offset-4">
                    前往設定
                  </Link>
                )}
              </p>
            )}

            <div ref={reportRef} className="scroll-mt-24">
              {current ? (
                <div className="rise">
                  <ReviewReport data={current} />
                </div>
              ) : (
                !loading && (
                  <div className="rounded-2xl border border-line px-8 py-14 text-center">
                    <p className="font-serif text-lg font-bold text-ink-2">審查報告會顯示在這裡</p>
                    <p className="mt-2 text-sm text-ink-3">上傳一份合約，或從右側點選過去的審查紀錄。</p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* 歷史紀錄 */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-card">
              <h2 className="flex items-center justify-between border-b border-line px-5 py-4">
                <span className="flex items-center gap-2 font-serif font-bold">
                  <Icon name="history" className="h-4 w-4 text-ink-3" />
                  審查紀錄
                </span>
                {history && history.length > 0 && <span className="text-xs text-ink-3">最近 {history.length} 筆</span>}
              </h2>
              {history === null ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-12 animate-pulse rounded-lg bg-paper-2" />
                  ))}
                </div>
              ) : history.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-ink-3">尚無紀錄</p>
              ) : (
                <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto">
                  {history.map((r) => {
                    const active = current?.id === r.id;
                    return (
                      <li key={r.id}>
                        <button
                          onClick={() => show(r)}
                          className={`relative flex w-full items-start justify-between gap-3 px-5 py-4 text-left transition ${
                            active ? "bg-paper" : "hover:bg-paper/60"
                          }`}
                        >
                          {active && <span className="absolute inset-y-0 left-0 w-0.5 bg-seal" />}
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">{r.fileName}</span>
                            <span className="mt-1 block truncate text-xs text-ink-3">
                              {r.result.contractType} · {new Date(r.createdAt).toLocaleDateString("zh-TW")}
                            </span>
                          </span>
                          <RiskBadge level={r.result.overallRisk} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
