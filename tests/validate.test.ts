import { describe, it, expect } from "vitest";
import { validate, safeValidate } from "../src/index.js";
import { string, number, boolean, enum as envEnum, url, email, json } from "../src/index.js";

describe("validate()", () => {
  it("validates required string vars", () => {
    const schema = {
      DATABASE_URL: string().url(),
      PORT: number().default(3000),
    };

    const result = validate(schema, {
      env: { DATABASE_URL: "https://example.com/db" },
    });

    expect(result.DATABASE_URL).toBe("https://example.com/db");
    expect(result.PORT).toBe(3000);
  });

  it("throws on missing required field", () => {
    const schema = { DATABASE_URL: string().url() };

    expect(() => validate(schema, { env: {} })).toThrow("Environment validation failed");
  });

  it("throws on invalid url", () => {
    const schema = { SITE: url() };

    expect(() => validate(schema, { env: { SITE: "not-a-url" } })).toThrow();
  });

  it("throws on invalid email", () => {
    const schema = { EMAIL: email() };

    expect(() => validate(schema, { env: { EMAIL: "bad" } })).toThrow();
  });

  it("parses numbers", () => {
    const schema = { PORT: number() };
    const result = validate(schema, { env: { PORT: "8080" } });
    expect(result.PORT).toBe(8080);
  });

  it("parses booleans", () => {
    const schema = { DEBUG: boolean() };
    expect(validate(schema, { env: { DEBUG: "true" } }).DEBUG).toBe(true);
    expect(validate(schema, { env: { DEBUG: "false" } }).DEBUG).toBe(false);
  });

  it("validates enum values", () => {
    const schema = { NODE_ENV: envEnum(["dev", "prod"] as const) };
    expect(() => validate(schema, { env: { NODE_ENV: "staging" } })).toThrow();
    const result = validate(schema, { env: { NODE_ENV: "prod" } });
    expect(result.NODE_ENV).toBe("prod");
  });

  it("parses json", () => {
    const schema = { CONFIG: json<{ port: number }>() };
    const result = validate(schema, { env: { CONFIG: '{"port": 3000}' } });
    expect(result.CONFIG).toEqual({ port: 3000 });
  });

  it("applies transform", () => {
    const schema = { NAME: string().transform((v) => v.toUpperCase()) };
    const result = validate(schema, { env: { NAME: "hello" } });
    expect(result.NAME).toBe("HELLO");
  });

  it("applies pattern", () => {
    const schema = { KEY: string().pattern(/^sk-/) };
    expect(() => validate(schema, { env: { KEY: "wrong" } })).toThrow();
    expect(validate(schema, { env: { KEY: "sk-abc" } }).KEY).toBe("sk-abc");
  });
});

describe("safeValidate()", () => {
  it("returns success with data", () => {
    const schema = { PORT: number().default(3000) };
    const result = safeValidate(schema, { env: { PORT: "8080" } });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.PORT).toBe(8080);
    }
  });

  it("returns error with partial data", () => {
    const schema = {
      REQUIRED: string(),
      OPTIONAL: string().optional(),
    };
    const result = safeValidate(schema, { env: {} });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].key).toBe("REQUIRED");
    }
  });
});
