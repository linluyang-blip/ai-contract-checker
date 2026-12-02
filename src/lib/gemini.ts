import { ApiError, GoogleGenAI, type Part } from "@google/genai";
import mammoth from "mammoth";
import type { ReviewResult } from "./types";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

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

export type GeminiErrorCode = "INVALID_API_KEY" | "QUOTA_EXCEEDED";

/** 把 Gemini 的錯誤轉成給使用者看的訊息；不是金鑰相關的錯誤回傳 null */
export function describeGeminiError(err: unknown): { code: GeminiErrorCode; message: string } | null {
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

export async function reviewContract(buffer: Buffer, mimeType: string, apiKey: string): Promise<ReviewResult> {
  const response = await createClient(apiKey).models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        role: "user",
        parts: [...(await toParts(buffer, mimeType)), { text: "請審查這份合約。" }],
      },
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseJsonSchema: RESPONSE_SCHEMA,
    },
  });

  const raw = response.text;
  if (!raw) throw new Error("Gemini 沒有回傳內容");
  return JSON.parse(raw) as ReviewResult;
}
