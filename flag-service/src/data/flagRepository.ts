import { getDb, saveDb } from "./connection";

export interface Flag {
  id: number;
  key: string;
  description: string;
  created_at: string;
}

function rowToObject(columns: string[], values: any[]): any {
  const obj: any = {};
  columns.forEach((col: string, i: number) => {
    obj[col] = values[i];
  });
  return obj;
}

// --- Flag CRUD (unchanged except no 'enabled' field) ---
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

export async function getFlagByKey(key: string): Promise<Flag | undefined> {
  const db = await getDb();
  const result = db.exec(`SELECT * FROM flags WHERE key = '${key}'`);
  if (result.length === 0 || result[0].values.length === 0) return undefined;
  return rowToObject(result[0].columns, result[0].values[0]) as Flag;
}

export async function listFlags(): Promise<Flag[]> {
  const db = await getDb();
  const result = db.exec("SELECT * FROM flags ORDER BY created_at DESC");
  if (result.length === 0) return [];
  return result[0].values.map(
    (values: any[]) => rowToObject(result[0].columns, values) as Flag,
  );
}

// --- Environment helpers ---
export async function setEnvironmentEnabled(
  flagId: number,
  env: string,
  enabled: boolean,
): Promise<void> {
  const db = await getDb();
  db.run(`
    INSERT INTO environments (flag_id, name, enabled)
    VALUES (${flagId}, '${env}', ${enabled ? 1 : 0})
    ON CONFLICT(flag_id, name) DO UPDATE SET enabled = ${enabled ? 1 : 0}
  `);
  saveDb();
}

export async function getEnvironmentConfig(
  flagId: number,
  env: string,
): Promise<{ enabled: boolean; rolloutPercentage: number } | undefined> {
  const db = await getDb();
  const result = db.exec(
    `SELECT enabled, rollout_percentage FROM environments WHERE flag_id = ${flagId} AND name = '${env}'`,
  );
  if (result.length === 0 || result[0].values.length === 0) return undefined;
  const row = rowToObject(result[0].columns, result[0].values[0]);
  return {
    enabled: row.enabled === 1,
    rolloutPercentage: row.rollout_percentage,
  };
}

export async function setRolloutPercentage(
  flagId: number,
  env: string,
  percentage: number,
): Promise<void> {
  const db = await getDb();
  db.run(`
    INSERT INTO environments (flag_id, name, rollout_percentage)
    VALUES (${flagId}, '${env}', ${percentage})
    ON CONFLICT(flag_id, name) DO UPDATE SET rollout_percentage = ${percentage}
  `);
  saveDb();
}

// --- Targeting helpers (now per environment) ---
export async function addTarget(
  flagId: number,
  environment: string,
  userId: string,
): Promise<void> {
  const db = await getDb();
  db.run(
    `INSERT OR IGNORE INTO targeting (flag_id, environment, user_id) VALUES (${flagId}, '${environment}', '${userId}')`,
  );
  saveDb();
}

export async function removeTarget(
  flagId: number,
  environment: string,
  userId: string,
): Promise<void> {
  const db = await getDb();
  db.run(
    `DELETE FROM targeting WHERE flag_id = ${flagId} AND environment = '${environment}' AND user_id = '${userId}'`,
  );
  saveDb();
}

export async function getTargetingList(
  flagId: number,
  environment: string,
): Promise<string[]> {
  const db = await getDb();
  const result = db.exec(
    `SELECT user_id FROM targeting WHERE flag_id = ${flagId} AND environment = '${environment}'`,
  );
  if (result.length === 0 || result[0].values.length === 0) return [];
  return result[0].values.map((v: any[]) => v[0] as string);
}

export async function isUserTargeted(
  flagId: number,
  environment: string,
  userId: string,
): Promise<boolean> {
  const db = await getDb();
  const result = db.exec(
    `SELECT 1 FROM targeting WHERE flag_id = ${flagId} AND environment = '${environment}' AND user_id = '${userId}'`,
  );
  return result.length > 0 && result[0].values.length > 0;
}
