# envsdk

Type-safe environment variable management. Define a schema, validate at startup, push/pull across platforms.

```ts
import { env } from "@usefulsdk/env"

const config = env.validate({
  DATABASE_URL: env.string().url(),
  PORT: env.number().default(3000),
  NODE_ENV: env.enum(["dev", "prod"] as const),
  API_KEY: env.string().secret(),
})

// config.DATABASE_URL is typed as string
// config.PORT is typed as number (default 3000)
```

## Install

```sh
npm install @usefulsdk/env
```

## Usage

### Schema definition

```ts
import { env } from "@usefulsdk/env"

const schema = {
  // Required string
  DATABASE_URL: env.string().url(),

  // With default
  PORT: env.number().default(3000),

  // Optional
  DEBUG: env.boolean().optional(),

  // Enum
  NODE_ENV: env.enum(["dev", "staging", "prod"] as const),

  // JSON parsing
  REDIS_CONFIG: env.json<{ host: string; port: number }>(),

  // Secret (redacted in CLI output)
  API_KEY: env.string().secret(),

  // Validation
  CACHE_TTL: env.number().pattern(/^\d+$/),

  // Transform
  NAME: env.string().transform((v) => v.trim()),
}
```

### Validate

```ts
// Throws on missing required vars
const config = env.validate(schema)

// Safe version — returns errors instead of throwing
const result = env.safeValidate(schema)
if (result.success) {
  console.log(result.data.PORT) // number
} else {
  console.error(result.errors)
}
```

### Test with mock env

```ts
const config = env.validate(schema, {
  env: { DATABASE_URL: "https://db.example.com", NODE_ENV: "dev" },
})
```

### Deploy across platforms

```ts
import { vercel } from "@usefulsdk/env/vercel"
import { github } from "@usefulsdk/env/github"

// Push
await vercel.push(envVars, { token: "...", project: "my-project" })
await github.push(envVars, { token: "...", repo: "owner/repo" })

// Pull
const remote = await vercel.pull({ token: "...", project: "my-project" })

// Diff
const diffs = vercel.diff(local, remote)
```

### CLI

```sh
# Validate current environment
npx envsdk validate --schema env.config.ts

# Push .env to Vercel
npx envsdk push vercel --project my-project --env .env.prod

# Pull from GitHub Variables
npx envsdk pull github --repo owner/repo --format env -o .env

# Diff local vs platform
npx envsdk diff vercel --project my-project

# Dry run
npx envsdk push vercel --project my-project --dry-run
```

## Schema

| Builder | TS Type | Description |
|---------|---------|-------------|
| `env.string()` | `string` | Plain string |
| `env.number()` | `number` | Parsed from string |
| `env.boolean()` | `boolean` | `true`/`1`/`yes` or `false`/`0`/`no` |
| `env.enum([...])` | literal union | Must match one of the values |
| `env.url()` | `string` | Validates URL format |
| `env.email()` | `string` | Validates email format |
| `env.json()` | inferred | Parses JSON string |

## Adapters

| Package | Platform | Auth |
|---------|----------|------|
| `@usefulsdk/env/vercel` | Vercel | `VERCEL_TOKEN` or `--token` |
| `@usefulsdk/env/github` | GitHub Actions | `GITHUB_TOKEN` or `--token` |
| `@usefulsdk/env/cloudflare` | Cloudflare Workers | `CLOUDFLARE_API_TOKEN` |
| `@usefulsdk/env/testing` | In-memory | None |
