# API Reference

## Schema Builders

### `env.string()`

Accepts any string value.

```ts
env.string()
env.string().url()        // validate URL format
env.string().email()       // validate email format
env.string().pattern(/^[a-z]+$/)  // regex validation
env.string().min(3)        // minimum length
env.string().max(100)      // maximum length
```

### `env.number()`

Parses string input to number.

```ts
env.number()
env.number().default(3000)
```

Accepts: `"42"` → `42`, `"3.14"` → `3.14`

### `env.boolean()`

Parses boolean-like strings.

```ts
env.boolean()
env.boolean().default(false)
```

| Input | Result |
|-------|--------|
| `"true"`, `"1"`, `"yes"` | `true` |
| `"false"`, `"0"`, `"no"` | `false` |

### `env.enum()`

Restrict to specific string values.

```ts
env.enum(["dev", "staging", "prod"] as const)
// type: "dev" | "staging" | "prod"
```

### `env.json()`

Parse JSON string into an object.

```ts
env.json<RedisConfig>()
// type: RedisConfig
```

## Modifiers

All modifiers are chainable:

```ts
env.string()
  .optional()          // allow undefined
  .default("fallback") // default value when missing
  .secret()            // redact in CLI / logs
  .pattern(/^[a-z]+$/) // regex
  .transform(s => s.trim())  // transform raw value
  .description("Database connection string") // human label
```

### `.optional()`

Makes the field not required. Returns `T | undefined`.

### `.default(value)`

Sets a default. Implies `.optional()`.

### `.secret()`

Marks the value as sensitive. CLI output shows `••••••` instead of the value.

### `.pattern(regex)`

Validates the raw string against a regex before type coercion.

### `.transform(fn)`

Applies a transformation to the raw string before validation.

```ts
env.string().transform(s => s.trim())
env.string().transform(s => s.toLowerCase())
```

### `.description(text)`

Attaches a human-readable label, shown in CLI validate output.

## Validation

### `env.validate(schema, options?)`

Validates and returns typed config. Throws `EnvValidationError` on failure.

```ts
const config = env.validate(schema)
// throws if required vars missing or invalid
```

### `env.safeValidate(schema, options?)`

Returns a result object instead of throwing.

```ts
const result = env.safeValidate(schema)
if (result.success) {
  result.data // fully typed
} else {
  result.errors // EnvValidationError[]
}
```

### Options

```ts
interface EnvParseOptions {
  env?: Record<string, string | undefined> // override env source
}
```

## Error Handling

```ts
import { EnvValidationError } from "envsdk"

try {
  env.validate(schema)
} catch (err) {
  if (err instanceof EnvValidationError) {
    err.errors  // EnvValidationError[]
    err.message // formatted string
  }
}
```

## Types

```ts
import type { InferSchemaType, EnvSpec, EnvSafeResult, EnvValidationError } from "envsdk"

type Config = InferSchemaType<typeof schema>
// { DATABASE_URL: string; PORT: number; ... }
```
