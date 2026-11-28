import type { Register } from 'claude-code'

// cloudops-design-system guardrail.
//
// One rule: frontend source uses the design tokens, not raw hex colours. In CloudOps a colour is a
// meaning (verdigris = action, plum = a human decision, blue = ok, dashed slate = unknown), and a
// raw hex value can't follow the Day shift tokens or keep the contrast the tokens
// were checked for.
//
// Token files themselves (tokens.css, theme.ts, ...) are exempt, as are tests, stories, SVG
// assets and generated code. Only the new text of an Edit is checked, so an old raw colour
// elsewhere in a file doesn't block an unrelated edit.
//
// The guard fails OPEN: if it throws, the call goes through and the status line says so.

type Deny = { deny: string }

const norm = (p: string) => p.replace(/\\/g, '/')
const baseName = (p: string) => norm(p).split('/').pop() ?? p

const STYLED_SOURCE = /\.(?:[cm]?[jt]sx?|css|scss|sass|less|vue|svelte)$/
const EXEMPT =
  /(?:^|\/)(?:[\w.-]*tokens?[\w.-]*|[\w.-]*theme[\w.-]*|palette[\w.-]*)\.(?:[cm]?[jt]s|css|scss|json)$|\.(?:test|spec|stories)\.[cm]?[jt]sx?$|(?:^|\/)(?:node_modules|dist|build|coverage|generated|__generated__)\//

// A hex colour as a value: in CSS after a colon (`color: #0a6b60`) or as a quoted string in JS
// (`'#0a6b60'`). Quoted strings that look like anchors (`'#add'`) are 3-4 chars of letters a-f
// only, so the quoted form requires at least one digit or a 6/8-digit value to avoid them.
const CSS_HEX = /:\s*[^;{}]*#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/
const JS_HEX = /['"`]#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|(?=[0-9a-fA-F]{0,3}[0-9])[0-9a-fA-F]{3,4})['"`]/

export function rawColourProblem(filePath: string, text: string): Deny | undefined {
  const path = norm(filePath)
  if (!STYLED_SOURCE.test(path) || EXEMPT.test(path)) return undefined
  const isStylesheet = /\.(?:css|scss|sass|less)$/.test(path)
  // Strip comments so documentation of a value doesn't count.
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
  const hit = isStylesheet ? CSS_HEX.test(code) : JS_HEX.test(code) || CSS_HEX.test(code.match(/`[^`]*`/g)?.join('\n') ?? '')
  if (!hit) return undefined
  return {
    deny:
      `cloudops-design-system: ${baseName(path)} uses a raw hex colour. Use the token for what the colour means ` +
      `(var(--verdigris) for action, var(--plum) for a human decision, var(--ok|--warn|--danger|--unknown) for status, ` +
      `var(--ink*) / var(--surface*) / var(--line*) for neutrals) so it follows the Day shift tokens and keeps its ` +
      `checked contrast. If no token fits, add one to the tokens file first (see the design-tokens skill).`,
  }
}

const failOpen = ($: any, e: any, next: any) => {
  $.ui.status('cloudops-design-system: the guard errored; call allowed')
  return next(e)
}

export const register: Register = on => {
  on('tool.call', { tool: 'Edit' }, ($, e, next) => rawColourProblem(e.file_path, e.new_string) ?? next(e)).catch(failOpen)
  on('tool.call', { tool: 'Write' }, ($, e, next) => rawColourProblem(e.file_path, e.content) ?? next(e)).catch(failOpen)
}
