# Platform Adapters

envsdk provides platform adapters for syncing environment variables across services.

## Available Adapters

| Import | Platform | Auth |
|--------|----------|------|
| `envsdk/vercel` | Vercel Environment Variables | `VERCEL_TOKEN` or `--token` |
| `envsdk/github` | GitHub Actions Variables & Secrets | `GITHUB_TOKEN` or `--token` |
| `envsdk/cloudflare` | Cloudflare Workers Secrets & Vars | `CLOUDFLARE_API_TOKEN` or `--token` |
| `envsdk/testing` | In-memory (for tests) | None |

## Usage

```ts
import { vercel } from "envsdk/vercel"
import { github } from "envsdk/github"
import { cloudflare } from "envsdk/cloudflare"
import { testing } from "envsdk/testing"
```

### Push

```ts
await vercel.push(
  { DATABASE_URL: "https://db.example.com", PORT: "3000" },
  { token: process.env.VERCEL_TOKEN, project: "my-project" }
)
```

### Pull

```ts
const vars = await github.pull({ token: "...", repo: "owner/repo" })
// { DATABASE_URL: "https://...", PORT: "3000", ... }
```

### Diff

```ts
const diffs = vercel.diff(localVars, remoteVars)
// [{ key: "PORT", local: "4000", remote: "3000" }]
```

## Adapter API

All adapters implement the `EnvPlatformConfig` interface:

```ts
interface EnvPlatformConfig {
  name: string
  push(vars: Record<string, string>, options: Record<string, unknown>): Promise<void>
  pull(options: Record<string, unknown>): Promise<Record<string, string>>
  diff(local: Record<string, string>, remote: Record<string, string>): Diff[]
}
```

## Testing Adapter

For tests and CI:

```ts
import { testing, resetTestingEnv } from "envsdk/testing"

// Push test data
await testing.push({ FOO: "bar" }, {})

// Pull it back
const vars = await testing.pull({})
// { FOO: "bar" }

// Reset between tests
resetTestingEnv()
```

## Authentication

### Vercel

```sh
export VERCEL_TOKEN=your_token
npx envsdk push vercel --project my-project
```

Or pass inline:
```sh
npx envsdk push vercel --project my-project --token $VERCEL_TOKEN
```

### GitHub

Requires a token with `repo` scope for variables, or `repo` + `workflow` for secrets.

```sh
export GITHUB_TOKEN=ghp_...
npx envsdk push github --repo owner/repo
```

### Cloudflare

Requires an API token with `Workers Scripts:Edit` permission.

```sh
export CLOUDFLARE_API_TOKEN=...
npx envsdk push cloudflare --account-id <id> --script-name my-worker
```
