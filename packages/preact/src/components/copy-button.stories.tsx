import type { Meta, StoryObj } from '@storybook/preact-vite'
import { fn } from 'storybook/test'
import { CopyButton } from './copy-button.tsx'

const meta = {
  title: 'Components/CopyButton',
  component: CopyButton,
  args: { text: '7KQ2-M9XD-PL4R', label: 'Copy code', look: 'icon', onCopyFail: fn() },
  argTypes: {
    text: { control: 'text', description: 'What lands on the clipboard' },
    label: { control: 'text', description: 'The accessible name of the button' },
    look: { control: 'radio', options: ['icon', 'outlined'], description: 'A bare icon, or an icon in a bordered button' },
    disabled: { control: 'boolean' },
    onCopyFail: { description: 'Runs when neither the clipboard API nor execCommand copied' },
  },
} satisfies Meta<typeof CopyButton>

export default meta
type Story = StoryObj<typeof meta>

export const Icon: Story = {}

export const Outlined: Story = { args: { look: 'outlined' } }

export const Disabled: Story = { args: { look: 'outlined', disabled: true } }
