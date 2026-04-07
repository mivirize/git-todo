export interface Args {
  readonly path: string;
  readonly staleDays: number;
  readonly json: boolean;
  readonly blame: boolean;
  readonly tags: readonly string[];
  readonly help: boolean;
}

export function parseArgs(argv: readonly string[]): Args {
  let path = ".";
  let staleDays = 30;
  let json = false;
  let blame = true;
  let tags: readonly string[] = ["TODO", "FIXME", "HACK", "XXX"];
  let help = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--json") {
      json = true;
    } else if (arg === "--no-blame") {
      blame = false;
    } else if (arg === "--stale" && i + 1 < argv.length) {
      staleDays = parseInt(argv[++i], 10);
      if (isNaN(staleDays) || staleDays < 1) {
        throw new Error("--stale must be a positive integer");
      }
    } else if (arg === "--tags" && i + 1 < argv.length) {
      tags = argv[++i].split(",").map((t) => t.trim().toUpperCase());
    } else if (!arg.startsWith("-")) {
      path = arg;
    }
  }

  return { path, staleDays, json, blame, tags, help };
}
