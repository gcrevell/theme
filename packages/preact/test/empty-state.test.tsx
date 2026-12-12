import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { Inbox } from 'lucide-preact'
import { EmptyState } from '../src/index.ts'

test('the title is a level-3 heading', () => {
  render(<EmptyState title="No deployments match" />)
  assert.equal(screen.getByRole('heading', { level: 3, name: 'No deployments match' }).tagName, 'H3')
})

test('the icon sits in an aria-hidden tile, and there is no tile without an icon', () => {
  const { container, unmount } = render(<EmptyState title="Empty" icon={Inbox} />)
  const svg = container.querySelector('svg')
  assert.ok(svg)
  const tile = svg.parentElement
  assert.equal(tile?.getAttribute('aria-hidden'), 'true')
  unmount()

  const bare = render(<EmptyState title="Empty" />)
  assert.equal(bare.container.querySelector('svg'), null)
  assert.equal(bare.container.querySelector('[aria-hidden]'), null)
})

test('the text and the actions are rendered only when given', () => {
  const { container, unmount } = render(<EmptyState title="Empty" />)
  assert.equal(container.querySelector('p'), null)
  assert.equal(screen.queryByRole('button'), null)
  unmount()

  render(<EmptyState title="Empty" actions={<button type="button">Retry</button>}>Nothing here.</EmptyState>)
  assert.equal(screen.getByText('Nothing here.').tagName, 'P')
  assert.ok(screen.getByRole('button', { name: 'Retry' }))
})

test('the root has empty and a Goober class, and passes class and other props on', () => {
  render(<EmptyState title="Empty" id="none" class="wide" />)
  const root = screen.getByRole('heading').parentElement
  assert.ok(root)
  assert.ok(root.classList.contains('empty'))
  assert.ok(root.classList.contains('wide'))
  assert.ok([...root.classList].some((c) => /^go\d+$/.test(c)))
  assert.equal(root.id, 'none')
})

test('the styles Goober adds use the theme colors', () => {
  render(<EmptyState title="Empty" icon={Inbox} />)
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--accent-primary\)/)
  assert.match(styles, /var\(--text-secondary\)/)
})
