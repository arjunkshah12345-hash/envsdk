import type { EnvSpec, EnvValidationError } from "./types.js";

const URL_REGEX = /^https?:\/\/.+/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function coerceValue(raw: string | undefined, spec: EnvSpec<any>, key: string): { value: any; error?: EnvValidationError } {
  const label = key;

  if (raw === undefined || raw === "") {
    if (spec._default !== undefined) {
      return { value: spec._default };
    }
    if (!spec._required) {
      return { value: undefined };
    }
    return {
      value: undefined,
      error: { key: label, message: `Required but not set`, value: undefined },
    };
  }

  let processed = raw;

  if (spec._transform) {
    processed = spec._transform(processed);
  }

  if (spec._pattern && !spec._pattern.test(processed)) {
    return {
      value: undefined,
      error: { key: label, message: `Does not match pattern ${spec._pattern}`, value: processed },
    };
  }

  switch (spec._type) {
    case "string": {
      return { value: processed };
    }
    case "number": {
      const num = Number(processed);
      if (Number.isNaN(num)) {
        return {
          value: undefined,
          error: { key: label, message: `Expected a number, got "${processed}"`, value: processed },
        };
      }
      return { value: num };
    }
    case "boolean": {
      const lower = processed.toLowerCase();
      if (["true", "1", "yes"].includes(lower)) {
        return { value: true };
      }
      if (["false", "0", "no"].includes(lower)) {
        return { value: false };
      }
      return {
        value: undefined,
        error: { key: label, message: `Expected a boolean, got "${processed}"`, value: processed },
      };
    }
    case "enum": {
      if (spec._enumValues && !spec._enumValues.includes(processed)) {
        return {
          value: undefined,
          error: {
            key: label,
            message: `Expected one of [${spec._enumValues.join(", ")}], got "${processed}"`,
            value: processed,
          },
        };
      }
      return { value: processed as any };
    }
    case "json": {
      try {
        return { value: JSON.parse(processed) };
      } catch {
        return {
          value: undefined,
          error: { key: label, message: `Invalid JSON: "${processed}"`, value: processed },
        };
      }
    }
    case "url": {
      if (!URL_REGEX.test(processed)) {
        return {
          value: undefined,
          error: { key: label, message: `Expected a valid URL, got "${processed}"`, value: processed },
        };
      }
      return { value: processed };
    }
    case "email": {
      if (!EMAIL_REGEX.test(processed)) {
        return {
          value: undefined,
          error: { key: label, message: `Expected a valid email, got "${processed}"`, value: processed },
        };
      }
      return { value: processed };
    }
    default:
      return { value: processed };
  }
}
