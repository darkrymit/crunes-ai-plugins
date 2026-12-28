---
name: crunes-permissions
description: Use when a rune fails with exit 77 / PERMISSION_DENIED, when scoping allow/deny rules, debugging shell.run with shell explain, checking settings.lockPermissions, or overriding plugin grants (even when the printed allow command looks ready to run). Not for authoring rune logic (crunes-author) or general debugging (crunes-debug).
license: MIT
compatibility: Requires crunes >= 0.15.0
metadata:
  author: DarkRymit
  version: "0.15.0"
---

# Rune Permissions

Treat every permission grant as a real security boundary, not a compiler warning to silence. The exact scope syntax and refusal diagnostics ship inside crunes (`crunes -p docs read reference/permissions`). Assumes `crunes >= 0.15.0` (`crunes --version`).

## Flow

```dot
digraph permissions_flow {
  rankdir=TB;
  DIAGNOSE [label="DIAGNOSE\npermissions show & recipes/blocked"];
  DECIDE [label="DECIDE\nshould rune have this?"];
  LOCK_CHECK [label="LOCK CHECK\nlockPermissions active?"];
  APPLY [label="APPLY\npermissions allow / deny"];
  HAND_OVER [label="HAND OVER\nexact command to owner"];
  VERIFY [label="VERIFY\nre-run & doctor"];

  DIAGNOSE -> DECIDE [label="exact missing scope known"];
  DECIDE -> HAND_OVER [label="broader than needed or sensitive"];
  DECIDE -> LOCK_CHECK [label="narrow & justified"];
  LOCK_CHECK -> HAND_OVER [label="locked by owner"];
  LOCK_CHECK -> APPLY [label="unlocked & approved"];
  APPLY -> VERIFY [label="grant written"];
}
```

### DIAGNOSE
Run `crunes -p permissions show <key>` to see effective `allow`/`deny` grants and layer origins, plus `crunes -p docs read recipes/blocked` for recent refusals in this folder. For `shell.run` refusals, run `crunes -p shell explain '<command>'` (use single quotes in POSIX/Git Bash so `$VAR` and `$(...)` don't expand before crunes parses them). Done when you know the exact denied capability and scope.

### DECIDE
**The command printed by a denial is an offer, not an order.** Check whether the rune genuinely needs that power or has a bug.
- Never widen to `fs.read:**`, `fs.write:**`, or `shell.run:*` just to silence an error — that removes protection for every future run.
- `fs.glob` matches the **exact pattern string** passed by the rune (`fs.glob:./**` does **not** permit `fs.glob('./**/*.js')`); read `crunes -p docs read fs.glob`.
- Guard secrets with `deny` (e.g. `fs.write:.env*`, `fs.read:**/.env*`); `deny` always wins over every `allow`.
- Script runes run unsandboxed and reject `run.permissions` — never try to scope a native script with `permissions allow`.
Done when the narrowest justified rule is chosen.

### LOCK CHECK & APPLY / HAND OVER
If `settings.lockPermissions: true` (or `CRUNES_LOCK_PERMISSIONS=1`) is active, crunes blocks `crunes permissions allow|deny` so agents cannot self-escalate. **Never bypass a lock by hand-editing `.crunes/config.json`** — hand the exact `crunes permissions allow ...` command and its reason to the user.

When unlocked and authorized:
- Use `crunes -p permissions allow <key> '<grant>'` (short alias: `perms`; add `--repl` for REPL blocks, `--remove` to revoke, `--layer local` for machine-local `.crunes/config.local.json`) and `crunes -p permissions deny <key> '<grant>'` so the CLI writes `allow+`/`deny+` safely without clobbering inherited plugin grants.
- Target plugin runes by full key (`marketplace@plugin:rune`); a short key makes the config unreadable:
  ```bash
  crunes -p permissions allow --layer local crunes@db:db 'db.read:postgres:localhost:5432/mydb'
  ```
- Keep `fs.write` and `shell.run` in project or `--layer local`, never in `--layer global` (`~/.crunes/config.json`), where a grant applies to every folder on disk.

### VERIFY
Re-run the denied command and run `crunes -p doctor` to confirm no plain `allow` list accidentally shadowed a plugin's shipped grants.

## Reference pointers

| Need | Command |
|---|---|
| Inspect effective grants | `crunes -p permissions show [rune]` |
| Recent refusals in this folder | `crunes -p docs read recipes/blocked` |
| Scope grammar & `allow+`/`allow-` | `crunes -p docs read reference/permissions` |
| Shell command parsing | `crunes -p shell explain '<command>'` |
| Config layer precedence | `crunes -p docs read 'reference/config#config-layers'` |

## Before saying done (DO-CONFIRM)
- [ ] What exact narrow scope line did `crunes -p permissions show <key>` print after the change?
- [ ] What did `crunes -p doctor` report (confirming zero shadowed plugin grants or invalid keys)?
- [ ] If `lockPermissions` or sensitive scope applied, what exact command did you hand to the user instead of editing config?
