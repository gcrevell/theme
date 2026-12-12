import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-preact'
import { Alert, type AlertVariant } from '../src/index.ts'

const glyphs: [AlertVariant, LucideIcon][] = [
  ['error', CircleAlert],
  ['warning', TriangleAlert],
  ['info', Info],
  ['success', CircleCheck],
]

for (const [variant, Glyph] of glyphs) {
  test(`an Alert with the ${variant} variant has its class and its own icon`, () => {
    const { container } = render(<Alert variant={variant} message="Saved." />)
    const alert = container.querySelector('.alert')
    assert.ok(alert?.classList.contains('alert'))
    assert.ok(alert?.classList.contains(`alert--${variant}`))
    const icon = alert?.querySelector(':scope > .alert-icon')
    assert.equal(icon?.outerHTML, render(<Glyph class="alert-icon" />).container.innerHTML)
    assert.equal(icon?.getAttribute('aria-hidden'), 'true')
  })
}

test('an Alert with the error variant has role="alert", while hidden and once shown', () => {
  const { container, rerender } = render(<Alert variant="error" message={null} />)
  assert.equal(container.querySelector('.alert')?.getAttribute('role'), 'alert')
  rerender(<Alert variant="error" message="That didn't work." />)
  assert.equal(container.querySelector('.alert')?.getAttribute('role'), 'alert')
})

test('an Alert with the error variant has no role when announce is false, and keeps the rest', () => {
  const { container } = render(<Alert variant="error" announce={false} title="Couldn't load" message="Try again." />)
  const alert = container.querySelector('.alert')
  assert.equal(alert?.hasAttribute('role'), false)
  assert.ok(alert?.classList.contains('alert--error'))
  assert.equal(alert?.textContent, "Couldn't loadTry again.")
})

test('an Alert with announce true has role="alert" with the error variant, as it does by default', () => {
  const { container } = render(<Alert variant="error" announce message="That didn't work." />)
  assert.equal(container.querySelector('.alert')?.getAttribute('role'), 'alert')
})

for (const [variant] of glyphs.filter(([variant]) => variant !== 'error')) {
  test(`an Alert with the ${variant} variant has no role`, () => {
    const { container } = render(<Alert variant={variant} message="Saved." />)
    assert.equal(container.querySelector('.alert')?.hasAttribute('role'), false)
  })
}

test('an Alert shows its title in bold above its message, only when it has one', () => {
  const { container } = render(<>
    <Alert variant="warning" title="Careful" message="This can't be undone." />
    <Alert variant="info" message="Nothing to add." />
  </>)
  const [titled, untitled] = [...container.querySelectorAll('.alert-body')]
  assert.equal(titled.firstElementChild?.tagName, 'STRONG')
  assert.equal(titled.firstElementChild?.className, 'alert-title')
  assert.equal(titled.textContent, "CarefulThis can't be undone.")
  assert.ok(untitled.querySelector('.alert-title') === null)
})

test('an Alert shows a string message', () => {
  render(<Alert variant="error" message="That didn't work." />)
  assert.ok(screen.getByText("That didn't work."))
})

test('an Alert shows a component message', () => {
  const { container } = render(<Alert variant="warning" message={<>Pawlaroid is at <code>10.0.0.5</code>.</>} />)
  assert.equal(container.querySelector('.alert-body code')?.textContent, '10.0.0.5')
  assert.equal(container.querySelector('.alert-body')?.textContent, 'Pawlaroid is at 10.0.0.5.')
})

test('an Alert is hidden when its message is null, and shown otherwise', () => {
  const { container, rerender } = render(<Alert variant="error" message={null} />)
  assert.equal(container.querySelector('.alert')?.hasAttribute('hidden'), true)
  rerender(<Alert variant="error" message="Try again." />)
  assert.equal(container.querySelector('.alert')?.hasAttribute('hidden'), false)
})

test('an Alert has a Goober class beside its own', () => {
  const { container } = render(<Alert variant="info" message="Nothing to add." />)
  assert.ok([...container.querySelector('.alert')!.classList].some((name) => name.startsWith('go')))
})

test('the styles Goober adds use the theme colors and hide a hidden Alert', () => {
  render(<Alert variant="error" message={null} />)
  // happy-dom has no window._goober, so Goober adds one style tag per class
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--state-error\)/)
  assert.match(styles, /\[hidden\]\s*\{\s*display:\s*none/)
})
