import type { Meta, StoryObj } from '@storybook/preact-vite'
import { PawPrint } from 'lucide-preact'
import { Wordmark } from './wordmark.tsx'

const meta = {
  title: 'Components/Wordmark',
  component: Wordmark,
  args: { name: 'Orbit', glyph: PawPrint },
  argTypes: {
    name: { control: 'text', description: 'The app\'s name, drawn after the tile' },
    glyph: { control: false, description: 'A Lucide icon, or any component that draws an <svg>' },
  },
} satisfies Meta<typeof Wordmark>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Large: Story = {
  decorators: [(Story) => (
    <div style={{ '--wordmark-gap': '12px', '--wordmark-font-size': '24px', '--wordmark-tile-size': '44px', '--wordmark-tile-radius': '12px' }}>
      <Story />
    </div>
  )],
}
