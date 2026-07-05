## Launch Thread

### 1/5 🚀

just shipped envsdk — type-safe environment variables for TypeScript.

define a schema once. validate at startup. push to Vercel, GitHub, Cloudflare from one CLI. types fall out for free.

```ts
const config = env.validate({
  DATABASE_URL: env.string().url(),
  PORT: env.number().default(3000),
  NODE_ENV: env.enum(["dev", "staging", "prod"] as const),
  API_KEY: env.string().secret(),
})
// config.PORT → number (3000)
// config.NODE_ENV → "dev" | "staging" | "prod"
```

### 2/5

env vars are the silent deploy-killer 🎯

wrong type? missing var? crashed at 2 AM because DATABASE_URL was undefined?

we've all been there.

envsdk catches these BEFORE deploy — not at runtime, not in prod.

```sh
$ npx envsdk validate
✓ All 5 environment variables are valid

DATABASE_URL=https://db.example.com
PORT=4000
NODE_ENV=production
API_KEY=••••••
```

### 3/5

schema builders that actually cover what you need:

• env.string().url() | .email() | .pattern()
• env.number() with parsing + defaults
• env.boolean() — "yes"/"1"/"true"
• env.enum(["a", "b", "c"]) — inferred union types
• env.json() — typed JSON.parse
• .optional(), .default(), .secret(), .transform()

zero manual type annotations. all inferred.

### 4/5

push & pull env vars across platforms from ONE CLI:

```sh
$ npx envsdk push vercel --project my-app --dry-run
$ npx envsdk pull github --repo owner/repo
$ npx envsdk diff cloudflare --account my-team
```

adapters for Vercel, GitHub Actions, Cloudflare Workers — plus a testing adapter for your test suite. one workflow. any platform.

### 5/5

try it in 5 seconds — no install needed:

```sh
npx envsdk validate --schema env.config.ts
```

or add as a dependency:

```sh
npm install envsdk
```

→ envsdk.vercel.app (docs + demo)
→ npmjs.com/package/envsdk
→ gitlab.com/arjunkshah/envsdk

MIT. open source. built for TypeScript.

(P.S. this entire project — 31 passing tests, full docs site, 6 demo videos — was built with @codebuff AI. the future of shipping is agent-driven. 🤖)
