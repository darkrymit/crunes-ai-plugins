#!/usr/bin/env node
// Lightweight SessionStart orientation for coding agents in a `.crunes` project.
// Silent no-op (exit 0) when the working directory has no `.crunes/config.json` or `crunes` is not installed.
import { existsSync } from 'node:fs'
import { execSync } from 'node:child_process'
import path from 'node:path'

const cwd = process.cwd()
if (!existsSync(path.join(cwd, '.crunes', 'config.json'))) process.exit(0)

const bin = process.env.CRUNES_BIN || 'crunes'
try {
  const out = execSync(`${bin} -p list`, {
    cwd,
    encoding: 'utf8',
    timeout: 3000,
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim()
  if (!out) process.exit(0)
  const lines = out.split(/\r?\n/).slice(0, 12).map(line => {
    const [key, name, desc] = line.split('\t')
    const detail = desc || name
    return detail ? `  ${key} — ${detail}` : `  ${key}`
  })
  process.stdout.write([
    'crunes project detected (.crunes/config.json). Prefer project runes via `crunes -p run <key>` (`crunes -p docs rune <key>` before calling):',
    ...lines,
  ].join('\n') + '\n')
} catch {
  // Missing CLI, older version, or slow/broken config — never block session start.
  process.exit(0)
}
