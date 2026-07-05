import { dotenv } from "./dotenv.js";
import type { EnvSpec, EnvParseOptions, EnvSafeResult, EnvSafeError, InferSchemaType, EnvValidationError as EnvValError } from "./types.js";
import { coerceValue } from "./validators.js";
import { EnvValidationError } from "./errors.js";
import { envString, envNumber, envBoolean, envEnum, envJson, envUrl, envEmail } from "./env-spec.js";

export type { EnvSpec, EnvParseOptions, EnvValidationError as EnvValidationErrorType, EnvSafeResult, EnvSafeError, InferSchemaType } from "./types.js";
export { EnvValidationError } from "./errors.js";

/**
 * Load environment variables from process.env, .env file, or mock env.
 */
function loadEnv(options?: EnvParseOptions): Record<string, string> {
  if (options?.env !== undefined) {
    return Object.fromEntries(
      Object.entries(options.env).filter(([_, v]) => v !== undefined)
    ) as Record<string, string>;
  }
  return { ...process.env, ...dotenv() } as Record<string, string>;
}

/**
 * Validate environment variables against a schema. Throws on error.
 */
function validateFn<T extends Record<string, EnvSpec<any>>>(
  schema: T,
  options?: EnvParseOptions
): InferSchemaType<T> {
  const env = loadEnv(options);
  const errors: EnvValError[] = [];
  const result: Record<string, any> = {};

  for (const [key, spec] of Object.entries(schema)) {
    const { value, error } = coerceValue(env[key], spec, key);
    if (error) {
      errors.push(error);
    } else {
      result[key] = value;
    }
  }

  if (errors.length > 0) {
    throw new EnvValidationError(errors);
  }

  return result as InferSchemaType<T>;
}

/**
 * Validate environment variables against a schema. Returns result object instead of throwing.
 */
function safeValidateFn<T extends Record<string, EnvSpec<any>>>(
  schema: T,
  options?: EnvParseOptions
): EnvSafeResult<InferSchemaType<T>> | EnvSafeError<InferSchemaType<T>> {
  const env = loadEnv(options);
  const errors: EnvValError[] = [];
  const result: Record<string, any> = {};

  for (const [key, spec] of Object.entries(schema)) {
    const { value, error } = coerceValue(env[key], spec, key);
    if (error) {
      errors.push(error);
      if (spec._default !== undefined) {
        result[key] = spec._default;
      }
    } else {
      result[key] = value;
    }
  }

  if (errors.length > 0) {
    return { success: false as const, data: result as Partial<InferSchemaType<T>>, errors };
  }

  return { success: true as const, data: result as InferSchemaType<T>, errors: [] };
}

/**
 * Type-safe environment variable validator and schema builder.
 *
 * @example
 * ```ts
 * import { env } from "envsdk"
 *
 * const config = env.validate({
 *   PORT: env.number().default(3000),
 *   NODE_ENV: env.enum(["dev", "prod"] as const),
 * })
 * ```
 */
export const env = {
  string: envString,
  number: envNumber,
  boolean: envBoolean,
  enum: envEnum,
  json: envJson,
  url: envUrl,
  email: envEmail,
  validate: validateFn,
  safeValidate: safeValidateFn,
};
