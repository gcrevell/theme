import { createElement, type ComponentChild, type ComponentChildren } from 'preact'
import { css } from 'goober'
import type { LucideIcon } from 'lucide-preact'
import { color } from '../color.ts'

export const pillTones = {
  neutral: color.textMuted,
  accent: color.accentPrimary,
  success: color.stateSuccess,
  warning: color.stateWarning,
  error: color.stateError,
  info: color.stateInfo,
  cyan: color.syntaxCyan,
  teal: color.syntaxTeal,
  lime: color.syntaxLime,
  amber: color.syntaxAmber,
  rose: color.syntaxRose,
  magenta: color.syntaxMagenta,
  lavender: color.syntaxLavender,
  periwinkle: color.syntaxPeriwinkle,
  steel: color.syntaxSteel,
  mint: color.syntaxMint,
  gold: color.syntaxGold,
  salmon: color.syntaxSalmon,
  jade: color.syntaxJade,
}

export type PillTone = keyof typeof pillTones

const baseClass = css`
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 1px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--pill-tone) var(--pill-tint, 15%), transparent);
  color: var(--pill-tone);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
  & > .pill-icon { width: 14px; height: 14px; flex: none; align-self: center; }
`

const toneClass = (tone: PillTone) => css`
  --pill-tone: ${pillTones[tone]};
  ${tone === 'accent' ? '--pill-tint: 10%;' : ''}
`

export type PillProps = {
  tone?: PillTone
  icon?: LucideIcon
  children: ComponentChildren
}

export function Pill({ tone = 'neutral', icon, children }: PillProps): ComponentChild {
  return (
    <span class={`pill pill--${tone} ${baseClass} ${toneClass(tone)}`}>
      {icon && createElement(icon, { class: 'pill-icon' })}
      {children}
    </span>
  )
}
Pill.displayName = 'Pill'
