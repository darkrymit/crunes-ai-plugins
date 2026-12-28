---
name: crunes-debug
description: Use when a crunes rune fails, hangs, times out (exit 124), rejects arguments (exit 2), returns wrong output, or behaves unexpectedly — before editing code or guessing causes. Not for scoping permission grants (crunes-permissions) or authoring new runes (crunes-author).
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
Start with `crunes -p history list --failed` (or `crunes -p history list <key>`) and `crunes -p history show <id>` on the failing run. `history show` reveals the exact exit code, duration, spawned child programs, HTTP requests, and nested runes it waited on. Also run `crunes -p doctor` if config layers or plugin overrides look suspicious. Done when you have the real exit code and failure trace.

### CLASSIFY
Match the exit code before proposing any fix (`crunes -p docs read recipes/errors`):
- **Exit 77 (`PERMISSION_DENIED`):** Hand off to **`crunes-permissions`** (`permissions show <key>`, `recipes/blocked`, `shell explain`). Never blindly widen grants — verify whether the rune passed a wrong path or dynamic `fs.glob` pattern first.
- **Exit 2 (`USAGE_ERROR`):** Check flag order (crunes flags like `-p`, `--format json`, `-s` must stand **before** `<key>`) and run `crunes -p docs rune <key>` to inspect declared commands and options (unknown options and unknown commands exit 2 in 0.15).
- **Exit 124 (`TIMEOUT`):** Inspect `history show <id>` for a hung child process, an HTTP request without an `AbortSignal`, or an unclosed `http.server`/`ws.server` or `ReadableStream`.
- **Exit 1 (`RUN_FAILED` or `problems`):** Distinguish a thrown exception (`RUN_FAILED`) from a check rune returning a `problems` section with `severity: 'error'` (expected failure, not a crash) by re-running with `--format json`.

### REPRO
Reproduce with `crunes -p run --time --format json <key> ...` to get structured error codes (`code`, `message`, `hint`) and timing. If state looks stale, inspect `crunes -p cache list` or `crunes -p sqlite list` before clearing anything.

## Reference pointers

| Need | Command |
|---|---|
| Recent failures & detailed run breakdown | `crunes -p history list --failed`, `crunes -p history show <id>` |
| Error codes, exit codes, and JSON failure shape | `crunes -p docs read recipes/errors` |
| Flag placement & argument parsing rules | `crunes -p docs read reference/calling` |
| Inspect live rune schema without running `run()` | `crunes -p docs rune <key>` |
| Verify project config & plugin health | `crunes -p doctor` |

## Before saying done (DO-CONFIRM)
- [ ] Which `crunes -p history show <id>` or `--format json` error output proved the root cause?
- [ ] Did you verify the fix with a real `crunes -p run --time <key> ...` after the last edit?
