import { useState, useEffect } from "react";
import { fetchHistory } from "../api/flagService";

interface Props {
  flagKey: string;
}

interface HistoryEntry {
  id: number;
  timestamp: string;
  actor: string;
  flag_key: string;
  environment: string | null;
  action: string;
  previous_value: string | null;
  new_value: string | null;
}

export default function HistoryTable({ flagKey }: Props) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [envFilter, setEnvFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const entries = await fetchHistory(flagKey, envFilter || undefined);
        setHistory(entries);
      } catch (err: any) {
        setError(err.message);
      }
    };
    load();
  }, [flagKey, envFilter]);

  return (
    <div>
      <h3>Flag History</h3>
      <div>
        <label>
          Filter by environment:{" "}
          <input
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value)}
            placeholder="e.g. staging"
          />
        </label>
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {history.length === 0 && <p>No history entries.</p>}
      {history.length > 0 && (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Actor</th>
              <th>Environment</th>
              <th>Action</th>
              <th>Previous</th>
              <th>New</th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry) => (
              <tr key={entry.id} style={{ borderBottom: "1px solid #ddd" }}>
                <td>{entry.timestamp}</td>
                <td>{entry.actor}</td>
                <td>{entry.environment ?? "N/A"}</td>
                <td>{entry.action}</td>
                <td>{entry.previous_value ?? "null"}</td>
                <td>{entry.new_value ?? "null"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
