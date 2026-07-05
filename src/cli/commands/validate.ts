import { Command } from "commander";
import chalk from "chalk";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export const validateCmd = new Command("validate")
  .description("Validate environment variables against a schema")
  .option("-s, --schema <path>", "Path to schema file (default: env.config.ts)")
  .option("-e, --env <path>", "Path to .env file")
  .option("--strict", "Fail on warnings too")
  .action(async (opts) => {
    const schemaPath = resolve(opts.schema || "env.config.ts");
    const envPath = opts.env ? resolve(opts.env) : undefined;

    if (!existsSync(schemaPath)) {
      console.log(chalk.red("✖ Schema file not found:"), schemaPath);
      console.log(chalk.dim("  Create an env.config.ts file or pass --schema"));
      process.exit(1);
    }

    try {
      const schemaMod = await import(schemaPath);
      const schema = schemaMod.default || schemaMod.schema;
      if (!schema) {
        console.log(chalk.red("✖ Schema must export a default schema object"));
        console.log(chalk.dim("  Example: export default { DATABASE_URL: env.string().url() }"));
        process.exit(1);
      }

      const { safeValidate } = await import("../../index.js");
      const envData = envPath ? { env: parseEnvFile(envPath) } : undefined;
      const result = safeValidate(schema, envData || undefined);

      if (result.success) {
        console.log(chalk.green("✔ All environment variables are valid"));
        for (const [key, spec] of Object.entries(schema)) {
          const val = (result.data as Record<string, unknown>)[key];
          const s = spec as { _secret?: boolean; _description?: string };
          const display = s._secret ? chalk.dim("••••••") : val;
          const desc = s._description ? chalk.dim(` # ${s._description}`) : "";
          console.log(`  ${chalk.cyan(key)}=${display}${desc}`);
        }
      } else {
        console.log(chalk.red(`✖ ${result.errors.length} validation error(s):\n`));
        for (const err of result.errors) {
          console.log(`  ${chalk.red("✖")} ${chalk.bold(err.key)}: ${err.message}`);
        }
        process.exit(1);
      }
    } catch (err: any) {
      console.log(chalk.red("✖ Failed to load schema:"), err.message);
      process.exit(1);
    }
  });

function parseEnvFile(path: string): Record<string, string> {
  const content = readFileSync(resolve(path), "utf-8");
  const vars: Record<string, string> = {};
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    let key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}
