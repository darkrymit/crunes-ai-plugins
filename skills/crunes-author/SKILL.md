---
name: crunes-author
description: Use when creating, editing, registering (crunes add), refactoring, or testing a one-shot crunes rune (isolate .rune.js or native script), creating project templates, designing args/commands/sections, syncing editor types, or wiring setupCrunesTest (even for a small edit). Not for interactive REPLs or background daemons (crunes-repl), debugging failures (crunes-debug), permissions (crunes-permissions), or packaging plugins/libraries (crunes-packages).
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
  CHOOSE [label="CHOOSE\nisolate vs script vs add"];
  SCAFFOLD [label="SCAFFOLD\ncreate / add + types"];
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
Default to a sandboxed `.rune.js` isolate because it enforces least-privilege grants and provides WinterTC web standards (`fetch`, `URL`, `TextEncoder`, `crypto`) plus `@utils` and `@lib/*`. Choose a native script rune (`crunes -p docs read reference/script-runes`) only when the task genuinely needs Node built-ins, a Python `.venv`, or native OS tools — note that script runes run unsandboxed and **reject** `run.permissions` (use `run.pass: "mapped"` / `run.output: "sections"` when needed). Read `crunes -p docs read recipes/choose` when unsure. Done when kind and layer (project vs global) are settled.

### SCAFFOLD
- New sandboxed rune: `crunes -y create <key> --format markdown` (add `--plugin` inside a plugin repo, or `--lang python|bash|node` for a script rune).
- Existing script/binary: `crunes add <key> <command> [argv...]` registers it in one line without scaffolding.
- From a template: `crunes -y template apply <template> --as <key>` (or `crunes template create <name>` for reusable project skeletons).
- Run `crunes types` to sync `.crunes/types/` and `.crunes/jsconfig.json` for `@utils`, lifecycle JSDoc types (`ArgBuilder`, `ParsedArgs`), and installed `@lib/*` autocompletion — **re-run `crunes types` whenever a `@lib/*` library is installed or updated**.
Done when `crunes -p list` shows `<key>`.

### IMPLEMENT
Read `crunes -p docs read recipes/first-rune recipes/good-runes` and check exact exports via `crunes -p docs exports args run`.
- Put `const stop = rune.guard(args); if (stop) return stop` as the first line of `run(args)` so `--help` and missing required args stop before any I/O.
- Keep top-level module code side-effect free: `docs rune` evaluates the module and `args()` to build schemas.
- Return structured sections (`table`, `kv`, `list`, `code`, `json`, `markdown`, `problems`) so humans and `--format json` callers both win; for checks/linters, return `problems` (any `error` exits 1, `warning` alone exits 0) and throw only when the check could not execute.
- Implement `export async function dispose()` when `run()` opens handles that need teardown.
Done when the rune implements the contract using only verified `@utils` / `@lib/*` APIs.

### ALLOW & VERIFY
Run the rune against real input so crunes prints the exact missing grant, then apply the narrowest scope (see **`crunes-permissions`**). Write tests with `@darkrymit/crunes-cli/test` (`crunes -p docs read recipes/test-a-rune`). When mocking `@lib/*`, call `setupCrunesTest({ libraries })` **before** dynamically importing the rune (static ESM `import` hoists too early):
```js
const env = setupCrunesTest({ cwd: tmp, libraries: { db: { connect: mockConnect } } })
const { run } = await import('../src/index.rune.js')
```

## Reference pointers

| Need | Command |
|---|---|
| `args`, `run`, `dispose` lifecycle contracts | `crunes -p docs exports args run` |
| `@utils` functions, `@lib/*` APIs & globals | `crunes -p docs utils fs`, `docs library`, `docs globals`, `docs search <words>` |
| Script runes & npm package imports | `crunes -p docs read reference/script-runes reference/rune-files` |
| Exact JSON API schema | `crunes -p docs utils section --format json` |

## Before saying done (DO-CONFIRM)
These are the few slips that break runes in daily use (not the whole job):
- [ ] What exact commands/options did `crunes -p docs rune <key>` print?
- [ ] What exit code and output did `crunes -p run <key> --help` return (confirming zero side effects)?
- [ ] What JSON/timing did `crunes -p run --time --format json <key> ...` return on real input?
- [ ] Which `setupCrunesTest` test command ran and passed after the final edit?
