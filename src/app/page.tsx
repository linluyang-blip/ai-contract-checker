import Link from "next/link";
import Icon, { type IconName } from "@/components/Icon";
import ReviewReport, { RiskBadge } from "@/components/ReviewReport";
import { SAMPLE_REPORT } from "@/lib/sample";

export default function LandingPage() {
  return (
    <main>
      <Hero />
      <FormatStrip />
      <Features />
      <HowItWorks />
      <Sample />
      <Privacy />
      <Faq />
      <FinalCta />
    </main>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

function Hero() {
  return (
    <section className="paper-grain relative overflow-hidden">
      <div className="ruled pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-16 px-5 pb-40 pt-16 sm:pb-28 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-32 lg:pt-24">
        <div>
          <p className="rise inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-3.5 py-1.5 text-xs text-ink-2 backdrop-blur">
            <Icon name="sparkle" className="h-3.5 w-3.5 text-seal" />
            熟悉台灣民法與商業實務的 AI 審約助手
          </p>
          <h1 className="rise rise-1 mt-7 font-serif text-[44px] font-bold leading-[1.15] tracking-tight sm:text-6xl lg:text-[68px]">
            簽名之前，
            <br />
            先<span className="mark-risk">讀懂</span>每一條。
          </h1>
          <p className="rise rise-2 mt-7 max-w-xl text-lg leading-9 text-ink-2">
            上傳合約，AI 在一分鐘內標出對你不利的條款、整理付款與期限等關鍵條件，
            並給出可以直接拿去談的修改建議。
          </p>
          <div className="rise rise-3 mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 font-medium text-paper shadow-card transition hover:opacity-90"
            >
              免費開始審查
              <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="#sample"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-7 py-3.5 font-medium transition hover:border-ink"
            >
              看看報告長怎樣
            </Link>
          </div>
          <dl className="rise rise-4 mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-7">
            <Stat value="10–60" unit="秒" label="完成一份審查" />
            <Stat value="9" unit="種" label="檔案格式，含手機照片" />
            <Stat value="100" unit="%" label="繁體中文報告" />
          </dl>
        </div>

        <HeroDocument />
      </div>
    </section>
  );
}

function Stat({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div>
      <dd className="font-display text-4xl leading-none">
        {value}
        <span className="ml-1 font-sans text-sm text-ink-3">{unit}</span>
      </dd>
      <dt className="mt-2 text-xs leading-5 text-ink-3">{label}</dt>
    </div>
  );
}

/** Hero 右側：一張被 AI 標註的合約頁面 */
function HeroDocument() {
  return (
    <div className="rise rise-3 relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
      {/* 背後疊一張紙 */}
      <div className="absolute inset-0 translate-x-4 translate-y-4 rotate-2 rounded-2xl border border-line bg-paper-2" />

      <div className="relative overflow-hidden rounded-2xl border border-line bg-card px-8 pb-10 pt-9 shadow-float sm:px-10">
        <div className="scan-line pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-seal/10 to-transparent" />
        <div className="flex items-center justify-between text-[11px] tracking-[0.25em] text-ink-3">
          <span>軟體開發委託契約</span>
          <span>第 3 頁</span>
        </div>
        <div className="mt-6 space-y-5 font-serif text-[13.5px] leading-7 text-ink-2">
          <p>
            <span className="font-bold text-ink">第五條　驗收</span>
            <br />
            乙方應於約定期限內交付系統，<span className="mark-risk text-ink">驗收標準由甲方認定之</span>。
          </p>
          <p>
            <span className="font-bold text-ink">第六條　付款</span>
            <br />
            甲方應依附件所載之期程，分三期支付合約價金予乙方。
          </p>
          <p>
            <span className="font-bold text-ink">第七條　違約責任</span>
            <br />
            乙方逾期交付者，每日按合約總價千分之五計付違約金，
            <span className="mark-risk text-ink">最高以合約總價百分之三十為限</span>。
          </p>
          <div className="space-y-2 pt-1">
            <div className="h-2 w-full rounded bg-paper-2" />
            <div className="h-2 w-11/12 rounded bg-paper-2" />
            <div className="h-2 w-4/5 rounded bg-paper-2" />
          </div>
        </div>
        {/* 印章 */}
        <div className="absolute bottom-6 right-7 grid h-14 w-14 rotate-[-8deg] place-items-center rounded-md border-2 border-seal/70 font-serif text-xs font-bold leading-4 text-seal/80">
          待<br />審
        </div>
      </div>

      {/* 浮出的 AI 註記卡 */}
      <div className="absolute -bottom-28 -left-3 w-[86%] rounded-xl sm:-bottom-14 sm:w-[78%] border border-line bg-card p-4 shadow-float sm:-left-12">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-xs font-semibold">
            <Icon name="alert" className="h-4 w-4 text-risk-high" />
            第七條　違約金
          </span>
          <RiskBadge level="high" />
        </div>
        <p className="mt-2 text-[13px] leading-6 text-ink-2">上限高達總價 30%，且未排除可歸責於甲方的延誤。</p>
        <p className="mt-2 flex gap-2 border-t border-dashed border-line-strong pt-2 text-[13px] leading-6">
          <Icon name="pen" className="mt-1 h-3.5 w-3.5 shrink-0 text-seal" />
          建議上限調降至 10%，並排除甲方原因的逾期。
        </p>
      </div>

      <div className="absolute -right-3 -top-5 flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-xs shadow-card sm:-right-6">
        <span className="h-2 w-2 animate-pulse rounded-full bg-risk-low" />
        已找到 3 項風險條款
      </div>
    </div>
  );
}

/* ───────────────────────── 支援格式 ───────────────────────── */

function FormatStrip() {
  const items = ["PDF", "Word（DOCX）", "純文字 TXT", "JPG", "PNG", "WEBP", "iPhone HEIC"];
  return (
    <section className="border-y border-line bg-card/60">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-6 text-sm text-ink-3 sm:px-8">
        <span className="text-xs tracking-[0.25em]">支援格式</span>
        {items.map((x) => (
          <span key={x} className="font-medium text-ink-2">{x}</span>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── 功能 ───────────────────────── */

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "alert",
    title: "風險條款分級",
    body: "逐條檢視合約，把對你不利的條款標成高、中、低三級，最需要注意的排在最前面。",
  },
  {
    icon: "pen",
    title: "具體修改建議",
    body: "不只說哪裡有問題，還告訴你可以怎麼改，讓你帶著明確的版本去和對方協商。",
  },
  {
    icon: "list",
    title: "關鍵條件一覽",
    body: "金額、付款方式、期限、違約金……自動整理成清單，不必在幾十頁裡來回翻找。",
  },
  {
    icon: "filePlus",
    title: "缺漏條款提醒",
    body: "保密、智財歸屬、爭議處理……指出這份合約「沒寫到」但應該寫的部分。",
  },
  {
    icon: "camera",
    title: "拍照也能審",
    body: "對方只給紙本？用手機拍下來上傳即可，AI 會先辨識文字，看不清楚的地方會如實告知。",
  },
  {
    icon: "history",
    title: "審查紀錄保存",
    body: "每份報告都自動存在你的帳號裡，隨時回頭查看，也能一鍵打開原始檔案比對。",
  },
];

function Features() {
  return (
    <section id="features" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
      <SectionHeading
        eyebrow="功能"
        title={
          <>
            像一位細心的律師，
            <br className="hidden sm:block" />
            陪你把合約從頭讀到尾。
          </>
        }
        body="無論是租屋、到職、接案還是合作，簽下去之前都值得多看一眼。"
      />
      <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="group bg-card p-8 transition hover:bg-paper">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-paper text-seal transition group-hover:border-seal/40">
              <Icon name={f.icon} className="h-5 w-5" />
            </span>
            <h3 className="mt-6 font-serif text-lg font-bold">{f.title}</h3>
            <p className="mt-3 text-[15px] leading-7 text-ink-2">{f.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className="mr-2 text-ink-3">常見用途</span>
        {["租賃契約", "勞動契約", "接案委託", "保密協議", "合作備忘錄", "買賣契約", "加盟合約"].map((x) => (
          <span key={x} className="rounded-full border border-line bg-card px-3.5 py-1.5 text-ink-2">{x}</span>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── 流程 ───────────────────────── */

const STEPS: { title: string; body: string; icon: IconName }[] = [
  { icon: "upload", title: "上傳合約", body: "第一次使用先貼上你的 Gemini API 金鑰，之後拖曳檔案或用手機拍照上傳即可，最大 4MB。" },
  { icon: "sparkle", title: "AI 逐條審閱", body: "以台灣民法與商業實務為基準，閱讀全文並辨識每一項權利義務。" },
  { icon: "file", title: "取得審查報告", body: "風險分級、修改建議、關鍵條件一次到位，報告自動存進你的帳號。" },
];

function HowItWorks() {
  return (
    <section id="how" className="bg-ink text-paper">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div>
            <p className="text-xs tracking-[0.3em] text-paper/50">流程</p>
            <h2 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              三個步驟，
              <br />
              一杯咖啡的時間。
            </h2>
            <p className="mt-6 max-w-sm leading-8 text-paper/60">
              不用安裝任何軟體。準備好你的 Gemini API 金鑰，打開網頁、上傳，就能看到結果。
            </p>
          </div>
          <ol className="divide-y divide-paper/10 border-y border-paper/10">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[auto_1fr_auto] items-start gap-6 py-8 sm:gap-10">
                <span className="font-display text-5xl italic leading-none text-seal">0{i + 1}</span>
                <div>
                  <h3 className="font-serif text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 leading-7 text-paper/60">{s.body}</p>
                </div>
                <Icon name={s.icon} className="mt-1 hidden h-6 w-6 text-paper/40 sm:block" />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 範例報告 ───────────────────────── */

function Sample() {
  return (
    <section id="sample" className="paper-grain">
      <div className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
        <SectionHeading
          eyebrow="報告範例"
          title="一份報告，看懂整份合約。"
          body="以下是一份虛構的軟體開發委託合約的審查結果，你上傳的每份合約都會得到同樣格式的報告。"
        />
        <div className="mx-auto mt-14 max-w-4xl">
          <ReviewReport data={SAMPLE_REPORT} label="範例報告" />
          <p className="mt-6 text-center text-sm text-ink-3">
            想親手試試？
            <a
              href="/虛擬合約_軟體開發委託.pdf"
              download
              className="ml-1 inline-flex items-center gap-1 text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
            >
              下載這份範例合約 <Icon name="download" className="h-3.5 w-3.5" />
            </a>
            ，註冊後上傳看看。
          </p>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 隱私 ───────────────────────── */

function Privacy() {
  const points: { icon: IconName; title: string; body: string }[] = [
    { icon: "lock", title: "只有你看得到", body: "審查紀錄與原始檔案綁定在你的帳號，下載都會先確認身分。" },
    { icon: "shield", title: "安全的登入機制", body: "密碼經過 bcrypt 雜湊，登入狀態以加簽的 httpOnly cookie 保存。" },
    { icon: "key", title: "自備金鑰，加密保管", body: "審查使用你自己的 Gemini API 金鑰，以 AES-256-GCM 加密保存，不會再傳回瀏覽器。" },
  ];
  return (
    <section className="border-y border-line bg-card/60">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="text-xs tracking-[0.3em] text-ink-3">隱私</p>
          <h2 className="mt-4 font-serif text-3xl font-bold leading-snug">合約是私事，<br />我們也這樣看待。</h2>
        </div>
        <div className="grid gap-8 sm:grid-cols-3">
          {points.map((p) => (
            <div key={p.title}>
              <Icon name={p.icon} className="h-6 w-6 text-seal" />
              <h3 className="mt-4 font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-7 text-ink-2">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */

const FAQS = [
  {
    q: "為什麼需要自己的 Gemini API 金鑰？",
    a: "本服務採用自備金鑰（BYOK）模式：審查使用你自己的 Google Gemini 金鑰，額度與費用都在你的 Google 帳號下，用量完全透明。金鑰可以在 Google AI Studio 免費申請，只需設定一次，並以 AES-256-GCM 加密保存。注意：依 Google 條款，免費方案的金鑰送出的內容可能被用於改善 Google 產品，審查敏感合約建議使用已啟用計費的金鑰。",
  },
  {
    q: "AI 審查可以取代律師嗎？",
    a: "不行。AI 能幫你快速找出值得注意的地方、整理問題，讓你和對方或律師溝通時更有效率；但它不構成法律意見。金額重大或爭議性高的合約，仍建議諮詢專業律師。",
  },
  {
    q: "支援哪些檔案？有大小限制嗎？",
    a: "支援 PDF、Word（DOCX）、TXT，以及 JPG、PNG、WEBP、HEIC 等圖片格式，單一檔案最大 4MB。手機照片太大時，可以先截圖或壓縮後再上傳。",
  },
  {
    q: "審查一份合約要多久？",
    a: "通常 10 到 60 秒，視合約長度與檔案類型而定。掃描檔或照片需要先辨識文字，會稍微久一點。",
  },
  {
    q: "照片拍得不清楚怎麼辦？",
    a: "AI 會先辨識圖片中的文字；遇到模糊、無法辨識的段落，會在摘要中註明，而不是自行猜測內容。建議在光線充足處拍攝，並讓文字填滿畫面。",
  },
  {
    q: "我上傳的合約誰看得到？",
    a: "審查紀錄與原始檔案都綁定在你的帳號下，在本服務中只有登入後的你本人可以查看；原始檔案的儲存網址也不會傳到瀏覽器端。",
  },
];

function Faq() {
  return (
    <section id="faq" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHeading eyebrow="常見問題" title="你可能想知道的事。" align="left" />
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-6">
              <summary className="flex cursor-pointer items-center justify-between gap-6 font-serif text-lg font-bold">
                {f.q}
                <Icon name="plus" className="faq-chevron h-5 w-5 shrink-0 text-ink-3 transition-transform duration-300" />
              </summary>
              <p className="mt-4 max-w-2xl leading-8 text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 結尾 CTA ───────────────────────── */

function FinalCta() {
  return (
    <section className="px-5 pb-24 sm:px-8">
      <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-3xl bg-ink px-8 py-20 text-center text-paper sm:px-16">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-seal/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-seal/15 blur-3xl" />
        <p className="relative text-xs tracking-[0.3em] text-paper/50">開始使用</p>
        <h2 className="relative mx-auto mt-5 max-w-2xl font-serif text-4xl font-bold leading-tight sm:text-5xl">
          下一份合約，
          <br />
          先讓 AI 幫你看一遍。
        </h2>
        <div className="relative mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-full bg-paper px-7 py-3.5 font-medium text-ink transition hover:opacity-90"
          >
            免費註冊
            <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link href="/login" className="rounded-full px-7 py-3.5 font-medium text-paper/70 transition hover:text-paper">
            已有帳號，登入
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 共用 ───────────────────────── */

function SectionHeading({
  eyebrow,
  title,
  body,
  align = "center",
}: {
  eyebrow: string;
  title: React.ReactNode;
  body?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : ""}>
      <p className="text-xs tracking-[0.3em] text-seal">{eyebrow}</p>
      <h2 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight sm:text-[44px]">{title}</h2>
      {body && <p className="mt-5 text-lg leading-8 text-ink-2">{body}</p>}
    </div>
  );
}
