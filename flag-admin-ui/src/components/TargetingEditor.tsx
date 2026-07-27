import { useState, useEffect } from "react";
import {
  addUserToTargeting,
  removeUserFromTargeting,
  fetchTargetingList,
} from "../api/flagService";

interface Props {
  flagKey: string;
  env: string;
}

export default function TargetingEditor({ flagKey, env }: Props) {
  const [users, setUsers] = useState<string[]>([]);
  const [newUser, setNewUser] = useState("");
  const [actor, setActor] = useState("admin");
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      const list = await fetchTargetingList(flagKey, env);
      setUsers(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [flagKey, env]);

  const handleAdd = async () => {
    if (!newUser) return;
    setMessage("");
    try {
      await addUserToTargeting(flagKey, env, newUser, actor);
      setNewUser("");
      loadUsers();
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    }
  };

  const handleRemove = async (userId: string) => {
    setMessage("");
    try {
      await removeUserFromTargeting(flagKey, env, userId, actor);
      loadUsers();
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div>
      <h4>Targeted Users</h4>
      <ul>
        {users.map((u) => (
          <li key={u}>
            {u}
            <button
              onClick={() => handleRemove(u)}
              style={{ marginLeft: "0.5rem" }}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div>
        <input
          value={newUser}
          onChange={(e) => setNewUser(e.target.value)}
          placeholder="User ID"
        />
        <input
          value={actor}
          onChange={(e) => setActor(e.target.value)}
          placeholder="Actor"
          style={{ width: "6rem", marginLeft: "0.3rem" }}
        />
        <button onClick={handleAdd} style={{ marginLeft: "0.3rem" }}>
          Add
        </button>
      </div>
      {message && <p style={{ fontSize: "0.9rem" }}>{message}</p>}
    </div>
  );
}
