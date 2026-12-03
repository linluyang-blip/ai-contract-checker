import { ApiError, GoogleGenAI, type Part } from "@google/genai";
import mammoth from "mammoth";
import type { ReviewResult } from "./types";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
/** 主模型忙碌時改用的備用模型；設成和主模型一樣就等於不用備用 */
export const GEMINI_FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";

/** 每個模型最多試幾次（含第一次） */
const ATTEMPTS_PER_MODEL = 2;
/** 單次請求的逾時；模型塞車時可能卡很久才回 503，不能讓它一直等 */
const ATTEMPT_TIMEOUT_MS = 45_000;
/** 整個審查（含所有重試）的時間上限，要比 route 的 maxDuration 短 */
const TOTAL_BUDGET_MS = 110_000;
/** 剩下的時間不到這麼多，就不值得再發一次請求 */
const MIN_ATTEMPT_MS = 15_000;

const SYSTEM_PROMPT = `你是一位資深的合約審查律師，熟悉台灣民法與商業實務。
請仔細審查使用者提供的合約，找出對簽約方不利或有風險的條款，並提出具體的修改建議。
規則：
- 一律使用繁體中文回答。
- 引用條款時盡量附上條號或原文片段。
- severity / overallRisk 只能是 "low"、"medium"、"high"。
- 合約可能是拍照或掃描的圖片，請先辨識圖中文字再審查；若部分文字模糊無法辨識，請在 summary 中註明，不要猜測內容。
- 若文件看起來不是合約，請在 summary 中說明，overallRisk 設為 "low"，其他陣列留空。
- 這是 AI 輔助審查，不構成法律意見。`;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    contractType: { type: "string", description: "合約類型，例如：租賃契約、勞動契約、保密協議" },
    summary: { type: "string", description: "合約重點摘要（3-5 句）" },
    overallRisk: { type: "string", enum: ["low", "medium", "high"] },
    parties: { type: "array", items: { type: "string" }, description: "簽約各方" },
    keyTerms: {
      type: "array",
      description: "關鍵條件，如金額、期限、付款方式、違約金",
      items: {
        type: "object",
        properties: { term: { type: "string" }, value: { type: "string" } },
        required: ["term", "value"],
      },
    },
    risks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          clause: { type: "string", description: "條號或原文片段" },
          issue: { type: "string", description: "風險說明" },
          severity: { type: "string", enum: ["low", "medium", "high"] },
          suggestion: { type: "string", description: "修改建議" },
        },
        required: ["clause", "issue", "severity", "suggestion"],
      },
    },
    missingClauses: { type: "array", items: { type: "string" }, description: "建議補上但缺少的條款" },
    recommendations: { type: "array", items: { type: "string" }, description: "簽約前的整體建議" },
  },
  required: [
    "contractType",
    "summary",
    "overallRisk",
    "parties",
    "keyTerms",
    "risks",
    "missingClauses",
    "recommendations",
  ],
};

/**
 * BYOK：每個請求用使用者自己的金鑰建立 client。
 * 不做全域快取，避免不同使用者的金鑰混用。
 */
function createClient(apiKey: string) {
  return new GoogleGenAI({ apiKey });
}

/**
 * 金鑰格式的粗略檢查：只擋掉明顯貼錯的內容（含空白、太短）。
 * Google 的金鑰有多種格式（AIza… 39 字元、AQ.… 等），真正的有效性交給 verifyApiKey 判斷。
 */
export const API_KEY_PATTERN = /^[!-~]{20,200}$/;

/** 存檔前驗證金鑰：實際向 Gemini 查詢模型資訊，能查到才算有效 */
export async function verifyApiKey(apiKey: string) {
  await createClient(apiKey).models.get({ model: GEMINI_MODEL });
}

export type GeminiErrorCode = "INVALID_API_KEY" | "QUOTA_EXCEEDED" | "SERVICE_BUSY";

/** 逾時（我們自己中止的請求） */
function isTimeout(err: unknown) {
  return err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError");
}

/** 伺服器端暫時性錯誤（塞車、內部錯誤、逾時），值得重試或換模型 */
function isTransient(err: unknown) {
  if (isTimeout(err)) return true;
  return err instanceof ApiError && [500, 502, 503, 504].includes(err.status);
}

/** 把 Gemini 的錯誤轉成給使用者看的訊息；認不得的錯誤回傳 null */
export function describeGeminiError(err: unknown): { code: GeminiErrorCode; message: string } | null {
  if (isTransient(err)) {
    return { code: "SERVICE_BUSY", message: "AI 服務目前太忙碌，已自動重試仍未成功，請過幾分鐘再試一次" };
  }
  if (!(err instanceof ApiError)) return null;
  if (err.status === 401 || err.status === 403 || (err.status === 400 && /api[ _]?key/i.test(err.message))) {
    return { code: "INVALID_API_KEY", message: "Gemini API 金鑰無效或沒有權限，請到「設定」更新金鑰" };
  }
  if (err.status === 429) {
    return {
      code: "QUOTA_EXCEEDED",
      message: "你的 Gemini API 金鑰已達用量上限，請稍後再試，或到 Google AI Studio 檢查額度",
    };
  }
  return null;
}

/** 把上傳的檔案轉成 Gemini 能讀的內容：PDF 與圖片直接送，DOCX 先抽文字 */
async function toParts(buffer: Buffer, mimeType: string): Promise<Part[]> {
  if (mimeType === "application/pdf" || mimeType.startsWith("image/")) {
    return [{ inlineData: { mimeType, data: buffer.toString("base64") } }];
  }
  let text: string;
  if (mimeType === "text/plain") {
    text = buffer.toString("utf-8");
  } else {
    text = (await mammoth.extractRawText({ buffer })).value;
  }
  if (!text.trim()) throw new Error("無法從檔案中讀到文字內容");
  return [{ text: `以下是合約全文：\n\n${text}` }];
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 審查合約。遇到 Gemini 暫時性錯誤（503 塞車、5xx、逾時）會自動重試，
 * 主模型重試仍失敗就改用備用模型；金鑰錯誤、額度用完這類錯誤則直接丟出，不重試。
 * 回傳實際用到的模型，方便寫進紀錄。
 */
export async function reviewContract(
  buffer: Buffer,
  mimeType: string,
  apiKey: string
): Promise<{ result: ReviewResult; model: string }> {
  const client = createClient(apiKey);
  const contents = [
    { role: "user", parts: [...(await toParts(buffer, mimeType)), { text: "請審查這份合約。" }] },
  ];
  const models = [...new Set([GEMINI_MODEL, GEMINI_FALLBACK_MODEL])];
  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let lastError: unknown;

  for (const [modelIndex, model] of models.entries()) {
    for (let attempt = 1; attempt <= ATTEMPTS_PER_MODEL; attempt++) {
      const remaining = deadline - Date.now();
      if (remaining < MIN_ATTEMPT_MS) throw lastError;

      try {
        const response = await client.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            responseMimeType: "application/json",
            responseJsonSchema: RESPONSE_SCHEMA,
            abortSignal: AbortSignal.timeout(Math.min(ATTEMPT_TIMEOUT_MS, remaining)),
          },
        });
        const raw = response.text;
        if (!raw) throw new Error("Gemini 沒有回傳內容");
        return { result: JSON.parse(raw) as ReviewResult, model };
      } catch (err) {
        const isFallback = modelIndex > 0;
        // 備用模型名稱失效（404）時，回報主模型的忙碌錯誤比較有意義
        if (isFallback && lastError && err instanceof ApiError && err.status === 404) {
          console.warn(`[reviewContract] 備用模型 ${model} 不存在，請檢查 GEMINI_FALLBACK_MODEL`);
          throw lastError;
        }
        if (!isTransient(err)) throw err;

        lastError = err;
        const reason = err instanceof ApiError ? err.status : "timeout";
        console.warn(`[reviewContract] ${model} 第 ${attempt} 次失敗（${reason}）`);
        // 同一個模型再試之前稍等一下（2 秒），換模型則直接試
        if (attempt < ATTEMPTS_PER_MODEL) await sleep(2000);
      }
    }
  }
  throw lastError;
}
