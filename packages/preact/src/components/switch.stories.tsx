import type { Meta, StoryObj } from '@storybook/preact-vite'
import type { ComponentType } from 'preact'
import { Switch } from './switch.tsx'

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { label: 'Push alerts' },
  argTypes: {
    label: { control: 'text', description: 'Text on the left; without it, name the switch with aria-label or aria-labelledby' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  decorators: [(Story: ComponentType) => <div style={{ maxWidth: 320 }}><Story /></div>],
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const On: Story = { args: { checked: true } }

export const Off: Story = { args: { checked: false } }

export const DisabledOff: Story = { args: { label: 'SMS alerts', checked: false, disabled: true } }

export const DisabledOn: Story = { args: { label: 'Audit log', checked: true, disabled: true } }

export const NamedElsewhere: Story = {
  args: { label: undefined, checked: true, 'aria-labelledby': 'switch-name' },
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span id="switch-name">Critical only</span>
      <Switch {...args} />
    </div>
  ),
}
