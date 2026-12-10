import { createElement, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ComponentChild, type ComponentChildren } from 'preact'
import { css } from 'goober'
import { color } from '../color.ts'

export const buttonColors = {
  'accent': color.accentPrimary,
  'accent-secondary': color.accentSecondary,
  'success': color.stateSuccess,
  'warning': color.stateWarning,
  'error': color.stateError,
  'info': color.stateInfo,
  'neutral': color.textSecondary,
}

export type ButtonColor = keyof typeof buttonColors | `#${string}`

const tint = `color-mix(in srgb, var(--button-color, ${color.accentPrimary}) 12%, transparent)`
const outlined = `
  background: transparent;
  color: var(--button-color, ${color.accentPrimary});
  @media (hover: hover) {
    &:hover:not(:disabled) { background: ${tint}; }
  }
`

const baseClass = css`
  -webkit-tap-highlight-color: transparent;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 20px;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  &:focus-visible { outline: 2px solid ${color.accentPrimary}; outline-offset: 2px; }
  &:disabled { cursor: default; opacity: 0.7; }
`

const variantClasses = {
  primary: css`
    --fill-dark: color-mix(in srgb, var(--button-color) 65%, ${color.surfacePage});
    --hover-light: color-mix(in srgb, var(--button-color) 85%, ${color.surfacePanel});
    --hover-dark: color-mix(in srgb, var(--button-color) 85%, ${color.surfacePage});
    background: light-dark(var(--button-color, ${color.accentPrimaryDeep}), var(--fill-dark, ${color.accentPrimaryDeep}));
    color: ${color.textOnAccent};
    @media (hover: hover) {
      &:hover:not(:disabled) {
        background: light-dark(var(--hover-light, ${color.accentPrimaryHover}), var(--hover-dark, ${color.accentPrimaryHover}));
      }
    }
  `,
  secondary: css`
    ${outlined}
    border-color: var(--button-color, ${color.accentPrimary});
  `,
  tertiary: css`
    ${outlined}
    padding-inline: 12px;
    &[aria-expanded="true"] { background: ${tint}; }
  `,
}

const neutralClass = css`
  @media (hover: hover) {
    &:is(.button--secondary, .button--tertiary):hover:not(:disabled) {
      background: ${color.surfaceRaised};
      color: ${color.textPrimary};
    }
  }
  &.button--secondary { border-color: ${color.borderDefault}; }
  &.button--tertiary[aria-expanded="true"] { background: ${color.surfaceRaised}; color: ${color.textPrimary}; }
`

const blockClass = css`
  width: 100%;
`

type ButtonStyle = {
  variant: 'primary' | 'secondary' | 'tertiary'
  /** A theme color by name follows light and dark mode; a hex value is the same in both. Without it, or with `accent`, the button is purple. */
  color?: ButtonColor
  block?: boolean
  children: ComponentChildren
}
type ButtonProps = ButtonStyle & (
  | ({ as?: 'button' } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'children'>)
  | ({ as?: 'a' } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'color' | 'children'>)
)

export function Button({ variant, color: colorName, block = false, as, style, class: customClass, className, children, ...props }: ButtonProps): ComponentChild {
  const classes = [
    'button', baseClass,
    `button--${variant}`, variantClasses[variant],
    ...(colorName === 'neutral' ? ['button--neutral', neutralClass] : []),
    ...(block ? ['button--block', blockClass] : []),
    customClass, className,
  ].filter(Boolean).join(' ')
  const tag = as ?? ('href' in props ? 'a' : 'button')
  return createElement(tag, { class: classes, style: withColor(style, colorName), ...props, ...(tag === 'button' && { type: props.type ?? 'button' }) }, children)
}

function withColor(style: ButtonProps['style'], name: ButtonColor | undefined) {
  if (name === undefined || name === 'accent') return style
  const value = name.startsWith('#') ? name : buttonColors[name as keyof typeof buttonColors]
  if (typeof style === 'string') return `--button-color: ${value}; ${style}`
  return { '--button-color': value, ...style }
}
