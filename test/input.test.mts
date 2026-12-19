import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createClickGuard, createInputGuard, focusBoundary } from '../dist/input.js'

const key = (key: string, flags = {}) => ({
  key, keyCode: 0, repeat: false, isComposing: false,
  metaKey: false, ctrlKey: false, altKey: false, ...flags,
})

test('IME confirmation stays native inside editors and cannot trigger a decision or close', () => {
  const guard = createInputGuard()
  guard.start()
  for (const value of ['Enter', ' ', 'Escape']) {
    assert.equal(guard.key(key(value), true, 500), 'native')
    assert.equal(guard.key(key(value), false, 500), 'block')
  }
  guard.end(520)
  assert.equal(guard.key(key('Escape'), false, 599), 'block')
  assert.equal(guard.key(key('Enter'), false, 599), 'block')
  assert.equal(guard.key(key(' '), true, 599), 'native')
  assert.equal(guard.key(key('Escape'), false, 600), 'close')
  assert.equal(guard.key(key('Escape', { keyCode: 229 }), true, 700), 'native')
  assert.equal(guard.protectedInput(701), true)
  assert.equal(guard.protectedInput(781), false)
  assert.equal(guard.key(key('Enter', { isComposing: true }), false, 800), 'block')
})

test('repeated and modified keys do not operate buttons or close the dialog', () => {
  const guard = createInputGuard()
  for (const flags of [{ repeat: true }, { ctrlKey: true }, { metaKey: true }, { altKey: true }]) {
    for (const name of ['Enter', ' ', 'Escape']) assert.equal(guard.key(key(name, flags), false, 1), 'block')
    assert.equal(guard.key(key(' ', flags), true, 1), 'native')
  }
  assert.equal(guard.key(key('Tab'), true, 1), 'tab')
  assert.equal(guard.key(key('Tab', { ctrlKey: true }), true, 1), 'native')
  assert.equal(guard.key(key('Enter'), false, 1), 'native')
})

test('the focus loop wraps only at boundaries and leaves internal navigation native', () => {
  const controls = ['close', 'text', 'choices', 'submit']
  assert.equal(focusBoundary(controls, 'heading', true), 'close')
  assert.equal(focusBoundary(controls, 'heading', false), 'close')
  assert.equal(focusBoundary(controls, null, true), 'close')
  assert.equal(focusBoundary(controls, 'close', true), 'submit')
  assert.equal(focusBoundary(controls, 'submit', false), 'close')
  assert.equal(focusBoundary(controls, 'text', true), undefined)
  assert.equal(focusBoundary(controls, 'choices', false), undefined)
  assert.equal(focusBoundary([], null, false), undefined)
})

test('guard rejects drag-through, repeated and origin clicks but allows a fresh press or keyboard click', () => {
  const click = createClickGuard()
  const a = new EventTarget(), b = new EventTarget()
  assert.equal(click.accept(a, 1, false), false)
  click.press(a)
  assert.equal(click.accept(b, 1, false), false)
  click.press(a)
  assert.equal(click.accept(a, 2, true), false)
  click.press(a)
  assert.equal(click.accept(a, 1, false), true)
  assert.equal(click.accept(a, 1, false), false)
  click.press(a)
  click.press(null)
  assert.equal(click.accept(a, 1, false), false)
  assert.equal(click.accept(b, 0, true), true)
})
