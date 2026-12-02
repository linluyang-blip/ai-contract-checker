import dns from "node:dns";
import mongoose from "mongoose";

// 本機開發時，若 Node 的 DNS 指向 127.0.0.1（VPN／代理軟體常見），
// mongodb+srv:// 的 SRV 查詢會 ECONNREFUSED，改用公用 DNS。部署到 Vercel 不受影響。
// 注意：MongoDB driver 用的是 dns.promises，它的設定跟 dns 是分開的，兩個都要改。
if (process.env.NODE_ENV !== "production") {
  const isLoopback = (list: string[]) =>
    list.length > 0 && list.every((s) => s.startsWith("127.") || s === "::1");
  const publicDns = ["8.8.8.8", "1.1.1.1"];
  if (isLoopback(dns.getServers())) dns.setServers(publicDns);
  if (isLoopback(dns.promises.getServers())) dns.promises.setServers(publicDns);
}

// 在開發模式下 hot reload 會重複執行模組，所以把連線快取在 global 上
type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
  _mongoose?: MongooseCache;
};

const cache: MongooseCache =
  globalForMongoose._mongoose ?? (globalForMongoose._mongoose = { conn: null, promise: null });

export async function connectDB() {
  if (cache.conn) return cache.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("缺少環境變數 MONGODB_URI");

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}
