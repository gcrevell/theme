import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { Card } from '../src/index.ts'

test('a Card is a region named by its title, a level-2 heading', () => {
  render(<Card title="Requests">Body</Card>)
  const region = screen.getByRole('region', { name: 'Requests' })
  assert.equal(region.tagName, 'SECTION')
  assert.equal(screen.getByRole('heading', { level: 2, name: 'Requests' }).textContent, 'Requests')
})

test('two Cards are named by their own titles', () => {
  render(<><Card title="One">a</Card><Card title="Two">b</Card></>)
  assert.ok(screen.getByRole('region', { name: 'One' }))
  assert.ok(screen.getByRole('region', { name: 'Two' }))
})

test('a Card has panel and card beside a Goober class, and passes its other props on', () => {
  render(<Card title="Requests" id="requests" class="wide">Body</Card>)
  const card = screen.getByRole('region')
  assert.ok(card.classList.contains('panel'))
  assert.ok(card.classList.contains('card'))
  assert.ok(card.classList.contains('wide'))
  assert.ok([...card.classList].some((c) => /^go\d+$/.test(c)))
  assert.equal(card.id, 'requests')
})

test('the subtitle and the actions are rendered only when given', () => {
  const { container, rerender } = render(<Card title="Deployments">Body</Card>)
  assert.equal(container.querySelector('.panel-sub'), null)
  assert.equal(container.querySelector('.panel-actions'), null)
  rerender(<Card title="Deployments" subtitle="Last 14 days" actions={<button type="button">Export</button>}>Body</Card>)
  assert.equal(container.querySelector('.panel-head .panel-sub')?.textContent, 'Last 14 days')
  assert.ok(container.querySelector('.panel-actions button'))
})

test('the head, the body and the actions come in that order', () => {
  render(<Card title="Deployments" actions={<button type="button">Export</button>}>Body</Card>)
  const parts = [...screen.getByRole('region').childNodes]
  assert.ok((parts[0] as Element).classList.contains('panel-head'))
  assert.equal(parts[1]?.textContent, 'Body')
  assert.ok((parts[2] as Element).classList.contains('panel-actions'))
})

test('the styles Goober adds use the theme colors', () => {
  render(<Card title="Requests" subtitle="Last 14 days">Body</Card>)
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--surface-panel\)/)
  assert.match(styles, /var\(--text-muted\)/)
})
