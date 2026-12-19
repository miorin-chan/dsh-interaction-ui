type Point = { x: number, y: number }
type Size = { width: number, height: number }
export type PanelTrigger = { clientX: number, clientY: number, detail: number }

const edge = 10
const safeRadius = 22
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

// A detached pair keeps its first (safe) action nearer the trigger, even with long labels.
export function needsStack(width: number, x: number, barWidth: number, firstWidth: number) {
  return barWidth > width - 2 * edge || barWidth - firstWidth > Math.max(x, width - x) - edge
}

/** Compute the available space before measuring the details at their final width. */
export function placeReview(view: Size, origin: Point, bar: Size, stacked = false) {
  const right = view.width - edge
  const bottom = view.height - edge
  const x = clamp(origin.x, edge, right)
  const y = clamp(origin.y, edge, bottom)
  const gap = view.width < 768 ? 26 : 24
  const reverse = right - x < bar.width + safeRadius && x - edge > right - x
  const barX = clamp(reverse ? x - gap - bar.width : x + gap, edge, right - bar.width)
  const tight = stacked || (reverse ? x - barX - bar.width : barX - x) < safeRadius
  const barAbove = tight && (y + 24 + bar.height > bottom || y < view.height / 2 && y >= edge + 24 + bar.height)
  const barY = tight ? (barAbove ? y - 24 - bar.height : y + 24) : clamp(y - bar.height / 2, edge, bottom - bar.height)

  const upper = Math.min(barY - 8, y - 28)
  const lower = Math.max(barY + bar.height + 8, y + 28)
  const above = upper - edge
  const below = bottom - lower
  const besideRight = Math.max(x + 24, barX + bar.width + 10)
  const besideLeftEnd = Math.min(x - 24, barX - 10)
  const shortVertical = Math.max(above, below) < 222
  const sideRight = shortVertical && right - besideRight >= 290
  const sideLeft = shortVertical && !sideRight && besideLeftEnd - edge >= 290
  const side = sideRight || sideLeft
  const down = !side && above < 220 && below > above
  const width = sideRight ? Math.min(452, right - besideRight)
    : sideLeft ? Math.min(452, besideLeftEnd - edge)
    : Math.min(452, right - edge)
  const clusterCenter = (x + barX + bar.width / 2) / 2
  const left = sideRight ? besideRight
    : sideLeft ? besideLeftEnd - width
    : clamp(clusterCenter - width / 2, edge, right - width)
  const maxHeight = Math.max(0, side ? bottom - edge : down ? below : above)
  return {
    actions: { left: barX, top: barY, reverse, tight, columnReverse: stacked && barAbove },
    panel: {
      left, width, maxHeight, down,
      top: (height: number) => side ? clamp(y - height + bar.height / 2, edge, bottom - height)
        : down ? lower : upper - height,
    },
  }
}

/** Integrated forms follow the trigger and use the full short viewport when neither side fits. */
export function placeForm(view: Size, origin: Point) {
  const width = Math.max(0, Math.min(452, view.width - 2 * edge))
  const available = Math.max(0, view.height - 2 * edge)
  const y = clamp(origin.y, edge, view.height - edge)
  const above = y - edge - 28
  const below = view.height - edge - y - 28
  const down = below > above
  const full = Math.max(above, below) < 280
  return {
    width, down, left: clamp(origin.x - width / 2, edge, view.width - edge - width),
    maxHeight: full ? available : Math.max(above, below),
    top: (height: number) => full ? edge + (available - height) / 2 : down ? y + 28 : y - 28 - height,
  }
}

/** Keep the entire launch strip clear of decisions, including in a split workspace. */
export function placeDrawer(view: Size, row: Pick<DOMRect, 'left' | 'top' | 'width'>) {
  const width = Math.max(0, Math.min(Math.max(280, row.width), view.width - edge * 2))
  const bottom = clamp(row.top - 4, edge, view.height - edge)
  return {
    width, down: false, left: clamp(row.left + (row.width - width) / 2, edge, view.width - edge - width),
    maxHeight: Math.max(0, bottom - edge), top: (height: number) => bottom - height,
  }
}

export function createMotion(row: HTMLElement, event: PanelTrigger, panel: HTMLElement, actions?: HTMLElement) {
  const doc = panel.ownerDocument
  const win = doc.defaultView!
  const start = row.getBoundingClientRect()
  const drawer = !!row.dataset?.diuDrawer && !actions
  let drawerRect: Pick<DOMRect, 'left' | 'top' | 'width'> = start
  const pointer = event.detail > 0
  const dx = pointer ? event.clientX - start.left : start.width / 2
  const dy = pointer ? event.clientY - start.top : start.height / 2
  let origin = { x: start.left + dx, y: start.top + dy }
  let down = false
  let reverse = false
  let disposed = false
  const animations = new Map<HTMLElement, Animation>()

  function positionPair(actions: HTMLElement, rect: DOMRect, view: Size) {
    actions.style.flexDirection = ''
    actions.style.maxWidth = ''
    const first = actions.firstElementChild as HTMLElement | null
    const stacked = needsStack(view.width, origin.x, actions.offsetWidth, first?.offsetWidth ?? actions.offsetWidth)
    if (stacked) {
      actions.style.maxWidth = `${view.width - 2 * edge}px`
      actions.style.flexDirection = 'column'
    }
    const width = actions.offsetWidth
    const layout = placeReview(view, origin, { width, height: actions.offsetHeight }, stacked)
    const bar = layout.actions
    reverse = bar.reverse
    actions.classList.toggle('reverse', reverse)
    if (bar.columnReverse) actions.style.flexDirection = 'column-reverse'
    actions.style.left = `${bar.left}px`
    actions.style.top = `${bar.top}px`
    const cut = reverse ? rect.right - bar.left - width : bar.left - rect.left
    const fade = bar.tight || cut >= rect.width + 8 ? 'none'
      : `linear-gradient(to ${reverse ? 'left' : 'right'}, black ${cut - 30}px, transparent ${cut - 4}px)`
    row.style.setProperty('--fade', fade)
    return layout.panel
  }

  function position() {
    if (disposed) return
    const rect = row.getBoundingClientRect()
    if (rect.width && rect.height) {
      origin = {
        x: rect.left + (pointer ? clamp(dx, 0, rect.width) : rect.width / 2),
        y: rect.top + (pointer ? clamp(dy, 0, rect.height) : rect.height / 2),
      }
    }
    const view = { width: doc.documentElement.clientWidth, height: doc.documentElement.clientHeight }
    // Hover and arrival move the button. The composer slot itself stays still.
    if (drawer && row.parentElement && rect.width) {
      drawerRect = { left: rect.left, width: rect.width, top: row.parentElement.getBoundingClientRect().top + row.offsetTop }
    }
    const detail = actions ? positionPair(actions, rect, view)
      : drawer ? placeDrawer(view, drawerRect)
      : placeForm(view, origin)
    down = detail.down
    panel.classList.toggle('short', detail.maxHeight < 212)
    panel.style.left = `${detail.left}px`
    panel.style.width = `${detail.width}px`
    panel.style.maxHeight = `${detail.maxHeight}px`
    panel.style.top = `${detail.top(panel.offsetHeight)}px`
  }

  function cancel() {
    for (const animation of animations.values()) animation.cancel()
    animations.clear()
  }

  async function play(closing: boolean) {
    if (disposed || (!drawer && !pointer) || doc.hidden || !panel.animate || win.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cancel()
      return
    }
    const options: KeyframeAnimationOptions = closing
      ? { duration: drawer ? 200 : 110, easing: 'cubic-bezier(.34,0,.36,1)', fill: 'forwards' }
      : { duration: drawer ? 280 : 140, easing: 'cubic-bezier(.18,.79,.22,1)' }
    function slide(el: HTMLElement, transform: string, clip: string) {
      const folded = { transform, clipPath: `inset(${clip} round 16px)`, opacity: 0 }
      const full: Keyframe = { transform: 'translate(0px, 0px)', clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1 }
      const previous = animations.get(el)
      // Sample before cancelling so a dismissal during opening reverses from the visible frame.
      if (previous && previous.playState !== 'finished') {
        const style = win.getComputedStyle(el)
        full.transform = style.transform
        full.opacity = style.opacity
        if (style.clipPath !== 'none') full.clipPath = style.clipPath
      }
      previous?.cancel()
      const hold = { opacity: full.opacity, offset: .58 }
      const animation = el.animate(closing ? [full, hold, folded] : [folded, full], options)
      animations.set(el, animation)
      return animation.finished
    }
    await Promise.allSettled([
      drawer ? slide(panel, 'translateY(100%)', '0% 0% 100% 0%')
        : slide(panel, `translateY(${down ? -24 : 24}px)`, down ? '0% 0% 90% 0%' : '90% 0% 0% 0%'),
      actions && slide(actions, `translateX(${reverse ? 16 : -16}px)`, reverse ? '0% 0% 0% 93%' : '0% 93% 0% 0%'),
    ])
  }

  function dispose() {
    if (disposed) return
    disposed = true
    cancel()
    if (actions) row.style.removeProperty('--fade')
    panel.classList.remove('short')
    actions?.classList.remove('reverse')
    for (const key of ['top', 'left', 'width', 'max-height']) panel.style.removeProperty(key)
    for (const key of ['top', 'left', 'max-width', 'flex-direction']) actions?.style.removeProperty(key)
  }

  return {
    position, play, dispose,
    insideOrigin: (x: number, y: number) => Math.hypot(x - origin.x, y - origin.y) <= safeRadius,
  }
}
