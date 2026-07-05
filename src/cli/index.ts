#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import { validateCmd } from "./commands/validate.js";
import { pushCmd } from "./commands/push.js";
import { pullCmd } from "./commands/pull.js";
import { diffCmd } from "./commands/diff.js";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function getVersion(): string {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const pkgPath = resolve(__dirname, "../../../package.json");
  if (existsSync(pkgPath)) {
    try {
      return JSON.parse(readFileSync(pkgPath, "utf-8")).version;
    } catch {}
  }
  return "0.1.0";
}

const program = new Command();

program
  .name("envsdk")
  .description("Type-safe environment variable management")
  .version(getVersion());

program.addCommand(validateCmd);
program.addCommand(pushCmd);
program.addCommand(pullCmd);
program.addCommand(diffCmd);

program.parse(process.argv);
