import type { EnvPlatformConfig } from "../types.js";

interface VercelEnvVar {
  key: string;
  value: string;
  target: ("production" | "preview" | "development")[];
  type: "encrypted" | "plain" | "secret";
}

export interface VercelOptions {
  token: string;
  teamId?: string;
}

function api(token: string, teamId?: string) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  const params = teamId ? `?teamId=${teamId}` : "";
  return { headers, params };
}

export const vercel: EnvPlatformConfig = {
  name: "vercel",

  async push(vars, options) {
    const { token, teamId } = options as unknown as VercelOptions;
    const project = options.project as string;
    const { headers, params } = api(token, teamId);

    const existing = await listVercelEnv(project, headers, params);
    const existingMap = new Map(existing.map((e: any) => [e.key, e]));

    for (const [key, value] of Object.entries(vars)) {
      const body: VercelEnvVar = {
        key,
        value,
        target: ["production", "preview", "development"],
        type: "encrypted",
      };

      if (existingMap.has(key)) {
        const existingEntry = existingMap.get(key)!;
        await fetch(
          `https://api.vercel.com/v9/projects/${project}/env/${existingEntry.id}${params}`,
          { method: "PATCH", headers, body: JSON.stringify(body) }
        );
      } else {
        await fetch(
          `https://api.vercel.com/v10/projects/${project}/env${params}`,
          { method: "POST", headers, body: JSON.stringify(body) }
        );
      }
    }
  },

  async pull(options) {
    const { token, teamId } = options as unknown as VercelOptions;
    const project = options.project as string;
    const { headers, params } = api(token, teamId);

    const envs = await listVercelEnv(project, headers, params);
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

async function listVercelEnv(project: string, headers: Record<string, string>, params: string): Promise<any[]> {
  const res = await fetch(
    `https://api.vercel.com/v9/projects/${project}/env${params}`,
    { headers }
  );
  if (!res.ok) throw new Error(`Vercel API error: ${res.status} ${await res.text()}`);
  const json = await res.json();
  return json.envs || [];
}
