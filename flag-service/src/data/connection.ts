import initSqlJs from "sql.js";
import fs from "fs";
import { DB_PATH } from "../config";

let db: any;

export async function getDb(): Promise<any> {
  if (db) return db;

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS flags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS environments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      flag_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 0,
      rollout_percentage INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (flag_id) REFERENCES flags(id) ON DELETE CASCADE,
      UNIQUE(flag_id, name)
    );

    CREATE TABLE IF NOT EXISTS targeting (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      flag_id INTEGER NOT NULL,
      environment TEXT NOT NULL,
      user_id TEXT NOT NULL,
      FOREIGN KEY (flag_id) REFERENCES flags(id) ON DELETE CASCADE,
      UNIQUE(flag_id, environment, user_id)
    );

  CREATE TABLE IF NOT EXISTS audit_log (         
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    actor TEXT NOT NULL,
    flag_key TEXT NOT NULL,
    environment TEXT,
    action TEXT NOT NULL,
    previous_value TEXT,
    new_value TEXT
  );
  `);

  saveDb();
  return db;
}

export function saveDb(): void {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}
