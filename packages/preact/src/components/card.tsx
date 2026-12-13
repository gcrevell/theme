import type { ComponentChild, ComponentChildren, HTMLAttributes } from 'preact'
import { useId } from 'preact/hooks'
import { css } from 'goober'
import { color } from '../color.ts'
import { joinClasses, panelClass } from './panel.tsx'

const headClass = css`
  margin-bottom: 20px;
  @media (width < 600px) { margin-bottom: 16px; }
  & h2 { margin: 0; font-size: 16px; line-height: 1.3; }
`

const subtitleClass = css`
  margin: 2px 0 0;
  font-size: 13px;
  color: ${color.textMuted};
`

const actionsClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
  @media (width < 600px) { margin-top: 16px; }
`

type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  title: ComponentChildren
  subtitle?: ComponentChildren
  actions?: ComponentChildren
}

export function Card({ title, subtitle, actions, class: customClass, className, children, ...props }: CardProps): ComponentChild {
  const id = useId()
  return (
    <section {...props} class={joinClasses('panel', 'card', panelClass, customClass, className)} aria-labelledby={id}>
      <div class={joinClasses('panel-head', headClass)}>
        <h2 id={id}>{title}</h2>
        {subtitle != null && <p class={joinClasses('panel-sub', subtitleClass)}>{subtitle}</p>}
      </div>
      {children}
      {actions != null && <div class={joinClasses('panel-actions', actionsClass)}>{actions}</div>}
    </section>
  )
}
Card.displayName = 'Card'
