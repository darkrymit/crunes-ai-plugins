---
name: crunes
description: Use when working in a .crunes project or rootless with global runes, running or discovering runes, installing/enabling/trusting plugins or @lib/* libraries, configuring plugin vars/aliases via crunes config, applying templates, or deciding whether crunes fits a task (even when a flag or key looks obvious). Not for writing runes (crunes-author), REPLs/daemons (crunes-repl), debugging failures (crunes-debug), permissions (crunes-permissions), packaging (crunes-packages), or shipping docs/ bundles (crunes-docs-author).
license: MIT
compatibility: Requires crunes >= 0.15.1
metadata:
  author: DarkRymit
  version: "0.15.1"
---

# crunes

Orient in a `.crunes` project (or rootless with global `~/.crunes` runes), run existing runes safely, manage installed packages/config, and route deeper work to the right specialist skill. Every API signature, config field, and recipe ships inside the CLI (`crunes -p docs list`), so query it instead of recalling from memory. Assumes `crunes >= 0.15.1` (`crunes --version`). Pass `-p` (`--plain`) on every non-interactive call.

## Flow

```dot
digraph crunes_router {
  rankdir=LR;
  ORIENT [label="ORIENT\ncrunes / list / doctor"];
  DECIDE [label="DECIDE\nfits crunes?"];
  INSPECT [label="INSPECT\ndocs rune <key>"];
  RUN [label="RUN\n-p run [--format json]"];
  ROUTE [label="ROUTE\nspecialist skill"];

  ORIENT -> DECIDE [label="runes known"];
  DECIDE -> INSPECT [label="existing rune fits"];
  DECIDE -> ROUTE [label="author / debug / perms / package"];
  INSPECT -> RUN [label="schema verified"];
}
```

### ORIENT
Run bare `crunes` (compact overview) or `crunes -p list` (and `crunes -p doctor` if config looks broken) before reaching for raw shell commands. Without `.crunes/config.json`, crunes runs **rootless** using only global `~/.crunes` runes. Prefer an existing project or plugin rune over re-implementing it. Done when you know the available rune keys.

### DECIDE
Use crunes for repeated work, machine-readable output (`--format json`), or least-privilege sandboxed execution. Use plain shell for one-off commands; never suggest turning a task into a rune unprompted. Done when you chose an existing rune, plain shell, or a specialist skill.

### INSPECT
Run `crunes -p docs rune <key>` (or `<key>.<command>`, or bare `crunes -p docs rune` for all project runes) before calling an unfamiliar rune. A rune without declared arguments executes for real even with `--help`; `docs rune` reads `args()` without calling `run()` (note: top-level module code and `args()` still run). Done when you have the exact command and options.

### RUN
Place every crunes flag (`-p`, `--cwd`, `--ccd`, `--format json`, `-s <section>`, `--time`) **before** the rune key; everything after the key goes to the rune (`crunes -p run --format json demo --limit 5`). Use `project:<key>` or `plugin:<name>` to disambiguate colliding keys, and `--format json` whenever a program or agent parses output. Done when the command exited cleanly and you inspected the real output.

## Quick lookup map

| Need | Command |
|---|---|
| Browse or search all shipped recipes, reference & plugin docs | `crunes -p docs list`, `crunes -p docs search <words>` |
| Inspect `@utils`, `@lib/*`, globals, exports, or rune schemas | `crunes -p docs utils fs`, `docs library`, `docs globals`, `docs exports`, `docs rune <key>` |
| Read/update config or plugin `vars` safely (validated) | `crunes -p config get\|set\|unset\|list [--layer global\|project\|local] [--show-origin]` |
| Install, enable, disable, update, or trust packages | `crunes plugin\|library install <marketplace>@<name>...`, `enable\|disable\|update\|trust` |
| List or apply a rune template | `crunes -p template list`, `crunes -y template apply <name> --as <key>` |
| Sync editor `.d.ts` types (re-run after library changes) | `crunes types` |
| Choose rune vs script vs template vs plugin vs library | `crunes -p docs read recipes/choose` |

## Route to the right specialist skill

- Writing, registering (`crunes add`), or testing a one-shot rune → **`crunes-author`**
- Building or driving interactive REPL runes or background daemon jobs → **`crunes-repl`**
- Diagnosing a failing, hanging, or slow rune (`history`, exit codes) → **`crunes-debug`**
- Permission denied (exit 77), scoping grants, or `lockPermissions` → **`crunes-permissions`**
- Packaging plugins, `@lib/*` libraries, templates, or marketplaces → **`crunes-packages`**
- Authoring shipped `docs/` OKF + Mustache knowledge bundles → **`crunes-docs-author`**
