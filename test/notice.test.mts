import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ComposerNotice } from '../dist/notice.js'

test('ordinary prompts opt into the theme color without changing approval notices', () => {
  const notice = (tone?: 'brand' | 'warn') => ComposerNotice({
    label: 'Prompt', summary: 'Example', expanded: false, tone, onToggle() {},
  }).props.children[1].props.style.color
  assert.equal(notice('brand'), 'var(--dsw-alias-brand-primary)')
  assert.equal(notice(), 'var(--dsw-alias-state-warn-primary)')
  assert.equal(notice('warn'), notice())
})
