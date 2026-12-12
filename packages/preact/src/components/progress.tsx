import { createElement, type ComponentChild, type HTMLAttributes } from 'preact'
import { css } from 'goober'
import { color } from '../color.ts'

export const progressTones = {
  accent: color.accentPrimary,
  success: color.stateSuccess,
  warning: color.stateWarning,
  error: color.stateError,
  info: color.stateInfo,
}

export type ProgressTone = keyof typeof progressTones

const baseClass = css`
  height: 8px;
  border-radius: 4px;
  background: ${color.borderDefault};
  & > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--progress-color, ${color.accentPrimary});
  }
`

const animatedClass = css`
  @media (prefers-reduced-motion: no-preference) {
    & > span { transition: width 450ms cubic-bezier(0.3, 0.7, 0.2, 1); }
  }
`

type ProgressProps = {
  value: number
  max?: number
  /** Names the bar for screen readers. */
  label: string
  tone?: ProgressTone
  /** Slide to the new width when `value` changes. */
  animated?: boolean
} & Omit<HTMLAttributes<HTMLDivElement>, 'value' | 'max' | 'label' | 'children'>

export function Progress({ value, max = 100, label, tone = 'accent', animated = false, style, class: customClass, className, ...props }: ProgressProps): ComponentChild {
  const clamped = Math.min(Math.max(value, 0), Math.max(max, 0))
  const classes = ['progress', baseClass, ...(animated ? ['progress--animated', animatedClass] : []), customClass, className].filter((name): name is string => typeof name === 'string' && name !== '').join(' ')
  return createElement('div', {
    class: classes,
    style: withTone(style, tone),
    role: 'progressbar',
    'aria-label': label,
    'aria-valuenow': clamped,
    'aria-valuemin': 0,
    'aria-valuemax': max,
    ...props,
  }, createElement('span', { style: { width: `${max > 0 ? (clamped / max) * 100 : 0}%` } }))
}
Progress.displayName = 'Progress'

function withTone(style: ProgressProps['style'], tone: ProgressTone) {
  if (tone === 'accent') return style
  if (typeof style === 'string') return `--progress-color: ${progressTones[tone]}; ${style}`
  return { '--progress-color': progressTones[tone], ...style }
}
