import type { Meta, StoryObj } from '@storybook/preact-vite'
import type { ComponentType } from 'preact'
import { useState } from 'preact/hooks'
import { Select, type SelectProps } from './select.tsx'

const regions = ['us-east', 'us-west', 'eu-west', 'eu-central', 'ap-south'].map((region) => ({ value: region, label: region }))

function PickableSelect(props: SelectProps) {
  const [value, setValue] = useState(props.value)
  return <Select {...props} value={value} onChange={setValue} />
}

const meta = {
  title: 'Components/Select',
  component: Select,
  args: { label: 'Region', options: regions, value: 'us-east' },
  argTypes: {
    label: { control: 'text', description: 'Names the button and the list, drawn above it' },
    options: { control: 'object', description: 'The choices, each a value, a label and an optional description' },
    value: { control: 'text', description: 'The chosen option’s value' },
    onChange: { control: false, description: 'Called with the picked option’s value' },
  },
  render: (args) => <PickableSelect {...args} />,
  parameters: { minHeight: 320 },
  decorators: [(Story: ComponentType, { parameters }: { parameters: { minHeight?: number } }) => <div style={{ maxWidth: 320, minHeight: parameters.minHeight }}><Story /></div>],
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Plain: Story = {}

export const WithDescriptions: Story = {
  parameters: { minHeight: 250 },
  args: {
    label: 'Keep',
    value: 'both',
    options: [
      { value: 'both', label: 'Original and edit', description: 'Both are stored' },
      { value: 'edit', label: 'Just the edit', description: 'The original is deleted once the edit is stored' },
      { value: 'original', label: 'Just the original', description: 'Edits stay on the device' },
    ],
  },
}

export const Disabled: Story = { args: { disabled: true }, parameters: { minHeight: 0 } }

export const LongList: Story = {
  parameters: { minHeight: 400 },
  args: {
    label: 'Zone',
    value: 'zone-12',
    options: Array.from({ length: 24 }, (_, index) => ({ value: `zone-${index + 1}`, label: `zone-${index + 1}` })),
  },
}

export const OneAfterAnother: Story = {
  parameters: { minHeight: 400 },
  render: (args) => (
    <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
      <PickableSelect {...args} />
      <PickableSelect label="Backup region" options={regions} value="eu-west" />
    </div>
  ),
}
