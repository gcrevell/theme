import type { Meta, StoryObj } from '@storybook/preact-vite'
import { Panel } from './panel.tsx'

const meta = {
  title: 'Components/Panel',
  component: Panel,
  args: { children: 'A bordered box on the panel surface.' },
} satisfies Meta<typeof Panel>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Grid: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
      <Panel>Requests</Panel>
      <Panel>Errors</Panel>
      <Panel>Latency</Panel>
    </div>
  ),
}
