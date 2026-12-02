import type { ReactNode } from "react";
import type { ReviewResult, RiskLevel } from "@/lib/types";
import Icon from "./Icon";

const RISK_LABEL: Record<RiskLevel, string> = { low: "低風險", medium: "中風險", high: "高風險" };
const RISK_TEXT: Record<RiskLevel, string> = {
  low: "text-risk-low",
  medium: "text-risk-medium",
  high: "text-risk-high",
};
const RISK_BADGE: Record<RiskLevel, string> = {
  low: "bg-risk-low-bg text-risk-low",
  medium: "bg-risk-medium-bg text-risk-medium",
  high: "bg-risk-high-bg text-risk-high",
};
const RISK_BAR: Record<RiskLevel, string> = {
  low: "bg-risk-low",
  medium: "bg-risk-medium",
  high: "bg-risk-high",
};
const ORDER: Record<RiskLevel, number> = { high: 0, medium: 1, low: 2 };
const LEVELS: RiskLevel[] = ["low", "medium", "high"];

function safe(level: RiskLevel): RiskLevel {
  return LEVELS.includes(level) ? level : "medium";
}

export function RiskBadge({ level, className = "" }: { level: RiskLevel; className?: string }) {
  const l = safe(level);
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${RISK_BADGE[l]} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${RISK_BAR[l]}`} />
      {RISK_LABEL[l]}
    </span>
  );
}

/** 三段式風險量表 */
function RiskMeter({ level }: { level: RiskLevel }) {
  const l = safe(level);
  const idx = LEVELS.indexOf(l);
  return (
    <div className="min-w-[180px]">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-xs tracking-[0.2em] text-ink-3">整體風險</span>
        <span className={`font-serif text-2xl font-bold ${RISK_TEXT[l]}`}>{RISK_LABEL[l]}</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1">
        {LEVELS.map((x, i) => (
          <span key={x} className={`h-1.5 rounded-full ${i <= idx ? RISK_BAR[l] : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}

export type ReportData = {
  fileName: string;
  result: ReviewResult;
  fileUrl?: string;
  model?: string;
  createdAt?: string;
};

export default function ReviewReport({ data, label }: { data: ReportData; label?: ReactNode }) {
  const { result } = data;
  const risks = [...result.risks].sort((a, b) => ORDER[safe(a.severity)] - ORDER[safe(b.severity)]);
  const counts = LEVELS.map((l) => ({ l, n: result.risks.filter((r) => safe(r.severity) === l).length })).reverse();

  let n = 0;
  const no = () => String(++n).padStart(2, "0");

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      {/* 報告抬頭 */}
      <header className="relative border-b border-line px-6 pb-6 pt-7 sm:px-9">
        <div className="absolute inset-x-0 top-0 h-1 bg-seal" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs tracking-[0.2em] text-ink-3">
              {label ?? "合約審查報告"}
              <span className="h-px w-6 bg-line-strong" />
              {result.contractType}
            </p>
            <h2 className="mt-2 truncate font-serif text-2xl font-bold tracking-tight sm:text-[28px]">
              {data.fileName}
            </h2>
            {data.createdAt && (
              <p className="mt-1 text-xs text-ink-3">{new Date(data.createdAt).toLocaleString("zh-TW")}</p>
            )}
          </div>
          <RiskMeter level={result.overallRisk} />
        </div>

        <p className="mt-6 max-w-3xl text-[15px] leading-8 text-ink-2">{result.summary}</p>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
          {counts.map(({ l, n }) => (
            <div key={l} className="bg-card px-4 py-3">
              <dt className="text-xs text-ink-3">{RISK_LABEL[l]}條款</dt>
              <dd className={`mt-0.5 font-serif text-2xl font-bold ${n ? RISK_TEXT[l] : "text-ink-3"}`}>{n}</dd>
            </div>
          ))}
          <div className="bg-card px-4 py-3">
            <dt className="text-xs text-ink-3">建議補充</dt>
            <dd className="mt-0.5 font-serif text-2xl font-bold">{result.missingClauses.length}</dd>
          </div>
        </dl>

        {data.fileUrl && (
          <a
            href={data.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-sm text-ink-2 underline decoration-line-strong underline-offset-4 transition hover:text-ink hover:decoration-ink"
          >
            查看原始檔案 <Icon name="external" className="h-3.5 w-3.5" />
          </a>
        )}
      </header>

      <div className="divide-y divide-line">
        {risks.length > 0 && (
          <Section no={no()} title="風險條款" count={risks.length}>
            <ol className="space-y-4">
              {risks.map((r, i) => {
                const s = safe(r.severity);
                return (
                  <li key={i} className="relative overflow-hidden rounded-xl border border-line bg-paper/50 p-5 pl-6">
                    <span className={`absolute inset-y-0 left-0 w-1 ${RISK_BAR[s]}`} />
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-serif text-[15px] leading-7 text-ink">「{r.clause}」</p>
                      <RiskBadge level={s} />
                    </div>
                    <p className="mt-3 leading-7 text-ink-2">{r.issue}</p>
                    <div className="mt-4 flex gap-3 rounded-lg border border-dashed border-line-strong bg-card px-4 py-3">
                      <Icon name="pen" className="mt-1 h-4 w-4 shrink-0 text-seal" />
                      <p className="text-sm leading-7">
                        <span className="mr-1 font-semibold">修改建議</span>
                        <span className="text-ink-2">{r.suggestion}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Section>
        )}

        {result.keyTerms.length > 0 && (
          <Section no={no()} title="關鍵條件">
            <dl className="divide-y divide-line border-y border-line">
              {result.keyTerms.map((k, i) => (
                <div key={i} className="grid gap-1 py-3 sm:grid-cols-[160px_1fr] sm:gap-6">
                  <dt className="text-sm text-ink-3">{k.term}</dt>
                  <dd className="leading-7">{k.value}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        {result.parties.length > 0 && (
          <Section no={no()} title="簽約方">
            <ul className="flex flex-wrap gap-2">
              {result.parties.map((p, i) => (
                <li key={i} className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-sm">
                  <Icon name="users" className="h-3.5 w-3.5 text-ink-3" />
                  {p}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {result.missingClauses.length > 0 && (
          <Section no={no()} title="建議補充的條款">
            <ul className="grid gap-3 sm:grid-cols-2">
              {result.missingClauses.map((m, i) => (
                <li key={i} className="flex gap-3 rounded-xl border border-line px-4 py-3 text-sm leading-7">
                  <Icon name="filePlus" className="mt-1 h-4 w-4 shrink-0 text-seal" />
                  {m}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {result.recommendations.length > 0 && (
          <Section no={no()} title="簽約前的整體建議">
            <ol className="space-y-3">
              {result.recommendations.map((m, i) => (
                <li key={i} className="flex gap-4 leading-7">
                  <span className="mt-0.5 font-display text-xl italic leading-6 text-seal">{i + 1}.</span>
                  <span className="text-ink-2">{m}</span>
                </li>
              ))}
            </ol>
          </Section>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-paper-2/60 px-6 py-4 text-xs text-ink-3 sm:px-9">
        <span>本結果由 AI{data.model ? `（${data.model}）` : ""}產生，僅供參考，不構成法律意見。</span>
        <span className="font-serif">AI 合約審查器</span>
      </footer>
    </article>
  );
}

function Section({ no, title, count, children }: { no: string; title: string; count?: number; children: ReactNode }) {
  return (
    <section className="px-6 py-7 sm:px-9">
      <h3 className="mb-5 flex items-baseline gap-3">
        <span className="font-display text-lg italic text-seal">{no}</span>
        <span className="font-serif text-lg font-bold">{title}</span>
        {count !== undefined && <span className="text-sm text-ink-3">{count} 項</span>}
      </h3>
      {children}
    </section>
  );
}
