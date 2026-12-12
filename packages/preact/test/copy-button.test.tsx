import './helpers/dom.ts'
import { strict as assert } from 'node:assert'
import { afterEach, mock, test } from 'node:test'
import { act, fireEvent, render, screen } from '@testing-library/preact'
import { CopyButton } from '../src/index.ts'

afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard')
  Reflect.deleteProperty(document, 'execCommand')
})

function stubClipboard(writeText?: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', { value: writeText && { writeText }, configurable: true })
}

function stubExecCommand(run: (command: string) => boolean) {
  Object.defineProperty(document, 'execCommand', { value: run, configurable: true })
}

async function click(button: HTMLElement) {
  fireEvent.click(button)
  await act(() => Promise.resolve())
}

function selectedText(textarea: HTMLTextAreaElement) {
  return textarea.value.slice(textarea.selectionStart, textarea.selectionEnd)
}

test('a CopyButton copies its text with navigator.clipboard', async () => {
  const copied: string[] = []
  const commands: string[] = []
  const onCopyFail = mock.fn()
  stubClipboard((text) => { copied.push(text); return Promise.resolve() })
  stubExecCommand((command) => { commands.push(command); return true })
  render(<CopyButton text="7KQ2-M9XD-PL4R" label="Copy code" look="icon" onCopyFail={onCopyFail} />)
  await click(screen.getByRole('button', { name: 'Copy code' }))
  assert.deepEqual(copied, ['7KQ2-M9XD-PL4R'])
  assert.deepEqual(commands, [])
  assert.equal(onCopyFail.mock.callCount(), 0)
})

test('a CopyButton without navigator.clipboard copies with execCommand from a hidden textarea', async () => {
  stubClipboard(undefined)
  const copies: { command: string, selected: string }[] = []
  const onCopyFail = mock.fn()
  const { container } = render(<CopyButton text="http://192.168.1.20:7875" label="Copy address" look="icon" onCopyFail={onCopyFail} />)
  const textarea = container.querySelector('textarea')
  assert.ok(textarea)
  stubExecCommand((command) => { copies.push({ command, selected: selectedText(textarea) }); return true })
  await click(screen.getByRole('button', { name: 'Copy address' }))
  assert.deepEqual(copies, [{ command: 'copy', selected: 'http://192.168.1.20:7875' }])
  assert.ok(textarea.classList.contains('copy-fallback'))
  assert.equal(textarea.readOnly, true)
  assert.equal(textarea.getAttribute('aria-hidden'), 'true')
  assert.equal(onCopyFail.mock.callCount(), 0)
})

test('a CopyButton gives focus back to the button after copying with execCommand', async () => {
  stubClipboard(undefined)
  stubExecCommand(() => true)
  render(<CopyButton text="PL4R" label="Copy code" look="outlined" onCopyFail={mock.fn()} />)
  const button = screen.getByRole('button', { name: 'Copy code' })
  button.focus()
  await click(button)
  assert.ok(document.activeElement === button)
})

test('a CopyButton falls back to execCommand when navigator.clipboard refuses', async () => {
  const calls: string[] = []
  const onCopyFail = mock.fn()
  stubClipboard(() => { calls.push('writeText'); return Promise.reject(new Error('denied')) })
  stubExecCommand((command) => { calls.push(command); return true })
  render(<CopyButton text="PL4R" label="Copy code" look="icon" onCopyFail={onCopyFail} />)
  await click(screen.getByRole('button', { name: 'Copy code' }))
  assert.deepEqual(calls, ['writeText', 'copy'])
  assert.equal(onCopyFail.mock.callCount(), 0)
})

test('a CopyButton whose copying fails calls onCopyFail once, with focus back on the button', async () => {
  stubClipboard(undefined)
  stubExecCommand(() => false)
  const focusedWhenCalled: Element[] = []
  const onCopyFail = mock.fn(() => { focusedWhenCalled.push(document.activeElement as Element) })
  render(<CopyButton text="7KQ2-M9XD-PL4R" label="Copy code" look="outlined" onCopyFail={onCopyFail} />)
  const button = screen.getByRole('button', { name: 'Copy code' })
  button.focus()
  await click(button)
  assert.equal(onCopyFail.mock.callCount(), 1)
  assert.deepEqual(focusedWhenCalled, [button])
  assert.ok(document.activeElement === button)
})

test('a CopyButton whose execCommand throws calls onCopyFail', async () => {
  stubClipboard(undefined)
  stubExecCommand(() => { throw new Error('not allowed') })
  const onCopyFail = mock.fn()
  render(<CopyButton text="PL4R" label="Copy code" look="icon" onCopyFail={onCopyFail} />)
  await click(screen.getByRole('button', { name: 'Copy code' }))
  assert.equal(onCopyFail.mock.callCount(), 1)
})

test('the wrapper and the textarea keep their plain classes and add Goober ones', () => {
  const { container } = render(<CopyButton text="x" label="Copy code" look="icon" onCopyFail={mock.fn()} />)
  const wrapper = container.querySelector('.copy')
  const textarea = container.querySelector('textarea')
  assert.ok(wrapper)
  assert.ok(textarea)
  assert.ok(textarea.classList.contains('copy-fallback'))
  for (const element of [wrapper, textarea]) assert.ok([...element.classList].some((c) => /^go\d+$/.test(c)))
  const styles = [...document.querySelectorAll('style#_goober')].map((style) => style.textContent).join('')
  assert.match(styles, /position:\s*fixed/)
  assert.match(styles, /opacity:\s*0/)
})

test('a CopyButton in the icon look is a bare icon button named by its label', () => {
  render(<CopyButton text="x" label="Copy address" look="icon" onCopyFail={mock.fn()} />)
  const button = screen.getByRole('button', { name: 'Copy address' })
  for (const name of ['button--tertiary', 'button--neutral', 'button--icon']) assert.ok(button.classList.contains(name), name)
  assert.equal(button.textContent, '')
})

test('a CopyButton in the outlined look is a bordered icon button, and can be disabled', () => {
  render(<CopyButton text="x" label="Copy code" look="outlined" disabled onCopyFail={mock.fn()} />)
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Copy code' })
  for (const name of ['button--secondary', 'button--neutral', 'button--icon']) assert.ok(button.classList.contains(name), name)
  assert.equal(button.textContent, '')
  assert.equal(button.disabled, true)
})
