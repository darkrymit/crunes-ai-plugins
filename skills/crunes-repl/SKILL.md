---
name: crunes-repl
description: Use when building or driving interactive crunes REPL runes (argsRepl, repl, bannerRepl, commandsRepl, inputRepl, completeInputRepl, disposeRepl, --format jsonl) or managing background daemon jobs (shell.job, crunes job, http.server/ws.server). Not for one-shot runes (crunes-author) or debugging failures (crunes-debug).
license: MIT
compatibility: Requires crunes >= 0.15.1
metadata:
  author: DarkRymit
  version: "0.15.1"
---

# Interactive REPLs & Background Jobs

Design stateful interactive sessions and long-running background jobs cleanly without leaking connections, processes, or permissions. Exact export signatures live in `crunes -p docs exports`. Assumes `crunes >= 0.15.1` (`crunes --version`).

## Flow

```dot
digraph repl_and_jobs {
  rankdir=TB;
  MODE [label="MODE\nREPL vs background job"];
  SCHEMA [label="SCHEMA\nargsRepl & commandsRepl"];
  LIFECYCLE [label="LIFECYCLE\nrepl -> inputRepl -> disposeRepl"];
  PERMS [label="PERMS\nseparate repl block"];
  TEST [label="TEST\n--format jsonl & job list"];

  MODE -> SCHEMA [label="interactive REPL"];
  MODE -> PERMS [label="background daemon job"];
  SCHEMA -> LIFECYCLE [label="slash commands declared"];
  LIFECYCLE -> PERMS [label="state & teardown wired"];
  PERMS -> TEST [label="repl permissions granted"];
}
```

### MODE
- Use a **REPL rune** (`crunes repl <key>`) when state (DB connection, session cursor, active target) should stay alive across turns in one V8 isolate.
- Use a **background job** (`shell.job.start`, `crunes job list|kill|clear`) when a long-running external process (dev server, watcher, timer) must outlive a single `crunes run` invocation.
Read `crunes -p docs read recipes/choose` when unsure. Done when the lifecycle model is chosen.

### SCHEMA & LIFECYCLE
`argsRepl()` is completely independent from `args()` — it never falls back to `args()`.
- Open connections and initialize module-level session state in `repl(args)` (returns the initial prompt string or `void`).
- Declare slash commands (`/tables`, `/use`, etc.) in `commandsRepl(b)` using only root `.command()` calls; matched commands arrive in `inputRepl(input)` as `{ type: 'command', args }`.
- `inputRepl(input)` takes **one** `InputEvent` parameter (`line`, `command`, `interrupt`, `eof`), emits progress via `section.emit(...)`, and returns `undefined` (keep prompt), a `string` (new prompt), `{ type: 'prompt', value }`, or `{ type: 'done', message }`.
- Always implement `disposeRepl()` to close connections/servers — it runs on normal exit, `/exit`, `Ctrl+D`, or signal even if `eof` never reached `inputRepl`.
Done when init, per-turn handling, slash commands, and teardown are wired.

### PERMS
`repl` requires its own `"repl"` block in `.crunes/config.json` (or `.crunes-package/manifest.json`) with its own `permissions` — it **never** inherits `run.permissions`. Grant REPL-scoped permissions with `crunes -p permissions allow --repl <key> '<grant>'`. Done when REPL grants are scoped minimally.

### TEST
Drive REPL runes non-interactively via `crunes -p repl --format jsonl <key>` using **strict JSONL lines** on stdin (plain newline text is rejected with `INVALID_INPUT` in JSONL mode; plain newline stdin only works with `--format text`):
```bash
printf '{"type":"line","text":"SELECT 1"}\n{"type":"eof","text":""}\n' | crunes -p repl --format jsonl <key>
```
For daemon jobs, verify `crunes -p job list` shows the running job and `crunes -p job kill <id>` / `crunes -p job clear` leaves zero orphans.

## Reference pointers

| Need | Command |
|---|---|
| Full REPL lifecycle & JSONL protocol | `crunes -p docs exports repl` |
| REPL schema, slash commands, input & completion | `crunes -p docs exports args-repl commands-repl input-repl complete-input-repl` |
| Welcome banner export | `crunes -p docs exports banner-repl` |
| Background jobs & servers in `@utils` | `crunes -p docs utils shell`, `crunes -p docs utils http`, `crunes -p docs utils ws` |

## Before saying done (DO-CONFIRM)
- [ ] Which `repl` config/manifest block and `disposeRepl()` teardown lines did you verify?
- [ ] What JSONL events did `crunes -p repl --format jsonl <key>` emit on init, a slash command, and `{"type":"eof","text":""}`?
- [ ] For background jobs, what did `crunes -p job list` show before and after `crunes -p job kill <id>`?
