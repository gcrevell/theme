import type { ComponentChild, InputHTMLAttributes } from 'preact'
import { css } from 'goober'
import { color } from '../color.ts'
import { visuallyHiddenClass } from '../visually-hidden.ts'

const rootClass = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  cursor: pointer;
  &:has(:disabled) {
    cursor: default;
    color: ${color.textMuted};
  }
  .switch-track {
    --w: 51px;
    --h: 31px;
    position: relative;
    flex: none;
    width: var(--w);
    height: var(--h);
    border-radius: 999px;
    background: ${color.borderMuted};
    @media (prefers-reduced-motion: no-preference) {
      transition: background-color 220ms ease;
    }
  }
  .switch-track::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: calc(var(--h) - 4px);
    height: calc(var(--h) - 4px);
    border-radius: 50%;
    background: light-dark(${color.surfacePanel}, ${color.textOnAccent});
    @media (prefers-reduced-motion: no-preference) {
      transition: translate 240ms cubic-bezier(0.3, 0.7, 0.2, 1);
    }
  }
  input:checked + .switch-track { background: ${color.accentPrimaryDeep}; }
  input:checked + .switch-track::after { translate: calc(var(--w) - var(--h)) 0; }
  input:disabled + .switch-track { opacity: 0.45; }
  input:focus-visible + .switch-track {
    outline: 2px solid ${color.accentPrimary};
    outline-offset: 2px;
  }
`

const labeledClass = css`
  min-height: 52px;
`

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'label'> & {
  label?: string
}

export function Switch({ label, class: customClass, className, ...input }: SwitchProps): ComponentChild {
  const inputClasses = [visuallyHiddenClass, customClass, className].filter((name): name is string => typeof name === 'string' && name !== '')
  return (
    <label class={['switch', rootClass, label === undefined ? '' : labeledClass].filter(Boolean).join(' ')}>
      {label !== undefined && <span>{label}</span>}
      <input type="checkbox" role="switch" class={inputClasses.join(' ')} {...input} />
      <span class="switch-track" aria-hidden="true" />
    </label>
  )
}
Switch.displayName = 'Switch'
