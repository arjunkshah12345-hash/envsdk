import { describe, it, expect } from "vitest";
import { env } from "../src/index.js";

describe("env.validate()", () => {
  it("validates required string vars", () => {
    const schema = {
      DATABASE_URL: env.string().url(),
      PORT: env.number().default(3000),
    };

    const result = env.validate(schema, {
      env: { DATABASE_URL: "https://example.com/db" },
    });

    expect(result.DATABASE_URL).toBe("https://example.com/db");
    expect(result.PORT).toBe(3000);
  });

  it("throws on missing required field", () => {
    const schema = { DATABASE_URL: env.string().url() };

    expect(() => env.validate(schema, { env: {} })).toThrow("Environment validation failed");
  });
});

describe("env.safeValidate()", () => {
  it("returns success with data", () => {
    const schema = { PORT: env.number().default(3000) };
    const result = env.safeValidate(schema, { env: { PORT: "8080" } });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.PORT).toBe(8080);
    }
  });

  it("returns error with partial data", () => {
    const schema = {
      REQUIRED: env.string(),
      OPTIONAL: env.string().optional(),
    };
    const result = env.safeValidate(schema, { env: {} });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].key).toBe("REQUIRED");
    }
  });
});

describe("env spec builders", () => {
  it("string() creates a string spec", () => {
    const spec = env.string();
    expect(spec._type).toBe("string");
    expect(spec._required).toBe(true);
  });

  it("number() creates a number spec", () => {
    const spec = env.number();
    expect(spec._type).toBe("number");
  });

  it("boolean() creates a boolean spec", () => {
    const spec = env.boolean();
    expect(spec._type).toBe("boolean");
  });

  it("enum() creates an enum spec with values", () => {
    const spec = env.enum(["dev", "prod"] as const);
    expect(spec._type).toBe("enum");
    expect(spec._enumValues).toEqual(["dev", "prod"]);
  });

  it("url() creates a url spec", () => {
    const spec = env.url();
    expect(spec._type).toBe("url");
  });

  it("email() creates an email spec", () => {
    const spec = env.email();
    expect(spec._type).toBe("email");
  });

  it("json() creates a json spec", () => {
    const spec = env.json();
    expect(spec._type).toBe("json");
  });
});

describe("env spec modifiers", () => {
  it("optional() makes a spec not required", () => {
    const spec = env.string().optional();
    expect(spec._required).toBe(false);
  });

  it("default() sets default value", () => {
    const spec = env.string().default("fallback");
    expect(spec._default).toBe("fallback");
    expect(spec._required).toBe(false);
  });

  it("description() sets description", () => {
    const spec = env.string().description("The database URL");
    expect(spec._description).toBe("The database URL");
  });

  it("pattern() sets validation regex", () => {
    const spec = env.string().pattern(/^[a-z]+$/);
    expect(spec._pattern).toEqual(/^[a-z]+$/);
  });

  it("secret() marks as secret", () => {
    const spec = env.string().secret();
    expect(spec._secret).toBe(true);
  });
});

describe("validation logic", () => {
  it("throws on invalid url", () => {
    const schema = { SITE: env.url() };
    expect(() => env.validate(schema, { env: { SITE: "not-a-url" } })).toThrow();
  });

  it("throws on invalid email", () => {
    const schema = { EMAIL: env.email() };
    expect(() => env.validate(schema, { env: { EMAIL: "bad" } })).toThrow();
  });

  it("parses numbers", () => {
    const schema = { PORT: env.number() };
    const result = env.validate(schema, { env: { PORT: "8080" } });
    expect(result.PORT).toBe(8080);
  });

  it("parses booleans", () => {
    const schema = { DEBUG: env.boolean() };
    expect(env.validate(schema, { env: { DEBUG: "true" } }).DEBUG).toBe(true);
    expect(env.validate(schema, { env: { DEBUG: "false" } }).DEBUG).toBe(false);
  });

  it("validates enum values", () => {
    const schema = { NODE_ENV: env.enum(["dev", "prod"] as const) };
    expect(() => env.validate(schema, { env: { NODE_ENV: "staging" } })).toThrow();
    const result = env.validate(schema, { env: { NODE_ENV: "prod" } });
    expect(result.NODE_ENV).toBe("prod");
  });

  it("parses json", () => {
    const schema = { CONFIG: env.json<{ port: number }>() };
    const result = env.validate(schema, { env: { CONFIG: '{"port": 3000}' } });
    expect(result.CONFIG).toEqual({ port: 3000 });
  });

  it("applies transform", () => {
    const schema = { NAME: env.string().transform((v) => v.toUpperCase()) };
    const result = env.validate(schema, { env: { NAME: "hello" } });
    expect(result.NAME).toBe("HELLO");
  });

  it("applies pattern", () => {
    const schema = { KEY: env.string().pattern(/^sk-/) };
    expect(() => env.validate(schema, { env: { KEY: "wrong" } })).toThrow();
    expect(env.validate(schema, { env: { KEY: "sk-abc" } }).KEY).toBe("sk-abc");
  });
});
