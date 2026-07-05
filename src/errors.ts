import type { EnvValidationError } from "./types.js";

export class EnvValidationError extends Error {
  errors: EnvValidationError[];

  constructor(errors: EnvValidationError[]) {
    const bullet = errors.map((e) => `  - ${e.key}: ${e.message}`).join("\n");
    super(`Environment validation failed:\n${bullet}`);
    this.name = "EnvValidationError";
    this.errors = errors;
  }
}
