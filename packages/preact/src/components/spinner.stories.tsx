import type { Meta, StoryObj } from '@storybook/preact-vite'
import { Spinner } from './spinner.tsx'

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  args: { label: 'Loading' },
  argTypes: {
    label: { control: 'text', description: 'Text after the ring. The ring is hidden from screen readers, and the caller provides any live region' },
    size: { control: 'radio', options: ['small', 'large'], description: 'The ring is 20px when small and 32px when large' },
  },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = { args: { size: 'small' } }

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
      <Spinner label="Loading" size="small" />
      <Spinner label="Making a code…" size="large" />
    </div>
  ),
}
