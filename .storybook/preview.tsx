import type { Decorator, Preview } from '@storybook/preact-vite'
import { emitTransformCode, useEffect } from 'storybook/preview-api'
import { withThemeByDataAttribute } from '@storybook/addon-themes'
import { color } from '../packages/preact/src/color.ts'
import { argsToJsx } from './jsx-source.ts'
import '../kit/tokens.css'

const jsxSource: Decorator = (Story, context) => {
  useEffect(() => {
    if (context.parameters.__isArgsStory && context.component) {
      emitTransformCode(argsToJsx({ ...context, args: context.unmappedArgs }), context)
    }
  })
  return <Story />
}

const withoutEmptyTheme: Decorator = (Story) => {
  useEffect(() => {
    if (document.documentElement.dataset.theme === '') delete document.documentElement.dataset.theme
  })
  return <Story />
}

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [
    jsxSource,
    withoutEmptyTheme,
    (Story) => <div style={{ fontFamily: 'var(--font-sans)' }}><Story /></div>,
    withThemeByDataAttribute({
      themes: { auto: '', light: 'light', dark: 'dark' },
      defaultTheme: 'auto',
      attributeName: 'data-theme',
      parentSelector: 'html',
    }),
  ],
  initialGlobals: { backgrounds: { value: 'page' } },
  parameters: {
    backgrounds: { options: { page: { name: 'Page', value: color.surfacePage } } },
    viewport: {
      options: {
        iphone: { name: 'iPhone 18 Pro Max', styles: { width: '440px', height: '956px' }, type: 'mobile' },
        ipad: { name: 'iPad mini', styles: { width: '744px', height: '1133px' }, type: 'tablet' },
        macbook: { name: '14" MacBook Pro', styles: { width: '1512px', height: '982px' }, type: 'desktop' },
      },
    },
  },
}

export default preview
