export const noticeStyles: string = `
[data-slot="conversation.composer"]:has(> .diu-notice) > :has([data-slot="conversation.composer.bar"]) { display:contents!important }
.diu-notice { display:flex; position:relative; flex:none; flex-direction:column; align-items:center; min-width:0; font:inherit; overflow:clip; padding-top:6px }
.diu-notice > button {
  --tint:color-mix(in srgb,currentColor 8%,var(--dsw-specific-input-major));
  position:relative; display:flex; gap:10px; align-items:center; box-sizing:border-box; flex:none;
  width:min(452px,100% - 2 * var(--dsh-composer-side-clearance,16px)); min-height:46px; margin:0 auto -5px;
  padding:12px 15px 12px; border:1px solid color-mix(in srgb,currentColor 26%,transparent); border-bottom:0;
  border-radius:18px 18px 0 0; cursor:pointer; font:inherit; font-size:13px; line-height:22px; text-align:start;
  background:linear-gradient(var(--tint),var(--dsw-specific-input-major) 125%);
  box-shadow:0 -2px 12px -5px color-mix(in srgb,currentColor 30%,transparent);
}
.diu-notice > button[aria-expanded=false]::before {
  content:''; position:absolute; top:5px; left:calc(50% - 15px); width:30px; height:3px; background:currentColor; opacity:.42; border-radius:4px;
}
.diu-notice > button:focus-visible { outline:2px solid currentColor; outline-offset:-3px }
.diu-notice .diu-tag,.diu-notice bdi { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.diu-notice .diu-tag { flex:none; max-width:48%; font-size:12px; font-weight:600; background:color-mix(in srgb,currentColor 12%,transparent); padding:0 8px; border-radius:7px; color:color-mix(in srgb,currentColor 76%,var(--dsw-alias-label-primary)) }
.diu-notice bdi { flex:1; font-weight:500; color:var(--dsw-alias-label-primary) }
.diu-notice svg { flex:none }
.diu-notice [aria-expanded=true] svg { rotate:180deg }
.diu-notice > small { font-size:12px; color:var(--dsw-alias-label-secondary) }
.diu-notice:has(> .diu-native) { z-index:1; overflow:visible; clip-path:inset(-100dvh 0 0) }
.diu-notice > .diu-native {
  position:absolute; bottom:100%; width:min(100%,484px + 2 * var(--dsh-composer-side-clearance,16px));
  max-height:min(70dvh,100dvh - 64px); overflow:auto; overscroll-behavior:contain;
}
@media (hover:hover) {
  .diu-notice > button[aria-expanded=false]:hover { --tint:color-mix(in srgb,currentColor 14%,var(--dsw-specific-input-major)) }
}
@media (prefers-reduced-motion:no-preference) {
  @keyframes diu-arrive { from { transform:translateY(100%); opacity:0 } 67% { transform:translateY(-3px); opacity:1 } to { transform:translateY(0) } }
  .diu-notice > button { animation:diu-arrive 390ms cubic-bezier(.2,.72,.25,1); transition:translate 160ms ease-out }
  .diu-notice svg { transition:rotate 180ms ease }
  .diu-notice > .diu-native { animation:diu-reveal 260ms cubic-bezier(.2,.8,.2,1) both }
  @keyframes diu-reveal { from { transform:translateY(100%); opacity:0; clip-path:inset(0 0 100% 0) } to { transform:none; opacity:1; clip-path:inset(0) } }
  @media (hover:hover) { .diu-notice > button[aria-expanded=false]:hover { translate:0 -3px } }
}
`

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
.diu-modal[data-drawer] { --accent:var(--dsw-alias-state-warn-primary) }
.diu-modal[data-drawer=brand] { --accent:var(--dsw-alias-brand-primary) }
.diu-modal[data-drawer] > .diu-panel { border-radius:18px 18px 12px 12px; background:linear-gradient(color-mix(in srgb,var(--accent) 8%,transparent),transparent 68px),var(--panel) }
.diu-modal[data-drawer] .diu-panel::before { content:''; position:absolute; top:5px; left:calc(50% - 15px); width:30px; height:3px; background:var(--accent); opacity:.42; border-radius:4px }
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
