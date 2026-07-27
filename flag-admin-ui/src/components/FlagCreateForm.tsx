import { useState } from "react";
import { createFlag } from "../api/flagService";

export default function FlagCreateForm() {
  const [key, setKey] = useState("");
  const [description, setDescription] = useState("");
  const [actor, setActor] = useState("admin");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await createFlag(key, description, actor);
      setMessage(`Flag '${key}' created successfully`);
      setKey("");
      setDescription("");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Create a New Flag</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Flag Key: </label>
          <input
            value={key}
            onChange={(e) => setKey(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Description: </label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label>Actor: </label>
          <input
            value={actor}
            onChange={(e) => setActor(e.target.value)}
            required
          />
        </div>
        <button type="submit">Create Flag</button>
      </form>
      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
