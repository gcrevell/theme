# Satellite Nebula for T3 Code

A [T3 Code](https://t3.codes) theme built on the palette's grey surfaces and purple
accent, with a dark and a light variant. [`theme.json`](theme.json) is the whole theme.

- **Surfaces:** `surface.page` is the canvas, sidebar and toolbar; `surface.panel` is
  cards and the conversation; `surface.raised` is hover, selected and overlay states.
- **Accent:** filled controls rest on `accent.primaryDeep` and brighten to
  `accent.primaryHover`. Focus rings and the active-row tint use `accent.primary`.
- **Errors, warnings and updates** use the palette's `state` colours, as 15% tints.
- **Search matches** use `syntax.amber`, and the active match `accent.secondary`.

## Install

Ask T3 Code's agent to publish it with `t3_theme_set`, passing the contents of
`theme.json` and `themeId: "satellite-nebula"`, or copy `theme.json` to
`~/.t3/userdata/themes/satellite-nebula.json` and pick **Satellite Nebula** in settings.
