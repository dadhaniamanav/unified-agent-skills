#!/usr/bin/env node
/*
 * Generates tokens.css from tokens.json, and checks that other copies still match.
 *
 *   node build-tokens.mjs                       write tokens.css next to this file
 *   node build-tokens.mjs --out <css> [--no-font-import]
 *                                               write a copy elsewhere (an app's src/styles/tokens.css;
 *                                               --no-font-import when the app loads the fonts itself)
 *   node build-tokens.mjs --check <css|json>... exit 1 if any file's token values differ from tokens.json
 *
 * Why this exists: the design system, this plugin and cloudops-web each hold a copy of the tokens,
 * and on 2026-11-29 (NDP-234) they had drifted (a token missing from one copy, usage notes saying
 * different things). Every copy is now generated from, or checked against, this one tokens.json.
 * Plain Node, no dependencies, so it runs in any repo without an install.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = path.join(here, 'tokens.json')
const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap'

/** Every custom property tokens.json defines, as name → CSS value, in file order. */
export function tokenProperties(tokens) {
  const props = new Map()
  // Aliases ({ok}) become var() so a change to the base token follows through, as the hand-written
  // file already did for the chart colours.
  const css = v => (typeof v === 'string' && /^\{[^}]+\}$/.test(v) ? `var(--${v.slice(1, -1)})` : String(v))
  for (const t of tokens.color.tokens) props.set(t.name, css(t.value))
  for (const t of tokens.shadow?.tokens ?? []) props.set(t.name, css(t.value))
  for (const [family, stack] of Object.entries(tokens.type.families)) props.set(`font-${family}`, stack)
  for (const group of tokens.type.groups) {
    for (const s of group.styles) {
      props.set(`type-${s.name}`, `${s.fontWeight} ${s.fontSize}/${s.lineHeight} var(--font-${group.family})`)
      // The font shorthand can't carry letter-spacing, so styles that set it get a companion
      // --tracking-* property instead of each component copying the number by hand.
      if (s.letterSpacing) props.set(`tracking-${s.name}`, s.letterSpacing)
    }
  }
  for (const fam of ['spacing', 'radius', 'size']) for (const t of tokens[fam]?.tokens ?? []) props.set(t.name, css(t.value))
  return props
}

export function renderCss(tokens, { fontImport = true } = {}) {
  const props = tokenProperties(tokens)
  const line = name => `  --${name}: ${props.get(name)};`
  const colour = [...tokens.color.tokens.map(t => t.name), ...(tokens.shadow?.tokens ?? []).map(t => t.name)]
  const rest = [...props.keys()].filter(n => !colour.includes(n))
  return [
    '/*',
    ` * ${tokens.name} design tokens. GENERATED from tokens.json by build-tokens.mjs: do not edit by hand.`,
    ' * Import once at the app root. Day shift (light) is the only theme: Night shift (dark) was removed at the',
    " * product owner's request (2026-11-28), so nothing here follows the OS dark-mode setting.",
    ' */',
    ...(fontImport ? [`@import url("${FONT_URL}");`, ''] : []),
    ':root {',
    ...colour.map(line),
    '  color-scheme: light;',
    '}',
    '',
    ':root {',
    ...rest.map(line),
    '}',
    '',
    'body {',
    '  margin: 0;',
    '  background: var(--ground);',
    '  color: var(--ink);',
    '  font: var(--type-body);',
    '}',
    '',
    ':focus-visible {',
    '  outline: 2px solid var(--focus);',
    '  outline-offset: 2px;',
    '}',
    '',
    '@media (prefers-reduced-motion: reduce) {',
    '  *, *::before, *::after { animation: none !important; transition: none !important; }',
    '}',
    '',
  ].join('\n')
}

/** name → value for a CSS file's custom properties, or for another tokens.json. */
function readCopy(file) {
  const text = fs.readFileSync(file, 'utf8')
  if (file.endsWith('.json')) return tokenProperties(JSON.parse(text))
  const props = new Map()
  for (const m of text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) props.set(m[1], m[2].trim())
  return props
}

/** Differences between the source and a copy, as readable lines; empty when they match. */
export function diff(expected, actual) {
  const norm = v => v.replace(/\s+/g, ' ').toLowerCase()
  const out = []
  for (const [k, v] of expected) {
    if (!actual.has(k)) out.push(`missing --${k} (expected ${v})`)
    else if (norm(actual.get(k)) !== norm(v)) out.push(`--${k} is ${actual.get(k)}, expected ${v}`)
  }
  for (const k of actual.keys()) if (!expected.has(k)) out.push(`extra --${k} (not in tokens.json)`)
  return out
}

function main(argv) {
  const tokens = JSON.parse(fs.readFileSync(source, 'utf8'))
  const i = argv.indexOf('--check')
  if (i >= 0) {
    const files = argv.slice(i + 1)
    if (!files.length) throw new Error('--check needs at least one file')
    const expected = tokenProperties(tokens)
    let bad = 0
    for (const f of files) {
      const d = diff(expected, readCopy(f))
      console.log(d.length ? `DIFFERS  ${f}\n  ${d.join('\n  ')}` : `matches  ${f}`)
      bad += d.length ? 1 : 0
    }
    return bad ? 1 : 0
  }
  const o = argv.indexOf('--out')
  const out = o >= 0 ? path.resolve(argv[o + 1]) : path.join(here, 'tokens.css')
  fs.writeFileSync(out, renderCss(tokens, { fontImport: !argv.includes('--no-font-import') }))
  console.log(`wrote ${out}`)
  return 0
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2))
}
