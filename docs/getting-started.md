# Getting Started

```sh
npm install envsdk
```

## Quick Start

Create a schema file (`env.config.ts`):

```ts
import { env } from "envsdk";

export default {
  DATABASE_URL: env.string().url(),
  PORT: env.number().default(3000),
  NODE_ENV: env.enum(["dev", "staging", "prod"] as const),
  API_KEY: env.string().secret(),
};
```

Validate from CLI:

```sh
npx envsdk validate
```

Use in code:

```ts
import { env } from "envsdk";
import schema from "./env.config.js";

const config = env.validate(schema);
//    ^? { DATABASE_URL: string; PORT: number; NODE_ENV: "dev" | "staging" | "prod"; API_KEY: string }
```

## With .env

```sh
# .env
DATABASE_URL=https://db.example.com
PORT=4000
NODE_ENV=prod
API_KEY=sk-secret
```

```ts
const config = env.validate(schema);
// reads .env automatically, plus process.env
```

## With explicit env

```ts
const config = env.validate(schema, {
  env: {
    DATABASE_URL: "https://db.example.com",
    NODE_ENV: "prod",
  },
});
```

## Safe validate (no throw)

```ts
const result = env.safeValidate(schema);
if (!result.success) {
  console.error(result.errors);
  // [{ key: "DATABASE_URL", message: "Required but not set" }]
}
```
