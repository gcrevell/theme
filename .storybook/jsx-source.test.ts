import assert from 'node:assert/strict'
import test from 'node:test'
import { argsToJsx } from './jsx-source.ts'

function Button() {}
function Plus() {}
const argTypes = {
  color: { mapping: { default: undefined } },
  icon: { mapping: { none: undefined, Plus } },
}

test('writes string, boolean and number args as props, with children inside', () => {
  assert.equal(
    argsToJsx({ component: Button, args: { variant: 'primary', block: true, tabIndex: 0, children: 'Button' } }),
    '<Button variant="primary" block tabIndex={0}>Button</Button>',
  )
})

test('leaves out args that are unset or map to nothing', () => {
  assert.equal(
    argsToJsx({ component: Button, args: { variant: 'primary', color: 'default', icon: 'none', disabled: undefined, children: 'Button' }, argTypes }),
    '<Button variant="primary">Button</Button>',
  )
})

test('names a component arg by its control option', () => {
  assert.equal(
    argsToJsx({ component: Button, args: { icon: 'Plus', 'aria-label': 'Add' }, argTypes }),
    '<Button icon={Plus} aria-label="Add" />',
  )
})

test('puts each prop on its own line when they do not fit on one', () => {
  assert.equal(
    argsToJsx({ component: Button, args: { variant: 'secondary', color: 'accent-secondary', href: 'https://example.com/a/long/path', children: 'Go' } }),
    '<Button\n  variant="secondary"\n  color="accent-secondary"\n  href="https://example.com/a/long/path"\n>Go</Button>',
  )
})

test('names the component by its displayName, which survives minifying', () => {
  const z = Object.assign(() => {}, { displayName: 'Button' })
  assert.equal(argsToJsx({ component: z, args: { variant: 'primary' } }), '<Button variant="primary" />')
})
