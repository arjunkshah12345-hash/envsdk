## Thread

### 1/5
Just shipped envsdk v0.1.0 🚀

Type-safe environment variables for TypeScript — define a schema once, validate everywhere, deploy to any platform.

```ts
const config = env.validate({
  DATABASE_URL: env.string().url(),
  PORT: env.number().default(3000),
  NODE_ENV: env.enum(["dev","staging","prod"]),
  API_KEY: env.string().secret(),
})
// ✅ type-safe, validated, ready
```

### 2/5
The problem: env vars are the silent deploy-killer.

Wrong type? Missing variable? Deployed at 2 AM and DATABASE_URL was undefined? We've all been there.

envsdk catches these BEFORE deploy. Not at runtime. Not in production.

```sh
npx envsdk validate
# ✗ DATABASE_URL: missing
# ✗ PORT: expected number, got "abc"
# ✓ NODE_ENV: "production"
```

### 3/5
Schema builders that actually cover what you need:

• env.string().url() | .email() | .pattern()
• env.number() with parsing
• env.boolean() — "yes"/"1"/"true"
• env.enum(["a","b","c"])
• env.json() — typed JSON.parse
• .optional(), .default(), .secret(), .transform()

All inferred. Zero manual type annotations.

### 4/5
Push & pull env vars across platforms from one CLI:

```sh
npx envsdk push vercel --project my-app
npx envsdk pull github --repo owner/repo
npx envsdk diff cloudflare --account my-team
```

Adapters for Vercel, GitHub Actions, Cloudflare Workers — and a testing adapter for your test suite.

```ts
import { vercel } from "envsdk/vercel"
import { testing } from "envsdk/testing"
```

### 5/5
npm install envsdk

• Zero-config validation
• TypeScript-first (all types inferred)
• Platform-agnostic (same schema everywhere)
• Open source

Docs: github.com/arjunkshah/envsdk
npm: npmjs.com/package/envsdk

Built with @opencode (this entire session was agent-driven).
