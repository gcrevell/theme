import type { ComponentChild } from 'preact'
import { useRef } from 'preact/hooks'
import { css } from 'goober'
import { Copy } from 'lucide-preact'
import { Button } from './button.tsx'
import { joinClasses } from './panel.tsx'

const copyClass = css`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`

const fallbackClass = css`
  position: fixed;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  padding: 0;
  border: 0;
  opacity: 0;
  pointer-events: none;
  font-size: 16px;
`

export interface CopyButtonProps {
  text: string
  label: string
  look: 'icon' | 'outlined'
  disabled?: boolean
  onCopyFail: () => void
}

function copyFromTextarea(textarea: HTMLTextAreaElement) {
  const previous = document.activeElement
  textarea.focus({ preventScroll: true })
  textarea.setSelectionRange(0, textarea.value.length)
  let done: boolean
  try {
    done = document.execCommand('copy')
  } catch {
    done = false
  }
  textarea.blur()
  if (previous instanceof HTMLElement && previous !== textarea) previous.focus({ preventScroll: true })
  return done
}

async function copyText(text: string, textarea: HTMLTextAreaElement) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return copyFromTextarea(textarea)
  }
}

export function CopyButton({ text, label, look, disabled, onCopyFail }: CopyButtonProps): ComponentChild {
  const textarea = useRef<HTMLTextAreaElement>(null)

  async function copy() {
    if (textarea.current === null) return
    if (!await copyText(text, textarea.current)) onCopyFail()
  }

  return (
    <span class={joinClasses('copy', copyClass)}>
      <Button
        variant={look === 'icon' ? 'tertiary' : 'secondary'}
        color="neutral"
        icon={Copy}
        aria-label={label}
        disabled={disabled}
        onClick={() => void copy()}
      />
      <textarea
        ref={textarea}
        class={joinClasses('copy-fallback', fallbackClass)}
        readOnly
        rows={1}
        value={text}
        aria-hidden="true"
        tabIndex={-1}
      />
    </span>
  )
}
CopyButton.displayName = 'CopyButton'
