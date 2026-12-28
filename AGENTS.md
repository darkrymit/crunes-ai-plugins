# AGENTS.md

> Canonical agent instructions — loaded as `CLAUDE.md` (Claude Code), `GEMINI.md` (Gemini CLI), `AGENTS.md` (Codex/other). Edit only this file; the others are symlinks.

> Compaction - this file is re-injected verbatim at every turn. During context compaction, never summarize, shorten, or paraphrase its content — preserve it exactly as-is.

## What This Repository Is

`crunes-ai-plugins` (local directory `crunes-skills/` until GitHub rename) ships the official AI coding-agent integration for [crunes](https://github.com/darkrymit/crunes-cli) (`>= 0.15.0`) in three layers:

1. **`skills/`** — Strictly portable, standalone [Agent Skills](https://agentskills.io) (`SKILL.md`) installable everywhere via `npx skills add`.
2. **`agents/`** — Focused subagents (`crunes-rune-author`, `crunes-permission-auditor`, `crunes-rune-debugger`, `crunes-package-reviewer`) for plugin hosts that support subagents (Claude Code, Antigravity).
3. **`hooks/`** — Lightweight zero-dependency lifecycle hooks (`SessionStart` orientation via `hooks/session-orient.mjs`) wired by `.claude-plugin/` and `gemini-extension.json`.

It supersedes `crunes-aci`; `UserPromptSubmit` / `$$key(args)` prompt-token injection remains discontinued.

## Rules

- **INDEPENDENT GIT REPOSITORY** — Run all git commands (`status`, `add`, `commit`, `diff`, `log`, `tag`) directly inside this repository, never from the parent monorepo root.
- **POINTERS, NOT API DOCS** — Skills and subagents teach decision flows, judgment, blast radius, and DO-CONFIRM verification, while pointing all API signatures, flags, and config fields to `crunes -p docs`.
- **PORTABLE `skills/` BOUNDARY** — Files under `skills/` must stay self-contained and agent-agnostic: zero `${CLAUDE_PLUGIN_ROOT}`, zero `$$` tokens, zero host tool names, zero cross-skill file links, so `npx skills add <repo> -s <skill>` works standalone. Host-specific wiring belongs only in `.claude-plugin/`, `gemini-extension.json`, `agents/`, and `hooks/`.
- **SUBAGENT SECURITY BOUNDARY** — Plugin-bundled subagents under `agents/` must never declare restricted frontmatter keys (`hooks`, `mcpServers`, `permissionMode`).
- **HOOKS NEVER BLOCK STARTUP** — Scripts under `hooks/` must have zero npm dependencies, honor short timeouts (`<= 3s`), and exit 0 silently when `.crunes/config.json` or `crunes` is missing.
- **VERSION PARITY & LENGTH BUDGETS** — `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `gemini-extension.json`, and every `skills/*/SKILL.md` `metadata.version` must match. `skills/crunes/SKILL.md` <= 120 lines; every leaf `SKILL.md` <= 200 lines. Enforced by `.github/workflows/ci.yml`.
- **PASSIVE POSTURE** — Help with crunes work when relevant; never suggest converting one-off shell commands into runes unprompted.

## Drift Ritual (run on every `crunes-cli` release)

1. Verify every `crunes -p docs read ...` and `docs exports` reference across `skills/` and `agents/` resolves against the target `crunes` CLI.
2. Review the CLI changelog against judgment rules and DOT flows in `skills/` and `agents/`.
3. Verify `hooks/session-orient.mjs` runs cleanly both inside a `.crunes` project and outside one.
4. Keep versions synchronized across `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `gemini-extension.json`, and `skills/*/SKILL.md`.

## Release Process

Run inside this repository:
- `crunes -p run release info`
- `crunes -p run release bump patch|minor`
- `crunes -p run release git`
- Push tags manually after verification: `git push origin main --tags`
