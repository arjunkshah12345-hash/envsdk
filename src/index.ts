import { dotenv } from "./dotenv.js";

export { envString as string, envNumber as number, envBoolean as boolean, envEnum as enum, envJson as json, envUrl as url, envEmail as email } from "./env-spec.js";
export { EnvValidationError } from "./errors.js";
export type { EnvSpec, EnvParseOptions, EnvValidationError as EnvValidationErrorType, EnvSafeResult, EnvSafeError, InferSchemaType } from "./types.js";

import type { EnvSpec, EnvParseOptions, EnvSafeResult, EnvSafeError, InferSchemaType, EnvValidationError as EnvValError } from "./types.js";
import { coerceValue } from "./validators.js";
import { EnvValidationError } from "./errors.js";

function loadEnv(options?: EnvParseOptions): Record<string, string> {
  if (options?.env !== undefined) {
    return Object.fromEntries(
      Object.entries(options.env).filter(([_, v]) => v !== undefined)
    ) as Record<string, string>;
  }
  return { ...process.env, ...dotenv() } as Record<string, string>;
}

export function validate<T extends Record<string, EnvSpec<any>>>(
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

export function safeValidate<T extends Record<string, EnvSpec<any>>>(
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
    return {
      success: false,
      data: result as Partial<InferSchemaType<T>>,
      errors,
    };
  }

  return {
    success: true,
    data: result as InferSchemaType<T>,
    errors: [],
  };
}

export { coerceValue } from "./validators.js";
