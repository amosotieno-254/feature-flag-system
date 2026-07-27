import { useState } from "react";
import { setRollout } from "../api/flagService";

interface Props {
  flagKey: string;
  env: string;
}

export default function RolloutSlider({ flagKey, env }: Props) {
  const [percentage, setPercentage] = useState(0);
  const [actor, setActor] = useState("admin");
  const [message, setMessage] = useState("");

  const handleApply = async () => {
    setMessage("");
    try {
      await setRollout(flagKey, env, percentage, actor);
      setMessage(`Rollout set to ${percentage}%`);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div>
      <label>
        Rollout: {percentage}%
        <input
          type="range"
          min="0"
          max="100"
          value={percentage}
          onChange={(e) => setPercentage(Number(e.target.value))}
        />
      </label>
      <input
        value={actor}
        onChange={(e) => setActor(e.target.value)}
        placeholder="Actor"
        style={{ width: "6rem", marginLeft: "0.5rem" }}
      />
      <button onClick={handleApply}>Apply</button>
      {message && <p style={{ fontSize: "0.9rem" }}>{message}</p>}
    </div>
  );
}
