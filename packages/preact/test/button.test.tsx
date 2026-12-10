import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { Plus, X } from 'lucide-preact'
import type { SVGAttributes } from 'preact'
import { Button } from '../src/index.ts'

test('a Button is a <button> by default', () => {
  render(<Button variant="primary">Save</Button>)
  assert.equal(screen.getByRole('button', { name: 'Save' }).tagName, 'BUTTON')
})

test('a Button given href is a link', () => {
  render(<Button variant="primary" href="/devices">Devices</Button>)
  const link = screen.getByRole('link', { name: 'Devices' })
  assert.equal(link.tagName, 'A')
  assert.equal(link.getAttribute('href'), '/devices')
})

test('a Button has its variant as a class, and button--block only when asked', () => {
  render(<>
    <Button variant="primary">One</Button>
    <Button variant="secondary" block>Two</Button>
  </>)
  const [one, two] = [screen.getByText('One'), screen.getByText('Two')]
  assert.ok(one.classList.contains('button--primary'))
  assert.ok(!one.classList.contains('button--block'))
  assert.ok(two.classList.contains('button--secondary'))
  assert.ok(two.classList.contains('button--block'))
})

test('a Button passes its other props on', () => {
  render(<Button variant="primary" type="submit" disabled aria-label="Send">Go</Button>)
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Send' })
  assert.equal(button.type, 'submit')
  assert.equal(button.disabled, true)
})

test('a tertiary Button is button--tertiary, and a link when given href', () => {
  render(<>
    <Button variant="tertiary">Settings</Button>
    <Button variant="tertiary" href="/settings">Preferences</Button>
  </>)
  assert.ok(screen.getByRole('button', { name: 'Settings' }).classList.contains('button--tertiary'))
  const link = screen.getByRole('link', { name: 'Preferences' })
  assert.ok(link.classList.contains('button--tertiary'))
  assert.equal(link.getAttribute('href'), '/settings')
})

test('a Button with a color sets --button-color to a theme token or the hex value, on each variant', () => {
  render(<>
    {(['primary', 'secondary', 'tertiary'] as const).map((variant) => <>
      <Button variant={variant} color="error">{variant} error</Button>
      <Button variant={variant} color="accent-secondary">{variant} orange</Button>
      <Button variant={variant} color="#00709C">{variant} hex</Button>
    </>)}
  </>)
  for (const variant of ['primary', 'secondary', 'tertiary']) {
    assert.equal(screen.getByText(`${variant} error`).style.getPropertyValue('--button-color'), 'var(--state-error)')
    assert.equal(screen.getByText(`${variant} orange`).style.getPropertyValue('--button-color'), 'var(--accent-secondary)')
    assert.equal(screen.getByText(`${variant} hex`).style.getPropertyValue('--button-color'), '#00709C')
  }
})

test('color="neutral" sets --text-secondary and adds button--neutral, which no other color does', () => {
  render(<>
    <Button variant="tertiary" color="neutral">Gray</Button>
    <Button variant="tertiary" color="success">Green</Button>
  </>)
  assert.equal(screen.getByText('Gray').style.getPropertyValue('--button-color'), 'var(--text-secondary)')
  assert.ok(screen.getByText('Gray').classList.contains('button--neutral'))
  assert.ok(!screen.getByText('Green').classList.contains('button--neutral'))
})

test('a Button without a color sets no --button-color', () => {
  render(<Button variant="primary">Plain</Button>)
  assert.equal(screen.getByText('Plain').style.getPropertyValue('--button-color'), '')
})

test('color="accent" sets no --button-color, so it matches a Button without a color, on each variant', () => {
  render(<>
    {(['primary', 'secondary', 'tertiary'] as const).map((variant) => <Button variant={variant} color="accent">{variant}</Button>)}
  </>)
  for (const variant of ['primary', 'secondary', 'tertiary']) {
    assert.equal(screen.getByText(variant).style.getPropertyValue('--button-color'), '')
  }
})

test('a style passed to a Button is kept beside --button-color', () => {
  render(<>
    <Button variant="secondary" color="info" style={{ marginTop: '4px' }}>Object</Button>
    <Button variant="secondary" color="info" style="margin-top: 4px">String</Button>
  </>)
  for (const name of ['Object', 'String']) {
    const button = screen.getByText(name)
    assert.equal(button.style.getPropertyValue('--button-color'), 'var(--state-info)')
    assert.equal(button.style.marginTop, '4px')
  }
})

test('a Button renders type="button" unless given a type, and a link has no type', () => {
  render(<>
    <Button variant="primary">Plain</Button>
    <Button variant="primary" type="submit">Submit</Button>
    <Button variant="primary" href="/devices">Link</Button>
    <Button variant="primary" as="a">Anchor</Button>
  </>)
  assert.equal(screen.getByText('Plain').getAttribute('type'), 'button')
  assert.equal(screen.getByText('Submit').getAttribute('type'), 'submit')
  assert.equal(screen.getByText('Link').hasAttribute('type'), false)
  assert.equal(screen.getByText('Anchor').hasAttribute('type'), false)
})

test('a Button keeps the plain button class and adds a Goober class', () => {
  render(<Button variant="primary">Save</Button>)
  const { classList } = screen.getByText('Save')
  assert.ok(classList.contains('button'))
  assert.ok([...classList].some((name) => /^go\d+$/.test(name)))
})

test('a class passed to a Button sits beside its own classes', () => {
  render(<><Button variant="primary" class="toolbar-save">Save</Button><Button variant="secondary" className="toolbar-undo">Undo</Button></>)
  for (const [name, custom] of [['Save', 'toolbar-save'], ['Undo', 'toolbar-undo']]) {
    const { classList } = screen.getByText(name)
    assert.ok(classList.contains(custom))
    assert.ok(classList.contains('button'))
    assert.ok([...classList].some((c) => /^go\d+$/.test(c)))
  }
})

test('the styles Goober adds use the theme colors', () => {
  render(<Button variant="primary">Save</Button>)
  // happy-dom has no window._goober, so Goober adds one style tag per class
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--accent-primary-deep\)/)
})

test('a Button sizes with its padding and border included, so a link is as tall as a button', () => {
  render(<Button variant="primary" href="/next">Next</Button>)
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /box-sizing:\s*border-box/)
})

test('an icon is drawn before the text', () => {
  render(<Button variant="primary" icon={Plus}>Pair</Button>)
  const button = screen.getByRole('button', { name: 'Pair' })
  assert.equal(button.firstElementChild?.tagName.toLowerCase(), 'svg')
  assert.equal(button.firstElementChild?.nextSibling?.textContent, 'Pair')
})

test("a Button's icon is hidden from assistive technology", () => {
  render(<Button variant="primary" icon={Plus}>Pair</Button>)
  assert.equal(screen.getByRole('button', { name: 'Pair' }).querySelector('svg')?.getAttribute('aria-hidden'), 'true')
})

test('a Button with only an icon is button--icon and named by its aria-label', () => {
  render(<Button variant="tertiary" icon={X} aria-label="Close" />)
  const button = screen.getByRole('button', { name: 'Close' })
  assert.ok(button.classList.contains('button--icon'))
  assert.equal(button.textContent, '')
  assert.equal(button.querySelectorAll('svg').length, 1)
})

test('a Button with text is not button--icon, with an icon or without', () => {
  render(<>
    <Button variant="primary" icon={Plus}>With icon</Button>
    <Button variant="primary">Plain</Button>
  </>)
  assert.ok(!screen.getByText('With icon').classList.contains('button--icon'))
  assert.ok(!screen.getByText('Plain').classList.contains('button--icon'))
})

test('a Button with only an icon must have an aria-label', () => {
  // @ts-expect-error an icon-only Button needs an aria-label
  render(<Button variant="tertiary" icon={X} />)
})

test('a plain SVG component can be a Button icon', () => {
  const Paw = (props: SVGAttributes<SVGSVGElement>) => <svg viewBox="0 0 24 24" {...props} />
  render(<Button variant="primary" icon={Paw}>Paw</Button>)
})

test('Button keeps its name once minified, for Storybook\'s code panel', () => {
  assert.equal(Button.displayName, 'Button')
})
