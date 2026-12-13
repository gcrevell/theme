import type { Meta, StoryObj } from '@storybook/preact-vite'
import { Inbox } from 'lucide-preact'
import { Button } from './button.tsx'
import { EmptyState } from './empty-state.tsx'
import { Panel } from './panel.tsx'

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  args: {
    title: 'No deployments match',
    icon: Inbox,
    children: 'Nothing has shipped to eu-west with these filters in the last 14 days. Try a wider range or clear the filters.',
  },
  argTypes: {
    title: { control: 'text', description: 'Says what is missing; a level-3 heading' },
    icon: { control: 'select', options: ['none', 'Inbox'], mapping: { none: undefined, Inbox }, description: 'A Lucide icon, drawn in a tile' },
    actions: { control: false, description: 'Buttons for the one thing to do next' },
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

const actions = <>
  <Button variant="secondary">Clear filters</Button>
  <Button variant="primary">New deploy</Button>
</>

export const Playground: Story = {
  render: (args) => <EmptyState {...args} actions={actions} />,
}

export const TitleOnly: Story = {
  args: { icon: undefined, children: undefined },
}

export const WithoutIcon: Story = {
  args: { icon: undefined },
  render: (args) => <EmptyState {...args} actions={actions} />,
}

export const InPanel: Story = {
  render: (args) => <Panel><EmptyState {...args} actions={actions} /></Panel>,
}
