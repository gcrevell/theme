import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { act, fireEvent, render, screen } from '@testing-library/preact'
import { ThemePicker } from '../src/index.ts'

const root = document.documentElement

beforeEach(() => {
  delete root.dataset.theme
  localStorage.clear()
})

afterEach(() => {
  mock.timers.reset()
  mock.restoreAll()
})

function renderPicker(theme?: string, storageKey?: string) {
  if (theme !== undefined) root.dataset.theme = theme
  render(<><ThemePicker storageKey={storageKey} /><button type="button">Outside</button></>)
  return {
    trigger: screen.getByRole('button', { name: /^Theme:/ }),
    outside: screen.getByRole('button', { name: 'Outside' }),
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

test('opening the ThemePicker focuses the pressed option', () => {
  const { trigger, dark } = renderPicker('dark')
  fireEvent.click(trigger)
  assert.ok(document.activeElement === dark)
})

for (const [theme, name] of [['light', 'Light'], ['dark', 'Dark']] as const) {
  test(`picking ${name} sets and saves it under theme, then closes 200 ms later with focus on the trigger`, async () => {
    mock.timers.enable({ apis: ['setTimeout'] })
    const options = renderPicker()
    fireEvent.click(options.trigger)
    fireEvent.click(options[theme])
    assert.equal(root.dataset.theme, theme)
    assert.equal(localStorage.getItem('theme'), theme)
    assert.equal(options[theme].getAttribute('aria-pressed'), 'true')
    assert.ok(screen.getByRole('button', { name: `Theme: ${name}` }) === options.trigger)
    await act(() => { mock.timers.tick(199) })
    assert.equal(options.trigger.getAttribute('aria-expanded'), 'true')
    await act(() => { mock.timers.tick(1) })
    assert.equal(options.trigger.getAttribute('aria-expanded'), 'false')
    assert.ok(document.activeElement === options.trigger)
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

for (const [key, from, to] of [
  ['ArrowRight', 'auto', 'light'],
  ['ArrowDown', 'light', 'dark'],
  ['ArrowRight', 'dark', 'auto'],
  ['ArrowLeft', 'dark', 'light'],
  ['ArrowUp', 'light', 'auto'],
  ['ArrowLeft', 'auto', 'dark'],
] as const) {
  test(`${key} moves focus from ${from} to ${to}`, () => {
    const options = renderPicker(from === 'auto' ? undefined : from)
    fireEvent.click(options.trigger)
    assert.ok(document.activeElement === options[from])
    fireEvent.keyDown(options[from], { key })
    assert.ok(document.activeElement === options[to])
  })
}

test('Escape closes the ThemePicker at once, with focus back on the trigger', () => {
  const { trigger, light } = renderPicker()
  fireEvent.click(trigger)
  fireEvent.keyDown(light, { key: 'Escape' })
  assert.equal(trigger.getAttribute('aria-expanded'), 'false')
  assert.ok(document.activeElement === trigger)
})

test('a pointerdown outside the ThemePicker closes it', () => {
  const { trigger, outside } = renderPicker()
  fireEvent.click(trigger)
  fireEvent.pointerDown(outside)
  assert.equal(trigger.getAttribute('aria-expanded'), 'false')
})

test('a pointerdown on an option does not close the ThemePicker', () => {
  const { trigger, dark } = renderPicker()
  fireEvent.click(trigger)
  fireEvent.pointerDown(dark)
  assert.equal(trigger.getAttribute('aria-expanded'), 'true')
})

test('focus moving to an element outside closes the ThemePicker', () => {
  const { trigger, auto, outside } = renderPicker()
  fireEvent.click(trigger)
  fireEvent(auto, new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }))
  assert.equal(trigger.getAttribute('aria-expanded'), 'false')
})

test('focus moving to an element inside does not close the ThemePicker', () => {
  const { trigger, auto, light } = renderPicker()
  fireEvent.click(trigger)
  fireEvent(auto, new FocusEvent('focusout', { bubbles: true, relatedTarget: light }))
  assert.equal(trigger.getAttribute('aria-expanded'), 'true')
})

test('focus leaving to nowhere does not close the ThemePicker', () => {
  const { trigger, auto } = renderPicker()
  fireEvent.click(trigger)
  fireEvent(auto, new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
  assert.equal(trigger.getAttribute('aria-expanded'), 'true')
})

test('the ThemePicker only animates its options when the user has not asked for reduced motion', () => {
  renderPicker()
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  const outsideMotionQuery = styles.replace(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, '')
  assert.match(styles, /@media\s*\(prefers-reduced-motion:\s*no-preference\)[^@]*transition:\s*transform[^;]*var\(--close-delay\)/)
  assert.doesNotMatch(outsideMotionQuery, /transition:/)
})
