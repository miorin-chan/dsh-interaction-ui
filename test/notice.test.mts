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

test('collapsing a native card reverses its animation once and never revives a removed request', async () => {
  for (const connected of [true, false]) {
    let plays = 0
    const done = Promise.withResolvers<void>()
    const reveal = { animationName: 'diu-reveal', playbackRate: 1, play() { plays++ }, finished: done.promise }
    const card = { inert: false, isConnected: true, getAnimations: () => [reveal] }
    const button = { nextElementSibling: card, isConnected: true }
    const calls: boolean[] = []
    const click = ComposerNotice({ label: 'Close', summary: 'Review', expanded: true,
      onToggle: open => calls.push(open), children: 'Content' }).props.children[1].props.onClick
    click({ currentTarget: button })
    click({ currentTarget: button })
    assert.equal(plays, 1)
    assert.ok(reveal.playbackRate < 0 && card.inert)
    assert.deepEqual(calls, [])
    card.isConnected = connected
    done.resolve()
    await done.promise
    assert.deepEqual(calls, connected ? [false] : [])
  }
})

test('a native card without motion collapses immediately', () => {
  const calls: boolean[] = []
  const click = ComposerNotice({ label: 'Close', summary: 'Review', expanded: true,
    onToggle: open => calls.push(open), children: 'Content' }).props.children[1].props.onClick
  click({ currentTarget: { nextElementSibling: { getAnimations: () => [] } } })
  assert.deepEqual(calls, [false])
})
