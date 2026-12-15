import type { Meta, StoryObj } from '@storybook/preact-vite'
import type { ComponentChildren } from 'preact'
import { Alert, type AlertVariant } from './alert.tsx'

const variants: AlertVariant[] = ['error', 'warning', 'info', 'success']

const meta = {
  title: 'Components/Alert',
  component: Alert,
  args: { variant: 'error', message: 'That didn\'t work.' },
  argTypes: {
    variant: { control: 'radio', options: variants, description: 'What kind of news the alert carries' },
    message: { control: 'text', description: 'A string or a component; null hides the alert' },
    title: { control: 'text', description: 'Drawn in bold above the message' },
    announce: { control: 'boolean', description: 'Gives the error variant role="alert"; no other variant has a role' },
  },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

const grid = (children: ComponentChildren) => <div style={{ display: 'grid', gap: 12 }}>{children}</div>

export const Playground: Story = { args: { title: 'Couldn\'t load', message: 'Try again.' } }

export const Variants: Story = {
  render: () => grid(variants.map((variant) => <Alert variant={variant} message={`This is ${variant}.`} />)),
}

export const WithTitle: Story = {
  render: () => grid(variants.map((variant) => <Alert variant={variant} title="Heads up" message={`This is ${variant}.`} />)),
}

export const WithMarkup: Story = {
  render: () => <Alert variant="warning" message={<>Pawlaroid is at <code>10.0.0.5</code>.</>} />,
}

export const Hidden: Story = { args: { message: null } }
