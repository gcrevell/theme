import type { Meta, StoryObj } from '@storybook/preact-vite'
import { useState } from 'preact/hooks'
import { Button } from './button.tsx'
import { Sheet, type SheetProps } from './sheet.tsx'

const meta = {
  title: 'Components/Sheet',
  component: Sheet,
  args: {
    open: false,
    onClose: () => {},
    title: 'Pair a device',
    children: <p>Open Pawlaroid on the new device and enter the code shown there.</p>,
  },
  argTypes: {
    open: { control: false, description: 'Whether the dialog is showing; the stories open it with a button' },
    title: { control: 'text', description: 'Labels the dialog; an h2' },
    onClose: { control: false, description: 'Called by the close button, a backdrop click and Escape' },
    footer: { control: false, description: 'Buttons below the body; omitted when not given' },
  },
} satisfies Meta<typeof Sheet>

export default meta
type Story = StoryObj<typeof meta>

function OpenableSheet(props: Omit<SheetProps, 'open' | 'onClose'>) {
  const [open, setOpen] = useState(false)
  return <>
    <Button variant="primary" onClick={() => setOpen(true)}>Open sheet</Button>
    <Sheet {...props} open={open} onClose={() => setOpen(false)} />
  </>
}

export const Playground: Story = {
  render: (args) => <OpenableSheet {...args} />,
}

export const WithFooter: Story = {
  render: (args) => <OpenableSheet {...args} footer={<>
    <Button variant="secondary" color="neutral">Cancel</Button>
    <Button variant="primary">Save</Button>
  </>} />,
}

export const LongBody: Story = {
  render: (args) => <OpenableSheet {...args} footer={<Button variant="primary">Done</Button>}>
    {Array.from({ length: 24 }, (_, step) => <p key={step}>Step {step + 1}: wait for the device to show its code.</p>)}
  </OpenableSheet>,
}
