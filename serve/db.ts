// serve/db.ts
// 日本語コメントのみ
import Database from "better-sqlite3";
import path from "node:path";
import fs from 'node:fs'

// データベースファイルのパス
const dbPath = path.join(process.cwd(), "dbdb.db");

// ファイルが存在しなければ新規作成
if (!fs.existsSync(dbPath)) {
  console.log("Creating new database file:", dbPath);
  fs.writeFileSync(dbPath, "");
}

// DB接続
export const db = new Database(dbPath);

// 外部キー制約を有効化
db.pragma("foreign_keys = ON");

console.log("Connected to existing DB:", dbPath);
