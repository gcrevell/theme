import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { Progress } from '../src/index.ts'

const fillOf = (bar: HTMLElement) => bar.firstElementChild as HTMLElement
const goober = () => [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')

test('a Progress is a progressbar named by its label, and its fill is as wide as the percentage', () => {
  render(<Progress value={62} label="Deploying search-indexer" />)
  const bar = screen.getByRole('progressbar', { name: 'Deploying search-indexer' })
  assert.equal(bar.getAttribute('aria-valuenow'), '62')
  assert.equal(bar.getAttribute('aria-valuemin'), '0')
  assert.equal(bar.getAttribute('aria-valuemax'), '100')
  assert.equal(fillOf(bar).style.width, '62%')
})

test('a Progress with a max fills to the share of it', () => {
  render(<Progress value={3} max={4} label="Steps" />)
  const bar = screen.getByRole('progressbar')
  assert.equal(fillOf(bar).style.width, '75%')
  assert.equal(bar.getAttribute('aria-valuemax'), '4')
})

test('a value below 0 or above max is clamped, in the width and in aria-valuenow', () => {
  render(<>
    <Progress value={-20} label="Under" />
    <Progress value={140} label="Over" />
  </>)
  const under = screen.getByRole('progressbar', { name: 'Under' })
  const over = screen.getByRole('progressbar', { name: 'Over' })
  assert.equal(fillOf(under).style.width, '0%')
  assert.equal(under.getAttribute('aria-valuenow'), '0')
  assert.equal(fillOf(over).style.width, '100%')
  assert.equal(over.getAttribute('aria-valuenow'), '100')
})

test('a max of 0 or less leaves the bar empty', () => {
  render(<>
    <Progress value={5} max={0} label="Zero" />
    <Progress value={5} max={-3} label="Negative" />
  </>)
  for (const name of ['Zero', 'Negative']) {
    const bar = screen.getByRole('progressbar', { name })
    assert.equal(fillOf(bar).style.width, '0%')
    assert.equal(bar.getAttribute('aria-valuenow'), '0')
  }
})

test('a tone other than accent sets --progress-color, and a style passed in is kept beside it', () => {
  render(<>
    <Progress value={38} label="Error" tone="error" style={{ marginTop: '4px' }} />
    <Progress value={38} label="Accent" tone="accent" />
    <Progress value={38} label="Default" />
  </>)
  const error = screen.getByRole('progressbar', { name: 'Error' })
  assert.equal(error.style.getPropertyValue('--progress-color'), 'var(--state-error)')
  assert.equal(error.style.marginTop, '4px')
  for (const name of ['Accent', 'Default']) {
    assert.equal(screen.getByRole('progressbar', { name }).style.getPropertyValue('--progress-color'), '')
  }
})

test('an animated Progress transitions its width only when motion is allowed', () => {
  render(<Progress value={50} label="Sliding" animated />)
  assert.ok(screen.getByRole('progressbar').classList.contains('progress--animated'))
  assert.match(goober(), /@media \(prefers-reduced-motion: no-preference\)\{[^}]*>\s*span\{transition:width 450ms/)
})

test('a Progress is not animated unless asked', () => {
  render(<Progress value={50} label="Still" />)
  assert.ok(!screen.getByRole('progressbar').classList.contains('progress--animated'))
})

test('the root has progress and a Goober class, and its styles use the theme colors', () => {
  render(<Progress value={50} label="Styled" />)
  const { classList } = screen.getByRole('progressbar')
  assert.ok(classList.contains('progress'))
  assert.ok([...classList].some((c) => /^go\d+$/.test(c)))
  assert.match(goober(), /var\(--border-default\)/)
})
