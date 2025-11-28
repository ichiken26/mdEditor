import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import { join } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';

const DATA_DIR = '.data';
const DB_FILENAME = 'database.sqlite';
const dbDir = join(process.cwd(), DATA_DIR);
const dbPath = join(dbDir, DB_FILENAME);

if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
}

// SQLiteデータベース接続
const sqlite = new Database(dbPath);

// Drizzle ORMインスタンス
export const db = drizzle(sqlite, { schema });

// データベース初期化（テーブル作成）
export function initDatabase() {
  // ユーザーテーブル
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // ファイルテーブル
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      file_path TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // インデックス作成（パフォーマンス向上）
  sqlite.exec(`
    CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id);
    CREATE INDEX IF NOT EXISTS idx_files_file_path ON files(user_id, file_path);
  `);

  console.log('Database initialized successfully');
}

// アプリケーション起動時にデータベースを初期化
initDatabase();

