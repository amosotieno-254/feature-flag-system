import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getFlagByKey } from "../api/flagService";
import EnvironmentToggle from "./EnvironmentToggle";
import TargetingEditor from "./TargetingEditor";
import RolloutSlider from "./RolloutSlider";
import HistoryTable from "./HistoryTable";

interface Flag {
  id: number;
  key: string;
  description: string;
  created_at: string;
}

export default function FlagDetail() {
  const { key } = useParams<{ key: string }>();
  const [flag, setFlag] = useState<Flag | null>(null);
  const [error, setError] = useState("");
  const envs = ["staging", "production"]; // configure as needed

  useEffect(() => {
    if (key) {
      getFlagByKey(key)
        .then(setFlag)
        .catch((err) => setError(err.message));
    }
  }, [key]);

  if (error) return <div style={{ color: "red" }}>{error}</div>;
  if (!flag) return <div>Loading...</div>;

  return (
    <div>
      <h2>Flag: {flag.key}</h2>
      <p>{flag.description}</p>
      <p>Created: {flag.created_at}</p>

      {envs.map((env) => (
        <section
          key={env}
          style={{
            border: "1px solid #ccc",
            margin: "1rem 0",
            padding: "1rem",
          }}
        >
          <h3>Environment: {env}</h3>
          <EnvironmentToggle flagKey={flag.key} env={env} />
          <RolloutSlider flagKey={flag.key} env={env} />
          <TargetingEditor flagKey={flag.key} env={env} />
        </section>
      ))}

      <HistoryTable flagKey={flag.key} />
    </div>
  );
}
