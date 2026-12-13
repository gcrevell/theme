import { createElement, type ComponentChild, type ComponentChildren, type HTMLAttributes } from 'preact'
import { css } from 'goober'
import type { LucideIcon } from 'lucide-preact'
import { color } from '../color.ts'
import { joinClasses } from './panel.tsx'

const emptyClass = css`
  display: grid;
  justify-items: center;
  gap: 8px;
  max-width: 420px;
  margin: 0 auto;
  padding: 24px 0;
  text-align: center;
  & h3 { margin: 0; font-size: 18px; font-weight: 700; }
  & p { margin: 0; color: ${color.textSecondary}; }
`

const tileClass = css`
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: 8px;
  border-radius: 16px;
  background: color-mix(in srgb, ${color.accentPrimary} 15%, transparent);
  color: ${color.accentPrimary};
  & > svg { width: 26px; height: 26px; }
`

const actionsClass = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
`

type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  title: ComponentChildren
  icon?: LucideIcon
  actions?: ComponentChildren
}

export function EmptyState({ title, icon, actions, class: customClass, className, children, ...props }: EmptyStateProps): ComponentChild {
  return (
    <div {...props} class={joinClasses('empty', emptyClass, customClass, className)}>
      {icon && <span class={joinClasses('icon-tile', tileClass)} aria-hidden="true">{createElement(icon, null)}</span>}
      <h3>{title}</h3>
      {children != null && <p>{children}</p>}
      {actions != null && <div class={actionsClass}>{actions}</div>}
    </div>
  )
}
EmptyState.displayName = 'EmptyState'
