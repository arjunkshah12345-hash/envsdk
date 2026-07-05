export type EnvType = "string" | "number" | "boolean" | "enum" | "json" | "url" | "email";

export type InferSpecType<T> = T extends EnvSpec<infer U> ? U : never;

export type InferSchemaType<T extends Record<string, EnvSpec<any>>> = {
  [K in keyof T]: T[K] extends EnvSpec<infer U> ? U : never;
};

export interface EnvParseOptions {
  env?: Record<string, string | undefined>;
}

export interface EnvValidationError {
  key: string;
  message: string;
  value?: string;
}

export interface EnvSafeResult<T> {
  success: true;
  data: T;
  errors: [];
}

export interface EnvSafeError<T> {
  success: false;
  data: Partial<T>;
  errors: EnvValidationError[];
}

export interface EnvPlatformConfig {
  name: string;
  push(vars: Record<string, string>, options: Record<string, unknown>): Promise<void>;
  pull(options: Record<string, unknown>): Promise<Record<string, string>>;
  diff(local: Record<string, string>, remote: Record<string, string>): Array<{ key: string; local?: string; remote?: string }>;
}

export interface EnvSpec<T> {
  _type: EnvType;
  _output: T;
  _required: boolean;
  _default: T | undefined;
  _description: string | undefined;
  _key: string | undefined;
  _pattern: RegExp | undefined;
  _transform: ((value: string) => string) | undefined;
  _secret: boolean;
  _enumValues: readonly string[] | undefined;
  required(): EnvSpec<T>;
  optional(): EnvSpec<T | undefined>;
  default(value: T): EnvSpec<T>;
  description(text: string): EnvSpec<T>;
  pattern(regex: RegExp): EnvSpec<T>;
  transform(fn: (value: string) => string): EnvSpec<T>;
  secret(): EnvSpec<T>;
  url(): EnvSpec<string>;
  email(): EnvSpec<string>;
}
