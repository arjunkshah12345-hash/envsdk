import { env } from "envsdk";

export default {
  // Database — required, must be a valid URL
  DATABASE_URL: env.string().url().description("Primary database connection string"),

  // Server port — optional, defaults to 3000
  PORT: env.number().default(3000).description("Server listen port"),

  // Deployment environment — must be one of the three values
  NODE_ENV: env.enum(["dev", "staging", "prod"] as const).description("Deployment environment"),

  // API key — marked secret so it's redacted in CLI output
  API_KEY: env.string().secret().description("API authentication key"),

  // Feature flag — boolean, parsed from string
  ENABLE_NOTIFICATIONS: env.boolean().default(false).description("Enable notification service"),

  // Redis URL — optional URL
  REDIS_URL: env.string().url().optional().description("Redis connection string"),
} as const;
