import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { fireEvent, render, screen } from '@testing-library/preact'
import { Switch } from '../src/index.ts'

const isGooberClass = (name: string) => /^go\d+$/.test(name)

test('a Switch with a label is a switch named by it', () => {
  render(<Switch label="Push alerts" />)
  assert.equal(screen.getByRole('switch', { name: 'Push alerts' }).tagName, 'INPUT')
})

test('a Switch without a label is named by aria-labelledby', () => {
  render(<><span id="name">Critical only</span><Switch aria-labelledby="name" /></>)
  assert.ok(screen.getByRole('switch', { name: 'Critical only' }))
})

test('a click on the label calls onChange', () => {
  let calls = 0
  render(<Switch label="Push alerts" onChange={() => { calls += 1 }} />)
  fireEvent.click(screen.getByText('Push alerts'))
  assert.equal(calls, 1)
})

test('a click on a disabled Switch’s label does not call onChange', () => {
  let calls = 0
  render(<Switch label="Push alerts" disabled onChange={() => { calls += 1 }} />)
  fireEvent.click(screen.getByText('Push alerts'))
  assert.equal(calls, 0)
})

test('checked shows in the input’s state', () => {
  render(<><Switch label="On" checked /><Switch label="Off" checked={false} /></>)
  assert.equal(screen.getByRole<HTMLInputElement>('switch', { name: 'On' }).checked, true)
  assert.equal(screen.getByRole<HTMLInputElement>('switch', { name: 'Off' }).checked, false)
})

test('the root has the switch class and a Goober class, and the styles use the theme and reduced motion', () => {
  render(<Switch label="Push alerts" />)
  const root = screen.getByRole('switch').closest('label')!
  assert.ok(root.classList.contains('switch'))
  assert.ok([...root.classList].some(isGooberClass))
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--accent-primary-deep\)/)
  assert.match(styles, /prefers-reduced-motion/)
})
