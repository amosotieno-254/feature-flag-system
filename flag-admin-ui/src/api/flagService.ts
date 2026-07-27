const BASE_URL = "";

export async function fetchFlags() {
  const res = await fetch("/flags");
  if (!res.ok) throw new Error("Failed to fetch flags");
  return res.json();
}

export async function createFlag(
  key: string,
  description: string,
  actor: string,
) {
  const res = await fetch("/flags", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Actor": actor },
    body: JSON.stringify({ key, description }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to create flag");
  }
  return res.json();
}

export async function getFlagByKey(key: string) {
  const res = await fetch(`/flags/${key}`);
  if (!res.ok) throw new Error("Flag not found");
  return res.json();
}

export async function toggleEnvironment(
  key: string,
  env: string,
  enabled: boolean,
  actor: string,
) {
  const res = await fetch(`/flags/${key}/environments/${env}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "X-Actor": actor },
    body: JSON.stringify({ enabled }),
  });
  if (!res.ok) throw new Error("Failed to toggle flag");
  return res.json();
}

export async function setRollout(
  key: string,
  env: string,
  percentage: number,
  actor: string,
) {
  const res = await fetch(`/flags/${key}/environments/${env}/rollout`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "X-Actor": actor },
    body: JSON.stringify({ percentage }),
  });
  if (!res.ok) throw new Error("Failed to set rollout");
  return res.json();
}

export async function addUserToTargeting(
  key: string,
  env: string,
  userId: string,
  actor: string,
) {
  const res = await fetch(`/flags/${key}/environments/${env}/targeting`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Actor": actor },
    body: JSON.stringify({ userId }),
  });
  if (!res.ok) throw new Error("Failed to add user");
  return res.json();
}

export async function removeUserFromTargeting(
  key: string,
  env: string,
  userId: string,
  actor: string,
) {
  const res = await fetch(
    `/flags/${key}/environments/${env}/targeting/${userId}`,
    {
      method: "DELETE",
      headers: { "X-Actor": actor },
    },
  );
  if (!res.ok) throw new Error("Failed to remove user");
  return res.json();
}

export async function fetchTargetingList(key: string, env: string) {
  const res = await fetch(`/flags/${key}/environments/${env}/targeting`);
  if (!res.ok) throw new Error("Failed to fetch targeting list");
  return res.json();
}

export async function fetchHistory(key: string, env?: string) {
  const params = env ? `?env=${env}` : "";
  const res = await fetch(`/flags/${key}/history${params}`);
  if (!res.ok) throw new Error("Failed to fetch history");
  return res.json();
}
