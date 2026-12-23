import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { afterEach, mock, test } from 'node:test'
import { fireEvent, render, screen } from '@testing-library/preact'
import { Select, type SelectOption } from '../src/index.ts'

const regions: SelectOption[] = ['us-east', 'us-west', 'eu-west'].map((region) => ({ value: region, label: region }))

afterEach(() => mock.restoreAll())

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

test('an option’s description shows with it', () => {
  const { button } = renderSelect({ options: [{ value: 'edit', label: 'Just the edit', description: 'The original is deleted' }], value: 'edit' })
  fireEvent.click(button)
  const option = screen.getByRole('option')
  assert.ok(screen.getByText('The original is deleted').closest('[role=option]') === option)
  assert.equal(option.textContent, 'Just the editThe original is deleted')
})

test('a disabled Select doesn’t open', () => {
  const { button } = renderSelect({ disabled: true })
  assert.equal((button as HTMLButtonElement).disabled, true)
  fireEvent.click(button)
  assert.equal(button.getAttribute('aria-expanded'), 'false')
  assert.equal(screen.queryByRole('listbox'), null)
})

test('a Select’s root keeps the select class beside its Goober classes', () => {
  const { button } = renderSelect()
  const root = button.parentElement!
  assert.ok(root.classList.contains('select'))
  assert.ok([...root.classList].some((name) => /^go\d+$/.test(name)))
})
