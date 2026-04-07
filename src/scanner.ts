import { execSync } from "node:child_process";
import type { Args } from "./args.js";

export interface TodoItem {
  readonly file: string;
  readonly line: number;
  readonly tag: string;
  readonly text: string;
  readonly author: string;
  readonly date: string;
  readonly daysAgo: number;
  readonly isStale: boolean;
}

export function scanTodos(args: Args): TodoItem[] {
  const pattern = args.tags.join("|");
  const grepArgs = [
    "grep",
    "-rnE",
    `(${pattern})[:\\s]`,
    args.path,
    "--include=*.ts",
    "--include=*.tsx",
    "--include=*.js",
    "--include=*.jsx",
    "--include=*.py",
    "--include=*.go",
    "--include=*.rs",
    "--include=*.java",
    "--include=*.cs",
    "--include=*.rb",
    "--include=*.php",
    "--include=*.swift",
    "--include=*.kt",
    "--include=*.vue",
    "--include=*.svelte",
  ];

  let grepOutput: string;
  try {
    grepOutput = execSync(grepArgs.join(" "), {
      encoding: "utf-8",
      maxBuffer: 10 * 1024 * 1024,
    }).trim();
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      error.status === 1
    ) {
      return [];
    }
    throw error;
  }

  if (!grepOutput) {
    return [];
  }

  const lines = grepOutput.split("\n");
  const tagRegex = new RegExp(`(${pattern})[:\\s](.*)`, "i");
  const now = Date.now();

  return lines
    .map((line) => {
      const colonIdx = line.indexOf(":");
      if (colonIdx === -1) return null;

      const rest = line.slice(colonIdx + 1);
      const lineNumEnd = rest.indexOf(":");
      if (lineNumEnd === -1) return null;

      const file = line.slice(0, colonIdx);
      const lineNum = parseInt(rest.slice(0, lineNumEnd), 10);
      const content = rest.slice(lineNumEnd + 1);

      const match = tagRegex.exec(content);
      if (!match) return null;

      const tag = match[1].toUpperCase();
      const text = match[2].trim();

      let author = "unknown";
      let date = "unknown";
      let daysAgo = 0;

      if (args.blame) {
        try {
          const blameOut = execSync(
            `git blame -L ${lineNum},${lineNum} --porcelain "${file}"`,
            { encoding: "utf-8" }
          );
          const authorMatch = blameOut.match(/^author (.+)$/m);
          const timeMatch = blameOut.match(/^author-time (\d+)$/m);

          if (authorMatch) author = authorMatch[1];
          if (timeMatch) {
            const timestamp = parseInt(timeMatch[1], 10) * 1000;
            date = new Date(timestamp).toISOString().slice(0, 10);
            daysAgo = Math.floor((now - timestamp) / 86_400_000);
          }
        } catch {
          // Not in a git repo or file not tracked
        }
      }

      return {
        file,
        line: lineNum,
        tag,
        text,
        author,
        date,
        daysAgo,
        isStale: daysAgo >= args.staleDays,
      } satisfies TodoItem;
    })
    .filter((item): item is TodoItem => item !== null);
}
