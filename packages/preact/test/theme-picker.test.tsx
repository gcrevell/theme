import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { beforeEach, test } from 'node:test'
import { fireEvent, render, screen } from '@testing-library/preact'
import { ThemePicker } from '../src/index.ts'

const root = document.documentElement

beforeEach(() => {
  delete root.dataset.theme
  localStorage.clear()
})

function renderPicker(theme?: string, storageKey?: string) {
  if (theme !== undefined) root.dataset.theme = theme
  render(<ThemePicker storageKey={storageKey} />)
  return {
    trigger: screen.getByRole('button', { name: /^Theme:/ }),
    auto: screen.getByTitle<HTMLButtonElement>('Auto'),
    light: screen.getByTitle<HTMLButtonElement>('Light'),
    dark: screen.getByTitle<HTMLButtonElement>('Dark'),
  }
}

test('the ThemePicker trigger is named for the current theme, and says whether the options are open', () => {
  const { trigger } = renderPicker()
  assert.ok(screen.getByRole('button', { name: 'Theme: Auto' }) === trigger)
  assert.equal(trigger.getAttribute('aria-expanded'), 'false')
  fireEvent.click(trigger)
  assert.equal(trigger.getAttribute('aria-expanded'), 'true')
  fireEvent.click(trigger)
  assert.equal(trigger.getAttribute('aria-expanded'), 'false')
})

test('the ThemePicker options are a group named Theme, inert while closed', () => {
  const { trigger } = renderPicker()
  const group = document.getElementById(trigger.getAttribute('aria-controls') ?? '')
  assert.ok(group)
  assert.equal(group.hasAttribute('inert'), true)
  fireEvent.click(trigger)
  assert.ok(screen.getByRole('group', { name: 'Theme' }) === group)
  assert.equal(group.hasAttribute('inert'), false)
  fireEvent.click(trigger)
  assert.equal(group.hasAttribute('inert'), true)
})

for (const [theme, name] of [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']] as const) {
  test(`the ThemePicker presses the ${name} option when the page's theme is ${theme}`, () => {
    const options = renderPicker(theme === 'auto' ? undefined : theme)
    const pressed = [options.auto, options.light, options.dark].filter((option) => option.getAttribute('aria-pressed') === 'true')
    assert.deepEqual(pressed.map((option) => option.value), [theme])
    assert.ok(screen.getByRole('button', { name: `Theme: ${name}` }) === options.trigger)
  })
}

for (const [theme, name] of [['light', 'Light'], ['dark', 'Dark']] as const) {
  test(`picking ${name} sets it and saves it under theme, and leaves the options open`, () => {
    const options = renderPicker()
    fireEvent.click(options.trigger)
    fireEvent.click(options[theme])
    assert.equal(root.dataset.theme, theme)
    assert.equal(localStorage.getItem('theme'), theme)
    assert.equal(options[theme].getAttribute('aria-pressed'), 'true')
    assert.ok(screen.getByRole('button', { name: `Theme: ${name}` }) === options.trigger)
    assert.equal(options.trigger.getAttribute('aria-expanded'), 'true')
  })

  test(`picking ${name} saves it under the storageKey when one is passed`, () => {
    const options = renderPicker(undefined, 'pawlaroid-theme')
    fireEvent.click(options[theme])
    assert.equal(localStorage.getItem('pawlaroid-theme'), theme)
    assert.equal(localStorage.getItem('theme'), null)
  })
}

test('picking Auto removes the page\'s theme and the saved one', () => {
  localStorage.setItem('theme', 'dark')
  const { trigger, auto } = renderPicker('dark')
  fireEvent.click(trigger)
  fireEvent.click(auto)
  assert.equal(root.dataset.theme, undefined)
  assert.equal(localStorage.getItem('theme'), null)
  assert.equal(auto.getAttribute('aria-pressed'), 'true')
})

test('the ThemePicker keeps its plain class names and adds Goober ones', () => {
  const { trigger, light } = renderPicker()
  const picker = trigger.closest('.theme-picker')
  assert.ok(picker)
  for (const element of [picker, trigger, light]) assert.ok([...element.classList].some((c) => /^go\d+$/.test(c)))
  assert.ok(trigger.classList.contains('theme-picker-trigger'))
  assert.ok(light.classList.contains('theme-picker-option'))
  assert.ok(trigger.querySelector('.theme-picker-icons'))
  assert.ok(picker.querySelector('[role="group"]')?.classList.contains('theme-picker-options'))
})

test('the trigger draws the auto, light, dark and close icons', () => {
  const { trigger } = renderPicker()
  const icons = [...trigger.querySelectorAll('svg')]
  assert.deepEqual(icons.map((icon) => icon.getAttribute('data-icon')), ['auto', 'light', 'dark', 'close'])
})

test('two ThemePickers have their own options ids, and each trigger controls its own group', () => {
  render(<><ThemePicker /><ThemePicker /></>)
  const triggers = screen.getAllByRole('button', { name: /^Theme:/ })
  const groups = document.querySelectorAll('[role="group"]')
  const ids = triggers.map((trigger) => trigger.getAttribute('aria-controls'))
  assert.equal(new Set(ids).size, 2)
  assert.deepEqual(ids, [...groups].map((group) => group.id))
})
