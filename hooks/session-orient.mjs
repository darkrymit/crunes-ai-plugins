#!/usr/bin/env node
// Lightweight SessionStart orientation for coding agents in a `.crunes` project.
// Silent no-op (exit 0) when the working directory has no `.crunes/config.json`, no runes, or `crunes` is absent.
import { existsSync } from 'node:fs'
import { execFileSync, execSync } from 'node:child_process'
import path from 'node:path'

const MAX_LINES = 12
const cwd = process.cwd()
if (!existsSync(path.join(cwd, '.crunes', 'config.json'))) process.exit(0)

// Allow CRUNES_BIN override for tests (e.g. "node /path/to/cli.js"); default to `crunes` on PATH.
// Use execSync for the static default command so Windows `.cmd` shims work on Node >= 20.12 without EINVAL or DEP0190.
const custom = process.env.CRUNES_BIN?.trim()

try {
  const opts = { cwd, encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] }
  const out = (custom
    ? (() => {
        const [cmd, ...prefixArgs] = custom.split(/\s+/)
        return execFileSync(cmd, [...prefixArgs, '-p', 'list'], opts)
      })()
    : execSync('crunes -p list', opts)
  ).trim()
  // Only keep real tab-delimited rune rows (ignores "No runes configured..." prose).
  const rows = out.split(/\r?\n/).filter(line => line.includes('\t'))
  if (rows.length === 0) process.exit(0)

  const shown = rows.slice(0, MAX_LINES).map(line => {
    const [key, name, desc] = line.split('\t')
    const detail = desc || name
    return detail ? `  ${key} — ${detail}` : `  ${key}`
  })
  if (rows.length > MAX_LINES) {
    shown.push(`  ... (+${rows.length - MAX_LINES} more; run \`crunes -p list\`)`)
  }
  process.stdout.write([
    'crunes project detected (.crunes/config.json). Prefer project runes via `crunes -p run <key>` (`crunes -p docs rune <key>` before calling):',
    ...shown,
  ].join('\n') + '\n')
} catch {
  // Missing CLI, older version, or slow/broken config — never block session start.
  process.exit(0)
}
