import type { Meta, StoryObj } from '@storybook/preact-vite'
import { TabLinks } from './tab-links.tsx'

const meta = {
  title: 'Components/TabLinks',
  component: TabLinks,
  args: {
    label: 'Settings',
    links: [
      { href: '#account', name: 'Account' },
      { href: '#devices', name: 'Devices' },
      { href: '#privacy', name: 'Privacy' },
    ],
    current: '#account',
  },
  argTypes: {
    label: { description: 'Names the navigation landmark for screen readers' },
    links: { description: 'The tabs, each with an `href` and a `name`' },
    current: { control: 'text', description: 'The `href` of the open page, marked with `aria-current="page"`' },
  },
} satisfies Meta<typeof TabLinks>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Scrolls: Story = {
  args: {
    links: [
      { href: '#account', name: 'Account' },
      { href: '#devices', name: 'Devices' },
      { href: '#privacy', name: 'Privacy' },
      { href: '#notifications', name: 'Notifications' },
      { href: '#appearance', name: 'Appearance' },
      { href: '#billing', name: 'Billing' },
      { href: '#integrations', name: 'Integrations' },
      { href: '#advanced', name: 'Advanced' },
    ],
    current: '#notifications',
  },
}
