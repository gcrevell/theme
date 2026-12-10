import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { color } from '../src/color.ts'

const css = readFileSync(new URL('../../../kit/tokens.css', import.meta.url), 'utf8')
const properties = [...css.matchAll(/^\s*(--[\w-]+):/gm)]
  .map((match) => match[1])
  .filter((property) => !/^--(radius|font)-/.test(property))
const named = Object.values(color).map((value) => value.slice('var('.length, -1))

test('every color property in kit/tokens.css has an entry in color', () => {
  assert.deepEqual(properties.filter((property) => !named.includes(property)), [])
})

test('every entry in color names a property in kit/tokens.css', () => {
  assert.deepEqual(named.filter((property) => !properties.includes(property)), [])
})
