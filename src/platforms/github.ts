import type { EnvPlatformConfig } from "../types.js";

export interface GitHubOptions {
  token: string;
  repo: string;
}

export const github: EnvPlatformConfig = {
  name: "github",

  async push(vars, options) {
    const { token, repo } = options as unknown as GitHubOptions;
    const ownerRepo = repo as string;

    for (const [key, value] of Object.entries(vars)) {
      const isSecret = options.isSecret?.[key];
      const endpoint = isSecret
        ? `https://api.github.com/repos/${ownerRepo}/actions/secrets/${key}`
        : `https://api.github.com/repos/${ownerRepo}/actions/variables/${key}`;

      const body = isSecret
        ? { encrypted_value: btoa(value), key_id: await getPublicKey(ownerRepo, token) }
        : { name: key, value };

      const method = await existsGithubVar(endpoint, token) ? "PATCH" : "PUT";
      const url = isSecret
        ? `https://api.github.com/repos/${ownerRepo}/actions/secrets/${key}`
        : `https://api.github.com/repos/${ownerRepo}/actions/variables/${key}`;

      await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }
  },

  async pull(options) {
    const { token, repo } = options as unknown as GitHubOptions;
    const ownerRepo = repo as string;
    const result: Record<string, string> = {};

    const varsRes = await fetch(
      `https://api.github.com/repos/${ownerRepo}/actions/variables`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (varsRes.ok) {
      const varsData = await varsRes.json();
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
  const res = await fetch(
    `https://api.github.com/repos/${repo}/actions/secrets/public-key`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  const data = await res.json();
  return data.key_id;
}

async function existsGithubVar(url: string, token: string): Promise<boolean> {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  return res.ok;
}
