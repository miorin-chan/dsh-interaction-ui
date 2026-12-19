import type { ReactNode } from 'react'

export interface ComposerNoticeProps {
  label: string
  summary: string
  expanded: boolean
  tone?: 'brand' | 'warn'
  /** Omit for a passive status while the host is withdrawing a resolved request. */
  onToggle?(expanded: boolean, anchor: HTMLButtonElement): void
  children?: ReactNode
}

/** Render directly in the elected conversation.composer slot. Never move or focus the editor. */
export function ComposerNotice({ label, summary, expanded, tone = 'warn', onToggle, children }: ComposerNoticeProps) {
  return <div className="diu-notice">
    <style>{`
      [data-slot="conversation.composer"]:has(> .diu-notice) > :has([data-slot="conversation.composer.bar"]) { display:contents!important }
      .diu-notice { text-align:center; font:inherit }
      .diu-notice > button { cursor:pointer; font:inherit; font-size:12px; background:none; border:0; padding:2px 8px; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
      .diu-notice > button:hover { text-decoration:underline }
      .diu-notice .diu-tag { background:color-mix(in srgb,currentColor 10%,transparent); border-radius:4px; padding:0 5px; font-weight:500 }
      .diu-notice > div { text-align:start }
    `}</style>
    {onToggle ? <button type="button" aria-expanded={expanded} title={summary}
      style={{ color: tone === 'brand' ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-state-warn-primary)' }}
      onClick={e => onToggle(!expanded, e.currentTarget)}>
      {tone === 'brand' ? <span className="diu-tag">{label}</span> : label} · <bdi>{summary}</bdi> <span aria-hidden="true">{expanded ? '▴' : '▾'}</span>
    </button> : <small role="status">{label}</small>}
    {expanded && children != null && <div>{children}</div>}
  </div>
}
