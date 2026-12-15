import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { render, screen } from '@testing-library/preact'
import { PawPrint } from 'lucide-preact'
import type { SVGAttributes } from 'preact'
import { Wordmark } from '../src/index.ts'

test('a Wordmark says its name', () => {
  render(<Wordmark name="Orbit" glyph={PawPrint} />)
  assert.equal(screen.getByText('Orbit').textContent?.trim(), 'Orbit')
})

test('a Wordmark hides its tile from screen readers', () => {
  const { container } = render(<Wordmark name="Orbit" glyph={PawPrint} />)
  const tile = container.querySelector('.wordmark-tile')
  assert.equal(tile?.getAttribute('aria-hidden'), 'true')
  assert.ok(tile?.querySelector('svg'))
})

test('a Wordmark and its tile have a class of their own beside the Goober one', () => {
  const { container } = render(<Wordmark name="Orbit" glyph={PawPrint} />)
  for (const [selector, name] of [['.wordmark', 'wordmark'], ['.wordmark-tile', 'wordmark-tile']]) {
    const { classList } = container.querySelector(selector)!
    assert.ok(classList.contains(name))
    assert.ok([...classList].some((c) => /^go\d+$/.test(c)))
  }
})

test('the dark side of the tile mixes the accent into the page surface', () => {
  render(<Wordmark name="Orbit" glyph={PawPrint} />)
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /color-mix\(in srgb, var\(--accent-primary\) 6%, var\(--surface-page\)\)/)
})

test('any component that draws an <svg> can be the glyph', () => {
  const Orbit = (props: SVGAttributes<SVGSVGElement>) => <svg viewBox="0 0 32 32" {...props}><circle cx="16" cy="16" r="5" /></svg>
  const { container } = render(<Wordmark name="Orbit" glyph={Orbit} />)
  assert.ok(container.querySelector('.wordmark-tile circle'))
})
