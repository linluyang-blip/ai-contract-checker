import type { HydratedDocument } from "mongoose";
import type { ContractReviewDoc } from "@/models/ContractReview";
import type { ReviewRecord, ReviewResult } from "@/lib/types";

/** 轉成回給前端的格式。不回傳 blobUrl，原始檔一律經過有權限檢查的 /file 路由下載 */
export function toRecord(
  doc: HydratedDocument<ContractReviewDoc> & { createdAt?: Date }
): ReviewRecord {
  const obj = doc.toObject();
  const id = doc._id.toString();
  return {
    id,
    fileName: obj.fileName,
    fileType: obj.fileType,
    fileSize: obj.fileSize,
    fileUrl: `/api/reviews/${id}/file`,
    model: obj.model,
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
    result: obj.result as unknown as ReviewResult,
  };
}
