import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { mock, test } from 'node:test'
import { fireEvent, render, screen } from '@testing-library/preact'
import { Select, type SelectOption } from '../src/index.ts'

const regions: SelectOption[] = ['us-east', 'us-west', 'eu-west'].map((region) => ({ value: region, label: region }))

function renderSelect(props: { value?: string, disabled?: boolean, options?: SelectOption[] } = {}) {
  const onChange = mock.fn((value: string) => value)
  render(<Select label="Region" options={regions} value="us-east" onChange={onChange} {...props} />)
  return { button: screen.getByRole('button', { name: /^Region/ }), onChange }
}

test('a Select’s button shows the chosen option’s name, and is named by the label', () => {
  const { button } = renderSelect({ value: 'eu-west' })
  assert.equal(button.textContent, 'eu-west')
  assert.ok(screen.getByRole('button', { name: 'Region eu-west' }) === button)
  assert.equal(button.getAttribute('aria-haspopup'), 'listbox')
})

test('a Select can be named by an element elsewhere on the page', () => {
  render(<><h2 id="region-heading">Region</h2><Select aria-labelledby="region-heading" options={regions} value="us-west" /></>)
  assert.ok(screen.getByRole('button', { name: 'Region us-west' }))
  assert.equal(document.querySelector('label'), null)
})

test('a click opens a Select’s list, and aria-expanded follows', () => {
  const { button } = renderSelect()
  const list = document.getElementById(button.getAttribute('aria-controls') ?? '')
  assert.ok(list)
  assert.equal(list.hidden, true)
  assert.equal(button.getAttribute('aria-expanded'), 'false')
  fireEvent.click(button)
  assert.ok(screen.getByRole('listbox', { name: 'Region' }) === list)
  assert.equal(list.hidden, false)
  assert.equal(button.getAttribute('aria-expanded'), 'true')
  fireEvent.click(button)
  assert.equal(list.hidden, true)
  assert.equal(button.getAttribute('aria-expanded'), 'false')
})

test('picking an option calls onChange with its value, closes the list and focuses the button', () => {
  const { button, onChange } = renderSelect()
  fireEvent.click(button)
  fireEvent.click(screen.getByRole('option', { name: 'eu-west' }))
  assert.deepEqual(onChange.mock.calls.map((call) => call.arguments), [['eu-west']])
  assert.equal(button.getAttribute('aria-expanded'), 'false')
  assert.equal(screen.queryByRole('listbox'), null)
  assert.ok(document.activeElement === button)
})

test('only the chosen option has aria-selected="true"', () => {
  const { button } = renderSelect({ value: 'us-west' })
  fireEvent.click(button)
  const selected = screen.getAllByRole('option').map((option) => option.getAttribute('aria-selected'))
  assert.deepEqual(selected, ['false', 'true', 'false'])
})

test('an option’s description shows with it, and describes it without joining its name', () => {
  const { button } = renderSelect({ options: [{ value: 'edit', label: 'Just the edit', description: 'The original is deleted' }], value: 'edit' })
  fireEvent.click(button)
  const option = screen.getByRole('option', { name: 'Just the edit', description: 'The original is deleted' })
  assert.ok(screen.getByText('The original is deleted').closest('[role=option]') === option)
})

test('a disabled Select doesn’t open', () => {
  const { button } = renderSelect({ disabled: true })
  assert.equal((button as HTMLButtonElement).disabled, true)
  fireEvent.click(button)
  assert.equal(button.getAttribute('aria-expanded'), 'false')
  assert.equal(screen.queryByRole('listbox'), null)
})

const option = (name: string) => screen.getByRole('option', { name })

test('ArrowUp opens a Select’s list on the chosen option', () => {
  const { button } = renderSelect({ value: 'us-west' })
  assert.equal(fireEvent.keyDown(button, { key: 'ArrowUp' }), false)
  assert.equal(button.getAttribute('aria-expanded'), 'true')
  assert.ok(document.activeElement === option('us-west'))
})

for (const [key, from, to] of [
  ['ArrowDown', 'us-east', 'us-west'],
  ['ArrowDown', 'eu-west', 'us-east'],
  ['ArrowUp', 'us-west', 'us-east'],
  ['ArrowUp', 'us-east', 'eu-west'],
  ['Home', 'eu-west', 'us-east'],
  ['End', 'us-east', 'eu-west'],
] as const) {
  test(`${key} in a Select’s list moves focus from ${from} to ${to}`, () => {
    const { button } = renderSelect({ value: from })
    fireEvent.keyDown(button, { key: 'ArrowDown' })
    assert.ok(document.activeElement === option(from))
    assert.equal(fireEvent.keyDown(option(from), { key }), false)
    assert.ok(document.activeElement === option(to))
  })
}

for (const [name, key] of [['Enter', 'Enter'], ['Space', ' ']]) {
  test(`${name} picks the option that has focus, closes the list and focuses the button`, () => {
    const { button, onChange } = renderSelect()
    fireEvent.keyDown(button, { key: 'ArrowDown' })
    fireEvent.keyDown(option('us-east'), { key: 'ArrowDown' })
    assert.equal(fireEvent.keyDown(option('us-west'), { key }), false)
    assert.deepEqual(onChange.mock.calls.map((call) => call.arguments), [['us-west']])
    assert.equal(button.getAttribute('aria-expanded'), 'false')
    assert.ok(document.activeElement === button)
  })
}

test('Escape closes a Select’s list without a pick, and focuses the button', () => {
  const { button, onChange } = renderSelect()
  fireEvent.keyDown(button, { key: 'ArrowDown' })
  assert.equal(fireEvent.keyDown(option('us-east'), { key: 'Escape' }), false)
  assert.equal(button.getAttribute('aria-expanded'), 'false')
  assert.equal(onChange.mock.callCount(), 0)
  assert.ok(document.activeElement === button)
})

for (const shiftKey of [false, true]) {
  test(`${shiftKey ? 'Shift+Tab' : 'Tab'} from an option closes a Select’s list and lets focus move on`, () => {
    const { button } = renderSelect()
    fireEvent.keyDown(button, { key: 'ArrowDown' })
    assert.equal(fireEvent.keyDown(option('us-east'), { key: 'Tab', shiftKey }), true)
    assert.equal(button.getAttribute('aria-expanded'), 'false')
  })
}

for (const [how, leave] of [
  ['a pointer press outside', (outside: HTMLElement) => fireEvent.pointerDown(outside)],
  ['focus moving outside', (outside: HTMLElement, focused: HTMLElement) => fireEvent(focused, new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }))],
] as const) {
  test(`${how} closes a Select’s list and leaves focus alone`, () => {
    render(<><Select label="Region" options={regions} value="us-east" /><button type="button">Outside</button></>)
    const button = screen.getByRole('button', { name: /^Region/ })
    fireEvent.keyDown(button, { key: 'ArrowDown' })
    const focused = option('us-east')
    fireEvent.pointerDown(option('us-west'))
    assert.equal(button.getAttribute('aria-expanded'), 'true')
    leave(screen.getByRole('button', { name: 'Outside' }), focused)
    assert.equal(button.getAttribute('aria-expanded'), 'false')
    assert.ok(document.activeElement === focused)
  })
}

test('a Select’s list closes when the Select becomes disabled', () => {
  const { rerender } = render(<Select label="Region" options={regions} value="us-east" />)
  const button = screen.getByRole('button', { name: /^Region/ })
  fireEvent.click(button)
  rerender(<Select label="Region" options={regions} value="us-east" disabled />)
  assert.equal(button.getAttribute('aria-expanded'), 'false')
})

test('a Select’s list stays until its own fade-out ends or is cut short, and hides at once when nothing animates', () => {
  const { button } = renderSelect()
  const list = document.getElementById(button.getAttribute('aria-controls') ?? '')!
  fireEvent.click(button)
  list.getAnimations = () => [{} as Animation]
  fireEvent.click(button)
  assert.equal(list.hidden, false)
  assert.ok(list.hasAttribute('data-closing') && list.inert)
  fireEvent.animationEnd(list.firstElementChild!)
  fireEvent(list, new AnimationEvent('animationcancel', { bubbles: true }))
  assert.equal(list.hidden, false)
  fireEvent.animationEnd(list)
  assert.equal(list.hidden, true)
  fireEvent.click(button)
  fireEvent.click(button)
  list.getAnimations = () => []
  fireEvent(list, new AnimationEvent('animationcancel', { bubbles: true }))
  assert.equal(list.hidden, true)
  fireEvent.click(button)
  fireEvent.click(button)
  assert.equal(list.hidden, true)
})

test('the styles Goober adds fade the list in and out only when motion is not reduced', () => {
  renderSelect()
  const list = document.querySelector('[role=listbox]')!.className
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  const outsideMotionQuery = styles.replace(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, '')
  assert.match(styles, new RegExp(String.raw`@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{\.${list}:not\(\[hidden\]\)\{animation:go\d+ 160ms[^}]*\}\.${list}\[data-closing\]\{animation:go\d+ 120ms ease-in forwards;\}\}`))
  assert.doesNotMatch(outsideMotionQuery, new RegExp(String.raw`\.${list}[^{]*\{[^}]*animation`))
})

test('a Select’s root keeps the select class beside its Goober classes', () => {
  const { button } = renderSelect()
  const root = button.parentElement!
  assert.ok(root.classList.contains('select'))
  assert.ok([...root.classList].some((name) => /^go\d+$/.test(name)))
})
