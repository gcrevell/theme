import type { ComponentChild } from 'preact'
import { useId, useRef, useState } from 'preact/hooks'
import { css } from 'goober'
import { Check, ChevronDown } from 'lucide-preact'
import { color } from '../color.ts'
import { joinClasses } from './panel.tsx'
import { fieldClass, labelClass } from './text-field.tsx'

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
  &[hidden] { display: none; }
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
  const [open, setOpen] = useState(false)
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const names = labelledBy ?? `${id}-label`

  function show(next: boolean, { returnFocus = false } = {}) {
    setOpen(next)
    if (!next && returnFocus) button.current?.focus()
  }

  function pick(option: SelectOption) {
    show(false, { returnFocus: true })
    onChange?.(option.value)
  }

  return (
    <div class={joinClasses('select', fieldClass, selectClass)}>
      {label !== undefined && <label class={joinClasses('field-label', labelClass)} id={`${id}-label`} for={id}>{label}</label>}
      <button class={buttonClass} id={id} type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-labelledby={`${names} ${id}-value`} disabled={disabled} onClick={() => show(!open)} ref={button}>
        <span id={`${id}-value`}>{options.find((option) => option.value === value)?.label}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <ul class={listClass} id={`${id}-list`} role="listbox" aria-labelledby={names} tabIndex={-1} hidden={!open}>
        {options.map((option, index) => (
          <li key={option.value} class={optionClass} role="option" aria-selected={option.value === value} aria-labelledby={`${id}-${index}`} aria-describedby={option.description === undefined ? undefined : `${id}-${index}-description`} onClick={() => pick(option)}>
            <span><span id={`${id}-${index}`}>{option.label}</span>{option.description !== undefined && <small id={`${id}-${index}-description`}>{option.description}</small>}</span>
            <Check aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}
Select.displayName = 'Select'
