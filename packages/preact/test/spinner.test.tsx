import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { Spinner } from '../src/index.ts'

const gooberClasses = (element: Element | null | undefined) => [...element?.classList ?? []].filter((name) => /^go\d+$/.test(name))

test('a Spinner reads out its label after the ring, with no live region of its own', () => {
  const { container } = render(<Spinner label="Loading" />)
  const root = container.querySelector('.labeled-spinner')
  assert.deepEqual(Array.from(root?.childNodes ?? [], (node) => node.nodeName), ['SPAN', '#text'])
  assert.equal(root?.lastChild?.textContent, 'Loading')
  assert.equal(screen.getByText('Loading').closest('[aria-hidden]')?.outerHTML, undefined)
  assert.equal(container.querySelector('[role], [aria-live]')?.outerHTML, undefined)
})

test('a Spinner hides its ring from screen readers', () => {
  const { container } = render(<Spinner label="Loading" />)
  const ring = container.querySelector('.spinner')
  assert.equal(ring?.getAttribute('aria-hidden'), 'true')
  assert.equal(ring?.textContent, '')
})

test('a large Spinner has spinner--lg on its ring, and a small or default one does not', () => {
  const { container } = render(<Spinner label="Making a code…" size="large" />)
  assert.ok(container.querySelector('.spinner')?.classList.contains('spinner--lg'))
  const small = render(<Spinner label="Loading" size="small" />)
  assert.equal(small.container.querySelector('.spinner')?.classList.contains('spinner--lg'), false)
  const other = render(<Spinner label="Loading" />)
  assert.equal(other.container.querySelector('.spinner')?.classList.contains('spinner--lg'), false)
})

test('a Spinner keeps the plain class names and adds Goober classes, with more on a large one', () => {
  const small = render(<Spinner label="Loading" />).container
  const large = render(<Spinner label="Loading" size="large" />).container
  for (const container of [small, large]) {
    assert.ok(gooberClasses(container.querySelector('.labeled-spinner')).length > 0)
    assert.ok(gooberClasses(container.querySelector('.spinner')).length > 0)
  }
  const [smallLabel, largeLabel] = [small, large].map((container) => gooberClasses(container.querySelector('.labeled-spinner')))
  const [smallRing, largeRing] = [small, large].map((container) => gooberClasses(container.querySelector('.spinner')))
  assert.ok(largeLabel.length > smallLabel.length)
  assert.ok(largeRing.length > smallRing.length)
})

test('the styles Goober adds spin the ring, use the theme colors, and slow down under reduced motion', () => {
  render(<Spinner label="Loading" />)
  // happy-dom has no window._goober, so Goober adds one style tag per class
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /@keyframes/)
  assert.match(styles, /box-sizing:\s*border-box/)
  assert.match(styles, /var\(--accent-primary\)/)
  assert.match(styles, /var\(--text-secondary\)/)
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.go\d+\s*\{\s*animation-duration:\s*2\.4s;?\s*\}\s*\}/)
})
