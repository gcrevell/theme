import { createElement, type ComponentChild } from 'preact'
import { css } from 'goober'
import type { LucideIcon } from 'lucide-preact'
import { color } from '../color.ts'

const wordmarkClass = css`
  display: inline-flex;
  align-items: center;
  gap: var(--wordmark-gap, 10px);
  font-weight: 700;
  font-size: var(--wordmark-font-size, 18px);
  letter-spacing: 0.01em;
  color: ${color.textPrimary};
`

const tileClass = css`
  --tint: color-mix(in srgb, ${color.accentPrimary} 18%, transparent);
  display: grid;
  place-items: center;
  width: var(--wordmark-tile-size, 32px);
  height: var(--wordmark-tile-size, 32px);
  border-radius: var(--wordmark-tile-radius, 9px);
  background: linear-gradient(
    light-dark(var(--tint), color-mix(in srgb, ${color.accentPrimary} 6%, ${color.surfacePage})),
    light-dark(var(--tint), color-mix(in srgb, ${color.accentPrimary} 2%, ${color.surfacePage}))
  );
  color: ${color.accentPrimary};
  & > svg { width: 62.5%; height: 62.5%; }
`

export type WordmarkProps = {
  /** The app's name, drawn after the tile */
  name: string
  /** The app's glyph, drawn inside the tile */
  glyph: LucideIcon
}

export function Wordmark({ name, glyph }: WordmarkProps): ComponentChild {
  return createElement('span', { class: `wordmark ${wordmarkClass}` },
    createElement('span', { class: `wordmark-tile ${tileClass}`, 'aria-hidden': 'true' }, createElement(glyph, null)),
    name)
}
Wordmark.displayName = 'Wordmark'
