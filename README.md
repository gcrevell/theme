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
| [`color-palette.json`](color-palette.json) | The palette, and the source of truth for its colours, each with a dark and a light value |
| [`kit/`](kit) | The palette as CSS custom properties ([`tokens.css`](kit/tokens.css), generated from it by [`scripts/build-tokens.mjs`](scripts/build-tokens.mjs)), and the component styles and theme picker the example pages share |
| [`packages/preact/`](packages/preact) | `@satellite-nebula/preact`, the Preact components built on the palette, with [`color.ts`](packages/preact/src/color.ts) naming each color |
| [`Package.swift`](Package.swift), [`Sources/SatelliteNebula/`](Sources/SatelliteNebula) | `SatelliteNebula`, a Swift package for iOS and macOS apps, with the palette as SwiftUI colors in [`Palette.swift`](Sources/SatelliteNebula/Palette.swift) |
| [`example-dashboard.html`](example-dashboard.html), [`example-landing.html`](example-landing.html) | A sample dashboard and landing page |
| [`example-ios.html`](example-ios.html) | A sample iPhone app, drawn as four screens with native iOS controls |
| [`example-components.html`](example-components.html) | Every control the web pages use, each with a live demo and the props its component takes |
| [`app themes/`](app%20themes) | The palette as themes for other apps: [`obsidian/`](app%20themes/obsidian/README.md), an Obsidian theme in dark and light on the gray surfaces, [`xcode/`](app%20themes/xcode), an Xcode color theme, and [`t3/`](app%20themes/t3/README.md), a T3 Code theme in dark and light on the grey surfaces |

Each example page is a single self-contained file, with its own copy of the kit.

## Using the palette

The palette lives in [`color-palette.json`](color-palette.json), where each color has a
`dark` and a `light` value and they're grouped by role:

- **`surface`**: neutral greys. `page` for the page, `panel` for cards and panels,
  `raised` a step above them, and `sunken` for text fields.
- **`border`**: `default` for edges and dividers, and `muted` where a border needs
  more contrast, such as around a text field.
- **`text`**: `primary`, `secondary` and `muted`, plus `onAccent` for text on an
  accent fill.
- **`accent`**: `primary` is the brand colour, `primaryDeep` its filled variant,
  `primaryHover` a filled button on hover, and `secondary` the warm counterpoint.
- **`state`**: `error`, `warning`, `info` and `success`, each with an `Alt` fill
  variant.
- **`syntax`**: named neon hues for code, and for tags, chips and chart series that
  need many distinct colours.
- **`overlay`**: `scrim`, which dims the page behind a dialog or sheet.

Each colour's `use` says what it's for, and the `usageNotes` at the end of the file
explain how the groups work together.

For a web page, start from [`kit/tokens.css`](kit/tokens.css). It's generated from the
palette, and holds the same colors as CSS custom properties, each a `light-dark()` pair
named after the palette: `surface.page` is `--surface-page`, and `syntax.cyan` is
`--syn-cyan`. They sit in an `@layer satellite-nebula`, so a page's own unlayered `:root`
overrides any of them wherever its CSS loads.

The surfaces were once a dark violet ramp, from the VS Code theme the palette started
as. Grey surfaces replaced it, the way [Pawlaroid](https://github.com/gcrevell/pawlaroid-server)'s
web pages look, along with a light mode. The Xcode theme in
[`app themes/`](app%20themes) still uses the violet ramp.

### In an iOS or macOS app

Add this repo as a Swift package in Xcode (**File › Add Package Dependencies**, then
`https://github.com/gcrevell/theme`), pinned to an exact version: a tag such as
`v2026.12.4`, which SwiftPM reads as 2026.12.4. Then `import SatelliteNebula`. Each
palette color is a `Color` that switches with the appearance, named as in `color.ts`:
`surface.page` is `Color.surfacePage`, and `accent.primaryDeep` is
`Color.accentPrimaryDeep`. `Palette.swift` is generated from the palette too, so don't
edit it by hand. `Color(light:dark:)` makes a color of the app's own from two hex values.

The design rules below are in Swift too. `color.tint` is a color at 15%, for the fill
under a pill or an icon badge, `tileTint` is 18% and `faintTint` is 10%.
`Color.controlFill` is the gray behind a text field or gray button, and `CornerRadius`
has the corners of a card, a text field and an icon tile.

Its views are SwiftUI versions of the web components, each with an Xcode preview:

- `Pill`: a short status, like Connected, in its tone. It leads with a dot, or with a symbol, and
  `showsDot: false` leaves the dot out for a category, like a type.
- `Callout`: an error, a warning or a tip, like the web `Alert`. VoiceOver reads out an
  error or warning when it appears.
- `FormField`: a text field's box, with its label above it and a ring while it's focused or
  wrong, like the web `TextField`. `ClearButton` empties it.
- `GrayCapsuleButtonStyle` (`.grayCapsule`): a full-width button on a gray capsule, with its
  label in the accent or another tint, or in `textMuted` while it's disabled.
- `IconBadge`: an SF Symbol on a circle of its tint, or on a rounded tile with `shape: .tile`, as
  on a list row.
- `Card`: a panel headed by an icon badge, a title, an optional subtitle under it and an optional
  pill, like the web `Card`.
- `StatTile`: a label over one large figure, with an optional unit and lines below, such as a
  change against the last period. Two to a row in a `Grid`.
- `SegmentedPicker`: segments with optional icons that stack at accessibility text sizes,
  which SwiftUI's segmented `Picker` doesn't do.
- `Toast`: a short notice on glass with an optional action, such as Undo, like the toasts on the
  components page. `.toast($toast)` floats it over the page and clears it after six seconds.

`.readableColumn()` keeps a page to a readable width on an iPad or a Mac window, and
`.animationUnlessReduceMotion(value:)` animates a change unless Reduce Motion is on.

The package needs iOS 18 or macOS 14. An app still needs its own `AccentColor` asset,
set to `accent.primary`, for the system controls that take the app's tint.

## Design rules

The example pages follow these rules. Keep them in anything built on the palette.

- **Light and dark.** Pages follow the system's setting, and the theme picker at the
  top right overrides it. The choice is saved in `localStorage` as `theme`, so it
  carries across the pages.
- **Elevation is a surface step plus a 1px border.** The page sits on
  `--surface-page`, and cards and panels on `--surface-panel`, edged with a 1px
  `--border-default`. Nothing has a shadow, except on the iOS page, which keeps iOS's
  own shadows on sheets, menus and the tab bar.
- **The primary button rests on `--accent-primary-deep` and brightens to
  `--accent-primary-hover` on hover**, the reverse of the usual darken-on-hover. The secondary
  button is a purple outline and text on no fill, and takes a 10% purple tint on
  hover. The danger and danger-secondary buttons are the same in the error red. In dark
  mode, a disabled button turns flat grey.
- **Pills, tags, chips, alerts and icon tiles are tints:** their colour at 15% opacity,
  under text in the full colour. Avatars and the iOS page's small icon tiles use 18%.
  Purple text is the exception: wherever it sits on a purple tint, such as a pill or
  the active nav item, the tint is 10%, because a heavier one costs dark mode's
  `#AE50FE` too much contrast.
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

## Viewing the components

[Storybook](https://storybook.js.org) shows each component of
[`packages/preact/`](packages/preact) in auto, light and dark, at the sizes of an iPhone
18 Pro Max, an iPad mini and a 14" MacBook Pro, with a docs page and props table for each
component. It's published at <https://gcrevell.github.io/theme/>, and updated whenever a
change to the package, the tokens or Storybook reaches `main`. To run it locally:

```sh
npm install
npm run storybook
```

Then open <http://localhost:6006>. In T3 Code, the Storybook action in [`t3.json`](t3.json) does
all of this and opens it in the preview.

## Checking a change

A color change goes into [`color-palette.json`](color-palette.json), and then
`npm run tokens` regenerates [`kit/tokens.css`](kit/tokens.css),
`packages/preact/src/color.ts` and `Sources/SatelliteNebula/Palette.swift` from it. It also goes into
`app themes/obsidian/theme.css` if the theme uses that color
([its README](app%20themes/obsidian/README.md#structure-of-themecss) says where), which
keeps its own copy. So do the projects built on the palette.

CI runs seven checks on every pull request. Run them locally, with Node.js 26 and Xcode,
before you push:

```sh
npm install
npm test
npm run typecheck
npm run lint
npm run tokens -- --check
npm run build
npm run build-storybook
xcodebuild -scheme SatelliteNebula -destination 'generic/platform=iOS Simulator' build
xcodebuild -scheme SatelliteNebula -destination 'generic/platform=macOS' build
```

`npm test` runs the script tests and the tests of `packages/preact`, `npm run typecheck`
type-checks the package, `npm run lint` lints it with ESLint and the React hooks rules,
and `npm run tokens -- --check` fails if the generated files are out of date with the
palette. `npm run build` builds the package, and
`npm run build-storybook` builds Storybook. The two `xcodebuild`s build the Swift package
for iOS and for the Mac, and each should finish with no warnings.

Each example page carries a copy of the kit in its `<style data-kit>` and
`<script data-kit>` blocks. After changing anything in `kit/`, copy it into the pages:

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
[its README](app%20themes/obsidian/README.md#install) describes.

## Releases

Every push to `main` is tagged with a CalVer version, `vYYYY.M.N`
([`version.yml`](.github/workflows/version.yml)). If the push changed anything
`@satellite-nebula/preact` ships, in `packages/preact/` or `kit/tokens.css`, the
workflow publishes the package to [npm](https://www.npmjs.com/package/@satellite-nebula/preact)
at that version, with provenance and no stored token. A push that only touches the
docs or the example pages gets a tag and no release. The Swift package needs no release:
SwiftPM reads each tag as a version. The npm package's
[README](packages/preact/README.md) says how to use it.

## Used by

- [dotfiles](https://github.com/gcrevell/dotfiles): its Claude Code theme and status
  line, and the zsh prompt.
- [Pawlaroid](https://github.com/gcrevell/pawlaroid-server): its web pages, which the example
  pages share their surfaces, light mode and controls with.
- [Pawlaroid for iOS](https://github.com/gcrevell/pawlaroid-ios): its colors and shared
  views, from the Swift package.

## License

[MIT](LICENSE)
