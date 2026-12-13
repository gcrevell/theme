import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { afterEach, mock, test } from 'node:test'
import { applyTheme, currentTheme } from '../src/theme.ts'

const root = document.documentElement

afterEach(() => {
  mock.restoreAll()
  delete root.dataset.theme
  localStorage.clear()
})

test('currentTheme reads light and dark from data-theme', () => {
  root.dataset.theme = 'light'
  assert.equal(currentTheme(), 'light')
  root.dataset.theme = 'dark'
  assert.equal(currentTheme(), 'dark')
})

test('currentTheme is auto without data-theme or with an empty one', () => {
  assert.equal(currentTheme(), 'auto')
  root.dataset.theme = ''
  assert.equal(currentTheme(), 'auto')
})

test('applyTheme sets data-theme and saves the choice under the storage key', () => {
  applyTheme('dark', 'test-key')
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(localStorage.getItem('test-key'), 'dark')
})

test('applyTheme auto removes data-theme and the saved choice', () => {
  applyTheme('light', 'test-key')
  applyTheme('auto', 'test-key')
  assert.equal(root.dataset.theme, undefined)
  assert.equal(localStorage.getItem('test-key'), null)
})

test('applyTheme still sets data-theme when storage throws', () => {
  const setItem = mock.method(localStorage, 'setItem', () => {
    throw new Error('quota exceeded')
  })
  applyTheme('light', 'test-key')
  assert.equal(setItem.mock.callCount(), 1)
  assert.equal(root.dataset.theme, 'light')
})
