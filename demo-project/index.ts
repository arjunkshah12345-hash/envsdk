import { env } from "envsdk";
import schema from "./env.config.js";

try {
  const config = env.validate(schema);
  console.log("✓ All environment variables are valid\n");
  console.log("DATABASE_URL:", config.DATABASE_URL);
  console.log("PORT:", config.PORT);
  console.log("NODE_ENV:", config.NODE_ENV);
  console.log("API_KEY:", config.API_KEY); // redacted via .secret()
  console.log("ENABLE_NOTIFICATIONS:", config.ENABLE_NOTIFICATIONS);
  if (config.REDIS_URL) console.log("REDIS_URL:", config.REDIS_URL);
} catch (err: any) {
  console.error("✗ Validation failed:");
  if (err.errors) {
    for (const e of err.errors) {
      console.error(`  - ${e.key}: ${e.message}`);
    }
  } else {
    console.error(err);
  }
}
