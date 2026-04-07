#!/usr/bin/env node

import { scanTodos } from "./scanner.js";
import { formatResults } from "./formatter.js";
import { parseArgs } from "./args.js";

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    console.log(`
git-todo - Scan for TODO/FIXME/HACK with git blame age

Usage: git-todo [options] [path]

Options:
  --stale <days>   Flag items older than N days (default: 30)
  --json           Output as JSON
  --no-blame       Skip git blame (faster, no age info)
  --tags <list>    Comma-separated tags (default: TODO,FIXME,HACK,XXX)
  --help           Show this help
`);
    process.exit(0);
  }

  try {
    const results = await scanTodos(args);
    const output = formatResults(results, args);
    console.log(output);

    const staleCount = results.filter((r) => r.isStale).length;
    process.exit(staleCount > 0 ? 1 : 0);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Error: ${message}`);
    process.exit(2);
  }
}

main();
