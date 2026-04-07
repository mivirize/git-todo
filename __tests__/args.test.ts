import { describe, it, expect } from "vitest";
import { parseArgs } from "../src/args.js";

describe("parseArgs", () => {
  it("returns defaults with no arguments", () => {
    const args = parseArgs([]);
    expect(args.path).toBe(".");
    expect(args.staleDays).toBe(30);
    expect(args.json).toBe(false);
    expect(args.blame).toBe(true);
    expect(args.tags).toEqual(["TODO", "FIXME", "HACK", "XXX"]);
    expect(args.help).toBe(false);
  });

  it("parses --stale flag", () => {
    const args = parseArgs(["--stale", "90"]);
    expect(args.staleDays).toBe(90);
  });

  it("throws on invalid --stale value", () => {
    expect(() => parseArgs(["--stale", "abc"])).toThrow("positive integer");
    expect(() => parseArgs(["--stale", "0"])).toThrow("positive integer");
    expect(() => parseArgs(["--stale", "-5"])).toThrow("positive integer");
  });

  it("parses --json flag", () => {
    const args = parseArgs(["--json"]);
    expect(args.json).toBe(true);
  });

  it("parses --no-blame flag", () => {
    const args = parseArgs(["--no-blame"]);
    expect(args.blame).toBe(false);
  });

  it("parses --tags flag", () => {
    const args = parseArgs(["--tags", "todo,note,warn"]);
    expect(args.tags).toEqual(["TODO", "NOTE", "WARN"]);
  });

  it("parses positional path", () => {
    const args = parseArgs(["src/"]);
    expect(args.path).toBe("src/");
  });

  it("parses --help flag", () => {
    const args = parseArgs(["--help"]);
    expect(args.help).toBe(true);
  });

  it("parses -h shorthand", () => {
    const args = parseArgs(["-h"]);
    expect(args.help).toBe(true);
  });

  it("parses combined flags", () => {
    const args = parseArgs(["--json", "--stale", "7", "--no-blame", "lib/"]);
    expect(args.json).toBe(true);
    expect(args.staleDays).toBe(7);
    expect(args.blame).toBe(false);
    expect(args.path).toBe("lib/");
  });
});
