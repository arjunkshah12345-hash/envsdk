import type { EnvValidationError as EnvValError } from "./types.js";

export class EnvValidationError extends Error {
  errors: EnvValError[];

  constructor(errors: EnvValError[]) {
    const bullet = errors.map((e) => `  - ${e.key}: ${e.message}`).join("\n");
    super(`Environment validation failed:\n${bullet}`);
    this.name = "EnvValidationError";
    this.errors = errors;
  }
}
