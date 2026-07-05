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

  required(): EnvSpec<T> {
    this._required = true;
    return this;
  }

  optional(): EnvSpec<T | undefined> {
    (this as any)._required = false;
    return this as any;
  }

  default(value: T): EnvSpec<T> {
    this._default = value;
    this._required = false;
    return this;
  }

  description(text: string): EnvSpec<T> {
    this._description = text;
    return this;
  }

  pattern(regex: RegExp): EnvSpec<T> {
    this._pattern = regex;
    return this;
  }

  transform(fn: (value: string) => string): EnvSpec<T> {
    this._transform = fn;
    return this;
  }

  secret(): EnvSpec<T> {
    this._secret = true;
    return this;
  }

  url(): EnvSpec<string> {
    if (this._type === "string") {
      (this as EnvSpecImpl<string>)._type = "url";
      return this as unknown as EnvSpec<string>;
    }
    throw new Error(".url() can only be called on a string spec");
  }

  email(): EnvSpec<string> {
    if (this._type === "string") {
      (this as EnvSpecImpl<string>)._type = "email";
      return this as unknown as EnvSpec<string>;
    }
    throw new Error(".email() can only be called on a string spec");
  }
}

export function envString(): EnvSpec<string> {
  return new EnvSpecImpl<string>("string");
}

export function envNumber(): EnvSpec<number> {
  return new EnvSpecImpl<number>("number");
}

export function envBoolean(): EnvSpec<boolean> {
  return new EnvSpecImpl<boolean>("boolean");
}

export function envEnum<T extends string>(values: readonly T[]): EnvSpec<T> {
  const spec = new EnvSpecImpl<T>("enum");
  spec._enumValues = values;
  return spec;
}

export function envJson<T = unknown>(): EnvSpec<T> {
  return new EnvSpecImpl<T>("json");
}

export function envUrl(): EnvSpec<string> {
  return new EnvSpecImpl<string>("url");
}

export function envEmail(): EnvSpec<string> {
  return new EnvSpecImpl<string>("email");
}
