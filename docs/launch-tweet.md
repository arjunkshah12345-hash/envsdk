## Single Post

just shipped envsdk — type-safe env vars for TypeScript 🚀

define a schema once:
```ts
const config = env.validate({
  DATABASE_URL: env.string().url(),
  PORT: env.number().default(3000),
  NODE_ENV: env.enum(["dev","staging","prod"] as const),
  API_KEY: env.string().secret(),
})
// config.PORT → number // config.NODE_ENV → "dev"|"staging"|"prod"
```

validate at startup:
```sh
npx envsdk validate
```

push to any platform from one CLI:
```sh
npx envsdk push vercel --project my-app
npx envsdk pull github --repo owner/repo
npx envsdk diff cloudflare --account my-team
```

no install needed — just `npx envsdk`.

→ envsdk.vercel.app
→ npmjs.com/package/envsdk
→ gitlab.com/arjunkshah/envsdk

built with @codebuff AI 🤖
