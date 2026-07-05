import { Command } from "commander";
import chalk from "chalk";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

export const pullCmd = new Command("pull")
  .description("Pull environment variables from a platform")
  .argument("<platform>", "Source platform (vercel, github, cloudflare, testing)")
  .option("-o, --output <path>", "Output path (default: stdout)")
  .option("--project <name>", "Vercel project name")
  .option("--repo <name>", "GitHub repository (owner/repo)")
  .option("--account-id <id>", "Cloudflare account ID")
  .option("--script-name <name>", "Cloudflare Worker script name")
  .option("--token <token>", "API token")
  .option("--team-id <id>", "Vercel team ID")
  .option("--format <format>", "Output format: env, json, shell (default: env)", "env")
  .action(async (platform, opts) => {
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
      const vars = await provider.pull(platformOptions);

      if (Object.keys(vars).length === 0) {
        console.log(chalk.yellow("⚠ No variables found"));
        process.exit(0);
      }

      let output: string;
      switch (opts.format) {
        case "json":
          output = JSON.stringify(vars, null, 2) + "\n";
          break;
        case "shell":
          output = Object.entries(vars)
            .map(([k, v]) => `export ${k}=${v.includes(" ") ? `"${v}"` : v}`)
            .join("\n") + "\n";
          break;
        default:
          output = Object.entries(vars)
            .map(([k, v]) => `${k}=${v}`)
            .join("\n") + "\n";
      }

      if (opts.output) {
        writeFileSync(resolve(opts.output), output);
        console.log(chalk.green(`✔ Wrote ${Object.keys(vars).length} variables to ${opts.output}`));
      } else {
        console.log(output.trimEnd());
      }
    } catch (err: any) {
      console.log(chalk.red(`✖ Pull failed:`), err.message);
      process.exit(1);
    }
  });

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
