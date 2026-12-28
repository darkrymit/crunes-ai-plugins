# crunes-ai-plugins

Official AI coding-agent integration for [crunes](https://github.com/darkrymit/crunes-cli) (`>= 0.15.0`) — combining portable [Agent Skills](https://agentskills.io) (`skills/`), focused subagents (`agents/`), and a lightweight `SessionStart` orientation hook (`hooks/`) in one layered repository.

## Prerequisites

Install the crunes CLI first:

```bash
npm install -g @darkrymit/crunes-cli
crunes --version   # requires >= 0.15.0
```

## Installation

### Universal Agent Skills (`npx skills` — Claude Code, Codex CLI, Gemini CLI, Cursor, Copilot, Antigravity)
```bash
npx skills add darkrymit/crunes-ai-plugins
# Or install a single standalone skill:
npx skills add darkrymit/crunes-ai-plugins -s crunes-permissions
```

### Claude Code Plugin (skills + subagents + `SessionStart` hook)
```bash
/plugin marketplace add darkrymit/crunes-ai-plugins
/plugin install crunes-ai-plugins
```

### Gemini CLI Extension (skills + `SessionStart` hook)
```bash
gemini extensions install https://github.com/darkrymit/crunes-ai-plugins
```

## What's Inside

### Layer 1: Portable Agent Skills (`skills/`)
Every skill is standalone, agent-agnostic, DOT-guided, and pointer-only — API signatures and recipes stay inside `crunes -p docs` so skills never drift from the installed CLI:

| Skill | Use when |
|---|---|
| `crunes` | Orienting in a `.crunes` project, inspecting/running runes safely, installing plugins/libraries, routing to a specialist skill |
| `crunes-author` | Authoring, typing (`crunes types`), and testing (`setupCrunesTest`) one-shot isolate or script runes (`args`, `run`, `dispose`, `problems`) |
| `crunes-repl` | Building or driving interactive REPL runes (`argsRepl`, `repl`, `commandsRepl`, `inputRepl`, `disposeRepl`, `--format jsonl`) and background daemon jobs |
| `crunes-debug` | Diagnosing failing, hanging, or slow runes via `history list --failed`, `history show`, `doctor`, `docs rune`, and exit codes (`1`/`2`/`77`/`124`) |
| `crunes-permissions` | Triaging exit 77 denials, scoping minimal grants via `crunes permissions`, handling `settings.lockPermissions`, debugging `shell explain` |
| `crunes-packages` | Packaging plugins, `@lib/*` libraries (sandbox + `native/` trust boundary + `.d.ts`), templates, and `.crunes-package/{manifest,marketplace}.json` |
| `crunes-docs-author` | Authoring shipped `docs/` OKF + Mustache knowledge bundles (`kb_template: mustache`) inside plugins or libraries |

### Layer 2: Focused Subagents (`agents/`)
Offload heavy crunes workflows from the main agent context (Claude Code & Antigravity):
- **`crunes-rune-author`** — Scaffolds, implements, syncs `crunes types`, tests (`setupCrunesTest`), and verifies `docs rune` / `--help` / `--time`.
- **`crunes-permission-auditor`** — Read-only security audit of `.crunes/config.json`, plugin grants, `shell explain`, secret `deny` rules, and `lockPermissions`.
- **`crunes-rune-debugger`** — Read-only root-cause diagnosis via `history list --failed`, `history show`, `doctor`, `docs rune`, and `permissions show`.
- **`crunes-package-reviewer`** — Read-only pre-publish audit of `.crunes-package/{manifest,marketplace}.json`, minimal grants, library `.d.ts` + `native/` trust boundaries, and `docs/` bundles.

### Layer 3: Lightweight Hook (`hooks/`)
- **`SessionStart` (`hooks/session-orient.mjs`)** — Zero-dependency script that stays silent (exit 0) outside `.crunes` projects; inside a `.crunes` project, runs `crunes -p list` (3 s timeout) so the agent immediately sees available project runes without wasting a turn.

## Architecture Principle

All reference material lives inside the CLI itself:

```bash
crunes -p docs list                 # recipes, reference, exports, utils, globals, libraries
crunes -p docs search <words>       # find any function or page by what it does
crunes -p docs rune <key>           # inspect a rune's live schema without running it
crunes -p docs exports              # rune lifecycle exports (args, run, repl, ...)
```

This repository teaches **judgment, decision flows, blast radius, and verification** on top of that live documentation. It supersedes the archived `crunes-aci` repository (the old `UserPromptSubmit` / `$$key(args)` prompt injection remains discontinued).

## License

MIT — [Tamerlan Hurbanov (DarkRymit)](https://github.com/darkrymit)
