import { describe, it, expect } from "vitest";
import { env } from "../src/index.js";

describe("individual env functions via env namespace", () => {
  it("env.string", () => {
    expect(env.string()._type).toBe("string");
  });
  it("env.number", () => {
    expect(env.number()._type).toBe("number");
  });
  it("env.boolean", () => {
    expect(env.boolean()._type).toBe("boolean");
  });
  it("env.enum", () => {
    expect(env.enum(["a", "b"] as const)._type).toBe("enum");
  });
  it("env.url", () => {
    expect(env.url()._type).toBe("url");
  });
  it("env.email", () => {
    expect(env.email()._type).toBe("email");
  });
  it("env.json", () => {
    expect(env.json()._type).toBe("json");
  });
});
