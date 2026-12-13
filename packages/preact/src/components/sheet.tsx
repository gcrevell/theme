import type { ComponentChild, ComponentChildren } from 'preact'
import { useId, useLayoutEffect, useRef } from 'preact/hooks'
import { css, keyframes } from 'goober'
import { X } from 'lucide-preact'
import { color } from '../color.ts'
import { Button } from './button.tsx'

const sheetIn = keyframes`from { transform: translateY(100%); }`
const sheetOut = keyframes`to { transform: translateY(100%); }`
const drawerIn = keyframes`from { transform: translateX(100%); }`
const drawerOut = keyframes`to { transform: translateX(100%); }`
const fadeIn = keyframes`from { opacity: 0; }`
const fadeOut = keyframes`to { opacity: 0; }`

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
  @media (prefers-reduced-motion: no-preference) {
    &[open] { animation: ${sheetIn} 300ms cubic-bezier(0.2, 0.8, 0.2, 1); }
    &[open]::backdrop { animation: ${fadeIn} 300ms ease-out; }
    &[data-closing] { animation: ${sheetOut} 220ms cubic-bezier(0.4, 0, 1, 1) forwards; }
    &[data-closing]::backdrop { animation: ${fadeOut} 220ms ease-in forwards; }
    @media (width >= 600px) {
      &[open] { animation-name: ${drawerIn}; }
      &[data-closing] { animation-name: ${drawerOut}; }
    }
  }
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

function isAnimating(element: HTMLDialogElement): boolean {
  return (element.getAnimations?.() ?? []).length > 0
}

function closeAfterOwnAnimation(event: AnimationEvent & { currentTarget: HTMLDialogElement }): void {
  if (event.target === event.currentTarget && event.pseudoElement === '' && event.currentTarget.hasAttribute('data-closing')) {
    event.currentTarget.close()
  }
}

function startClosing(element: HTMLDialogElement): void {
  if (!element.open || element.hasAttribute('data-closing')) return
  element.setAttribute('data-closing', '')
  element.setAttribute('inert', '')
  if (!isAnimating(element)) element.close()
}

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
  const requestClose = () => { if (dialog.current?.hasAttribute('data-closing') !== true) onClose() }

  useLayoutEffect(() => {
    const element = dialog.current
    if (element === null) return
    if (open) {
      element.removeAttribute('data-closing')
      element.removeAttribute('inert')
      if (!element.open) element.showModal()
    } else {
      startClosing(element)
    }
  }, [open])

  return (
    <dialog
      ref={dialog}
      class={`modal popover ${dialogClass}`}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); startClosing(event.currentTarget) }}
      onAnimationEnd={closeAfterOwnAnimation}
      onAnimationCancel={(event) => { if (!isAnimating(event.currentTarget)) closeAfterOwnAnimation(event) }}
      onPointerDown={(event) => { pressedBackdrop.current = event.target === event.currentTarget }}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) requestClose()
        pressedBackdrop.current = false
      }}
      onClose={(event) => {
        event.currentTarget.removeAttribute('data-closing')
        event.currentTarget.removeAttribute('inert')
        if (open) onClose()
      }}
    >
      <div class={`popover-inner ${innerClass}`}>
        <div class={`popover-head ${headClass}`}>
          <h2 class={`modal-title ${titleClass}`} id={titleId}>{title}</h2>
          <Button variant="tertiary" color="neutral" icon={X} aria-label="Close" onClick={requestClose} />
        </div>
        <div class={`popover-body ${bodyClass}`}>{children}</div>
        {footer !== undefined && <div class={`popover-foot ${footClass}`}>{footer}</div>}
      </div>
    </dialog>
  )
}
Sheet.displayName = 'Sheet'
