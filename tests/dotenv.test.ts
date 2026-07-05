import { describe, it, expect } from "vitest";
import { dotenv } from "../src/dotenv.js";
import { writeFileSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { tmpdir } from "node:os";

function tmpEnv(content: string): string {
  const path = resolve(tmpdir(), `test-env-${Date.now()}.env`);
  writeFileSync(path, content);
  return path;
}

describe("dotenv", () => {
  it("parses basic .env content", () => {
    const path = tmpEnv("FOO=bar\nBAZ=qux\n");
    const result = dotenv(path);
    expect(result.FOO).toBe("bar");
    expect(result.BAZ).toBe("qux");
    unlinkSync(path);
  });

  it("skips comments and empty lines", () => {
    const path = tmpEnv("# comment\n\nKEY=val\n");
    const result = dotenv(path);
    expect(result.KEY).toBe("val");
    expect(result["# comment"]).toBeUndefined();
    unlinkSync(path);
  });

  it("strips quotes", () => {
    const path = tmpEnv('DB_URL="postgres://localhost"\n');
    const result = dotenv(path);
    expect(result.DB_URL).toBe("postgres://localhost");
    unlinkSync(path);
  });

  it("returns empty for missing file", () => {
    const result = dotenv("/nonexistent/.env");
    expect(result).toEqual({});
  });
});
