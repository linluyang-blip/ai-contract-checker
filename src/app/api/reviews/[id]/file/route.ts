import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getSessionUserId } from "@/lib/session";
import { ContractReview } from "@/models/ContractReview";

/** 下載原始合約檔：只有上傳者本人能拿到，Blob 真實網址不會外流到前端 */
export async function GET(_req: Request, ctx: RouteContext<"/api/reviews/[id]/file">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ error: "請先登入" }, { status: 401 });

  const { id } = await ctx.params;
  if (!isValidObjectId(id)) return Response.json({ error: "找不到檔案" }, { status: 404 });

  await connectDB();
  // 同時比對 _id 與 userId：別人的紀錄一律當作不存在
  const doc = await ContractReview.findOne({ _id: id, userId }).select("blobUrl fileName fileType");
  if (!doc) return Response.json({ error: "找不到檔案" }, { status: 404 });

  const upstream = await fetch(doc.blobUrl);
  if (!upstream.ok || !upstream.body) {
    return Response.json({ error: "檔案讀取失敗" }, { status: 502 });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": doc.fileType,
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
