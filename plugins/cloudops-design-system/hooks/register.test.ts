import { expect, test } from 'claude-code/testing'
import { rawColourProblem } from './register'

const allowAll = (on: any) => on('tool.call', () => ({ result: 'ran' as any, text: 'ran' }))
const blocked = (r: any) => typeof r.deny === 'string'

test('raw hex colours are blocked in components and stylesheets', () => {
  expect(rawColourProblem('D:/web/src/features/plans/PlanCard.tsx', "<div style={{ color: '#0a6b60' }} />")).toBeDefined()
  expect(rawColourProblem('D:/web/src/features/plans/PlanCard.tsx', 'const ok = "#1c5ea3"')).toBeDefined()
  expect(rawColourProblem('D:/web/src/features/plans/PlanCard.tsx', 'const short = "#0f0"')).toBeDefined()
  expect(rawColourProblem('D:/web/src/features/plans/plan.module.css', '.edge { border-left: 3px solid #6b2346; }')).toBeDefined()
  expect(rawColourProblem('D:/web/src/ui/Pill.tsx', 'const css = `color: #b2211a;`')).toBeDefined()
})

test('tokens, token files, anchors, comments and tests are allowed', () => {
  expect(rawColourProblem('D:/web/src/features/plans/PlanCard.tsx', "<div style={{ color: 'var(--verdigris)' }} />")).toBeUndefined()
  expect(rawColourProblem('D:/web/src/styles/tokens.css', ':root { --verdigris: #0a6b60; }')).toBeUndefined()
  expect(rawColourProblem('D:/web/src/styles/theme.ts', "export const plum = '#6b2346'")).toBeUndefined()
  expect(rawColourProblem('D:/web/src/App.tsx', '<a href="#add">Add</a> <a href="#faced">x</a>')).toBeUndefined()
  expect(rawColourProblem('D:/web/src/App.tsx', '// was #0a6b60 before tokens\nexport {}')).toBeUndefined()
  expect(rawColourProblem('D:/web/src/ui/Pill.test.tsx', "expect(c).toBe('#0a6b60')")).toBeUndefined()
  expect(rawColourProblem('D:/web/public/logo.svg', '<path fill="#0a6b60"/>')).toBeUndefined()
  expect(rawColourProblem('D:/web/src/a.module.css', '.x { color: var(--ink); } /* #fff */')).toBeUndefined()
})

test('the guard is wired on Write and Edit', async ($, on) => {
  allowAll(on)
  expect(blocked(await $.tool.call({ tool: 'Write', file_path: 'D:/web/src/X.tsx', content: "const c = '#ffffff'" } as any))).toBe(true)
  expect(blocked(await $.tool.call({ tool: 'Edit', file_path: 'D:/web/src/x.css', old_string: 'a', new_string: '.a { color: #fff }' } as any))).toBe(true)
  expect(blocked(await $.tool.call({ tool: 'Write', file_path: 'D:/web/src/X.tsx', content: "const c = 'var(--surface)'" } as any))).toBe(false)
})
