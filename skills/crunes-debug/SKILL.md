---
name: crunes-debug
description: Use when a crunes rune fails, hangs, times out (exit 124), rejects arguments (exit 2), fails to resolve a plugin/project rune, or behaves unexpectedly — before editing code or guessing causes. Not for scoping permission grants (crunes-permissions) or authoring new runes (crunes-author).
license: MIT
compatibility: Requires crunes >= 0.15.0
metadata:
  author: DarkRymit
  version: "0.15.0"
---

# Debugging Runes

Diagnose failing, hanging, or slow runes from recorded execution evidence before changing code. Assumes `crunes >= 0.15.0` (`crunes --version`). Always pass `-p` on every `crunes` call.

## Flow

```dot
digraph debug_rune {
  rankdir=TB;
  HISTORY [label="HISTORY\nhistory list --failed & show"];
  CLASSIFY [label="CLASSIFY\nexit code: 77 / 2 / 124 / 1"];
  PERMS [label="ROUTE\ncrunes-permissions"];
  SCHEMA [label="SCHEMA\ndocs rune & flag order"];
  HANG [label="HANG\ninspect waited calls"];
  REPRO [label="REPRO\nrun --time --format json"];

  HISTORY -> CLASSIFY [label="last run inspected"];
  CLASSIFY -> PERMS [label="exit 77 (PERMISSION_DENIED)"];
  CLASSIFY -> SCHEMA [label="exit 2 (USAGE_ERROR)"];
  CLASSIFY -> HANG [label="exit 124 (TIMEOUT)"];
  CLASSIFY -> REPRO [label="exit 1 (RUN_FAILED / problems)"];
}
```

### HISTORY
Start with `crunes -p history list --failed` (or `crunes -p history list <key>`) and `crunes -p history show <id>` on the failing run. `history show` reveals exit code, duration, spawned child programs, HTTP requests, and nested runes waited on. Run `crunes -p doctor` and `crunes -p config list --show-origin` when config layers or plugin enablement/trust look wrong (`CRUNES_NO_GLOBAL=1` isolates a repro from `~/.crunes/config.json`). Done when you have the real exit code and failure trace.

### CLASSIFY
Match the exit code before proposing any fix (`crunes -p docs read recipes/errors`):
- **Exit 77 (`PERMISSION_DENIED`):** Route to **`crunes-permissions`** (`permissions show <key>`, `recipes/blocked`, `shell explain`). Verify whether the rune passed a wrong path or dynamic `fs.glob` pattern before changing grants.
- **Exit 2 (`USAGE_ERROR`):** Check flag order (crunes flags `-p`, `--cwd`, `--ccd`, `--format json`, `-s` must stand **before** `<key>`) and run `crunes -p docs rune <key>` (note: `docs rune` executes top-level module code + `args()`, so a crash there reports `schemaError`). Use `project:<key>` or `plugin:<name>` if a key is ambiguous.
- **Exit 124 (`TIMEOUT`):** Inspect `history show <id>` for a hung child process, an HTTP request without an `AbortSignal`, or an unclosed `http.server`/`ws.server`/`ReadableStream`.
- **Exit 1 (`RUN_FAILED` or `problems`):** Re-run with `--format json` to distinguish a thrown crash (`RUN_FAILED`) from a check rune reporting a `problems` section with `severity: 'error'` (expected finding, not a crash).

### REPRO & STATE
Reproduce with `crunes -p run --time --format json <key> ...` to read structured `code`, `message`, and `hint`. When stale local state is suspected, inspect `crunes -p cache list`, `crunes -p sqlite list`, and `crunes -p sqlite query <id> "<sql>"` (read-only) before running `crunes -p cache clear [id]` or `cache unset <id> <key>`.

## Reference pointers

| Need | Command |
|---|---|
| Recent failures & run breakdown | `crunes -p history list --failed`, `crunes -p history show <id>` |
| Error codes, exit codes & JSON failure shape | `crunes -p docs read recipes/errors` |
| Flag placement & argument parsing rules | `crunes -p docs read reference/calling` |
| Live schema & config layer origins | `crunes -p docs rune <key>`, `crunes -p config list --show-origin`, `crunes -p doctor` |
| Inspect local SQLite / cache state | `crunes -p sqlite query <id> "<sql>"`, `crunes -p cache list` |

## Before saying done (DO-CONFIRM)
- [ ] Which exact `crunes -p history show <id>` or `--format json` error object proved the root cause?
- [ ] What exit code and output did `crunes -p run --time <key> ...` return after the fix?
