import type { Meta, StoryObj } from '@storybook/preact-vite'
import { Check, Timer } from 'lucide-preact'
import type { ComponentChildren } from 'preact'
import { Pill, pillTones, type PillTone } from './pill.tsx'

const tones = Object.keys(pillTones) as PillTone[]

const meta = {
  title: 'Components/Pill',
  component: Pill,
  args: { children: 'Pill' },
  argTypes: {
    tone: { control: 'select', options: tones, description: 'The color of the text, tinted for the background' },
    icon: { control: 'select', options: ['none', 'Check', 'Timer'], mapping: { none: undefined, Check, Timer }, description: 'A Lucide icon, drawn before the text' },
  },
} satisfies Meta<typeof Pill>

export default meta
type Story = StoryObj<typeof meta>

const row = (children: ComponentChildren) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>{children}</div>

export const Playground: Story = { args: { tone: 'neutral' } }

export const Tones: Story = {
  render: () => row(tones.map((tone) => <Pill tone={tone}>{tone}</Pill>)),
}

export const WithIcon: Story = {
  render: () => row([
    <Pill tone="success" icon={Check}>Accepted</Pill>,
    <Pill tone="warning" icon={Timer}>0:25</Pill>,
  ]),
}
