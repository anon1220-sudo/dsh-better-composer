import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const manifest = JSON.parse(read('package.json'));
const client = read('client.js');
// Execute the actual sizing and rollback helpers. No page or React mock.
const helpers = client.slice(client.indexOf('const margin ='), client.indexOf('function borrow('));
const { menuWidth, placement, wheelDistance, transaction, edgeState, revealOffset } = vm.runInNewContext(`${helpers}\n;({menuWidth,placement,wheelDistance,transaction,edgeState,revealOffset})`);
const css = client.slice(client.indexOf('const css ='), client.indexOf('function locate('));
function rule(selector) {
  const exact = css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').find(block => block.trimStart().startsWith(selector+' {'));
  if (exact) return exact.trimStart();
  // Some checks target the last selector of a grouped CSS rule.
  const start = css.indexOf(selector+' {');
  assert.ok(start >= 0, `missing rule: ${selector}`);
  return css.slice(start,css.indexOf('}',start));
}
test('manifest, module id, patch and packaged locales agree', () => {
  assert.ok(client.includes(`id: '${manifest.name}'`));
  assert.ok(read('cordis.patch.yml').includes('name: '+manifest.name));
  for (const lang of ['zh', 'en']) {
    const {meta} = JSON.parse(read(`locale/${lang}.json`));
    assert.ok(meta.title && meta.description);
  }
  assert.ok(read('icon.svg').length < 256*1024);
  assert.ok(!manifest.dependencies);
});
test('only tool groups are borrowed, never the statistics dock', () => {
  const locate = client.slice(client.indexOf('function locate('), client.indexOf('function placement('));
  assert.match(locate, /const groups = \[plan, left, right\]/);
  assert.doesNotMatch(locate, /data-composer-dock|composer\.dock/);
  assert.doesNotMatch(client, /usage\.current|bc-section|conversation\.composer\.dock/);
  assert.match(client, /\[data-composer-dock\] \{ flex-wrap:wrap/);
});
test('quota stays after Tools, outside the panel and the statistics dock', () => {
  const trigger = client.indexOf("className:'bc-trigger'");
  const seat = client.indexOf("ref:quotaSeat, className:'bc-quota-seat'");
  assert.ok(trigger >= 0 && seat > trigger && seat < client.indexOf("className:'bc-panel'"));
  assert.match(client, /placeQuota\(right, quotaSeat\.current\)/);
  assert.match(client, /keepQuotaVisible\(right, quotaSeat\.current,/);
  assert.doesNotMatch(client, /statsDock|data-bc-quota-dock|\[data-composer-dock\] \.codexComposerQuota/);
  assert.match(rule('[data-bc-quota-inline] > [data-slot-item] > :not(.codexComposerQuota,.codexQuotaPopover,style,template)'), /display:none/);
  assert.match(rule('.bc-bin [data-bc-quota-menu] > [data-slot-item] > .codexComposerQuota'), /display:none/);
  assert.doesNotMatch(client, /fetch\(|host\.call\(|innerHTML/);
});
test('quota support restores the original outlet and does not move an individual button', () => {
  const quota = client.slice(client.indexOf('function placeQuota('),client.indexOf('function Menu('));
  assert.match(quota, /borrow\(right, seat\)/);
  assert.doesNotMatch(quota, /borrow\((quota|source),/);
  assert.match(quota, /restore\?\.\(\)/);
  assert.match(quota, /copy\?\.remove\(\)/);
  assert.match(quota, /observer\.disconnect\(\)/);
});
test('glass and motion have fallbacks', () => {
  assert.match(client, /@supports \(\(backdrop-filter:blur/);
  assert.match(client, /prefers-reduced-transparency:reduce/);
  assert.match(client, /prefers-reduced-motion:no-preference/);
});
test('tool panel and question cards share dense opaque-fallback frosted glass', () => {
  const base = rule('.bc-panel, .dshpf-pop');
  assert.match(base, /background:var\(--dsw-alias-bg-base\) !important/);
  assert.match(css, /color-mix\(in srgb,var\(--bc-tint\) 98%,transparent\)/);
  assert.match(css, /color-mix\(in srgb,var\(--bc-tint\) 95%,transparent\)/);
  assert.match(css, /-webkit-backdrop-filter:blur\(22px\) saturate\(125%\)/);
  assert.match(css, /backdrop-filter:blur\(22px\) saturate\(125%\)/);
  assert.match(css, /\.bc-panel, \.dshpf-pop \{[^}]*background:[^}]*!important/);
  assert.ok(css.includes('.bc-panel, .dshpf-pop { -webkit-backdrop-filter:none !important; backdrop-filter:none !important; background:Canvas !important;'));
  assert.doesNotMatch(css, /var\(--bc-tint\) (?:8\d|7\d|6\d)%,transparent/);
});
test('slide from the trigger in either direction', () => {
  const below = placement({left:50,top:20,bottom:50},menuWidth(800),350,800,600);
  assert.equal(below.up, false); assert.equal(below.slide, -7);
  const result = placement({left:50,top:545,bottom:575},menuWidth(800),350,800,600);
  assert.equal(result.slide, 7);
  assert.ok(result.up); assert.equal(result.maxHeight,528);
});
test('size against the usable viewport, including fractional trigger positions', () => {
  assert.equal(menuWidth(320),300);
  assert.equal(menuWidth(1440),720);
  assert.equal(menuWidth(1440,568),568);
  for (let w=180; w<=1920; w++) for(const left of [0,10,w/2+0.25,w-45]) {
    const width = menuWidth(w);
    const pos = placement({left,top:110,bottom:140},width,900,w,260);
    assert.ok(left+pos.left >= 10 && left+pos.left+width <= w-10);
    assert.equal(pos.maxHeight,103);
  }
});
test('one horizontal rail hides the scrollbar and leaves panel height bounded', () => {
  const panel = rule('.bc-panel');
  assert.match(panel,/overflow-y:auto/);
  assert.match(panel,/overflow-x:hidden/);
  assert.match(panel,/resize:none/);
  const rail = rule('.bc-bin');
  assert.match(rail,/display:flex;.*flex-wrap:nowrap/);
  assert.match(rail,/overflow-x:auto;.*scrollbar-width:none/);
  assert.match(rule(".bc-bin > [data-slot='conversation.input.plan']"),/flex:none; flex-wrap:nowrap/);
  assert.match(rule('> :not(style,script,template,[hidden],[popover],[role=dialog],[role=menu],[role=listbox],[role=alert],[data-cordis-panel],.codexQuotaPopover)'),/overflow-wrap:anywhere/);
  assert.match(panel,/--bc-hit:44px/);
  assert.match(rule('.bc-close,.bc-page'),/position:sticky/);
});
test('page controls account for fractional edge positions, fitting content and overscroll', () => {
  for (const [width,total,offset,fit,start,finish] of [
    [300,300,0,true,true,true], [300,900,-5,false,true,false],
    [300,900,.25,false,true,false], [300,900,210.25,false,false,false],
    [300,900,599.75,false,false,true], [300,900,610,false,false,true],
  ]) {
    assert.deepEqual({...edgeState(width,total,offset)}, {fit,start,finish});
  }
  assert.match(css,/data-bc-fit[^{}]*\.bc-page \{ display:none/);
  assert.match(client,/arrow\.tabIndex = disabled \? -1 : 0/);
  assert.match(client,/resize\.observe\(rail\)/);
  assert.match(client,/else if \(lastScroll\.current\)/);
});
test('keyboard focus and Git reveal use minimal movement and never oscillate on oversized groups', () => {
  const view = {left:100,right:400};
  assert.equal(revealOffset(view,{left:104,right:396}),0);
  assert.equal(revealOffset(view,{left:85.25,right:230}),-18.75);
  assert.equal(revealOffset(view,{left:230,right:462}),66);
  assert.equal(revealOffset(view,{left:0,right:570}),0);
  assert.match(client,/listen\(rail, 'focusin'/);
});
test('installed labels, split controls and state rings are scoped to the tool rail', () => {
  for (const control of ['.dwmc-label','.ddp-ctog','.aag-btn-wrap','.codexSpeedShortcut','.codexActivityButton','.dsh-twk-polish-btn',"[data-plugin='dsh-help-me-to-ask']", "[data-plugin='@deepseek-ai/dsh-client-ui-agent-preset']"]) {
    assert.ok(css.split('\n').some(line => line.includes('.bc-bin ') && line.includes(control)),control);
  }
  assert.match(css,/aria-pressed=true.*aria-checked=true.*aria-expanded=true.*box-shadow:inset/);
  assert.match(css,/prefers-reduced-motion:reduce[^}]+transition:none/);
  assert.match(css,/forced-colors:active/);
});
test('embedded popovers retain their own dimensions, scrolling and dismissal', () => {
  assert.match(client,/if \(e.target.closest\?\.\('\[role=dialog\]'\) !== box\) return/);
  assert.match(client,/const nested = .*\[popover\].*\.dshpf-pop.*\.dsh-twk-polish-overlay/);
  assert.match(client,/popup && popup !== box/);
  assert.doesNotMatch(css,/\.bc-bin :is\(button,a,\[role=button\]\):not\(:disabled,\[aria-disabled=true\]\):hover/);
});
const wheel = (props, width=400) => wheelDistance({deltaX:0, deltaMode:0, deltaY:100, cancelable:true, ...props},width);
test('wheel maps pixels, lines and pages in both directions without skipping a screen', () => {
  assert.equal(wheel({}),100);
  assert.equal(wheel({deltaY:-4.5}),-4.5);
  assert.equal(wheel({deltaMode:1,deltaY:3}),60);
  assert.equal(wheel({deltaMode:2,deltaY:-1}),-340);
  assert.equal(wheel({deltaY:600},180),153);
});
test('native horizontal gestures, zoom and previously handled wheel events pass through', () => {
  for (const e of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{defaultPrevented:true},{cancelable:false},{deltaX:-120},{deltaY:0}]) {
    assert.equal(wheel(e),0);
  }
});
test('wheel listener is local, non-passive and leaves nested lists alone', () => {
  assert.match(client,/listen\(box, 'wheel', wheel, \{passive:false\}\)/);
  assert.match(client,/closest\?\.\('\.dig-cs-menu,select,textarea/);
  assert.match(client,/rail\.scrollWidth <= rail\.clientWidth/);
  assert.match(client,/rail\.scrollLeft \+= distance/);
  assert.match(client,/removeEventListener\(name, fn, capture\)/);
  assert.match(rule('.bc-bin .dig-cs-menu .dig-pick-list'),/overflow-y:auto/);
  assert.match(client,/onClick:\(\) => page\(-1\)/);
  assert.match(client,/onClick:\(\) => page\(1\)/);
});
test('Git selectors reflow names, statistics and search instead of chopping them off', () => {
  assert.match(rule('.bc-bin [data-slot-item] > [data-dsh-ide-git-status]'),/flex-wrap:wrap/);
  assert.match(css,/@container bc-actions[^{}]*\{[^{}]*\.dig-cs-pill \{ flex-basis:100%/);
  assert.match(rule('.bc-bin .dig-cs-run .dig-cs-chunk'),/white-space:normal; overflow-wrap:anywhere/);
  assert.match(rule('.bc-bin .dig-cs-run .dig-cs-chunk[aria-hidden=true]'),/display:none/);
  assert.match(rule('.bc-bin .dig-cs-stats :is(.dig-cs-badge,.dig-cs-lines,.dig-cs-split)'),/flex-wrap:wrap; margin:0/);
  const picker = rule('.bc-bin [data-dsh-ide-git-status] > .dig-cs-menu');
  assert.match(picker,/position:static/);
  assert.match(picker,/min-width:0; max-width:100%/);
  assert.match(css,/padding-left:min\(24%,var\(--bc-indent/);
  assert.match(client,/removeProperty\('--bc-indent'\)/);
});
test('keyboard opening, focus indication and nested Escape handling stay in place', () => {
  assert.match(client,/ArrowDown.*ArrowUp/);
  assert.match(client,/if \(keyboard.current\) focusTool\(keyboard.current\)/);
  assert.match(css,/\.bc-bin [^{}]*:focus-visible/);
  assert.match(client,/e.key !== 'Escape' \|\| e.defaultPrevented \|\| e.isComposing/);
  assert.match(client,/anchor.current\?\.focus/);
});
test('a failed attachment unwinds all earlier groups in reverse order', () => {
  const calls = [];
  assert.throws(() => transaction([() => () => calls.push('plan'), () => () => calls.push('left'), () => { throw Error('changed'); }]), /changed/);
  assert.deepEqual(calls,['left','plan']);
});
test('independent instances, repeated opening, idempotent cleanup and live group contents', () => {
  const held = new Set();
  const step = group => () => { assert.ok(!held.has(group)); held.add(group); return () => held.delete(group); };
  const other = ['other session']; const release = transaction([step(other)]);
  const group = ['plan'];
  for(let i=0;i<30;i++) {
    const close = transaction([step(group)]);
    group.push('git'); assert.ok(held.has(group)); group.pop();
    close(); close(); assert.deepEqual([...held],[other]);
  }
  release(); assert.equal(held.size,0);
});
