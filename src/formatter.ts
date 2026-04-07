import type { TodoItem } from "./scanner.js";
import type { Args } from "./args.js";

export function formatResults(items: readonly TodoItem[], args: Args): string {
  if (items.length === 0) {
    return "No TODO/FIXME/HACK comments found.";
  }

  if (args.json) {
    return JSON.stringify(
      {
        total: items.length,
        stale: items.filter((i) => i.isStale).length,
        staleDays: args.staleDays,
        items,
      },
      null,
      2
    );
  }

  const grouped = groupBy(items, (i) => i.file);
  const lines: string[] = [];

  lines.push(`Found ${items.length} comment(s) across ${grouped.size} file(s)`);
  const staleCount = items.filter((i) => i.isStale).length;
  if (staleCount > 0) {
    lines.push(`  ${staleCount} stale (>${args.staleDays} days)`);
  }
  lines.push("");

  for (const [file, fileItems] of grouped) {
    lines.push(file);
    for (const item of fileItems) {
      const staleMarker = item.isStale ? " [STALE]" : "";
      const ageInfo = args.blame ? ` (${item.author}, ${item.daysAgo}d ago)` : "";
      lines.push(
        `  L${item.line}  ${item.tag}: ${item.text}${ageInfo}${staleMarker}`
      );
    }
    lines.push("");
  }

  return lines.join("\n").trimEnd();
}

function groupBy<T>(
  items: readonly T[],
  key: (item: T) => string
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const group = map.get(k);
    if (group) {
      group.push(item);
    } else {
      map.set(k, [item]);
    }
  }
  return map;
}
