import type { ComponentChild, InputHTMLAttributes } from 'preact'
import { css } from 'goober'
import { color } from '../color.ts'

export const fieldClass = css`
  display: flex;
  flex-direction: column;
  gap: 6px;
`

export const labelClass = css`
  font-size: 13px;
  font-weight: 600;
  color: ${color.textSecondary};
`

const background = `var(--input-background, ${color.surfaceSunken})`

const inputClass = css`
  box-sizing: border-box;
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  border: 1px solid ${color.borderMuted};
  border-radius: var(--radius-control);
  background: ${background};
  color: ${color.textPrimary};
  font: inherit;
  font-size: 16px;
  @media (hover: hover) {
    &:hover { border-color: ${color.textMuted}; }
  }
  &:focus-visible {
    outline: 2px solid ${color.accentPrimary};
    outline-offset: -1px;
    border-color: ${color.accentPrimary};
  }
  &:disabled { opacity: 0.6; }
  &[aria-invalid="true"] { border-color: ${color.stateError}; }
  &:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus {
    -webkit-text-fill-color: ${color.textPrimary};
    -webkit-box-shadow: 0 0 0 100px ${background} inset;
    caret-color: ${color.textPrimary};
  }
`

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  disableAutocapitalize?: boolean
  disableAutocorrect?: boolean
  disableSpellcheck?: boolean
  autocapitalize?: never
  autoCapitalize?: never
  autocorrect?: never
  autoCorrect?: never
  spellcheck?: never
}

export function TextField({ label, disableAutocapitalize = false, disableAutocorrect = false, disableSpellcheck = false, class: customClass, className, ...input }: TextFieldProps): ComponentChild {
  return (
    <label class={`field ${fieldClass}`}>
      <span class={`field-label ${labelClass}`}>{label}</span>
      <input
        class={['input', inputClass, customClass, className].filter((name): name is string => typeof name === 'string' && name !== '').join(' ')}
        autocapitalize={disableAutocapitalize ? 'none' : undefined}
        // autoCorrect, not autocorrect: Preact sets autocorrect as the input's boolean property, and "off" is truthy.
        autoCorrect={disableAutocorrect ? 'off' : undefined}
        spellcheck={disableSpellcheck ? false : undefined}
        {...input}
      />
    </label>
  )
}
TextField.displayName = 'TextField'
