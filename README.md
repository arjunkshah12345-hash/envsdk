<div align="center">
  <img src="./envsdklogo.png" alt="envsdk" width="120" />
  <h1 align="center">envsdk</h1>
  <p align="center">Type-safe environment variables for TypeScript —<br />define, validate, deploy everywhere.</p>

  <p align="center">
    <a href="https://npmjs.com/package/envsdk"><img src="https://img.shields.io/npm/v/envsdk?style=flat&label=npm&color=000" alt="npm" /></a>
    <a href="https://envsdk.vercel.app"><img src="https://img.shields.io/badge/web-envsdk.vercel.app-000?style=flat" alt="website" /></a>
    <a href="https://gitlab.com/arjunkshah/envsdk"><img src="https://img.shields.io/badge/gitlab-repo-000?style=flat" alt="gitlab" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-000?style=flat" alt="license" /></a>
  </p>
</div>

```ts
import { env } from "envsdk"

const config = env.validate({
  DATABASE_URL: env.string().url(),
  PORT: env.number().default(3000),
  NODE_ENV: env.enum(["dev", "staging", "prod"] as const),
  API_KEY: env.string().secret(),
})
//    ^? { DATABASE_URL: string; PORT: number; NODE_ENV: "dev" | "staging" | "prod"; API_KEY: string }
```

## Quick Start (no install needed)

Use `npx` to run envsdk without installing — npm auto-downloads and caches it:

```sh
# Validate your environment
npx envsdk validate

# Push to Vercel, GitHub, or Cloudflare
npx envsdk push vercel --project my-app

# Pull from a platform
npx envsdk pull vercel --project my-app -o .env.production

# Diff local vs remote
npx envsdk diff vercel --project my-app
```

## Install as a dependency

To pin a version and use envsdk programmatically in your project:

```sh
npm install envsdk
```

Then use it in code:

```sh
# 1. Create a schema
echo 'export default { DATABASE_URL: env.string().url() }' > env.config.ts

# 2. Validate your environment
npx envsdk validate

# 3. Push to Vercel, GitHub, or Cloudflare
npx envsdk push vercel --project my-app
```

## Docs

| | |
|-------|--|
| Website | [envsdk.vercel.app](https://envsdk.vercel.app) |
| Getting started | [`docs/getting-started.md`](docs/getting-started.md) |
| API reference | [`docs/api-reference.md`](docs/api-reference.md) |
| CLI reference | [`docs/cli-reference.md`](docs/cli-reference.md) |
| Platform adapters | [`docs/platform-adapters.md`](docs/platform-adapters.md) |
| Advanced | [`docs/advanced.md`](docs/advanced.md) |

## API Surface

### Schema Builders

| Builder | Type | Description |
|---------|------|-------------|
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
env.string().transform(s.trim)   // transform value
env.string().description("...")  // human label
```

### Validation

```ts
env.validate(schema)           // throws on error
env.safeValidate(schema)       // returns { success, data, errors }
env.validate(schema, { env })  // inject mock env
```

## CLI

```sh
npx envsdk validate [--schema env.config.ts] [--env .env]
npx envsdk push vercel --project my-app [--dry-run]
npx envsdk pull vercel --project my-app [--format json]
npx envsdk diff vercel --project my-app
```

## Platform Adapters

| Import | Platform | Auth |
|--------|----------|------|
| `envsdk/vercel` | Vercel | `VERCEL_TOKEN` |
| `envsdk/github` | GitHub Actions | `GITHUB_TOKEN` |
| `envsdk/cloudflare` | Cloudflare Workers | `CLOUDFLARE_API_TOKEN` |
| `envsdk/testing` | In-memory | None |

```ts
import { vercel } from "envsdk/vercel"

await vercel.push(vars, { token: "...", project: "my-project" })
const remote = await vercel.pull({ token: "...", project: "my-project" })
const diffs = vercel.diff(local, remote)
```

## Development

```sh
npm install
npm run build
npm test
```
