# Advanced Usage

## Custom Validators

Use `.pattern()` and `.transform()` for custom validation:

```ts
const schema = {
  BASE_URL: env.string()
    .pattern(/^https:\/\/[^/]+/)
    .transform(s => s.replace(/\/+$/, "")),  // strip trailing slash
  LOG_LEVEL: env.enum(["debug", "info", "warn", "error"] as const)
    .default("info"),
  REDIS_URL: env.string()
    .url()
    .description("Redis connection string"),
}
```

## Mocking for Tests

Use the `env` option to inject mock values:

```ts
import { env } from "envsdk"
import { testing } from "envsdk/testing"

// Mock env vars in unit tests
const config = env.validate(schema, {
  env: {
    DATABASE_URL: "https://test.example.com",
    NODE_ENV: "test",
    PORT: "8080",
  },
})

// Mock platform pushes
await testing.push({ FOO: "bar" }, { session: "test-1" })
const vars = await testing.pull({ session: "test-1" })
```

## Working with process.env

envsdk reads `process.env` automatically. You can also mix sources:

```ts
const config = env.validate(schema, {
  env: {
    ...process.env as Record<string, string>,
    NODE_ENV: "production",  // override
  },
})
```

## Type Inference

The full power of envsdk is type inference. Your schema becomes the source of truth:

```ts
const schema = {
  PORT: env.number().default(3000),
  NODE_ENV: env.enum(["dev", "staging", "prod"] as const),
  DATABASE_URL: env.string().url(),
  REDIS_CONFIG: env.json<{ host: string; port: number }>(),
  FEATURE_FLAGS: env.string().optional(),
}

const config = env.validate(schema)
//    ^? {
//         PORT: number
//         NODE_ENV: "dev" | "staging" | "prod"
//         DATABASE_URL: string
//         REDIS_CONFIG: { host: string; port: number }
//         FEATURE_FLAGS: string | undefined
//       }
```

## Error Handling Patterns

### Collect all errors

```ts
const result = env.safeValidate(schema)
if (!result.success) {
  for (const err of result.errors) {
    console.error(`${err.key}: ${err.message}`)
    // "DATABASE_URL: Required but not set"
    // "PORT: Expected a number, got 'abc'"
  }
  // result.data contains partial data with defaults
}
```

### Custom error formatting

```ts
import { EnvValidationError } from "envsdk"

try {
  env.validate(schema)
} catch (err) {
  if (err instanceof EnvValidationError) {
    process.exitCode = 1
    for (const e of err.errors) {
      console.log(`[ENV] ${e.key}: ${e.message}`)
    }
  }
}
```

## CI/CD Integration

### GitHub Actions

```yaml
- run: npx envsdk validate
- run: npx envsdk push vercel --project my-app
  env:
    VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
```

### Pre-commit Hook

```json
// package.json
{
  "scripts": {
    "precommit": "npx envsdk validate"
  }
}
```

### Deployment Gate

```sh
npx envsdk validate --strict || exit 1
npx envsdk diff vercel --project my-app || echo "Env drift detected"
```

## Secrets Management

Use `.secret()` to mark sensitive values:

```ts
const schema = {
  API_KEY: env.string().secret(),
  DB_PASSWORD: env.string().secret().description("Database password"),
}
```

Secret values are redacted in CLI output:

```
API_KEY=••••••
```

Secrets pushed to GitHub use the encrypted secrets API automatically.
