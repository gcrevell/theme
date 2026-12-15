import type { VNode } from 'preact'
import { css } from 'goober'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-preact'
import { color } from '../color.ts'

export type AlertVariant = 'error' | 'warning' | 'info' | 'success'

const icons = {
  error: CircleAlert,
  warning: TriangleAlert,
  info: Info,
  success: CircleCheck,
}

const baseClass = css`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 0;
  padding: 12px;
  border-radius: var(--radius-control);
  font-size: 14px;
  &[hidden] { display: none; }
  & > .alert-icon { width: 20px; height: 20px; flex: none; margin-top: 1px; }
  & > .alert-body { display: grid; gap: 2px; min-width: 0; }
  & .alert-title { font-weight: 700; }
`

const tinted = (stateColor: string) => css`
  background: color-mix(in srgb, ${stateColor} 15%, transparent);
  color: ${stateColor};
`

const variantClasses = {
  error: tinted(color.stateError),
  warning: tinted(color.stateWarning),
  info: tinted(color.stateInfo),
  success: tinted(color.stateSuccess),
}

export interface AlertProps {
  message: VNode | string | null
  variant: AlertVariant
  title?: string
  announce?: boolean
}

export function Alert({ message, variant, title, announce = true }: AlertProps) {
  const Glyph = icons[variant]
  return (
    <div class={`alert alert--${variant} ${baseClass} ${variantClasses[variant]}`} role={variant === 'error' && announce ? 'alert' : undefined} hidden={message === null}>
      <Glyph class="alert-icon" />
      <div class="alert-body">
        {title !== undefined && <strong class="alert-title">{title}</strong>}
        <span>{message}</span>
      </div>
    </div>
  )
}
Alert.displayName = 'Alert'
