import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { Tabs } from '../src/index.ts'

const links = [
  { href: '/settings/account', name: 'Account' },
  { href: '/settings/devices', name: 'Devices' },
  { href: '/settings/privacy', name: 'Privacy' },
]

test('Tabs puts its links in a navigation landmark named by label', () => {
  render(<Tabs label="Settings" links={links} />)
  const nav = screen.getByRole('navigation', { name: 'Settings' })
  const anchors = [...nav.querySelectorAll('a')]
  assert.deepEqual(anchors.map((link) => link.textContent), ['Account', 'Devices', 'Privacy'])
  assert.deepEqual(anchors.map((link) => link.getAttribute('href')), links.map((link) => link.href))
})

test('Tabs marks only the current link with aria-current="page"', () => {
  render(<Tabs label="Settings" links={links} current="/settings/devices" />)
  const marked = [...document.querySelectorAll('[aria-current]')]
  assert.equal(marked.length, 1)
  assert.equal(marked[0]?.textContent, 'Devices')
  assert.equal(marked[0]?.getAttribute('aria-current'), 'page')
})

test('Tabs marks no link without current', () => {
  render(<Tabs label="Settings" links={links} />)
  assert.equal(document.querySelectorAll('[aria-current]').length, 0)
})

test('Tabs marks no link when current matches none', () => {
  render(<Tabs label="Settings" links={links} current="/elsewhere" />)
  assert.equal(document.querySelectorAll('[aria-current]').length, 0)
})

test('Tabs passes other nav attributes on and keeps a custom class', () => {
  render(<Tabs label="Settings" links={links} id="settings-tabs" class="mine" />)
  const nav = screen.getByRole('navigation', { name: 'Settings' })
  assert.equal(nav.id, 'settings-tabs')
  assert.ok(nav.classList.contains('mine'))
  assert.ok(nav.classList.contains('tabs'))
})

test('Tabs has its class and a Goober class, and the styles use the theme colors', () => {
  render(<Tabs label="Settings" links={links} current="/settings/account" />)
  const nav = screen.getByRole('navigation', { name: 'Settings' })
  assert.ok(nav.classList.contains('tabs'))
  assert.ok([...nav.classList].some((name) => /^go\d+$/.test(name)))
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--accent-primary\)/)
})
