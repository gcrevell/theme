import type { ComponentChild, HTMLAttributes } from 'preact'
import { css } from 'goober'
import { color } from '../color.ts'
import { joinClasses } from './panel.tsx'

const baseClass = css`
  position: relative;
  display: flex;
  gap: 4px;
  padding: 0 2px;
  overflow-x: auto;
  scrollbar-width: none;
  background: linear-gradient(${color.borderDefault}, ${color.borderDefault}) bottom / 100% 1px no-repeat;
  &::-webkit-scrollbar { display: none; }
  & a {
    -webkit-tap-highlight-color: transparent;
    position: relative;
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0 10px;
    color: ${color.textSecondary};
    font-size: 15px;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    @media (prefers-reduced-motion: no-preference) { transition: color 200ms ease; }
    @media (hover: hover) { &:hover { color: ${color.textPrimary}; } }
    &:focus-visible { outline: 2px solid ${color.accentPrimary}; outline-offset: -2px; border-radius: 6px 6px 0 0; }
  }
  & a[aria-current='page'] {
    color: ${color.textPrimary};
    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      border-radius: 1px;
      background: ${color.accentPrimary};
    }
  }
`

export type TabLinksProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'role'> & {
  label: string
  links: { href: string; name: string }[]
  current?: string
}

export function TabLinks({ label, links, current, class: customClass, className, ...props }: TabLinksProps): ComponentChild {
  return (
    <nav {...props} aria-label={label} class={joinClasses('tab-links', baseClass, customClass, className)}>
      {links.map(({ href, name }) => (
        <a key={href} href={href} aria-current={href === current ? 'page' : undefined}>{name}</a>
      ))}
    </nav>
  )
}
TabLinks.displayName = 'TabLinks'
