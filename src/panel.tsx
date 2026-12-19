import { useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { createMotion, type PanelTrigger } from './motion.js'
import { createClickGuard, createInputGuard, wrapFocus } from './input.js'
import { panelStyles } from './styles.js'

export type CloseReason = 'escape' | 'outside' | 'button'
export interface InteractionPanelProps {
  anchor: HTMLElement
  trigger?: PanelTrigger
  title: string
  closeLabel: string
  bodyLabel: string
  bodyRef?: Ref<HTMLDivElement>
  source?: ReactNode
  children: ReactNode
  footer?: ReactNode
  feedback?: ReactNode
  actions: ReactNode
  /** An independent bar with the first, safer action nearest the trigger. */
  layout?: 'inline' | 'detached-pair'
  phase: 'ready' | 'submitting' | 'expired' | 'closing'
  /** Only for callers whose submission lock survives unmounting the panel. */
  allowCloseWhileSubmitting?: boolean
  onRequestClose(reason: CloseReason): void
  onAfterClose(): void
  /** Return true when the caller handled focus, e.g. navigating away. */
  restoreFocus?(): boolean
}

export interface InteractionSourceProps {
  name: string
  workspace?: string
  label: string
  disabled?: boolean
  onOpen(): void
}

export function InteractionSource({ name, workspace, label, disabled, onOpen }: InteractionSourceProps) {
  return <div className="diu-source">
    <button type="button" title={label} disabled={disabled} onClick={onOpen}><bdi>{name}</bdi> ↗</button>
    {workspace && <><span>·</span><bdi>{workspace}</bdi></>}
  </div>
}

const keyboard = { detail: 0, clientX: 0, clientY: 0 }

/** Mount once per request, set phase to closing, then unmount in onAfterClose. */
export function InteractionPanel(props: InteractionPanelProps) {
  const { anchor, trigger = keyboard, phase, layout = 'inline' } = props
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const motion = useRef<ReturnType<typeof createMotion> | null>(null)
  const [opened, setOpened] = useState(false)
  const [input] = useState(createInputGuard)
  const [click] = useState(createClickGuard)
  const label = useId()
  const drawer = anchor.dataset.diuDrawer
  const detached = !drawer && layout === 'detached-pair'
  const closing = phase === 'closing'
  const busy = phase === 'submitting' || closing
  const locked = closing || (phase === 'submitting' && !props.allowCloseWhileSubmitting)
  const latest = useRef(props)
  useLayoutEffect(() => { latest.current = props })

  const { clientX, clientY, detail } = trigger
  useLayoutEffect(() => {
    const modal = dialog.current!
    const win = modal.ownerDocument.defaultView!
    const surface = panel.current!
    const actions = detached ? bar.current! : undefined
    modal.showModal()
    heading.current!.focus({ preventScroll: true })
    const fx = createMotion(anchor, { clientX, clientY, detail }, surface, actions)
    motion.current = fx
    fx.position()
    const observer = new win.ResizeObserver(fx.position)
    observer.observe(surface)
    if (drawer) observer.observe(anchor)
    if (actions) observer.observe(actions)
    win.addEventListener('resize', fx.position)
    void fx.play(false).then(() => {
      if (motion.current === fx && latest.current.phase !== 'closing') setOpened(true)
    })
    return () => {
      motion.current = null
      observer.disconnect()
      win.removeEventListener('resize', fx.position)
      fx.dispose()
      modal.close()
    }
  }, [anchor, clientX, clientY, detail, detached, drawer])

  useLayoutEffect(() => {
    // Disabling the focused action during submission can drop focus onto the document body.
    const modal = dialog.current!
    const focused = modal.ownerDocument.activeElement
    if (phase === 'expired' || (phase !== 'closing' && (!modal.contains(focused) || focused === modal
      || focused?.matches(':disabled') || focused?.closest('[inert]')))) {
      heading.current?.focus({ preventScroll: true })
    }
  }, [phase])

  useLayoutEffect(() => {
    const fx = motion.current
    if (!fx || !closing) return
    void fx.play(true).then(() => {
      if (motion.current !== fx || latest.current.phase !== 'closing') return
      dialog.current?.close()
      const { restoreFocus, onAfterClose } = latest.current
      onAfterClose()
      if (!restoreFocus?.() && anchor.isConnected) anchor.focus({ preventScroll: true })
    })
  }, [closing, anchor, clientX, clientY, detail, detached])

  function requestClose(reason: CloseReason) {
    if (!locked && !input.protectedInput(performance.now())) props.onRequestClose(reason)
  }
  const actions = <div ref={bar} className="diu-actions" inert={!opened || busy} aria-busy={phase === 'submitting'}>
    {props.actions}
  </div>
  return <dialog ref={dialog} aria-labelledby={label} className="diu-modal" data-phase={phase} data-drawer={drawer}
    onCancel={e => { e.preventDefault(); requestClose('escape') }}
    onCompositionStart={() => input.start()}
    onCompositionEnd={() => input.end(performance.now())}
    onKeyUp={e => e.stopPropagation()}
    onKeyDown={e => {
      e.stopPropagation()
      if (e.defaultPrevented) return
      const target = e.target as HTMLElement
      const editing = target.isContentEditable || target.matches('textarea,input:not([type=checkbox],[type=radio],[type=button],[type=submit])')
      const action = input.key(e.nativeEvent, editing, performance.now())
      if (action === 'native') return
      if (action === 'tab' && !wrapFocus(e.currentTarget, e.shiftKey)) return
      e.preventDefault()
      if (action === 'close') requestClose('escape')
    }}
    onPointerDownCapture={e => click.press(!locked && (opened || e.target === e.currentTarget) ? e.target : null)}
    onPointerCancel={() => click.press(null)}
    onClickCapture={e => {
      const near = detached && !!motion.current?.insideOrigin(e.clientX, e.clientY)
      const confirming = input.protectedInput(performance.now()) && bar.current?.contains(e.target as Node)
      const blocked = busy && (locked || (e.target !== e.currentTarget && !(e.target as Element).closest('.diu-panel > header button')))
      if (!click.accept(e.target, e.detail, near) || blocked || confirming) {
        e.preventDefault()
        e.stopPropagation()
      }
    }}
    onClick={e => {
      e.stopPropagation()
      if (e.target === e.currentTarget) requestClose('outside')
    }}>
    <style>{panelStyles}</style>
    <div ref={panel} className="diu-panel">
      <header>
        <h2 id={label} ref={heading} tabIndex={-1}>{props.title}</h2>
        <button type="button" aria-label={props.closeLabel} disabled={locked} onClick={() => requestClose('button')}>
          <svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16"><path d="M4 4 12 12M12 4 4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
      </header>
      {props.source}
      <div className="diu-body" ref={props.bodyRef} tabIndex={0} role="group" aria-label={props.bodyLabel}>
        {props.children}
      </div>
      {props.feedback != null && <p role="alert">{props.feedback}</p>}
      {props.footer != null && props.footer !== false && <footer>{props.footer}</footer>}
      {!detached && actions}
    </div>
    {detached && actions}
  </dialog>
}
