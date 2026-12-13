import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { Panel } from '../src/index.ts'

test('a Panel renders its children in a div with panel and a Goober class', () => {
  render(<Panel>Body</Panel>)
  const panel = screen.getByText('Body')
  assert.equal(panel.tagName, 'DIV')
  assert.ok(panel.classList.contains('panel'))
  assert.ok([...panel.classList].some((c) => /^go\d+$/.test(c)))
})

test('a Panel passes id and class on', () => {
  render(<Panel id="stats" class="wide">Body</Panel>)
  const panel = screen.getByText('Body')
  assert.equal(panel.id, 'stats')
  assert.ok(panel.classList.contains('wide'))
  assert.ok(panel.classList.contains('panel'))
})

test('the styles Goober adds use the theme colors', () => {
  render(<Panel>Body</Panel>)
  // happy-dom has no window._goober, so Goober adds one style tag per class
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--surface-panel\)/)
  assert.match(styles, /var\(--border-default\)/)
})
