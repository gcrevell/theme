# Satellite Nebula — Obsidian theme

An Obsidian theme in dark and light, built from
[`color-palette.json`](../../color-palette.json): gray surfaces and borders, `#AE50FE`
purple as the brand accent, `#FF580C` orange as a warm counterpoint, and the palette's
neon spread (cyan, teal, mint, lavender, amber, rose, …) for heading levels, callouts,
tags and code syntax.

- **Surfaces:** `surface.page` is the sidebars, ribbon, title bar and status bar;
  `surface.panel` is the note, modals and menus; `surface.raised` is hover and
  selected states; `surface.sunken` is code blocks and text fields.
- **Accent:** filled controls (buttons, checkboxes, toggles) rest on
  `accent.primaryDeep` and brighten to `accent.primaryHover`. Links and tags use
  `syntax.lavender` in dark mode, since `accent.primary` is short of AA for small text
  on a panel, and `accent.primary` in light mode.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Theme metadata Obsidian reads to list the theme |
| `theme.css` | The theme itself |

## Install

Copy this folder into your vault's themes directory, keeping the folder name equal to
the `name` in `manifest.json`:

```sh
# from the repo root
mkdir -p "/path/to/vault/.obsidian/themes/Satellite Nebula"
cp "app themes/obsidian/manifest.json" "app themes/obsidian/theme.css" "/path/to/vault/.obsidian/themes/Satellite Nebula/"
```

Then in Obsidian: **Settings → Appearance → Themes → Satellite Nebula**. It follows
**Base color scheme**, so pick **Dark**, **Light** or **Adapt to system**.

For live editing while you tweak `theme.css`, symlink instead of copying:

```sh
ln -s "$(pwd)/app themes/obsidian" "/path/to/vault/.obsidian/themes/Satellite Nebula"
```

Obsidian picks up CSS changes on save; use **Ctrl/Cmd+P → Reload app without saving**
if a change doesn't appear.

## Structure of `theme.css`

1. **Raw palette** — the palette's colors as `--sn-*` variables, once under
   `.theme-dark` with the dark values and once under `.theme-light` with the light ones,
   plus `--accent-h/s/l` for `accent.primary` in each mode so Obsidian's derived accent
   shades stay on-palette.
2. **Named color hooks** — Obsidian's `--color-red/orange/yellow/green/cyan/blue/purple/pink`.
3. **Semantic variables** — the `--color-base-00…100` scale and Obsidian's semantic
   variables, all pointing at `--sn-*`.
4. **Callouts** — state and syntax hues mapped onto the callout types.
5. **Editor & reading view**, **code blocks**, **chrome**, **tags**, **graph/canvas**,
   **misc polish**.

Because steps 1–3 are all variables, most recoloring means editing a single `--sn-*`
value rather than hunting selectors.
