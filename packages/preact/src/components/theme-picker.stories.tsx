import type { Meta, StoryObj } from '@storybook/preact-vite'
import { ThemePicker } from './theme-picker.tsx'

const meta = {
  title: 'Components/ThemePicker',
  component: ThemePicker,
  args: {},
  argTypes: {
    storageKey: { control: 'text', description: 'The localStorage key the choice is saved under; the page reads the same key before its first paint' },
  },
  decorators: [
    (Story) => (
      <main style={{ display: 'flex', justifyContent: 'flex-end', boxSizing: 'border-box', minHeight: '240px', padding: '16px' }}>
        <Story />
      </main>
    ),
  ],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ThemePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const CustomStorageKey: Story = { args: { storageKey: 'storybook-theme' } }
