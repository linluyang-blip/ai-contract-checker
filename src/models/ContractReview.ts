import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const RiskSchema = new Schema(
  {
    clause: { type: String, default: "" },
    issue: { type: String, default: "" },
    severity: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    suggestion: { type: String, default: "" },
  },
  { _id: false }
);

const KeyTermSchema = new Schema(
  {
    term: { type: String, default: "" },
    value: { type: String, default: "" },
  },
  { _id: false }
);

const ContractReviewSchema = new Schema(
  {
    // 上傳者；所有查詢都必須帶這個條件，確保只看得到自己的紀錄
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fileName: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    blobUrl: { type: String, required: true },
    blobPathname: { type: String, required: true },
    model: { type: String, required: true },
    result: {
      contractType: { type: String, default: "" },
      summary: { type: String, default: "" },
      overallRisk: { type: String, enum: ["low", "medium", "high"], default: "medium" },
      parties: { type: [String], default: [] },
      keyTerms: { type: [KeyTermSchema], default: [] },
      risks: { type: [RiskSchema], default: [] },
      missingClauses: { type: [String], default: [] },
      recommendations: { type: [String], default: [] },
    },
  },
  { timestamps: true, collection: "reviews" }
);

export type ContractReviewDoc = InferSchemaType<typeof ContractReviewSchema>;

export const ContractReview: Model<ContractReviewDoc> =
  (mongoose.models.ContractReview as Model<ContractReviewDoc>) ||
  mongoose.model<ContractReviewDoc>("ContractReview", ContractReviewSchema);
