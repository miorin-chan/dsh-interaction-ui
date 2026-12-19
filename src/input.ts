type Key = Pick<KeyboardEvent, 'key' | 'keyCode' | 'isComposing' | 'repeat' | 'metaKey' | 'altKey' | 'ctrlKey'>

/** Native IME confirmation may be followed by an unmarked key or a dialog cancel. */
export function createInputGuard() {
  let composing = false
  let until = -Infinity
  function end(now: number) { composing = false; until = now + 80 }
  function protectedInput(now: number) { return composing || now < until }
  return {
    start() { composing = true }, end, protectedInput,
    key(event: Key, editing: boolean, now: number) {
      if (event.isComposing || event.keyCode === 229 || composing) {
        until = now + 80
        if (!editing && (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape')) return 'block'
        return 'native'
      }
      const modified = event.metaKey || event.altKey || event.ctrlKey
      if (event.key === 'Escape') return modified || event.repeat || protectedInput(now) ? 'block' : 'close'
      if (event.key === 'Tab' && !modified) return 'tab'
      if (event.key === 'Enter' || event.key === ' ') {
        if (protectedInput(now) && (event.key === 'Enter' || !editing)) return 'block'
        if (!editing && (modified || event.repeat)) return 'block'
      }
      return 'native'
    },
  }
}

/** Require a fresh pointer down on the same control. Keyboard and assistive clicks have no pointer down. */
export function createClickGuard() {
  let pressed: EventTarget | null = null
  return {
    press(target: EventTarget | null) { pressed = target },
    accept(target: EventTarget, detail: number, nearOrigin: boolean) {
      const start = pressed
      pressed = null
      return detail === 0 || (!nearOrigin && target === start)
    },
  }
}

export function focusBoundary<T>(targets: readonly T[], current: T | null, backwards: boolean) {
  if (!targets.length) return
  const index = current === null ? -1 : targets.indexOf(current)
  // The heading has tabindex=-1. Never make a primary action the first keyboard stop.
  if (index === -1) return targets[0]
  if (backwards && index === 0) return targets.at(-1)
  if (!backwards && index === targets.length - 1) return targets[0]
}

/** Let the browser handle movement inside the dialog, including radio group traversal. */
export function wrapFocus(dialog: HTMLDialogElement, backwards: boolean) {
  const targets = Array.from(dialog.querySelectorAll<HTMLElement>(
    'button,a[href],input,textarea,select,summary,[contenteditable],[tabindex]',
  )).filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert],[hidden]')
    && el.getClientRects().length > 0 && el.ownerDocument.defaultView!.getComputedStyle(el).visibility === 'visible')
  const target = focusBoundary<Element>(targets, dialog.ownerDocument.activeElement, backwards)
  if (!(target instanceof dialog.ownerDocument.defaultView!.HTMLElement)) return false
  target.focus()
  return true
}
