import type { EnvSpec, EnvType } from "./types.js";

export class EnvSpecImpl<T> implements EnvSpec<T> {
  _type: EnvType;
  _output!: T;
  _required: boolean = true;
  _default: T | undefined = undefined;
  _description: string | undefined = undefined;
  _key: string | undefined = undefined;
  _pattern: RegExp | undefined = undefined;
  _transform: ((value: string) => string) | undefined = undefined;
  _secret: boolean = false;
  _enumValues: readonly string[] | undefined = undefined;

  constructor(type: EnvType) {
    this._type = type;
  }

  /** Mark the variable as required (default). */
  required(): EnvSpec<T> {
    this._required = true;
    return this;
  }

  /** Allow the variable to be undefined. */
  optional(): EnvSpec<T | undefined> {
    (this as any)._required = false;
    return this as any;
  }

  /** Set a default value used when the variable is not set. */
  default(value: T): EnvSpec<T> {
    this._default = value;
    this._required = false;
    return this;
  }

  /** Add a human-readable description. */
  description(text: string): EnvSpec<T> {
    this._description = text;
    return this;
  }

  /** Validate against a regex pattern. */
  pattern(regex: RegExp): EnvSpec<T> {
    this._pattern = regex;
    return this;
  }

  /** Transform the raw string value before validation. */
  transform(fn: (value: string) => string): EnvSpec<T> {
    this._transform = fn;
    return this;
  }

  /** Mark as secret (redacted in CLI output). */
  secret(): EnvSpec<T> {
    this._secret = true;
    return this;
  }

  /** Validate as a URL. Only valid on string specs. */
  url(): EnvSpec<string> {
    if (this._type === "string") {
      (this as EnvSpecImpl<string>)._type = "url";
      return this as unknown as EnvSpec<string>;
    }
    throw new Error(".url() can only be called on a string spec");
  }

  /** Validate as an email address. Only valid on string specs. */
  email(): EnvSpec<string> {
    if (this._type === "string") {
      (this as EnvSpecImpl<string>)._type = "email";
      return this as unknown as EnvSpec<string>;
    }
    throw new Error(".email() can only be called on a string spec");
  }
}

/** Define a string environment variable. */
export function envString(): EnvSpec<string> {
  return new EnvSpecImpl<string>("string");
}

/** Define a number environment variable (parsed from string). */
export function envNumber(): EnvSpec<number> {
  return new EnvSpecImpl<number>("number");
}

/** Define a boolean environment variable ("true"/"1"/"yes" or "false"/"0"/"no"). */
export function envBoolean(): EnvSpec<boolean> {
  return new EnvSpecImpl<boolean>("boolean");
}

/** Define an enum environment variable (must match one of the given values). */
export function envEnum<T extends string>(values: readonly T[]): EnvSpec<T> {
  const spec = new EnvSpecImpl<T>("enum");
  spec._enumValues = values;
  return spec;
}

/** Define a JSON-parsed environment variable. */
export function envJson<T = unknown>(): EnvSpec<T> {
  return new EnvSpecImpl<T>("json");
}

/** Define a URL environment variable (validates URL format). */
export function envUrl(): EnvSpec<string> {
  return new EnvSpecImpl<string>("url");
}

/** Define an email environment variable (validates email format). */
export function envEmail(): EnvSpec<string> {
  return new EnvSpecImpl<string>("email");
}
