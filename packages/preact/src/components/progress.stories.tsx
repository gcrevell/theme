import type { Meta, StoryObj } from '@storybook/preact-vite'
import type { ComponentChildren } from 'preact'
import { Progress, progressTones, type ProgressTone } from './progress.tsx'

const tones = Object.keys(progressTones) as ProgressTone[]

const meta = {
  title: 'Components/Progress',
  component: Progress,
  args: { value: 62, label: 'Deploying search-indexer' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 }, description: 'How far along, clamped to 0 through `max`' },
    max: { control: 'number', description: 'The value at which the bar is full' },
    label: { control: 'text', description: 'Names the bar for screen readers' },
    tone: { control: 'select', options: tones, description: 'The color of the fill' },
    animated: { control: 'boolean', description: 'Slide to the new width when the value changes' },
  },
} satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>

const grid = (children: ComponentChildren) => <div style={{ display: 'grid', gap: 18, maxWidth: 480 }}>{children}</div>

const labeled = (name: string, readout: string, bar: ComponentChildren) => (
  <div style={{ display: 'grid', gap: 8 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 14 }}>
      <span style={{ fontWeight: 600 }}>{name}</span>
      <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>{readout}</span>
    </div>
    {bar}
  </div>
)

export const Playground: Story = { args: { animated: true, tone: 'accent' }, render: (args) => grid(<Progress {...args} />) }

export const Tones: Story = {
  render: () => grid(tones.map((tone) => <Progress key={tone} tone={tone} value={62} label={tone} />)),
}

export const Examples: Story = {
  render: () => grid([
    labeled('Deploying search-indexer', '62%', <Progress value={62} label="Deploying search-indexer" />),
    labeled('api-gateway v2.14.1', 'done', <Progress value={100} tone="success" label="api-gateway deploy" />),
    labeled('notifications v0.8.3', 'failed at 38%', <Progress value={38} tone="error" label="notifications deploy" />),
  ]),
}
