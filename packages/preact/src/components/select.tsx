import type { ComponentChild, TargetedFocusEvent, TargetedKeyboardEvent } from 'preact'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { css, keyframes } from 'goober'
import { Check, ChevronDown } from 'lucide-preact'
import { color } from '../color.ts'
import { joinClasses } from './panel.tsx'
import { fieldClass, labelClass } from './text-field.tsx'

const listIn = keyframes`from { opacity: 0; transform: translateY(-4px) scale(0.97); }`
const listOut = keyframes`to { opacity: 0; transform: translateY(-4px) scale(0.97); }`

const selectClass = css`position: relative;`

const buttonClass = css`
  -webkit-tap-highlight-color: transparent;
  box-sizing: border-box;
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 44px;
  margin: 0;
  padding: 0 40px 0 12px;
  border: 1px solid ${color.borderMuted};
  border-radius: var(--radius-control);
  background: var(--input-background, ${color.surfaceSunken});
  color: ${color.textPrimary};
  font: inherit;
  font-size: 16px;
  text-align: left;
  cursor: pointer;
  @media (hover: hover) {
    &:hover { border-color: ${color.textMuted}; }
  }
  &:focus-visible, &[aria-expanded="true"] {
    outline: 2px solid ${color.accentPrimary};
    outline-offset: -1px;
    border-color: ${color.accentPrimary};
  }
  &:disabled { opacity: 0.6; cursor: default; }
  & > svg { position: absolute; top: 12px; right: 12px; width: 20px; height: 20px; color: ${color.textSecondary}; }
  &[aria-expanded="true"] > svg { rotate: 180deg; }
  @media (prefers-reduced-motion: no-preference) {
    & > svg { transition: rotate 160ms ease; }
  }
`

const listClass = css`
  box-sizing: border-box;
  position: absolute;
  z-index: 20;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  display: grid;
  gap: 2px;
  max-height: min(320px, 50dvh);
  overflow-y: auto;
  overscroll-behavior: contain;
  margin: 0;
  padding: 6px;
  list-style: none;
  border: 1px solid ${color.borderDefault};
  border-radius: 12px;
  background: ${color.surfacePanel};
  color: ${color.textPrimary};
  font-size: 15px;
  transform-origin: top center;
  &[hidden] { display: none; }
  @media (prefers-reduced-motion: no-preference) {
    &:not([hidden]) { animation: ${listIn} 160ms cubic-bezier(0.2, 0.8, 0.2, 1); }
    &[data-closing] { animation: ${listOut} 120ms ease-in forwards; }
  }
`

const optionClass = css`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 6px 10px;
  border-radius: var(--radius-control);
  cursor: pointer;
  & small { display: block; color: ${color.textMuted}; font-size: 13px; font-weight: 400; }
  & > svg { flex: none; width: 20px; height: 20px; margin-left: auto; color: ${color.accentPrimary}; visibility: hidden; }
  &[aria-selected="true"] { font-weight: 600; }
  &[aria-selected="true"] > svg { visibility: visible; }
  &:focus-visible { outline: none; background: ${color.surfaceRaised}; }
  @media (hover: hover) {
    &:hover { background: ${color.surfaceRaised}; }
  }
`

export interface SelectOption {
  value: string
  label: string
  description?: string
}

export type SelectProps = ({ label: string; 'aria-labelledby'?: never } | { label?: never; 'aria-labelledby': string }) & {
  options: SelectOption[]
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
}

export function Select({ label, 'aria-labelledby': labelledBy, options, value, onChange, disabled = false }: SelectProps): ComponentChild {
  const [state, setState] = useState<'closed' | 'open' | 'closing'>('closed')
  const open = state === 'open'
  const closing = state === 'closing'
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const names = labelledBy ?? `${id}-label`

  function show(next: boolean, { returnFocus = false } = {}) {
    setState((was) => (next ? 'open' : was === 'open' ? 'closing' : was))
    if (!next && returnFocus) button.current?.focus()
  }

  function finishClosing() {
    setState((was) => (was === 'closing' ? 'closed' : was))
  }

  function pick(option: SelectOption) {
    show(false, { returnFocus: true })
    onChange?.(option.value)
  }

  function focusChosen() {
    const chosen = list.current?.querySelector('[aria-selected="true"]') ?? list.current?.firstElementChild
    if (chosen instanceof HTMLElement) chosen.focus()
  }

  function handleKey(event: TargetedKeyboardEvent<HTMLDivElement>) {
    const items = [...list.current!.children] as HTMLElement[]
    const index = items.indexOf(event.target as HTMLElement)
    const arrow = event.key === 'ArrowDown' || event.key === 'ArrowUp'
    const next = ({ ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 } as Record<string, number | undefined>)[event.key]
    if (event.key === 'Tab') return show(false)
    if (event.key === 'Escape' && open) show(false, { returnFocus: true })
    else if (index === -1 && arrow && open) focusChosen()
    else if (index === -1 && arrow) show(true)
    else if (index !== -1 && next !== undefined) items[(next + items.length) % items.length].focus()
    else if (index !== -1 && (event.key === 'Enter' || event.key === ' ')) pick(options[index])
    else return
    event.preventDefault()
  }

  function closeOnFocusOutside(event: TargetedFocusEvent<HTMLDivElement>) {
    if (event.relatedTarget !== null && !event.currentTarget.contains(event.relatedTarget as Node)) show(false)
  }

  useLayoutEffect(() => {
    if (open) focusChosen()
  }, [open])

  useLayoutEffect(() => {
    if (closing && !list.current?.getAnimations?.().length) finishClosing()
  }, [closing])

  useEffect(() => {
    if (disabled) show(false)
  }, [disabled])

  useLayoutEffect(() => {
    if (!open) return
    function closeOnPointerOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) show(false)
    }
    document.addEventListener('pointerdown', closeOnPointerOutside)
    return () => document.removeEventListener('pointerdown', closeOnPointerOutside)
  }, [open])

  return (
    <div class={joinClasses('select', fieldClass, selectClass)} onKeyDown={handleKey} onFocusOut={closeOnFocusOutside} ref={root}>
      {label !== undefined && <label class={joinClasses('field-label', labelClass)} id={`${id}-label`} for={id}>{label}</label>}
      <button class={buttonClass} id={id} type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-labelledby={`${names} ${id}-value`} disabled={disabled} onClick={() => show(!open)} ref={button}>
        <span id={`${id}-value`}>{options.find((option) => option.value === value)?.label}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <ul class={listClass} id={`${id}-list`} role="listbox" aria-labelledby={names} tabIndex={-1} hidden={state === 'closed'} data-closing={closing || undefined} inert={closing} onAnimationEnd={(event) => { if (event.target === event.currentTarget) finishClosing() }} onAnimationCancel={() => { if (!list.current?.getAnimations?.().length) finishClosing() }} ref={list}>
        {options.map((option, index) => (
          <li key={option.value} class={optionClass} role="option" tabIndex={-1} aria-selected={option.value === value} aria-labelledby={`${id}-${index}`} aria-describedby={option.description === undefined ? undefined : `${id}-${index}-description`} onClick={() => pick(option)}>
            <span><span id={`${id}-${index}`}>{option.label}</span>{option.description !== undefined && <small id={`${id}-${index}-description`}>{option.description}</small>}</span>
            <Check aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}
Select.displayName = 'Select'
