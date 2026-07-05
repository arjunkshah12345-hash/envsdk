import { Command } from "commander";
import chalk from "chalk";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export const diffCmd = new Command("diff")
  .description("Diff environment variables between local and a platform")
  .argument("<platform>", "Platform to diff against (vercel, github, cloudflare, testing)")
  .option("-e, --env <path>", "Path to local .env file")
  .option("--project <name>", "Vercel project name")
  .option("--repo <name>", "GitHub repository (owner/repo)")
  .option("--account-id <id>", "Cloudflare account ID")
  .option("--script-name <name>", "Cloudflare Worker script name")
  .option("--token <token>", "API token")
  .option("--team-id <id>", "Vercel team ID")
  .action(async (platform, opts) => {
    const envPath = opts.env || ".env";
    if (!existsSync(resolve(envPath))) {
      console.log(chalk.red(`✖ .env file not found: ${envPath}`));
      process.exit(1);
    }

    const local = parseEnvFile(envPath);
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
      process.exit(1);
    }

    try {
      const remote = await provider.pull(platformOptions);
      const diffs = provider.diff(local, remote);

      if (diffs.length === 0) {
        console.log(chalk.green("✔ Local and remote are in sync"));
        process.exit(0);
      }

      console.log(chalk.yellow(`\n${diffs.length} difference(s) found:\n`));
      for (const d of diffs) {
        if (d.local === undefined) {
          console.log(`  ${chalk.red("−")} ${chalk.bold(d.key)}: ${chalk.red("missing locally")}`);
          console.log(`    ${chalk.dim("remote:")} ${d.remote}`);
        } else if (d.remote === undefined) {
          console.log(`  ${chalk.green("+")} ${chalk.bold(d.key)}: ${chalk.green("only local")}`);
          console.log(`    ${chalk.dim("local:")} ${d.local}`);
        } else {
          console.log(`  ${chalk.yellow("~")} ${chalk.bold(d.key)}`);
          console.log(`    ${chalk.dim("local:")}  ${d.local}`);
          console.log(`    ${chalk.dim("remote:")} ${d.remote}`);
        }
      }
    } catch (err: any) {
      console.log(chalk.red(`✖ Diff failed:`), err.message);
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
