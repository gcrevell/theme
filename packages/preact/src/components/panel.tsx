import type { ComponentChild, HTMLAttributes } from 'preact'
import { css } from 'goober'
import { color } from '../color.ts'

export const panelClass = css`
  box-sizing: border-box;
  min-width: 0;
  padding: 20px 24px 24px;
  background: ${color.surfacePanel};
  border: 1px solid ${color.borderDefault};
  border-radius: var(--radius-panel);
  @media (width < 600px) { padding: 16px; }
`

export function joinClasses(...names: unknown[]): string {
  return names.filter((name): name is string => typeof name === 'string' && name !== '').join(' ')
}

export function Panel({ class: customClass, className, children, ...props }: HTMLAttributes<HTMLDivElement>): ComponentChild {
  return <div {...props} class={joinClasses('panel', panelClass, customClass, className)}>{children}</div>
}
Panel.displayName = 'Panel'
