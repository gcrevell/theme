import type { ComponentChild, ComponentChildren } from 'preact'
import { useId, useLayoutEffect, useRef } from 'preact/hooks'
import { css } from 'goober'
import { X } from 'lucide-preact'
import { color } from '../color.ts'
import { Button } from './button.tsx'

const dialogClass = css`
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  max-height: 88dvh;
  margin: auto 0 0;
  padding: 0;
  border: solid ${color.borderDefault};
  border-width: 1px 0 0;
  border-radius: var(--radius-panel) var(--radius-panel) 0 0;
  background: ${color.surfacePanel};
  color: ${color.textPrimary};
  &::backdrop { background: ${color.overlayScrim}; }
  &[open] { display: flex; }
  html:has(&[open]) { overflow: hidden; }
  @media (width >= 600px) {
    width: min(400px, 100%);
    height: 100dvh;
    max-height: 100dvh;
    margin: 0 0 0 auto;
    border-width: 0 0 0 1px;
    border-radius: var(--radius-panel) 0 0 var(--radius-panel);
  }
`

const titleClass = css`
  margin: 0; font-size: 18px; line-height: 1.3; font-weight: 700;
`

const innerClass = css`
  display: flex; flex-direction: column; flex: 1; min-height: 0;
`

const headClass = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 12px 8px 24px;
  border-bottom: 1px solid ${color.borderDefault};
  flex: none;
  @media (width >= 600px) { padding-top: 12px; }
`

const bodyClass = css`
  flex: 1; min-height: 0; overflow-y: auto; padding: 16px 24px; display: grid; align-content: start; gap: 20px;
`

const footClass = css`
  display: flex;
  gap: 12px;
  padding: 16px 24px max(16px, env(safe-area-inset-bottom));
  border-top: 1px solid ${color.borderDefault};
  flex: none;
  & .button { flex: 1; }
  & .button--secondary { flex: none; }
`

export interface SheetProps {
  open: boolean
  title: string
  onClose: () => void
  footer?: ComponentChildren
  children: ComponentChildren
}

export function Sheet({ open, title, onClose, footer, children }: SheetProps): ComponentChild {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const pressedBackdrop = useRef(false)

  useLayoutEffect(() => {
    if (dialog.current === null) return
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      class={`modal popover ${dialogClass}`}
      aria-labelledby={titleId}
      onPointerDown={(event) => { pressedBackdrop.current = event.target === event.currentTarget }}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) onClose()
        pressedBackdrop.current = false
      }}
      onClose={() => { if (open) onClose() }}
    >
      <div class={`popover-inner ${innerClass}`}>
        <div class={`popover-head ${headClass}`}>
          <h2 class={`modal-title ${titleClass}`} id={titleId}>{title}</h2>
          <Button variant="tertiary" color="neutral" icon={X} aria-label="Close" onClick={() => onClose()} />
        </div>
        <div class={`popover-body ${bodyClass}`}>{children}</div>
        {footer !== undefined && <div class={`popover-foot ${footClass}`}>{footer}</div>}
      </div>
    </dialog>
  )
}
Sheet.displayName = 'Sheet'
