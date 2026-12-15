import type { ComponentChild } from 'preact'
import { css, keyframes } from 'goober'
import { color } from '../color.ts'

const spin = keyframes`
  to { rotate: 1turn; }
`

const labelClass = css`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: ${color.textSecondary};
`

const largeLabelClass = css`
  gap: 14px;
`

const ringClass = css`
  box-sizing: border-box;
  display: inline-block;
  width: 20px;
  height: 20px;
  flex: none;
  border: 2px solid color-mix(in srgb, currentColor 22%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  color: ${color.accentPrimary};
  animation: ${spin} 0.8s linear infinite;
  @media (prefers-reduced-motion: reduce) { animation-duration: 2.4s; }
`

const largeRingClass = css`
  width: 32px;
  height: 32px;
  border-width: 3px;
`

export interface SpinnerProps {
  label: string
  size?: 'small' | 'large'
}

export function Spinner({ label, size = 'small' }: SpinnerProps): ComponentChild {
  const large = size === 'large'
  return (
    <span class={`labeled-spinner ${labelClass}${large ? ` ${largeLabelClass}` : ''}`}>
      <span class={`spinner ${ringClass}${large ? ` spinner--lg ${largeRingClass}` : ''}`} aria-hidden="true" />
      {label}
    </span>
  )
}
Spinner.displayName = 'Spinner'
