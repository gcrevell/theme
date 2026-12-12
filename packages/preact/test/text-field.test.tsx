import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { createRef } from 'preact'
import { render, screen } from '@testing-library/preact'
import { TextField } from '../src/index.ts'

// Browsers have spellcheck and autocorrect properties that happy-dom lacks, and Preact sets the property where there is one.
Object.defineProperty(HTMLInputElement.prototype, 'spellcheck', {
  get(this: HTMLInputElement) { return this.getAttribute('spellcheck') !== 'false' },
  set(this: HTMLInputElement, value: boolean) { this.setAttribute('spellcheck', String(value)) },
})
Object.defineProperty(HTMLInputElement.prototype, 'autocorrect', {
  get(this: HTMLInputElement) { return this.getAttribute('autocorrect') !== 'off' },
  set(this: HTMLInputElement, value: boolean) { this.setAttribute('autocorrect', value ? 'on' : 'off') },
})

const isGooberClass = (name: string) => /^go\d+$/.test(name)

test('a TextField’s label names its input', () => {
  render(<TextField label="Username" />)
  assert.equal(screen.getByLabelText('Username').tagName, 'INPUT')
})

test('a TextField passes its other props on to the input', () => {
  render(<TextField label="Username" name="username" required placeholder="alex" />)
  const input = screen.getByLabelText<HTMLInputElement>('Username')
  assert.equal(input.name, 'username')
  assert.equal(input.required, true)
  assert.equal(input.placeholder, 'alex')
})

test('a TextField leaves autocapitalize, autocorrect and spellcheck alone unless asked', () => {
  render(<TextField label="Username" />)
  const input = screen.getByLabelText('Username')
  assert.equal(input.hasAttribute('autocapitalize'), false)
  assert.equal(input.hasAttribute('autocorrect'), false)
  assert.equal(input.hasAttribute('spellcheck'), false)
})

test('a TextField turns them off when asked, with autocorrect as the attribute off', () => {
  render(<TextField label="Username" disableAutocapitalize disableAutocorrect disableSpellcheck />)
  const input = screen.getByLabelText<HTMLInputElement>('Username')
  assert.equal(input.getAttribute('autocapitalize'), 'none')
  assert.equal(input.getAttribute('autocorrect'), 'off')
  assert.equal(input.spellcheck, false)
})

test('a TextField’s label, its text and its input keep their plain classes and add a Goober class', () => {
  render(<TextField label="Username" />)
  const input = screen.getByLabelText('Username')
  const label = input.closest('label')!
  const text = screen.getByText('Username')
  for (const [element, plain] of [[label, 'field'], [text, 'field-label'], [input, 'input']] as const) {
    assert.ok(element.classList.contains(plain))
    assert.ok([...element.classList].some(isGooberClass))
  }
})

test('the styles Goober adds use the theme colors and style autofill', () => {
  render(<TextField label="Username" />)
  // happy-dom has no window._goober, so Goober adds one style tag per class
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--surface-sunken\)/)
  assert.match(styles, /var\(--border-muted\)/)
  assert.match(styles, /:-webkit-autofill[^,{]*,[^{]*:-webkit-autofill:hover[^,{]*,[^{]*:-webkit-autofill:focus/)
})

test('a class passed to a TextField sits beside input and its Goober class', () => {
  render(<><TextField label="One" class="wide" /><TextField label="Two" className="narrow" /></>)
  for (const [label, custom] of [['One', 'wide'], ['Two', 'narrow']]) {
    const { classList } = screen.getByLabelText(label)
    assert.ok(classList.contains(custom))
    assert.ok(classList.contains('input'))
    assert.ok([...classList].some(isGooberClass))
  }
})

test('a ref passed to a TextField gets the input', () => {
  const ref = createRef<HTMLInputElement>()
  render(<TextField label="Username" ref={ref} />)
  assert.equal(ref.current, screen.getByLabelText('Username'))
})
