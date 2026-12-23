# @satellite-nebula/preact

Preact components for the [Satellite Nebula](https://github.com/gcrevell/theme) design language: neutral gray surfaces in light and dark, a purple accent, and a color palette you can override from your own CSS.

## Install

```sh
npm install @satellite-nebula/preact preact lucide-preact
```

`preact` and `lucide-preact` are peer dependencies.

## Use

Import the color tokens once per page, then use the components:

```tsx
import '@satellite-nebula/preact/tokens.css'
import { Button } from '@satellite-nebula/preact'
import { Plus } from 'lucide-preact'

export function NewProject() {
  return <Button variant="primary" icon={Plus}>New project</Button>
}
```

`Button` takes `variant` (`primary`, `secondary` or `tertiary`), `color`, `icon`, `block`, and `as="a"` for links. An icon-only button needs an `aria-label`.

`Panel` is a bordered box that takes the attributes of a `div`. `Card` is a `Panel` named by its `title`, with an optional `subtitle` in its head; its children are the body, and optional `actions` sit in a row under it.

`EmptyState` is a centered block that says what is missing: a `title` (a level-3 heading), an optional `icon` in a tile, its children as the explanation, and optional `actions`, usually buttons.

`Sheet` is a modal dialog: a bottom sheet on a phone, and a 400px drawer on the right from 600px wide. It takes `open`, a `title`, `onClose`, an optional `footer` and its children as the body. `onClose` runs for the close button, a click on the backdrop and Escape; closing by setting `open` to `false` doesn't call it. It slides in and out, and closes at once when the user prefers reduced motion.

`CopyButton` is an icon button that copies its `text`. It takes a `label` (the button's accessible name), a `look` (`icon` or `outlined`), `disabled` and `onCopyFail`. It uses `navigator.clipboard`, falls back to `execCommand('copy')` where that is missing or refuses, such as on a page served over plain `http://`, and calls `onCopyFail` when both fail.

`ThemePicker` is a round button that fans out three options: Auto, Light and Dark. A pick sets `data-theme` on `<html>` (Auto removes it) and saves it in `localStorage` under `storageKey`, which defaults to `theme`. The page has to apply the saved choice before its first paint, or it flashes the wrong theme. Put this in the `<head>`, with the same key:

```html
<script>try { const theme = localStorage.getItem('theme'); if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme } catch {}</script>
```

Opening the picker focuses the pressed option, and the arrow keys move between the options. A pick closes it after 200 ms, and Escape, a pointer press outside or focus moving outside closes it. A pick or Escape returns focus to the button. The options fan out and fold back in, and the button's icon turns into an X, unless the user prefers reduced motion, which opens and closes it at once.

`Pill` is a small label. It takes `tone` (`neutral`, `accent`, `success`, `warning`, `error`, `info` or one of the 13 syntax hues, `cyan` through `jade`) and an `icon`, a Lucide icon drawn before its text.

`Progress` takes `value`, `max` (default 100), a required `label` that names it for screen readers, `tone` (`accent`, `success`, `warning`, `error` or `info`), and `animated` to slide to a new value.

`Spinner` takes a required `label`, shown after the ring, and `size` (`small` or `large`). It adds no live region, so wrap it in your own if the label should be announced.

`Wordmark` takes the app's `name` and its `glyph`, a Lucide icon or any component that draws an `<svg>`. The glyph is drawn at 62.5% of the tile, so give it no padding of its own. Size it with `--wordmark-gap`, `--wordmark-font-size`, `--wordmark-tile-size` and `--wordmark-tile-radius`, set on a parent element.

`Tabs` is a row of links drawn like tabs, in a `<nav>` named by its required `label`. It takes `links`, a list of `{ href, name }`, and `current`, the `href` of the open page, which gets `aria-current="page"` and an underline. On a narrow screen the row scrolls sideways.

`TextField` is a label over an `<input>`. It takes a required `label`, any `<input>` prop, and `disableAutocapitalize`, `disableAutocorrect` and `disableSpellcheck`. Set `--input-background` to change the input's background.

`Switch` is a checkbox drawn as an iOS switch, for a setting that applies at once. It takes `label`, drawn on its left, and any `<input>` prop such as `checked`, `disabled` and `onChange`. Without a `label`, give it an `aria-label` or `aria-labelledby`.

`Select` is a button that opens a list of choices and picks one. It takes a `label` drawn above it, or an `aria-labelledby` instead when the page names it elsewhere, `options` (each a `value`, a `label` and an optional `description` shown under it), `value`, `onChange(value)` and `disabled`.

Opening the list focuses the chosen option. The up and down arrows open it from the button, then move between the options and wrap around; Home and End go to the first and last, and Enter or Space picks. A pick or Escape closes it and returns focus to the button. A pointer press outside, focus moving outside, or `disabled` turning on closes it and leaves focus alone. The list fades and scales in and out, unless the user prefers reduced motion, which opens and closes it at once.

## Change a color

`tokens.css` defines every color as a custom property, such as `--accent-primary`, inside `@layer satellite-nebula`. Your own unlayered CSS beats any layered rule, so a `:root` of yours wins wherever it loads:

```css
:root {
  --accent-primary: light-dark(#0b6bcb, #6cb2ff);
  --accent-primary-deep: light-dark(#0b6bcb, #1a5fb0);
  --accent-primary-hover: light-dark(#2870c4, #2f7fd8);
}
```

The primary button rests on `--accent-primary-deep` and brightens to `--accent-primary-hover` on hover, so change all three together.

## License

[MIT](https://github.com/gcrevell/theme/blob/main/LICENSE)
