type ArgTypes = Record<string, { mapping?: Record<string, unknown> } | undefined>

export type SourceContext = {
  component?: { displayName?: string, name?: string }
  args: Record<string, unknown>
  argTypes?: ArgTypes
}

const maxLineLength = 80

function prop(name: string, value: unknown, unmapped: unknown): string | undefined {
  if (value === undefined || value === null) return undefined
  if (value === true) return name
  if (typeof value === 'string') return /["\n]/.test(value) ? `${name}={${JSON.stringify(value)}}` : `${name}="${value}"`
  if (typeof value === 'function') return `${name}={${typeof unmapped === 'string' ? unmapped : value.name || 'fn'}}`
  return `${name}={${JSON.stringify(value)}}`
}

export function argsToJsx({ component, args, argTypes = {} }: SourceContext): string {
  const tag = component?.displayName || component?.name || 'Component'
  const { children, ...rest } = args
  const props = Object.entries(rest).flatMap(([name, unmapped]) => {
    const mapping = argTypes[name]?.mapping
    const value = mapping && typeof unmapped === 'string' && unmapped in mapping ? mapping[unmapped] : unmapped
    return prop(name, value, unmapped) ?? []
  })

  const oneLine = props.length ? `<${tag} ${props.join(' ')}` : `<${tag}`
  const open = oneLine.length <= maxLineLength ? oneLine : `<${tag}\n${props.map((p) => `  ${p}`).join('\n')}\n`
  if (children === undefined || children === null || children === '') return `${open}${open === oneLine ? ' ' : ''}/>`
  return `${open}>${typeof children === 'string' ? children : `{${JSON.stringify(children)}}`}</${tag}>`
}
