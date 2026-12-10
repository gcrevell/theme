import type { StorybookConfig } from '@storybook/preact-vite'

const config: StorybookConfig = {
  stories: ['../packages/preact/src/**/*.stories.tsx'],
  framework: '@storybook/preact-vite',
  addons: ['@storybook/addon-themes', '@storybook/addon-a11y', '@storybook/addon-docs'],
}

export default config
