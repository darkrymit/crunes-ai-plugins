---
name: crunes-author
description: Use when creating, editing, refactoring, or testing a one-shot crunes rune (isolate .rune.js or native script), designing args/commands/sections, syncing editor types, or wiring setupCrunesTest (even for a small edit). Not for interactive REPLs or background daemons (crunes-repl), debugging failures (crunes-debug), permissions (crunes-permissions), or packaging plugins/libraries (crunes-packages).
license: MIT
compatibility: Requires crunes >= 0.15.0
metadata:
  author: DarkRymit
  version: "0.15.0"
---

# Authoring Runes

Build small, sandboxed, agent-friendly one-shot runes whose help, types, and tests match runtime behavior. All API signatures and recipes live inside the installed CLI (`crunes -p docs`). Assumes `crunes >= 0.15.0` (`crunes --version`).

## Flow

```dot
digraph author_rune {
  rankdir=TB;
  CHOOSE [label="CHOOSE\nisolate vs script"];
  SCAFFOLD [label="SCAFFOLD\ncrunes create + types"];
  IMPLEMENT [label="IMPLEMENT\nargs(), guard, sections"];
  ALLOW [label="ALLOW\nminimal grants"];
  VERIFY [label="VERIFY\ndocs rune, --help, --time, test"];

  CHOOSE -> SCAFFOLD [label="kind decided"];
  SCAFFOLD -> IMPLEMENT [label="registered & typed"];
  IMPLEMENT -> ALLOW [label="first real run"];
  ALLOW -> VERIFY [label="narrow grants set"];
  VERIFY -> IMPLEMENT [label="odd output or test fail"];
}
```

### CHOOSE
Default to a sandboxed `.rune.js` isolate because it enforces least-privilege grants and provides WinterTC web standards (`fetch`, `URL`, `TextEncoder`, `crypto`) plus `@utils` and `@lib/*`. Use a native script rune (`crunes -p docs read reference/script-runes`) only when the job genuinely needs Node built-ins, a Python `.venv`, or native OS tools. Read `crunes -p docs read recipes/choose` when unsure. Done when kind and layer (project vs global) are settled.

### SCAFFOLD
Run `crunes -y create <key> --format markdown` so the CLI creates the rune, creates its test file, and registers `.crunes/config.json` in one step. Run `crunes types` once in the project to sync `.crunes/types/` and `.crunes/jsconfig.json` for `@utils`, lifecycle JSDoc types (`ArgBuilder`, `ParsedArgs`), and installed `@lib/*` autocompletion. Done when `crunes -p list` shows `<key>`.

### IMPLEMENT
Read `crunes -p docs read recipes/first-rune recipes/good-runes` and check exact signatures with `crunes -p docs exports args run`.
- Make `const stop = rune.guard(args); if (stop) return stop` the first line of `run(args)` so `--help` and missing required args stop before any I/O.
- Return structured sections (`table`, `kv`, `list`, `code`, `json`, `markdown`, `problems`) so humans get readable text and `--format json` callers get typed data.
- For checks and linters, return a `problems` section (any `error` exits 1, `warning` alone exits 0); throw only when the check itself could not run.
- Implement `export async function dispose()` when `run()` opens handles that need explicit teardown.
Done when the rune implements the contract using only verified `@utils` / `@lib/*` APIs.

### ALLOW & VERIFY
Run the rune against real input so crunes names the exact missing grant, then apply the narrowest scope (see **`crunes-permissions`**). Write tests using `@darkrymit/crunes-cli/test` (`crunes -p docs read recipes/test-a-rune`), mocking `@lib/*` via `setupCrunesTest({ libraries })` **before** dynamically importing the rune.

## Reference pointers

| Need | Command |
|---|---|
| `args`, `run`, `dispose` lifecycle contracts | `crunes -p docs exports args run` |
| `@utils` functions & required permissions | `crunes -p docs utils fs`, `crunes -p docs search <words>` |
| Installed `@lib/*` library APIs | `crunes -p docs library` |
| Web-standard globals & npm package imports | `crunes -p docs globals`, `crunes -p docs read reference/rune-files` |
| Exact JSON API schema | `crunes -p docs utils section --format json` |

## Before saying done (DO-CONFIRM)
- [ ] What did `crunes -p docs rune <key>` print for declared commands and options?
- [ ] Does `crunes -p run <key> --help` exit 0 without running side effects?
- [ ] What did `crunes -p run --time --format json <key> ...` output on real input?
- [ ] Did `setupCrunesTest` pass after the final edit?
