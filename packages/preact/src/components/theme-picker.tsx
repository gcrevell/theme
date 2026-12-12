import type { ComponentChild, TargetedFocusEvent, TargetedKeyboardEvent } from 'preact'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { css } from 'goober'
import { Moon, Sun, SunMoon, X, type LucideIcon } from 'lucide-preact'
import { color } from '../color.ts'
import { applyTheme, currentTheme, type Theme } from '../theme.ts'
import { visuallyHiddenClass } from '../visually-hidden.ts'
import { joinClasses } from './panel.tsx'

const themes: Theme[] = ['auto', 'light', 'dark']
const titles: Record<Theme, string> = { auto: 'Auto', light: 'Light', dark: 'Dark' }
const icons: Record<Theme, LucideIcon> = { auto: SunMoon, light: Sun, dark: Moon }
const steps: Record<string, number | undefined> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

const round = `
  -webkit-tap-highlight-color: transparent;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid ${color.borderDefault};
  border-radius: 22px;
  background: ${color.surfacePanel};
  color: ${color.textSecondary};
  cursor: pointer;
  &:focus-visible { outline: 2px solid ${color.accentPrimary}; outline-offset: 2px; }
  @media (hover: hover) {
    &:hover { color: ${color.textPrimary}; border-color: ${color.borderMuted}; }
  }
`

const pickerClass = css`
  position: relative;
  display: inline-flex;
`

const triggerClass = css`
  ${round}
  position: relative;
  z-index: 1;
  .theme-picker[data-open] & { background: ${color.surfaceRaised}; color: ${color.textPrimary}; }
  @media (prefers-reduced-motion: no-preference) {
    transition: background-color 160ms, border-color 160ms, color 160ms;
  }
`

const iconsClass = css`
  display: grid;
  & > svg {
    grid-area: 1 / 1;
    width: 20px;
    height: 20px;
    opacity: 0;
    transform: rotate(-90deg) scale(0.5);
  }
  :root:not([data-theme]) & > [data-icon="auto"],
  :root[data-theme="light"] & > [data-icon="light"],
  :root[data-theme="dark"] & > [data-icon="dark"],
  .theme-picker[data-open] & > [data-icon="close"] { opacity: 1; transform: none; }
  .theme-picker[data-open] & > svg:not([data-icon="close"]) { opacity: 0; transform: rotate(90deg) scale(0.5); }
  @media (prefers-reduced-motion: no-preference) {
    & > svg { transition: opacity 180ms, transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }
  }
`

const optionsClass = css`
  position: absolute;
  inset: 0;
  visibility: hidden;
  .theme-picker[data-open] & { visibility: visible; }
  @media (prefers-reduced-motion: no-preference) {
    transition: visibility 0s 220ms;
    .theme-picker[data-open] & { transition: visibility 0s; }
  }
`

const optionClass = css`
  ${round}
  --angle: 180deg;
  --open-delay: 0ms;
  --close-delay: 60ms;
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: rotate(var(--angle)) translateX(0) rotate(calc(-1 * var(--angle))) scale(0.4);
  & > svg { width: 18px; height: 18px; }
  &:nth-child(2) { --angle: 135deg; --open-delay: 40ms; --close-delay: 30ms; }
  &:nth-child(3) { --angle: 90deg; --open-delay: 80ms; --close-delay: 0ms; }
  .theme-picker[data-open] & {
    opacity: 1;
    transform: rotate(var(--angle)) translateX(76px) rotate(calc(-1 * var(--angle))) scale(1);
  }
  @media (prefers-reduced-motion: no-preference) {
    transition: transform 160ms cubic-bezier(0.4, 0, 1, 1) var(--close-delay), opacity 120ms var(--close-delay);
    .theme-picker[data-open] & { transition: transform 320ms cubic-bezier(0.34, 1.4, 0.64, 1) var(--open-delay), opacity 120ms var(--open-delay); }
  }
  &[aria-pressed="true"] {
    border-color: ${color.accentPrimary};
    background: color-mix(in srgb, ${color.accentPrimary} 18%, ${color.surfacePanel});
    color: ${color.accentPrimary};
  }
`

export interface ThemePickerProps {
  /**
   * The localStorage key the choice is saved under. The page has to read the same key before its first paint,
   * or a saved theme flashes the wrong one. Put this in the `<head>`, with the same key:
   * `<script>try { const theme = localStorage.getItem('theme'); if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme } catch {}</script>`
   */
  storageKey?: string
}

export function ThemePicker({ storageKey = 'theme' }: ThemePickerProps): ComponentChild {
  const [theme, setTheme] = useState(currentTheme)
  const [open, setOpen] = useState(false)
  const optionsId = useId()
  const picker = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const closeTimer = useRef(0)

  function show(next: boolean, { returnFocus = false } = {}) {
    clearTimeout(closeTimer.current)
    setOpen(next)
    if (!next && returnFocus) trigger.current?.focus()
  }

  function pick(value: Theme) {
    applyTheme(value, storageKey)
    setTheme(value)
    closeTimer.current = window.setTimeout(() => show(false, { returnFocus: true }), 200)
  }

  function moveFocus(event: TargetedKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) return show(false, { returnFocus: true })
    const step = steps[event.key]
    const options = [...panel.current!.children] as HTMLElement[]
    const index = options.indexOf(document.activeElement as HTMLElement)
    if (step === undefined || index === -1) return
    event.preventDefault()
    options[(index + step + options.length) % options.length].focus()
  }

  function closeOnFocusOutside(event: TargetedFocusEvent<HTMLDivElement>) {
    if (event.relatedTarget !== null && !event.currentTarget.contains(event.relatedTarget as Node)) show(false)
  }

  useLayoutEffect(() => {
    if (open) panel.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    function closeOnPointerOutside(event: PointerEvent) {
      if (!picker.current?.contains(event.target as Node)) show(false)
    }
    document.addEventListener('pointerdown', closeOnPointerOutside)
    return () => document.removeEventListener('pointerdown', closeOnPointerOutside)
  }, [open])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return (
    <div class={joinClasses('theme-picker', pickerClass)} data-open={open || undefined} onKeyDown={moveFocus} onFocusOut={closeOnFocusOutside} ref={picker}>
      <button class={joinClasses('theme-picker-trigger', triggerClass)} type="button" aria-expanded={open} aria-controls={optionsId} aria-label={`Theme: ${titles[theme]}`} onClick={() => show(!open)} ref={trigger}>
        <span class={joinClasses('theme-picker-icons', iconsClass)}>
          {themes.map((value) => {
            const ThemeIcon = icons[value]
            return <ThemeIcon key={value} data-icon={value} />
          })}
          <X data-icon="close" />
        </span>
      </button>
      <div class={joinClasses('theme-picker-options', optionsClass)} id={optionsId} role="group" aria-label="Theme" inert={!open} ref={panel}>
        {themes.map((value) => {
          const ThemeIcon = icons[value]
          return (
            <button key={value} class={joinClasses('theme-picker-option', optionClass)} type="button" value={value} aria-pressed={value === theme} title={titles[value]} onClick={() => pick(value)}>
              <ThemeIcon />
              <span class={joinClasses('visually-hidden', visuallyHiddenClass)}>{titles[value]}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
ThemePicker.displayName = 'ThemePicker'
