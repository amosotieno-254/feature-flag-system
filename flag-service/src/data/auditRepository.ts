import { getDb, saveDb } from "./connection";

export interface HistoryEntry {
  id: number;
  timestamp: string;
  actor: string;
  flag_key: string;
  environment: string | null;
  action: string;
  previous_value: string | null;
  new_value: string | null;
}

export async function logChange(
  actor: string,
  flagKey: string,
  environment: string | null,
  action: string,
  previousValue: string | null,
  newValue: string | null,
): Promise<void> {
  const db = await getDb();
  db.run(
    `INSERT INTO audit_log (actor, flag_key, environment, action, previous_value, new_value)
     VALUES ('${actor}', '${flagKey}', ${environment ? `'${environment}'` : "NULL"},
             '${action}', ${previousValue ? `'${previousValue}'` : "NULL"},
             ${newValue ? `'${newValue}'` : "NULL"})`,
  );
  saveDb();
}

export async function getHistory(
  flagKey: string,
  environment?: string,
): Promise<HistoryEntry[]> {
  const db = await getDb();
  let query = `SELECT * FROM audit_log WHERE flag_key = '${flagKey}'`;
  if (environment) {
    query += ` AND environment = '${environment}'`;
  }
  query += " ORDER BY timestamp ASC";
  const result = db.exec(query);
  if (result.length === 0 || result[0].values.length === 0) return [];
  return result[0].values.map((values: any[]) => {
    return {
      id: values[0],
      timestamp: values[1],
      actor: values[2],
      flag_key: values[3],
      environment: values[4],
      action: values[5],
      previous_value: values[6],
      new_value: values[7],
    } as HistoryEntry;
  });
}
