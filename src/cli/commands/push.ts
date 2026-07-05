import { Command } from "commander";
import chalk from "chalk";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export const pushCmd = new Command("push")
  .description("Push environment variables to a platform")
  .argument("<platform>", "Target platform (vercel, github, cloudflare, testing)")
  .option("-e, --env <path>", "Path to .env file")
  .option("-k, --key <keys...>", "Specific env vars to push (space-separated)")
  .option("--project <name>", "Platform project name (Vercel)")
  .option("--repo <name>", "Repository (GitHub: owner/repo)")
  .option("--account-id <id>", "Cloudflare account ID")
  .option("--script-name <name>", "Cloudflare Worker script name")
  .option("--token <token>", "API token")
  .option("--team-id <id>", "Vercel team ID")
  .option("--dry-run", "Show what would be pushed without actually pushing")
  .action(async (platform, opts) => {
    const envPath = opts.env || ".env";
    if (!existsSync(resolve(envPath))) {
      console.log(chalk.red(`✖ .env file not found: ${envPath}`));
      process.exit(1);
    }

    const allVars = parseEnvFile(envPath);
    const vars = opts.key
      ? Object.fromEntries(opts.key.map((k: string) => [k, allVars[k]] as [string, string | undefined]).filter(([_, v]: [string, string | undefined]) => v !== undefined) as [string, string][])
      : allVars;

    if (Object.keys(vars).length === 0) {
      console.log(chalk.yellow("⚠ No variables to push"));
      process.exit(0);
    }

    const platformOptions: Record<string, unknown> = {};
    if (opts.project) platformOptions.project = opts.project;
    if (opts.repo) platformOptions.repo = opts.repo;
    if (opts.accountId) platformOptions.accountId = opts.accountId;
    if (opts.scriptName) platformOptions.scriptName = opts.scriptName;
    if (opts.token) platformOptions.token = opts.token;
    if (opts.teamId) platformOptions.teamId = opts.teamId;

    const provider = await loadPlatform(platform);
    if (!provider) {
      console.log(chalk.red(`✖ Unknown platform: ${platform}`));
      console.log(chalk.dim("  Available: vercel, github, cloudflare, testing"));
      process.exit(1);
    }

    if (opts.dryRun) {
      console.log(chalk.yellow(`\nDry run — would push to ${chalk.bold(platform)}:\n`));
      for (const [key, val] of Object.entries(vars)) {
        console.log(`  ${chalk.cyan(key)}=${val}`);
      }
      process.exit(0);
    }

    try {
      await provider.push(vars, platformOptions);
      console.log(chalk.green(`✔ Pushed ${Object.keys(vars).length} variable(s) to ${platform}`));
    } catch (err: any) {
      console.log(chalk.red(`✖ Push failed:`), err.message);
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
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

async function loadPlatform(name: string) {
  try {
    switch (name) {
      case "vercel": return (await import("../../platforms/vercel.js")).vercel;
      case "github": return (await import("../../platforms/github.js")).github;
      case "cloudflare": return (await import("../../platforms/cloudflare.js")).cloudflare;
      case "testing": return (await import("../../platforms/testing.js")).testing;
      default: return null;
    }
  } catch {
    return null;
  }
}
