import type { Meta, StoryObj } from '@storybook/preact-vite'
import { Button } from './button.tsx'
import { Card } from './card.tsx'

const meta = {
  title: 'Components/Card',
  component: Card,
  args: { title: 'Recent deployments', children: 'Card body' },
  argTypes: {
    title: { control: 'text', description: 'Names the card as a region; a level-2 heading' },
    subtitle: { control: 'text', description: 'A line of muted text under the title' },
    actions: { control: false, description: 'Controls on the trailing side of the head' },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const TitleOnly: Story = {}

export const WithSubtitle: Story = {
  args: { title: 'Requests, last 14 days', subtitle: 'Nov 14 – Nov 27 · thousands per day' },
}

const actions = <>
  <Button variant="tertiary">Export</Button>
  <Button variant="tertiary" href="#details">Details</Button>
</>

export const WithActions: Story = {
  args: WithSubtitle.args,
  render: (args) => <Card {...args} actions={actions} />,
}

export const LongTitle: Story = {
  args: { ...WithSubtitle.args, title: 'Requests and errors across every region, last 14 days' },
  render: (args) => <Card {...args} actions={actions} />,
  globals: { viewport: { value: 'iphone', isRotated: false } },
}
