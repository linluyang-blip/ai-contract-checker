import { del, put } from "@vercel/blob";
import { connectDB } from "@/lib/mongodb";
import { describeGeminiError, reviewContract } from "@/lib/gemini";
import { getUserApiKey } from "@/lib/apiKey";
import { getSessionUserId } from "@/lib/session";
import { ACCEPTED_LABEL, MAX_FILE_SIZE, resolveMimeType } from "@/lib/types";
import { ContractReview } from "@/models/ContractReview";
import { toRecord } from "./serialize";

// Gemini 忙碌時會自動重試、換備用模型（上限 110 秒，見 lib/gemini.ts），這裡要留得比它長
export const maxDuration = 120;

const unauthorized = () => Response.json({ error: "請先登入" }, { status: 401 });

/** 上傳合約 → 存 Vercel Blob + Gemini 審查 → 寫入 MongoDB（綁定目前會員） */
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "請用 multipart/form-data 上傳檔案" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "請選擇要上傳的檔案" }, { status: 400 });
  }
  const mimeType = resolveMimeType(file.name, file.type);
  if (!mimeType) {
    return Response.json({ error: `只支援 ${ACCEPTED_LABEL} 檔案` }, { status: 415 });
  }
  if (file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "檔案不能超過 4MB" }, { status: 413 });
  }

  // BYOK：用使用者自己的 Gemini 金鑰
  const apiKey = await getUserApiKey(userId);
  if (!apiKey) {
    return Response.json(
      { error: "請先到「設定」輸入你的 Gemini API 金鑰", code: "NO_API_KEY" },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());

    // Blob 上傳與 AI 審查同時進行，縮短等待時間
    const [upload, review] = await Promise.allSettled([
      put(`contracts/${userId}/${file.name}`, buffer, {
        access: "public",
        addRandomSuffix: true,
        contentType: mimeType,
      }),
      reviewContract(buffer, mimeType, apiKey),
    ]);
    if (review.status === "rejected") {
      // 審查失敗就把已上傳的檔案刪掉，不留孤兒檔
      if (upload.status === "fulfilled") await del(upload.value.url).catch(() => {});
      throw review.reason;
    }
    if (upload.status === "rejected") throw upload.reason;
    const blob = upload.value;
    const { result, model } = review.value;

    await connectDB();
    const doc = await ContractReview.create({
      userId,
      fileName: file.name,
      fileType: mimeType,
      fileSize: file.size,
      blobUrl: blob.url,
      blobPathname: blob.pathname,
      model,
      result,
    });

    return Response.json(toRecord(doc), { status: 201 });
  } catch (err) {
    const known = describeGeminiError(err);
    if (known) {
      const status = known.code === "QUOTA_EXCEEDED" ? 429 : known.code === "SERVICE_BUSY" ? 503 : 400;
      return Response.json({ error: known.message, code: known.code }, { status });
    }
    console.error("[POST /api/reviews]", err);
    const message = err instanceof Error ? err.message : "未知錯誤";
    return Response.json({ error: `審查失敗：${message}` }, { status: 500 });
  }
}

/** 取得目前會員最近的審查紀錄 */
export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();

  try {
    await connectDB();
    const docs = await ContractReview.find({ userId }).sort({ createdAt: -1 }).limit(20);
    return Response.json(docs.map(toRecord));
  } catch (err) {
    console.error("[GET /api/reviews]", err);
    return Response.json({ error: "讀取紀錄失敗" }, { status: 500 });
  }
}
