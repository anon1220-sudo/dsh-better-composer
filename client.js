window.__ModuleLoader__.load({
  id: 'dsh-better-composer',
  factory(require) {
    const React = require('react');
    const { createPortal } = require('react-dom');
    const { createElement: h, useId, useLayoutEffect, useRef, useState } = React;
    const NS = 'dsh-better-composer';
    const LEFT = 'conversation.input.left';
    const words = {
      zh: { tools: '工具', plan: '计划中', actions: '对话工具', close: '关闭工具菜单', empty: '暂无可用工具', prev:'向左翻页', next:'向右翻页', hint:'滚动鼠标滚轮可左右浏览工具' },
      en: { tools: 'Tools', plan: 'Planning', actions: 'Conversation tools', close: 'Close tools', empty: 'No tools available', prev:'Scroll left', next:'Scroll right', hint:'Use the mouse wheel to browse tools horizontally' },
    };
    const css = `
      [data-bc-folded] { display:none !important }
      [data-composer-card]:has(.bc-tools) + [data-composer-dock] { flex-wrap:wrap; row-gap:3px; column-gap:10px }
      /* The quota shares one React fragment with voice, activity and speed. */
      .bc-quota-seat, [data-bc-quota-inline], [data-bc-quota-inline] > [data-slot-item] { display:contents !important }
      [data-bc-quota-inline] > [data-slot-item] > :not(.codexComposerQuota,.codexQuotaPopover,style,template) { display:none !important }
      .bc-quota-seat .codexComposerQuota {
        height:30px; padding:0 7px; margin-inline-start:4px; border-radius:9px; max-width:clamp(88px,20cqi,200px);
        font-size:12px; line-height:18px; font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
      }
      .bc-quota-seat .codexQuotaCompactWindow { min-width:0; max-width:100% }
      .bc-quota-seat .codexComposerQuota:not([data-unavailable],[data-warning]):not(:hover,[aria-expanded=true]) { background:var(--bc-soft) }
      @container (width < 440px) {
        .bc-tools:has(.bc-quota-seat .codexComposerQuota) { flex:0 1 auto; min-width:0 }
        .bc-quota-seat .codexComposerQuota { flex:0 1 auto; min-width:4ch; max-width:76px; padding:0 2px; margin-left:2px; font-size:11px; overflow:hidden; text-overflow:ellipsis }
        .bc-quota-seat .codexQuotaCompactWindow { max-width:100%; gap:3px }
      }
      .bc-bin [data-bc-quota-menu] > [data-slot-item] > .codexComposerQuota { display:none !important }
      .bc-tools {
        --bc-ink:var(--dsw-alias-label-primary); --bc-muted:var(--dsw-alias-label-secondary);
        --bc-accent:var(--dsw-alias-brand-primary); --bc-stroke:var(--dsw-alias-border-l2);
        --bc-soft:color-mix(in srgb,var(--bc-ink) 5%,transparent);
        --bc-hover:var(--dsw-alias-interactive-bg-hover,color-mix(in srgb,var(--bc-ink) 9%,transparent));
        --bc-selected:color-mix(in srgb,var(--bc-accent) 12%,transparent);
        --bc-ease:cubic-bezier(.2,.8,.25,1);
        position:relative; display:flex; align-items:center; flex:none; color:var(--bc-ink);
      }
      .bc-trigger,.bc-close,.bc-page { color:var(--dsw-alias-label-secondary); background:transparent; border:0; cursor:pointer; font:inherit; font-size:13px; line-height:18px; display:inline-flex; align-items:center; justify-content:center; gap:4px; padding:0 8px; height:30px; border-radius:9px; white-space:nowrap; flex:none }
      .bc-trigger { font-weight:500 }
      .bc-trigger:hover,.bc-close:hover,.bc-page:not([aria-disabled=true]):hover { background:var(--bc-hover); color:var(--bc-ink) }
      .bc-trigger[aria-expanded=true],.bc-page:not([aria-disabled=true]):active,.bc-close:active { background:var(--bc-selected); color:var(--bc-ink) }
      .bc-trigger:focus-visible,.bc-close:focus-visible,.bc-page:focus-visible,.bc-quota-seat .codexComposerQuota:focus-visible { outline:2px solid var(--bc-ink); outline-offset:-2px }
      .bc-trigger[aria-expanded=true] svg { transform:rotate(180deg) }
      .bc-plan { font-size:12px; border-radius:5px; padding:0 4px; background:var(--bc-selected); color:var(--bc-ink) }
      .bc-panel {
        box-sizing:border-box; position:absolute; z-index:100; padding:7px; resize:none;
        display:flex; align-items:flex-start; gap:3px;
        border:1px solid var(--dsw-alias-border-l2);
        border-radius:18px; box-shadow:var(--dsw-elevation-soft,0 8px 28px #0002); overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain;
        overflow-wrap:anywhere; scroll-padding-block:8px; --bc-hit:44px;
        scrollbar-width:thin; font-size:13px; line-height:20px; color:var(--dsw-alias-label-primary); text-align:start; white-space:normal;
      }
      /* Readable glass: every glass surface, including plugin cards, uses one dense frosted material. */
      .bc-panel, .dshpf-pop {
        background:var(--dsw-alias-bg-base) !important;
      }
      @supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))) and (background:color-mix(in srgb, transparent, currentColor)) {
        @media not (prefers-reduced-transparency:reduce) {
          .bc-panel, .dshpf-pop {
            --bc-tint:color-mix(in srgb, var(--dsw-alias-bg-base) 96%, var(--dsw-alias-brand-primary));
            background:linear-gradient(145deg,color-mix(in srgb,var(--bc-tint) 98%,transparent),color-mix(in srgb,var(--bc-tint) 95%,transparent)) !important;
            -webkit-backdrop-filter:blur(22px) saturate(125%);
            backdrop-filter:blur(22px) saturate(125%);
            border-color:color-mix(in srgb,var(--dsw-alias-label-primary) 14%, transparent) !important;
            box-shadow:inset 0 1px 0 color-mix(in srgb,var(--dsw-alias-bg-layer-1) 70%, transparent),
              0 10px 30px color-mix(in srgb,var(--dsw-alias-label-primary) 11%, transparent), var(--dsw-elevation-soft,0 2px 6px #0001) !important;
          }
        }
      }
      @keyframes bc-tools-enter {
        from { opacity:0; transform:translateY(var(--bc-slide)) }
        to { opacity:1; transform:translateY(0) }
      }
      @media (prefers-reduced-motion:no-preference) {
        .bc-panel { animation:bc-tools-enter 175ms var(--bc-ease) }
        .bc-trigger svg,.bc-page svg,.bc-close svg { transition:transform 160ms var(--bc-ease) }
        .bc-trigger,.bc-close,.bc-page,.bc-quota-seat .codexComposerQuota { transition:background-color 130ms ease,color 130ms ease,opacity 130ms ease }
        .bc-page:not([aria-disabled=true]):hover svg { transform:translateX(var(--bc-nudge)) }
        .bc-page:not([aria-disabled=true]):active svg,.bc-close:active svg { transform:scale(.86) }
      }
      .bc-close,.bc-page { position:sticky; top:3px; width:clamp(30px,5vw,40px); height:var(--bc-hit); padding:0; margin-top:3px }
      .bc-page { --bc-nudge:-2px; background:var(--bc-soft); color:var(--bc-ink) }
      .bc-bin ~ .bc-page { --bc-nudge:2px }
      .bc-page[aria-disabled=true] { color:var(--bc-muted); background:transparent; cursor:default }
      .bc-page[aria-disabled=true] svg { opacity:.45 }
      .bc-close::before { content:''; position:absolute; inset-inline-start:-2px; top:25%; height:50%; width:1px; background:var(--bc-stroke) }
      .bc-panel[data-bc-fit]:not(:has(.bc-page:focus)) .bc-page { display:none }
      @media (pointer:coarse) {
        .bc-close,.bc-page { width:var(--bc-hit) }
        .bc-trigger,.bc-quota-seat button.codexComposerQuota { min-height:44px }
      }
      @media (forced-colors:active) {
        .bc-panel, .dshpf-pop { -webkit-backdrop-filter:none !important; backdrop-filter:none !important; background:Canvas !important; border-color:CanvasText !important }
        .bc-page[aria-disabled=true] svg { opacity:1; color:GrayText }
      }
      .bc-empty[hidden] { display:none }
      .bc-empty { flex:1; color:var(--dsw-alias-label-secondary); text-align:center; padding:15px 0 }
      .bc-panel:has(.bc-empty:not([hidden])) .bc-page { display:none }
      .bc-panel:has(.bc-empty:not([hidden])) .bc-bin { position:absolute; width:90%; visibility:hidden }

      /* One horizontal rail. Only rendered controls take up space. */
      .bc-bin {
        display:flex; flex:1 1 0; min-width:0; flex-wrap:nowrap; align-items:flex-start;
        overflow-x:auto; overflow-y:hidden; overscroll-behavior-x:contain; scrollbar-width:none;
        scroll-padding-inline:6px; container:bc-actions / inline-size;
      }
      .bc-bin::-webkit-scrollbar { display:none }
      .bc-bin > [data-slot]:not([data-slot='conversation.input.plan']) { display:contents !important }
      .bc-bin > [data-slot] > [data-bc-self] { display:none !important }
      .bc-bin > [data-slot] > [data-slot-item]:not([data-bc-self]),.bc-bin > [data-slot='conversation.input.plan'] {
        display:flex !important; flex:none; flex-wrap:nowrap; align-items:center; box-sizing:border-box;
        min-width:0; width:max-content; height:auto; padding:0; white-space:normal; border-radius:10px;
      }
      .bc-bin :is([data-slot-item],[data-slot='conversation.input.plan']) > :not(style,script,template,[hidden],[popover],[role=dialog],[role=menu],[role=listbox],[role=alert],[data-cordis-panel],.codexQuotaPopover) {
        box-sizing:border-box; flex:none; min-width:0; max-width:calc(100cqi - 8px); margin:3px 4px; white-space:normal; overflow-wrap:anywhere;
      }
      .bc-bin [data-slot-item] > :is(div,span):not([data-dsh-ide-git-status],[popover],[role],[data-cordis-panel]):has(> :is(button,a,[role=button])) {
        height:auto; flex-wrap:nowrap; gap:6px; width:max-content; max-width:none;
      }
      .bc-bin :is([data-slot-item],[data-slot='conversation.input.plan']) > :is(button,a,[role=button]),
      .bc-bin [data-slot-item] > :is(div,span):not([data-dsh-ide-git-status],[popover],[role],[data-cordis-panel]) > :is(button,a,[role=button]),
      .bc-bin [data-slot-item] > .aag-btn-wrap > span > button,
      .bc-bin [data-slot-item][data-plugin='dsh-help-me-to-ask'] > div > div:not(.dshpf-pop) > button {
        box-sizing:border-box; min-height:var(--bc-hit); min-width:var(--bc-hit); height:auto; padding-block:6px;
        flex:none; max-width:calc(100cqi - 8px); white-space:normal; overflow-wrap:anywhere; border-radius:10px;
        &:not(:disabled,[aria-disabled=true],[aria-pressed=true],[aria-checked=true],[aria-expanded=true]):hover { background-color:var(--bc-hover) }
        &:is([aria-pressed=true],[aria-checked=true],[aria-expanded=true]) { box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--bc-accent) 38%,transparent) }
        &:not(:disabled,[aria-disabled=true]):active { background-color:var(--bc-selected) }
        @media (prefers-reduced-motion:no-preference) { transition:background-color 130ms ease,box-shadow 150ms ease,color 130ms ease }
        @media (prefers-reduced-motion:reduce) { transition:none }
      }
      .bc-bin :is(button,a,[role=button]):focus-visible:not([popover] *,.bc-bin [role=dialog] *,[role=menu] *,.dshpf-pop *) { outline:2px solid var(--bc-ink); outline-offset:-2px }
      /* This quick toggle and gear use fixed inline sizes; never restyle the settings portal. */
      .bc-bin [data-slot-item][data-plugin='dsh-help-me-to-ask'] > div > div:not(.dshpf-pop):has(> button[aria-expanded]) {
        box-sizing:border-box; min-height:calc(var(--bc-hit) + 2px); height:auto !important; padding:0 !important; gap:0 !important;
        max-width:calc(100cqi - 8px); border-radius:11px !important; background:var(--bc-soft);
        & > button:first-child { flex:1 1 auto; min-width:0; height:auto !important; padding:5px 8px !important; white-space:normal !important }
        & > button[aria-expanded] { border-inline-start:1px solid var(--bc-stroke) !important }
        & > button:is(:hover,[aria-expanded=true]):not(:disabled) { background:var(--bc-hover) !important }
      }
      .bc-bin [data-slot-item] :is(.ddp-ctog,.dwmc-pill,.codexSpeedShortcut,.dsh-twk-polish-btn,.codexActivityButton) {
        min-height:var(--bc-hit); min-width:var(--bc-hit); font-size:13px; line-height:1.4; gap:6px;
      }
      .bc-bin :is(.ddp-ctog,.dwmc-pill,.codexSpeedShortcut):is([aria-checked=true],[aria-pressed=true]) { background-color:var(--bc-selected) }
      /* The native compact row hides these labels. A scrolling row has room for them. */
      .bc-bin [data-slot-item] > .aag-btn-wrap > span > button { padding-inline:9px; gap:5px }
      .bc-bin [data-slot-item] > .aag-btn-wrap .aag-btn-label,.bc-bin .dwmc-pill > .dwmc-label {
        display:inline; white-space:normal; overflow-wrap:anywhere; max-width:100%;
      }
      .bc-bin [data-plugin='@deepseek-ai/dsh-client-ui-agent-preset'] button[aria-haspopup=menu] > span[class$='_seatLabel'] {
        position:static; clip:auto; width:auto; height:auto; white-space:normal; overflow-wrap:anywhere; max-width:14em;
      }
      .bc-bin .ddp-ctog.off:not(:disabled) { opacity:1; color:var(--bc-muted) }
      @media (prefers-reduced-motion:reduce) { .bc-bin .aag-btn-wrap .aag-btn-chevron { transition:none } }

      /* dsh-ide-git: keep the real buttons, counts and search tree in normal flow. */
      .bc-bin [data-slot-item] > [data-dsh-ide-git-status] {
        display:flex; flex-wrap:wrap; align-items:center; width:max-content; max-width:min(410px,100cqi - 8px); gap:4px; padding:0;
        border-radius:10px; box-shadow:0 0 0 2px var(--bc-soft); font-variant-numeric:tabular-nums;
        background:var(--bc-soft);
      }
      .bc-bin [data-dsh-ide-git-status] > *, .bc-bin .dig-cs-stats :is(.dig-cs-badge,.dig-cs-lines,.dig-cs-split) {
        box-sizing:border-box; max-width:100%; min-width:0; flex-wrap:wrap; margin:0; white-space:normal; overflow-wrap:anywhere;
      }
      .bc-bin [data-dsh-ide-git-status] > :is(.dig-cs-pill,.dig-cs-stats) {
        flex:1 1 auto; height:auto; min-height:var(--bc-hit); padding:6px 8px; gap:6px; text-align:start;
        background-color:var(--dsw-alias-bg-layer-1); color:var(--bc-ink); border-radius:9px;
      }
      .bc-bin [data-dsh-ide-git-status] > :is(.dig-cs-pill,.dig-cs-stats):not(:disabled):hover { background-color:var(--bc-hover) }
      .bc-bin [data-dsh-ide-git-status] > .dig-cs-pill { min-width:min(86px,100%); flex-wrap:nowrap }
      .bc-bin [data-slot-item] > [data-dsh-ide-git-status]:has(> .dig-cs-menu) { width:min(410px,100cqi - 8px) }
      .bc-bin [data-dsh-ide-git-status] > .dig-cs-stats { flex:0 1 auto }
      .bc-bin .dig-cs-stats :is(.dig-cs-lines,.dig-cs-changes) { gap:4px }
      .bc-bin .dig-cs-pill .dig-cs-name,.bc-bin .dig-cs-name .dig-cs-run,.bc-bin .dig-cs-run .dig-cs-chunk {
        display:block; min-width:0; max-width:100%; padding:0; overflow:visible; white-space:normal; overflow-wrap:anywhere;
        mask-image:none; animation:none !important; will-change:auto;
      }
      .bc-bin .dig-cs-pill .dig-cs-name { flex:1 }
      .bc-bin .dig-cs-run .dig-cs-chunk[aria-hidden=true] { display:none }
      @container bc-actions (width < 312px) {
        .bc-bin [data-dsh-ide-git-status] > .dig-cs-pill { flex-basis:100% }
      }
      .bc-bin [data-dsh-ide-git-status] > .dig-cs-menu {
        position:static; flex:0 0 100%; width:100%; min-width:0; max-width:100%; max-height:none; overflow:visible; padding:4px; box-shadow:none;
        background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-base)); border:1px solid var(--dsw-alias-border-l2);
      }
      .bc-bin .dig-cs-menu :is(.dig-pick,.dig-pick-search,.dig-pick-input,.dig-pick-manual-open,.dig-pick-row,.dig-pick-folder) {
        box-sizing:border-box; width:100%; min-width:0; max-width:100%;
      }
      .bc-bin .dig-cs-menu .dig-pick-search { position:static }
      .bc-bin .dig-cs-menu .dig-pick-list { max-height:min(32vh,300px); overflow-x:hidden; overflow-y:auto; overscroll-behavior:contain }
      .bc-bin .dig-cs-menu :is(.dig-pick-row,.dig-pick-folder,.dig-pick-manual-open) {
        flex:none; flex-wrap:wrap; min-height:var(--bc-hit); height:auto; white-space:normal;
      }
      .bc-bin .dig-cs-menu :is(.dig-pick-name,.dig-pick-sub,.dig-pick-note,.dig-pick-count,.dig-pick-badge) {
        min-width:0; max-width:100%; white-space:normal; overflow-wrap:anywhere; overflow:visible;
      }
      .bc-bin .dig-cs-menu :is(.dig-pick-folder,.dig-pick-row) > .dig-pick-name { flex:1 1 6em }
      .bc-bin .dig-pick-branch :is(.dig-pick-row,.dig-pick-folder) { padding-left:min(24%,var(--bc-indent,6px)) !important }
      @container (width < 440px) { .bc-trigger { padding:0 4px; gap:2px; font-size:12px } }
    `;

    // No global slot queries: two composers can share a session id.
    function locate(marker, current) {
      const left = marker.closest(`[data-slot="${LEFT}"]`);
      const self = marker.closest('[data-slot-item]');
      const card = left?.closest('[data-composer-card]');
      const mount = left?.parentElement;
      if (!card || !mount || self?.parentElement !== left || !card.parentElement) return null;
      const home = card.parentElement;
      const slot = key => card.querySelector(`[data-slot="conversation.input.${key}"]`);
      const permission = slot('permission');
      const model = slot('model');
      if (!permission || !model || !mount.contains(permission) || (current?.mount !== mount && mount.querySelector('.bc-tools'))) return null;
      const plan = slot('plan');
      const right = slot('right');
      // The native dock and context indicator must stay mounted in place even while open.
      const groups = [plan, left, right].filter(el => el && !el.contains(permission) && !el.contains(model)
        && !el.contains(mount) && (!el.hasAttribute('data-bc-folded') || current?.groups.includes(el)) && !el.closest('.bc-panel'));
      if (!groups.includes(left) || new Set(groups).size !== groups.length) return null;
      return { home, card, mount, self, groups, right:groups.includes(right) ? right : null };
    }

    const margin = 10;
    function edgeState(width, total, scroll) {
      const end = Math.max(0, total - width);
      return { fit:end <= 1, start:scroll <= .5, finish:scroll >= end - .5 };
    }
    function revealOffset(view, item, inset = 4) {
      const left = item.left - view.left - inset;
      const right = item.right - view.right + inset;
      if (left <= 0 && right >= 0) return 0;
      return Math.min(0,left) + Math.max(0,right);
    }
    function menuWidth(viewWidth, cardWidth = viewWidth) {
      return Math.max(1, Math.min(720, Math.max(300, cardWidth), viewWidth - 2 * margin));
    }
    function wheelDistance(event, width) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || !event.cancelable) return 0;
      const { deltaMode, deltaX, deltaY } = event;
      if (!deltaY || Math.abs(deltaX) >= Math.abs(deltaY)) return 0;
      const page = width * .85;
      const pixels = deltaY * (deltaMode === 1 ? 20 : deltaMode === 2 ? page : 1);
      return Math.max(-page, Math.min(page, pixels));
    }
    function placement(rect, width, height, viewWidth, viewHeight) {
      const gap = 7;
      const above = rect.top - gap - margin;
      const below = viewHeight - rect.bottom - gap - margin;
      const up = below < height && above > below;
      const maxHeight = Math.max(1, up ? above : below);
      const left = Math.max(margin, Math.min(rect.left, viewWidth - width - margin));
      return { left: left - rect.left, up, maxHeight, gap, slide: up ? 7 : -7 };
    }

    // Undo in reverse order even if the last outlet could not be attached.
    function transaction(steps) {
      const undo = [];
      function restore() {
        while (undo.length) {
          try { undo.pop()(); } catch (err) { console.warn(NS, 'restore', err); }
        }
      }
      try { for (const step of steps) undo.push(step()); }
      catch (err) { restore(); throw err; }
      return restore;
    }

    // Move only whole host outlets. Their keyed children remain under their original
    // React parents, including when a plugin joins or leaves an open menu.
    function borrow(el, bin) {
      const parent = el.parentNode;
      const next = el.nextSibling;
      const marker = el.ownerDocument.createComment(NS);
      parent.insertBefore(marker, el);
      function restore() {
        try {
          if (el.parentNode === bin) parent.insertBefore(el, marker.parentNode === parent ? marker : next?.parentNode === parent ? next : null);
        } finally { marker.remove(); }
      }
      try { bin.appendChild(el); } catch (err) { restore(); throw err; }
      return restore;
    }

    const quotaSelector = ':scope > [data-slot-item] > .codexComposerQuota';

    // Move the stable outlet, never an individual React-owned button. The original
    // quota may disappear or change from a button to a status when switching accounts.
    function placeQuota(right, seat) {
      if (!right || !seat) return () => {};
      let restore;
      function sync() {
        const quota = right.querySelector(quotaSelector);
        if (quota && !restore) {
          restore = borrow(right, seat);
          right.setAttribute('data-bc-quota-inline', '');
          right.removeAttribute('data-bc-folded');
        } else if (!quota && restore) {
          right.setAttribute('data-bc-folded', '');
          right.removeAttribute('data-bc-quota-inline');
          restore();
          restore = null;
        }
      }
      const observer = new right.ownerDocument.defaultView.MutationObserver(sync);
      sync();
      observer.observe(right, {childList:true, subtree:true});
      return () => {
        observer.disconnect();
        right.removeAttribute('data-bc-quota-inline');
        restore?.();
      };
    }

    // Keep the readout beside Tools while the menu borrows the right-hand outlet.
    // Clicking it dismisses the menu and hands off to the real button.
    function keepQuotaVisible(right, seat, dismiss) {
      if (!right || !seat) return () => {};
      let copy, original;
      function sync() {
        const source = right.querySelector(quotaSelector);
        if (!source) { copy?.remove(); copy = original = null; return; }
        original = source;
        const next = source.cloneNode(true);
        next.removeAttribute('id');
        next.removeAttribute('aria-controls');
        next.removeAttribute('aria-expanded');
        // A tick from the adjacent activity timer must not steal focus or a click.
        if (copy?.isEqualNode(next)) return;
        if (copy?.tagName === next.tagName) {
          for (const name of copy.getAttributeNames()) if (!next.hasAttribute(name)) copy.removeAttribute(name);
          for (const attr of next.attributes) copy.setAttribute(attr.name, attr.value);
          copy.replaceChildren(...next.childNodes);
          return;
        }
        if (next.tagName === 'BUTTON') {
          next.type = 'button';
          next.addEventListener('click', () => dismiss(original));
        }
        if (copy) copy.replaceWith(next);
        else seat.appendChild(next);
        copy = next;
      }
      const observer = new right.ownerDocument.defaultView.MutationObserver(records => {
        if (!original?.isConnected || records.some(record => original.contains(record.target))) sync();
      });
      right.setAttribute('data-bc-quota-menu', '');
      sync();
      observer.observe(right, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['value','aria-label','data-warning','data-mode']});
      return () => {
        observer.disconnect();
        right.removeAttribute('data-bc-quota-menu');
        copy?.remove();
      };
    }

    function Menu({ layout, t, planning, fail, refresh }) {
      const id = useId();
      const anchor = useRef(null), panel = useRef(null), actions = useRef(null), empty = useRef(null);
      const [open, setOpen] = useState(false);
      const keyboard = useRef(0), exit = useRef(null);
      const { groups, self, home, card, right } = layout;
      const quotaSeat = useRef(null), pendingQuota = useRef(null);
      const prev = useRef(null), next = useRef(null), lastScroll = useRef(0);
      function page(direction) {
        const rail = actions.current;
        if (!rail || (direction < 0 ? prev : next).current.getAttribute('aria-disabled') === 'true') return;
        const smooth = rail.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion:no-preference)').matches;
        rail.scrollBy({left:direction * rail.clientWidth * .85, behavior:smooth ? 'smooth' : 'instant'});
      }
      function focusTool(direction) {
        const box = panel.current;
        if (!box) return;
        const choices = Array.from(box.querySelectorAll('.bc-bin :is(button,a[href],input,select,textarea,[tabindex])'))
          .filter(el => !el.matches(':disabled,[aria-disabled="true"],[tabindex="-1"]') && el.getClientRects().length);
        (choices.at(direction < 0 ? -1 : 0) || box.querySelector('.bc-close'))?.focus();
      }
      function cancelExit() {
        if (!exit.current) return;
        exit.current.onfinish = null;
        exit.current.cancel();
        exit.current = null;
        if (panel.current) panel.current.inert = false;
      }
      function close(focus) {
        if (focus) anchor.current?.focus({ preventScroll: true });
        // Dismiss immediately on outside interaction, tab switches or reduced motion.
        const box = panel.current;
        if (focus && box?.animate && box.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion:no-preference)').matches) {
          if (exit.current) return;
          const distance = parseFloat(box.style.getPropertyValue('--bc-slide')) || 0;
          const animation = box.animate([{ opacity:0, transform:`translateY(${distance * .65}px)` }],
            { duration:110, easing:'cubic-bezier(.4,0,1,1)', fill:'forwards' });
          exit.current = animation;
          box.inert = true;
          animation.onfinish = () => { if (exit.current === animation) setOpen(false); };
          return;
        }
        setOpen(false);
      }
      useLayoutEffect(() => {
        const button = anchor.current;
        if (!button?.isConnected || !home.contains(button)) return;
        self.setAttribute('data-bc-self', '');
        const fold = () => groups.forEach(el => el.setAttribute('data-bc-folded', ''));
        const show = () => groups.forEach(el => el.removeAttribute('data-bc-folded'));
        if (!open) {
          fold();
          const release = placeQuota(right, quotaSeat.current);
          const target = pendingQuota.current;
          pendingQuota.current = null;
          if (target && right?.contains(target) && right.hasAttribute('data-bc-quota-inline')) {
            target.focus({preventScroll:true});
            target.click();
          }
          // Observe only host boundaries, never the editor's text or message stream.
          const observer = new button.ownerDocument.defaultView.MutationObserver(refresh);
          for (const parent of new Set([home, card, ...groups.map(el => el.parentElement)])) {
            if (parent) observer.observe(parent, { childList:true });
          }
          return () => { observer.disconnect(); release(); show(); self.removeAttribute('data-bc-self'); };
        }
        const box = panel.current;
        const doc = button.ownerDocument, win = doc.defaultView;
        const cleanups = [];
        let disposed = false;
        function dispose() {
          if (disposed) return;
          disposed = true;
          cancelExit();
          while (cleanups.length) cleanups.pop()();
          show();
          self.removeAttribute('data-bc-self');
        }
        try {
          if (!groups.every(el => home.contains(el)) || !box) throw Error('composer changed');
          const restore = transaction(groups.map(el => () => borrow(el, actions.current)));
          cleanups.push(restore);
          cleanups.push(keepQuotaVisible(right, quotaSeat.current, source => {
            pendingQuota.current = source;
            close(false);
          }));
          // The Git tree uses inline padding of 6 + 14px per folder. Preserve its
          // hierarchy but cap deep branches without overwriting the original style.
          const treeRows = () => box.querySelectorAll('[data-dsh-ide-git-status] .dig-pick-branch :is(.dig-pick-row,.dig-pick-folder)');
          function fitTree() {
            for (const row of treeRows()) {
              const indent = row.style.paddingLeft || '6px';
              if (row.style.getPropertyValue('--bc-indent') !== indent) row.style.setProperty('--bc-indent', indent);
            }
          }
          cleanups.push(() => { for (const row of treeRows()) row.style.removeProperty('--bc-indent'); });
          const rail = actions.current;
          let picker = null;
          function updateEdges() {
            const state = edgeState(rail.clientWidth, rail.scrollWidth, rail.scrollLeft);
            box.toggleAttribute('data-bc-fit', state.fit);
            for (const [arrow, disabled] of [[prev.current, state.start], [next.current, state.finish]]) {
              arrow.setAttribute('aria-disabled', String(disabled));
              arrow.tabIndex = disabled ? -1 : 0;
            }
          }
          function reveal(item) {
            if (!item || !rail.contains(item)) return;
            const delta = revealOffset(rail.getBoundingClientRect(), item.getBoundingClientRect());
            if (delta) rail.scrollLeft += delta;
          }
          function wheel(e) {
            const distance = wheelDistance(e, rail.clientWidth);
            if (!distance || rail.scrollWidth <= rail.clientWidth) return;
            if (e.target.closest?.('.dig-cs-menu,select,textarea,input,[contenteditable=true],[role=listbox],[role=menu],[role=slider],[popover],[data-cordis-panel],.dshpf-pop')) return;
            if (e.target.closest?.('[role=dialog]') !== box) return;
            // Leave embedded lists and tall tool groups their vertical scroll.
            for (let el = e.target; el && el !== box && el !== rail; el = el.parentElement) {
              if (el.clientHeight > box.clientHeight && el.matches('[data-slot-item],[data-dsh-ide-git-status]')) return;
              if (el.scrollHeight > el.clientHeight && /^(auto|scroll)$/.test(win.getComputedStyle(el).overflowY)) return;
            }
            e.preventDefault();
            rail.scrollLeft += distance;
          }
          const update = () => {
            if (disposed) return;
            const rect = button.getBoundingClientRect();
            if (!rect.width || !rect.height || !card.isConnected) { close(false); return; }
            // Use the usable viewport (excluding the window scrollbar) before measuring wrapped content.
            const viewWidth = doc.documentElement.clientWidth;
            const bounds = card.getBoundingClientRect();
            const width = menuWidth(viewWidth, bounds.width);
            box.style.width = `${width}px`;
            empty.current.hidden = Array.from(rail.querySelectorAll('[data-slot-item]:not([data-bc-self]),[data-slot="conversation.input.plan"]'))
              .some(el => el.offsetWidth > 0 && el.offsetHeight > 0);
            const start = Math.min(Math.max(bounds.left, rect.right - width), bounds.right - width);
            const pos = placement({left:start, top:rect.top, bottom:rect.bottom}, width, box.scrollHeight + 2, viewWidth, win.innerHeight);
            box.style.setProperty('--bc-slide', `${pos.slide}px`);
            Object.assign(box.style, {
              left: `${start + pos.left - rect.left}px`, maxHeight: `${pos.maxHeight}px`,
              top: pos.up ? 'auto' : `calc(100% + ${pos.gap}px)`,
              bottom: pos.up ? `calc(100% + ${pos.gap}px)` : 'auto', visibility: 'visible',
            });
            const active = rail.querySelector('.dig-cs-menu');
            if (active && active !== picker) reveal(active.closest('[data-dsh-ide-git-status]'));
            picker = active;
            updateEdges();
          };
          // The panel stays under the same delegated React event root as its controls.
          // Their own dialogs and flyouts are still portaled by DSH to the document.
          const nested = target => target?.closest?.('[data-document-portal],[role=dialog],[role=menu],[role=listbox],[popover],.dshpf-pop,.dsh-primitives-menu,.dsh-twk-polish-overlay');
          const outside = e => {
            if (box.contains(e.target) || button.contains(e.target)) return;
            if (quotaSeat.current?.contains(e.target)) return;
            if (nested(e.target)) return;
            close(false);
          };
          const escape = e => {
            if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
            const popup = nested(e.target);
            if ((popup && popup !== box) || box.querySelector('[aria-expanded="true"]')) return;
            e.preventDefault();
            close(true);
          };
          let frame = 0;
          function schedule(e) {
            if (e?.target === box || e?.target === rail || frame || disposed) return;
            frame = win.requestAnimationFrame(() => { frame = 0; update(); });
          }
          function listen(obj, name, fn, capture = false) {
            obj.addEventListener(name, fn, capture);
            cleanups.push(() => obj.removeEventListener(name, fn, capture));
          }
          listen(doc, 'pointerdown', outside, true);
          listen(doc, 'focusin', outside, true);
          listen(doc, 'keydown', escape);
          listen(box, 'wheel', wheel, {passive:false});
          listen(rail, 'focusin', e => reveal(e.target.closest('[data-dsh-ide-git-status]') || e.target));
          listen(rail, 'scroll', () => { lastScroll.current = rail.scrollLeft; updateEdges(); });
          listen(win, 'resize', schedule);
          listen(doc, 'scroll', schedule, true);
          const resize = new win.ResizeObserver(schedule);
          resize.observe(button); resize.observe(card); resize.observe(box); resize.observe(rail);
          const mutation = new win.MutationObserver(records => {
            if (records.some(record => record.addedNodes.length)) fitTree();
            schedule();
          });
          mutation.observe(box, { childList: true, subtree: true, characterData: true });
          cleanups.push(() => { resize.disconnect(); mutation.disconnect(); win.cancelAnimationFrame(frame); });
          fitTree();
          update();
          if (keyboard.current) focusTool(keyboard.current);
          else if (lastScroll.current) { rail.scrollLeft = lastScroll.current; updateEdges(); }
          return dispose;
        } catch (err) {
          dispose();
          console.warn(NS, 'original layout restored', err);
          fail();
        }
      }, [layout, open]);
      const svg = (d, size) => h('svg', { width:size, height:size, viewBox:'0 0 16 16', fill:'none', stroke:'currentColor', strokeWidth:1.6, strokeLinecap:'round', strokeLinejoin:'round', 'aria-hidden':true }, h('path', { d }));
      return h('div', { className:'bc-tools' },
        h('button', { ref:anchor, type:'button', className:'bc-trigger', 'aria-expanded':open, 'aria-haspopup':'dialog', 'aria-controls':open ? id : undefined,
          onClick:e => {
            if (exit.current) return cancelExit();
            if (open) return close(true);
            keyboard.current = e.detail === 0 ? 1 : 0;
            setOpen(true);
          },
          onKeyDown:e => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            e.preventDefault();
            cancelExit();
            keyboard.current = e.key === 'ArrowUp' ? -1 : 1;
            if (open) focusTool(keyboard.current);
            else setOpen(true);
          },
        }, t('tools'), planning && h('span', { className:'bc-plan' }, t('plan')), svg('M3.5 6 8 10.5 12.5 6', 13)),
        h('div', { ref:quotaSeat, className:'bc-quota-seat' }),
        open && h('div', { ref:panel, id, role:'dialog', 'aria-label':t('actions'), className:'bc-panel', style:{ visibility:'hidden' } },
          h('button', { ref:prev, className:'bc-page', type:'button', 'aria-label':t('prev'), title:t('prev'), onClick:() => page(-1) }, svg('M10 3 5 8 10 13', 16)),
          h('div', { className:'bc-bin', ref:actions, role:'group', 'aria-label':t('hint') }),
          h('div', { className:'bc-empty', ref:empty, hidden:true }, t('empty')),
          h('button', { ref:next, className:'bc-page', type:'button', 'aria-label':t('next'), title:t('next'), onClick:() => page(1) }, svg('M6 3 11 8 6 13', 16)),
          h('button', { className:'bc-close', type:'button', 'aria-label':t('close'), title:t('close'), onClick:() => close(true) }, svg('M4 4 12 12 M12 4 4 12', 15))));
    }

    function Entry({ sessionId, t, useProjection }) {
      const plan = useProjection('plan');
      const planning = !!plan && (plan.pending ? !plan.active : !!plan.active);
      return h(Instance, { key:sessionId, t, planning });
    }

    function Instance({ t, planning }) {
      const marker = useRef(null);
      const [layout, setLayout] = useState(null);
      function refresh() {
        if (!marker.current?.isConnected) return;
        const found = locate(marker.current, layout);
        if (found && layout && found.mount === layout.mount && found.groups.length === layout.groups.length &&
            found.groups.every((el, index) => el === layout.groups[index])) return;
        setLayout(found);
      }
      useLayoutEffect(() => {
        if (layout) return;
        refresh();
        const card = marker.current.closest('[data-composer-card]');
        if (!card) return;
        const observer = new card.ownerDocument.defaultView.MutationObserver(refresh);
        observer.observe(card, { childList:true, subtree:true });
        return () => observer.disconnect();
      }, [layout]);
      return h(React.Fragment, null, h('template', { ref:marker }), h('style', null, css),
        layout && createPortal(h(Menu, { layout, t, planning, refresh, fail:() => setLayout(null) }), layout.mount));
    }
    return {
      inject:['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, words));
        ctx.slots.inject(LEFT, () => ctx.slots.register({ name:LEFT, id:NS, order:-1000, locale:NS }, Entry));
      },
    };
  },
});
