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
  decorators: [(Story: ComponentType) => <div style={{ maxWidth: 320 }}><Story /></div>],
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Plain: Story = {}

export const WithDescriptions: Story = {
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

export const Disabled: Story = { args: { disabled: true } }

export const LongList: Story = {
  args: {
    label: 'Zone',
    value: 'zone-12',
    options: Array.from({ length: 24 }, (_, index) => ({ value: `zone-${index + 1}`, label: `zone-${index + 1}` })),
  },
}

export const OneAfterAnother: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      <PickableSelect {...args} />
      <PickableSelect label="Backup region" options={regions} value="eu-west" />
    </div>
  ),
}
