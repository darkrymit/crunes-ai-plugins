---
name: crunes
description: Use when working in a .crunes project, discovering or running runes, installing plugins or @lib/* libraries, or deciding whether crunes fits a task (even when a flag or rune key looks obvious). Not for writing runes (crunes-author), REPLs/daemons (crunes-repl), debugging failures (crunes-debug), permissions (crunes-permissions), packaging (crunes-packages), or shipping docs/ bundles (crunes-docs-author).
license: MIT
compatibility: Requires crunes >= 0.15.0
metadata:
  author: DarkRymit
  version: "0.15.0"
---

# crunes

Orient in a `.crunes` project, run existing runes safely, and route deeper work to the right specialist skill. Every API signature, config field, and recipe ships inside the CLI (`crunes -p docs list`), so query it instead of recalling from memory. Assumes `crunes >= 0.15.0` (`crunes --version`). Pass `-p` (`--plain`) on every non-interactive call.

## Flow

```dot
digraph crunes_router {
  rankdir=LR;
  ORIENT [label="ORIENT\nlist & doctor"];
  DECIDE [label="DECIDE\nfits crunes?"];
  INSPECT [label="INSPECT\ndocs rune <key>"];
  RUN [label="RUN\n-p run [--format json]"];
  ROUTE [label="ROUTE\nspecialist skill"];

  ORIENT -> DECIDE [label="runes known"];
  DECIDE -> INSPECT [label="existing rune fits"];
  DECIDE -> ROUTE [label="build / debug / perms / package"];
  INSPECT -> RUN [label="schema verified"];
}
```

### ORIENT
Run `crunes -p list` (and `crunes -p doctor` if config looks broken) before reaching for raw shell commands. Prefer a project or installed plugin rune when one already exists. Done when you know the registered rune keys in this folder.

### DECIDE
Use crunes for repeated work, machine-readable output (`--format json`), or least-privilege sandboxed execution. Use plain shell for one-off commands; do not suggest turning a task into a rune unprompted. Done when you chose an existing rune, plain shell, or a specialist skill.

### INSPECT
Run `crunes -p docs rune <key>` (or `<key>.<command>`) before calling an unfamiliar rune. A rune without declared arguments executes for real even with `--help`; `docs rune` reads its schema without calling `run()`. Done when you have the exact command and options.

### RUN
Place every crunes flag (`-p`, `--cwd`, `--format json`, `-s <section>`, `--time`) **before** the rune key; everything after the key goes to the rune (`crunes -p run --format json demo --limit 5`). Use `--format json` whenever a program or agent parses output. Done when the command exited cleanly and you read the real output.

## Quick lookup map

| Need | Command |
|---|---|
| Browse all shipped recipes, reference, and plugin docs | `crunes -p docs list` |
| Search by what you want to do | `crunes -p docs search <words>` |
| Inspect a rune's commands and options safely | `crunes -p docs rune <key>` |
| Look up `@utils`, `@lib/*`, globals, or exports | `crunes -p docs utils fs`, `docs library`, `docs globals`, `docs exports` |
| Sync editor `.d.ts` types (`.crunes/types/`) | `crunes types` |
| Install plugins or `@lib/*` libraries | `crunes plugin install <pkg>`, `crunes library install <pkg>` |
| Choose rune vs script vs template vs plugin vs library | `crunes -p docs read recipes/choose` |

## Route to the right specialist skill

- Writing or testing a one-shot rune (isolate or script) → **`crunes-author`**
- Building or driving interactive REPL runes or background daemon jobs → **`crunes-repl`**
- Diagnosing a failing, hanging, or slow rune (`history`, exit codes) → **`crunes-debug`**
- Permission denied (exit 77), scoping grants, or `lockPermissions` → **`crunes-permissions`**
- Packaging plugins, `@lib/*` libraries, templates, or marketplaces → **`crunes-packages`**
- Authoring shipped `docs/` OKF + Mustache knowledge bundles → **`crunes-docs-author`**
