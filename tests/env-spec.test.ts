import { describe, it, expect } from "vitest";
import { string, number, boolean, enum as envEnum, json, url, email } from "../src/index.js";

describe("env spec builders", () => {
  it("string() creates a string spec", () => {
    const spec = string();
    expect(spec._type).toBe("string");
    expect(spec._required).toBe(true);
  });

  it("number() creates a number spec", () => {
    const spec = number();
    expect(spec._type).toBe("number");
  });

  it("boolean() creates a boolean spec", () => {
    const spec = boolean();
    expect(spec._type).toBe("boolean");
  });

  it("enum() creates an enum spec with values", () => {
    const spec = envEnum(["dev", "prod"] as const);
    expect(spec._type).toBe("enum");
    expect(spec._enumValues).toEqual(["dev", "prod"]);
  });

  it("url() creates a url spec", () => {
    const spec = url();
    expect(spec._type).toBe("url");
  });

  it("email() creates an email spec", () => {
    const spec = email();
    expect(spec._type).toBe("email");
  });

  it("json() creates a json spec", () => {
    const spec = json();
    expect(spec._type).toBe("json");
  });
});

describe("env spec modifiers", () => {
  it("optional() makes a spec not required", () => {
    const spec = string().optional();
    expect(spec._required).toBe(false);
  });

  it("default() sets default value and makes required false", () => {
    const spec = string().default("fallback");
    expect(spec._default).toBe("fallback");
    expect(spec._required).toBe(false);
  });

  it("description() sets description", () => {
    const spec = string().description("The database URL");
    expect(spec._description).toBe("The database URL");
  });

  it("pattern() sets validation regex", () => {
    const spec = string().pattern(/^[a-z]+$/);
    expect(spec._pattern).toEqual(/^[a-z]+$/);
  });

  it("transform() sets transform function", () => {
    const spec = string().transform((v) => v.trim());
    expect(spec._transform).toBeDefined();
  });

  it("secret() marks as secret", () => {
    const spec = string().secret();
    expect(spec._secret).toBe(true);
  });

  it("chained modifiers work together", () => {
    const spec = string()
      .description("API key")
      .secret()
      .pattern(/^sk-/);
    expect(spec._description).toBe("API key");
    expect(spec._secret).toBe(true);
    expect(spec._pattern).toEqual(/^sk-/);
  });
});
