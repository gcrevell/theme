import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { TriangleAlert } from 'lucide-preact'
import { Pill, pillTones, type PillTone } from '../src/index.ts'

for (const tone of Object.keys(pillTones) as PillTone[]) {
  test(`a Pill with the ${tone} tone has its class`, () => {
    render(<Pill tone={tone}>Archived</Pill>)
    const pill = screen.getByText('Archived')
    assert.equal(pill.tagName, 'SPAN')
    assert.ok(pill.classList.contains('pill'))
    assert.ok(pill.classList.contains(`pill--${tone}`))
  })
}

test('a Pill is neutral when tone is left out', () => {
  render(<Pill>3 devices</Pill>)
  assert.ok(screen.getByText('3 devices').classList.contains('pill--neutral'))
})

test('a Pill draws its icon before its words, hidden from screen readers', () => {
  const { container } = render(<Pill tone="warning" icon={TriangleAlert}>Expired</Pill>)
  const pill = container.querySelector('.pill')
  const icon = pill?.querySelector('svg')
  assert.ok(pill?.firstChild === icon)
  assert.equal(icon?.outerHTML, render(<TriangleAlert class="pill-icon" />).container.innerHTML)
  assert.equal(icon?.getAttribute('aria-hidden'), 'true')
  assert.equal(pill?.lastChild?.textContent, 'Expired')
})

test('a Pill has no icon when icon is left out', () => {
  const { container } = render(<Pill>Archived</Pill>)
  assert.ok(container.querySelector('svg') === null)
})

test('a Pill has a Goober class, and the styles Goober adds use the theme colors', () => {
  render(<Pill tone="accent">New</Pill>)
  assert.ok([...screen.getByText('New').classList].some((name) => /^go\d+$/.test(name)))
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /var\(--accent-primary\)/)
})

const toneColors: Partial<Record<PillTone, string>> = { error: '--state-error', info: '--state-info', cyan: '--syn-cyan', jade: '--syn-jade' }

for (const [tone, variable] of Object.entries(toneColors) as [PillTone, string][]) {
  test(`a Pill with the ${tone} tone sets its color to ${variable}`, () => {
    render(<Pill tone={tone}>Tagged</Pill>)
    const classes = [...screen.getByText('Tagged').classList].filter((name) => /^go\d+$/.test(name))
    const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
    assert.ok(classes.some((name) => new RegExp(`\\.${name}\\{--pill-tone:var\\(${variable}\\)[;}]`).test(styles)))
  })
}
