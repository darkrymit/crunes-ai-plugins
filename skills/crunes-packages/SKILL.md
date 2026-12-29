---
name: crunes-packages
description: Use when packaging or distributing crunes plugins, @lib/* libraries (sandbox + native/ half + .d.ts types), reusable templates, or .crunes-package/{manifest,marketplace}.json catalogs, or when testing local marketplace installs and native trust. Not for writing individual rune code (crunes-author) or authoring docs/ bundles (crunes-docs-author).
license: MIT
compatibility: Requires crunes >= 0.15.1
metadata:
  author: DarkRymit
  version: "0.15.1"
---

# Packaging Plugins, Libraries, Templates & Marketplaces

Package reusable runes, shared `@lib/*` libraries, and templates cleanly so users can audit grants and trust native code at install time. Manifest schemas and recipes ship inside crunes (`crunes -p docs`). Assumes `crunes >= 0.15.1` (`crunes --version`).

## Flow

```dot
digraph packages_flow {
  rankdir=TB;
  DECIDE [label="DECIDE\nrune vs template vs plugin vs library"];
  MANIFEST [label="MANIFEST\n.crunes-package/manifest.json"];
  TRUST [label="TRUST BOUNDARY\nsandbox vs native/ + .d.ts"];
  TRY_LOCAL [label="TRY LOCAL\nmarketplace add ./path & install"];
  AUDIT [label="AUDIT\nminimal grants & docs"];

  DECIDE -> MANIFEST [label="package kind chosen"];
  MANIFEST -> TRUST [label="format 1 declared"];
  TRUST -> TRY_LOCAL [label="types & permissions ready"];
  TRY_LOCAL -> AUDIT [label="installed in scratch repo"];
  AUDIT -> MANIFEST [label="missing grant or over-broad scope"];
}
```

### DECIDE
Read `crunes -p docs read 'recipes/choose#where-it-belongs'` before creating a package:
- **Project rune:** tied to one repo's paths or services — keep it in `.crunes/runes/`.
- **Template:** teams only share a starting skeleton, then customize — ship a template (`crunes template create`).
- **Plugin (`"kind": "plugin"`):** reusable runes installed across repos (`crunes plugin install <marketplace>@<name>`).
- **Library (`"kind": "library"`):** reusable functions/drivers imported by multiple runes as `@lib/<name>` (e.g. `@lib/db`), separating a sandboxed `src/` half from a privileged `native/` host half.
Done when the package kind is justified.

### MANIFEST & TRUST BOUNDARY
Every package declares `.crunes-package/manifest.json` (`"format": "1"`, `"kind": "plugin" | "library"`), and every marketplace catalog declares `.crunes-package/marketplace.json` (the official first-party marketplace is named `"crunes"`).
- Read `crunes -p docs read recipes/write-plugin` for plugins/templates and `crunes -p docs read recipes/write-library` for libraries.
- If a plugin imports `@lib/<name>`, declare `"libraries": ["<name>"]` in its `.crunes-package/manifest.json`.
- Declare the **smallest** permission set each rune needs; for sensitive capabilities (`db.read`, `db.connect`), ship **zero** grants by default so each project opts in explicitly via `crunes permissions allow`.
- For libraries: pin exact `dependencies` versions, expose a clean `.d.ts` file in `"types"` (powers both `crunes docs library` and `crunes types`), and keep host-only I/O strictly inside `native/` with sanitized permission names (never include user/password in permission strings).
- Prefer sandboxed `.rune.js` modules over native script runes: native scripts and library `native/` code stay blocked until each user explicitly runs `crunes plugin trust <name>` / `crunes library trust <name>`, and any hash change invalidates trust.
- Ship deeper guides and recipes in `docs/` as an OKF bundle (see **`crunes-docs-author`**).
Done when `.crunes-package/manifest.json` and types validate cleanly.

### TRY LOCAL & AUDIT
Always test installation through a local marketplace (`crunes marketplace add ./path` + `crunes plugin install <market>@<name>` / `crunes library install <market>@<name>`) in a scratch folder before publishing — missing permissions, undeclared dependencies, and manifest errors only surface on real installs.

## Reference pointers

| Need | Command |
|---|---|
| Decide rune vs template vs plugin vs library | `crunes -p docs read 'recipes/choose#where-it-belongs'` |
| Author a plugin or template | `crunes -p docs read recipes/write-plugin` |
| Author a `@lib/*` library with `.d.ts` | `crunes -p docs read recipes/write-library` |
| Ship `docs/` knowledge pages with a package | skill **`crunes-docs-author`** |
| Configure a plugin rune in a project | `crunes -p docs read reference/plugin-runes recipes/change-config` |

## Before saying done (DO-CONFIRM)
- [ ] What `"format"`, `"kind"`, `"libraries"`, and default permissions did `.crunes-package/manifest.json` declare?
- [ ] For a library, what output did `crunes -p docs library <name>` show from its `"types"` `.d.ts`?
- [ ] What exit code and output did a real local `marketplace add` + `install` + `run` produce in a scratch folder?
