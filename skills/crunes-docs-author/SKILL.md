---
name: crunes-docs-author
description: "Use when writing or updating shipped docs/ knowledge bundles inside a crunes plugin or library, adding Mustache project-aware templates (kb_template: mustache), or deciding what belongs in args() help vs docs/ vs a project's kb bundle. Not for reading docs (crunes) or writing rune code (crunes-author)."
license: MIT
compatibility: Requires crunes >= 0.15.0
metadata:
  author: DarkRymit
  version: "0.15.0"
---

# Authoring Package Docs & Knowledge Bundles

Ship living, project-aware documentation inside crunes plugins and libraries so `crunes docs list`, `docs search`, and `docs read` always match the installed version and active project config. Assumes `crunes >= 0.15.0` (`crunes --version`).

## Flow

```dot
digraph docs_author {
  rankdir=TB;
  PLACE [label="PLACE\nhelp vs docs/ vs project kb"];
  LAYOUT [label="LAYOUT\nOKF index.md & categories"];
  TEMPLATE [label="TEMPLATE\nkb_template: mustache (optional)"];
  VERIFY [label="VERIFY\ndocs list / read / search"];

  PLACE -> LAYOUT [label="belongs in package docs/"];
  LAYOUT -> TEMPLATE [label="needs live project values"];
  LAYOUT -> VERIFY [label="static prose page"];
  TEMPLATE -> VERIFY [label="placeholders checked"];
}
```

### PLACE
Keep three documentation surfaces distinct:
- **Command/option help:** generated live from `args()` (`crunes docs rune <key>`). Never duplicate flag tables in markdown.
- **Package `docs/` (OKF bundle):** workflows, recipes, gotchas, and troubleshooting that ship *with* a plugin or library and appear automatically in `crunes docs list` and `crunes docs search`.
- **Project knowledge base (`docs/kb/<bundle>/` via `kb` plugin):** architectural decisions, internal module boundaries, and domain knowledge of the host repository itself.
Done when each piece of content sits on the right surface.

### LAYOUT
Read `crunes -p docs read reference/knowledge-pages` for exact front matter and folder rules:
- Place `docs/index.md` with `kb: <name>` and `kb_version` in front matter so crunes discovers the bundle automatically.
- Give every page front matter (`type`, `title`, `description`, optional `tags`) and repeat each page's `description` byte-for-byte in its folder's `index.md` bullet.
- Keep one question per page; prefer short prose over walls of flags.
Done when every page is indexed and links resolve cleanly.

### TEMPLATE
Add `kb_template: mustache` to a page's front matter only when it benefits from live project context (e.g. `{{#rune.kb.vars.roots}}...{{/rune.kb.vars.roots}}` to show active config or hide disabled commands). Remember two traps:
- `crunes docs` is **strict** on missing placeholders: an unknown `{{name}}` fails that page with exit 1 so typos are caught immediately rather than rendering blank prose.
- `crunes run kb read` prints raw Mustache tags from project files; only `crunes docs read` expands crunes runtime values.
Done when every placeholder resolves cleanly.

### VERIFY
Test the package's docs through the real CLI (`crunes -p docs list`, `crunes -p docs read <package>/<page>`, `crunes -p docs search <words>`). If the repo also runs the `kb` plugin, run `crunes -p run kb broken --all` and `kb dead --all` to confirm zero broken links or orphan pages.

## Reference pointers

| Need | Command |
|---|---|
| Full specification for package `docs/` pages | `crunes -p docs read reference/knowledge-pages` |
| How `crunes docs` references & search work | `crunes -p docs list`, `crunes -p docs search <words>` |
| Package manifest & local install testing | skill **`crunes-packages`** |

## Before saying done (DO-CONFIRM)
- [ ] What rendered output and exit code did `crunes -p docs read <package>/<page>` return?
- [ ] Which `index.md` bullets did you check to confirm byte-for-byte `description` parity?
- [ ] What did `crunes -p run kb broken --all` and `kb dead --all` report (if `kb` is enabled)?
