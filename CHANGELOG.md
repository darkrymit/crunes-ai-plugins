# Changelog

## [0.15.1] - 2026-12-29

### Changed
- **Knowledge bases are written in full**: `crunes-docs-author` and the package reviewer use `knowledge_base`, `knowledge_base_template` and the plugin `knowledge-base`, as crunes 0.15.1 does.

## [0.15.0] - 2026-12-28

### Added
- **Multi-surface AI plugin (`crunes-ai-plugins`)**: Expanded from 4 standalone skills to 7 DOT-guided skills (`crunes`, `crunes-author`, `crunes-repl`, `crunes-debug`, `crunes-permissions`, `crunes-packages`, `crunes-docs-author`), 4 focused subagents (`agents/`), a zero-dependency `SessionStart` orientation hook (`hooks/session-orient.mjs`), and a Gemini CLI extension manifest (`gemini-extension.json`).
- **CI parity checks**: Added version-parity validation across `.claude-plugin/{plugin,marketplace}.json`, `gemini-extension.json`, and all `skills/*/SKILL.md` frontmatter, plus line-budget and live CLI doc-link checks.

### Changed
- **0.15 CLI alignment**: Updated all skills, agents, and docs for `crunes permissions`, `crunes types`, `crunes docs exports`, `.crunes-package/` manifests, and `@lib/*` libraries.
- **Release rune**: Extended `.crunes/runes/release.rune.js` to sync `gemini-extension.json` and `skills/*/SKILL.md` alongside Claude plugin manifests.

---

## [0.12.0] - 2026-11-24

### Changed
- **Template folders**: `crunes-write-plugin` and `crunes-write-rune` cover folder templates and script approval, with a `crunes >= 0.12.0` floor

### Fixed
- **Relative imports**: Project runes need an `fs.read` grant for `./relative`

---

## [0.10.2] - 2026-11-22

### Changed
- **Unified {src,test}/ rune layout**: Update `crunes-write-plugin` and `crunes-write-rune` for `{src,test}/` scaffolding and `--multi` / `--plugin` / `--project` flags

---

## [0.10.1] - 2026-11-21

### Removed
- **Config migration reference**: Drop `crunes migrate` mention from `crunes-permissions`

## [0.10.0] - 2026-11-21

### Added
- **Script runes & dual runtime tiers**: Document isolate runes (`*.rune.js`) vs native script runes (`bash`, `python`, `node`, CLI programs), interpreter resolution, `CRUNES_*` env vars, `args` schemas, and output modes in `crunes-write-rune`
- **Wildcard isolate permission grant**: Document `"allow": ["*"]` with `deny` precedence in `crunes-permissions`

### Changed
- **Config v2 (`run` / `repl` blocks)**: Update all four skills for `run` and `repl` config blocks (replacing top-level `path` / `permissions`), `batch` sibling positioning, and `crunes >= 0.10.0` CLI floor
- **Plugin manifest alignment**: Align `crunes-write-plugin` to manifest format `"1"`
- **Line-budget compliance**: Trim `crunes-write-rune/SKILL.md` under the 200-line CI limit

## [0.1.0] - 2026-08-11

### Added
- Four agent skills: `crunes`, `crunes-write-rune`, `crunes-permissions`, `crunes-write-plugin`.
- Installable via `npx skills add darkrymit/crunes-skills` and the Claude plugin marketplace.

### Changed
- Replaces `crunes-aci`. The `UserPromptSubmit` hook and `$$key` token injection are not carried forward.
