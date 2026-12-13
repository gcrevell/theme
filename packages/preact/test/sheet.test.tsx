import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { afterEach, mock, test } from 'node:test'
import { fireEvent, render, screen } from '@testing-library/preact'
import { Sheet } from '../src/components/sheet.tsx'

afterEach(() => mock.restoreAll())

function renderSheet(open: boolean, props: { footer?: string } = {}) {
  const onClose = mock.fn()
  const sheet = (open: boolean) => <Sheet open={open} title="Pair a device" onClose={onClose} {...props}>Steps</Sheet>
  const view = render(sheet(open))
  const dialog = view.container.querySelector('dialog')
  assert.ok(dialog)
  return { dialog, onClose, rerender: (open: boolean) => view.rerender(sheet(open)) }
}

test('a Sheet opens as a modal dialog when open turns true, and closes when it turns false', () => {
  const showModal = mock.method(HTMLDialogElement.prototype, 'showModal')
  const { dialog, rerender } = renderSheet(false)
  assert.equal(dialog.open, false)
  assert.equal(showModal.mock.callCount(), 0)
  rerender(true)
  assert.equal(showModal.mock.callCount(), 1)
  assert.equal(dialog.open, true)
  rerender(false)
  assert.equal(dialog.open, false)
})

test('a Sheet rendered open opens as a modal dialog straight away', () => {
  const showModal = mock.method(HTMLDialogElement.prototype, 'showModal')
  const { dialog } = renderSheet(true)
  assert.equal(showModal.mock.callCount(), 1)
  assert.equal(dialog.open, true)
})

test('a Sheet is labeled by its title, an h2', () => {
  const { dialog } = renderSheet(true)
  const heading = screen.getByRole('heading', { level: 2, name: 'Pair a device' })
  assert.equal(dialog.getAttribute('aria-labelledby'), heading.id)
  assert.ok(heading.id)
  assert.ok(screen.getByRole('dialog', { name: 'Pair a device' }) === dialog)
})

test('a Sheet shows its children in the body and its footer only when it has one', () => {
  const { dialog } = renderSheet(true)
  assert.equal(dialog.querySelector('.popover-body')?.textContent, 'Steps')
  assert.ok(dialog.querySelector('.popover-foot') === null)
  render(<Sheet open title="With footer" onClose={() => {}} footer="Done">Steps</Sheet>)
  assert.equal(document.querySelector('.popover-foot')?.textContent, 'Done')
})

test('a Sheet calls onClose once when ✕ is pressed, and not again when open turns false', () => {
  const { dialog, onClose, rerender } = renderSheet(true)
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  assert.equal(onClose.mock.callCount(), 1)
  rerender(false)
  assert.equal(dialog.open, false)
  assert.equal(onClose.mock.callCount(), 1)
})

test('a Sheet calls onClose once when the dialog closes itself, as it does on Escape', () => {
  const { dialog, onClose, rerender } = renderSheet(true)
  dialog.close()
  assert.equal(onClose.mock.callCount(), 1)
  rerender(false)
  assert.equal(onClose.mock.callCount(), 1)
})

test('a Sheet calls onClose once for a click on the backdrop, and not for a click inside it', () => {
  const { dialog, onClose, rerender } = renderSheet(true)
  fireEvent.pointerDown(screen.getByText('Steps'))
  fireEvent.click(screen.getByText('Steps'))
  assert.equal(onClose.mock.callCount(), 0)
  fireEvent.pointerDown(dialog)
  fireEvent.click(dialog)
  assert.equal(onClose.mock.callCount(), 1)
  rerender(false)
  assert.equal(onClose.mock.callCount(), 1)
})

test('a Sheet stays open when a press starts inside it and ends on the backdrop', () => {
  const { dialog, onClose } = renderSheet(true)
  fireEvent.pointerDown(screen.getByText('Steps'))
  fireEvent.click(dialog)
  assert.equal(onClose.mock.callCount(), 0)
  assert.equal(dialog.open, true)
})

test('the dialog keeps modal and popover beside a Goober class, and the foot keeps popover-foot', () => {
  const { dialog } = renderSheet(true, { footer: 'Done' })
  assert.ok(dialog.classList.contains('modal'))
  assert.ok(dialog.classList.contains('popover'))
  assert.ok([...dialog.classList].some((c) => /^go\d+$/.test(c)))
  const foot = dialog.querySelector('.popover-foot')
  assert.ok(foot)
  assert.ok([...foot.classList].some((c) => /^go\d+$/.test(c)))
})

test('the close button is a neutral icon Button that draws the X icon', () => {
  renderSheet(true)
  const close = screen.getByRole('button', { name: 'Close' })
  assert.ok(close.classList.contains('button--icon'))
  assert.ok(close.classList.contains('button--neutral'))
  assert.ok(close.querySelector('svg.lucide-x'))
})

test('the styles Goober adds use the scrim, size the dialog with its border inside it, and lock the page behind an open Sheet from scrolling', () => {
  renderSheet(true)
  // happy-dom has no window._goober, so Goober adds one style tag per class
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /::backdrop\s*\{[^}]*var\(--scrim\)/)
  assert.match(styles, /\.go\d+\{box-sizing:border-box;width:100%/)
  assert.match(styles, /html:has\(\.go\d+\[open\]\)\s*\{\s*overflow:\s*hidden;?\s*\}/)
})

function runAnimations(dialog: HTMLDialogElement) {
  dialog.getAnimations = () => [{} as Animation]
}

test('a Sheet slides out before it closes: data-closing is set, and the dialog closes on animationend', () => {
  const { dialog, onClose, rerender } = renderSheet(true)
  runAnimations(dialog)
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  assert.equal(onClose.mock.callCount(), 1)
  rerender(false)
  assert.ok(dialog.hasAttribute('data-closing'))
  assert.equal(dialog.open, true)
  fireEvent.animationEnd(screen.getByText('Steps'))
  assert.equal(dialog.open, true)
  fireEvent.animationEnd(dialog)
  assert.equal(dialog.open, false)
  assert.equal(dialog.hasAttribute('data-closing'), false)
  assert.equal(onClose.mock.callCount(), 1)
})

test('a Sheet calls onClose once however often it is pressed while sliding out, and is inert until it closes', () => {
  const { dialog, onClose, rerender } = renderSheet(true)
  runAnimations(dialog)
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  rerender(false)
  assert.ok(dialog.hasAttribute('inert'))
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  fireEvent.pointerDown(dialog)
  fireEvent.click(dialog)
  assert.equal(onClose.mock.callCount(), 1)
  fireEvent.animationEnd(dialog)
  assert.equal(dialog.hasAttribute('inert'), false)
})

test('a Sheet closed natively while sliding out, as a second Escape does in Chrome, drops data-closing and inert', () => {
  const { dialog, onClose } = renderSheet(true)
  runAnimations(dialog)
  fireEvent(dialog, new Event('cancel', { cancelable: true }))
  assert.ok(dialog.hasAttribute('data-closing'))
  dialog.close()
  assert.equal(dialog.hasAttribute('data-closing'), false)
  assert.equal(dialog.hasAttribute('inert'), false)
  assert.equal(onClose.mock.callCount(), 1)
})

test('a Sheet whose slide-out is canceled with nothing else animating closes anyway', () => {
  const { dialog, rerender } = renderSheet(true)
  runAnimations(dialog)
  rerender(false)
  dialog.getAnimations = () => []
  fireEvent(dialog, new AnimationEvent('animationcancel', { bubbles: true, pseudoElement: '::backdrop' }))
  assert.equal(dialog.open, true)
  fireEvent(dialog, new AnimationEvent('animationcancel', { bubbles: true }))
  assert.equal(dialog.open, false)
  assert.equal(dialog.hasAttribute('data-closing'), false)
  assert.equal(dialog.hasAttribute('inert'), false)
})

test('a Sheet closed while it slides in keeps its slide-out: the canceled slide-in does not close it', () => {
  const { dialog, rerender } = renderSheet(true)
  runAnimations(dialog)
  rerender(false)
  fireEvent(dialog, new AnimationEvent('animationcancel', { bubbles: true }))
  assert.equal(dialog.open, true)
  assert.ok(dialog.hasAttribute('data-closing'))
  fireEvent.animationEnd(dialog)
  assert.equal(dialog.open, false)
})

test('a Sheet ignores the animationend of its backdrop', () => {
  const { dialog, rerender } = renderSheet(true)
  runAnimations(dialog)
  rerender(false)
  fireEvent(dialog, new AnimationEvent('animationend', { bubbles: true, pseudoElement: '::backdrop' }))
  assert.equal(dialog.open, true)
  fireEvent.animationEnd(dialog)
  assert.equal(dialog.open, false)
})

test('a Sheet slides out on Escape, and calls onClose once when the dialog closes', () => {
  const { dialog, onClose, rerender } = renderSheet(true)
  runAnimations(dialog)
  const notCanceled = fireEvent(dialog, new Event('cancel', { cancelable: true }))
  assert.equal(notCanceled, false)
  assert.ok(dialog.hasAttribute('data-closing'))
  assert.equal(dialog.open, true)
  assert.equal(onClose.mock.callCount(), 0)
  fireEvent.animationEnd(dialog)
  assert.equal(dialog.open, false)
  assert.equal(onClose.mock.callCount(), 1)
  rerender(false)
  assert.equal(onClose.mock.callCount(), 1)
})

test('a Sheet closes at once on Escape when nothing is animating', () => {
  const { dialog, onClose } = renderSheet(true)
  fireEvent(dialog, new Event('cancel', { cancelable: true }))
  assert.equal(dialog.open, false)
  assert.equal(onClose.mock.callCount(), 1)
})

test('a Sheet that opens again while sliding out stays open and live', () => {
  const { dialog, rerender } = renderSheet(true)
  runAnimations(dialog)
  rerender(false)
  rerender(true)
  assert.equal(dialog.hasAttribute('data-closing'), false)
  assert.equal(dialog.hasAttribute('inert'), false)
  assert.equal(dialog.open, true)
})

test('the styles Goober adds run the slide and fade keyframes only when motion is not reduced', () => {
  renderSheet(true)
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  const names = [...styles.matchAll(/@keyframes\s+(go\d+)/g)].map((match) => match[1])
  assert.equal(names.length, 6)
  const motion = /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{/.exec(styles)
  assert.ok(motion)
  let end = motion.index + motion[0].length
  for (let depth = 1; depth > 0; end++) depth += styles[end] === '{' ? 1 : styles[end] === '}' ? -1 : 0
  const outside = styles.slice(0, motion.index) + styles.slice(end)
  assert.doesNotMatch(outside, /animation/)
  for (const name of names) assert.ok(styles.slice(motion.index, end).includes(name), `${name} is used in the motion media query`)
})
