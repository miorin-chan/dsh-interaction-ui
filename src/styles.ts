export const panelStyles: string = `
.diu-modal { --muted:var(--dsw-alias-label-tertiary); --sub:var(--dsw-alias-label-secondary); --hover:var(--dsw-alias-interactive-bg-hover); --panel:var(--dsw-specific-input-major); --ink:var(--dsw-alias-label-primary); position:fixed; inset:0; width:100%; height:100%; max-width:none; max-height:none; padding:0; margin:0; border:0; background:transparent; overflow:hidden; color:var(--ink); font:inherit; font-size:14px; user-select:text }
.diu-modal::backdrop { background:transparent }
.diu-modal[open]:not([data-phase=closing]) { background:var(--dsw-alias-bg-mask-1) }
.diu-modal button { border:0; cursor:pointer; font:inherit; color:inherit; padding:0; background:transparent; border-radius:6px }
.diu-modal button:disabled { cursor:default }
.diu-modal :focus-visible { outline:1px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-warn-primary)); outline-offset:-2px }
.diu-modal :is(h2,p,pre) { margin:0; padding:0 }
.diu-modal > div { display:flex; position:absolute; box-sizing:border-box; overflow:hidden; background:var(--panel); box-shadow:0 0 0 1px var(--dsw-alias-border-l1),var(--dsw-shadow-lv2) }
.diu-modal > .diu-panel { --pad:18px; flex-direction:column; border-radius:20px; overflow-y:auto }
.diu-panel header,.diu-source,.diu-panel footer { flex:none; display:flex; gap:8px; align-items:center; padding:0 var(--pad) }
.diu-panel header { padding-top:14px }
.diu-panel h2 { flex:1; font-family:inherit; font-size:16px; line-height:24px; font-weight:500; outline:none }
.diu-panel header button { width:28px; height:28px; display:grid; place-items:center; color:var(--sub) }
.diu-source { margin:2px 0 12px; color:var(--muted); font-size:13px; line-height:22px }
.diu-source button { display:flex; min-width:0; gap:4px; color:var(--sub); max-width:75% }
.diu-source bdi { display:block; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.diu-body { padding:0 var(--pad); min-height:0; overflow:auto; overscroll-behavior:contain; overflow-anchor:none; overflow-wrap:anywhere }
.diu-panel > header + .diu-body { margin-top:10px }
.diu-panel.short .diu-body { min-height:56px }
.diu-panel [role=alert] { flex:none; max-height:30%; overflow:auto; margin:6px var(--pad) 0; color:var(--dsw-alias-state-error-primary,var(--sub)); font-size:13px }
.diu-panel footer { padding-block:6px 10px; font-size:13px; color:var(--sub) }
.diu-panel footer button { min-height:30px }
.diu-panel.short header { padding-top:5px }
.diu-panel.short .diu-source { margin-block:0 4px }
.diu-panel.short footer { padding-block:0 4px }
.diu-actions { display:flex; flex:none; padding:5px; gap:6px; border-radius:16px; width:max-content }
.diu-panel > .diu-actions { width:auto; justify-content:flex-end; flex-wrap:wrap; padding:10px var(--pad) 14px }
.diu-actions.reverse { flex-direction:row-reverse }
.diu-actions button { min-height:36px; max-width:100%; padding:0 16px; line-height:22px; border-radius:11px; white-space:normal; overflow-wrap:anywhere; box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l3) }
.diu-actions button[data-primary] { background:var(--dsw-alias-button-primary-fill); color:var(--dsw-alias-label-primary-foreground); box-shadow:none }
@media (hover: hover) {
  .diu-panel button:hover,.diu-actions button:not(:disabled):hover { background:var(--hover) }
  .diu-source button:hover { color:var(--sub) }
  .diu-actions button[data-primary]:not(:disabled):hover { background:var(--dsw-alias-button-primary-hover) }
}
@media (prefers-reduced-motion:no-preference) {
  .diu-modal { transition:background-color 100ms ease-out }
  @starting-style { .diu-modal[open]:not([data-phase=closing]) { background:transparent } }
}
`
