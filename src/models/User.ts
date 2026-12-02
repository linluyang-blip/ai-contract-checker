import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // 只存 bcrypt 雜湊，永遠不存明碼
    passwordHash: { type: String, required: true, select: false },
    // BYOK：使用者自己的 Gemini API 金鑰，AES-256-GCM 加密後才存，預設不查出來
    geminiKeyEnc: { type: String, select: false },
    // 金鑰末 4 碼，只用來在設定頁提示是哪一把
    geminiKeyHint: { type: String },
    geminiKeyUpdatedAt: { type: Date },
  },
  { timestamps: true, collection: "users" }
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

// 開發模式熱更新時，舊的 model 會留在 mongoose.models 裡，
// 導致 schema 新增的欄位被 strict 模式默默丟掉；所以 dev 時每次都重新建立
if (process.env.NODE_ENV !== "production" && mongoose.models.User) mongoose.deleteModel("User");

export const User: Model<UserDoc> =
  (mongoose.models.User as Model<UserDoc>) || mongoose.model<UserDoc>("User", UserSchema);
