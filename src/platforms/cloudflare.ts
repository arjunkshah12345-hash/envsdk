import type { EnvPlatformConfig } from "../types.js";

export interface CloudflareOptions {
  token: string;
  accountId: string;
  scriptName: string;
}

export const cloudflare: EnvPlatformConfig = {
  name: "cloudflare",

  async push(vars, options) {
    const { token, accountId, scriptName } = options as unknown as CloudflareOptions;

    for (const [key, value] of Object.entries(vars)) {
      const isSecret = options.isSecret?.[key];
      const endpoint = isSecret ? "secrets" : "vars";

      await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}/${endpoint}`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            [isSecret ? "secret_text" : "text"]: [{ name: key, [isSecret ? "secret_text" : "text"]: value }],
          }),
        }
      );
    }
  },

  async pull(options) {
    const { token, accountId, scriptName } = options as unknown as CloudflareOptions;
    const result: Record<string, string> = {};

    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (res.ok) {
      const data = await res.json();
      const env = data.result?.env_vars || {};
      for (const [key, val] of Object.entries(env)) {
        result[key] = (val as any).text || (val as any).secret_text || "";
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
