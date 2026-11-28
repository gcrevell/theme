# Satellite Nebula

A design language for web pages, dashboards and apps: neutral grey surfaces in light
and dark, a purple primary accent, a warm orange counterpoint and a spread of neon
secondaries. Its colours started as the "Satellite Nebula" variant of a VS Code theme,
on a dark violet ground, and every colour is named for its role rather than for an
editor widget. The example pages show it on the web and on iPhone.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/example-dashboard-dark.png">
  <img alt="The example dashboard: a sidebar, an alert, stat cards, a requests chart, a table of deployments with status tags, and an activity feed" src="docs/example-dashboard-light.png">
</picture>

*[`example-dashboard.html`](example-dashboard.html)*

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/example-landing-dark.png">
  <img alt="The example landing page: navigation, a hero with primary and secondary buttons, a dashboard preview, a stats band, feature cards, status pills and pricing" src="docs/example-landing-light.png">
</picture>

*[`example-landing.html`](example-landing.html)*

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/example-ios-dark.png">
  <img alt="The example iOS app: four iPhone screens showing the Today tab's summary cards, an alert's detail sheet, an alert dialog and a context menu" src="docs/example-ios-light.png">
</picture>

*[`example-ios.html`](example-ios.html)*

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/example-components-dark.png">
  <img alt="The top of the components page: a list of components, and the buttons with their variants and disabled states" src="docs/example-components-light.png">
</picture>

*[`example-components.html`](example-components.html)*

## What's here

| Path | What it is |
| --- | --- |
| [`kit/`](kit) | The design language's colours ([`tokens.css`](kit/tokens.css)), component styles and theme picker, which the example pages share |
| [`example-dashboard.html`](example-dashboard.html), [`example-landing.html`](example-landing.html) | A sample dashboard and landing page |
| [`example-ios.html`](example-ios.html) | A sample iPhone app, drawn as four screens with native iOS controls |
| [`example-components.html`](example-components.html) | Every control the web pages use, each with a live demo and the props its component takes |
| [`color-palette.json`](color-palette.json) | The original dark palette, with its violet surfaces, and the source of the accent, state and neon colours |
| [`obsidian/`](obsidian/README.md) | An Obsidian theme generated from the palette, still on its violet surfaces, with its own README |

Each example page is a single self-contained file, with its own copy of the kit.

## Using the colours

The colours aren't a package or a stylesheet, so copy them into your project.
[`kit/tokens.css`](kit/tokens.css) is the block to start from. It defines each colour
as a CSS custom property holding a `light-dark()` pair, the way
[Pupload](https://github.com/gcrevell/pupload-server)'s web pages do:

- **Surfaces:** `--surface-page` for the page, `--surface-panel` for cards and panels,
  `--surface-raised` a step above them, and `--surface-sunken` for text fields. All
  four are neutral grey.
- **Borders:** `--border-default` for edges and dividers, and `--border-muted` where
  a border needs more contrast, such as around a text field.
- **Text:** `--text-primary`, `--text-secondary` and `--text-muted`, plus
  `--text-on-accent` for text on an accent fill.
- **Accent:** `--accent-primary` is the brand colour, `--accent-primary-deep` its
  filled variant, and `--accent-secondary` the warm counterpoint.
- **State:** `--state-error`, `--state-warning`, `--state-info` and `--state-success`.
- **Neon:** the `--syn-*` hues, for tags, chips and chart series that need many
  distinct colours.

The dark values of the text, accent, state and neon colours come from
[`color-palette.json`](color-palette.json), where each colour's `use` says what it's
for. The surfaces, the borders and every light value are the kit's own. In light mode,
`--accent-primary` is the palette's `primaryDeep`.

The palette's `surface` and `border` colours are the violet ground the theme started
with, and its `usageNotes` still describe it. The Obsidian theme still uses them, but
new designs use the kit's grey surfaces instead.

## Design rules

The example pages follow these rules. Keep them in anything built on the design
language.

- **Light and dark.** Pages follow the system's setting, and the theme picker at the
  top right overrides it. The choice is saved in `localStorage` as `theme`, so it
  carries across the pages.
- **Elevation is a surface step plus a 1px border.** The page sits on
  `--surface-page`, and cards and panels on `--surface-panel`, edged with a 1px
  `--border-default`. Nothing has a shadow, except on the iOS page, which keeps iOS's
  own shadows on sheets, menus and the tab bar.
- **The primary button rests on `--accent-primary-deep` and brightens to
  `--accent-primary-hover` on hover**, the reverse of the usual darken-on-hover. The secondary
  button is a purple outline and text on no fill, and takes a 12% purple tint on
  hover. The danger and danger-secondary buttons are the same in the error red. In dark
  mode, a disabled button turns flat grey.
- **Pills, tags, chips, alerts and icon tiles are tints:** their colour at 15% opacity,
  under text in the full colour. The iOS page's small icon tiles and avatar use 18%.
- **Touch comes first.** Controls are at least 44px tall, text fields use 16px text so
  iOS doesn't zoom into them, and hover styles sit inside `@media (hover: hover)` so
  they don't stick after a tap.
- **Only controls move.** The select, action menu, popover, tabs, toasts, segmented
  control, switches and progress bars animate as they open, slide or change, and so
  does the theme picker. Hover states snap. With reduced motion on, everything stops
  except the spinner, which slows down.
- **Build from the components page.** It has every control the web pages use, from
  buttons and text fields to selects, dialogs and toasts. A new page uses those rather
  than drawing its own.

## Checking a change

The colours are copied, not imported. A colour change goes into
[`kit/tokens.css`](kit/tokens.css). If it changes one of the palette's colours, it also
goes into `color-palette.json` and `obsidian/theme.css`
([its README](obsidian/README.md#structure-of-themecss) says where). Projects built on
the colours keep their own copies too.

Each example page carries a copy of the kit in its `<style data-kit>` and
`<script data-kit>` blocks. After changing anything in `kit/`, copy it into the pages.
This needs Node.js:

```sh
node kit/inline.mjs example-*.html
```

Open the example pages in a browser and look them over, in light and dark, and at a
phone's width as well as a laptop's. On macOS:

```sh
open example-*.html
```

If the change alters how they look, retake the screenshots. This drives your installed
Chrome headlessly at 1512 × 982 and 2x, a 14" MacBook Pro's screen, in light and dark:

```sh
for scheme in light dark; do
  for page in example-dashboard example-landing example-ios; do
    npx playwright-core@1.64.1 screenshot --channel chrome --device "Desktop Chrome HiDPI" \
      --viewport-size 1512,982 --color-scheme $scheme --full-page "$page.html" "docs/$page-$scheme.png"
  done
  npx playwright-core@1.64.1 screenshot --channel chrome --device "Desktop Chrome HiDPI" \
    --viewport-size 1512,982 --color-scheme $scheme example-components.html "docs/example-components-$scheme.png"
done
```

To check the Obsidian theme, install it in a vault as
[its README](obsidian/README.md#install) describes.

## Used by

- [dotfiles](https://github.com/gcrevell/dotfiles): its Claude Code theme and status
  line, and the zsh prompt.
- [Pupload](https://github.com/gcrevell/pupload-server): its web pages, which the example
  pages share their surfaces, light mode and controls with.

## License

[MIT](LICENSE)
