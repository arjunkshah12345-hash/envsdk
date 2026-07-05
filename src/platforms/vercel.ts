import type { EnvPlatformConfig } from "../types.js";

export const vercel: EnvPlatformConfig = {
  name: "vercel",

  async push(vars, options) {
    const token = options.token as string;
    const teamId = options.teamId as string | undefined;
    const project = options.project as string;

    const existing = await listVercelEnv(project, token, teamId);
    const existingMap = new Map(existing.map((e: any) => [e.key, e]));

    for (const [key, value] of Object.entries(vars)) {
      const body = { key, value, target: ["production", "preview", "development"], type: "encrypted" };

      const params = teamId ? `?teamId=${teamId}` : "";
      if (existingMap.has(key)) {
        const existingEntry = existingMap.get(key)!;
        await fetch(`https://api.vercel.com/v9/projects/${project}/env/${existingEntry.id}${params}`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } else {
        await fetch(`https://api.vercel.com/v10/projects/${project}/env${params}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
    }
  },

  async pull(options) {
    const token = options.token as string;
    const teamId = options.teamId as string | undefined;
    const project = options.project as string;

    const envs = await listVercelEnv(project, token, teamId);
    const result: Record<string, string> = {};
    for (const e of envs) {
      result[e.key] = e.value;
    }
    return result;
  },

  diff(local, remote) {
    const diffs: Array<{ key: string; local?: string; remote?: string }> = [];
    const allKeys = new Set([...Object.keys(local), ...Object.keys(remote)]);
    for (const key of allKeys) {
      if (local[key] !== remote[key]) {
        diffs.push({ key, local: local[key], remote: remote[key] });
      }
    }
    return diffs;
  },
};

async function listVercelEnv(project: string, token: string, teamId?: string): Promise<any[]> {
  const params = teamId ? `?teamId=${teamId}` : "";
  const res = await fetch(`https://api.vercel.com/v9/projects/${project}/env${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Vercel API error: ${res.status} ${await res.text()}`);
  const json: any = await res.json();
  return json.envs || [];
}
