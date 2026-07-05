import type { EnvPlatformConfig } from "../types.js";

const store: Record<string, Record<string, string>> = {};

function sessionId(options: Record<string, unknown>): string {
  return (options.session as string) || "default";
}

export const testing: EnvPlatformConfig & { reset(session?: string): void } = {
  name: "testing",

  async push(vars, options) {
    const id = sessionId(options);
    store[id] = { ...(store[id] || {}), ...vars };
  },

  async pull(options) {
    const id = sessionId(options);
    return { ...(store[id] || {}) };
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

  reset(session?: string) {
    if (session) {
      delete store[session];
    } else {
      Object.keys(store).forEach((k) => delete store[k]);
    }
  },
};

export function resetTestingEnv(session?: string): void {
  testing.reset(session);
}
