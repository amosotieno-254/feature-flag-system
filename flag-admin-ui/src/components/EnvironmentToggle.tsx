import { useState } from "react";
import { toggleEnvironment } from "../api/flagService";

interface Props {
  flagKey: string;
  env: string;
}

export default function EnvironmentToggle({ flagKey, env }: Props) {
  const [enabled, setEnabled] = useState(false);
  const [actor, setActor] = useState("admin");
  const [message, setMessage] = useState("");

  const handleToggle = async () => {
    setMessage("");
    try {
      await toggleEnvironment(flagKey, env, !enabled, actor);
      setEnabled(!enabled);
      setMessage(`Flag ${enabled ? "disabled" : "enabled"} in ${env}`);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div>
      <label>
        <input type="checkbox" checked={enabled} onChange={handleToggle} />
        Enabled in {env}
      </label>
      <input
        value={actor}
        onChange={(e) => setActor(e.target.value)}
        placeholder="Actor"
        style={{ width: "6rem", marginLeft: "0.5rem" }}
      />
      <button onClick={handleToggle}>Toggle</button>
      {message && <p style={{ fontSize: "0.9rem" }}>{message}</p>}
    </div>
  );
}
