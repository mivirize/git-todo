import { describe, it, expect } from "vitest";
import { formatResults } from "../src/formatter.js";
import type { TodoItem } from "../src/scanner.js";
import type { Args } from "../src/args.js";

const defaultArgs: Args = {
  path: ".",
  staleDays: 30,
  json: false,
  blame: true,
  tags: ["TODO", "FIXME", "HACK", "XXX"],
  help: false,
};

const sampleItem: TodoItem = {
  file: "src/app.ts",
  line: 42,
  tag: "TODO",
  text: "refactor this function",
  author: "alice",
  date: "2026-01-15",
  daysAgo: 82,
  isStale: true,
};

describe("formatResults", () => {
  it("returns message when no items found", () => {
    const output = formatResults([], defaultArgs);
    expect(output).toContain("No TODO/FIXME/HACK comments found");
  });

  it("formats text output with file grouping", () => {
    const output = formatResults([sampleItem], defaultArgs);
    expect(output).toContain("Found 1 comment(s)");
    expect(output).toContain("1 stale");
    expect(output).toContain("src/app.ts");
    expect(output).toContain("L42");
    expect(output).toContain("TODO: refactor this function");
    expect(output).toContain("[STALE]");
    expect(output).toContain("alice");
  });

  it("formats JSON output", () => {
    const args = { ...defaultArgs, json: true };
    const output = formatResults([sampleItem], args);
    const parsed = JSON.parse(output);
    expect(parsed.total).toBe(1);
    expect(parsed.stale).toBe(1);
    expect(parsed.items[0].tag).toBe("TODO");
  });

  it("hides blame info when blame is disabled", () => {
    const args = { ...defaultArgs, blame: false };
    const freshItem = { ...sampleItem, isStale: false };
    const output = formatResults([freshItem], args);
    expect(output).not.toContain("alice");
    expect(output).not.toContain("82d ago");
  });

  it("groups items by file", () => {
    const items: TodoItem[] = [
      sampleItem,
      { ...sampleItem, line: 100, tag: "FIXME", text: "handle errors" },
      {
        ...sampleItem,
        file: "src/util.ts",
        line: 5,
        tag: "HACK",
        text: "workaround",
      },
    ];
    const output = formatResults(items, defaultArgs);
    expect(output).toContain("3 comment(s) across 2 file(s)");
  });
});
