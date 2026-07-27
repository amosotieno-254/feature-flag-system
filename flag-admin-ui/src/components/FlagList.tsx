import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchFlags } from "../api/flagService";

interface Flag {
  id: number;
  key: string;
  description: string;
  created_at: string;
}

export default function FlagList() {
  const [flags, setFlags] = useState<Flag[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFlags()
      .then(setFlags)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div style={{ color: "red" }}>{error}</div>;

  return (
    <div>
      <h2>Feature Flags</h2>
      <ul>
        {flags.map((flag) => (
          <li key={flag.id}>
            <Link to={`/flag/${flag.key}`}>{flag.key}</Link>
            {flag.description && ` – ${flag.description}`}
          </li>
        ))}
      </ul>
    </div>
  );
}
