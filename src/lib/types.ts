export type RiskLevel = "low" | "medium" | "high";

export type ReviewResult = {
  contractType: string;
  summary: string;
  overallRisk: RiskLevel;
  parties: string[];
  keyTerms: { term: string; value: string }[];
  risks: { clause: string; issue: string; severity: RiskLevel; suggestion: string }[];
  missingClauses: string[];
  recommendations: string[];
};

export type ReviewRecord = {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  model: string;
  createdAt: string;
  result: ReviewResult;
};

/** 副檔名 → MIME type */
export const ACCEPTED_EXTENSIONS: Record<string, string> = {
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".heic": "image/heic",
  ".heif": "image/heif",
};

export const ACCEPTED_LABEL = "PDF、DOCX、TXT、JPG、PNG、WEBP、HEIC";

/** 優先用瀏覽器給的 MIME type，沒有（或不認得）就用副檔名判斷 */
export function resolveMimeType(fileName: string, type: string): string | undefined {
  if (Object.values(ACCEPTED_EXTENSIONS).includes(type)) return type;
  const ext = fileName.slice(fileName.lastIndexOf(".")).toLowerCase();
  return ACCEPTED_EXTENSIONS[ext];
}

// Vercel Serverless Function 的 request body 上限約 4.5MB
export const MAX_FILE_SIZE = 4 * 1024 * 1024;
