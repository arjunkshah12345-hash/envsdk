import type { EnvPlatformConfig } from "../types.js";

export const github: EnvPlatformConfig = {
  name: "github",

  async push(vars, options) {
    const token = options.token as string;
    const repo = options.repo as string;

    for (const [key, value] of Object.entries(vars)) {
      const isSecret = (options as any).isSecret?.[key];

      const body = isSecret
        ? { encrypted_value: btoa(value), key_id: await getPublicKey(repo, token) }
        : { name: key, value };

      const method = "PUT";
      const endpoint = isSecret
        ? `https://api.github.com/repos/${repo}/actions/secrets/${key}`
        : `https://api.github.com/repos/${repo}/actions/variables/${key}`;

      await fetch(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }
  },

  async pull(options) {
    const token = options.token as string;
    const repo = options.repo as string;
    const result: Record<string, string> = {};

    const varsRes = await fetch(`https://api.github.com/repos/${repo}/actions/variables`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (varsRes.ok) {
      const varsData: any = await varsRes.json();
      for (const v of varsData.variables || []) {
        result[v.name] = v.value;
      }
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

async function getPublicKey(repo: string, token: string): Promise<string> {
  const res = await fetch(`https://api.github.com/repos/${repo}/actions/secrets/public-key`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  const data: any = await res.json();
  return data.key_id;
}
