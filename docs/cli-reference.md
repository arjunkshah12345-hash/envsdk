# CLI Reference

## Global

```sh
npx envsdk --help
npx envsdk --version
```

## validate

Validate environment variables against a schema.

```sh
npx envsdk validate [options]
```

| Option | Default | Description |
|--------|---------|-------------|
| `-s, --schema <path>` | `env.config.ts` | Schema file path |
| `-e, --env <path>` | — | .env file path (optional) |
| `--strict` | — | Fail on warnings |

**Exit codes:** 0 = valid, 1 = invalid or error

## push

Push environment variables to a platform.

```sh
npx envsdk push <platform> [options]
```

**Platforms:** `vercel`, `github`, `cloudflare`, `testing`

| Option | Description |
|--------|-------------|
| `-e, --env <path>` | Path to .env file |
| `-k, --key <keys...>` | Specific keys to push |
| `--project <name>` | Vercel project name |
| `--repo <name>` | GitHub repo (owner/repo) |
| `--account-id <id>` | Cloudflare account ID |
| `--script-name <name>` | Cloudflare Worker script |
| `--token <token>` | API token |
| `--team-id <id>` | Vercel team ID |
| `--dry-run` | Show what would be pushed |

### Examples

```sh
# Push all vars to Vercel
npx envsdk push vercel --project my-app --token $VERCEL_TOKEN

# Push specific keys only
npx envsdk push vercel --project my-app --key DATABASE_URL API_KEY

# Dry run
npx envsdk push vercel --project my-app --token $VERCEL_TOKEN --dry-run

# Push to GitHub
npx envsdk push github --repo owner/repo --token $GITHUB_TOKEN

# Push to Cloudflare
npx envsdk push cloudflare --account-id <id> --script-name my-worker --token $CF_TOKEN
```

## pull

Pull environment variables from a platform.

```sh
npx envsdk pull <platform> [options]
```

| Option | Description |
|--------|-------------|
| `-o, --output <path>` | Output file path |
| `--format <format>` | Output format: `env`, `json`, `shell` (default: `env`) |
| `--project <name>` | Vercel project |
| `--repo <name>` | GitHub repo |
| `--account-id <id>` | Cloudflare account |
| `--script-name <name>` | Cloudflare Worker |
| `--token <token>` | API token |

### Examples

```sh
# Print to stdout
npx envsdk pull vercel --project my-app --token $VERCEL_TOKEN

# Save as .env file
npx envsdk pull vercel --project my-app -o .env.production

# JSON format
npx envsdk pull vercel --project my-app --format json

# Shell export format
npx envsdk pull vercel --project my-app --format shell
```

## diff

Compare local .env with a platform's variables.

```sh
npx envsdk diff <platform> [options]
```

| Option | Description |
|--------|-------------|
| `-e, --env <path>` | Path to local .env |
| `--project <name>` | Vercel project |
| `--repo <name>` | GitHub repo |
| `--account-id <id>` | Cloudflare account |
| `--script-name <name>` | Cloudflare Worker |
| `--token <token>` | API token |

### Example output

```
2 difference(s) found:

~ DATABASE_URL
    local:  mysql://localhost:3306
    remote: mysql://prod.example.com:3306
+ API_KEY
    only local
```

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success / in sync |
| 1 | Validation error / failure |
