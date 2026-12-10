import type { Meta, StoryObj } from '@storybook/preact-vite'
import { Plus, X } from 'lucide-preact'
import type { ComponentChildren } from 'preact'
import { Button, buttonColors, type ButtonColor } from './button.tsx'

const variants = ['primary', 'secondary', 'tertiary'] as const
const colors: (ButtonColor | undefined)[] = [undefined, ...(Object.keys(buttonColors) as ButtonColor[])]

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { variant: 'primary', children: 'Button' },
  argTypes: {
    variant: { control: 'radio', options: variants, description: 'How much the button stands out' },
    color: { control: 'select', options: ['default', ...Object.keys(buttonColors)], mapping: { default: undefined }, description: 'A theme color by name, or a hex value that is the same in light and dark' },
    block: { control: 'boolean', description: 'Fill the width of the container' },
    icon: { control: 'select', options: ['none', 'Plus', 'X'], mapping: { none: undefined, Plus, X }, description: 'A Lucide icon, drawn before the text' },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

const row = (children: ComponentChildren) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>{children}</div>
const grid = (children: ComponentChildren) => <div style={{ display: 'grid', gap: 12 }}>{children}</div>

export const Playground: Story = { args: { variant: 'primary', color: 'accent' } }

export const Colors: Story = {
  render: () => grid(variants.map((variant) =>
    row(colors.map((color) => <Button variant={variant} color={color}>{color ?? 'default'}</Button>)))),
}

export const Disabled: Story = {
  render: () => row(variants.map((variant) => <Button variant={variant} disabled>{variant}</Button>)),
}

export const Block: Story = {
  render: () => grid(variants.map((variant) => <Button variant={variant} block>{variant}</Button>)),
}

export const AsLink: Story = {
  render: () => row(variants.map((variant) => <Button variant={variant} href="#link">{variant} link</Button>)),
}

export const WithIcon: Story = {
  render: () => row(variants.map((variant) => <Button variant={variant} icon={Plus}>Add</Button>)),
}

export const IconOnly: Story = {
  render: () => row(variants.map((variant) => <Button variant={variant} icon={X} aria-label="Close" />)),
}

export const Expanded: Story = {
  render: () => row([
    <Button variant="tertiary" aria-expanded="false">Collapsed</Button>,
    <Button variant="tertiary" aria-expanded="true">Expanded</Button>,
  ]),
}
