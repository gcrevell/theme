import type { Meta, StoryObj } from '@storybook/preact-vite'
import type { ComponentType } from 'preact'
import { TextField } from './text-field.tsx'

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Username' },
  argTypes: {
    label: { control: 'text', description: 'Names the input, drawn above it' },
    disableAutocapitalize: { control: 'boolean', description: 'Sets autocapitalize="none"' },
    disableAutocorrect: { control: 'boolean', description: 'Sets autocorrect="off"' },
    disableSpellcheck: { control: 'boolean', description: 'Sets spellcheck="false"' },
  },
  decorators: [(Story: ComponentType) => <div style={{ maxWidth: 320 }}><Story /></div>],
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  args: { placeholder: 'alex', disableAutocapitalize: true, disableAutocorrect: true, disableSpellcheck: true },
}

export const Empty: Story = { args: { placeholder: 'alex' } }

export const Filled: Story = { args: { value: 'alex' } }

export const Invalid: Story = { args: { value: 'alex!', 'aria-invalid': 'true' } }

export const Disabled: Story = { args: { value: 'alex', disabled: true } }

export const Password: Story = {
  args: { label: 'Password', type: 'password', autocomplete: 'current-password', name: 'password' },
}
