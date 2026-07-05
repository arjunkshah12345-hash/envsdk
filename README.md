# envsdk

Type-safe environment variable SDK — define, validate, deploy.

```ts
import { env } from "@usefulsdk/env"

const config = env.validate({
  DATABASE_URL: env.string().url(),
  PORT: env.number().default(3000),
  NODE_ENV: env.enum(["dev", "staging", "prod"] as const),
  API_KEY: env.string().secret(),
})
```

[GitLab](https://gitlab.com/arjunkshah/usefulsdk) — [npm](https://npmjs.com/package/@usefulsdk/env)

## Install

```sh
npm install @usefulsdk/env
```

## SDK Surface

### Schema builders

| Builder | TS Type | Description |
|---------|---------|-------------|
| `env.string()` | `string` | Plain string |
| `env.string().url()` | `string` | URL-validated |
| `env.string().email()` | `string` | Email-validated |
| `env.number()` | `number` | Parsed from string |
| `env.boolean()` | `boolean` | `true`/`1`/`yes` or `false`/`0`/`no` |
| `env.enum([...])` | literal union | Must match one value |
| `env.json()` | inferred | `JSON.parse` |

### Modifiers

```ts
env.string().optional()          // allow undefined
env.string().default("fallback") // default value
env.string().secret()            // redact in CLI output
env.string().pattern(/^[a-z]+$/) // regex validation
env.string().transform(s => s.trim()) // transform value
env.string().description("DB URL")    // human label
```

### Validate

```ts
// Throws EnvValidationError on missing required vars
const config = env.validate(schema)

// Safe — get errors back
const result = env.safeValidate(schema)
if (!result.success) {
  console.error(result.errors)
}

// Test with mock env
const config = env.validate(schema, {
  env: { DATABASE_URL: "https://db.example.com" },
})
```

### Platform adapters

```ts
import { vercel } from "@usefulsdk/env/vercel"
import { github } from "@usefulsdk/env/github"
import { cloudflare } from "@usefulsdk/env/cloudflare"
import { testing } from "@usefulsdk/env/testing"

// Push/Pull/Diff
await vercel.push(vars, { token: "...", project: "my-project" })
const remote = await vercel.pull({ token: "...", project: "my-project" })
const diffs = vercel.diff(local, remote)
```

### CLI

```sh
# Validate current environment
npx envsdk validate --schema env.config.ts

# Push .env to Vercel
npx envsdk push vercel --project my-project --env .env

# Pull from GitHub Variables
npx envsdk pull github --repo owner/repo --format env -o .env

# Diff local vs platform
npx envsdk diff vercel --project my-project

# Dry run before pushing
npx envsdk push vercel --project my-project --dry-run
```

## Adapters

| Entry point | Platform | Auth |
|-------------|----------|------|
| `@usefulsdk/env/vercel` | Vercel | `VERCEL_TOKEN` or `--token` |
| `@usefulsdk/env/github` | GitHub Actions | `GITHUB_TOKEN` or `--token` |
| `@usefulsdk/env/cloudflare` | Cloudflare Workers | `CLOUDFLARE_API_TOKEN` |
| `@usefulsdk/env/testing` | In-memory | None |

## Development

```sh
npm install
npm run build
npm test
```
