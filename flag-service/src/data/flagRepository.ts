import { getDb, saveDb } from "./connection";

export interface Flag {
  id: number;
  key: string;
  description: string;
  enabled: boolean;
  created_at: string;
  rolloutPercentage: number;
}

function toFlag(row: any): Flag {
  return { ...row, enabled: row.enabled === 1 };
}

function rowToFlag(columns: string[], values: any[]): Flag {
  const row: any = {};
  columns.forEach((col: string, i: number) => {
    row[col] = values[i];
  });
  return toFlag(row);
}

export async function createFlag(
  key: string,
  description: string,
): Promise<Flag> {
  const db = await getDb();
  db.run(
    `INSERT INTO flags (key, description) VALUES ('${key}', '${description}')`,
  );
  saveDb();
  return (await getFlagByKey(key))!;
}

export async function getFlagById(id: number): Promise<Flag | undefined> {
  const db = await getDb();
  const result = db.exec(`SELECT * FROM flags WHERE id = ${id}`);
  if (result.length === 0 || result[0].values.length === 0) return undefined;
  return rowToFlag(result[0].columns, result[0].values[0]);
}

export async function getFlagByKey(key: string): Promise<Flag | undefined> {
  const db = await getDb();
  const result = db.exec(`SELECT * FROM flags WHERE key = '${key}'`);
  if (result.length === 0 || result[0].values.length === 0) return undefined;
  return rowToFlag(result[0].columns, result[0].values[0]);
}

export async function listFlags(): Promise<Flag[]> {
  const db = await getDb();
  const result = db.exec("SELECT * FROM flags ORDER BY created_at DESC");
  if (result.length === 0) return [];
  return result[0].values.map((values: any[]) =>
    rowToFlag(result[0].columns, values),
  );
}

export async function setEnabled(
  key: string,
  enabled: boolean,
): Promise<Flag | undefined> {
  const db = await getDb();
  const val = enabled ? 1 : 0;
  db.run(`UPDATE flags SET enabled = ${val} WHERE key = '${key}'`);
  saveDb();
  return await getFlagByKey(key);
}

export async function addTarget(flagId: number, userId: string): Promise<void> {
  const db = await getDb();
  db.run(
    `INSERT OR IGNORE INTO targeting (flag_id, user_id) VALUES (${flagId}, '${userId}')`,
  );
  saveDb();
}

export async function removeTarget(
  flagId: number,
  userId: string,
): Promise<void> {
  const db = await getDb();
  db.run(
    `DELETE FROM targeting WHERE flag_id = ${flagId} AND user_id = '${userId}'`,
  );
  saveDb();
}

export async function getTargetingList(flagId: number): Promise<string[]> {
  const db = await getDb();
  const result = db.exec(
    `SELECT user_id FROM targeting WHERE flag_id = ${flagId}`,
  );
  if (result.length === 0 || result[0].values.length === 0) return [];
  return result[0].values.map((v: any[]) => v[0] as string);
}

export async function isUserTargeted(
  flagId: number,
  userId: string,
): Promise<boolean> {
  const db = await getDb();
  const result = db.exec(
    `SELECT 1 FROM targeting WHERE flag_id = ${flagId} AND user_id = '${userId}'`,
  );
  return result.length > 0 && result[0].values.length > 0;
}

export async function setRollout(
  key: string,
  percentage: number,
): Promise<Flag | undefined> {
  const db = await getDb();
  db.run(
    `UPDATE flags SET rolloutPercentage = ${percentage} WHERE key = '${key}'`,
  );
  saveDb();
  return await getFlagByKey(key);
}
