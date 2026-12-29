<p align="center"><img src="icon.svg" width="76" height="76" alt="Better composer icon"></p>

<h1 align="center">Better Composer · dsh-better-composer</h1>

<p align="center"><strong>Fold a crowded DSH composer toolbar into one tidy horizontal menu — with a versioned integration API for other DSH plugins.</strong></p>

<p align="center">
  <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a> ·
  <a href="README.md">简体中文</a>
</p>

<p align="center">
  <img alt="DSH 0.4.0-rc.1" src="https://img.shields.io/badge/DSH-0.4.0--rc.1-5b6cf9">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green">
</p>

> A small community plugin for DeepSeek Harness (DSH). It moves plugin buttons from the composer toolbar into a **Tools** menu, then gives the menu and Ask Guide cards the same opaque, frosted-glass treatment. Not an official DeepSeek plugin.

**Contents**

- [Why this plugin](#why-this-plugin)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Compatibility and fallbacks](#compatibility-and-fallbacks)
- [Rollback and known limitations](#rollback-and-known-limitations)
- [Development](#development)
- [License](#license)

## Why this plugin

DSH builds its composer toolbar from several slots. With many plugins installed, Ask Guide, Git, Prompt Polish, speed, voice and other controls share the row with native controls and start wrapping, clipping or overlapping.

Better Composer does not rewrite other plugins. In the browser it temporarily groups composer tool controls: Add, Permission, Model and Send/Stop stay with DSH, while plan controls and plugin buttons move into **Tools**. Every button is still rendered by its original plugin, so clicks, state and popovers keep their native behavior.

| Area | Before | After |
| --- | --- | --- |
| Composer toolbar | Gets busier with every plugin | Add, permission, model and send/stop stay put; plan and plugin controls live in **Tools** |
| Codex quick quota | Mixed into the right-hand tools | Sits directly to the right of **Tools** and stays visible while the menu is open |
| Statistics below the composer | Always visible, sometimes cramped | Usage, cost, turns and context stay where they were and wrap automatically |
| Glass panels | Each plugin styles its own | The tool panel and all Ask Guide cards share one frosted material |

## Features

- **Horizontal tool menu**: click **Tools** to open it. Wheel down scrolls right and wheel up scrolls left; a touchpad can swipe horizontally, and arrow buttons page through the strip. Page buttons disappear when everything fits. Reopening with the mouse returns to your last browsing position.
- **Keep everyday controls close**: Add (+), Permission, Model and Send/Stop remain outside the menu. While plan mode is active, its menu button shows **Planning**.
- **Original controls keep working**: Ask Guide's toggle and gear remain separate controls; expert, preset and computer-use buttons keep their labels and native state indicators. Popovers and interactions are not reimplemented.
- **Codex quota next to Tools**: with `dsh-codex-subscription` enabled and quick quota turned on, the reading sits immediately right of **Tools**. Opening or closing the menu does not move it, and clicking it opens the original quota details. It takes no space when Codex is unused or quick quota is disabled.
- **Vertical pickers inside the menu**: the tool strip only scrolls horizontally. Git repository and branch selectors still scroll vertically, and long names and change counts wrap within their groups instead of being clipped or requiring a horizontal drag bar.
- **One frosted-glass material**: the tool panel and Ask Guide's quick-settings popover and question cards share an opaque frosted finish — themed base mixed with the brand color, about 95–98% opacity in the main area, 22px backdrop blur, a fine border and a soft shadow. Forced colors, reduced transparency and missing backdrop-filter support fall back to solid theme colors.
- **Follows DSH and system preferences**: colors use DSH theme tokens. The rail can grow taller for large text, narrow windows or long labels. With “reduce motion” enabled, slide-in and button transitions are disabled.
- **Settings page (2.0.0)**: a **Better Composer** section in DSH Settings toggles toolbar folding, keeping the Codex quota beside **Tools**, and the shared frosted glass live. It can restore defaults and shows the tool outlets, registered placement rules and adapters discovered in the current session.
- **Built for the plugin ecosystem (2.0.0)**: the client service `ctx.betterComposer` exposes a versioned registry. Other plugins can declare whether a `conversation.input.*` outlet is folded or kept, and can register adapters for their own layout inside the menu. See [Plugin integration API](docs/PLUGIN_API.md) for the contract, examples and limits. Plugins that do not integrate are still folded automatically by borrowing their whole native outlet.

## Installation

**Requirements**: DeepSeek Harness `^0.4.0-rc.1` (developed and verified on DSH 0.4.0-rc.1). No other plugin is required; the integrations mentioned below are optional.

### From the Plugins page (recommended)

1. Open DSH's **Plugins** page and choose to add a plugin.
2. Enter this GitHub source as the package name or address:

   ```text
   github:anon1220-sudo/dsh-better-composer#main
   ```

3. Install and enable **Better Composer**. If DSH asks for a restart or refresh, follow the prompt; refresh the page to load the client module.

There is no build step. The files needed by DSH are already in the repository.

### From the command line

```sh
dsh plugin --profile desktop add "github:anon1220-sudo/dsh-better-composer#main"
```

Replace `desktop` with your profile name, then restart DSH. If the desktop app does not put `dsh` on PATH, run this from a terminal that can invoke the DSH CLI.

### From a local checkout

```sh
dsh plugin --profile desktop add "link:/absolute/path/to/dsh-better-composer"
```

A `link:` install references the source directory directly. Do not delete or move it while the plugin is enabled.

## Usage

After enabling, a **Tools** button appears in the composer toolbar. Usage, cost, context and other statistics remain below the composer.

- **Open and close**: click **Tools** to toggle the menu; the close button or clicking outside also dismisses it.
- **Browse horizontally**: wheel down goes right and wheel up goes left; touchpads can swipe horizontally; the end arrows page through the strip. Page arrows are hidden when everything fits.
- **Keyboard**: focus **Tools**, then press Enter or ↓ to open, ↑ to start at the last item, Tab to move between items, and Esc to close and return focus to **Tools**. Esc inside a nested popover closes that popover first.
- **Controls in the menu**: plan mode, plugin-provided buttons and common right-side composer actions (such as voice, speed and Prompt Polish) live in the rail. Independent floating windows stay managed by their own plugins.
- **Codex quick quota**: when `dsh-codex-subscription` is installed with quick quota enabled, its reading appears right of **Tools**. It uses the original plugin's account, selected period and percent/progress style, with no extra account query.
- **Ask Guide cards**: with `dsh-help-me-to-ask` installed, its quick-settings popover and question cards use the same frosted material as the tool panel, without changing button positions or text contrast.
- **Settings**: open the **Better Composer** section in DSH Settings. Changes apply immediately and are saved in this browser only (localStorage key `dsh-better-composer:settings.v2`); they do not sync across devices.

## Compatibility and fallbacks

| Component | Adapted version | Notes |
| --- | --- | --- |
| DeepSeek Harness | 0.4.0-rc.1 | Relies on the current composer slots and DOM markers |
| `dsh-codex-subscription` | 3.6.9 | Quick quota appears beside **Tools**; optional |
| `dsh-ide-git` | 0.45.3 | Pickers scroll vertically in the menu; long names and counts wrap; optional |
| `dsh-help-me-to-ask` | 1.0.5 | Quick settings and question cards share the frosted material; optional |
| Other DSH client plugins | API v1 | Whole outlets are folded automatically; plugins can register slot rules or adapters through `ctx.betterComposer` when they need specific menu layout |

- **Theme**: follows DSH light/dark theme tokens.
- **Reduced motion**: with `prefers-reduced-motion`, the panel, paging and this plugin's button feedback do not animate.
- **Reduced transparency or no filter support**: no frosted glass; an opaque theme background is used instead. Missing `color-mix` support falls back the same way.
- **Forced colors / high contrast**: uses `Canvas` / `CanvasText` system colors and disables blur.
- **Width**: the menu follows the composer up to 720px. On narrow widths the quota reading can shrink and the statistics wrap.

## Rollback and known limitations

- **Rollback at any time**: disable **Better Composer** in DSH's Plugins page and refresh to restore the native composer and the original look of other plugins. If the running version requires a restart, follow DSH's prompt.
- **No changes to other packages**: DSH and other plugins' source files are never edited. The frosted-glass override ships inside this plugin's injected styles and is removed when the plugin is disabled.
- **Local and private**: everything runs client-side inside the composer. The plugin adds no host service, RPC or network requests. Only its three switches are stored in the current browser's localStorage; it does not read conversation content or change other plugins' settings.
- **Compatibility boundary**: the plugin registry is this plugin's own API, not an official DSH API; composer slot order and host DOM markers are not stable public APIs either. A DSH upgrade or another plugin that changes the composer layout may break the layout. Disabling this plugin restores the original composer. Styling is adapted to the versions above; others are untested.
- **Separate floating windows**: independent floating windows and non-standard areas are not rewritten; some third-party popovers may be covered or misplaced while the menu is open.
- **Verification scope**: the repository tests cover logic and style constraints, not real browser rendering or visual acceptance across themes and high-contrast modes.

## Development

This is a build-free DSH client bundle with one browser entry and an empty host entry:

```text
dsh-better-composer/
├── client.js          # Browser entry: styles, slot registration, React portals and horizontal rail
├── api.d.ts           # TypeScript shape of the ctx.betterComposer client registry
├── docs/PLUGIN_API.md # How third-party plugins register placement rules and adapters
├── index.js           # Host entry: no service, RPC or storage
├── cordis.patch.yml   # Bundle mount declaration
├── locale/            # Plugin-page name and description (zh/en)
├── icon.svg           # Plugin icon
├── test.mjs           # node:test checks for placement, sizing, wheel, keyboard, styles and rollback
├── package.json
├── LICENSE
├── README.md
└── README_EN.md
```

### How it works

- Registers the **Tools** button and menu in the `conversation.input.left` slot.
- Only while the menu is open, it temporarily portals the native plan controls and two tool groups into the menu, then puts every group back in reverse order on close, error or unmount. Individual React children are never moved. The statistics dock (`conversation.composer.dock`) is never borrowed.
- Horizontal wheel handling is local to the tool rail. Vertical scrolling inside nested pickers, native horizontal gestures, zoom and events already handled elsewhere are left alone.
- Shared glass styles live in a `<style>` injected by this plugin. For `dsh-help-me-to-ask` cards, only the outer background, border and shadow are overridden; geometry, positioning, scrolling and JavaScript behavior remain untouched.
- **Dynamic outlets**: placement no longer hard-codes `plan`/`left`/`right`. The plugin scans the composer toolbar's direct `[data-slot]` children and applies the public registry's rules; permission, model and the entry anchor are protected.
- **Preferences and registry**: `createPreferences` owns local settings; `createRegistry` owns slot rules, adapters, CSS and diagnostics. React views subscribe and update without a page reload.
- **Built-in adapter**: `gitAdapter` registers through the same public `registerAdapter` contract. Ask Guide's frosted glass stays in this plugin's preference-controlled styles.

### Tests

Use DSH's bundled Node.js or your local Node.js:

```sh
node --test test.mjs
# or
npm test
```

Tests do not start a browser or simulate a DOM. They check manifest consistency, style and fallback constraints, and execute the real sizing, paging, wheel, focus and rollback helpers in `vm`. After changing layout or slot placement, also verify wide/narrow windows, keyboard navigation and nested popovers in a real DSH window.

### Local packaging

```sh
npm pack --ignore-scripts --pack-destination ..
```

The resulting tgz should contain only runtime files. The `files` list in `package.json` covers the entries, icon, locale files, patch, tests and documentation.

### Contributing

Issues and pull requests are welcome. When reporting a layout problem, include the DSH version, versions of enabled plugins that touch the composer, window width, and a screenshot or console error that shows the problem. Please keep the plugin dependency-free and build-free, and add tests for new behavior.

## License

[MIT](LICENSE) © 2026 anon1220-sudo

This is a community project, not affiliated with or endorsed by DeepSeek. DeepSeek Harness and plugin names are used only to describe compatibility.
