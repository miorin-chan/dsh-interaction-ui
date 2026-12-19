import type { ReactNode } from 'react'
import { noticeStyles } from './styles.js'

export interface ComposerNoticeProps {
  label: string
  summary: string
  expanded: boolean
  tone?: 'brand' | 'warn'
  /** Omit for a passive status while the host is withdrawing a resolved request. */
  onToggle?(expanded: boolean, anchor: HTMLButtonElement): void
  children?: ReactNode
}

// The host can withdraw a request and its entire slot in one commit. Only the painted
// strip survives briefly, isolated from the editor and without a live request handler.
function trackStrip(button: HTMLButtonElement) {
  return () => {
    const doc = button.ownerDocument
    const win = doc.defaultView
    if (!win || doc.hidden || !button.animate || win.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = button.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const parent = button.parentElement!
    const ink = win.getComputedStyle(button)
    const strip = button.cloneNode(true) as HTMLButtonElement
    strip.disabled = true
    Object.assign(strip.style, { width: '100%', margin: 0, animation: 'none', color: ink.color, font: ink.font,
      background: ink.background, opacity: ink.opacity })
    queueMicrotask(() => {
      if (button.isConnected || !doc.body || parent.isConnected) return
      const frame = doc.createElement('div')
      frame.inert = true
      frame.setAttribute('aria-hidden', 'true')
      Object.assign(frame.style, { position: 'fixed', overflow: 'hidden', pointerEvents: 'none', zIndex: 9,
        left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` })
      const shell = doc.createElement('div')
      shell.className = 'diu-notice'
      shell.style.padding = '0'
      shell.append(strip)
      const style = doc.createElement('style')
      style.textContent = noticeStyles
      frame.attachShadow({ mode: 'closed' }).append(style, shell)
      doc.body.append(frame)
      const exit = strip.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100%)', opacity: 0 }],
        { duration: 180, easing: 'cubic-bezier(.35,0,.55,1)' })
      exit.finished.then(() => frame.remove(), () => frame.remove())
    })
  }
}

// Reverse the native card's entry from the current frame, including a rapid second click.
function collapseNative(button: HTMLButtonElement, toggle: NonNullable<ComposerNoticeProps['onToggle']>) {
  const card = button.nextElementSibling as HTMLElement | null
  if (card?.inert) return
  const reveal = card?.getAnimations?.().find(a => 'animationName' in a && a.animationName === 'diu-reveal')
  if (!card || !reveal) return toggle(false, button)
  card.inert = true
  reveal.playbackRate = -1.4
  reveal.play()
  const finish = () => { if (card.isConnected && button.isConnected) toggle(false, button) }
  reveal.finished.then(finish, finish)
}

/** Render directly in the elected conversation.composer slot. Never move or focus the editor. */
export function ComposerNotice({ label, summary, expanded, tone = 'warn', onToggle, children }: ComposerNoticeProps) {
  return <div className="diu-notice">
    <style>{noticeStyles}</style>
    {onToggle ? <button type="button" aria-expanded={expanded} title={summary} data-diu-drawer={tone} ref={trackStrip}
      style={{ color: tone === 'brand' ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-state-warn-primary)' }}
      onClick={e => expanded ? collapseNative(e.currentTarget, onToggle) : onToggle(true, e.currentTarget)}>
      <span className="diu-tag">{label}</span>
      <bdi>{summary}</bdi>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path d="m4.5 11 4.5-4.5 4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button> : <small role="status">{label}</small>}
    {expanded && children != null && children !== false && <div className="diu-native">{children}</div>}
  </div>
}
