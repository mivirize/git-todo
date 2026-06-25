# git-todo

[![npm version](https://img.shields.io/npm/v/git-todo-scan)](https://www.npmjs.com/package/git-todo-scan)
[![license](https://img.shields.io/npm/l/git-todo-scan)](LICENSE)

Scan your codebase for `TODO`, `FIXME`, `HACK`, and `XXX` comments -- with git blame age, author, and staleness warnings.

Stop forgetting about your TODOs. Run `git-todo` in CI to catch stale ones before they rot.

## Install

```bash
npm install -g git-todo-scan

# or use directly
npx git-todo-scan
```

## Usage

```bash
# Scan current directory
git-todo

# Scan specific path
git-todo src/

# Flag items older than 7 days
git-todo --stale 7

# JSON output (for CI pipelines)
git-todo --json

# Skip git blame (faster, no age info)
git-todo --no-blame

# Custom tags
git-todo --tags TODO,FIXME,NOTE,WARN
```

## Example Output

```
Found 4 comment(s) across 2 file(s)
  2 stale (>30 days)

src/auth.ts
  L12  TODO: add rate limiting (alice, 95d ago) [STALE]
  L45  FIXME: handle token expiry (bob, 3d ago)

src/db.ts
  L8   HACK: workaround for connection pool leak (alice, 120d ago) [STALE]
  L33  TODO: add retry logic (carol, 15d ago)
```

## CI Integration

`git-todo` exits with code 1 when stale items are found, making it easy to use as a CI gate:

```yaml
# GitHub Actions
- name: Check stale TODOs
  run: npx git-todo-scan --stale 90
```

## Options

| Flag             | Default               | Description                  |
| ---------------- | --------------------- | ---------------------------- |
| `--stale <days>` | `30`                  | Flag items older than N days |
| `--json`         | `false`               | Output as JSON               |
| `--no-blame`     | `false`               | Skip git blame (faster)      |
| `--tags <list>`  | `TODO,FIXME,HACK,XXX` | Comma-separated tags to scan |
| `--help`         |                       | Show help                    |

## Supported Languages

TypeScript, JavaScript, Python, Go, Rust, Java, C#, Ruby, PHP, Swift, Kotlin, Vue, Svelte.

## License

MIT
